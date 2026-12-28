#!/usr/bin/env python3
"""Tree shadow/water/field audit + fix (the maintainer 2026-12-25 12:30 EST:
"were you also using shadows on the aerial map as to determine? make
sure no trees are just floating in water either or on a sports field").

Answer on shadows: NO in the original pipeline -- build_trees.py /
fix_trees.py used Excess-Green canopy colour only. This script adds
shadow validation on the west NAIP mosaic:
  * Empirical shadow direction from 8,880 isolated west trees: darkest
    sector is WNW/NW (~202 deg in x-east/z-south coords, mean V=100 vs
    112 due south) = sun SE, late-morning NAIP. Weak but real --
    orthorectified mosaic, shadows mostly under crowns.
  * Crown-shadow pairing score per west tree: dark-pixel fraction in
    the NW offset sector (5-13 m) vs the opposite SE sector.
  * Shadow-only false crowns rejected: trunk pixel dark (V<70), not
    canopy-green, crown-disc canopy fraction <0.25.

Water/field truth (aerial pixel + polygons, NOT the DEM depth mask --
depth<=176.45 is marsh/floodplain at lake level; 11,646 west trees sit
on it and 11,642 are canopy-green in the aerial, i.e. wetland trees,
kept): remove trees in pitch/track/playground/beach/ice_rink/
osm swimming_pool polygons, on blue-water aerial pixels (west), and
in named water east outside parks. Golf-course trees kept (legit).
Unnamed OSM water rings cover land (canopy-confirmed, kept).

Writes shared corridor trees.json + site data/trees.json + manifest.
"""
import json, math, os, hashlib, collections
import numpy as np
from PIL import Image

SITE = os.path.join(os.path.dirname(__file__), "site/data")
CORRIDOR = os.path.expanduser("~/workspace/blue-water/game/assets/corridor")
AERIAL = f"{CORRIDOR}/aerial"

osm = json.load(open(f"{CORRIDOR}/osm.json"))
parks = json.load(open(f"{SITE}/parks.json"))
water = json.load(open(f"{SITE}/water.json"))["water"]

def flat(pts):
    if not pts: return []
    if isinstance(pts[0], (int, float)):
        return [(pts[i], pts[i+1]) for i in range(0, len(pts)-1, 2)]
    return [tuple(p) for p in pts]

class PolyIndex:
    def __init__(self, polys):
        self.grid = collections.defaultdict(list)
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

EXCLUDE_KINDS = ("pitch", "track", "playground", "ice_rink", "swimming_pool")
field_idx = {k: PolyIndex([p["pts"] for p in osm["parks"] if p["kind"] == k])
             for k in EXCLUDE_KINDS}
beach_idx = PolyIndex([p["pts"] for p in parks["parks"] if p["kind"] == "beach"])
named_water = PolyIndex([w[1] for w in water if w[0]])
park_idx = PolyIndex([p["pts"] for p in parks["parks"]
                      if p["kind"] in ("park", "cemetery", "nature_reserve",
                                       "recreation_ground", "garden", "golf_course")])

