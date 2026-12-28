# Expansion pipeline audit — Port Huron + surrounding area ring

the maintainer scope (2026-12-25): "port huron and its surrounding aera" — Port Huron
Twp, Marysville edge (south), Kimball, Clyde, Burtchville/Lakeport (north),
Jeddo/Wadhams (west). Tiered coverage, perf-guarded. Audit only; no shared or
site files edited. All counts below measured from the live corridor package
or test-fetched 2026-12-25 unless labelled estimate.

## 1. Bbox verdict: confirm -82.65 / 42.89 / 43.13, east stays -82.30

Current corridor: lon **-82.485..-82.30**, lat **42.935..43.045**
(`build_corridor.py:31-32`, mirrored in metadata.json). Origin 43.0/-82.45,
x east / z south, 1 unit = 1 m, M_LAT 111093, M_LON 81541. **Origin and
constants do not change** — every existing x/z coordinate, hero placement,
flag/statue/bar table and BLUE WATER consumer stays valid. Expansion is
purely additive in coordinate space.

Proposed: lon **-82.65..-82.30**, lat **42.89..43.13**.

Place-node check (Overpass, 2026-12-25): Marysville 42.911/-82.486,
Smiths Creek 42.914/-82.604, Kimball 42.948/-82.562, Wadhams 42.987/-82.539,
Ruby 43.042/-82.607, Abbottsford 43.020/-82.633, Thornton 42.969/-82.617,
Lakeport 43.115/-82.490, Blaine 43.116/-82.581. So west -82.65 clears the
westernmost hamlets by ~1.4 km, south 42.89 is ~2.3 km below Marysville
centre (Marysville south edge + a strip of St. Clair Twp), north 43.13 is
~1.7 km above Lakeport/Blaine. Jeddo itself returned no `place` node in the
probe but sits inside the Ruby/Abbottsford envelope. **Bbox confirmed.**

| | current | proposed | ratio |
|---|---|---|---|
| size | 15.1 × 12.2 km | 28.5 × 26.7 km | area 184 → 761 km² (4.13×) |
| x range | -2854..12231 | -16308..12231 | |
| z range | -4999..7221 | -14442..12220 | |
| chunk grid (1 km) | cx -3..12, cz -5..7 = 208 | cx -17..12, cz -15..12 = **840** | 4.04× |
| DEM px (10,000 px/deg law) | 1850×1100 | **3500×2400** | 4.13× |

## 2. Measured source counts in the ring (test-fetched)

- **SEMCOG Building Footprints 2020** (`gis.semcog.org .../Building_Footprints__2020/FeatureServer/60`,
  `returnCountOnly`, MI envelope east edge -82.405): current **15,450**
  (matches shipped `src=semcog` count exactly — good pipeline sanity check),
  proposed envelope **32,469** → **+17,019 buildings with year/stories/
  height/address**. West strip alone 9,346; south strip 5,227; north strip
  3,542 (strips overlap at corners). SEMCOG covers the whole ring — no
  coverage cliff at the township lines. Paging is 2,000/page in
  `build_parcels.fetch_semcog` → 17 pages, trivial.
- **DEM**: `exportImage` at 3500×2400 for the full proposed bbox returned
  extent exactly == requested bbox (aspect law holds: 0.35×0.24 deg).
  Spacing unchanged (8.15 × 11.11 m). dem.bin (uint16) 3.9 MB → **16.8 MB**.
- **NAIP 2022 Michigan**: extent-exact chunk probes at Jeddo (-82.65,43.00),
  Lakeport (-82.50,43.10), Marysville (-82.50,42.90) all returned hrefs.
  West-side imagery is not a blocker anywhere in the ring.
- **OSM** (`out count`, building+highway ways): west strip 2,867, south
  strip 3,103, north strip 1,337 (corner overlap double-counted). Rural OSM
  building coverage is thin vs SEMCOG — SEMCOG-primary merge design carries
  the ring, same as the core.

## 3. Per-layer audit

