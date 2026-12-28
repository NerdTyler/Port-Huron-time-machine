# Tree placement audit (the maintainer 2026-12-24)

Question: are trees placed where tree cover makes sense? Basis: NAIP/SWOOP
aerial canopy + Street View reference form (reference only; open imagery
preferred — no Street View viewed in this lane, species form from prior
street-reference notes in build_trees.py).

## Before (43,655)
- West (28,296): NAIP 2022 canopy detection. Trunk-on-canopy 97.8%,
  crown canopy fraction mean 0.893 — placement sound. But 313 on modelled
  road surface, 119 in parking lots, 206 on footways, 3 in buildings;
  canopy recall@9m 57.7% (9m min spacing under-fills woods/groves).
- East (15,359): SWOOP 2025 leaf-off, ExG canopy mask ~0.000 — trees were
  OSM natural=tree nodes + park scatter only (49.6% in parks); Sarnia
  residential yards/street rows largely bare. 291 on roads, 212 in lots.
- "In water" west 16% is OSM water-ring overlap: big unnamed rings cover
  land; those trunks are 98% canopy-confirmed, kept. Named-lake east
  trees outside parks dropped.
- Site trees.json rounded coordinates to whole metres, shifting trunks
  up to 0.7m into walls/roads — fixed to 0.1m.

## Fix (fix_trees.py, audit_trees.py)
- Removed 1,937 surface-conflict trees (road/footway/building/lot/pool/
  named-water-east). Final audit: 0 in buildings, 0 on roads, 0 in lots,
  0 in pools, 0 on footways.
- West dense-canopy infill +10,878 from NAIP mask (woods/groves only,
  mask fraction >=0.55), recall@9m 57.7% -> 62.4%, trunk-on-canopy 98.7%.
  Remaining unrecalled mask is largely grass/shrub ExG, not crowns.
- East yard +6,798 and street-row +4,123 modelled (estimated tier,
  labelled in manifest tree_tiers): 30% of houses get a yard tree,
  street rows offset behind curb, all surface-excluded. Measured fix
  remains HRDEM LiDAR DSM-DTM (queued, 42GB).
- Renderer: species form/colour (pine cone dark, oak broad, maple,
  birch pale narrow, willow droop-wide, cottonwood tall); deterministic
  shuffle so era thinning is spatially even; pre-1860 fraction 12%->5%
  (planting waves 1860s+, elm-era peak, DED/EAB dip unchanged).
- Landmark oaks unchanged (Court St oral history, Pine Grove documented).

## After: 63,507 (W 38,518 canopy-derived / E 24,989: 14,068 OSM+park,
10,921 modelled estimated). Species estimated by place throughout.

## Shadow / water / sports-field audit (the maintainer 2026-12-25 12:30 EST)
Q: "were you also using shadows on the aerial map as to determine?
make sure no trees are just floating in water either or on a sports
field"
- Shadows: NO originally (Excess-Green canopy colour only, build_trees/
  fix_trees). Added audit_trees_shadow.py: empirical shadow direction
  from 8,880 isolated west trees = WNW/NW sector darkest (mean V 100
  vs 112 due south; sun SE, late-morning NAIP). Pairing score over
  38,332 west trees: NW dark-frac mean 0.063 vs SE 0.057 -- real but
  weak (orthorectified mosaic, shadows under crowns), so shadows used
  to reject shadow-only false crowns (19 removed), not for placement.
- Root cause pitch trees: fix_trees pitch_idx read site parks.json,
  which has NO pitch kind -- silently empty. Pitch polygons live in
  corridor osm.json parks. Fixed in fix_trees + expand_ring excluded().
- Removed 572: pitch E344/W6, beach E76/W7, playground E14/W1, track
  E2, ice_rink E6, osm pool E1, aerial blue-water W96, shadow-only
  W19. Post-fix audit 0 violations (trees-shadow-selftest.py).
- DEM depth mask is NOT water truth for trees: 11,646 west trees on
  depth>0.2m, 11,642 canopy-green = marsh/floodplain at lake level,
  kept. Unnamed OSM water rings cover land, canopy-confirmed, kept.
  Golf-course trees kept (legit). Total 63,507 -> 62,935 (W38,389/E24,546).
- build.py tree coords now 0.1 m (whole-metre rounding regression).

## Canopy coverage matching (the maintainer 2026-12-25 14:22-14:25 EST)
Orders: "Match canopy coverage to aerial"; Sarnia "estimate based on the
naked trees you do see"; "with age showing the trees being different
sizes in different eras"; father-in-law oral history (relayed, no invented
quote) that Port Huron used to have a lot of tree coverage; export-ready
shared source (Arma/Ready or Not/BLUE WATER).
- Diagnosis: crowns were ~4 m diameter shrubs (scale ~1.6); rendered
  canopy 0.03-0.36% vs aerial 4.8-10.2% by district.
- West refined mask ExG>48 & G>R+16 & 45<G<142 (trunk-hit 92%; pitch
  grass ExG median 26/p90 49 -- bright smooth lawn/field excluded).
  Crown calibration x2.7 + district/density boost (dense woods canopy
  masses radius cap 11 m, isolated town cap 7.5 m), infill +24,000
  uncovered canopy at 11 m spacing, surface-excluded (0 new in
  buildings/lots/pools/pitches/beaches/roads/footways).
- East naked-crown detection from SWOOP leaf-off (dark low-saturation
  textured branch crowns, local dark fraction 0.20-0.75), summer crown
  inferred, +15,000 estimated labelled. LiDAR still measured fix queued.
- Coverage 5 m raster disc union vs aerial, before -> after calibration:
  PH core 0.36/4.75% ratio .076 -> 3.87% ratio .81; Fort Gratiot/
  Lakeport .07/7.09 .010 -> 3.36% .47; Sarnia core .17/10.17 .017 ->
  4.60% .45 (estimated target, dark roof/shadow inflation); Wadhams/
  Kimball/Marysville .11/4.76 .024 -> 1.30% .27; Jeddo rural .11/8.46
  .013 -> 1.20% .14; Corunna .03/5.64 .005 -> 1.14% .20. Rural ratios
  perf-capped (147,680 trees total, cap 150k; district denominators
  include farms/lake/industrial, mask includes some crop green).
  Sample west core/FG: canopy-pixel recall 45.6%, rendered precision
  48.6% (crowns overhang roads/lawns as real crowns do).
- Era age sizing in renderer: deterministic planting year per tree,
  species maturity/lifespan growth curves, sapling->mature->decline->
  replacement generation; elm-era (1900-1950) canopy boost 1.12,
  DED-era dip -- heavier historic canopy corroborated by father-in-law
  oral history, labelled as such in About notes.
- Export-ready: corridor trees.json carries field semantics +
  coordinate system metadata; georeferenced metres, no renderer hacks.
