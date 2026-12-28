# Bespoke custom assets — Port Huron / Sarnia / Point Edward

Research + build notes, 2026-12-24. the maintainer order (09:08 EST): custom assets
based on custom landmarks/buildings/monuments/playgrounds — **bespoke per
place, not generic swaps**.

Deliverable: `site/models-bespoke.js` only (no index edit, no deploy;
coordinator integrates). API: `window.PHTMBespoke = { builders, inventory,
placement }`. Builders accept `(opts)` with global THREE or `(THREE, opts)`;
`opts.year` (and `opts.month` where a mid-year opening matters) drives era
gates/variants inside each builder. Out-of-era calls return an empty Group
with `userData.absent=true`. Convention matches heroes/yard lanes: Group at
origin, ground y=0, +Z principal front, real-world metres.

**LAW applied:** open imagery/city pages first via written sources; Google/
Street View gap-fill is look-only and this lane cannot operate a live
browser, so **no Street View was used** — every colour/form not confirmed in
text is marked estimated below and queued for a browser/the maintainer-photo pass.
Original procedural geometry only, plain-text canvas signs, no logos, no
traced or shipped imagery. Sculptures are evocations from written
descriptions, not copies (McMorran Night/Day, Blue Water Maiden, Stella
Clair, Sugar, Seven Grandfather Teachings).

## Inventory — counted from data, not asserted

Counted 2026-12-24 from `site/data/`:

| Source | Count |
|---|---|
| `index.json` named places | 676 |
| `parks.json` parks | 153 (95 named rows, **93 unique named parks**) |
| `parks.json` facilities | 498 (bench 214, pitch 162, playground 44, pool 20, picnic table 10, sports centre 10, track 9, marina 8, shelter 8, slipway 4, fountain 2, bowling 2, bandstand 1, others 5) |
| `parks.json` POIs | 194 (1 artwork, 1 fountain, 1 shelter/gazeebo, 2 viewpoint) |
| `labels.json` / `tours.json` | 19 labels / 2 tours (hero buildings already bespoke in heroes lanes, not recounted) |
| heroes placement | 8 + 15 |

**Bespoke built: 75 builders, 75 placements** (selftest-verified 1:1).

By category (overlap — a beach set contains a playground; builder total is
authoritative): monuments/memorials 16, statues/sculpture 7, fountains 3,
landmark/welcome signs 8, playgrounds/splash/skate 21,
bandstands/stages/pavilions/gazebos 11, beaches/waterfront sets 7, plus
Sprout City, Super Slide, Norm Perry field, Tecumseh Pool, giant chess,
shuffleboard, log cabin, mini train, animal-farm barn, pump track, LAV III,
Golden Hawk Sabre.

**Generic remaining (honest count):**

- **68 of 93 named parks** have no bespoke set. ~25 named parks host one.
  The remainder are mostly postwar neighbourhood parks with no documented
  signature feature in open text; generic playground/pitch/bench dressing
  is the correct treatment there until a photo pass names a signature.
- **Playground facility points: 44 total, 19 bespoke-covered, 25 generic.**
  Generic hosts: Brentwood ×3, Clearwater ×2, Cathcart, Blackwell Trails,
  Haynes, Mansfield, Renaissance South Tot, Sixteenth & Dove, Lions Club,
  Hoover School, North River Road, K.I.N.D. Tot, 19th & Division Tot Lot,
  Roger Hyatt, Hollands, Waterfront (suspect coord, below), 8 unnamed.
- Shelter points 8, bespoke-covered 2 (Pine Grove, Optimist).
- Benches 214 / pitches 162 / picnic tables / tracks / marinas stay generic
  **by design** (street-furniture + parks lanes own them; bespoke = signature
  features, not every bench). Pools: 18 of 20 generic (Sanborn + Tecumseh
  bespoke; the rest are mostly private/backyard-scale polygons).
- Beaches: 10 named beach rows; bespoke sets for Lakeside, Lighthouse,
  Canatara + the street-end type. Holland Ave / Krafft Rd / Ballentine /
  Riverview share the documented *absence* of amenities — that absence is
  their bespoke character; only the sign text differs (`opts.name`).

