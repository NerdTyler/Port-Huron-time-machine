#!/usr/bin/env python3
"""Fetch historic aerial epochs for the era ground (the maintainer 2026-12-27:
"satellite image disappear when it is not relevant for the year/era"
+ "aerials matching the ground for the era if one exists, if one
does not then make the ground look realistic" + "only use the
images if its open source and free").

Open/free epochs shipped (half-res 349x256 chunks, same 1 km grid
as site/data/aerial/, fetched as 4 km tiles and sliced):
  aerial-2014/  west USDA NAIP 2014 (public domain, Michigan imagery
                server) + east Ontario SWOOP 2015 (OGL-Ontario)
  aerial-2010/  east Ontario SWOOP 2010 (the maintainer 2026-12-27 tapped
                "Add SWOOP 2006/2010 free"; OGL-Ontario, LIO open
                catalogue "free to use", (c) King's Printer for
                Ontario; attribution statement in manifest/LICENSE)
  aerial-2006/  east Ontario SWOOP 2006 (flown 2006-07, same
                licence/attribution as 2010)
  aerial-2005/  west USDA NAIP 2005 (public domain)
  aerial-1998/  west Michigan NAPP 1998 colour-infrared (public
                domain), recolored to approximate natural colour
                (labelled approximation); east modeled ground
SWOOP 2006/2010 are not in the GEO_Imagery ImageServices (2013+);
they are LIO historic web-map tile services (SWOOP_2006_TPK /
SWOOP_2010_TPK MapServer, TilesOnly, Web Mercator). East chunks
are warped from zoom-16 tiles (2.389 mercator m/px) onto the same
349x256 lon/lat chunk grid; black lake nodata deblacked as 2015.
Pre-1998 west / pre-2006 east: no open epoch exists in these
services (MSU archive is $30/frame, USGS single frames need an
EarthExplorer account, Ontario pre-2006 is fee/archive) ->
procedural modeled era ground in the renderer, estimated and
labelled. Google/other satellite imagery is reference look-only,
never shipped.
"""
import io, json, math, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageEnhance
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "site", "data")
LON0, LAT0 = -82.45, 43.0
MPDLON, MPDLAT = 81541.0, 111093.0

def lon_of(x): return LON0 + x / MPDLON
def lat_of(z): return LAT0 - z / MPDLAT

def fetch(url, tries=6):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001 - retry transient imagery errors
            last = e; time.sleep(2 + i * 3)
    raise last

def grade(img):  # same grade as the current west aerial pipeline
    img = ImageEnhance.Color(img).enhance(0.78)
    img = ImageEnhance.Brightness(img).enhance(0.9)
    img = ImageEnhance.Contrast(img).enhance(1.05)
    r, g, b = img.split()
    r = r.point(lambda v: int(v * 0.92)); b = b.point(lambda v: min(255, int(v * 1.05)))
    return Image.merge("RGB", (r, g, b))

def recolor_cir(img):
    """NAPP 1998 is colour-infrared (R=NIR, G=red, B=green). Approximate
    natural colour; labelled approximation in the app/manifest."""
    a = np.asarray(img).astype(float)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    out = np.stack([g * 0.95, r * 0.55 + b * 0.45, b * 0.85], axis=2)
    lum = out.mean(2, keepdims=True)
    out = (out * 0.75 + lum * 0.25) * 0.92
    return Image.fromarray(np.clip(out, 0, 255).astype("uint8"))

def deblack(img):
    """SWOOP lake nodata is pure black; composite water tone (never
    ship black lake), same tone as the current east composite."""
    a = np.asarray(img).astype(float)
    black = a.sum(2) < 30
    if black.mean() > 0.001:
        rng = np.random.default_rng(7)
        tone = np.array([32.8, 79.3, 96.4]) + rng.normal(0, 4, a.shape)
        a[black] = tone[black]
        return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
    return img

EPOCHS = {
    "aerial-2014": [
        ("west", "https://imagery.michigan.gov/server/rest/services/"
                 "Michigan_NAIP_2014/ImageServer/exportImage", {}, grade),
        ("east", "https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/"
                 "AerialImagery/GEO_Imagery_Data_Service_2013to2017/ImageServer/exportImage",
         {"renderingRule": json.dumps({"rasterFunction": "SWOOP_2015"})}, deblack),
    ],
    "aerial-2005": [
        ("west", "https://imagery.michigan.gov/server/rest/services/"
                 "Michigan_NAIP_2005/ImageServer/exportImage", {}, grade),
    ],
    "aerial-1998": [
        ("west", "https://imagery.michigan.gov/server/rest/services/"
                 "Michigan_NAPP_1998/ImageServer/exportImage", {},
         lambda im: grade(recolor_cir(im))),
    ],
}

def existing_chunks():
    out = []
    for f in os.listdir(os.path.join(SITE, "aerial")):
        if f.endswith(".jpg"):
            cx, cz = f[:-4].split("_"); out.append((int(cx), int(cz)))
    return sorted(out)

