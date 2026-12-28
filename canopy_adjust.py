#!/usr/bin/env python3
"""Second canopy calibration: district/density crown boost.
Dense-woods trees become canopy masses (radius cap 11 m), isolated town
trees cap 7.5 m radius. Rural districts remain perf-capped, labelled."""
import json, os, hashlib
from collections import Counter, defaultdict
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "site/data"); AERIAL = os.path.join(SITE, "aerial")
CORRIDOR = os.path.expanduser("~/workspace/blue-water/game/assets/corridor")
FORM_X = {0:0.8,1:1.25,2:1.05,3:0.7,4:1.5,5:1.15}
TARGET = {"W Port Huron core":1.25,"W Fort Gratiot/Lakeport":1.9,
 "W Jeddo/northwest rural":2.6,"W Wadhams/Kimball/Marysville":2.2,
 "E Sarnia core":2.0,"E Corunna/south":2.6,"E Point Edward/north":1.5}
def district(x,z):
    if x>=2900: return "E Sarnia core" if -6000<=z<=6000 else "E Point Edward/north" if z<-6000 else "E Corunna/south"
    if -4500<=x and -3500<=z<=6500: return "W Port Huron core"
    if z<-3500 and x>=-6500: return "W Fort Gratiot/Lakeport"
    if z<-3500: return "W Jeddo/northwest rural"
    return "W Wadhams/Kimball/Marysville"
src = json.load(open(f"{CORRIDOR}/trees.json")); trees = src["trees"]
grid = defaultdict(int)
for t in trees: grid[(int(t[0]//25), int(t[1]//25))] += 1
for t in trees:
    dens = sum(grid.get((int(t[0]//25)+dx, int(t[1]//25)+dz),0)
               for dx in (-1,0,1) for dz in (-1,0,1))
    mult = TARGET[district(t[0],t[1])]
    if dens < 6: mult = min(mult, 1.35)       # isolated town tree
    elif dens < 14: mult = min(mult, 1.8)
    cap_r = 11.0 if dens >= 14 else 7.5
    t[2] = round(min(t[2]*mult, cap_r/FORM_X.get(t[3],1.1)), 2)
# coverage re-measure (same method as canopy_match.py)
def west_mask(a):
    R,G,B = a[:,:,0],a[:,:,1],a[:,:,2]
    return ((2*G-R-B)>48)&(G>R+16)&(G>45)&(G<142)
def naked_mask(a):
    V=a.max(2); sat=V-a.min(2); grad=np.zeros_like(V)
    grad[:,1:]=np.maximum(grad[:,1:],np.abs(V[:,1:]-V[:,:-1]))
    grad[1:]=np.maximum(grad[1:],np.abs(V[1:]-V[:-1]))
    return (V<95)&(sat<55)&(grad>6)
def box_frac(mask,r=4):
    p=np.pad(mask.astype(np.float32),r,mode="edge")
    c=np.pad(p.cumsum(0).cumsum(1),((1,0),(1,0)))
    return (c[2*r+1:,2*r+1:]-c[:-2*r-1,2*r+1:]-c[2*r+1:,:-2*r-1]+c[:-2*r-1,:-2*r-1])/((2*r+1)**2)
stats=defaultdict(lambda:[0.0,0.0,0.0]); by_chunk=defaultdict(list)
for t in trees: by_chunk[(int(t[0]//1000),int(t[1]//1000))].append(t)
for cx in range(-17,14):
    for cz in range(-19,14):
        path=f"{AERIAL}/{cx}_{cz}.jpg"
        if not os.path.exists(path): continue
        a=np.asarray(Image.open(path).convert("RGB")).astype(np.int16)
        d=district(cx*1000+500,cz*1000+500)
        if cx<=2: aerial=float(west_mask(a).mean())*1e6
        else:
            frac=box_frac(naked_mask(a))
            aerial=float(((frac>0.20)&(frac<0.75)).mean())*1e6*0.55
        gridm=np.zeros((200,200),bool)
        for t in by_chunk.get((cx,cz),[]):
            r=t[2]*FORM_X.get(t[3],1.1); gx,gz=(t[0]-cx*1000)/5,(t[1]-cz*1000)/5; gr=r/5
            x0,x1=max(0,int(gx-gr)),min(200,int(gx+gr)+1)
            z0,z1=max(0,int(gz-gr)),min(200,int(gz+gr)+1)
            yy,xx=np.mgrid[z0:z1,x0:x1]
            gridm[z0:z1,x0:x1]|=(xx-gx)**2+(yy-gz)**2<=gr*gr
        stats[d][0]+=aerial; stats[d][1]+=float(gridm.mean())*1e6; stats[d][2]+=1e6
cov={d:{"aerial_canopy_pct":round(100*v[0]/v[2],2),
        "rendered_pct":round(100*v[1]/v[2],2),
        "ratio":round(v[1]/v[0],3) if v[0] else None}
     for d,v in sorted(stats.items())}
print(json.dumps(cov,indent=1))
src["canopy_coverage"]["after_calibration"]=cov
json.dump(src,open(f"{CORRIDOR}/trees.json","w"))
tout=[[round(t[0],1),round(t[1],1),round(t[2],1),t[3],round(t[4],1)] for t in trees]
json.dump({"species":src["species_counts"],"tiers":src["tiers"],"t":tout},
          open(f"{SITE}/trees.json","w"),separators=(",",":"))
man=json.load(open(f"{SITE}/manifest.json")); man["canopy_coverage"]=src["canopy_coverage"]
blob=open(f"{SITE}/trees.json","rb").read()
man["source_sha256"]["trees.json"]=hashlib.sha256(blob).hexdigest()
man["data_version"]=hashlib.sha256((man["data_version"]+man["source_sha256"]["trees.json"]).encode()).hexdigest()[:12]
json.dump(man,open(f"{SITE}/manifest.json","w"),indent=1)
rep=json.load(open(os.path.join(ROOT,"canopy-report.json")))
rep["after_calibration"]=cov; json.dump(rep,open(os.path.join(ROOT,"canopy-report.json"),"w"),indent=1)
print("total",len(trees),"data_version",man["data_version"])
