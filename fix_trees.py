#!/usr/bin/env python3
"""Tree placement fix (the maintainer 2026-12-24: trees where cover makes sense,
based on aerial + Street View reference; open imagery preferred).

Audit findings (audit_trees.py): west trunk-on-canopy 97.8% (NAIP
detection sound) but 604 on modelled road surface, 331 in parking
lots, 540 on footways, 33 in buildings; west canopy recall@9m 57.7%
(9m min-spacing under-fills woods); east (SWOOP leaf-off, ExG mask
~0) trees are OSM nodes + park scatter only -- residential Sarnia
yards/street rows largely bare.

Fix: (1) drop surface-conflict trees; (2) west canopy infill from
NAIP mask pixels >9m from a tree, strong ExG, surface-excluded;
(3) east yard + street-row modelled trees (estimated tier, labelled;
species by place from street-reference form), density calibrated
below west residential. Water-polygon trees kept where canopy-
confirmed (west) -- big unnamed OSM water rings overlap land;
named-lake east trees outside parks dropped.
Writes shared corridor trees.json + site data/trees.json + manifest
counts/tiers. Species: 0 pine 1 oak 2 maple 3 birch 4 willow 5 cottonwood.
"""
import json, math, os, random, hashlib
from collections import Counter, defaultdict
from PIL import Image
import numpy as np
from audit_trees import (PolyIndex, SegIndex, flat, SITE, AERIAL,
                         buildings, streets, water, parks, pools)

rng = random.Random(20261224)
CORRIDOR = os.path.expanduser("~/workspace/blue-water/game/assets/corridor")
src = json.load(open(f"{CORRIDOR}/trees.json"))
trees = [list(t) for t in src["trees"]]

b_idx = PolyIndex([b[4] for b in buildings])
lot_idx = PolyIndex([l["pts"] for l in streets["lots"]])
pool_idx = PolyIndex([p["pts"] for p in pools])
park_idx = PolyIndex([p["pts"] for p in parks["parks"]
                      if p["kind"] in ("park","cemetery","nature_reserve",
                                       "recreation_ground","garden","golf_course")])
# the maintainer 2026-12-25: no trees on a sports field / beach. Pitch/track/
# playground polygons live in corridor osm.json parks (site parks.json
# has no pitch kind -- the old pitch_idx here was silently empty).
_osm_parks = json.load(open(f"{CORRIDOR}/osm.json"))["parks"]
pitch_idx = PolyIndex([p["pts"] for p in _osm_parks
                       if p["kind"] in ("pitch", "track", "playground",
                                        "ice_rink", "swimming_pool")]
                      + [p["pts"] for p in parks["parks"]
                         if p["kind"] == "beach"])
named_water = PolyIndex([w[1] for w in water if w[0]])
road_idx = SegIndex([(s["pts"], s.get("width", 7)/2, s.get("class",""))
                     for s in streets["segments"]])
foot_idx = SegIndex([(f["pts"], 1.2, "footway") for f in streets["footways"]])

def surface_conflict(x, z):
    if b_idx.contains(x, z): return "building"
    if lot_idx.contains(x, z): return "parking_lot"
    if pool_idx.contains(x, z): return "pool"
    if pitch_idx.contains(x, z): return "pitch"
    if road_idx.nearest(x, z)[0] < 0.3: return "road"
    if foot_idx.nearest(x, z)[0] < -0.4: return "footway"
    return None

removed = Counter(); kept = []
for t in trees:
    x, z = t[0], t[1]
    c = surface_conflict(x, z)
    if not c and x >= 3000 and named_water.contains(x, z) \
            and not park_idx.contains(x, z):
        c = "named_water_east"
    if c: removed[c] += 1
    else: kept.append(t)
trees = kept
print("removed", dict(removed), "kept", len(trees))

