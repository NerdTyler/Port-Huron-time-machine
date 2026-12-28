#!/usr/bin/env python3
"""Canopy infill round 2 (the maintainer 2026-12-27: "map to look like the
satellite footage with our own trees making the coverage").

Findings driving this: (1) expansion tier (45,173 trees appended
2026-12-26) never got the canopy_match crown calibration -- median
scale 2.1 / height 5.5 m shrubs, Lexington+St Clair rendered ~1% of
aerial; (2) Capac/far-west strip had ZERO trees; (3) rural districts
perf-capped at 10-18% disc ratio. Fix: recalibrate expansion tier
same x2.7 crown / x2.2 height as canopy_match.py, then infill
uncovered aerial canopy town-first (detail law), surface-excluded,
east naked-crown estimated labelled. Shared corridor source updated
(export-ready), site trees.json + manifest counts/tiers synced."""
import json, math, os, random
from collections import Counter, defaultdict
from PIL import Image
import numpy as np
from canopy_audit_2026 import district, west_mask, naked_frac, FORM

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "site/data")
AERIAL = os.path.join(SITE, "aerial")
CORRIDOR = os.path.expanduser("~/workspace/blue-water/game/assets/corridor")
rng = random.Random(20261227)
EXPANSION_START = 132494  # appended 2026-12-26, uncalibrated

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
            xs=[q[0] for q in p]; zs=[q[1] for q in p]
            bb=(min(xs),min(zs),max(xs),max(zs))
            for gx in range(int(bb[0]//100), int(bb[2]//100)+1):
                for gz in range(int(bb[1]//100), int(bb[3]//100)+1):
                    self.grid[(gx,gz)].append((p,bb))
    def contains(self,x,z):
        for p,bb in self.grid.get((int(x//100),int(z//100)),[]):
            if not (bb[0]<=x<=bb[2] and bb[1]<=z<=bb[3]): continue
            inside=False
            for i in range(len(p)):
                ax,az=p[i]; bx,bz=p[(i+1)%len(p)]
                if (az>z)!=(bz>z) and x<(bx-ax)*(z-az)/(bz-az)+ax: inside=not inside
            if inside: return True
        return False

class SegIndex:
    def __init__(self, items):
        self.grid=defaultdict(list)
        for pts,half in items:
            p=flat(pts)
            for i in range(len(p)-1):
                a,b=p[i],p[i+1]; seg=(a[0],a[1],b[0],b[1],half)
                for gx in range(int(min(a[0],b[0])//100),int(max(a[0],b[0])//100)+1):
                    for gz in range(int(min(a[1],b[1])//100),int(max(a[1],b[1])//100)+1):
                        self.grid[(gx,gz)].append(seg)
    def nearest(self,x,z):
        best=1e9
        for ax,az,bx,bz,half in self.grid.get((int(x//100),int(z//100)),[]):
            vx,vz=bx-ax,bz-az; L2=vx*vx+vz*vz
            t=0 if L2==0 else max(0,min(1,((x-ax)*vx+(z-az)*vz)/L2))
            d=math.hypot(x-(ax+t*vx),z-(az+t*vz))-half
            if d<best: best=d
        return best

buildings=json.load(open(f"{SITE}/buildings.json"))["b"]
streets=json.load(open(f"{SITE}/streets.json"))
water=json.load(open(f"{SITE}/water.json"))["water"]
parks=json.load(open(f"{SITE}/parks.json"))
pools=json.load(open(f"{SITE}/pools.json"))["pools"]
_osm=json.load(open(f"{CORRIDOR}/osm.json"))["parks"]
b_idx=PolyIndex([b[4] for b in buildings])
lot_idx=PolyIndex([l["pts"] for l in streets["lots"]])
pool_idx=PolyIndex([p["pts"] for p in pools])
pitch_idx=PolyIndex([p["pts"] for p in _osm if p["kind"] in
    ("pitch","track","playground","ice_rink","swimming_pool")]
    +[p["pts"] for p in parks["parks"] if p["kind"]=="beach"])
named_water=PolyIndex([w[1] for w in water if w[0]])
park_idx=PolyIndex([p["pts"] for p in parks["parks"] if p["kind"] in
    ("park","cemetery","nature_reserve","recreation_ground","garden","golf_course")])
road_idx=SegIndex([(s["pts"],s.get("width",7)/2) for s in streets["segments"]])
foot_idx=SegIndex([(f["pts"],1.2) for f in streets["footways"]])

def conflict(x,z):
    if b_idx.contains(x,z): return "building"
    if lot_idx.contains(x,z): return "lot"
    if pool_idx.contains(x,z): return "pool"
    if pitch_idx.contains(x,z): return "pitch"
    if road_idx.nearest(x,z)<0.3: return "road"
    if foot_idx.nearest(x,z)<-0.4: return "footway"
    if named_water.contains(x,z) and not park_idx.contains(x,z): return "water"
    return None

src=json.load(open(f"{CORRIDOR}/trees.json"))
trees=[list(t) for t in src["trees"]]
assert len(trees)==177667, len(trees)
# 1) recalibrate expansion tier (same factors as canopy_match.py)
for t in trees[EXPANSION_START:]:
    t[2]=round(min(7.0,max(3.0,t[2]*2.7)),2)
    t[4]=round(min(15.0,max(7.5,t[4]*2.2)),1)
print("recalibrated expansion",len(trees)-EXPANSION_START,flush=True)

placed=defaultdict(list)
for t in trees: placed[(int(t[0]//11),int(t[1]//11))].append(t)
def near_tree(x,z,d):
    for gx in(-1,0,1):
        for gz in(-1,0,1):
            for t in placed.get((int(x//11)+gx,int(z//11)+gz),[]):
                if (t[0]-x)**2+(t[1]-z)**2<d*d: return True
    return False
def covered(x,z):
    for gx in(-1,0,1):
        for gz in(-1,0,1):
            for t in placed.get((int(x//11)+gx,int(z//11)+gz),[]):
                r=t[2]*FORM.get(t[3],1.28)
                if (t[0]-x)**2+(t[1]-z)**2<(r+1.0)**2: return True
    return False

# town centres (world m) for detail-law chunk priority
CENTRES=[(0,3300),(0,-3300),(-2400,10000),(-3300,20000),(-6500,-29800),
 (-39200,300),(-10800,-16900),(-13000,7800),(4100,3300),(0,13300),
 (-6500,-24000),(-21000,-3000),(-33000,-8000),(-13600,-29800)]
CAPS={"W Port Huron core":6000,"W Fort Gratiot/Lakeport":9000,
 "W Wadhams/Kimball/Marysville":10000,"W Jeddo/northwest rural":9000,
 "W Lexington/north shore":11000,"W St Clair/south":11000,
 "W Capac/far west":15000,"E Sarnia core":8000,"E Corunna/south":4000,
 "E Point Edward/north":0}
added=Counter()
chunks=[]
for f in os.listdir(AERIAL):
    if f.endswith(".jpg"):
        cx,cz=map(int,f[:-4].split("_")); chunks.append((cx,cz))
def chunk_key(c):
    x,z=c[0]*1000+500,c[1]*1000+500
    return min((x-a)**2+(z-b)**2 for a,b in CENTRES)
chunks.sort(key=chunk_key)

for cx,cz in chunks:
    d=district(cx*1000+500,cz*1000+500)
    if added[d]>=CAPS.get(d,0): continue
    a=np.asarray(Image.open(f"{AERIAL}/{cx}_{cz}.jpg").convert("RGB")).astype(np.int16)
    h,w=a.shape[:2]
    if cx<3:
        m=west_mask(a)
        # local density: reuse naked_frac-style box via integral
        r=4; p=np.pad(m.astype(np.float32),r,mode="edge")
        c=np.pad(p.cumsum(0).cumsum(1),((1,0),(1,0)))
        frac=(c[2*r+1:,2*r+1:]-c[:-2*r-1,2*r+1:]-c[2*r+1:,:-2*r-1]+c[:-2*r-1,:-2*r-1])/((2*r+1)**2)
        ys,xs=np.where(m&(frac>0.28))
    else:
        frac=naked_frac(a)
        ys,xs=np.where((frac>0.20)&(frac<0.75))
    if not len(xs): continue
    order=rng.sample(range(len(xs)),min(len(xs),6000))
    for i in order:
        if added[d]>=CAPS.get(d,0): break
        x=cx*1000+(xs[i]+0.5)/w*1000; z=cz*1000+(ys[i]+0.5)/h*1000
        if cx<3 and x>=2900: continue
        if cx>=3 and x<3400: continue
        if covered(x,z) or near_tree(x,z,8.5) or conflict(x,z): continue
        if cx<3:
            dark=a[ys[i],xs[i],1]<95; roll=rng.random()
            sp=0 if (dark and roll<0.5) else 1 if roll<0.5 else 2 if roll<0.85 else 3
            scale=round(rng.uniform(4.2,6.2),2); height=round(rng.uniform(9.0,14.0),1)
        else:
            r_infer=3.2+4.5*float(frac[ys[i],xs[i]])
            roll=rng.random()
            sp=2 if roll<0.45 else 1 if roll<0.75 else 0 if roll<0.9 else 3
            scale=round(max(3.0,r_infer/FORM[sp]*1.6),2)
            height=round(rng.uniform(8.0,13.0),1)
        t=[round(x,1),round(z,1),scale,sp,height]
        trees.append(t); placed[(int(x//11),int(z//11))].append(t); added[d]+=1
print("added",dict(added),"total added",sum(added.values()),"trees",len(trees),flush=True)

# write corridor source + site data + manifest
names={0:"pine",1:"oak",2:"maple",3:"birch",4:"willow",5:"cottonwood"}
species={names[k]:v for k,v in sorted(Counter(t[3] for t in trees).items())}
tiers=dict(src.get("tiers",{}))
tiers["expansion_lexington_stclair_capac_2026-12-26"]=45173
tiers["canopy_infill_2026-12-27"]=sum(added.values())
src["trees"]=trees; src["count"]=len(trees); src["species_counts"]=species
src["tiers"]=tiers
src["source"]=src.get("source","")+" Round 2 2026-12-27: expansion tier crown-calibrated x2.7/x2.2 (was uncalibrated shrubs); uncovered-canopy infill town-first incl. Capac/far-west (was zero trees), east naked-crown estimated."
json.dump(src,open(f"{CORRIDOR}/trees.json","w"),separators=(",",":"))
tout=[[round(t[0],1),round(t[1],1),round(t[2],1),t[3],round(t[4],1)] for t in trees]
json.dump({"species":species,"tiers":tiers,"t":tout},
          open(f"{SITE}/trees.json","w"),separators=(",",":"))
man=json.load(open(f"{SITE}/manifest.json"))
man["counts"]["trees"]=len(trees)
json.dump(man,open(f"{SITE}/manifest.json","w"),indent=1)
json.dump({"added_by_district":dict(added),"total":len(trees)},
          open(os.path.join(ROOT,"canopy-infill-2026.json"),"w"),indent=1)
print("species",species)
