#!/usr/bin/env python3
"""Traffic + rail data builder for Port Huron Time Machine.

Reads shared corridor source (streets.json street ground layer, osm.json
rail, street_furniture.json signals/stops) and emits compact
site/data/traffic.json: directed road graph, rail routes (pathfound over
OSM rail ways), grade crossings, parking lots. Full-fidelity metadata
stays in corridor source; this ships the curated subset (metadata
maximalism: retain at source, curate to ship). No personal data.
Shared design: BLUE WATER can consume same graph/models with its own
state model (sporadic/disrepair) later.
"""
import json, math, pathlib, collections, heapq

SRC = pathlib.Path.home() / "workspace/blue-water/game/assets/corridor"
OUT = pathlib.Path(__file__).parent / "site/data/traffic.json"

streets = json.loads((SRC / "streets.json").read_text())
meta = json.loads((SRC / "metadata.json").read_text())
WATER_M = meta.get("depth", {}).get("water_m", 176.2)
# DEM ground (same decode as diorama build.py) for deck-elevation profiles.
# the maintainer QA 2026-12-23 "Cars under the water" / "traffic on them not under
# them": traffic rendered at terrain height, so bridge traffic drove at
# water level under the Blue Water spans and drawbridge decks.
from PIL import Image
_dem_im = Image.open(SRC / "dem.png").convert("RGB")
_dw, _dh = _dem_im.size
_dpx = _dem_im.load()
def ground_y(x, z):
    u = (x - meta["x0"]) / (meta["x1"] - meta["x0"]) * (_dw - 1)
    v = (z - meta["z0"]) / (meta["z1"] - meta["z0"]) * (_dh - 1)
    i = max(0, min(_dw - 2, int(u))); j = max(0, min(_dh - 2, int(v)))
    fu, fv = u - i, v - j
    g = lambda ii, jj: 120 + (((_dpx[ii, jj][0] << 16) | (_dpx[ii, jj][1] << 8)
                               | _dpx[ii, jj][2]) // 10) / 10
    return (g(i, j) * (1-fu) * (1-fv) + g(i+1, j) * fu * (1-fv)
            + g(i, j+1) * (1-fu) * fv + g(i+1, j+1) * fu * fv) - WATER_M
def bw_deck_y(x, z):
    # Blue Water Bridge deck profile, mirrors renderer hero deckY():
    # crown 48.5 m, 4.5% approach grades, blend to plaza/highway grade.
    ax, az = 0.947, 0.321  # span axis unit vector (chain direction)
    s_along = (x - 2155) * ax + (z - 140) * az
    y = max(15.0, 48.5 - 0.045 * max(0.0, abs(s_along) - 140))
    a = abs(s_along)
    if a > 700:
        g = max(ground_y(x, z), 0) + 0.6
        t = min(1.0, (a - 700) / 520); t = t * t * (3 - 2 * t)
        y = y * (1 - t) + g * t
    return y
# Blue Water rendered deck chains (site/index.html BW_N/BW_S + deckY):
# traffic elev must mirror the rendered deckStrip exactly, including the
# long approach viaducts, or cars drive on the ground road UNDER the
# approach deck (the maintainer QA 2026-12-24). Crown 48.5 N / 49.7 S.
BW_N = [[760,196],[845,164],[872,159],[1041,132],[1111,116],[1180,104],[1255,92],[1330,85],[1410,78],[1650,40],[1675,37],[1710,34],[1752,33],[1813,38],[1861,47],[1933,67],[2037,98],[2155,131],[2347,181],[2453,210],[2470,215],[2509,230],[2577,263],[2638,304],[2742,384],[2852,470],[2984,566],[3004,582],[3026,606],[3083,657],[3114,684],[3126,694],[3149,714],[3159,726],[3205,802],[3248,868],[3300,951],[3362,1038],[3402,1085]]
BW_S = [[700,340],[728,323],[761,296],[801,275],[852,259],[934,245],[1023,231],[1067,220],[1164,203],[1250,188],[1282,180],[1350,155],[1414,128],[1480,107],[1561,92],[1650,80],[1673,77],[1711,74],[1788,78],[1847,89],[1878,97],[2024,137],[2134,167],[2347,224],[2450,252],[2526,273],[2556,283],[2590,298],[2623,315],[2650,334],[2733,399],[2865,501],[2974,579],[2981,584],[3014,612],[3075,669],[3110,727],[3144,783],[3174,821],[3220,886],[3249,924],[3310,1005],[3333,1035],[3376,1085],[3419,1126]]
def _chain(pts, s0, crown):
    cum = [0]
    for i in range(1, len(pts)):
        cum.append(cum[-1] + math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]))
    return (pts, cum, s0, crown)