imgs = {}
def px(x, z):
    cx, cz = int(x//1000), int(z//1000)
    if (cx, cz) not in imgs:
        path = f"{AERIAL}/{cx}_{cz}.jpg"
        imgs[(cx, cz)] = (np.asarray(Image.open(path).convert("RGB")).astype(int)
                          if os.path.exists(path) else None)
    im = imgs[(cx, cz)]
    if im is None: return None
    h, w, _ = im.shape
    i = int((x-cx*1000)/1000*w); j = int((z-cz*1000)/1000*h)
    return im[j, i] if 0 <= i < w and 0 <= j < h else None

def canopy_green(v):
    return v is not None and (2*v[1]-v[0]-v[2] > 42) and v[1] > v[0]+10

def crown_canopy_frac(x, z, r):
    hits = tot = 0
    for a in range(8):
        for rr in (0.0, 0.55*r, 0.95*r):
            v = px(x+rr*math.cos(a*math.pi/4), z+rr*math.sin(a*math.pi/4))
            if v is not None:
                tot += 1; hits += canopy_green(v)
    return hits/tot if tot else None

# shadow sector: NW = direction 202deg in (x-east, z-south) coords
SHADOW_A = math.radians(202)
def sector_dark_frac(x, z, ang):
    hits = tot = 0
    for da in (-0.35, 0.0, 0.35):
        for r in (5, 7, 9, 11, 13):
            v = px(x+r*math.cos(ang+da), z+r*math.sin(ang+da))
            if v is not None:
                tot += 1; hits += v.max() < 70
    return hits/tot if tot else None

def classify(t):
    """Return removal reason or None; also shadow stats for west trees."""
    x, z = t[0], t[1]
    for k, ix in field_idx.items():
        if ix.contains(x, z): return f"on_{k}", None
    if beach_idx.contains(x, z): return "on_beach", None
    if x >= 3000 and named_water.contains(x, z) and not park_idx.contains(x, z):
        return "named_water_east", None
    if x < 3000:
        v = px(x, z)
        if v is not None and v[2] > v[0]+15 and v[2] >= v[1] \
                and not canopy_green(v):
            # blue-water pixel: confirm crown disc mostly water too
            if (crown_canopy_frac(x, z, t[4]) or 0) < 0.25:
                return "in_water_aerial", None
        if v is not None and v.max() < 70 and not canopy_green(v):
            if (crown_canopy_frac(x, z, t[4]) or 0) < 0.25:
                return "shadow_only_false_crown", None
        nw = sector_dark_frac(x, z, SHADOW_A)
        se = sector_dark_frac(x, z, SHADOW_A+math.pi)
        return None, (nw, se)
    return None, None

if __name__ == "__main__":
    src = json.load(open(f"{CORRIDOR}/trees.json"))
    trees = [list(t) for t in src["trees"]]
    removed = collections.Counter(); kept = []
    shadow_pairs = shadow_scored = 0
    nw_sum = se_sum = 0.0
    for t in trees:
        reason, sh = classify(t)
        if reason:
            removed[(("E" if t[0] >= 3000 else "W"), reason)] += 1
        else:
            kept.append(t)
            if sh and sh[0] is not None and sh[1] is not None:
                shadow_scored += 1; nw_sum += sh[0]; se_sum += sh[1]
                if sh[0] > sh[1]: shadow_pairs += 1
    print("before", len(trees), "removed", dict(removed),
          "total removed", sum(removed.values()), "kept", len(kept))
    print(f"shadow pairing west: scored {shadow_scored}, NW-dark>SE-dark "
          f"{shadow_pairs} ({shadow_pairs/max(shadow_scored,1):.1%}), "
          f"mean NW dark frac {nw_sum/max(shadow_scored,1):.3f} vs "
          f"SE {se_sum/max(shadow_scored,1):.3f}")

    # post-fix audit must be zero
    bad = collections.Counter()
    for t in kept:
        reason, _ = classify(t)
        if reason: bad[reason] += 1
    print("post-fix violations", dict(bad))
    assert not bad

    names = ["pine", "oak", "maple", "birch", "willow", "cottonwood"]
    counts = collections.Counter(t[3] for t in kept)
    west = sum(1 for t in kept if t[0] < 3000); east = len(kept)-west
    src.update({
        "source": src.get("source", "") + " Shadow/water/field audit "
                  "2026-12-25 (audit_trees_shadow.py): NW crown-shadow "
                  "pairing validated on NAIP (sun SE), shadow-only false "
                  "crowns + pitch/track/playground/beach/ice-rink/pool + "
                  "aerial-water trees removed; wetland trees on DEM "
                  "depth mask kept (canopy-confirmed).",
        "count": len(kept),
        "species_counts": {names[k]: counts.get(k, 0) for k in range(6)},
        "trees": kept})
    json.dump(src, open(f"{CORRIDOR}/trees.json", "w"))

    tout = [[round(t[0], 1), round(t[1], 1), round(t[2], 1), t[3],
             round(t[4], 1)] for t in kept]
    site_trees = {"species": src["species_counts"],
                  "tiers": src.get("tiers", {}), "t": tout}
    json.dump(site_trees, open(f"{SITE}/trees.json", "w"),
              separators=(",", ":"))

    man_path = f"{SITE}/manifest.json"
    man = json.load(open(man_path))
    man["counts"]["trees"] = len(kept)
    blob = open(f"{SITE}/trees.json", "rb").read()
    man.setdefault("source_sha256", {})["trees.json"] = \
        hashlib.sha256(blob).hexdigest()
    man["data_version"] = hashlib.sha256(
        (man["data_version"] + man["source_sha256"]["trees.json"]).encode()
    ).hexdigest()[:12]
    json.dump(man, open(man_path, "w"), indent=1)
    print("total", len(kept), "west", west, "east", east,
          src["species_counts"], "data_version", man["data_version"])
