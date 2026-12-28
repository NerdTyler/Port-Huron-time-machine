#!/usr/bin/env python3
"""Build compact actual-day weather files from NOAA GHCN-Daily .dly records.

the maintainer order 2026-12-26: "use real weather data for data in the simulation too"

Stations (free, NOAA NCEI GHCN-Daily, https://www.ncei.noaa.gov/pub/data/ghcn/daily/):
  USC00206680 PORT HURON MI        1933-2026  (primary)
  CAN06127513 SARNIA ON            1882-1961  (pre-1933 + gap fill)
  CAN06127520 SARNIA POLYSAR       1959-1973  (gap fill)
  CAN06127527 SARNIA WATERWORKS    1961-1975  (gap fill)
  CAN06127514 SARNIA AIRPORT       1967-2007  (gap fill, wind gust)
  CAN06127519 SARNIA CLIMATE       2006-2026  (gap fill, wind gust)
Raw .dly copies: historical/weather-ghcn/ (re-download to refresh).

Output: site/data/weather/<decade>.json, lazy-loaded by era year.
Record per date: [tmaxC*10, tminC*10, prcpMm*10, snowMm, snwdMm,
                  gustKmh, stationIdx, flags]
  null = not recorded that day. flags bitmask:
  1 fog(WT01) 2 thunder(WT03) 4 hail(WT05) 8 high-wind(WT11)
  16 record-high-tmax for calendar date 32 record-low-tmin
  64 record precip for calendar date 128 record snowfall
Merge rule: Port Huron wins; Sarnia/Jeddo/Wyoming fill missing fields only,
in listed order. Station index records which station supplied TMAX
(or first field) so the UI can cite it. Never fabricates: a date with
no record simply has no entry and the UI labels its estimate.
"""
import json, os, collections

ROOT = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ROOT, "historical", "weather-ghcn")
OUT = os.path.join(ROOT, "site", "data", "weather")

STATIONS = [
    ("USC00206680", "Port Huron, MI (USC00206680)"),
    ("CAN06127513", "Sarnia, ON (CAN06127513)"),
    ("CAN06127520", "Sarnia Polysar (CAN06127520)"),
    ("CAN06127527", "Sarnia Waterworks (CAN06127527)"),
    ("CAN06127514", "Sarnia Airport (CAN06127514)"),
    ("CAN06127519", "Sarnia Climate (CAN06127519)"),
    ("USC00204184", "Jeddo, MI (USC00204184)"),
    ("CAN06122450", "Forest, ON (CAN06122450)"),
    ("CAN06129670", "Wyoming, ON (CAN06129670)"),
]
WT_FLAGS = {"WT01": 1, "WT03": 2, "WT05": 4, "WT11": 8}
# element -> record index, scale to stored units
# TMAX/TMIN tenths C as-is; PRCP tenths mm as-is; SNOW/SNWD mm as-is;
# WSFG tenths m/s -> km/h
ELEMENTS = {"TMAX": 0, "TMIN": 1, "PRCP": 2, "SNOW": 3, "SNWD": 4}

def parse(path):
    days = {}
    for line in open(path):
        if len(line) < 269:
            line = line.rstrip("\n").ljust(269)
        year, month, el = int(line[11:15]), int(line[15:17]), line[17:21]
        if el not in ELEMENTS and el not in WT_FLAGS and el != "WSFG":
            continue
        for d in range(31):
            v = int(line[21 + d * 8:26 + d * 8])
            if v == -9999:
                continue
            iso = f"{year:04d}-{month:02d}-{d+1:02d}"
            rec = days.setdefault(iso, [None] * 8)
            if el in WT_FLAGS:
                if v:
                    rec[7] = (rec[7] or 0) | WT_FLAGS[el]
            elif el == "WSFG":
                rec[5] = round(v / 10 * 3.6)
            else:
                # sanity: Jeddo 1912 SNWD reads 2540mm (100in) — coop
                # unit error, not snowpack. Drop impossible depths.
                if el == "SNWD" and v > 1200:
                    continue
                rec[ELEMENTS[el]] = v
    return days

