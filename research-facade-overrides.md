# Exterior listing-reference facade overrides

the maintainer, 2026-12-24 12:18 EST: "I want you to get the realtor pictures
for the outsides of the house at least then if street view isnt
available" + 12:19 EST: "And the interior will he as close as
possible and gaps will be filled by what makes sense for build type"

## Method / boundaries
- Public listing exterior photos/descriptions LOOKED at via search
  photo summaries + structured exterior fields (Homes.com, Movoto,
  brokerage/MiRealSource, REALTOR.ca), 2026-12-24. Written notes
  only; no photo shipped, traced, hotlinked, or bulk-scraped.
- Exterior = street-visible public facade: per-building facade
  attributes applied where listing evidence exists, aggregate
  era-distribution elsewhere.
- NO interior/floorplan address replication. Interiors stay as close
  as possible at archetype/build-type level; gaps filled by
  build-type logic, labeled estimated (basis text in interiors.js).

## Coverage
- Sampled 14 listings; **11 matched** to map address points
  (W3 / E8), 3 unmatched (outside index / new build not indexed).
- Per record: materials (brick/vinyl/aluminum/stone), roof type,
  porch, fence, garage, driveway, landscaping where stated.
- Confidence: **bracketed** (listing structured fields). Tone
  mapping brick/stone/steel → wall/roof colour is estimated.
  Vinyl colour was not stated in text summaries and is NOT
  invented — era palette keeps colour for vinyl-dominant homes.
- Modern snapshot only: overrides apply era >= 2020. A 2026 listing
  says nothing honest about 1950 paint; earlier eras keep the
  era-distribution model.

## Implementation
- `site/facade-overrides.js`: OVERRIDES data structure, address +
  coords (28 m radius) lookup, applyToPalette().
- `site/index.html`: applied at build (2026 palette) and in
  eraHomes recolor (snap >= 2020).
- `facade-overrides-selftest.mjs` ALL PASS.

## Honest cuts
- 11 buildings is a proof sample, not coverage; scaling needs a
  browser-capable lane viewing listing/Street View photos per
  building or a the maintainer photo drive. Porch/fence/garage notes are
  recorded in data; geometry dressing from them is future work —
  colour/material tone is what renders today.