BW_CHAINS = [_chain(BW_N, 1429.1, 48.5), _chain(BW_S, 1502.4, 49.7)]
def bw_rendered_deck_y(x, z):
    """Rendered deckStrip height at (x,z) if within 22 m of a BW chain
    centreline, else None. Mirrors index.html deckY(s,crown,off)."""
    best = None
    for pts, cum, s0, crown in BW_CHAINS:
        for i in range(1, len(pts)):
            ax_, az_ = pts[i-1]; bx_, bz_ = pts[i]
            dx, dz = bx_-ax_, bz_-az_; L2 = dx*dx + dz*dz or 1
            t = max(0.0, min(1.0, ((x-ax_)*dx + (z-az_)*dz) / L2))
            d = math.hypot(x-(ax_+dx*t), z-(az_+dz*t))
            if d <= 22 and (best is None or d < best[0]):
                s = cum[i-1] + math.sqrt(L2) * t - s0
                y = max(15.0, crown - 0.045 * max(0.0, abs(s) - 140))
                a = abs(s)
                if a > 700:
                    g = max(ground_y(x, z), 0) + 0.6
                    tt = min(1.0, (a - 700) / 520); tt = tt*tt*(3-2*tt)
                    y = y * (1-tt) + g * tt
                best = (d, y)
    return best[1] if best else None
osm = json.loads((SRC / "osm.json").read_text())
furn = json.loads((SRC / "street_furniture.json").read_text())

# ---------- road graph ----------
CLASSES = ["motorway", "motorway_link", "trunk", "primary", "primary_link",
           "secondary", "secondary_link", "tertiary", "tertiary_link",
           "unclassified", "residential", "service", "busway"]
SPEED = {  # m/s free-flow defaults (maxspeed tags absent in streets layer;
           # furniture speed signs sparse) — estimated, labeled
    "motorway": 29, "motorway_link": 16, "trunk": 24, "primary": 17,
    "primary_link": 13, "secondary": 15, "secondary_link": 12,
    "tertiary": 13, "tertiary_link": 11, "unclassified": 11,
    "residential": 9, "service": 5, "busway": 11}

nodes = {}          # snapped key -> [x, z]
node_list = []
def node_id(x, z):
    k = (round(x / 2), round(z / 2))
    if k not in nodes:
        nodes[k] = len(node_list)
        node_list.append([round(x, 1), round(z, 1)])
    return nodes[k]

