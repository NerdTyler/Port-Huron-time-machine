#!/usr/bin/env python3
"""Bridge regression audit (the maintainer 2026-12-24: bridges where cars drive,
not underneath on a road under the bridge).
Checks: surfaceY deck coverage, node elev continuity, phantom parallel
ground edges under decks, low edges over water, ground road ribbons
rendered under bridge decks, elevated approaches above ground ribbons."""
import json, math, pathlib
from collections import defaultdict, Counter
from PIL import Image
SRC = pathlib.Path.home() / "workspace/blue-water/game/assets/corridor"
HERE = pathlib.Path(__file__).parent
meta = json.load(open(SRC / "metadata.json")); WATER = meta["depth"]["water_m"]
im = Image.open(SRC / "dem.png").convert("RGB"); dw, dh = im.size; px = im.load()
def ground_y(x, z):
    u = (x - meta["x0"]) / (meta["x1"] - meta["x0"]) * (dw - 1)
    v = (z - meta["z0"]) / (meta["z1"] - meta["z0"]) * (dh - 1)
    i = max(0, min(dw - 2, int(u))); j = max(0, min(dh - 2, int(v)))
    fu, fv = u - i, v - j
    g = lambda ii, jj: 120 + (((px[ii, jj][0] << 16) | (px[ii, jj][1] << 8) | px[ii, jj][2]) // 10) / 10
    return (g(i, j) * (1 - fu) * (1 - fv) + g(i + 1, j) * fu * (1 - fv)
            + g(i, j + 1) * (1 - fu) * fv + g(i + 1, j + 1) * fu * fv) - WATER
t = json.load(open(HERE / 'site/data/traffic.json')); edges = t['edges']; classes = t['classes']
segs = t['bridges_elev']
# 1 surfaceY grid coverage (traffic.js: midpoint cell 200, search +-1)
grid = {}
for s in segs:
    k = (math.floor(((s[0] + s[2]) / 2) / 200), math.floor(((s[1] + s[3]) / 2) / 200))
    grid.setdefault(k, []).append(s)
def surfaceY(x, z):
    y = max(ground_y(x, z), 0); cx, cz = math.floor(x / 200), math.floor(z / 200)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for s in grid.get((cx + i, cz + j), []):
                dx, dz = s[2] - s[0], s[3] - s[1]; L2 = dx * dx + dz * dz or 1
                tt = max(0, min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / L2))
                if math.hypot(x - (s[0] + dx * tt), z - (s[1] + dz * tt)) <= s[6]:
                    y = max(y, s[4] + (s[5] - s[4]) * tt)
    return y
viol = tot = 0; worst = []
for s in segs:
    L = math.hypot(s[2] - s[0], s[3] - s[1]); n = max(2, int(L // 10))
    for k in range(n + 1):
        tt = k / n; x = s[0] + (s[2] - s[0]) * tt; z = s[1] + (s[3] - s[1]) * tt
        dy = s[4] + (s[5] - s[4]) * tt; tot += 1; sy = surfaceY(x, z)
        if sy < dy - 0.6:
            viol += 1; worst.append((round(dy - sy, 1), round(x), round(z), round(dy, 1)))
print(f"surfaceY deck samples {tot} violations {viol} worst {sorted(worst, reverse=True)[:6]}")
# 2 approach continuity
node_y = defaultdict(list)
for ei, e in enumerate(edges):
    node_y[e[0]].append((ei, e[11][0])); node_y[e[1]].append((ei, e[11][-1]))
jumps = []
for nid, lst in node_y.items():
    ys = [y for _, y in lst]
    if max(ys) - min(ys) > 2.5:
        jumps.append((round(max(ys) - min(ys), 1), nid,
                      [(i, round(y, 1), edges[i][12]) for i, y in lst]))
print(f"node elev jumps >2.5m: {len(jumps)}")
for j in sorted(jumps, reverse=True)[:10]:
    print(' jump', j, t['nodes'][j[1]])
# 3 phantom parallel / water edges
def seg_dist(px_, pz_, s):
    dx, dz = s[2] - s[0], s[3] - s[1]; L2 = dx * dx + dz * dz or 1
    tt = max(0, min(1, ((px_ - s[0]) * dx + (pz_ - s[1]) * dz) / L2))
    return (math.hypot(px_ - (s[0] + dx * tt), pz_ - (s[1] + dz * tt)),
            s[4] + (s[5] - s[4]) * tt, math.degrees(math.atan2(dz, dx)))
phantom = []; underpass = 0; water_edges = []
for ei, e in enumerate(edges):
    if e[12]:
        continue
    flat = e[9]; pts = [(flat[i], flat[i + 1]) for i in range(0, len(flat), 2)]
    for i in range(len(e[11])):
        x, z, y = flat[2 * i], flat[2 * i + 1], e[11][i]
        if ground_y(x, z) < -0.5 and y < 2.0:
            water_edges.append((ei, classes[e[2]], round(x), round(z), y)); break
    mx, mz = pts[len(pts) // 2]; my = e[11][len(pts) // 2]
    ang = math.degrees(math.atan2(pts[-1][1] - pts[0][1], pts[-1][0] - pts[0][0]))
    for s in segs:
        d, dy, sang = seg_dist(mx, mz, s)
        if d <= s[6] and dy - my > 3:
            da = abs((ang - sang + 90) % 180 - 90)
            if da < 25:
                phantom.append((ei, classes[e[2]], round(mx), round(mz), round(my, 1), round(dy, 1)))
            else:
                underpass += 1
            break
print(f"non-bridge edges low over water: {len(water_edges)} {water_edges[:8]}")
print(f"parallel ground edges under deck (phantom): {len(phantom)} {phantom[:10]}")
print(f"crossing underpass edges (legit): {underpass}")
low = [(ei, classes[e[2]], min(e[11])) for ei, e in enumerate(edges) if e[12] and min(e[11]) < 1.5]
print('bridge edges min elev <1.5:', len(low), low[:8])
# 4 ground ribbons under decks
streets = json.load(open(HERE / 'site/data/streets.json'))['segments']
osm = json.load(open(SRC / 'osm.json'))
bridge_osm = {b.get('osm_id') for b in osm.get('bridges', [])}
hero_osm = {h.get('osm_way_id') for h in osm.get('bridge_heroes', [])}
# renderer skips ribbons for traffic bridge segments (matched by pts)
def _key(pts): return tuple((round(x,1),round(z,1)) for x,z in pts)
_ek = {}
for e in edges:
    _ek[_key([(e[9][i], e[9][i+1]) for i in range(0, len(e[9]), 2)])] = e
rib = [s for s in streets if _key(s['pts']) in _ek and _ek[_key(s['pts'])][12]]
print(f"bridge street segments (ribbon skipped in renderer): {len(rib)}",
      Counter(s['class'] for s in rib))
elev_approach = 0
for e in edges:
    if e[12]:
        continue
    flat = e[9]
    if any(e[11][i] - max(ground_y(flat[2 * i], flat[2 * i + 1]), -0.5) > 3
           for i in range(len(e[11]))):
        elev_approach += 1
print('non-bridge edges traffic elev >3m above ground ribbon:', elev_approach)
print('bridge edges', sum(e[12] for e in edges), 'deck segs', len(segs),
      'deck samples', sum(len(e[11]) for e in edges if e[12]))
