#!/usr/bin/env python3
"""Tree placement audit vs aerial canopy + surface layers (the maintainer 2026-12-24).
Checks every shipped tree: in building/water/parking lot/pool polygon,
on road/footway surface, aerial canopy at trunk pixel, crown-disc canopy
fraction; canopy cover + tree density by side; canopy recall sample.
"""
import json, math, os, random
from collections import Counter, defaultdict
from PIL import Image
import numpy as np

SITE = os.path.join(os.path.dirname(__file__), "site/data")
AERIAL = os.path.expanduser("~/workspace/blue-water/game/assets/corridor/aerial")
trees = json.load(open(f"{SITE}/trees.json"))["t"]
buildings = json.load(open(f"{SITE}/buildings.json"))["b"]
streets = json.load(open(f"{SITE}/streets.json"))
water = json.load(open(f"{SITE}/water.json"))["water"]
parks = json.load(open(f"{SITE}/parks.json"))
pools = json.load(open(f"{SITE}/pools.json"))["pools"]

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
    def __init__(self, items):  # (pts, halfwidth, tag)
        self.grid = defaultdict(list)
        for pts, half, tag in items:
            p = flat(pts)
            for i in range(len(p)-1):
                a, b = p[i], p[i+1]
                seg = (a[0], a[1], b[0], b[1], half, tag)
                for gx in range(int(min(a[0],b[0])//100), int(max(a[0],b[0])//100)+1):
                    for gz in range(int(min(a[1],b[1])//100), int(max(a[1],b[1])//100)+1):
                        self.grid[(gx, gz)].append(seg)
    def nearest(self, x, z):
        best, tag = 1e9, ""
        for ax, az, bx, bz, half, tg in self.grid.get((int(x//100), int(z//100)), []):
            vx, vz = bx-ax, bz-az
            L2 = vx*vx+vz*vz
            t = 0 if L2 == 0 else max(0, min(1, ((x-ax)*vx+(z-az)*vz)/L2))
            d = math.hypot(x-(ax+t*vx), z-(az+t*vz)) - half
            if d < best: best, tag = d, tg
        return best, tag

b_idx = PolyIndex([b[4] for b in buildings])
w_idx = PolyIndex([w[1] for w in water])
lot_idx = PolyIndex([l["pts"] for l in streets["lots"]])
pool_idx = PolyIndex([p["pts"] for p in pools])
park_idx = PolyIndex([p["pts"] for p in parks["parks"] if p["kind"] in ("park","cemetery","nature_reserve","recreation_ground","garden")])
pitch_idx = PolyIndex([p["pts"] for p in parks["parks"] if p["kind"] in ("pitch",)])
road_idx = SegIndex([(s["pts"], s.get("width", 7)/2, s.get("class","")) for s in streets["segments"]])
foot_idx = SegIndex([(f["pts"], 1.2, "footway") for f in streets["footways"]])

# aerial canopy masks per chunk (same ExG mask as build_trees.py)
masks = {}
canopy_px = Counter(); total_px = Counter()
for cx in range(-3, 13):
    for cz in range(-5, 8):
        path = f"{AERIAL}/{cx}_{cz}.jpg"
        if not os.path.exists(path): continue
        img = np.asarray(Image.open(path).convert("RGB")).astype(int)
        R, G, B = img[:,:,0], img[:,:,1], img[:,:,2]
        exg = 2*G - R - B
        mask = (exg > 42) & (G > R+10) & (G > 40) & (G < 138)
        masks[(cx, cz)] = mask
        side = "E" if cx >= 3 else "W"
        canopy_px[side] += int(mask.sum()); total_px[side] += mask.size

def canopy_at(x, z):
    cx, cz = int(x//1000), int(z//1000)
    m = masks.get((cx, cz))
    if m is None: return None
    h, w = m.shape
    px = int((x - cx*1000)/1000*w); py = int((z - cz*1000)/1000*h)
    if 0 <= px < w and 0 <= py < h: return bool(m[py, px])
    return None

def crown_canopy_frac(x, z, r):
    hits = tot = 0
    for a in range(8):
        for rr in (0.0, 0.55*r, 0.95*r):
            v = canopy_at(x+rr*math.cos(a*math.pi/4), z+rr*math.sin(a*math.pi/4))
            if v is not None:
                tot += 1; hits += v
    return hits/tot if tot else None

bad = Counter(); side_n = Counter(); species_side = Counter()
canopy_hit = Counter(); crown_fracs = defaultdict(list)
examples = defaultdict(list)
for t in trees:
    x, z, scale, sp, cr = t
    side = "E" if x >= 3000 else "W"
    side_n[side] += 1; species_side[(side, sp)] += 1
    checks = []
    if b_idx.contains(x, z): checks.append("in_building")
    if w_idx.contains(x, z): checks.append("in_water")
    if lot_idx.contains(x, z): checks.append("in_parking_lot")
    if pool_idx.contains(x, z): checks.append("in_pool")
    rd, rclass = road_idx.nearest(x, z)
    if rd < 0: checks.append("on_road")
    elif rd < 2: checks.append("road_edge_lt2m")
    fd, _ = foot_idx.nearest(x, z)
    if fd < 0: checks.append("on_footway")
    if park_idx.contains(x, z): checks.append("in_park")
    for c in checks:
        bad[(side, c)] += 1
        if len(examples[c]) < 5: examples[c].append([x, z])
    v = canopy_at(x, z)
    if v is not None:
        canopy_hit[(side, "n")] += 1
        if v: canopy_hit[(side, "hit")] += 1
        f = crown_canopy_frac(x, z, cr)
        if f is not None: crown_fracs[side].append(f)

# canopy recall: sample canopy pixels, is there a tree within 9 m?
tgrid = defaultdict(list)
for t in trees: tgrid[(int(t[0]//50), int(t[1]//50))].append(t)
def tree_near(x, z, r=9):
    for gx in (-1, 0, 1):
        for gz in (-1, 0, 1):
            for t in tgrid.get((int(x//50)+gx, int(z//50)+gz), []):
                if (t[0]-x)**2 + (t[1]-z)**2 < r*r: return True
    return False
rng = random.Random(7)
recall = Counter()
for (cx, cz), m in masks.items():
    side = "E" if cx >= 3 else "W"
    ys, xs = np.where(m)
    if len(xs) == 0: continue
    idx = rng.sample(range(len(xs)), min(300, len(xs)))
    h, w = m.shape
    for i in idx:
        x = cx*1000 + (xs[i]+0.5)/w*1000; z = cz*1000 + (ys[i]+0.5)/h*1000
        if w_idx.contains(x, z) or b_idx.contains(x, z): continue
        recall[(side, "n")] += 1
        if tree_near(x, z): recall[(side, "hit")] += 1

print("trees", len(trees), dict(side_n))
print("species by side", {str(k): v for k, v in sorted(species_side.items())})
print("canopy cover aerial W %.3f E %.3f" % (canopy_px["W"]/total_px["W"], canopy_px["E"]/total_px["E"]))
for side in "WE":
    n = canopy_hit[(side, "n")]
    print(side, "trunk-on-canopy %.3f" % (canopy_hit[(side,"hit")]/n),
          "crown frac mean %.3f median %.3f" % (np.mean(crown_fracs[side]), np.median(crown_fracs[side])),
          "canopy recall@9m %.3f (n=%d)" % (recall[(side,"hit")]/max(recall[(side,"n")],1), recall[(side,"n")]))
for (side, c), v in sorted(bad.items()):
    print(side, c, v, "%.2f%%" % (100*v/side_n[side]))
print("examples", dict(examples))
