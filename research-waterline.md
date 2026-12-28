# Waterline audit — Time Machine only (the maintainer 2026-12-25 12:31 EST)

> "it looks like some stuff that shouldnt be underwater, is underwater.
> that can be fine in bluewater, but not the time machine"

BLUE WATER flooding untouched: no corridor/shared-source change. All
fixes are Time Machine renderer + diorama manifest datum.

## Root causes found

1. **Datum 0.4 m too high.** Manifest `water_m=176.2`; the DEM's own
   hydro-flattened water surfaces are flats at **175.8 m (east,
   260,911 cells)** and **175.3 m (west, 80,417 cells)**. Shore land
   flats at **176.1 m** (41,430 cells, Fort Gratiot shore) sat below
   the plane. Documented reference: Lake Huron Low Water Datum
   **176.0 m IGLD85** (NOAA Great Lakes datums / Coast Pilot 6);
   Point Edward gauge ~176.0–176.3 IGLD85 in Dec 2026. DEM is NAVD88,
   hence flats below IGLD figures.
2. **Polygon sheet at +0.24** above the already-high plane (abs
   176.44) flooded low banks.
3. **East shore DEM flattened to water level**: Point Edward/Canatara
   shore houses (x≈4400–5000, z≈−900…−1300) and Bright's Grove
   (x≈8900–9500, z≈−1650…−1930) have DEM cells at exactly 175.8 —
   terrain and building bases rendered submerged; props clamped to 0
   floated over a water-tinted ground.
4. **Inland ponds buried**: 108 of 125 sampled water polygons have
   interior DEM median > datum+0.6 (ponds/streams up to ~190 m);
   all rendered at sea-level sheet under terrain, bank walls extruded
   to −1.6 absolute.
5. **DEM pits**: a few buildings at centroid elev 170–175 (e.g.
   garage 1381,4453 at 171.0) rendered sunk to roof near waterline
   (`top=max(gy,-1)+h`).

## Audit counts (before → after datum 175.9)

- Building centroids below datum: **87 → 61**; outside water
  polygons/main channel: **67 → 51** (residual = east-shore flattened
  cells + DEM pits; renderer base/top clamp stands them dry:
  base ≥ −0.2, top base ≥ +0.12).
- Dry-place groundY: Pine Grove −0.20 → +0.10; Canatara −0.40 →
  −0.10 then shoreline-clamped to +0.12 (outside water body);
  Lakeside +1.45 → +1.75.
- Street segment points below old datum: 25 (17 outside polys);
  ribbon/lot clamps raised −0.5 → +0.1.
- Trees were already clamped ≥0; terrain was the submerged layer.

## Fix

- `water_m` **176.2 → 175.9** in site manifest + `build.py` override
  (corridor meta/BLUE WATER unchanged). Everything groundY-relative
  rises 0.3 m against the plane; boats at y≈0 stay on the waterline;
  absolute-elevation deck profiles shift consistently.
- Base plane y 0.02 → 0; surveyed polygon sheet +0.24 → per-polygon
  `surfY` = interior DEM median − datum + 0.03, floored at +0.06;
  bank walls extrude to `surfY−1.2`, top ≥ `surfY+0.35`.
- Terrain `shoreClampY`: vertices below +0.12 outside surveyed water
  polygons and outside main channel/lake heuristic (SHORELINE
  centreline ±340 m; lake north line) clamp to +0.12 dry.
- Building base/top, structure, road ribbon, lot clamps as above.

## Honest cuts

- Single datum: west flat 175.3 sits 0.6 below plane (covered,
  opaque-ish sheet); Black River upstream surface steps per polygon,
  not a continuous gradient. Era water-level variation (historic
  highs/lows, ~±1 m over record) not modelled.
- East-shore DEM flattening is a data defect; clamp is renderer
  dressing, HRDEM/3DEP refresh is the measured fix. Expansion DEM
  must re-run `waterline-selftest.mjs`.
- Screenshots headless-blocked; the maintainer QA: Point Edward shore,
  Canatara, Pine Grove, Bright's Grove, an inland pond, Black River
  banks at Military St.

Selftest: `waterline-selftest.mjs` ALL PASS.

## Flooded houses / embankment (the maintainer 2026-12-26 10:25 EST, v1.0.72)

> "i think there are houses showing underwater or being flooded by
> water, i think its because they sit below water level normally
> but an embankment keeps the water away?"
> "unless its been disrupted in BlueWater of course"

the maintainer was right on both counts. Audit: 2,105 buildings sit inside
water polygons; **802 buildings (561 houses) were below their
covering water sheet**. Root cause was the 2026-12-25 per-polygon
surfY = interior DEM median: bbox-clipped lake/river rings close
with a straight chord across land, so the interior is mostly dry
ground — Lake Huron sheet rode at **+3.93 m** over Point Edward /
Canatara houses, other clipped rings at +5.03/+7.12/+3.20 m.
Separately, 73 buildings (42 houses) have centroid DEM below
+0.12 rel. datum (Point Edward/Canatara shore flat -0.1, Bright's
Grove to -1.0, DEM pits), 12 of them inside the Lake Huron chord
polygon and exempt from the dry clamp.

Fix, Time Machine renderer only (shared corridor + BLUE WATER
flooding/disrupted-embankment exception untouched):
- surfY sampled from THIS polygon only (was any-poly). Hydro-
  flattened pond/lake (IQR<0.4) keeps own level (350 polys, 336
  elevated inland); large (>=150k m2) clipped main water = datum
  sheet +0.06 (17); flowing/high-spread = low percentile (87),
  datum-connected (low pct <0.3) = datum sheet.
- shoreClampY: shallow shore-flat land (gy>=-0.35) clamps dry to
  +0.18 even inside a clipped water polygon — embankment-protected
  dry land. Deep water (gy<-0.35 in poly/main) stays submerged.
- Embankment crest modelled: bank wall raised to +0.55 with
  grass/concrete cap to the land side where low shore fronts low
  buildings — **195 crest segments**.
- Dry lot pads: 96 low buildings (g<0.35) + any building below its
  covering sheet (2 industrial in a +8.63 basin polygon) get a
  raised pad above the sheet; wall base floored above sheet.
- Player walk surface uses the dry clamp.

Proof: flooded-houses-selftest.mjs ALL PASS (0 buildings / 0 houses
below covering sheet, Lake Huron datum, ponds own level, 195
embankment segs); waterline-selftest ALL PASS. Download v1.0.72
77,539,720 B sha256 1c002257..., private-leak scan 0, rsync
deployed, live index sha256 == local, version 1.0.72, zip 200,
/porthuron 301, root/games/bluewater 200.
Honest cuts: crest placement derived from low-building proximity,
not a surveyed seawall inventory; shallow genuine water edge
(gy -0.35..0) renders as dry shore strip behind the crest;
headless screenshot blocked — the maintainer QA: Point Edward shore,
Canatara, Bright's Grove, Black River banks, inland pond.
