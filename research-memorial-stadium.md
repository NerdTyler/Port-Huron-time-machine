# Memorial Stadium / Memorial Recreation Park

the maintainer, 2026-12-26 12:21 EST: "is memorial stadium modeled?"
Answer before this slice: **no bespoke model** — only a gap note in
`models-bespoke.js` / `research-bespoke-assets.md` ("absent from
parks.json"). Generic pitches only. This slice models it bespoke.

## Documented

- Project selected **12 April 1945** as WWII memorial, first project
  sponsored by the Community Foundation; called Memorial Recreation
  Park. First Port Huron High School football game **September 1946**.
  5,000 stadium seats + field house (Community Foundation of
  St. Clair County, "Memorialized in Port Huron History").
- PHHS history: cost ~$300,000; stadium seating **5,500**, lighted
  for night football; 27 acres; tennis courts, baseball fields,
  four softball diamonds, practice football fields, quarter-mile
  track. **Seat-count conflict 5,000 vs 5,500 labelled, not resolved**
  (rendered 5,000 early / 5,500 later as a labelled bracket).
- Wikipedia: 5,500-seat stadium, home to PH Northern + PHHS football;
  tennis, 4 baseball, 4 softball, several football fields,
  quarter-mile track; 27 acres; built 1945; dedicated to Port Huron
  WWII service members. Present-day diamond count; phasing unknown.
- Memorial Wall on **south wall of the field house**, names of local
  residents killed in WWII (Wikimapia; PHHS 1985 yearbook). Panel
  modelled; **no names invented or shipped**.
- Rededicated **9 November 1984** (1985 yearbook).
- Address 860 24th St / 2215 Court St; coords 42.974437,-82.452199
  → site x −179, z 2840 (origin 43.0/−82.45, 81541/111093 m/deg).
- Court Street Pool, 2025 Court St, tennis adjoining, connects with
  Memorial Stadium + PHHS field/track (City of Port Huron). Pool
  bracketed pre-1972 ("over 50 years old" Nov 2022); exact year
  unknown — gate 1965 **estimated**, never assigned 1946.

## Modelled (site/memorial-stadium.js)

- 1945 construction state (graded field, grandstand footings,
  field-house foundation, spoil piles); absent before 1945.
- 1946+: N-S football field with yard lines/goal posts, quarter-mile
  track oval (cinder → red, switch estimated 1990), stepped concrete
  home grandstand west with press box + MEMORIAL STADIUM sign,
  smaller visitor bleachers east, brick field house south end with
  Memorial Wall panel/plaza/flagpole, four light poles (lighted
  documented), scoreboard north (larger board modern, estimated),
  4 tennis courts NE, baseball/softball diamonds (2 early → 8 from
  1970, phasing estimated), Court St pool + toddler pool + bathhouse
  from 1965 estimated, parking/paths, perimeter trees with field/
  court/pool gaps (vegetation-toggle registered).

## Estimated / gaps (labelled)

- Grandstand exact form, orientation, press-box and scoreboard form,
  light-pole layout, tennis/diamond/pool placement within complex,
  tree positions: picture/aerial-context estimates. Street View pano
  not viewed in this lane (generic subagent); queue pano refinement.
- Diamond phasing, track surface switch year, pool opening year.
- Field-house interior not modelled (no public interior reference
  used); memorial names not shipped.

## Proof

- memorial-stadium-selftest.mjs; building-lookup harvest +1
  (search "Memorial Stadium" / "Memorial Recreation Park").
- Exhibit label `memorial-stadium` (60 labels).