## Per-place source / confidence / era

Confidence = form+existence. Placement confidence is separate and carried in
`placement[].confidence` (`exact-facility` = parks.json point,
`named-point` = index.json, `park-offset-estimated` = inside the right park,
exact spot estimated, `low` = verify before placing).

### Port Huron — Pine Grove Park

| Builder | Documented facts used | Confidence |
|---|---|---|
| `pineGroveSoldiersSailors1893` | Erected 1893 by Wm. Sanborn GAR Post; granite shaft, soldier-with-flag on top, infantryman + sailor statues flanking base, bronze eagle/flags plaque; Parrott gun(s) from Vicksburg at base; SE corner (1941 WPA guide via Waymarking; SUVCW Michigan monuments list) | documented form; height estimated |
| `pineGroveMemorialTabletFlame` | Wooden tablet 1940s → marble dedicated 1948 → moved to Pine Grove **1968**; 594 names by 2021; eternal flame dedicated 25 May 2015 (BWHL archives; Traces of War). Pre-1968 absent *here* | documented |
| `pineGroveEdisonBoulder1929` | 12 ft, 38 tons, placed 1929, NE corner (1941 guide) | documented |
| `pineGroveAnchorFlags` | Veterans memorial/eternal flame, memorial monuments, flag display, anchor memorial documented in park (parks reference notes) | existence documented; form estimated |
| `pineGroveGazebo` | Signature wedding/photo gazebo | existence documented; white-octagon form estimated |
| `pineGrovePavilion` | Rentable pavilion, concession/bathrooms; large pavilion + band concerts by 1921 (Cram) | documented; roof estimated |
| `pineGroveBrickStage` | Old circular brick stage/mini-amphitheatre, south end, whispering-gallery | observed-reference; diameter estimated |
| `pineGrovePlayground` | Play structure + swings; older "large wooden play climbing structure"; swings by 1921. Wooden-fort variant pre-1990, modern multi-deck after | types documented; colours estimated |
| `pineGroveShuffleboard` | Shuffleboard courts listed | documented amenity; surfacing estimated |
| `pineGroveEntranceSign` | — | estimated form/spot, low |

### Port Huron — Edison Parkway / International Flag Plaza

| Builder | Facts | Confidence |
|---|---|---|
| `blueWaterMaiden` | Green-patinated bronze figure, arm raised, on boulder/fountain rock; donated by E. W. "Cap" Kiefer Aug 1964 (plaque says 1966 — both dates in sources, flagged), Kiefer Park fountain → MOC front 1981 → Edison Parkway north end 2010. Era variants for all three homes | documented; figure evocation |
| `youngEdisonStatue` | Bronze young Edison on pedestal at Depot Museum | observed-reference; 2001 gate estimated |
| `sailorsPropellerMemorial2013` | Ship propeller blade, Great Storm of 1913, erected 2013 (HMDB) | documented |
| `tuskegeeAirmenMemorial2021` | Dedicated 28 Aug 2021, Flag Plaza, 15 airmen killed training in Michigan (Michigan DNR); black granite observed | documented |
| `johnSMartinAnchor` | Anchor + marker for 1905 schooner wreck (Thumbcoast tour) | observed-reference |
| `indigenousPastPresentFutureBoulder` | Boulder engraved PAST/PRESENT/FUTURE honouring Indigenous peoples. **Data anomaly:** `Amerindians Sculpture Park` named point 2293,249 is on the **US shore** (Flag Plaza) although parks.json tags side E — placement uses the coordinate, side corrected to W. Acknowledgment only; no burial-ground pinpointing | observed-reference |
| `internationalFlagPlaza2002` | Flag Plaza dedicated 14 June 2002; US/CA flags; 43rd Parallel marker sign | documented |

### Port Huron — downtown, beaches, neighbourhood parks