bridge_by_osm = {b.get("osm_id"): b for b in osm.get("bridges", []) if b.get("osm_id")}
hero_by_osm = {h.get("osm_way_id"): h for h in osm.get("bridge_heroes", []) if h.get("osm_way_id")}
edges = []          # [a,b,classIdx,lanes,oneway,width,born,scFrom,scTo,ptsFlat,named,elevFlat,isBridge]
skipped = collections.Counter()
for s in streets["segments"]:
    cls = s["class"]
    if cls not in CLASSES:
        skipped[cls] += 1
        continue
    pts = s["pts"]
    if len(pts) < 2:
        continue
    a = node_id(*pts[0]); b = node_id(*pts[-1])
    sc = s.get("streetcar") or [0, 0]
    # deck elevation profile per point (metres above water)
    hero = hero_by_osm.get(s.get("osm_id"))
    br = bridge_by_osm.get(s.get("osm_id"))
    name = s.get("name") or ""
    total = sum(math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1])
                for i in range(1, len(pts))) or 1
    elev, acc = [], 0
    for i, (x, z) in enumerate(pts):
        if i: acc += math.hypot(x-pts[i-1][0], z-pts[i-1][1])
        t = acc / total
        gy = ground_y(x, z)
        if hero and hero.get("deck_above_water_m"):
            y = float(hero["deck_above_water_m"])
        elif "Blue Water Bridge" in name:
            y = bw_deck_y(x, z)
        elif br:
            ee = br.get("end_elev_m") or [None, None]
            ya = ee[0] - WATER_M if ee[0] is not None else max(gy, 0) + 2
            yb = ee[1] - WATER_M if ee[1] is not None else max(gy, 0) + 2
            y = ya + (yb - ya) * t + math.sin(math.pi * t) * 0.8
            if gy < 0.4: y = max(y, 2.4)
        else:
            y = gy
        elev.append(max(y, gy if not (hero or br or "Blue Water" in name) else y))
    # Blue Water approach viaducts: motorway/link edges riding the
    # rendered deckStrip take its exact height (approach edges west of
    # the plaza previously sat at ground under the elevated deck).
    bw_deck = False
    if cls in ("motorway", "motorway_link"):
        for i, (x, z) in enumerate(pts):
            dy = bw_rendered_deck_y(x, z)
            if dy is not None and dy > elev[i]:
                elev[i] = dy
                if dy - max(ground_y(x, z), -0.5) > 3:
                    bw_deck = True
    is_bridge = 1 if (hero or br or "Blue Water Bridge" in name or bw_deck) else 0
    edges.append([a, b, CLASSES.index(cls), int(s.get("lanes") or 2),
                  int(s.get("oneway") or 0), round(float(s.get("width") or 7), 1),
                  int(s.get("born") or 0), int(sc[0]), int(sc[1]),
                  [round(c, 1) for p in pts for c in p],
                  1 if s.get("name") else 0,
                  [round(y, 1) for y in elev], is_bridge])

# Approach continuity: ramp non-bridge edges up to bridge deck elevation
# at shared nodes over ~80 m, so queues at an open draw stop ON the
# approach deck and traffic climbs viaducts instead of clipping through.
node_deck = {}
for e in edges:
    if e[12]:
        for nid, y in ((e[0], e[11][0]), (e[1], e[11][-1])):
            node_deck[nid] = max(node_deck.get(nid, -99), y)
for e in edges:
    if e[12]:
        continue
    flat, elev = e[9], e[11]
    cum = [0]
    for i in range(2, len(flat), 2):
        cum.append(cum[-1] + math.hypot(flat[i]-flat[i-2], flat[i+1]-flat[i-1]))
    L = cum[-1] or 1
    for nid, at_start in ((e[0], True), (e[1], False)):
        dy = node_deck.get(nid)
        if dy is None:
            continue
        for i in range(len(elev)):
            d = cum[i] if at_start else L - cum[i]
            if d < 85:
                t = 1 - d / 85; t = t * t * (3 - 2 * t)
                elev[i] = round(max(elev[i], elev[i] * (1 - t) + dy * t), 1)
# Merge harmonization: bridge/ramp edges meeting at a node with a
# moderate (<=6 m) elevation disagreement ramp up to the node deck over
# 60 m, so merging traffic does not pop vertically. Large jumps are
# grade separations (ground way snapped to deck node) — left alone;
# traffic.js routing refuses those transitions.
for _pass in range(3):  # short decks rise whole; approaches follow next pass
 node_max = {}
 for e in edges:
     if CLASSES[e[2]] == "service":
         continue
     for nid, y in ((e[0], e[11][0]), (e[1], e[11][-1])):
         node_max[nid] = max(node_max.get(nid, -99), y)
 for e in edges:
     if CLASSES[e[2]] == "service":
         continue
     flat, elev = e[9], e[11]
     cum = [0]
     for i in range(2, len(flat), 2):
         cum.append(cum[-1] + math.hypot(flat[i]-flat[i-2], flat[i+1]-flat[i-1]))
     L = cum[-1] or 1
     for nid, at_start in ((e[0], True), (e[1], False)):
         dy = node_max.get(nid)
         end_y = elev[0] if at_start else elev[-1]
         if dy is None or not (0.5 < dy - end_y <= 6):
             continue
         for i in range(len(elev)):
             d = cum[i] if at_start else L - cum[i]
             if d < 60:
                 t = 1 - d / 60; t = t * t * (3 - 2 * t)
                 elev[i] = round(max(elev[i], elev[i] * (1 - t) + dy * t), 1)
