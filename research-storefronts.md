# Storefronts — research notes (2026-12-24)

the maintainer orders: 09:00 EST "Build storefronts now"; 09:01 "street view
for reference" — open sources preferred, reference look only, written
notes, original geometry, never ship/trace imagery.

## Reference status (honest)

- This lane is a generic subagent: it cannot operate the live browser,
  so **Google Street View was not viewed in this pass**. the maintainer's
  permission stands for a browser-capable lane / the maintainer photos to
  refine per-building facade notes later (awning colours, sign
  lettering, bay counts on Huron Ave / Christina St).
- Open sources used for the era model and local character:
  - NPS Preservation Brief 11, *Rehabilitating Historic Storefronts*
    (nps.gov) — cast-iron/wood-and-glass storefronts 1850s-1900,
    canvas awnings, decorative/prism transom lights early 1900s,
    1920s-30s aluminum/stainless framing, pigmented structural glass
    (Vitrolite etc.), glass block, neon, streamlined signboard+transom.
  - NPS, *Mid-Century Commercial Modernism* (nps.gov) — steel lintel
    full-width plate glass, prism transoms, 1935 Libbey-Owens-Ford
    Modernized Main Street vitrolite program, postwar aluminum.
  - Military Road Historic District (NRHP 1998): Military St / Huron
    Ave Court-to-Bard, 74 contributing buildings; early wood-frame
    1-2 storey commercial replaced by brick (Dowling Block 1864,
    oldest brick downtown; Howard Block 1874/75 Italianate, three
    Huron Ave storefronts, round-head upper windows, bracketed
    cornice); 1970s urban renewal losses. SAH Archipedia Port Huron:
    notable commercial 1870s-1920s, later alterations hiding facades.
  - Sarnia: City heritage pages + Thom Block case study — Victorian
    brick commercial Christina/Lochiel (Thom Block 1893 Italianate),
    1953 tornado destroyed much 19th-century downtown brick stock,
    Imperial Theatre 1936 Art Deco/Moderne Christina facade.
- No imagery shipped or traced; geometry is procedural original.

## Model (site/storefronts.js)

- Candidates: retail/food/commercial/office/hotel/leisure/theater/
  wholesale/civic/government/library/college/funeral/health/care +
  downtown apartments/condo (mixed-use ground floors). Front edge =
  footprint edge best aligned to nearest non-service street
  (derived); street name from streets.json; business name from
  index.json named places within footprint-scaled radius (derived).
- Elements: structural piers per bay (bay width by building width),
  recessed entry with angled display cheeks + glazed door + handle +
  threshold, display glass with mullions, bulkheads, transoms
  (prism-pale in plate era, divided lights downtown), sign band with
  plain-text name/trade, blade signs downtown (neon-red 1932-74),
  awnings with valance + support rods (canvas era -> metal),
  cornice/parapet cap + dentils, upper-facade brick/stone wash with
  window rhythm, lintels/sills downtown.
- Seeded life history per building: original style by build year,
  remodel waves plate 1900-26 / vitrolite 1931-42 / aluminum
  1950-66 / mansard 1968-84 / modern-restoration 1990-2016, each
  taken with seeded probability (downtown restoration likelier,
  mansard less). A building keeps its identity across eras.
- Sign honesty: current real names only 1990+; earlier eras wear
  generic trade signs (DRY GOODS, DRUGS, CAFE...) — estimated, never
  a guessed historic tenant. No logos/trade dress.
- Unknown-year buildings (all Sarnia) ghost in past eras at 0.16
  opacity like the building layer, wearing period style; assumed
  build year (downtown 1885-1928, corridor 1946-96 seeded) is
  style-only and labelled estimated.
- Hero/interior landmarks excluded (Sperry's, McMorran, Carnegie,
  Harrington, courthouse, federal, Imperial, Sarnia City Hall,
  Lawrence, Stones 'N Bones, Birchwood, SC4, Grace Episcopal,
  Edison Depot) — their facades are hero-modeled.
- Interior door alignment: generic downtown-store and Brass Rail
  entries re-anchored to nearest generated storefront door +
  facing; every record exposes its door point.
- LOD/perf: detail 2 downtown/priority streets (Huron, Military,
  Water, Christina, Front, Lochiel, Exmouth), detail 1 corridors,
  detail 0 big-box (>3500 m2 or >70 m front). Merged vertex-colour
  geometry in 1 km tiles (main/glass/sign x solid/ghost), distance
  culled with buildings; era rebuild on 5-year snap, debounced.

## Counts (selftest, real data)

- 1,552 storefronts: downtown-ph 184, priority-ph 40, corridor-ph
  595; downtown-sarnia 168, priority-sarnia 73, corridor-sarnia 492.
  Detail 2/1/0 = 465/1,076/11. Named signs 284 (modern era).
- Visible by era (west year-gated + east ghost): 1880: 1,052 all
  wood; 1911: 1,089 (plate 912, wood 177); 1938: 1,154 (vitrolite
  + plate); 1955: 1,234 (aluminum plurality); 1975: 1,371
  (aluminum/mansard); 2026: 1,552 (modern 1,040, mansard 267,
  aluminum 193, surviving plate 16 / vitrolite 35 / wood 1).
- Triangles all tiles: ~163k-200k by era; rebuild 60-190 ms node.
- Selftest: storefronts-selftest.mjs ALL PASS.

## Honest cuts / next

- Screenshots blocked: headless Chrome WebGL context refused in this
  environment (same as oak/Griswold/museum lanes). the maintainer eye-level
  Huron Ave / Christina St at 1911/1955/2026 is the proof owed.
- Street View per-building refinement queued (browser lane): awning
  colours, exact bay counts, sign lettering styles downtown.
- Facade assignment is derived/estimated, not measured; corner
  buildings get one front only; upper wash covers footprint front
  edge only (side walls stay generic building colour).
