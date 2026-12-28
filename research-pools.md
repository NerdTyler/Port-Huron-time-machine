# Pools — evidence only (the maintainer 2026-12-24)

the maintainer: "add pools, above and in-ground if you can tell" +
"only if the records support it or the arial view shows it".
No seeded/guessed pools anywhere in this layer.

## Sources
- **East (Sarnia/Point Edward): records.** OSM
  `leisure=swimming_pool` geometry from the full-fidelity parks
  pull: 234 mapped (208 access=private). SWOOP aerial is
  leaf-off/winter — sampled pool centres read median RGB
  (93,97,98), covered grey — so aerial type evidence east is
  not used; shape only.
- **West (Port Huron): aerial.** OSM maps only 2 west pools.
  USDA NAIP 2022 (public domain, Michigan NAIP ImageServer)
  fetched at 0.5 m/px for 69 of 78 west 1-km chunks (9 edge
  chunks outside NAIP extent failed: far-west/south fringe).
  Bright-cyan water mask + shape filters; excluded inside
  building footprints, east of the river line, and >55 m from
  any house (ponds/retention/industrial).
- **Public pools**: parks layer already renders 20
  swimming_pool facilities (W2/E18, era 1945 estimated);
  verified present; OSM duplicates within 30 m deduped out
  of this layer so nothing double-renders.

## Validation (honest)
- Loose colour mask: random 48-crop sample ~40% precision
  (blue roofs, tarps, shadows). Rejected.
- Final bright-cyan mask: fresh random 48-crop sample
  ~46/48 true pools (~96% precision, 2 questionable).
  Recall is a floor: pools under trees, winter covers,
  drained/green pools and the 9 missing edge chunks are
  missed. Count is not a census.
- Type (in vs above) from shape + pale-deck surround,
  labelled derived/estimated. Sample showed a few in-ground
  ovals read as above-ground; type is a reading, not a fact.

## Counts (2026, era bracket applied)
Total 685: west 472 (above 387, in 29, unknown 56, all
NAIP-detected), east 213 (above 160, in 14, unknown 39, all
OSM geometry). Above-ground dominance west matches the sample.

## Era
eraFrom is a labelled bracket, not an install date:
in-ground floor 1955 (postwar boom), above-ground floor 1975,
unknown 1965, raised to the neighbouring house year where
known, capped at evidence year 2022. No pool before 1955.
Safety fence dressing on in-ground pools from 1985 (code-era,
estimated). Seasonal covers: no season control in the Time
Machine, pools render open (NAIP summer state); noted cut.

## Privacy
No owner/address data in pools.json; coordinates + shape only,
same as the aerial anyone can view.