# bridge deck segments for free-drive/pedestrian surface queries:
# [x1,z1,x2,z2,y1,y2,halfWidth]
bridges_elev = []
for e in edges:
    if not e[12]:
        continue
    flat, elev = e[9], e[11]
    for i in range(len(elev) - 1):
        bridges_elev.append([flat[2*i], flat[2*i+1], flat[2*i+2], flat[2*i+3],
                             elev[i], elev[i+1], round(e[5] / 2 + 1.5, 1)])
# rail bridge decks (GTW Scherzer + generic rail bridges) for trains
for b in osm.get("bridges", []):
    if b.get("class") != "rail":
        continue
    hero = hero_by_osm.get(b.get("osm_id"))
    pts = b["pts"]
    ee = b.get("end_elev_m") or [None, None]
    for i in range(len(pts) - 1):
        if hero and hero.get("deck_above_water_m"):
            y1 = y2 = float(hero["deck_above_water_m"])
        else:
            y1 = (ee[0] - WATER_M) if ee[0] is not None else max(ground_y(*pts[i]), 0) + 2.4
            y2 = (ee[1] - WATER_M) if ee[1] is not None else max(ground_y(*pts[i+1]), 0) + 2.4
            if ground_y(*pts[i]) < 0.4: y1 = max(y1, 2.4)
            if ground_y(*pts[i+1]) < 0.4: y2 = max(y2, 2.4)
        bridges_elev.append([round(pts[i][0],1), round(pts[i][1],1),
                             round(pts[i+1][0],1), round(pts[i+1][1],1),
                             round(y1,1), round(y2,1), 3.5])
bridge_edge_count = sum(e[12] for e in edges)
bridge_samples = sum(len(e[11]) for e in edges if e[12])
print(f"bridge edges {bridge_edge_count}, deck samples {bridge_samples}, "
      f"deck segments {len(bridges_elev)}")

# ---------- rail graph + routes ----------
rail_ways = []
for w in osm["rail"]:
    tags = w.get("tags") or {}
    kind = w.get("kind") or tags.get("railway") or ""
    if kind in ("abandoned", "disused", "traverser", "platform", "facility"):
        continue
    if len(w["pts"]) < 2:
        continue
    rail_ways.append(w)

rnodes = {}; rnode_list = []
def rnode_id(x, z):
    # snap endpoints within 30 m (OSM rail ways often end a few metres
    # apart at switches; duplicate west/east copies offset similarly)
    gx, gz = int(x // 30), int(z // 30)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for nid in rnodes.get((gx+i, gz+j), []):
                nx, nz = rnode_list[nid]
                if math.hypot(nx-x, nz-z) < 30:
                    return nid
    nid = len(rnode_list)
    rnode_list.append((x, z))
    rnodes.setdefault((gx, gz), []).append(nid)
    return nid

radj = collections.defaultdict(list)   # node -> [(node, cost, wayIdx, reversed)]
for wi, w in enumerate(rail_ways):
    pts = w["pts"]
    a = rnode_id(*pts[0]); b = rnode_id(*pts[-1])
    L = sum(math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1])
            for i in range(1, len(pts)))
    tags = w.get("tags") or {}
    cost = L
    if tags.get("service") in ("yard", "spur", "siding", "crossover"):
        cost *= 6
    if tags.get("usage") == "main":
        cost *= 0.7
    radj[a].append((b, cost, wi, False))
    radj[b].append((a, cost, wi, True))

def nearest_rnode(x, z):
    return min(range(len(rnode_list)),
               key=lambda i: (rnode_list[i][0]-x)**2 + (rnode_list[i][1]-z)**2)

