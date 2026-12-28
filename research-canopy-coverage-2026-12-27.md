# Tree coverage vs satellite (the maintainer 2026-12-27)

the maintainer verbatim: "How is the tree coverage going? i want the map to look
like the satelite footage with our own trees making the coverage, are we
there yet?"

## Honest answer

Not fully there. Core/towns now close; rural countryside still
perf-capped far below aerial canopy area. Aerial mask includes some
crop/field green (sample precision ~49% in 2026-12-25 pass), so ratios
understate true tree-canopy match; denominators include lake/farms.

## Audit (canopy_audit_2026.py, 5 m raster, disc union at SP_FORM,
## visual = disc x 0.68 Sam-cluster fill estimate)

Before (v1.0.80, 177,667 trees) -> after (260,667):
- Port Huron core: ratio .786 -> .915, visual .535 -> .622, recall .549 -> .670
- Fort Gratiot/Lakeport: .439 -> .521, visual .298 -> .354
- Sarnia core (estimated, leaf-off): .429 -> .482, visual .292 -> .328
- Corunna/south (est.): .257 -> .586
- Wadhams/Kimball/Marysville: .176 -> .229
- Jeddo/northwest rural: .102 -> .156
- Lexington/north shore: .009 -> .108
- St Clair/south: .011 -> .152
- Capac/far west: .000 -> .048 (was ZERO trees)

## Root causes found

1. Expansion tier (45,173 trees, 2026-12-26) never crown-calibrated:
   median scale 2.1, height 5.5 m shrubs. Lexington/St Clair rendered
   ~1% of aerial despite thousands of trees. Recalibrated x2.7 crown /
   x2.2 height, same factors as canopy_match.py.
2. Capac/far-west strip (x < -21 km) had zero trees at all.
3. Rural districts remain count/perf-capped; matching every woodlot
   across 55x58 km at current crown size would need several hundred
   thousand more instances.

## Fix (canopy_infill_2026.py)

+83,000 infill on uncovered aerial canopy, town-first chunk priority
(detail law), surface-excluded (buildings/lots/pools/pitches/roads/
footways/named water), picture positions/gaps untouched, east
naked-crown estimated labelled. Town 3 km counts: Capac 0 -> 10,178;
Lexington 2,215 -> 7,825; St Clair 3,146 -> 8,907; Jeddo 3,336 ->
11,907; Port Huron 8,137 -> 9,879; Sarnia 21,844 -> 31,651.
Shared corridor trees.json updated (export-ready); tiers sum exact.
Sam-form geometry unchanged; cull radii unchanged (coarse 2300 / Deck
3400 / desktop 4200), mobile LOD 70%.

## Remaining

Rural woodlot coverage, east measured canopy (LiDAR DSM-DTM queued),
the maintainer flyover/eye-level + Deck/phone perf verdict at 260,667 trees.

## Round 3+4 (the maintainer 2026-12-27 13:40 "not enough yet" + "trees arent
## in roads or in the water")
Chunk-streaming headroom spent: +288,021 infill (spacing 6.2 m,
woodlot crowns scale 5.0-7.0, density frac>0.20 west / naked>0.15
east estimated) + 63,016 shore/town refill (spacing 5.4 m), minus
10,329 surface-cleanup removals (road 52, water_low 4,627,
main_water_low 5,386, building 151, lot 17, pool 0, pitch/beach 9,
footway 87). Water = in surveyed polygon AND DEM below +0.18 dry
clamp (sheet +0.06 covers trunk); clipped-ring dry land kept;
marsh nature-reserve canopy kept (696, all dry). Remaining
water-polygon trees below clamp: 0. Roads/buildings/lots/pitches/
footways: 0.
Trees 260,667 -> 601,375. Chunks 374 -> 389, max 30,750/chunk,
spawn resident 99,553 (chunk-streamed, draw-culled, mobile 70%).
Ratios before -> after (disc / visual):
- PH core .915/.622 -> .872/.593 (water cleanup cost, honest)
- Fort Gratiot .521/.354 -> .631/.429
- Sarnia est .482/.328 -> .632/.430
- Corunna est .586/.398 -> 1.297/.882
- Wadhams .229/.156 -> .400/.272
- Jeddo .156/.106 -> .313/.213
- Lexington .108/.073 -> .238/.162
- St Clair .152/.104 -> .380/.259
- Capac .048/.033 -> .175/.119
Rural still below satellite (mask incl. crop green; denominators
lake/farms). Scripts canopy_infill_round3.py / round4.py,
audit_trees_surfaces.py, cleanup_trees_surfaces.py.