def tile_jobs(chunks, side):
    want = {}
    for cx, cz in chunks:
        if (cx < 3) != (side == "west"):
            continue
        want.setdefault((cx // 4, cz // 4), []).append((cx, cz))
    return want

def fetch_tile(args):
    epoch, side, base, extra, proc, (tx, tz), cells = args
    outdir = os.path.join(SITE, epoch)
    todo = [(cx, cz) for cx, cz in cells
            if not (os.path.exists(os.path.join(outdir, f"{cx}_{cz}.jpg"))
                    and os.path.getsize(os.path.join(outdir, f"{cx}_{cz}.jpg")) > 1500)]
    if not todo:
        return epoch, side, 0
    x0, z0 = tx * 4000, tz * 4000
    bbox = (f"{lon_of(x0):.7f},{lat_of(z0 + 4000):.7f},"
            f"{lon_of(x0 + 4000):.7f},{lat_of(z0):.7f}")
    q = {"bbox": bbox, "bboxSR": 4326, "imageSR": 4326,
         "size": "1396,1024", "format": "jpgpng", "f": "image", **extra}
    img = Image.open(io.BytesIO(fetch(base + "?" + urllib.parse.urlencode(q)))).convert("RGB")
    assert img.size == (1396, 1024), img.size
    os.makedirs(outdir, exist_ok=True)
    for cx, cz in todo:
        i, j = cx - tx * 4, cz - tz * 4  # j: 0 = north row of tile
        cell = img.crop((i * 349, j * 256, (i + 1) * 349, (j + 1) * 256))
        proc(cell).save(os.path.join(outdir, f"{cx}_{cz}.jpg"),
                        quality=78, optimize=True)
    return epoch, side, len(todo)

# --- SWOOP 2006/2010 east epochs from LIO historic tile services ---
# Verified 2026-12-27: both MapServers describe the imagery as part
# of LIO's open data catalogue, "free to use", copyrightText
# "(c) King's Printer for Ontario, 2022"; GeoHub metadata limits
# use to the Open Government Licence - Ontario (attribution:
# "Contains information licensed under the Open Government
# Licence - Ontario").
TILE_EPOCHS = {
    "aerial-2010": "SWOOP_2010_TPK",
    "aerial-2006": "SWOOP_2006_TPK",
}
TILE_Z = 16
TILE_RES = 2.388657133974685  # mercator m/px at zoom 16 (tileInfo)
TILE_ORIGIN = (-20037700.0, 30241100.0)  # tileInfo origin, both
TILE_CACHE = os.path.join(ROOT, ".tmp-pkg", "swoop-tiles")
_merc_r = 6378137.0

def _merc(lon, lat):
    return (_merc_r * math.radians(lon),
            _merc_r * math.log(math.tan(math.pi / 4 +
                                        math.radians(lat) / 2)))

def _tile_path(service, row, col):
    return os.path.join(TILE_CACHE, service, f"{TILE_Z}_{row}_{col}.jpg")

def _fetch_tile_file(args):
    service, row, col = args
    p = _tile_path(service, row, col)
    if os.path.exists(p) and os.path.getsize(p) > 500:
        return 0
    url = ("https://tiles.arcgis.com/tiles/TJH5KDher0W13Kgo/arcgis/"
           f"rest/services/{service}/MapServer/tile/{TILE_Z}/{row}/{col}")
    # 404 = nodata tile (common: lake/river), never retry it;
    # retry only transient errors, without fetch()'s long sleeps.
    data = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            break
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
            break
        except Exception:
            if attempt == 2:
                raise
            time.sleep(1 + attempt)
    if data is None:
        # compact cache: no tile = outside SWOOP coverage (river/
        # lake/west buffer edge); black nodata, deblacked to water
        # tone at chunk save like the SWOOP 2015 composite.
        buf = io.BytesIO()
        Image.new("RGB", (256, 256), (0, 0, 0)).save(buf, "JPEG")
        data = buf.getvalue()
    if data[:4] == b"\x89PNG":  # MIXED cache: some tiles PNG
        buf = io.BytesIO()
        Image.open(io.BytesIO(data)).convert("RGB").save(buf, "JPEG")
        data = buf.getvalue()
    assert data[:2] == b"\xff\xd8", (url, data[:40])
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "wb") as f:
        f.write(data)
    return 1

def _chunk_tile_range(cx, cz):
    """Tile rows/cols covering one east chunk (lon/lat bbox)."""
    lon_w, lon_e = lon_of(cx * 1000), lon_of((cx + 1) * 1000)
    lat_n, lat_s = lat_of(cz * 1000), lat_of((cz + 1) * 1000)
    x_w, y_n = _merc(lon_w, lat_n)
    x_e, y_s = _merc(lon_e, lat_s)
    span = 256 * TILE_RES
    c0 = int((x_w - TILE_ORIGIN[0]) // span)
    c1 = int((x_e - TILE_ORIGIN[0]) // span)
    r0 = int((TILE_ORIGIN[1] - y_n) // span)
    r1 = int((TILE_ORIGIN[1] - y_s) // span)
    return r0, r1, c0, c1

def _warp_chunk(service, cx, cz):
    """349x256 lon/lat-linear chunk (same grid as exportImage
    epochs) bilinear-sampled from the Web Mercator tile mosaic."""
    r0, r1, c0, c1 = _chunk_tile_range(cx, cz)
    mosaic = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256, 3),
                      dtype=np.uint8)
    for row in range(r0, r1 + 1):
        for col in range(c0, c1 + 1):
            im = Image.open(_tile_path(service, row, col)).convert("RGB")
            mosaic[(row - r0) * 256:(row - r0 + 1) * 256,
                   (col - c0) * 256:(col - c0 + 1) * 256] = np.asarray(im)
    lon_w, lon_e = lon_of(cx * 1000), lon_of((cx + 1) * 1000)
    lat_n, lat_s = lat_of(cz * 1000), lat_of((cz + 1) * 1000)
    lons = lon_w + (np.arange(349) + 0.5) / 349 * (lon_e - lon_w)
    lats = lat_n + (np.arange(256) + 0.5) / 256 * (lat_s - lat_n)
    mx = _merc_r * np.radians(lons)
    my = _merc_r * np.log(np.tan(np.pi / 4 + np.radians(lats) / 2))
    # source pixel coords (pixel-centre convention) in mosaic space
    sx = (mx - TILE_ORIGIN[0]) / TILE_RES - c0 * 256 - 0.5
    sy = (TILE_ORIGIN[1] - my) / TILE_RES - r0 * 256 - 0.5
    gx, gy = np.meshgrid(sx, sy)
    x0 = np.clip(np.floor(gx).astype(int), 0, mosaic.shape[1] - 2)
    y0 = np.clip(np.floor(gy).astype(int), 0, mosaic.shape[0] - 2)
    fx = np.clip(gx - x0, 0, 1)[..., None]
    fy = np.clip(gy - y0, 0, 1)[..., None]
    m = mosaic.astype(float)
    out = (m[y0, x0] * (1 - fx) * (1 - fy) + m[y0, x0 + 1] * fx * (1 - fy)
           + m[y0 + 1, x0] * (1 - fx) * fy + m[y0 + 1, x0 + 1] * fx * fy)
    return Image.fromarray(np.clip(out, 0, 255).astype("uint8"))

def fetch_tile_epoch(epoch, service, chunks):
    east = [(cx, cz) for cx, cz in chunks if cx >= 3]
    outdir = os.path.join(SITE, epoch)
    os.makedirs(outdir, exist_ok=True)
    todo = [(cx, cz) for cx, cz in east
            if not (os.path.exists(os.path.join(outdir, f"{cx}_{cz}.jpg"))
                    and os.path.getsize(os.path.join(
                        outdir, f"{cx}_{cz}.jpg")) > 1500)]
    tiles = set()
    for cx, cz in todo:
        r0, r1, c0, c1 = _chunk_tile_range(cx, cz)
        for row in range(r0, r1 + 1):
            for col in range(c0, c1 + 1):
                tiles.add((service, row, col))
    print(epoch, service, "chunks todo", len(todo),
          "tiles", len(tiles), flush=True)
    with ThreadPoolExecutor(max_workers=12) as ex:
        fetched = sum(ex.map(_fetch_tile_file, sorted(tiles)))
    print(epoch, "tiles fetched", fetched, flush=True)
    for cx, cz in todo:
        deblack(_warp_chunk(service, cx, cz)).save(
            os.path.join(outdir, f"{cx}_{cz}.jpg"),
            quality=78, optimize=True)
    return len(todo)

def main():
    chunks = existing_chunks()
    print("current aerial chunks", len(chunks), flush=True)
    jobs = []
    for epoch, sides in EPOCHS.items():
        if len(sys.argv) > 1 and epoch not in sys.argv[1:]:
            continue
        for side, base, extra, proc in sides:
            for tile, cells in sorted(tile_jobs(chunks, side).items()):
                jobs.append((epoch, side, base, extra, proc, tile, cells))
    print("tiles to fetch", len(jobs), flush=True)
    done = 0
    with ThreadPoolExecutor(max_workers=4) as ex:
        for epoch, side, n in ex.map(fetch_tile, jobs):
            done += 1
            if done % 25 == 0 or n == 0:
                print(done, "/", len(jobs), epoch, side, flush=True)
    for epoch, service in TILE_EPOCHS.items():
        if len(sys.argv) > 1 and epoch not in sys.argv[1:]:
            continue
        fetch_tile_epoch(epoch, service, chunks)
    for epoch in list(EPOCHS) + list(TILE_EPOCHS):
        d = os.path.join(SITE, epoch)
        if os.path.isdir(d):
            files = [f for f in os.listdir(d) if f.endswith(".jpg")]
            size = sum(os.path.getsize(os.path.join(d, f)) for f in files)
            print(epoch, len(files), "chunks", size, "bytes", flush=True)

if __name__ == "__main__":
    main()
