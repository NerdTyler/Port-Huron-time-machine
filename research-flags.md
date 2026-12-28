# Flagpoles + era-accurate flags — research

the maintainer 2026-12-24 10:07 EST: "Make sure flag poles are represented
too with accurate flags". Module `site/flags.js`, integrated via
models-program (cloth meshes `noMerge`, vertex-shader wind wave,
time tick from index frame loop).

## Flag timelines (documented)
- **US stars by year**: 31 (1850) → 32 (1858) → 33 (1859) → 34
  (1861) → 35 (1863) → 36 (1864) → 37 (1867) → 38 (1876) → 42
  (1889) → 44 (1890) → 45 (1896) → 46 (1907) → 48 (1912) → 49
  (1959) → 50 (1960). Star arrangement generic grid, count exact.
- **Michigan**: 1837 white-silk Brady Guard flag (arms, woman +
  soldier; governor portrait reverse — simplified, one face);
  1865 blue field, state arms / US arms reverse (simplified);
  1911 Act 209 blue charged with state arms (current). Arms
  drawing simplified original: shield, rising sun, lake, figure,
  elk + moose, eagle, TUEBOR / SI QUAERIS PENINSULAM ribbons.
  Source: Michigan Manual flag history (legislature.mi.gov).
- **Canada** (Canadian Heritage, canada.ca): Union Jack official;
  Red Ensign unofficial on land from 1870s, official on ships
  1892; provincial-composite shield to 1921; 1921 arms (green
  maple leaves) on ensign 1922–1957; red leaves 1957–1965;
  government buildings flew Union Jack until Red Ensign
  authorized 5 Sep 1945; maple leaf raised 15 Feb 1965.
  Implemented role split: `canadaGov` Union Jack to 1945,
  `canada` (schools/parks/legion) Red Ensign from 1870.
- **Ontario**: red ensign with Ontario shield, adopted 1965.
- **Sarnia city flag**: Canadian pale blue-white-blue, arms
  granted 20 Jul 1993 (ship, wheat/broom, wavy river line,
  black-white tunnel stripes, mural crown, SARNIA SEMPER).
  Source: NAVA Canadian City Flags, Raven 18; City of Sarnia
  crest history. Former pre-1991 white flag not implemented
  (design detail thin) — gap flagged.
- **Port Huron city flag**: exists (Wikimedia infobox) but design
  /adoption not verified in sources read — NOT invented, gap.
- **POW/MIA**: 1972 design, memorial sites only, flown lower
  (generic memorial half-staff state, labeled estimated).
- **Franco-Ontarian**: created 1975; Sarnia council 2016 made
  it permanent at Lochiel St flag court — placed there 2016+.
- **Aamjiwnaang**: no flag invented or placed; documented gap,
  proper path is community consultation.

## Sites (47 sets, 61 poles in 2026)
Tier A named civic/memorial: courthouse, McMorran/City Hall
ground, federal building, Fort Gratiot Light, Pine Grove
Soldiers & Sailors, Lakeside + Lakeview cemeteries, both Blue
Water Bridge plazas, Sarnia City Hall, Veterans Park cenotaph,
Legion, Lochiel flag court, Point Edward cenotaph.
Tier B generic pole at named school/park/fire/police/library/
museum sites from index.json named places + heroes placements.
Pole heights 11–18 m by site class (bridge plazas tallest),
gilded ball finial civic, silver modern, wood pole pre-1920
small sites. Exact pole positions offset to lawns/plazas —
estimated, never surveyed. Sites era-gated by building/site
year (old post office 1959–2010 only, etc.).

Counts by era (selftest): 1850 1 site/1 pole (US 31 at fort
light), 1880 7/8, 1911 12/13, 1938 23/25, 1955 33/35,
1965 41/47, 2026 47/61.

## Honest cuts
Heraldry simplified (Michigan arms, Red Ensign shield, Sarnia
arms, POW/MIA silhouette) — recognizable, not facsimile.
No Port Huron city flag, no former Sarnia flag, no Aamjiwnaang
flag (gaps above). Half-staff only generic memorial POW/MIA
lowering; no specific mourning events claimed. Screenshots
headless-blocked; the maintainer QA: courthouse 1911 (46 stars) vs 1912
(48), Sarnia City Hall 1964 vs 1965, bridge plazas both sides.
