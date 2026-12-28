# Era labels audit (the maintainer 2026-12-25 12:33 "are the labels changing for the era")

## Answer before the fix: mostly no
- Building signage already changed by era (bars, hospitals, public
  buildings, storefronts, demolished, docked ships name boards).
- Floating place labels, landmark chips and search results were static
  modern names at every era: 676 named places + 5,455 street labels +
  38 landmark chips showed in 1850 exactly as in 2026. "Birchwood Mall"
  floated over a field in 1900; "Imperial Theatre" in 1950 (it was the
  Capitol); "Veteran's Park" in 1880 (Market Square).

## Fix (site/era-labels.js + index.html + museum.js)
- 29 curated documented timelines, 69 spans: Blue Water Bridge/Ferry,
  McMorran/City Hall, Birchwood, Lambton Mall, Imperial/Capitol,
  Market Square/Victoria/Veterans, PASA arena names, Powers/J&J's/
  Nicky D's, old post office, Carnegie/library, Sarnia City Hall,
  courthouse, Sperry's, lightship, hospitals (4), arenas, Indian
  Creek, 1515 Griswold, geographic/community era-neutral labels.
  Absent before birth / after demolition (ghost site label only where
  the demolished layer keeps one), construction and closed states named.
- Generic named places (676): born year from park era (95), nearest
  known building year within 80 m (157, west derived), else class floor
  (424, estimated: mall/chain 1960, arena/hotel 1950, school/library/
  hospital/park 1900, church 1880, generic business 1945). East has no
  building years, so east generic gating is estimated tier.
- Street labels (5,455): born year of nearest same-name segment from
  streets.json (estimated model; downtown grid 1850s).
- Chips rename with the slider ("Ferry to Canada" pre-1938, "City Hall /
  County Courthouse" in 1900); search finds historical aliases
  (Capitol Theatre, Market Square, RBC Centre, J&J's...) and annotates
  results with the era name / "not standing in YYYY" / "modern name".
- Exhibit labels: detail sheet adds "In YYYY it was known as..." /
  "not standing" context; new exhibit label 37 "Names change with the year".

## Audit counts (named + street pool 6,131, simulation)
1850: 1,380 visible · 1880: 1,616 · 1900: 2,474 · 1925: 4,314 ·
1955: 5,603 · 1980: 5,939 · 2000: 6,089 · 2026: 6,131.
Era-renamed curated labels at any year: up to 10 in the pool sample.

## Honest cuts
- Generic tenant names in old west buildings gate on building year, so a
  modern tenant can still appear earlier than its true arrival (no
  per-tenant record); class floors only catch chains/malls/arenas.
- East generic floors are estimates, not founding dates.
- Street born years are the estimated street model, not plat records.
- Screenshots headless-blocked; the maintainer QA: Veterans Park 1880/1950/2026,
  McMorran chip 1900, arena 2012, search "Capitol Theatre" at 1950.
