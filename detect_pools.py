#!/usr/bin/env python3
"""Pools layer evidence builder (the maintainer 2026-12-24: "add pools, above
and in-ground if you can tell" + "only if the records support it or
the arial view shows it").

Evidence ONLY, no seeded pools:
- East (Sarnia/Point Edward): OSM leisure=swimming_pool geometry from
  the full-fidelity parks pull (SWOOP aerial is leaf-off/winter,
  pools covered grey -- aerial type evidence weak, not used).
- West (Port Huron): OSM has ~2 pools; detection from USDA NAIP 2022
  summer aerial fetched at 0.5 m/px (public domain, Michigan NAIP
  ImageServer), cyan-water colour mask + shape filters, excluded
  inside building footprints / open water / far from any house.
Type (in-ground vs above-ground) inferred from shape+surround and
labelled; era appearance is a labelled bracket (type floor + house
year), never a claimed install date. No owner data.
Output: site/data/pools.json
"""
import json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.abspath(__file__))
M_LON, M_LAT, LON0, LAT0 = 81541.0, 111093.0, -82.45, 43.0
x_of = lambda lon: (lon - LON0) * M_LON
z_of = lambda lat: (LAT0 - lat) * M_LAT
RIVER_X = 2450.0  # west detections east of this are river/lake, not pools

def poly_area(pts):
    a = 0.0
    for i in range(len(pts)):
        x1, z1 = pts[i]; x2, z2 = pts[(i + 1) % len(pts)]
        a += x1 * z2 - x2 * z1
    return abs(a) / 2

def shape_metrics(pts):
    """area, perimeter, circularity, PCA dims, rectangularity."""
    P = np.array(pts, float)
    area = poly_area(pts)
    per = sum(math.hypot(*(P[(i + 1) % len(P)] - P[i])) for i in range(len(P)))
    circ = 4 * math.pi * area / per ** 2 if per else 0
    C = P - P.mean(0)
    cov = C.T @ C / len(P)
    evals, evecs = np.linalg.eigh(cov)
    proj = C @ evecs
    dims = proj.max(0) - proj.min(0)  # minor, major-ish
    w, l = float(dims.min()), float(dims.max())
    rect = area / (w * l) if w * l else 0
    yaw = math.atan2(evecs[1, 1], evecs[0, 1])
    return area, per, circ, w, l, rect, yaw

def classify(area, circ, w, l, rect, deck_ring):
    """Return (type, conf). deck_ring: 0..1 pale surround fraction
    (aerial only; None for OSM)."""
    aspect = l / w if w else 9
    # strong pale deck surround + size -> in-ground (sample #16/#29)
    if deck_ring is not None and deck_ring > 0.45 and area >= 30 \
            and l >= 7:
        return 'in', 'derived'
    # large rectangular/kidney -> in-ground
    if area >= 70 and rect > 0.6:
        return 'in', 'derived'
    if l >= 12 and w >= 5 and rect > 0.65:
        return 'in', 'estimated'
    # round/oval -> above-ground (dominant west form in sample)
    if aspect < 1.6 and area < 95:
        return 'above', 'derived'
    if aspect < 2.1 and area < 60:
        return 'above', 'estimated'
    return 'unknown', 'estimated'

# ---------- OSM pools (records) ----------
def osm_pools():
    d = json.load(open(os.path.join(
        ROOT, '..', 'blue-water', 'map', 'full_fidelity',
        'osm_parks.json')))
    out = []
    for e in d['elements']:
        if e.get('tags', {}).get('leisure') != 'swimming_pool':
            continue
        if e['type'] == 'node':
            x, z = x_of(e['lon']), z_of(e['lat'])
            out.append(dict(x=round(x, 1), z=round(z, 1), pts=None,
                            area=32.0, w=4.5, l=7.0, yaw=0.0,
                            type='unknown', conf='estimated',
                            src='osm-node', side='E' if x > RIVER_X else 'W',
                            access=e['tags'].get('access', '')))
            continue
        g = e.get('geometry') or []
        if len(g) < 4:
            continue
        pts = [(x_of(p['lon']), z_of(p['lat'])) for p in g]
        if pts[0] == pts[-1]:
            pts = pts[:-1]
        area, per, circ, w, l, rect, yaw = shape_metrics(pts)
        if area < 8 or area > 4000:
            continue
        cx = sum(p[0] for p in pts) / len(pts)
        cz = sum(p[1] for p in pts) / len(pts)
        typ, conf = classify(area, circ, w, l, rect, None)
        # big = public/commercial in-ground (parks layer owns public)
        if area > 220:
            typ, conf = 'in', 'derived'
        out.append(dict(x=round(cx, 1), z=round(cz, 1),
                        pts=[round(v, 1) for p in pts for v in p],
                        area=round(area, 1), w=round(w, 1), l=round(l, 1),
                        yaw=round(yaw, 3), type=typ, conf=conf,
                        src='osm', side='E' if cx > RIVER_X else 'W',
                        access=e['tags'].get('access', '')))
    return out

