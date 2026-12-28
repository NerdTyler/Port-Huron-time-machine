#!/usr/bin/env python3
"""Rendered canopy vs aerial, all districts incl. expansion (the maintainer
2026-12-27: map should look like satellite with own trees making the
coverage). West NAIP leaf-on refined mask; east SWOOP leaf-off naked
crown inference (estimated, labelled). Rendered = union of crown discs
at current SP_FORM factors, 5 m raster; visual estimate applies Sam
cluster fill factor. Recall/precision vs aerial mask cells."""
import json, os, sys
from collections import defaultdict
from PIL import Image
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
AERIAL = os.path.join(ROOT, "site/data/aerial")
FORM = {0:0.84, 1:1.42, 2:1.28, 3:0.84, 4:1.56, 5:1.45}
FILL = 0.68  # Sam cluster geometry top-down fill of disc (measured est.)

def district(x, z):
    if x >= 2900:
        return "E Sarnia core" if -6000 <= z <= 7000 else \
               "E Point Edward/north" if z < -6000 else "E Corunna/south"
    if x < -21000: return "W Capac/far west"
    if z < -21000: return "W Lexington/north shore"
    if z > 14000: return "W St Clair/south"
    if -4500 <= x and -3500 <= z <= 6500: return "W Port Huron core"
    if z < -3500 and x >= -6500: return "W Fort Gratiot/Lakeport"
    if z < -3500: return "W Jeddo/northwest rural"
    return "W Wadhams/Kimball/Marysville"

def west_mask(a):
    R,G,B = a[:,:,0],a[:,:,1],a[:,:,2]
    return ((2*G-R-B) > 48) & (G > R+16) & (G > 45) & (G < 142)

def naked_frac(a):
    V = a.max(2); sat = V - a.min(2)
    grad = np.zeros_like(V)
    grad[:,1:] = np.maximum(grad[:,1:], np.abs(V[:,1:]-V[:,:-1]))
    grad[1:] = np.maximum(grad[1:], np.abs(V[1:]-V[:-1]))
    m = (V < 95) & (sat < 55) & (grad > 6)
    r = 4
    p = np.pad(m.astype(np.float32), r, mode="edge")
    c = np.pad(p.cumsum(0).cumsum(1), ((1,0),(1,0)))
    s = c[2*r+1:,2*r+1:] - c[:-2*r-1,2*r+1:] - c[2*r+1:,:-2*r-1] + c[:-2*r-1,:-2*r-1]
    return s / ((2*r+1)**2)

def down5(mask):
    """mask (512,698) -> 200x200 cells, cell canopy if >=25% mask px.
    Chunk is 1000x1000 m; image rows = z, cols = x."""
    h,w = mask.shape
    # sample grid centres then local mean via integral image
    p = np.pad(mask.astype(np.float32), ((1,0),(1,0))).cumsum(0).cumsum(1)
    ys = (np.arange(200)+0.5)*h/200; xs = (np.arange(200)+0.5)*w/200
    y0 = np.maximum(0,(ys-h/400).astype(int)); y1 = np.minimum(h,(ys+h/400).astype(int)+1)
    x0 = np.maximum(0,(xs-w/400).astype(int)); x1 = np.minimum(w,(xs+w/400).astype(int)+1)
    s = (p[np.ix_(y1,x1)] - p[np.ix_(y0,x1)] - p[np.ix_(y1,x0)] + p[np.ix_(y0,x0)])
    area = np.outer(y1-y0, x1-x0)
    return (s/np.maximum(area,1)) >= 0.25

def audit(trees):
    by_chunk = defaultdict(list)
    for t in trees: by_chunk[(int(t[0]//1000), int(t[1]//1000))].append(t)
    stats = defaultdict(lambda: dict(chunks=0, aerial=0.0, rendered=0.0,
                                     inter=0.0, trees=0))
    for f in sorted(os.listdir(AERIAL)):
        if not f.endswith(".jpg"): continue
        cx, cz = map(int, f[:-4].split("_"))
        a = np.asarray(Image.open(os.path.join(AERIAL,f)).convert("RGB")).astype(np.int16)
        d = district(cx*1000+500, cz*1000+500)
        if cx < 3:
            am = down5(west_mask(a))
        else:
            fr = naked_frac(a)
            am = down5((fr > 0.20) & (fr < 0.75))
            # inferred summer canopy area scale (prior method)
            am_area = float(am.mean()) * 0.55
        grid = np.zeros((200,200), bool)
        for t in by_chunk.get((cx,cz), []):
            r = t[2]*FORM.get(t[3],1.28)
            gx = (t[0]-cx*1000)/5; gz = (t[1]-cz*1000)/5; gr = r/5
            x0,x1 = max(0,int(gx-gr-1)), min(200,int(gx+gr+2))
            z0,z1 = max(0,int(gz-gr-1)), min(200,int(gz+gr+2))
            if x0>=x1 or z0>=z1: continue
            yy,xx = np.mgrid[z0:z1, x0:x1]
            grid[z0:z1,x0:x1] |= (xx+0.5-gx)**2 + (yy+0.5-gz)**2 <= gr*gr
        s = stats[d]; s["chunks"] += 1
        s["trees"] += len(by_chunk.get((cx,cz), []))
        s["aerial"] += (float(am.mean()) if cx < 3 else am_area) * 1e6
        s["rendered"] += float(grid.mean()) * 1e6
        s["inter"] += float((grid & am).mean()) * 1e6 * (1.0 if cx < 3 else 0.55)
    out = {}
    for d,s in sorted(stats.items()):
        land = s["chunks"]*1e6
        out[d] = dict(chunks=s["chunks"], trees=s["trees"],
            aerial_pct=round(100*s["aerial"]/land,2),
            rendered_disc_pct=round(100*s["rendered"]/land,2),
            ratio=round(s["rendered"]/s["aerial"],3) if s["aerial"] else None,
            visual_ratio=round(FILL*s["rendered"]/s["aerial"],3) if s["aerial"] else None,
            recall=round(s["inter"]/s["aerial"],3) if s["aerial"] else None,
            precision=round(s["inter"]/s["rendered"],3) if s["rendered"] else None)
    return out

if __name__ == "__main__":
    trees = json.load(open(os.path.join(ROOT,"site/data/trees.json")))["t"]
    res = audit(trees)
    print(f"trees {len(trees)}")
    for d,v in res.items(): print(d, v)
    if len(sys.argv) > 1:
        json.dump(res, open(sys.argv[1],"w"), indent=1)