def rail_route(name, ax, az, bx, bz, era_from, kind):
    """Dijkstra between anchors; returns stitched polyline."""
    start, goal = nearest_rnode(ax, az), nearest_rnode(bx, bz)
    dist = {start: 0}; prev = {}
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == goal:
            break
        if d > dist.get(u, 1e18):
            continue
        for v, c, wi, rev in radj[u]:
            nd = d + c
            if nd < dist.get(v, 1e18):
                dist[v] = nd; prev[v] = (u, wi, rev)
                heapq.heappush(pq, (nd, v))
    if goal not in prev and goal != start:
        print("rail route FAILED", name)
        return None
    chain = []
    u = goal
    while u != start:
        p, wi, rev = prev[u]
        chain.append((wi, rev)); u = p
    chain.reverse()
    pts = []
    for wi, rev in chain:
        wp = rail_ways[wi]["pts"][::-1] if rev else rail_ways[wi]["pts"]
        for p in wp:
            if not pts or math.hypot(p[0]-pts[-1][0], p[1]-pts[-1][1]) > 2:
                pts.append([round(p[0], 1), round(p[1], 1)])
    L = sum(math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1])
            for i in range(1, len(pts)))
    print(f"rail {name}: {len(chain)} ways, {L:.0f} m, {pts[0]} -> {pts[-1]}")
    return {"name": name, "kind": kind, "era_from": era_from,
            "len_m": round(L), "pts": [c for p in pts for c in p]}

# Anchors from data census (see research-rail.md): Flint Sub west end,
# Strathroy Sub east, Mount Clemens Sub south-west, CSX north, Sarnia Sub
# south-east, Point Edward spur north-east.
rail_routes = [r for r in [
    rail_route("Flint Subdivision - St. Clair Tunnel - Strathroy Subdivision",
               -15878, 2288, 12200, 5200, 1891, "tunnel"),
    rail_route("Mount Clemens Subdivision - Port Huron",
               -15478, 11451, 580, 1731, 1859, "branch"),
    # CSX west line and Sarnia Subdivision are disconnected in OSM at the
    # demolished Pere Marquette Black River bridge gap; animate as two
    # routes rather than inventing track.
    rail_route("CSX Port Huron line", -850, 6800, -754, 4255, 1889, "branch"),
    rail_route("CSX Sarnia Subdivision", 962, 9759, 2983, 4109, 1889, "branch"),
    rail_route("Point Edward Spur", 3900, 2500, 3374, 1727, 1890, "spur"),
] if r]

# ---------- grade crossings: animated rail routes x road edges ----------
def seg_int(p, p2, q, q2):
    d = (p2[0]-p[0])*(q2[1]-q[1]) - (p2[1]-p[1])*(q2[0]-q[0])
    if abs(d) < 1e-9:
        return None
    t = ((q[0]-p[0])*(q2[1]-q[1]) - (q[1]-p[1])*(q2[0]-q[0])) / d
    u = ((q[0]-p[0])*(p2[1]-p[1]) - (q[1]-p[1])*(p2[0]-p[0])) / d
    if 0 <= t <= 1 and 0 <= u <= 1:
        return (p[0] + t*(p2[0]-p[0]), p[1] + t*(p2[1]-p[1]))
    return None

