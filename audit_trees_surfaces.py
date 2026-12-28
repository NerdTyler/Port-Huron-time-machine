#!/usr/bin/env python3
"""Audit all trees vs roads/water/buildings/lots/pools/pitches/footways.
the maintainer 2026-12-27: trees not in roads or water. Marsh exception only
where inside nature_reserve park AND unnamed small water (canopy-
confirmed marsh/floodplain evidence from prior audit); named open
water always violation."""
import json, math, os, sys
from collections import Counter, defaultdict
ROOT=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(ROOT,"site/data")
CORRIDOR=os.path.expanduser("~/workspace/blue-water/game/assets/corridor")
def flat(pts):
    if not pts: return []
    if isinstance(pts[0],(int,float)): return [(pts[i],pts[i+1]) for i in range(0,len(pts)-1,2)]
    return [tuple(p) for p in pts]
class PolyIndex:
    def __init__(self,polys):
        self.grid=defaultdict(list)
        for pts in polys:
            p=flat(pts)
            if len(p)<3: continue
            xs=[q[0] for q in p]; zs=[q[1] for q in p]; bb=(min(xs),min(zs),max(xs),max(zs))
            for gx in range(int(bb[0]//100),int(bb[2]//100)+1):
                for gz in range(int(bb[1]//100),int(bb[3]//100)+1): self.grid[(gx,gz)].append((p,bb))
    def contains(self,x,z):
        for p,bb in self.grid.get((int(x//100),int(z//100)),[]):
            if not(bb[0]<=x<=bb[2] and bb[1]<=z<=bb[3]): continue
            inside=False
            for i in range(len(p)):
                ax,az=p[i]; bx,bz=p[(i+1)%len(p)]
                if (az>z)!=(bz>z) and x<(bx-ax)*(z-az)/(bz-az)+ax: inside=not inside
            if inside: return True
        return False
class SegIndex:
    def __init__(self,items):
        self.grid=defaultdict(list)
        for pts,half in items:
            p=flat(pts)
            for i in range(len(p)-1):
                a,b=p[i],p[i+1]; seg=(a[0],a[1],b[0],b[1],half)
                for gx in range(int(min(a[0],b[0])//100),int(max(a[0],b[0])//100)+1):
                    for gz in range(int(min(a[1],b[1])//100),int(max(a[1],b[1])//100)+1): self.grid[(gx,gz)].append(seg)
    def nearest(self,x,z):
        best=1e9
        for ax,az,bx,bz,half in self.grid.get((int(x//100),int(z//100)),[]):
            vx,vz=bx-ax,bz-az; L2=vx*vx+vz*vz
            t=0 if L2==0 else max(0,min(1,((x-ax)*vx+(z-az)*vz)/L2))
            d=math.hypot(x-(ax+t*vx),z-(az+t*vz))-half
            if d<best: best=d
        return best

def build():
    buildings=json.load(open(f"{SITE}/buildings.json"))["b"]; streets=json.load(open(f"{SITE}/streets.json"))
    water=json.load(open(f"{SITE}/water.json"))["water"]; parks=json.load(open(f"{SITE}/parks.json"))
    pools=json.load(open(f"{SITE}/pools.json"))["pools"]; osm=json.load(open(f"{CORRIDOR}/osm.json"))["parks"]
    return dict(
      building=PolyIndex([b[4] for b in buildings]),
      lot=PolyIndex([l["pts"] for l in streets["lots"]]),
      pool=PolyIndex([p["pts"] for p in pools]),
      pitch=PolyIndex([p["pts"] for p in osm if p["kind"] in ("pitch","track","playground","ice_rink","swimming_pool")]+[p["pts"] for p in parks["parks"] if p["kind"]=="beach"]),
      named_water=PolyIndex([w[1] for w in water if w[0]]),
      any_water=PolyIndex([w[1] for w in water]),
      nature=PolyIndex([p["pts"] for p in parks["parks"] if p["kind"]=="nature_reserve"]),
      park=PolyIndex([p["pts"] for p in parks["parks"] if p["kind"] in ("park","cemetery","nature_reserve","recreation_ground","garden","golf_course")]),
      road=SegIndex([(s["pts"],s.get("width",7)/2) for s in streets["segments"]]),
      foot=SegIndex([(f["pts"],1.2) for f in streets["footways"]]),
    )
def classify(idx,t):
    x,z=t[0],t[1]; out=[]
    if idx["building"].contains(x,z): out.append("building")
    if idx["lot"].contains(x,z): out.append("lot")
    if idx["pool"].contains(x,z): out.append("pool")
    if idx["pitch"].contains(x,z): out.append("pitch_beach")
    if idx["road"].nearest(x,z)<0.3: out.append("road")
    if idx["foot"].nearest(x,z)<-0.4: out.append("footway")
    if idx["any_water"].contains(x,z):
        if idx["named_water"].contains(x,z): out.append("named_water")
        elif idx["nature"].contains(x,z): out.append("marsh_exception")
        else: out.append("unnamed_water")
    return out
if __name__=="__main__":
    trees=json.load(open(f"{SITE}/trees.json"))["t"]; idx=build(); c=Counter(); examples=defaultdict(list)
    for t in trees:
        for k in classify(idx,t):
            c[k]+=1
            if len(examples[k])<5: examples[k].append(t)
    print("trees",len(trees)); print(dict(c)); print({k:v for k,v in examples.items()})