### DEM / depth-flood — `build_corridor.py build_dem/build_depth_flood`
Single exportImage, size derived from bbox (`(LON_E-LON_W)*10000`), extent
asserted. Just widen constants. Traps: (a) the Canada sanity assert
(`lon > -82.405` cells, land frac > 0.5, downtown Sarnia cell) still passes —
north-east is mostly Lake Huron but the >177 m land fraction over the whole
east half should be re-checked before trusting the assert at 43.13; if it
trips it is the assert's geography assumption, not bad data. (b) Depth/flood
model thresholds (water ≤176.45, flood <177.0/<178.4) are lake/river
constants, fine for Marysville riverfront and Lakeport shore; Black River
cap logic keys on x position — check the cap branch still only applies to
the Black River reach, not every west-side creek (e.g. Pine River south,
Mill Creek) now inside the bbox.

### Aerial NAIP chunks — `build_corridor.py build_aerial`
1 km chunks, 698×512, cache-first (`exists and >8000 bytes` → skip fetch).
**482 new NAIP chunks** (cx -17..2 × cz -15..12 minus existing 78), ~85 KB
avg measured → corridor aerial 15.9 MB → **~71 MB total** (840 chunks).
Cache means existing 208 chunks are never refetched — but also never
refreshed; fine. 4 fetch threads; 482 fetches is the long pole of the
rebake, still routine. Site copies all chunks (`build.py` aerial sync,
deletes orphans) and lazy-loads textures by distance, so download package
grows ~55 MB but runtime texture load does not.

**East-side rectangle problem (the big one):** cx ≥ 3 is Ontario SWOOP,
staged only for cz -5..7 (130 chunks in `staging-sarnia/aerial/`).
`build_aerial` asserts every cx≥3 chunk exists and refuses NAIP east.
The proposed rectangle needs **150 more east chunks** (cz -15..-6 and
8..12). North-east rows are mostly Lake Huron (water-tone composite is
honest there), but south-east rows (lat 42.89..42.935, lon -82.40..-82.30)
are Sarnia-south/St. Clair Twp **land with buildings**. Options, in order:
1. Stage SWOOP for the 150 chunks via the same GEO-IDS route as
   `staging-sarnia` (research-sarnia-pipeline.md) + extend
   `build_sarnia.build_aerial` loop ranges (currently hard-coded
   `cx 3..12, cz -5..7`). South Canada then gets real imagery; buildings
   there arrive OSM-only from the corridor fetch (tier-labelled), unless
   City of Sarnia open data is also re-queried with the wider envelope
   (endpoint/paging in `staging-sarnia/vector/LOG.md`; city data stops at
   the Sarnia boundary, St. Clair Twp has no equivalent — OSM/MS tier).
2. Water/blank composite for north rows + SWOOP only for south rows.
3. Do not ship a blank-land south-east: visible hole across the river from
   Marysville, exactly where the maintainer asked for coverage.

### OSM Overpass — `build_corridor.py build_osm`
12 latitude bands over the full bbox, dedupe by (type,id), full-tag sidecar
to `map/full_fidelity/`. At 4.13× area each band response roughly quadruples
(band height doubles, width doubles) — **raise to ~36–48 bands** or tile
2-D; keep timeout 180/query. This fetch is also what brings south-Canada
OSM buildings/roads and all ring roads/rail/water/paths/POIs. Estimate:
roads 8,104 → ~12–13k segments, paths 4,736 → ~6k.

### SEMCOG buildings/years — `build_parcels.py`
`BBOX = "-82.485,42.935,-82.405,43.045"` (MI envelope) → widen to
`"-82.65,42.89,-82.405,43.13"`. Measured +17,019 (above). Year-built
coverage in the ring should match core quality (same 2020 digitization).
Traps: (a) `main()` asserts **no existing `src=semcog`** — parcels can only
run on a fresh corridor osm.json, never as an incremental top-up.
(b) Props fetch (poles/lamps/hydrants/fences/driveways) is a **single
unbanded Overpass query** with hard-coded bbox string — band it like
build_osm or it will 502/timeout at 4× area. (c) Full-fidelity sidecar
`semcog_buildings_full.geojson` is overwritten with owner/ref_name stripped
— correct, but note the old sidecar is replaced, not merged.
(d) OSM-name transfer matching is spatial-index based, scales fine.