def main():
    merged = {}
    for idx, (sid, _name) in enumerate(STATIONS):
        days = parse(os.path.join(RAW, sid + ".dly"))
        for iso, rec in days.items():
            cur = merged.get(iso)
            if cur is None:
                rec[6] = idx
                rec[7] = rec[7] or 0
                merged[iso] = rec
            else:
                for i in range(6):
                    if cur[i] is None and rec[i] is not None:
                        cur[i] = rec[i]
                cur[7] = (cur[7] or 0) | (rec[7] or 0)
    # drop records with no temperature and no precip (useless shells)
    merged = {k: v for k, v in merged.items()
              if v[0] is not None or v[1] is not None or v[2] is not None}
    # calendar-date records across the whole merged record
    best = {}
    for iso, r in merged.items():
        md = iso[5:]
        b = best.setdefault(md, [-9999, 9999, -1, -1])
        if r[0] is not None: b[0] = max(b[0], r[0])
        if r[1] is not None: b[1] = min(b[1], r[1])
        if r[2] is not None: b[2] = max(b[2], r[2])
        if r[3] is not None: b[3] = max(b[3], r[3])
    extremes = []
    for iso, r in merged.items():
        b = best[iso[5:]]
        if r[0] is not None and r[0] == b[0]: r[7] |= 16
        if r[1] is not None and r[1] == b[1]: r[7] |= 32
        if r[2] is not None and r[2] == b[2] and b[2] > 0: r[7] |= 64
        if r[3] is not None and r[3] == b[3] and b[3] > 0: r[7] |= 128
    # all-time extremes for the research note / UI
    def top(i, reverse=True):
        items = [(r[i], k) for k, r in merged.items() if r[i] is not None]
        return sorted(items, reverse=reverse)[:5]
    extremes = {
        "hottest_tmax_c": [(v / 10, k) for v, k in top(0)],
        "coldest_tmin_c": [(v / 10, k) for v, k in top(1, False)],
        "wettest_prcp_mm": [(v / 10, k) for v, k in top(2)],
        "snowiest_snow_mm": [(v, k) for v, k in top(3)],
        "deepest_snwd_mm": [(v, k) for v, k in top(4)],
    }
    os.makedirs(OUT, exist_ok=True)
    by_decade = collections.defaultdict(dict)
    for iso in sorted(merged):
        by_decade[int(iso[:4]) // 10 * 10][iso] = merged[iso]
    meta = {
        "source": "NOAA NCEI GHCN-Daily (free)",
        "url": "https://www.ncei.noaa.gov/pub/data/ghcn/daily/",
        "stations": [s[1] for s in STATIONS],
        "merge": "Port Huron primary; Sarnia fills missing fields only",
        "fields": "[tmaxC*10,tminC*10,prcpMm*10,snowMm,snwdMm,gustKmh,stationIdx,flags]",
        "flags": "1 fog 2 thunder 4 hail 8 high-wind 16 date-record-high "
                 "32 date-record-low 64 date-record-precip 128 date-record-snow",
        "days": len(merged),
        "span": [min(merged), max(merged)],
        "extremes": extremes,
        "decades": {},
    }
    for dec, days in sorted(by_decade.items()):
        path = os.path.join(OUT, f"{dec}.json")
        with open(path, "w") as f:
            json.dump({"decade": dec, "days": days}, f, separators=(",", ":"))
        meta["decades"][dec] = {"days": len(days), "bytes": os.path.getsize(path)}
    with open(os.path.join(OUT, "meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    years = collections.Counter(k[:4] for k in merged)
    full = [y for y, n in sorted(years.items()) if n >= 360]
    print(f"days={len(merged)} span={meta['span']} full_years={full[0]}..{full[-1]} ({len(full)})")
    for dec, d in sorted(meta["decades"].items()):
        print(dec, d)
    print(json.dumps(extremes, indent=1))

if __name__ == "__main__":
    main()
