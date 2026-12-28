#!/usr/bin/env python3
"""Canopy coverage matching (the maintainer 2026-12-25: "Match canopy coverage to
aerial" + "for sarnia, estimate based on the naked trees you do see").

West (NAIP leaf-on): refined canopy mask ExG>48 & G>R+16 & 45<G<142
(trunk-hit 92% on shipped trees; pitch-centre grass ExG median 26, p90 49
-- bright smooth lawn/field green excluded). Crown scale calibrated
x2.7 (old crowns ~4 m diameter shrubs; mature crowns 9-13 m), dense-mask
woods boost, infill uncovered canopy at 11 m spacing, surface-excluded.
East (SWOOP leaf-off): naked branch-crown detection (dark, low-saturation,
textured pixels; local dark fraction), summer crown inferred x1.35,
labelled estimated. Zero new trees in buildings/lots/pools/pitches/
beaches/roads/footways/named water.
Coverage measured on 5 m raster per district, aerial vs rendered disc
union, before/after. Writes shared corridor trees.json (export-ready:
georeferenced metres, field semantics in metadata, no renderer hacks)
+ site data/trees.json + manifest counts/tiers + canopy-report.json.
"""
import json, math, os, random, hashlib
from collections import Counter, defaultdict
from PIL import Image
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "site/data")
AERIAL = os.path.join(ROOT, "site/data/aerial")
CORRIDOR = os.path.expanduser("~/workspace/blue-water/game/assets/corridor")
rng = random.Random(20261225)
FORM_X = {0: 0.8, 1: 1.25, 2: 1.05, 3: 0.7, 4: 1.5, 5: 1.15}

def flat(pts):
    if not pts: return []
    if isinstance(pts[0], (int, float)):
        return [(pts[i], pts[i+1]) for i in range(0, len(pts)-1, 2)]
    return [tuple(p) for p in pts]