# ---------- buildings (exclusion + house year/distance) ----------
def load_buildings():
    b = json.load(open(os.path.join(ROOT, 'site', 'data',
                                    'buildings.json')))
    kinds = b['kinds']
    recs = []
    for h, k, year, _u, pts in b['b']:
        xs, zs = pts[0::2], pts[1::2]
        recs.append((min(xs), min(zs), max(xs), max(zs),
                     sum(xs) / len(xs), sum(zs) / len(zs),
                     year, kinds[k], pts))
    return recs

class Grid:
    def __init__(self, recs, cell=60):
        self.cell = cell; self.g = {}
        for r in recs:
            key = (int(r[4] // cell), int(r[5] // cell))
            self.g.setdefault(key, []).append(r)
    def near(self, x, z, rad=60):
        c = self.cell
        for i in range(int((x - rad) // c), int((x + rad) // c) + 1):
            for j in range(int((z - rad) // c), int((z + rad) // c) + 1):
                yield from self.g.get((i, j), [])

def point_in_poly(x, z, pts):
    inside = False
    n = len(pts) // 2
    for i in range(n):
        x1, z1 = pts[2 * i], pts[2 * i + 1]
        x2, z2 = pts[2 * ((i + 1) % n)], pts[2 * ((i + 1) % n) + 1]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1:
            inside = not inside
    return inside

HOUSE_KINDS = {'house', 'detached', 'apartments', 'condo', 'terrace',
               'mobile_home', 'hotel', 'care', 'dormitory'}

# ---------- NAIP detection (west) ----------
def naip_pools(buildings):
    grid = Grid(buildings)
    out, stats = [], {'chunks': 0, 'components': 0}
    for cz in range(-5, 8):
        for cx in range(-3, 3):
            path = f'/tmp/pools_aerial/{cx}_{cz}.jpg'
            if not os.path.exists(path):
                continue
            img = np.asarray(Image.open(path).convert('RGB')).astype(int)
            H, W = img.shape[:2]
            sx, sz = 1000.0 / W, 1000.0 / H  # m per px (0.5)
            R, G, B = img[:, :, 0], img[:, :, 1], img[:, :, 2]
            # pool cyan only: bright turquoise water. Looser mask
            # sampled ~40% precision (blue roofs/tarps/shadows);
            # this threshold validated on random crops (research-pools)
            mask = ((B > R + 55) & (G > R + 32) & (B > 125) &
                    (G > 115) & (B >= G - 30) & (R < 150))
            mask = ndimage.binary_opening(mask, np.ones((2, 2)))
            lab, n = ndimage.label(mask)
            stats['chunks'] += 1
            objs = ndimage.find_objects(lab)
            for i, sl in enumerate(objs, 1):
                if sl is None:
                    continue
                comp = lab[sl] == i
                npix = int(comp.sum())
                area = npix * sx * sz
                if area < 11 or area > 320:
                    continue
                stats['components'] += 1
                ys, xs = np.where(comp)
                # world coords of component pixels
                wx = cx * 1000 + (xs + sl[1].start + 0.5) * sx
                wz = cz * 1000 + (ys + sl[0].start + 0.5) * sz
                ccx, ccz = float(wx.mean()), float(wz.mean())
                if ccx > RIVER_X:
                    continue
                pts = list(zip(wx.tolist(), wz.tolist()))
                # shape from pixel cloud (subsample)
                sub = pts[::max(1, len(pts) // 300)]
                # hull-ish metrics via PCA on cloud
                P = np.array(pts)
                C = P - P.mean(0)
                evals, evecs = np.linalg.eigh(C.T @ C / len(P))
                proj = C @ evecs
                dims = proj.max(0) - proj.min(0)
                w, l = float(dims.min()), float(dims.max())
                if w < 2.6 or l > 30 or w > 18:
                    continue
                rect = area / (w * l) if w * l else 0
                if rect < 0.42:  # ragged / L-shaped water, not a pool
                    continue
                circ = min(1.0, 4 * area / (math.pi * l * l)) if l else 0
                yaw = math.atan2(evecs[1, 1], evecs[0, 1])
                # mean colour saturation check
                cols = img[sl][comp]
                if cols[:, 2].mean() - cols[:, 0].mean() < 62:
                    continue
                # pale deck ring: dilate, sample surround
                dil = ndimage.binary_dilation(comp, np.ones((7, 7)))
                ring = dil & ~comp
                ring_cols = img[sl][ring]
                if len(ring_cols):
                    pale = ((ring_cols.mean(1) > 128) &
                            (np.abs(ring_cols[:, 0] - ring_cols[:, 2]) < 42))
                    deck_ring = float(pale.mean())
                else:
                    deck_ring = 0.0
                # building exclusion + nearest house
                inside_b = False; best = None
                for r in grid.near(ccx, ccz, 70):
                    if r[0] - 1 <= ccx <= r[2] + 1 and r[1] - 1 <= ccz <= r[3] + 1:
                        if point_in_poly(ccx, ccz, r[8]):
                            inside_b = True; break
                    if r[7] in HOUSE_KINDS:
                        d = math.hypot(r[4] - ccx, r[5] - ccz)
                        if best is None or d < best[0]:
                            best = (d, r[6])
                if inside_b:
                    continue
                if best is None or best[0] > 55:
                    continue  # not in a yard: pond/retention/industrial
                typ, conf = classify(area, circ, w, l, rect, deck_ring)
                out.append(dict(x=round(ccx, 1), z=round(ccz, 1), pts=None,
                                area=round(area, 1), w=round(w, 1),
                                l=round(l, 1), yaw=round(yaw, 3),
                                type=typ, conf=conf, src='naip2022',
                                side='W', access='private',
                                houseYear=best[1] or None,
                                deck=round(deck_ring, 2),
                                rect=round(rect, 2)))
    return out, stats

def era_bracket(p):
    """Labelled bracket only: type floor, not before house (if known),
    never after evidence year. Not a claimed install date."""
    floor = {'in': 1955, 'above': 1975, 'unknown': 1965}[p['type']]
    hy = p.get('houseYear')
    era = max(floor, hy) if hy else floor
    return min(era, 2022)

def main():
    buildings = load_buildings()
    osm = osm_pools()
    naip, stats = naip_pools(buildings)
    # dedupe NAIP vs OSM west (same pool both sources)
    kept = []
    for p in naip:
        if any(math.hypot(p['x'] - q['x'], p['z'] - q['z']) < 12
               for q in osm):
            continue
        kept.append(p)
    # public pools already render via parks layer: drop OSM duplicates
    parks = json.load(open(os.path.join(ROOT, 'site', 'data',
                                        'parks.json')))
    pub = []
    for f in parks['facilities']:
        if f['kind'] != 'swimming_pool':
            continue
        if f.get('pts'):
            pub.append((sum(f['pts'][0::2]) / (len(f['pts']) // 2),
                        sum(f['pts'][1::2]) / (len(f['pts']) // 2)))
        elif 'x' in f:
            pub.append((f['x'], f['z']))
    osm = [p for p in osm if not any(
        math.hypot(p['x'] - qx, p['z'] - qz) < 30 for qx, qz in pub)]
    pools = osm + kept
    for p in pools:
        p['eraFrom'] = era_bracket(p)
        p['eraConf'] = 'bracketed'
    pools.sort(key=lambda p: (p['side'], p['x'], p['z']))
    import collections
    counts = collections.Counter((p['side'], p['type'], p['src'])
                                 for p in pools)
    meta = {
        'source': 'OSM leisure=swimming_pool geometry (ODbL) east + '
                  'USDA NAIP 2022 aerial detection west (public domain). '
                  'Evidence only; no seeded pools (the maintainer 2026-12-24).',
        'type_conf': 'type inferred from shape/surround, labelled '
                     'derived/estimated; existence measured (OSM) or '
                     'aerial-detected',
        'era_conf': 'eraFrom is a bracket (type floor / house year), '
                    'not an install date',
        'counts': {f'{a}|{b}|{c}': n for (a, b, c), n in
                   sorted(counts.items())},
        'naip_stats': stats,
    }
    out = {'meta': meta, 'pools': pools}
    dst = os.path.join(ROOT, 'site', 'data', 'pools.json')
    json.dump(out, open(dst, 'w'), separators=(',', ':'))
    print(json.dumps(meta, indent=1))
    print('total', len(pools), '->', dst,
          os.path.getsize(dst), 'bytes')

if __name__ == '__main__':
    main()
