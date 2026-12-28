# Real weather data (the maintainer, 2026-12-26)

the maintainer verbatim: "use real weather data for data in the simulation too"

## Source — NOAA GHCN-Daily (free, no key)
https://www.ncei.noaa.gov/pub/data/ghcn/daily/ — station `.dly` files,
raw copies in `historical/weather-ghcn/`, builder `build_weather.py`.

| Station | Span in file | Role |
|---|---|---|
| USC00206680 Port Huron MI | 1933–2026 | primary |
| CAN06127513 Sarnia ON | 1882–1961 | pre-1933 + gap fill |
| CAN06127520 Sarnia Polysar | 1959–1973 | gap fill |
| CAN06127527 Sarnia Waterworks | 1961–1975 | gap fill |
| CAN06127514 Sarnia Airport | 1967–2007 | gap fill + wind gust |
| CAN06127519 Sarnia Climate | 2006–2026 | gap fill + wind gust |
| USC00204184 Jeddo MI | 1891–1920 | gap fill |
| CAN06122450 Forest ON | 1924– | gap fill |
| CAN06129670 Wyoming ON | 1871–1907 | precip/snow fill |

Merge: Port Huron wins; others fill missing fields only, in table
order. Station index stored per day; UI cites the supplying station.

## Coverage (measured)
- **51,383 documented days, 1871-01-01 → 2026-12-24**, 136 full years.
- Every year 1933–2025 has ≥300 documented days (selftest-asserted).
- Fields: TMAX/TMIN/PRCP/SNOW/SNWD, wind gust where recorded
  (Sarnia airport/climate), WT fog/thunder/hail/high-wind flags
  (Port Huron 1948–2010).
- Output `site/data/weather/<decade>.json` (~130 KB/decade),
  lazy-loaded by era year; `meta.json` carries source/extremes.

## Documented extremes in the merged record
- Hottest: **41.1 °C, 1918-08-06** (Jeddo); Port Huron station
  record 39.4 °C, 1936-07-09
- Coldest: **−31.7 °C, 1918-02-05** (Jeddo); Port Huron station
  record −28.3 °C, 1994-01-19
- Wettest: 100.8 mm, 1996-09-07 (1889-05-31 Sarnia 97.8 mm)
- Snowiest: 559 mm, 1937-11-21 (as recorded; Port Huron 363 mm, 1934-03-27)
- Deepest snowpack: 584 mm, 2000-12-13 (Jeddo 1912 SNWD values
  >1200 mm dropped as coop unit errors)
Calendar-date records flagged per day (record high/low/rain/snow)
and shown in the readout.

## Simulation wiring
- Auto mode now uses the documented record whenever one exists for
  the era date + selected day-of-year; readout shows high/low,
  precip, snow, gust, station, record notes, label "documented".
- Documented snow depth drives ground snow cover directly.
- Fog/thunder/hail/high-wind WT flags surface as kind/notes.
- No record (pre-1871, gaps): ERA5 1991–2020 normals + seeded
  variation, labelled "estimated" — never dressed as actual.
- Refresh: re-download `.dly` files into `historical/weather-ghcn/`,
  rerun `build_weather.py`, repackage.

## Honest cuts
- Pre-1871 (1850–1870 slider years) has no station record: estimate.
- Gap-fill stations are 10–35 km away; cited per day, not hidden.
- Wind is gust-only and only where Sarnia recorded it; no direction.
- Daily resolution only — hour-of-day still follows the TOD control.