### Microsoft fill + addresses — `build_addresses.py`
Quadkey **030223210** covers the ring west/south, but lat 43.13 crosses
into quadkey **030223032** (tile boundary ≈43.07) — north strip
(Lakeport/Burtchville) needs the second US tile; code currently fetches
exactly one tile (`MS_QUADKEY`, cached at `/tmp/bw-addr/ms.csv.gz` — note
/tmp cache, may need refetch). Estimate MS gap-fill +6–9k (core ratio
5,722 added on 15,450 SEMCOG; rural barns/sheds likely a higher ratio).
Idempotent by design: strips only `src=microsoft`, preserves
`microsoft_ca`/Sarnia. Address front/street matching and intersection
sign corners derive from roads — scale with road count, no bbox constants
except `BBOX` tuple to widen. Address index (site) 44,584 → est. ~60k.

### Sarnia merge — `build_sarnia.py` (preservation traps, read carefully)
- **Not idempotent.** `build_buildings` keeps all existing buildings as
  survivors (including prior `sarnia_city`/`microsoft_ca`) and appends the
  staged candidates again → rerunning on a merged osm.json duplicates
  ~38k east buildings. Same for `build_trees_east` (appends east trees to
  existing trees.json without stripping) and addresses/intersections
  (append-merge). It must run **exactly once**, on the parcels+addresses
  output of a fresh corridor fetch — or be patched to strip
  `src in (sarnia_city, microsoft_ca)` + east trees first (recommended
  patch; makes the whole rebake restartable).
- Hard asserts to update: `meta["dem"]["w"] == 1850` → 3500; constants
  `LON_W/LAT_S/LAT_N`; aerial loop ranges; building/address candidate
  filters use `LAT_S..LAT_N` (widening them without wider staging just
  admits nothing new — harmless; widening staging without them drops the
  new south-Canada city data — keep the two in sync).
- `clip_line`/`clip_ring` clip existing layers to the bbox constants: with
  stale constants they would **cut the new ring back off**; with updated
  constants they preserve it. This is the single easiest way to silently
  lose the expansion.
- Metadata: sarnia sets `corridor_package = 4`; `build_doors.py` sets 5.
  Doors must run after sarnia or the package version regresses.
- Naming (`real_name`/`fictional_name`) is applied to all buildings here —
  ring named buildings get fictionalized for BLUE WATER automatically.

### Trees canopy — `build_trees.py` + sarnia east
West detection reads chunk range from metadata (cx0/cx1/cz0/cz1) — no
hard-coded extent, good. But: (a) it **overwrites trees.json wholesale**,
destroying the 24,989 east trees; east must be re-appended by
build_sarnia's trees step after it (docstring run-order in build_sarnia
says sarnia → trees and simultaneously warns trees would replace east —
the only safe order is trees-west **then** sarnia-east-append, or patch
build_trees to preserve x≥3000 records). Current split: 38,518 west /
24,989 east / 63,507 total. (b) **Count explosion risk:** detection places
at 9 m min spacing (code `too_close` r²<81; docstring says 6 m) over
482 new mostly-rural chunks. Dense woods ≈ 1 tree/81 m² → even 5 km² of
woodlot ≈ 60k trees. Uncapped estimate +60–120k → total 125–185k.
Tier it: outer ring (outside current bbox) at 15–20 m spacing and/or
per-chunk cap, core detection unchanged. Target total ≤ ~100k.
(c) Exclusion indexes (buildings/roads/water) derive from osm.json +
depth_flood.png — must run after parcels/addresses and new DEM/depth.

### Streets — `build_streets.py` + staging fetch
Reads `staging-streets/osm_west.json` + `osm_east_streets.json` (full-tag).
Fetcher hard-codes lat bands 42.935/42.99/43.045 and lon splits
-82.485..-82.40 / -82.42..-82.30 → new fetch needs more bands and a west
split at -82.65 (keep the -82.42..-82.40 overlap seam). **Silent-degradation
trap:** build_streets only `WARN`s on a missing staging file and ships a
thinner layer. Era surface timelines are class-model + documented table —
ring streets fall to the class model, labelled estimated, honest.
Parking-lot derivation and crossings scale with intersections.

