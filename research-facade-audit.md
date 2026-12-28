# R0 Facade Data Audit — Port Huron / Sarnia corridor

Date: 2026-12-23 (lane H, read-only research; the maintainer addendum 17:46 EST folded in:
window placement, door placement, parking-lot placement — placement accuracy is the metric).
Bbox lon -82.485..-82.30, lat 42.935..43.045. Census split: US lon < -82.42,
Canada lon >= -82.42 (task rule; the river centerline is ~-82.44..-82.45, so the
"CA" bin includes a sliver of US shore — stated wherever it matters).

Laws applied: open/free data only; Google Street View human reference only, nothing
traced/shipped/bulk-scraped; estimates labeled. No imagery was bulk-downloaded in
this audit (metadata/count probes + already-staged aerial chunks only).

## Headline verdict

**There is no measured facade dataset for this corridor in open data.** OSM facade
tags are effectively zero, KartaView coverage is a few 2017–18 arterial drives with
nothing downtown on either side, Panoramax has 9 photos, and Mapillary — the one
source that might have real coverage — is token-gated and unmeasurable until the maintainer
registers an app. What IS measured and strong: **roof color from aerial (96–99%
usable, tested below), parking-lot polygons on the Sarnia side, address front
points on the US side (with a corner-bias flaw, §7), and lidar DSM for roof shape.**
Everything else — windows, doors along the wall, wall color/material — is
Tier-2 derived or Tier-3 estimated, and must ship labeled as such (§8).

---

## 1. Mapillary — token gate, coverage unmeasurable without the maintainer

### Access (proven live, 2026-12-23)
- Coverage vector tile `tiles.mapillary.com/maps/vtp/mly1_public/2/14/4439/6021`
  (downtown Port Huron) **without token → HTTP 403**.
- Graph search `graph.mapillary.com/images?...bbox=...` without token →
  **HTTP 500, `Invalid OAuth 2.0 Access Token`, code 190**.
- Docs agree: *all* requests to graph + tiles must be authorized with a client or
  user access token; token comes from registering an application at
  mapillary.com/dashboard/developers (free, format `MLY|APP_ID|SECRET`). Search
  bbox must be < 0.01° square, ≤2,000 records/response; tile quota ~50k/day.
- **No public/no-token coverage layer or bulk public dataset exists** that I could
  find (Vistas/traffic-sign research datasets are labeled samples, not corridor
  coverage). Indirect evidence only: OSM features in the bbox carrying a
  `mapillary=*` tag = **0** (Overpass, §3 method). That proves nobody has linked
  Mapillary imagery into local OSM; it does not prove imagery doesn't exist.

**Coverage numbers (images / km / recency, either side): UNKNOWN — not zero,
unmeasurable.** Anyone quoting a number before the token exists is guessing.
With a token, measuring is cheap: z14 coverage tiles over the bbox ≈ 12×10 tiles,
count image points + sequence line length + `captured_at` histogram, split at
-82.42. That is a one-hour job once the gate opens.