placed = defaultdict(list)
for t in trees: placed[(int(t[0]//9), int(t[1]//9))].append((t[0], t[1]))
def too_close(x, z, d=9.0):
    for gx in (-1, 0, 1):
        for gz in (-1, 0, 1):
            for a, b in placed.get((int(x//9)+gx, int(z//9)+gz), []):
                if (x-a)**2 + (z-b)**2 < d*d: return True
    return False
def add(x, z, crown, species):
    scale = round(crown/2.6*rng.uniform(0.85, 1.25), 2)
    trees.append([round(x, 1), round(z, 1), scale, species, round(crown, 1)])
    placed[(int(x//9), int(z//9))].append((x, z))

# --- west canopy infill from NAIP mask (measured canopy, derived crown) ---
infill = 0
for cx in range(-3, 3):
    for cz in range(-5, 8):
        path = f"{AERIAL}/{cx}_{cz}.jpg"
        if not os.path.exists(path): continue
        img = np.asarray(Image.open(path).convert("RGB")).astype(int)
        R, G, B = img[:,:,0], img[:,:,1], img[:,:,2]
        exg = 2*G - R - B
        mask = (exg > 58) & (G > R+14) & (G > 40) & (G < 132)
        # dense-canopy only (woods/groves): mask fraction in 9x9 window
        pad = np.pad(mask.astype(float), 4)
        frac = sum(np.roll(np.roll(pad, dy, 0), dx, 1)
                   for dy in range(9) for dx in range(9))[4:-4, 4:-4]/81
        ys, xs = np.where(mask & (frac >= 0.55))
        order = rng.sample(range(len(xs)), len(xs)) if len(xs) else []
        h, w = mask.shape
        for i in order:
            x = cx*1000 + (xs[i]+0.5)/w*1000
            z = cz*1000 + (ys[i]+0.5)/h*1000
            if too_close(x, z, 8.0) or surface_conflict(x, z): continue
            dark = G[ys[i], xs[i]] < 82
            roll = rng.random()
            sp = 0 if (dark and roll < 0.55) else 1 if roll < 0.55 else 2 if roll < 0.88 else 3
            add(x, z, rng.uniform(2.4, 4.8), sp); infill += 1
print("west canopy infill", infill)

# --- east yard trees (modelled/estimated: SWOOP leaf-off, no canopy mask) ---
kinds = json.load(open(f"{SITE}/buildings.json"))["kinds"]
yard = 0
for b in buildings:
    pts = flat(b[4])
    cx_ = sum(p[0] for p in pts)/len(pts); cz_ = sum(p[1] for p in pts)/len(pts)
    if cx_ < 3000 or kinds[b[1]] not in ("house", "detached", "terrace"):
        continue
    if rng.random() > 0.30: continue
    for _ in range(6):
        a = rng.uniform(0, 2*math.pi); r = rng.uniform(9, 17)
        x, z = cx_+r*math.cos(a), cz_+r*math.sin(a)
        if too_close(x, z) or surface_conflict(x, z): continue
        if named_water.contains(x, z) and not park_idx.contains(x, z): continue
        roll = rng.random()
        sp = 2 if roll < 0.45 else 1 if roll < 0.75 else 0 if roll < 0.9 else 3
        add(x, z, rng.uniform(2.6, 5.0), sp); yard += 1
        break
print("east yard modelled", yard)

# --- east street rows (modelled/estimated, street-reference form) ---
rows = 0
for s in streets["segments"]:
    if s.get("class") not in ("residential", "tertiary", "secondary"):
        continue
    pts = flat(s["pts"])
    if not pts or pts[0][0] < 3000: continue
    half = s.get("width", 7)/2
    for i in range(len(pts)-1):
        ax, az = pts[i]; bx, bz = pts[i+1]
        L = math.hypot(bx-ax, bz-az)
        if L < 14: continue
        ux, uz = (bx-ax)/L, (bz-az)/L
        d = rng.uniform(4, 12)
        while d < L:
            side = 1 if rng.random() < 0.5 else -1
            off = half + rng.uniform(2.8, 4.2)
            x = ax+ux*d - uz*off*side; z = az+uz*d + ux*off*side
            if rng.random() < 0.35 and not too_close(x, z) \
                    and not surface_conflict(x, z) \
                    and not (named_water.contains(x, z)
                             and not park_idx.contains(x, z)):
                sp = 2 if rng.random() < 0.65 else 1
                add(x, z, rng.uniform(2.8, 4.8), sp); rows += 1
            d += rng.uniform(18, 28)
print("east street-row modelled", rows)

names = ["pine", "oak", "maple", "birch", "willow", "cottonwood"]
counts = Counter(t[3] for t in trees)
west = sum(1 for t in trees if t[0] < 3000); east = len(trees)-west
tiers = {"west_canopy_measured_derived": west,
         "east_osm_park_existing": east-yard-rows,
         "east_yard_street_modelled_estimated": yard+rows}
src.update({
    "source": "West: USDA NAIP 2022 canopy detection + canopy infill "
              "(public domain), surface-conflict trees removed 2026-12-24. "
              "East: OSM natural=tree nodes + park scatter + yard/street-row "
              "modelled (estimated; SWOOP leaf-off canopy mask near-zero, "
              "HRDEM LiDAR is the measured fix). Species by place from "
              "street-reference form (reference only). fix_trees.py",
    "count": len(trees),
    "species_counts": {names[k]: counts.get(k, 0) for k in range(6)},
    "tiers": tiers,
    "trees": trees})
json.dump(src, open(f"{CORRIDOR}/trees.json", "w"))

tout = [[round(t[0]), round(t[1]), round(t[2], 1), t[3], round(t[4], 1)]
        for t in trees]
json.dump({"species": src["species_counts"], "tiers": tiers, "t": tout},
          open(f"{SITE}/trees.json", "w"), separators=(",", ":"))

man_path = f"{SITE}/manifest.json"
man = json.load(open(man_path))
man["counts"]["trees"] = len(trees)
man["tree_tiers"] = tiers
man["sources"]["trees"] = src["source"]
man["sources"]["trees_east"] = ("east yard/street-row trees modelled "
    "(estimated) 2026-12-24; SWOOP leaf-off, HRDEM DSM-DTM measured fix queued")
blob = open(f"{SITE}/trees.json", "rb").read()
man["source_sha256"]["trees.json"] = hashlib.sha256(blob).hexdigest()
man["data_version"] = hashlib.sha256(
    (man["data_version"] + man["source_sha256"]["trees.json"]).encode()
).hexdigest()[:12]
json.dump(man, open(man_path, "w"), indent=1)
print("total", len(trees), "west", west, "east", east, src["species_counts"])
print("tiers", tiers, "data_version", man["data_version"])
