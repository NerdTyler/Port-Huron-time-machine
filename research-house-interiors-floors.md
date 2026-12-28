# House interiors + floor counts audit (the maintainer 2026-12-26 16:00 EST)
Questions: "are the house interiors all set up?" + "with floor counts accurate for each building?"
## Audit findings
- Enterable: archetype-eligible houses (footprint 35-350 m2, h 2.5-12 m)
  get door prompt (I/tap), one interior at a time, era rebuild, basement,
  style persistence keeper 18/gradual 52/updater 30 (estimated).
  9 archetypes, plan variants anonymized, no address-linked interiors.
- DEFECT: corridor source carries `stories` for all 148,666 buildings
  (SEMCOG fractional 1.25/1.5/1.75; Sarnia/MS integer) but build.py
  dropped it; renderer guessed floors from height (h>=5.5 -> 2).
  13,929 enterable-eligible houses had wrong interior floor count
  (8,009 two-storey shown 1; 3,206 1.5-storey shown 1; 1,679 1-storey
  shown 2...). Exterior window rows same guess.
- DEFECT: interior-depth 50 room sets (10 rooms x 5 eras) loaded but
  never wired into enter-home (deferred since model program).
- DEFECT: setEra inside a non-home building crashed via enterHome(undefined).
- DEFECT: not-yet-built homes prompt-enterable in earlier eras;
  unknown-year homes invented yearBuilt 1950.
## Fixes v1.0.80
- build.py ships stories (6th tuple field); buildings.json regenerated
  alignment-verified 0 mismatches vs corridor source.
- Exterior window rows + archetype form + interior levels from source
  stories; fractional partial upper/third storeys + stairs; 3-storey
  interiors; basement always separate (not counted in storeys).
- Depth room sets wired: parlor/kitchen/dining/bedroom/bathroom sets
  replace whole-home furnishing for those rooms, scaled to room.
- Era gate, unknown year null (labelled estimated), setEra crash fix.
## Honest tiers
- Floor counts: SEMCOG stories = source data (50,389 houses);
  Sarnia City/MS = source/derived integer (24,626 houses, height-checked);
  OSM-only 615 houses stories=1 default (weakest tier).
  building:levels present only 316 buildings upstream.
- Interiors remain archetype reconstructions, estimated, never a
  specific family's rooms. Private-home boundary holds.