| Builder | Facts | Confidence |
|---|---|---|
| `mcMorranNightDayFountain1962` | Fredericks Night and Day, installed 1962 (clock 1960): Night reclines on swan holding small bird, Day arches on otter hunting northern pike (SVSU Fredericks museum). Abstract evocation, not a copy. Facility point exact | documented description |
| `mcMorranPlazaSplashStage2022` | Plaza stage + splash pad, grand opening 26 May 2022. Absent before | documented |
| `lighthouseBeachEntry` | Blue "LIGHTHOUSE BEACH" sign, red archway, large red buoy sculpture, white restroom/red roof, blue Mobi-mat, playground + fitness equipment, memorial plaque boulder. **No lifeguard stand** (none at PH beaches) | observed-reference colours |
| `lakesideBeachSet` | 2 pavilions, bathhouse/concession, splash pad (present by 2022, gate 2005 estimated), accessible swing, volleyball, Mobi-mat, entry booth. No lifeguard stand | documented list; splash/pavilion colours estimated |
| `streetEndBeach` | City maintains Holland Ave, Kraft/Krafft Rd, Ballentine, Riverview street-end beaches, no listed amenities | documented absence; coords low |
| `palmerSproutCity2017` | Implemented 2017: house, post office/bank, market, hospital, school, police, fire station, workshop; shaded sandbox with dinosaur bones, easels, trikes, two slides (city rec pages) | documented types; building colours estimated |
| `palmerSuperSlide2019` | Opened June 2019, two **150-ft (45.7 m)** tube ramps down the hill. Modelled true length, origin at hilltop so minY ≈ −9.3 m by design — integrator sits it on the ravine slope | documented; ramp colours estimated |
| `palmerQuantisPlayground` | Quantis climber, ninja dome, hot-air-balloon zone, Gaga pit 2019, swings | documented/observed; colours estimated |
| `palmerPavilion1912` | Open pavilion **16×30 ft**, built Aug–Oct 1912, litigated as streetcar transfer station (1915 case) | documented size/date |
| `optimistSkatepark` | William "Bill" Robinson Skate Park: 2002 prefab → **2023 poured concrete, 10,468 sq ft, 3,720 sq ft bowl**, manny pads/stairs/rails/ledges/quarter pipes/Euro gap/hip/banks/hubbas, rain garden, opened 20 May 2023 | documented |
| `optimistPlaygroundShelter` | Play + run-and-slide structure, baby swings, pavilion/shelter | documented list |
| `sanbornPoolPlayground` | Main + toddler pool, diving, dressing building; pools pre-~1972 bracketed, gate 1960 estimated; play structure. **No super slide at Sanborn** (tourism copy error conflating Palmer — not modelled) | documented; gate estimated |
| `lincolnGardensGazebo` | Rose/perennial gardens signature, gazebo + pavilion (medium confidence), playground; 2016 gazebo lights/fountain/sandbox layer | documented gardens; gazebo/pavilion verify |
| `knoxSplashPlayground` | Southside splash pad + playground, playground replaced 2026 | documented |
| `gratiotAdaPlayscape` | ADA-accessible playscape (2019 grant), basketball | documented |
| `heritageQuayGiantChess` | Giant Chess Board + firepit are named facilities in data at Fort Street Dock | exact facility points |

### Port Huron — Blue Water River Walk (2014+; absent before)

`riverWalkStellaClair2014` (>1,000 lb metal sturgeon, Lou Rodriquez),
`riverWalkSugarIronHorse2014` (~7 ft scrap-metal horse, James Oleson),
`sevenGrandfatherTeachings` (Garrett Nahdee sculptures in giitigan garden —
abstract posts, no copied iconography), `riverWalkObservationDock2014`
(restored railroad ferry dock, Brazilian walnut deck, railings/stairs,
working railroad signal), `riverWalkFishingPier2015` (June 2015, casts
65 ft offshore — modelled 19.8 m). All documented existence; exact spots
along the trail are estimated offsets. Pre-2014 this was fenced industrial
waterfront — era gates enforce that.

### Landmark / welcome signs (8)