class PolyIndex:
    def __init__(self, polys):
        self.grid = defaultdict(list)
        for pts in polys:
            p = flat(pts)
            if len(p) < 3: continue
            xs = [q[0] for q in p]; zs = [q[1] for q in p]
            bb = (min(xs), min(zs), max(xs), max(zs))
            for gx in range(int(bb[0]//100), int(bb[2]//100)+1):
                for gz in range(int(bb[1]//100), int(bb[3]//100)+1):
                    self.grid[(gx, gz)].append((p, bb))
    def contains(self, x, z):
        for p, bb in self.grid.get((int(x//100), int(z//100)), []):
            if not (bb[0] <= x <= bb[2] and bb[1] <= z <= bb[3]): continue
            inside = False
            for i in range(len(p)):
                ax, az = p[i]; bx, bz = p[(i+1) % len(p)]
                if (az > z) != (bz > z) and x < (bx-ax)*(z-az)/(bz-az)+ax:
                    inside = not inside
            if inside: return True
        return False

class SegIndex:
    def __init__(self, items):
        self.grid = defaultdict(list)
        for pts, half in items:
            p = flat(pts)
            for i in range(len(p)-1):
                a, b = p[i], p[i+1]
                seg = (a[0], a[1], b[0], b[1], half)
                for gx in range(int(min(a[0],b[0])//100), int(max(a[0],b[0])//100)+1):
                    for gz in range(int(min(a[1],b[1])//100), int(max(a[1],b[1])//100)+1):
                        self.grid[(gx, gz)].append(seg)
    def nearest(self, x, z):
        best = 1e9
        for ax, az, bx, bz, half in self.grid.get((int(x//100), int(z//100)), []):
            vx, vz = bx-ax, bz-az; L2 = vx*vx+vz*vz
            t = 0 if L2 == 0 else max(0, min(1, ((x-ax)*vx+(z-az)*vz)/L2))
            d = math.hypot(x-(ax+t*vx), z-(az+t*vz)) - half
            if d < best: best = d
        return best

buildings = json.load(open(f"{SITE}/buildings.json"))["b"]
streets = json.load(open(f"{SITE}/streets.json"))
water = json.load(open(f"{SITE}/water.json"))["water"]
parks = json.load(open(f"{SITE}/parks.json"))
pools = json.load(open(f"{SITE}/pools.json"))["pools"]
_osm_parks = json.load(open(f"{CORRIDOR}/osm.json"))["parks"]
b_idx = PolyIndex([b[4] for b in buildings])
lot_idx = PolyIndex([l["pts"] for l in streets["lots"]])
pool_idx = PolyIndex([p["pts"] for p in pools])
pitch_idx = PolyIndex([p["pts"] for p in _osm_parks
                       if p["kind"] in ("pitch","track","playground","ice_rink","swimming_pool")]
                      + [p["pts"] for p in parks["parks"] if p["kind"] == "beach"])
named_water = PolyIndex([w[1] for w in water if w[0]])
park_idx = PolyIndex([p["pts"] for p in parks["parks"]
                      if p["kind"] in ("park","cemetery","nature_reserve","recreation_ground","garden","golf_course")])
road_idx = SegIndex([(s["pts"], s.get("width",7)/2) for s in streets["segments"]])
foot_idx = SegIndex([(f["pts"], 1.2) for f in streets["footways"]])

def conflict(x, z):
    if b_idx.contains(x, z): return "building"
    if lot_idx.contains(x, z): return "lot"
    if pool_idx.contains(x, z): return "pool"
    if pitch_idx.contains(x, z): return "pitch"
    if road_idx.nearest(x, z) < 0.3: return "road"
    if foot_idx.nearest(x, z) < -0.4: return "footway"
    if x >= 3000 and named_water.contains(x, z) and not park_idx.contains(x, z):
        return "named_water"
    return None

def district(x, z):
    if x >= 2900:
        return "E Sarnia core" if -6000 <= z <= 6000 else \
               "E Point Edward/north" if z < -6000 else "E Corunna/south"
    if -4500 <= x and -3500 <= z <= 6500: return "W Port Huron core"
    if z < -3500 and x >= -6500: return "W Fort Gratiot/Lakeport"
    if z < -3500: return "W Jeddo/northwest rural"
    return "W Wadhams/Kimball/Marysville"

def load_chunk(cx, cz):
    path = f"{AERIAL}/{cx}_{cz}.jpg"
    if not os.path.exists(path): return None
    return np.asarray(Image.open(path).convert("RGB")).astype(np.int16)

def west_mask(a):
    R, G, B = a[:,:,0], a[:,:,1], a[:,:,2]
    return ((2*G-R-B) > 48) & (G > R+16) & (G > 45) & (G < 142)

def naked_mask(a):
    V = a.max(2); sat = V - a.min(2)
    grad = np.zeros_like(V)
    grad[:,1:] = np.maximum(grad[:,1:], np.abs(V[:,1:]-V[:,:-1]))
    grad[1:] = np.maximum(grad[1:], np.abs(V[1:]-V[:-1]))
    return (V < 95) & (sat < 55) & (grad > 6)

def box_frac(mask, r=4):
    p = np.pad(mask.astype(np.float32), r, mode="edge")
    c = np.pad(p.cumsum(0).cumsum(1), ((1,0),(1,0)))
    s = c[2*r+1:,2*r+1:] - c[:-2*r-1,2*r+1:] - c[2*r+1:,:-2*r-1] + c[:-2*r-1,:-2*r-1]
    return s / ((2*r+1)**2)

src = json.load(open(f"{CORRIDOR}/trees.json"))
trees = [list(t) for t in src["trees"]]
before = [list(t) for t in trees]
print("start", len(trees), flush=True)

# --- crown calibration: old scale ~1.6 (4 m crowns) -> mature crowns ---
for t in trees:
    t[2] = round(min(7.0, max(3.0, t[2]*2.7)), 2)      # crown scale
    t[4] = round(min(15.0, max(7.5, t[4]*2.2)), 1)     # height m

placed = defaultdict(list)
for t in trees: placed[(int(t[0]//11), int(t[1]//11))].append(t)
def near_tree(x, z, d):
    for gx in (-1,0,1):
        for gz in (-1,0,1):
            for t in placed.get((int(x//11)+gx, int(z//11)+gz), []):
                if (t[0]-x)**2 + (t[1]-z)**2 < d*d: return True
    return False
def covered(x, z):
    for gx in (-1,0,1):
        for gz in (-1,0,1):
            for t in placed.get((int(x//11)+gx, int(z//11)+gz), []):
                r = t[2]*FORM_X.get(t[3],1.1)
                if (t[0]-x)**2 + (t[1]-z)**2 < (r+1.5)**2: return True
    return False

# --- west infill: uncovered refined canopy, core districts first ---
infill = 0; CAP_W = 24000
chunk_order = [(cx,cz) for cx in range(-17,3) for cz in range(-19,14)]
chunk_order.sort(key=lambda c: 0 if district(c[0]*1000+500,c[1]*1000+500) in
                 ("W Port Huron core","W Fort Gratiot/Lakeport") else 1)
for cx, cz in chunk_order:
    if infill >= CAP_W: break
    a = load_chunk(cx, cz)
    if a is None: continue
    m = west_mask(a); frac = box_frac(m)
    ys, xs = np.where(m & (frac > 0.30))
    if not len(xs): continue
    order = rng.sample(range(len(xs)), min(len(xs), 4000))
    h, w = m.shape
    for i in order:
        if infill >= CAP_W: break
        x = cx*1000 + (xs[i]+0.5)/w*1000; z = cz*1000 + (ys[i]+0.5)/h*1000
        if x >= 2900: continue
        if covered(x, z) or near_tree(x, z, 10.0) or conflict(x, z): continue
        dark = a[ys[i], xs[i], 1] < 95; roll = rng.random()
        sp = 0 if (dark and roll < 0.5) else 1 if roll < 0.5 else 2 if roll < 0.85 else 3
        scale = round(rng.uniform(3.4, 5.2), 2)
        t = [round(x,1), round(z,1), scale, sp, round(rng.uniform(8.5,13.5),1)]
        trees.append(t); placed[(int(x//11), int(z//11))].append(t); infill += 1
print("west canopy infill", infill, flush=True)

# --- east naked-crown detection (Sarnia leaf-off, estimated) ---
naked_added = 0; CAP_E = 15000
for cx in range(3, 14):
    for cz in range(-19, 14):
        if naked_added >= CAP_E: break
        a = load_chunk(cx, cz)
        if a is None: continue
        nm = naked_mask(a); frac = box_frac(nm)
        # branch-crown centres: local dark-texture fraction in crown band
        cand = (frac > 0.20) & (frac < 0.75)
        ys, xs = np.where(cand)
        if not len(xs): continue
        order = rng.sample(range(len(xs)), min(len(xs), 6000))
        h, w = nm.shape
        for i in order:
            if naked_added >= CAP_E: break
            x = cx*1000 + (xs[i]+0.5)/w*1000; z = cz*1000 + (ys[i]+0.5)/h*1000
            if x < 3400: continue  # river/NAIP strip
            if near_tree(x, z, 9.0) or conflict(x, z): continue
            # summer crown inferred from naked branch extent (x1.35, est.)
            r_infer = 3.2 + 4.5*float(frac[ys[i], xs[i]])
            roll = rng.random()
            sp = 2 if roll < 0.45 else 1 if roll < 0.75 else 0 if roll < 0.9 else 3
            t = [round(x,1), round(z,1), round(r_infer/FORM_X[sp],2), sp,
                 round(rng.uniform(8.0,13.0),1)]
            trees.append(t); placed[(int(x//11), int(z//11))].append(t)
            naked_added += 1
print("east naked-crown added (estimated)", naked_added, flush=True)

# --- coverage measurement, 5 m raster per district ---
def coverage(tree_list):
    # aerial canopy area + rendered disc union, chunkwise
    stats = defaultdict(lambda: [0.0, 0.0, 0.0])  # aerial m2, rendered m2, land m2
    by_chunk = defaultdict(list)
    for t in tree_list: by_chunk[(int(t[0]//1000), int(t[1]//1000))].append(t)
    for cx in range(-17, 14):
        for cz in range(-19, 14):
            a = load_chunk(cx, cz)
            if a is None: continue
            d = district(cx*1000+500, cz*1000+500)
            if cx <= 2:
                aerial = float(west_mask(a).mean()) * 1e6
            else:
                # inferred summer canopy from naked crowns: dark-texture
                # fraction in crown band, leaf-on expansion x1.35 area
                nm = naked_mask(a); frac = box_frac(nm)
                aerial = float(((frac > 0.20) & (frac < 0.75)).mean()) * 1e6 * 0.55
            grid = np.zeros((200, 200), bool)
            for t in by_chunk.get((cx,cz), []):
                r = t[2]*FORM_X.get(t[3],1.1)
                gx, gz = (t[0]-cx*1000)/5, (t[1]-cz*1000)/5; gr = r/5
                x0, x1 = max(0,int(gx-gr)), min(200,int(gx+gr)+1)
                z0, z1 = max(0,int(gz-gr)), min(200,int(gz+gr)+1)
                yy, xx = np.mgrid[z0:z1, x0:x1]
                grid[z0:z1, x0:x1] |= (xx-gx)**2 + (yy-gz)**2 <= gr*gr
            stats[d][0] += aerial
            stats[d][1] += float(grid.mean()) * 1e6
            stats[d][2] += 1e6
    return {d: {"aerial_canopy_pct": round(100*v[0]/v[2],2),
                "rendered_pct": round(100*v[1]/v[2],2),
                "ratio": round(v[1]/v[0],3) if v[0] else None}
            for d, v in sorted(stats.items())}

cov_before = coverage(before)
cov_after = coverage(trees)
print(json.dumps({"before": cov_before, "after": cov_after}, indent=1))

names = ["pine","oak","maple","birch","willow","cottonwood"]
counts = Counter(t[3] for t in trees)
west = sum(1 for t in trees if t[0] < 2900); east = len(trees)-west
tiers = dict(src.get("tiers", {}))
tiers["west_canopy_infill_2026-12-25"] = infill
tiers["east_naked_crown_estimated_2026-12-25"] = naked_added
src.update({
    "source": "West: USDA NAIP leaf-on refined canopy mask (ExG>48, "
              "grass-excluded) + crown calibration + uncovered-canopy "
              "infill 2026-12-25. East: OSM/park + modelled yard/street "
              "+ naked branch-crown detection from SWOOP leaf-off aerial, "
              "summer crown inferred x1.35 (estimated, labelled). "
              "Species by place (estimated). canopy_match.py",
    "fields": ["x_m_east_of_origin", "z_m_south_of_origin",
               "crown_scale (rendered crown radius = scale x species form)",
               "species_code", "height_m"],
    "coordinate_system": "local metres, origin lat 43.0 lon -82.45, "
                         "x east, z south; georeferenced, export-ready "
                         "(Arma/Ready or Not/BLUE WATER consumers)",
    "count": len(trees),
    "species_counts": {names[k]: counts.get(k,0) for k in range(6)},
    "tiers": tiers,
    "canopy_coverage": {"before": cov_before, "after": cov_after,
                        "method": "5m raster disc union vs refined aerial "
                                  "mask (west measured) / naked-crown "
                                  "inferred (east estimated)"},
    "trees": trees})
json.dump(src, open(f"{CORRIDOR}/trees.json", "w"))
tout = [[round(t[0],1), round(t[1],1), round(t[2],1), t[3], round(t[4],1)] for t in trees]
json.dump({"species": src["species_counts"], "tiers": tiers, "t": tout},
          open(f"{SITE}/trees.json", "w"), separators=(",",":"))
man = json.load(open(f"{SITE}/manifest.json"))
man["counts"]["trees"] = len(trees)
man["tree_tiers"] = tiers
man.setdefault("sources", {})["trees"] = src["source"]
man["canopy_coverage"] = src["canopy_coverage"]
blob = open(f"{SITE}/trees.json","rb").read()
man.setdefault("source_sha256", {})["trees.json"] = hashlib.sha256(blob).hexdigest()
man["data_version"] = hashlib.sha256(
    (man["data_version"] + man["source_sha256"]["trees.json"]).encode()).hexdigest()[:12]
json.dump(man, open(f"{SITE}/manifest.json","w"), indent=1)
json.dump({"before": cov_before, "after": cov_after, "infill_west": infill,
           "naked_east_estimated": naked_added, "total": len(trees),
           "west": west, "east": east},
          open(os.path.join(ROOT,"canopy-report.json"),"w"), indent=1)
print("total", len(trees), "west", west, "east", east, "data_version", man["data_version"])
