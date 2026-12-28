# Seasons & weather — research note

Module: `site/seasons-weather.js` (`window.PHTMSeasons`), selftest
`seasons-weather-selftest.mjs`. Standalone classic script; integrator
wires it into `index.html` (snippet in the handoff report). Nothing
here deploys itself.

## Data actually used (and its label)

- **Climate normals**: `historical/climate-normals/normals_1991_2020_port_huron.csv`,
  computed from Open-Meteo **ERA5 reanalysis** daily 1991–2020 (CC BY 4.0).
  Jan mean −4.45 °C, Jul 22.5 °C, precip 847.1 mm/yr, snow 85 cm/yr.
  Reanalysis, **not station observations** — everything derived from it
  is labelled **estimated** in code and UI. The table is embedded
  verbatim in the module; the selftest diffs it against the CSV.
- Official cross-checks on file (not yet ingested): ECCC 1991–2020
  normals (Sarnia Chris Hadfield composite) and NOAA NCEI U.S. Climate
  Normals 1991–2020 (doi:10.25921/wck8-er13) — see
  `historical/climate-normals/NOTES.md`. Swapping the embedded table for
  NCEI station normals would upgrade the label from "ERA5-derived
  estimate" to "station normals" but still not to actual-day weather.

## Actual-day weather: ready, not bundled (honesty contract)

Daily historical records are **not** bundled in the site, so the module
never claims an actual day it doesn't have:

- If `window.PHTM_WEATHER_DAILY` exists — `{ "YYYY-MM-DD": {tmaxC,
  tminC, precipMm, snowCm, kind?, source} }` — `weatherFor` returns it
  labelled **documented** with its source string.
- Otherwise (including actual-day toggle ON with no record) it returns
  normals + deterministic seeded variation labelled **estimated**, with
  `actualAvailable:false` and a note naming the unlock source. The UI
  readout shows the label every time.

**Unlock source: NOAA GHCN-Daily.** A Port Huron-area cooperative
station carries daily TMAX/TMIN/PRCP/SNOW from roughly the 1930s
(task brief: 1933+) to present; GHCN-Daily is free via NCEI/AWS open
data. Build step (not done here): pick the nearest long-record station
(verify station id + record span in the GHCN inventory before citing),
emit a compact per-year JSON, ship only the years the era slider can
reach, and set `source` to e.g. "NOAA GHCN-Daily, station …". Pre-1933
eras stay estimated — no daily source exists at that fidelity; ECCC
Sarnia daily records could cover the Canadian side for some years.
Newspaper weather columns (ProQuest, once the Library of Michigan
eCard lands) could document notable single days (blizzards, ice jams)
as labelled anecdotes, not a series.

## Model choices (all priors, labelled estimated)

- **Seasons**: meteorological boundaries (Dec–Feb winter etc.) with
  Great Lakes lag baked into the snow/ice curves rather than the names.
  Presets: Apr 15 / Jul 15 / Oct 15 / Jan 15.
- **Daylight**: solar geometry at lat 43.0, lon −82.45; sunrise/sunset
  in local clock time approx (EST meridian + crude equation of time,
  DST ignored, ~±10 min). Solstice day lengths 15.2 h / 8.8 h. The
  module does **not** fight the TOD slider: it exposes `daylightInfo`,
  tints sky/sun multiplicatively (dividing out its previous factor),
  and only hands sun control over if the integrator passes
  `ctx.applySun`. A future slice could remap TOD so "10:00" means the
  same sun angle in January as July — integrator decision, not done.
- **Snow cover**: logistic on the normals temperature curve × snowfall
  supply, capped at 0.92 (never a perfect blanket), spring melt lag.
  Jan ≈ 0.92, mid-Mar ≈ 0.45, Apr ≈ 0, Dec 15 ≈ 0.59 (2026 priors).
- **River ice**: St. Clair main channel peaks ≈ 0.42 modern (fast
  current + icebreakers keep it partial — shore/fast ice and floes),
  ≈ 0.65 in 1900, ≈ 0.73 in 1850 (colder + no icebreaking; era
  multiplier is a dressing prior, not a reconstruction). Black River
  strip renders at ~1.9× (freezes first, harbour ice). Freeze-up lags
  cold into December; breakup done by mid-April. Ice strips are
  approximate centrelines eyeballed from the water polygons — **not**
  surveyed ice extent.
- **Era temperature offset**: −0.9 °C pre-1880 → 0 by 2000, applied to
  snow/ice/weather priors. Rough Great Lakes warming prior, estimated.
- **Fall colour**: per-species Gaussian peaks (birch/maple ~Oct 9–11,
  cottonwood Oct 17, oak Oct 23, willow Oct 25; pine never), leaf-off
  bare factor into late Nov, leafless until spring leaf-out
  (mid-Apr–mid-May). Tree instance colours are stored and restored
  from originals each recolour; round-tree species per instance isn't
  in the data (index mixes oak/maple/birch/willow/cottonwood in one
  instanced mesh), so species is assigned by stable hash — estimated.
  Pine cone mesh gets snow dusting only.
- **Blossom**: late-April peak (doy 115) on a hashed ~14% of round
  trees, pink/white. Generic street-tree blossom prior, not an
  inventory.
- **Weather kinds**: seeded per date+era (same day always same
  weather). Wet-day probability from monthly precip ÷ ~7.5 mm/wet-day;
  snow if ≤0.5 °C; fog prior higher in fall; haze on hot clear days.
  A seeded 2026 year yields roughly: clear 215, rain 87, snow 21,
  fog 37, haze 5 (selftest prints the actual counts).
- **Visuals**: snow = translucent overlay sharing each terrain chunk's
  geometry (follows the DEM, syncs chunk visibility) rather than
  traversing/recolouring scene materials — roofs are therefore **not**
  individually snow-tinted (known gap; a roof-material pass would need
  integrator coordination with era ghosting). Fog far/near scale from
  stored base values; street-shader fog uniforms kept in sync.
  Rain/snow = one `Points` cloud (1200 COARSE / 2600) wrapping around
  the player.

## UI / state

Injects into `#sliders` if present, else a floating panel. Day-of-year
slider + season preset buttons + weather select
(Auto/Clear/Rain/Snow/Fog/Haze) + actual-day checkbox; all targets
≥44 px, native focusable controls (Deck/gamepad friendly). Readout
always shows date, season, kind, temp **with its label**, sunrise/
sunset, snow/ice % (est.). State persists in `localStorage`
(`phtm-seasons`); URL `?date=MM-DD&weather=kind&actual=1` overrides.

## Known gaps / next slices

1. GHCN-Daily ingest (above) — the only path to honest "actual day".
2. Roof snow tint + street wetness (needs material coordination).
3. TOD remap by daylight (integrator call).
4. Ice geometry from real shoreline polygons instead of centrelines;
   ice-jam/floe animation at the Black River mouth.
5. Leaf-off silhouette change (currently colour only — canopy geometry
   stays), spring leaf-out colour ramp beyond blossom subset.
