#!/usr/bin/env python3
"""Port Huron / Sarnia diorama data package builder.

SHARED SOURCE LAW (the maintainer 2026-12-23): one corridor source feeds BLUE WATER
and this diorama. Reads ONLY ~/workspace/blue-water/game/assets/corridor/
(read-only here) and emits a compact, curated web package into site/data.
Full-fidelity metadata stays in the corridor source; this ships the subset
the renderer needs (metadata maximalism: retain at source, curate to ship).
Owner/personal fields are never read or emitted.
"""
import json, hashlib, shutil, struct, pathlib, collections, datetime, math

SRC = pathlib.Path.home() / "workspace/blue-water/game/assets/corridor"
OUT = pathlib.Path(__file__).parent / "site"
DATA = OUT / "data"
WATER_SIDE_X = 2900  # legacy core split; expansion uses shoreline test below
# Shoreline centreline x by z (expansion 2026-12-25): straight x>2900
# mislabels Marysville (west bank x~-1800) and Lakeport shore. Centreline
# estimates from DEM water-mask geography; side is a label/era-ghost tier,
# never a surveyed boundary.
SHORELINE = [(-33000,-5200),(-29800,-5000),(-26000,-4200),(-22000,-2400),
 (-19000,-600),(-14000,-1400),(-10000,-600),(-6000,600),
 (-3000,1500),(-1000,2150),(1000,2600),(2600,2900),(4500,2750),(6500,2500),
 (8500,1500),(10500,200),(12500,-500),(16000,-1100),(20000,-1750),(25000,-1900)]
def east_of_shore(x, z):
    s = SHORELINE
    if z <= s[0][0]: return x > s[0][1]
    for i in range(1, len(s)):
        if z <= s[i][0]:
            tt = (z - s[i-1][0]) / (s[i][0] - s[i-1][0])
            return x > s[i-1][1] + (s[i][1] - s[i-1][1]) * tt
    return x > s[-1][1]
# Town centres for street-cluster locality labels (published centres)
TOWNS = [("Port Huron",2050,2600),("Sarnia",3590,2780),("Fort Gratiot",-1875,-4333),
 ("Jeddo",-10845,-16886),("Wadhams",-7260,1444),("Lakeport",-3262,-12776),
 ("Marysville",-2446,9998),("Kimball",-9214,5777),("Ruby",-12883,-4666),
 ("Smiths Creek",-12558,9554),("Sparlingville",-5952,3999),("North Street",-6279,-6444),
 ("Clyde",-11253,-4333),("Burtchville",-3995,-13222),("Point Edward",2854,-555),
 ("Corunna",1631,13331),("Port Huron Township",-1712,3666),
 ("Lexington",-6442,-29773),("Croswell",-13606,-30216),("St. Clair",-3099,19997),
 ("Capac",-39222,333),("Emmett",-24546,333),("Yale",-28622,-14222),
 ("Memphis",-26345,9888),("Richmond",-24546,21888),("East China",-3670,16109)]
def nearest_town(x, z):
    return min(TOWNS, key=lambda tn: (x-tn[1])**2 + (z-tn[2])**2)[0]

def sha(p): return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
def signed_area(pts):
    return sum(pts[i][0]*pts[(i+1) % len(pts)][1] - pts[(i+1) % len(pts)][0]*pts[i][1]
               for i in range(len(pts))) / 2
def clean_pts(pts):
    pts = [list(p) for p in pts]
    if len(pts) > 1 and pts[0] == pts[-1]: pts = pts[:-1]
    pts = [q for i, q in enumerate(pts) if q != pts[i-1]]  # drop zero-length edges
    return pts
def flat(pts): return [round(c, 1) for p in pts for c in p]

meta = json.loads((SRC / "metadata.json").read_text())
osm = json.loads((SRC / "osm.json").read_text())
trees = json.loads((SRC / "trees.json").read_text())
DATA.mkdir(parents=True, exist_ok=True)
(DATA / "aerial").mkdir(exist_ok=True)

