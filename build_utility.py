#!/usr/bin/env python3
"""Utility poles/powerlines data for Port Huron Time Machine.

the maintainer 2026-12-25: "add powerlines/utility poles, base it off of real life"
Tiers, never blended:
  measured  - OSM power=line/minor_line ways + power=pole/tower nodes
              (Overpass snapshot historical/osm-power/power.json, ODbL)
  derived   - distribution poles along real street alignments (OSM does
              not map local distribution); one side, behind curb,
              spacing by street class; downtown cores skipped
              (underground utilities, estimated boundary)
Output site/data/utility.json. No owner/personal data (operator names
dropped at bake per personal-strip precedent; voltage/cables kept).
"""
import json, math, os, hashlib

ROOT = os.path.dirname(os.path.abspath(__file__))
MLON, MLAT = 81541.0, 111093.0
def xz(lon, lat): return [round((lon + 82.45) * MLON, 1), round(-(lat - 43.0) * MLAT, 1)]

raw = json.load(open(os.path.join(ROOT, 'historical/osm-power/power.json')))
lines, nodes = [], []
for e in raw['elements']:
    t = e.get('tags', {})
    if e['type'] == 'way' and t.get('power') in ('line', 'minor_line'):
        pts = [xz(g['lon'], g['lat']) for g in e.get('geometry', [])]
        # drop near-duplicate points
        simp = []
        for p in pts:
            if not simp or math.hypot(p[0]-simp[-1][0], p[1]-simp[-1][1]) > 8:
                simp.append(p)
        if len(simp) < 2: continue
        v = t.get('voltage', '')
        try: kv = max(int(x) for x in v.split(';') if x) // 1000
        except Exception: kv = 40
        lines.append({'kv': kv, 'cables': int(t.get('cables', 3) or 3),
                      'minor': t['power'] == 'minor_line', 'pts': simp})
    elif e['type'] == 'node' and t.get('power') in ('pole', 'tower'):
        nodes.append(xz(e['lon'], e['lat']) + [1 if t['power'] == 'tower' else 0])

# --- derived distribution poles along streets ---
streets = json.load(open(os.path.join(ROOT, 'site/data/streets.json')))['segments']
SPACING = {'primary': 55, 'trunk': 60, 'secondary': 55, 'tertiary': 60,
           'residential': 75, 'unclassified': 90}
# downtown underground cores (estimated boundaries): PH Huron/Military,
# Sarnia Christina/Front. Poles resume outside, as in real life.
UNDERGROUND = [(2050, 2560, 520), (3850, 2150, 480)]
def underground(x, z):
    return any(math.hypot(x-cx, z-cz) < r for cx, cz, r in UNDERGROUND)

poles, spans = [], []
for s in streets:
    cls = s['class']
    if cls not in SPACING: continue
    pts = s['pts']
    if len(pts) < 2: continue
    # cumulative length
    cum = [0.0]
    for i in range(1, len(pts)):
        cum.append(cum[-1] + math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]))
    total = cum[-1]
    if total < 40: continue
    h = int(hashlib.md5(str(s['osm_id']).encode()).hexdigest()[:6], 16)
    side = 1 if h % 2 else -1
    off = (s.get('width') or 7) / 2 + 2.4
    spacing = SPACING[cls]
    start = (h % 1000) / 1000.0 * spacing
    run = []
    d = start
    while d <= total:
        # locate point at distance d
        i = 1
        while i < len(cum) - 1 and cum[i] < d: i += 1
        seg = cum[i] - cum[i-1] or 1
        f = (d - cum[i-1]) / seg
        x = pts[i-1][0] + (pts[i][0]-pts[i-1][0]) * f
        z = pts[i-1][1] + (pts[i][1]-pts[i-1][1]) * f
        dx, dz = pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]
        L = math.hypot(dx, dz) or 1
        nx, nz = -dz/L*side, dx/L*side
        px, pz = x + nx*off, z + nz*off
        if underground(px, pz):
            run = []
        else:
            yaw = round(math.degrees(math.atan2(-dz/L, dx/L)), 1)
            trans = 1 if (len(poles) * 2654435761 + h) % 100 < 16 else 0
            poles.append([round(px,1), round(pz,1), yaw, trans])
            idx = len(poles) - 1
            if run: spans.append([run[-1], idx])
            run.append(idx)
        d += spacing

out = {'meta': {'source': 'OSM Overpass power snapshot 2026-12-25 (ODbL) + derived street alignment',
                'measured_lines': len(lines), 'measured_nodes': len(nodes),
                'derived_poles': len(poles), 'derived_spans': len(spans),
                'tiers': 'lines/nodes measured; distribution poles derived (alignment real, side/spacing estimated); downtown underground boundary estimated'},
       'lines': lines, 'nodes': nodes, 'poles': poles, 'spans': spans}
path = os.path.join(ROOT, 'site/data/utility.json')
json.dump(out, open(path, 'w'), separators=(',', ':'))
print(out['meta'], 'bytes', os.path.getsize(path))