# spatial hash of road sub-segments
cell = 120
grid = collections.defaultdict(list)
for ei, e in enumerate(edges):
    flat = e[9]
    for i in range(0, len(flat)-2, 2):
        mx = (flat[i]+flat[i+2])/2; mz = (flat[i+1]+flat[i+3])/2
        grid[(int(mx//cell), int(mz//cell))].append(ei)

crossings = []   # [x, z, routeIdx, arcPosOnRoute]
seen = set()
for ri, route in enumerate(rail_routes):
    flat = route["pts"]
    arc = 0
    for i in range(0, len(flat)-2, 2):
        p = (flat[i], flat[i+1]); p2 = (flat[i+2], flat[i+3])
        seglen = math.hypot(p2[0]-p[0], p2[1]-p[1])
        cand = set()
        for gx in range(int(min(p[0], p2[0])//cell)-1, int(max(p[0], p2[0])//cell)+2):
            for gz in range(int(min(p[1], p2[1])//cell)-1, int(max(p[1], p2[1])//cell)+2):
                cand.update(grid.get((gx, gz), []))
        for ei in cand:
            eflat = edges[ei][9]
            for j in range(0, len(eflat)-2, 2):
                q = (eflat[j], eflat[j+1]); q2 = (eflat[j+2], eflat[j+3])
                hit = seg_int(p, p2, q, q2)
                if hit:
                    key = (round(hit[0]/25), round(hit[1]/25), ri)
                    if key in seen:
                        continue
                    seen.add(key)
                    d = math.hypot(hit[0]-p[0], hit[1]-p[1])
                    crossings.append([round(hit[0], 1), round(hit[1], 1), ri,
                                      round(arc + d, 1)])
        arc += seglen
print("grade crossings on animated routes:", len(crossings))

# ---------- parking lots: centroid + PCA frame + stalls + tier ----------
lots = []
for lot in streets["lots"]:
    pts = lot["pts"]
    if len(pts) < 3:
        continue
    cx = sum(p[0] for p in pts)/len(pts); cz = sum(p[1] for p in pts)/len(pts)
    sxx = sum((p[0]-cx)**2 for p in pts); szz = sum((p[1]-cz)**2 for p in pts)
    sxz = sum((p[0]-cx)*(p[1]-cz) for p in pts)
    ang = 0.5*math.atan2(2*sxz, sxx-szz)
    ca, sa = math.cos(ang), math.sin(ang)
    us = [(p[0]-cx)*ca + (p[1]-cz)*sa for p in pts]
    vs = [-(p[0]-cx)*sa + (p[1]-cz)*ca for p in pts]
    w = max(us)-min(us); h = max(vs)-min(vs)
    lots.append([round(cx, 1), round(cz, 1), round(ang, 3),
                 round(w, 1), round(h, 1), int(lot.get("stalls") or 0),
                 1 if lot.get("tier") == "measured" else 0])
print("lots:", len(lots), "stalls:", sum(l[5] for l in lots))

# ---------- marinas (OSM leisure=marina polygons in parks layer) ----------
marinas = []
for p in osm.get("parks", []):
    if p.get("kind") != "marina":
        continue
    pts = p["pts"]
    cx = sum(q[0] for q in pts)/len(pts); cz = sum(q[1] for q in pts)/len(pts)
    marinas.append({"name": p.get("real_name") or p.get("name") or "Marina",
                    "x": round(cx, 1), "z": round(cz, 1),
                    "pts": [round(c, 1) for q in pts for c in q]})
print("marinas:", [(m["name"], m["x"], m["z"]) for m in marinas])

out = {
    "meta": {
        "layer": "traffic",
        "built_by": "port-huron-diorama/build_traffic.py",
        "sources": "corridor streets.json (OSM roads, ODbL) + osm.json rail "
                   "(OSM, ODbL) + street_furniture.json signals/stops",
        "speeds": "class defaults estimated (maxspeed absent in streets "
                  "layer); era caps applied client-side",
        "counts": {"nodes": len(node_list), "edges": len(edges),
                   "rail_routes": len(rail_routes),
                   "crossings": len(crossings), "lots": len(lots),
                   "bridge_edges": bridge_edge_count, "deck_samples": bridge_samples,
                   "signals": len(furn.get("signals", [])),
                   "stop_signs": len(furn.get("stop_signs", []))},
        "skipped_classes": dict(skipped),
    },
    "classes": CLASSES,
    "speeds": [SPEED[c] for c in CLASSES],
    "nodes": node_list,
    "edges": edges,
    "rail": rail_routes,
    "crossings": crossings,
    "lots": lots,
    "marinas": marinas,
    "bridges_elev": bridges_elev,
}
OUT.write_text(json.dumps(out, separators=(",", ":")))
print("wrote", OUT, OUT.stat().st_size, "bytes;",
      len(node_list), "nodes", len(edges), "edges")