### License — what deriving facade attributes requires
- Imagery: **CC BY-SA 4.0** (attribution "Photos from Mapillary, CC BY-SA, by
  @username" is their recommended form).
- **Special OSM permission (the important part):** derived metadata (their examples:
  street numbers, signs, building descriptions) may be published to OpenStreetMap
  under OSMF contributor terms, **or elsewhere publicly under ODbL**, attribution
  appreciated (`source=Mapillary` / link). This is the cleanest legal path for a
  derived facade layer: ship it as an ODbL dataset, same as the OSM layer already
  shipped, with Mapillary attribution in the credits.
- What it does **not** allow: relicensing derived facade data as MIT/CC0, or
  shipping the photos themselves without CC BY-SA + per-contributor attribution.
  The MIT *code* is unaffected; the derived *data layer* carries share-alike.
- API terms sit on top of the license and have historically prohibited mass
  download/bulk feeds of content; extracting attributes for ~58k buildings via
  API within quotas is a gray zone to decide consciously, not stumble into.
  (Not legal advice; the ODbL-derived-metadata route is Mapillary's own stated
  permission, which is why it's the recommended one.)

### Gate for the maintainer
1. Create Mapillary account + register app → client token (Meta-owned service;
   his call whether an account there is acceptable).
2. Accept ODbL (or CC BY-SA) for any Mapillary-derived facade layer + visible
   attribution. If either answer is no, Mapillary is reference-only like Street
   View, and windows/doors stay Tier-2/3 (§8) — plan R2 so it works either way.

## 2. KartaView (OpenStreetCam) — keyless, but coverage is arterial-only and stale

### Access (proven live)
- `api.kartaview.org/2.0/photo/?lat&lng&zoomLevel&join=sequence` works **keyless**
  (controls: Jakarta, NYC, Detroit all returned photos). Old host
  `api.openstreetcam.org` now fails TLS hostname verification — dead route.
  The 2.0 sequence-list endpoint returned `Restricted access!`; photo-nearby is
  the usable surface. API is flaky under load (remote-closed / incomplete reads);
  pace requests ~1/s with retries.
- License: terms §4 — imagery + 3D data **CC BY-SA 4.0**, code MIT. No
  Mapillary-style ODbL derived-metadata permission found in the terms; assume
  adaptations/derived datasets are CC BY-SA with attribution
  ("© KartaView contributors, CC BY-SA 4.0").

### Coverage measured
- **Downtown Port Huron (42.977,-82.448) and downtown Sarnia (42.974,-82.407):
  0 photos at every zoomLevel 10–18.**
- 35-point grid over the bbox (5 lat × 7 lon, zoom 12): **3 hits**.
  - 42.995,-82.445 (Blue Water Bridge approach, US): multiple sequences,
    shot 2017-05 → 2018-01 (seq 389742, 478517, 955617, 985945, 999285…).
  - 42.995,-82.42 (Point Edward): 1 photo, 2017-09-09, seq 588971 — a 43.3 km
    sequence whose bbox runs 43.102,-82.421 → 42.986,-82.069 (Lakeshore/Hwy 40
    corridor east).
  - 43.02,-82.32 (Lakeshore Rd, Sarnia north): multiple sequences Apr–May 2017.
- Verdict: coverage = **highway/arterial drive-throughs from 2017–18**, on the
  order of tens of km of road, **~0% of the residential/commercial street grid**
  on either side, 8–9 years stale. Useful as hero/arterial reference and for
  validating a handful of bridge-approach facades; useless as a facade-placement
  source for the building stock. Flint and Windsor controls also returned 0 —
  this whole corner of the map is thin; Detroit has coverage, we mostly don't.

### Panoramax (bonus, checked because it's the open federation)
Keyless STAC search at api.panoramax.xyz: **9 pictures in the whole bbox**, all
2025-10-05, one contributor, shoreline/riverwalk spots (lon -82.430..-82.419).
CC BY-SA 4.0 per picture. Negligible today; worth re-checking yearly, and it's
the natural home if the maintainer ever shoots his own street imagery (§4).

## 3. OSM facade tag census (Overpass, 2026-12-23)

Method: 3 banded queries (US / CA-west / CA-east) + 1 parking-geometry query +
1 imagery-tag query = 5 total, `out tags center`, deduped by type+id, split by
center lon at -82.42. OSM base timestamp 2026-12-23T22:45Z.

**Denominator warning:** OSM building ways are 915 US vs 11,592 CA. The US side
is mostly commercial/institutional (houses were never traced — SEMCOG carries
them); the CA side is mostly houses. Percentages below are of OSM ways; against
the shipped stock (~23,074 corridor + ~35k City of Sarnia) every facade number
is <0.1%.

| tag on building ways | US (n=915) | CA (n=11,592) |
|---|---:|---:|
| `building:colour` / `building:color` | **0** | **0** |
| `building:material` | **0** | **0** |
| `roof:shape` | 0 | 3 (0.03%: pyramidal/gabled/hipped) |
| `roof:colour` / `roof:material` / `roof:levels` | **0** | **0** |
| `window` / `door` / `entrance` on building | **0** | **0** |
| `building:levels` | 12 (1.31%) | 18 (0.16%) |
| `height` | 1 | 0 |
| any facade/roof/levels/height tag | 13 (1.42%) | 21 (0.18%) |
| `name` | 143 (15.6%) | 234 (2.0%) |
| `shop=*` on building | 43 (4.7%) | 44 (0.4%) |
| `amenity=*` on building | 94 (10.3%) | 139 (1.2%) |
| `addr:street` | 80 (8.7%) | 130 (1.1%) |
| `start_date` | 4 | 0 |
| `wikidata` | 5 | 8 |
| `building:part` (3D parts) | **0** | **0** |

Building types: US `yes` 759, roof 38, static_caravan 36, house 29, retail 16;
CA `yes` 10,690, house 733, apartments 34, school 28, retail 23.

**Entrances / POIs:**
- `entrance=*` nodes: **US 5** (3 main, 2 yes), **CA 9** (all yes). Total 14 —
  Tier-1 door anchors for 14 buildings out of ~58k.
- Shop nodes: US 117 (105 named, 21 opening_hours), CA 290 (286 named, 38 oh).
- Amenity nodes: US 163 (82 named, 12 oh; 50 benches, 19 fuel), CA 495
  (204 named, 25 oh; 164 benches, 62 bicycle_parking, 9 parking_space).
  Value: storefront *identity* for downtown heroes, not placement.

**Conclusion: retain OSM tags in the shared source (name/shop/amenity/levels —
they're free and occasionally decisive for heroes), but no facade slice can be
driven by them. There is no OSM 3D-building layer here at all.**

## 4. Other open facade sources

- **Overture Maps buildings**: schema carries `roof_shape`, `roof_color`,
  `facade_color`, `facade_material`, `num_floors` — but locally those fields are
  populated from OSM, i.e. the zeros in §3, conflated with Microsoft/Google
  footprints we already have. ODbL. No new facade truth; skip unless conflation
  itself becomes useful.
- **Microsoft Global ML footprints**: height + confidence only (CA tile: 27,476
  in bbox, 84% with height). No facade/roof fields. CDLA Permissive 2.0.
- **SEMCOG (US)**: fields are type (26 NAICS-ish classes), RES/NONRES sqft,
  YEAR_BUILT, STORIES (quarter fractions 1.00–3.00 for houses — a real
  window-row signal: 1.5-storey ≠ 2-storey), MEDIAN_HGT (lidar), HOUSING_UNITS,
  address, source. **No color/material/condition in the current layer.**
  Stories nominal coverage in corridor package is 100% but only the 15,450
  SEMCOG buildings (67%) are measured; the rest are defaults. Year>0:
  13,849/23,074 (60%); houses 92.5% year, retail 70.6%, apartments 45.9%.
- **City of Sarnia**: `Descr, LandUse, Entity` only — no height/year/facade
  (34,930 polygons in bbox, OGL-City). Addresses 23,486 points, no owner fields.
- **Wikidata/Wikimedia Commons heroes**: 348 geotagged Commons files in bbox
  (geosearch API count): CC BY-SA 4.0 ×112, BY-SA 2.0 ×103, BY-SA 3.0 ×46,
  BY 2.0 ×42, CC0 ×25, PD ×17, BY 4.0 ×2. Bridge/lighthouse/marina-heavy.
  Enough for hand-built heroes (Fort Gratiot Light, Blue Water Bridge, downtown
  landmarks) with per-file attribution; not a stock-wide source. OSM
  `wikidata` tags: 13 buildings total.
- **the maintainer's own photos**: future source only, noted. If he ever drives/walks
  downtowns with a phone, Panoramax/Mapillary upload turns that into Tier-1
  anchors under his chosen license — the only realistic path to measured
  windows/doors at scale, and it compounds.
- **Street-level lidar**: no open dataset found for either city. Airborne only (§5).

## 5. Lidar / DSM — roof shape is measurable, facades are not

- **Sarnia**: HRDEM ON-Sarnia 2022, 1 m DTM+DSM COGs (OGL-Canada), already
  identified in the Sarnia lane. DSM−DTM per footprint = measured height;
  DSM surface over footprint = roof form.
- **Port Huron**: Michigan statewide QL2 lidar complete (MiSAIL/3DEP,
  ≥2 pts/m², RMSEz ≤10 cm, collected 2015–2020), public domain. SEMCOG
  distributes St. Clair County lidar (33 GB county-wide, 3,524 tiles) + DEM
  (20 GB); USGS LPC LAZ tiles via National Map/LidarExplorer. Corridor subset
  is a small fraction of the county set. Note the shipped 3DEP DEM is
  bare-earth at ~10 m — **not** a DSM; roof work needs the point cloud (build
  0.5–1 m DSM from first returns) or SEMCOG tiles.
- **Roof-plane extraction practicality at ~58k buildings:** zonal stats per
  footprint (height percentiles, slope/aspect histogram, ridge detection) is
  cheap batch raster work — hours, not weeks. Realistic output per building:
  flat vs pitched classification (high confidence), pitch estimate, ridge
  direction, eave vs ridge height. Full plane segmentation (hip vs gable vs
  cross-gable) is the expensive/fragile part: tree overhang, small sheds
  (footprint <30 m² ≈ <30 DSM cells), complex roofs, footprint-vs-roofprint
  offset, and vintage mismatch (US lidar 2015–20 vs SEMCOG 2020 footprints vs
  NAIP 2022) all degrade it. Recommendation: classify + parameterize
  (shape class, pitch, ridge axis, confidence), don't mesh-extract.
  Expected Tier-1/2 roof-shape coverage: ~85–95% of houses/commercial with a
  confidence flag; sheds/garages mostly Tier-3 (gable default).
- Airborne lidar sees **no facades, windows, or doors**. It does see parking
  lots, driveways, fences, and canopy — useful validation for §6/§7.

## 6. Roof color sampling — measured, works on both sides

Tested against already-staged chunks (1 km, 698×512 px ≈ 1.43×1.95 m/px —
downsampled; native NAIP is 0.6 m, SWOOP 16 cm, so production sampling only
gets better). Per-footprint pixel median, green = tree-canopy rule from the
existing tree pass.

| | US NAIP 2022 (23,074 bldgs) | CA SWOOP 2025 (35,870 City bldgs) |
|---|---:|---:|
| sampled in staged chunks | 22,298 | 34,734 |
| median px/footprint | 58 | 50 |
| usable (≥8 px, green<30%, white<50%) | **98.9%** of sampled | **96.5%** of sampled |
| strict (≥12 px, green<20%, luminance MAD<25) | 78.1% | 71.2% |
| mostly tree-covered (green≥50%) | 0.3% | 0.0% (leaf-off) |
| mostly white/nodata | 0% | 0% |

By kind (US): retail/industrial/warehouse 100% usable, house 98.6%, shed 97.8%.
CA accessory buildings (sheds) are the weak spot: 88.8% usable (small footprints);
residential/commercial 100%.

Failure modes, honestly:
- **Two-tone pitched roofs** are why "strict" drops to ~75%: sun/shade planes
  split the median. Fix: cluster pixels, take dominant cluster, or sample per
  DSM roof plane (§5) — plane-aware color is the right R1 design.
- **Tree cover** is a non-issue at footprint scale here (0.3% US leaf-on;
  SWOOP leaf-off ~0). Overhang edges still contaminate small sheds — erode
  footprint by ~1 m before sampling.
- **Shadows** (tall building/tree shadow on low roof): dark-pixel fraction flags
  it; almost nothing was majority-dark (2 buildings US).
- **Staged chunks are color-graded JPEGs** — sample production colors from the
  source ImageServers at native res, not the graded ground texture, or roofs
  will double-grade. NAIP leaf-on summer vs SWOOP leaf-off spring will still
  seam in tone; normalize per side against known-neutral roofs (big-box white).
- **Vintage**: roof replaced since 2022 (US) / 2025 (CA) reads as old color.
  Unavoidable; label `roof_color_source=naip2022|swoop2025`.
- Registration: NAIP ±5–6 m spec vs SEMCOG footprints — yet 98.9% usable says
  local alignment is far better than spec. SWOOP stated 45 cm. Eroded-footprint
  median is robust to the residual.

**Verdict: real measured roof color for ~96–99% of buildings both sides (T1),
remainder era/type palette (T3) with confidence flag. This is the single
biggest realism win available and it's already paid for.**

## 7. Placement census — parking, doors, driveways (the maintainer addendum)

### Parking lots
OSM `amenity=parking` in bbox:

| | US | CA |
|---|---:|---:|
| features | 95 (92 way, 2 node, 1 rel) | 345 (342 way, 1 node, 2 rel) |
| polygon area | 0.382 km² | 0.982 km² |
| median lot | 2,335 m² | 1,584 m² |
| lots ≥500 m² / ≥2,000 m² | 79 / 50 | 289 / 144 |
| `surface` tagged | 7.4% | 7.5% |
| `access` tagged | 14.7% | 13.0% |
| `capacity` tagged | **0** | 3 (0.9%) |
| `parking=surface` | 21.1% | 20.9% |
| `parking:lane` on highways | **0 ways** | 61 ways (44 `no`, 17 lane) |
| est. stalls in mapped lots (≥300 m² @27 m²/stall) | ~14,100 | ~36,200 |

Corridor package currently ships **zero** parking features — all of this is net-new.

**Aerial-vs-OSM agreement (visual sample, OSM polygons outlined on staged
NAIP/SWOOP, lots ≥~300 m² counted by eye — ranges, not false precision):**
- West/downtown-edge Port Huron, 2.72 km²: ~25–35 visible lots, OSM has 2 →
  **~6–8% mapped**.
- South Port Huron industrial/commercial, 3.62 km²: ~40–55 visible, OSM 4 →
  **~7–10% mapped**.
- Downtown Sarnia, 4.53 km² box (~3 km² land): OSM 46, ~12–18 visible
  unoutlined → **~72–79% mapped**, and outlined polygons match lot edges well.

So: **Sarnia lots are largely Tier-1 already; Port Huron lots are ~90%
unmapped in OSM** and must be aerial-derived (T2): impervious-surface
classification at native NAIP 0.6 m / SWOOP 16 cm, seeded/validated by OSM
polygons + `parking_aisle` service ways (US 428, CA 704 — aisles exist where
lot polygons don't, a strong lot-presence signal), stall striping visible at
native res on both sides. Achievable: lot polygons ~85–95% of commercial/
industrial/institutional lots (T2, validated against OSM where both exist),
stall rows T2 where striping survives, T3 (perimeter stalls by geometry)
where faded/tree-covered. Residential driveways are a separate, harder class
(below).

### Doors / entrance anchors
- Tier-1: 14 OSM entrance nodes (§3). That's it.
- Tier-2 candidate: corridor front points, **15,301/23,074 buildings (66.3%)**,
  all SEMCOG-addressed; houses 99.2% fronted, retail 96.3%, apartments 97.9%,
  garages/sheds 0% (correctly — no front door). Street-name match 94.6% of
  addressed; median footprint-edge-to-centerline 18.4 m.
- **Flaw found (measured): front points sit at footprint corners.** Distance to
  nearest wall is median 0.40 m / max 0.50 m — by construction (0.4 m nudge),
  not accuracy. Position along the nearest edge: **98.6% within 5% of an edge
  endpoint; 0.3% in the middle third.** Mechanism: the road point chosen is the
  centerline point closest to a footprint *vertex*, so the "front point" is
  essentially the nearest corner. Used raw as a door anchor, ~every door lands
  on a corner — visibly wrong at street level.
  Fix for R2 (cheap, derived): use front point + matched street to select the
  street-facing *edge* (longest edge facing the street, not the corner's two
  edges), then place door by type: house → offset from center toward driveway
  side; retail → center/storefront rhythm; apartments → center + stairwell
  count from units. Facade choice = T2 (high confidence), along-wall position
  = T3 unless driveway/walkway geometry pins it. Recompute front points as
  edge projections in the shared source so BLUE WATER inherits the fix.
- Canada: City address points 23,486 vs 34,930 buildings — same front-point
  construction is possible; expect ~60–67% building coverage (estimate;
  addresses↔buildings aren't 1:1, accessory buildings unaddressed). Point
  Edward falls back to OSM addresses (8,463 addr nodes CA side).

### Driveways
- OSM `highway=service` ways: US 1,735 (driveway 249, parking_aisle 428,
  alley 90, untyped 963), CA 2,300 (driveway 419, parking_aisle 704,
  drive-through 35, untyped 1,138).
- Corridor package props already ship **296 driveways, 27.7 km, median 61.8 m**
  (plus roads class=service 2,013 ways / 250.5 km including aisles), poles 882,
  lamps 98, fences 340, hydrants 0.
- Against ~13k US houses, 249 mapped driveways is ~2% — residential driveway
  placement is aerial-derived (T2/T3: concrete pad + curb cut + garage
  alignment) or nothing. Garage position relative to house is the strongest
  prior: door and driveway usually share a side.

## 8. Recommendation — slices, tiers, coverage, gates

Confidence framework (ship per-building fields, e.g.
`facade_tier`, `door_tier`, `roof_tier`, `lot_tier` + source string):
- **T1 measured**: street imagery, OSM entrance/parking polygon, aerial-sampled
  roof color, lidar roof class. Placement error ≲1 m.
- **T2 derived**: aerial-classified lots/stalls validated vs OSM, door on
  front-point-selected facade, windows from facade width + stories + era + type,
  driveway from garage alignment + aerial pad. Right wall/row, position ±1 bay.
- **T3 estimated**: era/type palette and rhythm defaults, labeled in data and
  (per the maintainer's honesty rule) never presented as measured.

Achievable coverage (of relevant building stock, both sides, no Mapillary token):

| element | T1 | T2 | T3 | driver |
|---|---:|---:|---:|---|
| Roof color | **96–99%** | — | 1–4% | NAIP/SWOOP median per footprint (§6) |
| Roof shape/pitch/ridge | 85–95% class | rest | sheds | HRDEM DSM + US QL2 DSM (§5) |
| Parking lots (commercial) | CA ~50–75%, US ~5–10% | **to 85–95%** | remainder | OSM polygons + aerial classify + aisles |
| Stall rows | ~0% (9 parking_space nodes) | 60–80% of lots | rest | striping at 0.6 m/16 cm |
| Door facade choice | ~0% (14 entrances) | **~95%+ of addressed** | unaddressed | front-point edge selection (§7 fix) |
| Door exact position | ~0% | 20–40% (driveway/walk pinned) | rest | type rules + driveway side |
| Windows (rows/count) | ~0% | 70–90% plausible rhythm | rest | width+stories(quarter!)+era+type |
| Windows (exact position) | ~0% | — | ~100% | no source; ±1 bay honesty |
| Wall color/material | ~0% | roof-color-correlated palette | ~100% | era/type priors; heroes hand-done |
| Driveways (residential) | ~2% | 50–70% | rest | garage alignment + aerial pad |

If the maintainer opens the Mapillary gate and coverage turns out real downtown, T1
windows/doors/wall-color could jump for the covered streets only — measure
first (§1), don't design around hope. KartaView/Panoramax as-is move nothing.

Slice order (realism per dollar):
1. **R1 roofs**: DSM shape class + plane-aware aerial color + confidence.
   ~96–99% measured color, the fly-view fix the maintainer asked for.
2. **R2 facades**: front-edge door placement (with corner-bias fix in shared
   source), window rhythm by width/stories/era/type, wall palette correlated
   with roof color + era; downtown/heroes first, Commons photos for heroes.
3. **R3 street truth**: parking polygons (OSM CA + aerial-derived US), stalls,
   driveways, parking:lane CA 61 ways, lamps/poles/fences already in props.
   R3 lots arguably before R2 windows — lots are T1/T2-measurable, windows
   are T3; placement accuracy is the maintainer's metric and lots win it.

License/attribution to ship (credits page + data manifest):
- OSM/ODbL (already), SEMCOG notice (already), Microsoft CDLA, City of Sarnia
  OGL, OGL-Ontario (SWOOP), OGL-Canada (HRDEM), NAIP/USGS public domain.
- If Mapillary-derived: ODbL derived layer + "source=Mapillary" attribution;
  if KartaView/Panoramax/Commons imagery or adaptations ship: CC BY-SA +
  per-contributor/file attribution. Code stays MIT; derived data layers carry
  their own licenses — keep them as separate files so the boundary is clean.

**Gates needing the maintainer:**
1. Mapillary account/app token + ODbL/CC-BY-SA acceptance for derived layer
   (§1) — or explicitly reference-only.
2. Accept that windows/wall-color ship as labeled T2/T3 estimates (no open
   measured source exists) — or commission capture (his own drives → Panoramax).
3. R3-before-R2-windows ordering if placement accuracy outranks facade detail.

## Sources / method notes
Live probes 2026-12-23: Mapillary tile/graph no-token (403/500); KartaView
api.kartaview.org photo-nearby (controls + downtown zeros + 35-pt grid);
Panoramax STAC bbox search (9); Commons geosearch (348); Overpass 5 queries
(3 census bands, parking geometry, imagery tags). Local read-only: corridor
osm.json/metadata.json + build_addresses.py, staged NAIP/SWOOP chunks, City of
Sarnia buildings geojson, prior lane reports (research-sarnia-data.md).
Docs: Mapillary API v4 + OSM-compatibility help page; KartaView terms §4 +
API docs; Overture buildings guide; SEMCOG building footprints documentation;
USGS 3DEP Michigan fact sheet (QL2); NAIP 60 cm spec.