### Street furniture — `build_street_furniture.py`
Own bbox constants; 12 Overpass bands (raise like build_osm); **sidecar
cache-first** (`full_fidelity/osm_street_furniture.json`) — without
`--refresh` it silently reuses old-bbox elements while stamping the new
bbox in meta. **Lamp cap 9,000 is already saturated** and allocation is
density-prioritised: a naive rerun reallocates lamps away from the core
into Marysville/Kimball subdivisions. Tier: protect core allocation
(e.g. cap applies per tier, or raise to ~12k with core-first priority).
Signals/stops/blades scale with intersections (est. +40–60% west).

### Parks — `build_parks.py` + `staging-parks/fetch_parks.py`
Single whole-bbox Overpass query → band it at 4× area. Era overrides are
name-keyed (core parks); ring parks (Marysville, Kimball, Clyde,
Burtchville, Lakeport) default to estimated era — honest but thin;
documented years for ring parks are a research follow-up, not a blocker.
`side_of` x>2600 split still correct.

### Doors — `build_doors.py`
Entrance-node Overpass query hard-codes the old bbox string **and** caches
to `full_fidelity/osm_entrances.json` (exists → never refetch). Update
bbox + delete/refresh sidecar, or ring entrances silently stay at core
coverage (only 14 measured entrances exist anyway; derived/estimated
tiers carry the ring). Run last (package version, front re-anchor).