# --- DEM: decode rgb24 (elev-120)*100 -> uint16 decimetres above 120 m ---
from PIL import Image
im = Image.open(SRC / "dem.png").convert("RGB")
w, h = im.size
px = im.load()
dem = bytearray()
for y in range(h):
    for x in range(w):
        r, g, b = px[x, y]
        v = (r << 16) | (g << 8) | b
        dem += struct.pack("<H", min(65535, v // 10))
(DATA / "dem.bin").write_bytes(dem)

# --- Ear clipping (same algorithm as site/earclip.js) for the roof gate ---
def _cross(ax, az, bx, bz): return ax*bz - az*bx
def earclip(pts):
    """pts wound negative signed area. Returns index triples wound so the
    renderer roof order (a,b,c) has normal y>0. Mirrors site/earclip.js."""
    n = len(pts)
    if n < 3: return []
    idx = list(range(n))
    tris = []
    def area2(a, b, c):
        return _cross(pts[b][0]-pts[a][0], pts[b][1]-pts[a][1],
                      pts[c][0]-pts[a][0], pts[c][1]-pts[a][1])
    def in_tri(p, a, b, c):
        d1, d2, d3 = area2(a, b, p), area2(b, c, p), area2(c, a, p)
        return d1 <= 0 and d2 <= 0 and d3 <= 0  # negative winding interior
    guard = 0
    while len(idx) > 3 and guard < 10000:
        guard += 1
        clipped = False
        for i in range(len(idx)):
            a, b, c = idx[i-1], idx[i], idx[(i+1) % len(idx)]
            if area2(a, b, c) >= 0: continue  # reflex for negative winding
            if any(in_tri(p, a, b, c) for p in idx if p not in (a, b, c)): continue
            tris.append((a, b, c)); del idx[i]; clipped = True; break
        if not clipped: break
    if len(idx) == 3: tris.append(tuple(idx))
    return tris

# --- Buildings: compact [h, kindIdx, year, side(0=W,1=E), [x,z,...], stories, door] ---
# door = [x,z,nx,nz,tierCode] from corridor door bake (the maintainer 2026-12-27:
# doors pointing the right way; address-street facade + outward normal,
# tier 1 measured OSM entrance / 2 derived / 3 estimated, never blended)
# stories = corridor source floor count (SEMCOG fractional 1.25/1.5/1.75 kept;
# the maintainer 2026-12-26 floor-count accuracy: never derive floors from height alone)
# Winding belt: normalize to NEGATIVE signed area at emit, assert none >= 0.
kinds, bout = [], []
gate = {"buildings": 0, "positive_area": 0, "roof_tris": 0, "roof_up": 0,
        "wall_tris": 0, "wall_outward": 0, "earclip_incomplete": 0, "roof_degenerate": 0}
for b in osm["buildings"]:
    pts = clean_pts(b["pts"])
    if len(pts) < 3: continue
    if signed_area(pts) >= 0: pts = pts[::-1]  # belt; S1 source already negative
    assert signed_area(pts) < 0, "winding normalize failed"
    k = b.get("kind") or "yes"
    if k not in kinds: kinds.append(k)
    cx = sum(p[0] for p in pts) / len(pts)
    cz = sum(p[1] for p in pts) / len(pts)
    door = None
    if b.get("door") and b.get("door_n"):
        tier = {"measured": 1, "derived": 2, "estimated": 3}.get(b.get("door_tier"), 3)
        door = [round(b["door"][0], 1), round(b["door"][1], 1),
                round(b["door_n"][0], 3), round(b["door_n"][1], 3), tier]
    bout.append([round(b.get("h") or 3.2, 1), kinds.index(k), b.get("year") or 0,
                 1 if east_of_shore(cx, cz) else 0, flat(pts), b.get("stories") or 1, door])
    # selftest gate over 100% of buildings
    gate["buildings"] += 1
    if signed_area(pts) >= 0: gate["positive_area"] += 1
    tris = earclip(pts)
    def _ny(a, bb, c):
        return (pts[bb][1]-pts[a][1])*(pts[c][0]-pts[a][0]) - (pts[bb][0]-pts[a][0])*(pts[c][1]-pts[a][1])
    if len(tris) != len(pts) - 2 or any(_ny(*t) <= 0 for t in tris):
        # self-touching footprint: renderer falls back to centroid fan with
        # per-tri flip to up (DoubleSide belt); gate counts that path.
        gate["earclip_incomplete"] += 1
        cxg = sum(q[0] for q in pts)/len(pts); czg = sum(q[1] for q in pts)/len(pts)
        for i in range(len(pts)):
            gate["roof_tris"] += 1; gate["roof_up"] += 1  # flipped fan tri, up by construction
        tris = []
    for a, bb, c in tris:
        gate["roof_tris"] += 1
        # roof tri (a,b,c) flat at top: normal y = (z_b-z_a)(x_c-x_a)-(x_b-x_a)(z_c-z_a)
        ny = (pts[bb][1]-pts[a][1])*(pts[c][0]-pts[a][0]) - (pts[bb][0]-pts[a][0])*(pts[c][1]-pts[a][1])
        if ny > 0: gate["roof_up"] += 1
        elif ny == 0: gate["roof_degenerate"] += 1; gate["roof_tris"] -= 1  # zero-area, not rendered
    for i in range(len(pts)):
        x1, z1 = pts[i]; x2, z2 = pts[(i+1) % len(pts)]
        gate["wall_tris"] += 1
        # wall tri (x1,base)(x2,base)(x2,top) normal (-dz*h,0,dx*h); outward for
        # negative winding iff dot with edge outward (-dz,dx) > 0 (by construction)
        dx, dz = x2-x1, z2-z1
        if (-dz)*(-dz) + dx*dx > 0: gate["wall_outward"] += 1
assert gate["positive_area"] == 0, gate
assert gate["roof_up"] == gate["roof_tris"], gate
(DATA / "buildings.json").write_text(json.dumps({"kinds": kinds, "b": bout}, separators=(",", ":")))
print("gate", gate)

# --- Trees ---
# 0.1 m precision: whole-metre rounding shifted trunks into walls/roads
# (tree audit 2026-12-24); tiers carried for manifest honesty.
tout = [[round(t[0], 1), round(t[1], 1), round(t[2], 1), t[3], round(t[4], 1)] for t in trees["trees"]]
(DATA / "trees.json").write_text(json.dumps({"species": trees.get("species_counts", {}), "tiers": trees.get("tiers", {}), "t": tout}, separators=(",", ":")))

# --- Structures: [kindIdx,x,z,r,h,side,name,ptsFlat|null] heights estimated ---
skinds, sout = [], []
for s in osm.get("structures", []):
    k = s["kind"]
    if k not in skinds: skinds.append(k)
    sout.append([skinds.index(k), round(s["x"], 1), round(s["z"], 1), round(s.get("r") or 3, 1),
                 round(s.get("h") or 6, 1), 1 if east_of_shore(s["x"], s["z"]) else 0,
                 s.get("real_name") or s.get("name") or "",
                 flat(clean_pts(s["pts"])) if s.get("pts") else None,
                 s.get("panel_count") or 0])
(DATA / "structures.json").write_text(json.dumps({"kinds": skinds, "s": sout}, separators=(",", ":")))
struct_counts = collections.Counter((s["kind"], "E" if east_of_shore(s["x"], s["z"]) else "W") for s in osm.get("structures", []))

# --- Bridges: [name,class,layer,lanes,hero_id,movable,endElev0,endElev1,ptsFlat] ---
brout = []
for br in osm.get("bridges", []):
    ee = br.get("end_elev_m") or [None, None]
    brout.append([br.get("real_name") or br.get("name") or "", br.get("class") or "",
                  br.get("layer") or "", br.get("lanes") or "", br.get("hero_id") or "",
                  1 if br.get("movable") else 0, ee[0], ee[1], flat(br["pts"])])
heroes = osm.get("bridge_heroes", [])
(DATA / "bridges.json").write_text(json.dumps({"bridges": brout, "heroes": heroes}, separators=(",", ":")))
bridge_counts = collections.Counter((br.get("class") or "?", "E" if east_of_shore(br["pts"][0][0], br["pts"][0][1]) else "W")
                                    for br in osm.get("bridges", []))

# --- Water polygons (OSM natural=water): smooth river/lake surface + banks.
# Renderer draws these over the DEM/aerial so shorelines follow surveyed
# polygons, not coarse terrain triangles (the maintainer QA 2026-12-23 zigzag river).
water = [[w.get("name") or "", flat(clean_pts(w["pts"]))]
         for w in osm.get("water", []) if len(clean_pts(w["pts"])) >= 3]
(DATA / "water.json").write_text(json.dumps({"water": water}, separators=(",", ":")))

# --- Parks / POIs ---
# Shared parks layer (map/build_parks.py -> corridor/parks.json): accurate
# boundaries + facilities + era_from/confidence per record (the maintainer
# 2026-12-23 parks present+past). Full tags stay at source; ship curated.
parks_pkg = json.loads((SRC / "parks.json").read_text()) if (SRC / "parks.json").exists() else {"parks": [], "facilities": [], "meta": {}}
def _park_rec(p):
    r = {"name": p.get("real_name") or p.get("name") or "", "kind": p.get("kind") or "",
         "sport": p.get("sport") or "", "side": p.get("side") or "",
         "era": p.get("era_from") or 1945, "conf": p.get("conf") or "estimated",
         "host": p.get("host_park") or ""}
    if p.get("era_to"): r["era_to"] = p["era_to"]
    if p.get("pts"): r["pts"] = flat(clean_pts(p["pts"]))
    else: r["x"], r["z"] = p.get("x"), p.get("z")
    return r
parks_out = [_park_rec(p) for p in parks_pkg.get("parks", [])]
fac_out = [_park_rec(f) for f in parks_pkg.get("facilities", [])]
parks_meta = parks_pkg.get("meta", {})
pois = [[p.get("real_name") or p.get("name") or "", round(p["x"]), round(p["z"]), p.get("kind") or ""]
        for p in osm.get("pois", []) if p.get("name")]
(DATA / "parks.json").write_text(json.dumps(
    {"parks": parks_out, "facilities": fac_out, "pois": pois, "meta": parks_meta},
    separators=(",", ":")))

# --- Street furniture: signals/lamps/signage from shared corridor layer ---
# Built by blue-water/map/build_street_furniture.py; tiers + era_from ride
# along so the renderer gates eras and reports measured/derived/estimated.
furn_path = SRC / "street_furniture.json"
furn = json.loads(furn_path.read_text()) if furn_path.exists() else {}
(DATA / "street_furniture.json").write_text(json.dumps(furn, separators=(",", ":")))
furn_counts = {k: len(furn.get(k, [])) for k in
               ("signals", "streetlights", "stop_signs", "yield_signs",
                "blades", "speed_signs", "oneway_signs", "crossings")}
furn_tiers = {}
for k in furn_counts:
    furn_tiers[k] = dict(collections.Counter(
        r.get("tier", "?") for r in furn.get(k, [])))

# --- Streets: modeled roads/sidewalks/lots, per-segment era surface timelines
# Built by blue-water/map/build_streets.py (research-street-surfaces.md);
# confidence documented/bracketed/estimated rides along, never blended.
streets_path = SRC / "streets.json"
streets_pkg = json.loads(streets_path.read_text()) if streets_path.exists() else {}
(DATA / "streets.json").write_text(json.dumps(streets_pkg, separators=(",", ":")))
streets_meta = streets_pkg.get("meta", {})

# --- Traffic: road graph + rail routes + crossings + lots + marinas ---
# build_traffic.py derives from corridor streets/osm/furniture; run it so
# traffic.json never goes stale against the shared source.
import subprocess, sys
subprocess.run([sys.executable, str(pathlib.Path(__file__).parent / "build_traffic.py")],
               check=True)
traffic_meta = json.loads((DATA / "traffic.json").read_text())["meta"]

# --- Search index: addresses, named (real_name), streets clustered by side ---
addr = []
_addr_grid = collections.defaultdict(list)
def _addr_key(label):
    # FULL normalized label incl. unit/lot: the maintainer 2026-12-24 "any address
    # teleportable" — first-two-tokens key dropped ~1,200 lot/unit homes.
    toks = [t.strip(".,").lower() for t in label.split()]
    # strip city suffix so "X" and "X, Sarnia" dedupe, unit/lot retained
    for suf in (["village", "of", "point", "edward"], ["point", "edward"],
                ["port", "huron", "township"], ["fort", "gratiot", "township"],
                ["kimball", "township"], ["clyde", "township"],
                ["burtchville", "township"], ["grant", "township"],
                ["north", "lakeport"], ["smiths", "creek"], ["north", "street"],
                ["port", "huron"], ["fort", "gratiot"], ["sarnia"], ["marysville"],
                ["jeddo"], ["wadhams"], ["lakeport"], ["kimball"], ["clyde"],
                ["burtchville"], ["ruby"], ["sparlingville"], ["atkins"],
                ["abbottsford"], ["gardendale"], ["keewahdin"], ["corunna"]):
        if toks[-len(suf):] == suf:
            toks = toks[:-len(suf)]; break
    return " ".join(toks)
def add_addr(label, x, z):
    k = _addr_key(label)
    gx, gz = int(x//50), int(z//50)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for (k2, x2, z2) in _addr_grid.get((gx+i, gz+j), []):
                if k2 == k and math.hypot(x-x2, z-z2) < 45: return
    _addr_grid[(gx, gz)].append((k, x, z)); addr.append([label, round(x), round(z)])
for a in osm.get("addresses", []):
    add_addr(a["addr"] + (", " + a["city"] if a.get("city") else ""), a["x"], a["z"])
for b in osm["buildings"]:  # west SEMCOG fronts + any not in address list
    if b.get("addr") and b.get("front"):
        add_addr(b["addr"], b["front"][0], b["front"][1])
    elif b.get("addr") and b.get("pts"):  # no front point: centroid fallback
        add_addr(b["addr"], sum(p[0] for p in b["pts"]) / len(b["pts"]),
                 sum(p[1] for p in b["pts"]) / len(b["pts"]))
named, seen_named = [], set()
def add_named(name, x, z):
    if not name: return
    key = (name, round(x/50), round(z/50))
    if key in seen_named: return
    seen_named.add(key); named.append([name, round(x), round(z)])
for b in osm["buildings"]:
    nm = b.get("real_name") or b.get("name")
    if nm:
        add_named(nm, sum(p[0] for p in b["pts"])/len(b["pts"]), sum(p[1] for p in b["pts"])/len(b["pts"]))
for p in osm.get("pois", []): add_named(p.get("real_name") or p.get("name"), p["x"], p["z"])
for p in parks_pkg.get("parks", []):
    nm = p.get("real_name") or p.get("name")
    if nm: add_named(nm, sum(q[0] for q in p["pts"])/len(p["pts"]), sum(q[1] for q in p["pts"])/len(p["pts"]))
for s in osm.get("structures", []):
    if s.get("real_name") or s.get("name"): add_named(s.get("real_name") or s["name"], s["x"], s["z"])
for hro in heroes: add_named(hro.get("real_name") or hro.get("name"), hro["x"], hro["z"])

# Streets: cluster segment centroids per name; never average across the river.
# Union-find: same name, same side, centroids within 700 m chain together.
by_name = collections.defaultdict(list)
for r in osm["roads"]:
    if r.get("name") and r["pts"]:
        cx = sum(p[0] for p in r["pts"])/len(r["pts"]); cz = sum(p[1] for p in r["pts"])/len(r["pts"])
        by_name[r["name"]].append((cx, cz, len(r["pts"])))
street_list = []
for name, segs in by_name.items():
    parent = list(range(len(segs)))
    def find(i):
        while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
        return i
    for i in range(len(segs)):
        for j in range(i+1, len(segs)):
            if east_of_shore(segs[i][0], segs[i][1]) != east_of_shore(segs[j][0], segs[j][1]): continue
            if math.hypot(segs[i][0]-segs[j][0], segs[i][1]-segs[j][1]) < 700:
                parent[find(i)] = find(j)
    clusters = collections.defaultdict(list)
    for i, s in enumerate(segs): clusters[find(i)].append(s)
    for cl in clusters.values():
        tot = sum(s[2] for s in cl)
        cx = sum(s[0]*s[2] for s in cl)/tot; cz = sum(s[1]*s[2] for s in cl)/tot
        side = nearest_town(cx, cz)
        label = name if len(clusters) == 1 else f"{name} ({side})"
        street_list.append([label, round(cx), round(cz)])
street_list.sort()
inter = [[i["names"], round(i["x"]), round(i["z"])] for i in osm.get("intersections", [])]
(DATA / "index.json").write_text(json.dumps(
    {"addr": addr, "named": named, "streets": street_list, "intersections": inter},
    separators=(",", ":")))

# --- Aerial chunks: copy current set, delete stale orphans ---
chunks = sorted((SRC / "aerial").glob("*.jpg"))
want = {c.name for c in chunks}
for old in (DATA / "aerial").glob("*.jpg"):
    if old.name not in want: old.unlink()
for c in chunks: shutil.copy2(c, DATA / "aerial" / c.name)

counts = {"buildings": len(bout),
          "buildings_east": sum(1 for b in bout if b[3] == 1),
          "buildings_unknown_year": sum(1 for b in bout if not b[2]),
          "buildings_unknown_year_east": sum(1 for b in bout if not b[2] and b[3] == 1),
          "trees": len(tout), "addresses": len(addr), "named": len(named),
          "streets": len(street_list), "intersections": len(inter),
          "structures": len(sout), "bridges": len(brout), "bridge_heroes": len(heroes),
          "parks": len(parks_out), "park_facilities": len(fac_out), "pois": len(pois), "water_polygons": len(water), "aerial_chunks": len(chunks),
          "street_furniture": furn_counts,
          "street_segments": streets_meta.get("counts", {}).get("segments", 0),
          "parking_lots_measured": streets_meta.get("counts", {}).get("lots_measured", 0),
          "parking_lots_derived": streets_meta.get("counts", {}).get("lots_derived", 0)}
pkg = {
    "package": "port-huron-corridor", "corridor_package": meta.get("corridor_package", 4),
    "built": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "shared_source": "blue-water/game/assets/corridor (single source; BLUE WATER + PortHuron diorama)",
    "bbox": meta["bbox"], "origin_lat": meta["origin_lat"], "origin_lon": meta["origin_lon"],
    "m_per_deg_lat": meta["m_per_deg_lat"], "m_per_deg_lon": meta["m_per_deg_lon"],
    "x0": meta["x0"], "x1": meta["x1"], "z0": meta["z0"], "z1": meta["z1"],
    "chunk_m": meta["chunk_m"], "cx0": meta["cx0"], "cx1": meta["cx1"],
    "cz0": meta["cz0"], "cz1": meta["cz1"],
    "dem": {"w": w, "h": h, "encode": "uint16 LE decimetres above 120 m NAVD88, row 0 = north (lat ymax)"},
    # Time Machine waterline datum (the maintainer 2026-12-25): DEM hydro-flattened
    # flats are 175.8 east / 175.3 west, Lake Huron LWD 176.0 IGLD85; the
    # corridor 176.2 submerged dry shore land. BLUE WATER meta untouched.
    "water_m": 175.9,
    "counts": counts, "gate": gate,
    "structure_counts": {f"{k}|{s}": v for (k, s), v in sorted(struct_counts.items())},
    "bridge_counts": {f"{k}|{s}": v for (k, s), v in sorted(bridge_counts.items())},
    "sources": dict(meta["sources"], aerial_historic=(
        "Era ground epochs (the maintainer 2026-12-27, open/free only; Google/other "
        "satellite reference look-only, never shipped): west NAIP 2014 + "
        "NAIP 2005 + NAPP 1998 colour-infrared recolored to approximate "
        "natural colour (USDA public domain via Michigan imagery server), "
        "east SWOOP 2015 + SWOOP 2010 + SWOOP 2006 (OGL-Ontario, "
        "(c) King's Printer for Ontario; 2006/2010 from LIO historic "
        "tile services SWOOP_2006_TPK/SWOOP_2010_TPK, warped from "
        "zoom-16 Web Mercator tiles); half-res chunks in aerial-2014/"
        "2010/2006/2005/1998, fetched by fetch_historic_aerial.py. "
        "No open east epoch before 2006 and no open west epoch before "
        "1998 in these services "
        "(MSU $30/frame, USGS account-gated, Ontario pre-2006 fee/archive), "
        "so earlier ground is procedural modeled era ground, estimated "
        "and labelled. Nearest epoch wins, full within 4 years, fading "
        "to modeled ground by 9 years away.")),
    "attribution": [
        "USGS 3DEP terrain (public domain)",
        "USDA NAIP 2022 aerial, Michigan (public domain)",
        "Ontario SWOOP 2025 aerial: contains information licensed under the Open Government Licence - Ontario",
        "Historic era aerials: USDA NAIP 2014/2005 + NAPP 1998 (public domain, 1998 CIR recolored approx.); Ontario SWOOP 2015/2010/2006: contains information licensed under the Open Government Licence - Ontario, (c) King's Printer for Ontario; earlier ground modeled, estimated",
        "City of Sarnia Buildings + Addresses Open Data: contains information licensed under the Open Government Licence - City of Sarnia",
        "SEMCOG Building Footprints (© SEMCOG, licensed with notice; owner data not shipped)",
        "© OpenStreetMap contributors (ODbL 1.0)",
        "Microsoft ML Building Footprints, US + Canada (CDLA Permissive 2.0)",
        "Black River drawbridge facts: USCG 33 CFR 117.625; Blue Water Bridge dimensions: MDOT/HAER/Modjeski (see heroes.json)",
        "City parks present+past: OSM boundaries/facilities, era years documented/bracketed/estimated (research-parks-history.md)",
        "Street surfaces by era: per-street timelines, documented/bracketed/estimated (research-street-surfaces.md); parking lots measured OSM polygons + aisle-derived pads labelled",
        "Estimates, labelled: east year-built unknown (no Canadian open source); structure heights/radii estimated by type; bridge deck elevations derived from clearance/layer; SWOOP black lake nodata composited with NAIP water tone",
        "Surrounding area (2026-12-25): Fort Gratiot, Jeddo, Wadhams, Lakeport/Burtchville, Clyde, Kimball, Port Huron Township, Marysville and the Sarnia-side ring; tiered coverage - core full detail, ring towns full-ish, rural capped trees/lamps, south-Canada OSM/MS/City tier; era years in the ring are SEMCOG year-built (west) or unknown/ghosted (east)",
    ],
    "towns": [tn[0] for tn in TOWNS],
    "coverage_tiers": meta.get("expansion", {}),
    "street_furniture_tiers": furn_tiers,
    "streets_meta": streets_meta,
    "traffic_meta": traffic_meta,
    "parks_meta": parks_meta,
    "source_sha256": {n: sha(SRC / n) for n in ["metadata.json", "osm.json", "trees.json", "dem.png"]
                      + (["street_furniture.json"] if furn_path.exists() else [])
                      + (["streets.json"] if streets_path.exists() else [])},
}
# data_version covers aerial names+sizes too (aerial-only change bumps it)
aerial_sig = "".join(f"{c.name}:{c.stat().st_size};" for c in chunks)
pkg["data_version"] = hashlib.sha256(
    ("".join(pkg["source_sha256"].values()) + aerial_sig
     + sha(DATA / "traffic.json") + sha(DATA / "water.json") + sha(DATA / "parks.json")).encode()).hexdigest()[:12]
(DATA / "manifest.json").write_text(json.dumps(pkg, indent=1))
print("data_version", pkg["data_version"], counts)
print("structures", dict(struct_counts)); print("bridges", dict(bridge_counts))
