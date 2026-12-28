#!/usr/bin/env python3
"""Remove trees in roads/water/buildings/lots/pools/pitches/footways.
the maintainer 2026-12-27: "make sure trees arent in roads or in the water".
Water = inside a surveyed water polygon AND DEM ground below the
+0.18 dry-clamp (rendered sheet +0.06 covers the trunk base), or in
the main channel/lake test. Clipped-ring polygons cover dry land at
gy>=0.18 -- those trees stand on dry clamped terrain, kept. Marsh
exception: nature_reserve trees kept (canopy-confirmed, all dry)."""
import json, os
import numpy as np
from collections import Counter
from audit_trees_surfaces import build, classify
ROOT=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(ROOT,"site/data")
CORRIDOR=os.path.expanduser("~/workspace/blue-water/game/assets/corridor")
m=json.load(open(f"{SITE}/manifest.json"))
dem=np.fromfile(f"{SITE}/dem.bin",dtype='<u2').reshape(m['dem']['h'],m['dem']['w'])
def gy(x,z):
    u=(x-m['x0'])/(m['x1']-m['x0'])*(m['dem']['w']-1); v=(z-m['z0'])/(m['z1']-m['z0'])*(m['dem']['h']-1)
    i=max(0,min(m['dem']['w']-1,int(u))); j=max(0,min(m['dem']['h']-1,int(v)))
    return 120+dem[j,i]/10-m['water_m']
SHORE=[(-2600,900)]  # main-water test mirrors renderer inMainWater approx via lake rule below
def in_main(x,z):
    return z < -2400-max(0,x-2000)*0.08 and x>900
idx=build()
src=json.load(open(f"{CORRIDOR}/trees.json")); trees=[list(t) for t in src["trees"]]
kept=[]; removed=Counter()
for t in trees:
    ks=classify(idx,t); bad=None
    for k in ("building","lot","pool","pitch_beach","road","footway"):
        if k in ks: bad=k; break
    if not bad and any(k.endswith("water") for k in ks) and gy(t[0],t[1])<0.18:
        bad="water_low"
    if not bad and in_main(t[0],t[1]) and gy(t[0],t[1])<0.18:
        bad="main_water_low"
    if bad: removed[bad]+=1
    else: kept.append(t)
print("before",len(trees),"removed",dict(removed),sum(removed.values()),"kept",len(kept))
names={0:"pine",1:"oak",2:"maple",3:"birch",4:"willow",5:"cottonwood"}
species={names[k]:v for k,v in sorted(Counter(t[3] for t in kept).items())}
tiers=dict(src.get("tiers",{})); tiers["surface_cleanup_removed_2026-12-27"]=tiers.get("surface_cleanup_removed_2026-12-27",0)-sum(removed.values())
assert sum(tiers.values())==len(kept),(sum(tiers.values()),len(kept))
src["trees"]=kept; src["count"]=len(kept); src["species_counts"]=species; src["tiers"]=tiers
src["source"]=src.get("source","")+f" Surface cleanup 2026-12-27: removed {sum(removed.values())} trees in roads/water/buildings/lots/pools/pitches/footways {dict(removed)}; marsh nature-reserve canopy kept."
json.dump(src,open(f"{CORRIDOR}/trees.json","w"),separators=(",",":"))
tout=[[round(t[0],1),round(t[1],1),round(t[2],1),t[3],round(t[4],1)] for t in kept]
json.dump({"species":species,"tiers":tiers,"t":tout},open(f"{SITE}/trees.json","w"),separators=(",",":"))
man=json.load(open(f"{SITE}/manifest.json")); man["counts"]["trees"]=len(kept)
json.dump(man,open(f"{SITE}/manifest.json","w"),indent=1)
json.dump({"removed":dict(removed),"total_removed":sum(removed.values()),"kept":len(kept)},
          open(os.path.join(ROOT,"trees-surface-cleanup.json"),"w"),indent=1)
print("species",species)