### Site JS hardcoded extents — mostly clean
Renderer is manifest-driven: terrain chunks loop `M.cx0..M.cx1/cz0..cz1`,
DEM sampling, water plane, player clamp all read manifest x0/x1/z0/z1
(`site/index.html:194,222,258,1608,2840`). `build.py` passes bbox/extents
through from corridor metadata and syncs/deletes aerial chunks. Remaining
hard-codes are **side splits, not extents**: x>2900 east/west in
traffic.js, flags.js, address-search.js, index.html, build.py
`WATER_SIDE_X=2900` — still correct (river didn't move). address-search
fallback box (-3000..12300) only applies if manifest fields missing.
Perf guards already present: lazy aerial textures, distance culling,
chunk meshes. Watch items at 840 chunks: chunk meshes are all created
upfront (208 → 840 meshes, SEG 40) — consider creating far-ring chunk
meshes lazily or at coarser SEG; buildings/trees/streets JSON all parse
upfront in `Promise.all` (buildings.json 5.4 → est. 7.5 MB, trees capped
per above, streets 4.1 → est. 6 MB, index 1.9 → est. 2.6 MB, dem.bin
16.8 MB) — total upfront data ~21 MB → est. ~38 MB. Acceptable on desktop,
worth a mobile/Deck check; dem.bin is the biggest single jump and could
ship at half resolution for the ring if needed (spacing is already
8×11 m; do not degrade core).

### Legacy fetchers — do not touch
`map/fetch_dem.py`, `fetch_aerial.py`, `fetch_osm.py`, `aerial_trees.py`
are pre-corridor (old compressed diorama windows). Not in the pipeline.

## 4. Cross-cutting traps

- **Metadata clobber:** `build_corridor.main` merges into existing
  metadata.json (audits/sources preserved — the Sarnia S1 trap fix), but
  top-level bbox/dem/aerial_chunks are overwritten by whichever stage ran,
  and audit blocks (parcel/address/sarnia/doors) go stale-but-present
  until their stage reruns. Current file already shows drift:
  `tree_count 43655` vs actual 63,507; `osm_counts.buildings 60330` is
  post-everything while parcel_audit describes the west merge. After
  expansion, treat metadata counts as untrusted until the full chain has
  rerun; final step should recompute counts from the shipped files.
- **Winding:** negative signed area everywhere. Writers normalize
  (corridor, sarnia clean_ring, parks clean, build.py belt + assert).
  `check_winding.py` gates buildings/water/parks/structures — run after
  every stage that writes osm.json, and after build.py. New SEMCOG/MS/OSM
  rings enter through the same normalizers; no new winding risk if the
  chain order is kept.
- **Personal strip:** `personal_strip.py` (owner/contact/phone/email/
  ref_name) is applied by corridor, sarnia, parks; parcels strips owner
  fields from its sidecar and never ships them; doors strips owner tags
  to a sidecar. Ring data enters through the same writers — strip coverage
  is unchanged. Gate: `assert_clean` on osm.json/parks.json/trees.json +
  a find_personal scan of site/data before deploy (the Dec 24 parks
  owner-tag catch). SEMCOG `outFields=*` retains APN/address in the
  sidecar only; shipped records carry address, never owner — same as core.
- **Caches that silently pin the old bbox:** aerial chunks (by design),
  furniture sidecar, doors entrances sidecar, MS tile in /tmp, staging
  streets/parks files, SWOOP staging. Every one needs an explicit
  refresh-or-extend decision in the runbook; none self-invalidates on
  bbox change.
- **BLUE WATER consumer:** shared corridor — expansion lands there too.
  Its chunk streaming/culling and the handheld map underlay
  (`fetch_aerial.py` FULL_BBOX is legacy; check the game's own map extent
  handling) need a look before the corridor bbox changes under it.

## 5. Estimates summary (proposed bbox, tiered)

| layer | now | after (est.) |
|---|---|---|
| buildings total | 60,330 | ~84–88k (SEMCOG +17.0k measured, MS +6–9k, OSM fill small) |
| addresses indexed | 44,584 | ~60k |
| roads / street segments | 8,104 / 8,089 | ~12–13k |
| trees | 63,507 | ≤~100k capped (uncapped 125–185k — do not ship uncapped) |
| streetlights | 9,000 (cap) | 9,000 core-protected or ~12k tiered |
| aerial chunks / size | 208 / 15.9 MB | 840 / ~71 MB |
| dem.bin | 3.9 MB | 16.8 MB |
| osm.json (source) | 37.5 MB | ~52 MB |
| site/data upfront | ~21 MB | ~38 MB |
| download package | 711 MB | +~60 MB aerial/data |

## 6. Rerun order (full rebake; incremental top-up is not supported)

0. Snapshot corridor package + metadata (rollback; parcels/sarnia asserts
   make partial states hard to resume).
1. Patch constants everywhere (one list): build_corridor, build_parcels
   (BBOX + props bbox), build_addresses BBOX + second MS quadkey,
   build_sarnia constants/asserts/aerial ranges, build_street_furniture,
   build_doors query, staging fetchers (streets/parks). Band counts up:
   corridor OSM, furniture, parcels props, parks.
2. Stage east ring: SWOOP 150 chunks (or south-only + north water
   composite); optionally City of Sarnia wider envelope.
3. `build_corridor.py dem` → `aerial` (482 NAIP fetches; east asserts
   staged SWOOP) → `osm` (fresh osm.json — destroys merged layers, by
   design) → `depth`.
4. `build_parcels.py` (SEMCOG 32,469 + banded props).
5. `build_addresses.py` (MS tiles 030223210 + 030223032, fronts,
   intersections).
6. `build_trees.py` with ring tier cap (west detection; overwrites
   trees.json) — **before** sarnia east append.
7. `build_sarnia.py` exactly once (east buildings/addresses/structures/
   bridges/trees-append/naming/winding gate). Prefer pre-patching it
   idempotent (strip prior sarnia_city/microsoft_ca + east trees).
8. `build_parks.py` (after fresh banded parks fetch), staging streets
   fetch → `build_streets.py`, `build_street_furniture.py --refresh`
   (core-protected lamp allocation).
9. `build_doors.py` (refreshed entrances sidecar) — last writer of
   osm.json/metadata, sets corridor_package 5 (bump if expansion = v6).
10. Gates: `check_winding.py`, personal-strip scan, metadata count
    recompute, registration anchors (existing anchors all in core;
    add Marysville + Lakeport + Wadhams anchors), then diorama
    `build.py` (runs build_traffic) + selftests + address-search
    spot checks in the ring (Marysville, Kimball, Lakeport, Jeddo).
11. BLUE WATER consumer check against new corridor before deploy.

Tiering summary: core (current bbox) unchanged fidelity; ring gets full
SEMCOG/MS/OSM/NAIP/DEM but capped trees, protected lamp budget, class-model
street eras, estimated park eras, OSM-only south-Canada buildings. That
keeps the maintainer's "surrounding area" real and addressable without letting
rural canopy or lamp reallocation degrade the Port Huron core.