`bridgeWelcomeUsaSign` ("Welcome to the USA / MICHIGAN" — observed wording;
**no Pure Michigan slogan/logo**), `bridgeWelcomeCanadaSign` ("Welcome to
Canada / Bienvenue au Canada"), `ontarioWelcomeSign`, `pointEdwardWelcomeSign`,
`portHuronWelcomeSign`, `sarniaWelcomeSign`, `canataraEntranceSign`
(Hanna-funded entranceway), `pineGroveEntranceSign`. Wording observed-
reference for bridge/Ontario/Point Edward; all exact spots/forms estimated,
placement confidence `low` except as noted. Plain text only.

### Sarnia / Point Edward — memorials

| Builder | Facts | Confidence |
|---|---|---|
| `sarniaCenotaph1921` | Unveiled 7 Nov 1921, west end near Christina; bronze Great War soldier added 1922 (variant); granite + bronze name tablets; 264 names (Sarnia Historical Society; Veterans Affairs register) | documented |
| `boerWarFountain1908` | Drinking-fountain memorial 1908, schoolchildren/citizens of Lambton, 16 names on cap | documented |
| `bigTomCannon1869` | Blomefield SBML 32-pounder, ~9.5 ft, >3 tons, concrete field carriage, iron wheels; in park 1869, moved to Canatara c.1959, returned 2015 — **absent 1959–2014 in builder** | documented |
| `lavIiiMemorial2016` | LAV III unveiled 2016, Afghan mission, two local fallen | documented; vehicle form original low-detail |
| `veteransParkBandstand1898` | Two bandstands, concerts from 1898, bandshell remembered 1952, now gone. Gate 1898–1955, removal estimated | documented existence; removal estimated |
| `veteransParkCairnThermometer1936` | Cairn thermometer, east end, 1936 centennial gift | documented |
| `pointEdwardCenotaph1922` | Obelisk unveiled spring 1922 by Lord Byng; battle names (Ypres, Vimy Ridge…); Veterans Affairs GPS 42.9962155,-82.4132349 → x2999,z420 | documented, coord converted |
| `germainGoldenHawkSabre1973` | Canadair Sabre Mk 5 s/n 23164, metallic gold/red Golden Hawks colours, mounted Sept 1973, RCAF memorial plaque; removed fall 2013, remounted Dec 2014, rededicated May 2015 | documented; mount spot/heading estimated |

### Sarnia — Canatara (1931–33), Centennial (1967), Germain (1954), others

| Builder | Facts | Confidence |
|---|---|---|
| `canataraRotaryPlayground` | Accessible Rotary playground, National Demonstration Site: Sensory Dome, Rock n Raft (six + mobility device). Exact facility point | documented features; colours estimated |
| `canataraAnimalFarmPlayground` | Smaller playground by Animal Farm; worn paint noted → muted palette | documented |
| `canataraBandshell` | Bandshell stage near beach; exact bandstand facility point | documented |
| `canataraSeawayKiwanisPavilion` | Event pavilion by Animal Farm; named point 4107,-240 | documented |
| `canataraBeachPavilionLifeguard` | Beach pavilion, **lifeguarded section + lifeguard building/stand** (contrast PH), accessible matting, Blue Flag beach (plain sign, no logo) | documented; stand form estimated |
| `canataraLogCabinComplex1971` | Square-log cabin + carriage house + smoke house, cedar shingles, moved 1971; decayed, replica built (variant label) | documented |
| `canataraMiniTrain2013` | Children's Mini Choo Choo Train from June 2013 + Train Station | documented |
| `canataraPumpTrack` | Pump/BMX track south of Animal Farm; exact point | documented |
| `canataraAnimalFarmBarn1964` | Children's Animal Farm opened 1964 (Maud Hanna), red barn observed | documented |
| `centennialAgoraStage` | Suncor Agora: doubled stage facing bay (west), large concrete pad, **no canopy**, back building/washrooms; pre-2013 Dow People Place smaller variant; **closed/fenced 2013–16 remediation — absent in builder** | documented |
| `centennialPlaygroundFlagCourt` | Accessible playground (exact point), flag court, award-winning floral gardens, healing garden | documented |
| `macPhersonFountain` | Stainless + ABS tubing illusion of swimming black fish, Ron Baird, funded Jim MacPherson, ~1990s (gate 1990 estimated). **Data/source mismatch:** facility host is Bayshore Park, trail source says Centennial — adjacent parcels; placement uses exact data point 3469,2480 | documented description |
| `germainPlaygroundSplash` | New accessible playground 2025 + toddler zone, **old swings removed and NOT replaced — 2025 variant deliberately has no swings**; splash pad opened **25 Sept 2026**, 14 features (month gate: `year 2026, month>=10`). Earlier variant has swings | documented |
| `normPerryGrandstandField` | Grandstand + floodlights 1924, fieldhouse 1954, renamed 1957, ticket booth 1958, bleachers 1977 (grandstand long gone — variant switch), artificial turf Alix Field 2012–13 + score clock/broadcast booth. True-scale field: bbox ~76×44 m, floodlights 16 m — intentional | documented |
| `tecumsehPlaygroundSplashSkate` | Accessible playground, fitness challenge course, splash pad (expanded 1 July 2022), Cox skate/BMX park built Sept–Dec 2022 | documented |
| `tecumsehPoolCox` | Tecumseh Pool at Cox Youth Centre | documented |
| `harryTurnbullSkateObstacle` | Skate park + kid/adult obstacle-course playground, slides, swings, 235 Maxwell St | documented/observed |
| `pointEdwardWaterfrontSet` | Fenced playground (few sizes), splash pad **tall yellow/red spray poles** (observed colours), gazebo + pergola (1997 upgrade), covered pavilions, Souls Memorial garden-plaza. **Coordinate suspect:** named point 2493,280 sits in river/US shore — verify on aerial before placing | documented list; coord low |
| `rainbowParkSculptures` | Playground + three sculptures/public art documented; forms unconfirmed → abstract originals (rainbow arc, cairn, sail fin) | existence documented; forms estimated |
| `greatLakesSculpturePointEdward` | "Great laks sculpture" artwork point 2968,2044 only | **low — form unknown, photo needed** |
| `elksParkPlayground` / `huronParkPlayground` | Named playground facility points, Point Edward; distinct palettes/layouts | points exact; forms estimated |

## Gaps needing the maintainer photos / browser reference

1. **Playground colours + deck counts** almost everywhere — text confirms
   equipment lists, not palettes: Pine Grove, Lakeside, Palmer Quantis,
   Canatara Rotary, Centennial, Germain 2025, Tecumseh, Optimist, Sanborn,
   Lincoln, Knox, Gratiot.
2. **Pavilion/gazebo roof form + colour:** Pine Grove, Lakeside ×2, Lincoln
   (gazebo vs pavilion — one or both?), Canatara pavilions ×3 + beach,
   Point Edward ×2, Optimist shelter.
3. **Splash-pad feature forms/colours:** Lakeside, Knox, McMorran, Tecumseh,
   Germain 2026 (14 features), Point Edward beyond yellow/red poles.
4. **Welcome signs:** exact spots/forms for Port Huron, Sarnia, Point Edward,
   Ontario, both bridge gantries.
5. **Unknown sculpture forms:** Great Lakes sculpture (2968,2044), Rainbow
   Park three sculptures, Souls Memorial garden (Point Edward), Indigenous
   Flag Plaza layout (Bayshore/Centennial).
6. **Suspect coordinates:** Point Edward Waterfront Park 2493,280;
   Amerindians Sculpture Park side tag (coordinate itself fits Flag Plaza);
   Sanborn builder spans pool (~330,-1330) to playground (618,-1303) —
   integrator may split placement.
7. **Estimated offsets:** River Walk art spots, Germain Sabre mount
   spot/heading, Pine Grove memorial cluster exact spots, anchor memorial
   form, brick-stage diameter, shuffleboard surfacing, street-end beaches
   (everything — text is near-empty).
8. **Removal years:** Norm Perry grandstand, Veterans Park bandstand(s).
9. **Not built — needs data/bbox first:** Fort Gratiot County Park
   (2× 44×44 ft pavilions, ceremony plaza, ADA playscape 2007, 1971 Tunnel
   Explosion Memorial) — likely outside core bbox; Memorial Stadium /
   Memorial Recreation Park (1945–46, 5,000 seats) — absent from parks.json
   named set, needs a data point before a bespoke build.
10. Blue Water Maiden donation year conflict in sources (1964 vs plaque
    1966) — builder gates 1964, flagged here.

## Integration notes for coordinator

- Load `site/models-bespoke.js` after three.js; iterate `placement`, call
  `builders[p.builder]({year: eraYear, month: eraMonth})`, position at
  (p.x, DEM y, p.z), `rotation.y = p.rotationYDeg * PI/180`. Skip
  `userData.absent` groups (or cull by yearFrom/yearTo first).
- Suppress generic parks-facility geometry at `exact-facility` placements so
  bespoke replaces it (playgrounds, McMorran/MacPherson fountains, Canatara
  bandstand/pump track, giant chess, Germain/Centennial playgrounds,
  Elks/Huron, Gratiot, Palmer, Pine Grove playground/gazebo, Optimist).
- Two intentional non-ground-origin cases: `palmerSuperSlide2019` (hilltop
  origin, runs downhill −9.3 m) and pier/dock builders (deck above water,
  piles below y=0). `normPerryGrandstandField` origin is field centre.
- Era slider: builders already gate; e.g. Big Tom vanishes 1959–2014,
  Centennial closes 2013–16, Germain splash appears Oct 2026, Optimist
  skatepark swaps prefab→concrete in 2023, Maiden moves homes by variant
  (placement row is the 2010 parkway home; Kiefer/MOC homes are variant
  geometry at the same placement unless coordinator adds rows).

## Selftest

Run 2026-12-24, node + vendor three, stub canvas (same pattern as
yard-selftest; script run from stdin because /tmp tmpfs was full from
parallel lanes — no selftest file added, per build-only scope):

- 75 builders, 75 placements, every placement builder exists, every builder
  placed.
- Every builder at its placement era: Group, non-absent, >30 tris, sane
  bbox. Two intentional exceptions to generic size/ground checks, verified
  by eye: Super Slide minY −9.25 (hilltop origin), Norm Perry 76.5×17.0 m
  (true-scale field + floodlights).
- Era gates checked: cenotaph 1920 absent / 1921 no-figure variant; Big Tom
  absent 1970, back 2016; Sprout City/Super Slide pre-opening absent;
  Germain splash month gate; Centennial closed 2015; Optimist prefab vs
  concrete; Maiden home variants; memorial tablet absent at Pine Grove
  1960; bandstand gone 1970; `(THREE, opts)` call style.
- Result after threshold correction for the two intentional cases: **ALL PASS**
  (re-run output in lane report).

## Sources (open, written; no imagery shipped/traced)

Local: `research-parks-reference-notes.md`, `research-parks-history.md`,
`research-heroes-batch1.md` (McMorran), `site/data/*` counts above.
Web (search-result text, 2026-12-24): SUVCW Michigan Civil War monuments;
1941 WPA guide via Waymarking (Pine Grove corners, Edison boulder);
BWHL archives (memorial tablet/flame); Traces of War (Pine Grove memorial);
Sarnia Historical Society (Veterans Park, cenotaph, Big Tom, Norm Perry,
Canatara log cabin); Veterans Affairs Canada memorial register (Boer War
fountain, Point Edward cenotaph GPS, Germain Sabre); Ember Memorial
(cenotaph/Boer details); SVSU Marshall Fredericks museum (Night and Day);
Waterfront Trail itinerary (MacPherson Fountain); City of Sarnia parks /
Canatara master plan 2025 / Norm Perry master plan / Germain splashpad
release; Port Huron rec pages via parks reference notes; HMDB (Sailors
Memorial); Michigan DNR (Tuskegee memorial); Community Foundation River
Walk page + Wikipedia (Stella/Sugar/dock/pier); Thumbcoast Flag Plaza tour
summary (Maiden/Sailors/Tuskegee/Martin/Past-Present-Future); border-sign
photo summaries (welcome wording). Full URLs for the web hits are in the
lane's search results; the durable facts are the written notes above.
