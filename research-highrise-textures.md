# Port Huron Time Machine — highrise / tall-building texture inventory

Research only, 2026-12-25. **No photos downloaded, traced, or shipped.** Facade notes are
written descriptions from web text (Wikipedia / SAH Archipedia / official / operator /
listing text, incl. text summaries of real-life pictures returned by search). Palette
hexes below are *suggested procedural approximations*, not sampled from images.
Do not treat an `[inferred]` texture as observed.

## Scope and threshold

- Expanded bbox taken from `CHECKPOINT-sarnia.md`: **lon -82.65..-82.30, lat 42.89..43.17**
  (Port Huron / Fort Gratiot / Marysville west bank; Sarnia / Point Edward east bank;
  south edge reaches toward Corunna/Chemical Valley, north edge past Lakeport).
- Included: buildings **≥5 storeys**, plus shorter landmark-tall masses the brief named
  (courthouse, SC4, hospitals, hotels) and grain elevators. Downtown 3–4 storey historic
  blocks are only listed where they read as the local "tall" fabric.
- **Water towers: excluded from this pass (recommendation).** They are a separate
  structures class (tank + legs, municipal lettering, era paint schemes) and would
  swamp the building-facade work. Same for lighthouses, bridge towers, church spires,
  and industrial stacks — noted only where era-relevant at the end. If the maintainer wants
  them, do a `research-towers-structures.md` pass.
- Coordinates: given only where a source stated them. Otherwise address is the join
  key — derive the point from the existing footprint/address data, do not hand-place.
- Confidence: **A** = official/architectural/multiple agreeing sources;
  **B** = single operator/listing/database source; **C** = inferred/generic or conflicting.
- Era states shorthand: `absent <year` = hide before; then original / altered states.

## Headline findings

1. **The skyline is radically asymmetric.** Sarnia has a real highrise stock:
   SkyscraperPage lists **16 highrise / 20 total structures** for Sarnia, tallest
   **Kenwick Place, 18 floors, 1979, ~200 ft roof**. Port Huron has **no true
   residential/office highrise**: its tallest *building* is the **McMorran/Emma
   McMorran Tower, 150 ft, octagonal observation tower** (not floors), and its
   tallest slab is **Bluewater View Condos, 8 floors (2021)** / **Grandview Towers,
   7 floors (1977)**. A generic "downtown tower" texture applied symmetrically
   across the river would be wrong in both directions.
2. Sarnia's tall stock is overwhelmingly **1967–1979 concrete/brick apartment slabs
   with repetitive balconies**, plus a **2005–2023 Tricar waterfront condo/rental
   generation** on Front St N (Harbour Front, Water's Edge, The Bayfront) with
   glass-railed balconies. Those two generations must not share a texture.
3. Port Huron's tall fabric is **institutional**: McMorran (red/orange brick +
   limestone, gold clock), courthouse (buff brick/limestone), Federal Building
   (sandstone/limestone), SC4 Main (former high school), McLaren hospital towers,
   Harrington (red brick Romanesque). Texture work there is masonry + window rhythm,
   not curtain wall.
4. **Fort Gratiot and Marysville: no ≥5-storey building found** in this pass
   (hotels/apartments searched are 2–4 floors; Marysville's tall landmark was the
   demolished power plant, see end). Negative finding, confidence B — verify against
   footprint heights in the bake before asserting absence in-product.

---

## West bank — Port Huron / Fort Gratiot / Marysville

| Building | Address / approx coords | Height / storeys | Built / era states | Facade / window grid / balconies / signage (written notes) | Conf. |
|---|---|---|---|---|---|
| **Emma McMorran Tower + McMorran Place / SC4 Fieldhouse** (same tower; do not duplicate) | 701 McMorran Blvd | **150 ft**, 188 steps, octagonal; arena/theatre low mass | Complex opened 1960 (Alden B. Dow); SAH: 1959–60, junior arena 1964, **arena tower 1965**; 2015–16 SC4 Fieldhouse conversion of pavilion, tower accent lighting 2016 | Light orangish-red brick complex, limestone accents/memorial wall; slender octagonal brick tower, small slit/stair windows, observation deck at top; east wall 22-ft gold anodized-aluminum sunburst clock in limestone panels over Night and Day Fountain. Signage era: McMorran Place → + SC4 Fieldhouse/"HOME OF THE SKIPPERS" entrance lettering. Palette: brick `#9a4a38`, limestone `#d8cbb2`, gold clock `#c9a227`. | A (height/materials); B (tower year, see conflicts) |
| **Bluewater View Condos (Tower A)** | 201 Beers St (former YMCA site, Beers/Fort) | **8 floors**, 30 units + 3 penthouses | Site bought 2016; frame 2018–19; listings say year built **2021**. Planned Tower B (10 floors in early plan) / possible third tower — **not evidenced built** | Modern waterfront condo slab; large windows, terraces/balconies, penthouse setbacks [inferred from listing text: "outside terrace", river/bridge views]. Exact cladding colour not in written sources — **C, needs visual QA by the maintainer, do not invent**. Era: absent <2018, construction 2018–20, present 2021+. | B |
| **Grandview Towers** | 1016 7th St; 42.973206,-82.427146 | **7 storeys**, 111 units, senior housing | **1977** | 1970s senior slab; repetitive small windows, no prominent balconies in written sources. Cladding colour not stated — C. Signage: plain building-name entry sign [inferred]. | B (floors/year), C (facade) |
| **McLaren Port Huron — North (East) Tower** | Pine Grove Ave / Richardson St campus | **6 floors** patient tower | 1950s-era building (major expansions 1950s/70s/90s); renovated 2018–20 to match South Tower | Institutional slab, regular punched patient-room window grid; no balconies. Pre-2018 vs post-2020 exterior refresh — written sources describe interior/design alignment, not a cladding change; keep same mass, fresher/cleaner texture post-2020 [inferred]. | A/B |
| **McLaren Port Huron — South Tower** | same campus, south side | **4 storeys** (+ partial penthouse/mechanical 5th), 174,000 sq ft, 72 rooms | Opened **2018**; Karmanos Cancer Institute east addition opened 2016 | Modern hospital: larger glazed areas at entrance/ED, regular room windows above, rooftop mechanical penthouse + chillers/AHUs (roof clutter matters at diorama scale). Signage: McLaren Port Huron / Karmanos. Colours not in written sources — C. | A (mass/year), C (colour) |
| **Harrington Hotel / Harrington Inn** | 1026 Military St; 42.972778,-82.424444 | **5 storeys** + basement | **1896**; assisted living 1980s–2017; closed/shuttered after 2017 (2025 photo caption in Wikipedia); renovation plans reported | Red brick, Richardsonian Romanesque + Classical Revival: tri-part facade, deeply set round-arched windows; ground floor large arches (Military) / grouped small arches (Wall); 2nd–3rd double-hung; 4th large arched door+window openings to (former metal) balconies; 5th small paired round-arch windows; wooden porches, panel friezes, former roof balustrade; 1930 1-storey coffee-shop addition on Military front; 2½-storey rear brick wing. Palette: brick `#7e3b2e`, trim cream. | A |
| **SC4 Main Building** | 323 Erie St (campus address) | **4 storeys** | Historic; formerly Port Huron High School (per UrbanOhio caption); college founded 1923, on this campus later — **building year not confirmed in sources read** | Institutional masonry school block, regular classroom window grid [partly inferred]. Do not use Ladies of the Maccabees dates for this building (that was the college's 1928–1957 home, separate entry). | B/C |
| **SC4 Clara E. Mackenzie / A.J. Theisen / College Center / Fine Arts / Applied Technology / Health Sciences** | SC4 downtown campus, Erie/Huron area | Low-rise campus blocks, mostly 2–4 storeys [inferred] | Mackenzie + Theisen 1960s; College Center + Fine Arts 1970s; ATC early 1980s; Health Sciences / housing / Fieldhouse / Experience Center 2010s | 1960s–70s campus modernism vs 2010s additions; science building captioned as one of Port Huron's "highrises", **only 6 storeys** (UrbanOhio, which building exactly is ambiguous — flag). Green roofs on parts of five buildings, solar on two (GreeningDetroit) — roof texture note. | B/C |
| **SC4 College Housing ("The Dock")** | 504 Huron Ave | Low-rise, ex-motel, 80 students | Ready fall **2018** | Converted motel: exterior-corridor motel rhythm retained [inferred from "reclaimed from a motel"]; SC4 navy/yellow signage. | B/C |
| **St. Clair County Courthouse (County Building)** | 201 McMorran Blvd; 42.97917,-82.42111 | **3 storeys** (originally 2) | **1953–54**, Moderne; **1980–82 third storey + east/west wings added**; renovated 2002 | Buff-coloured brick, limestone + concrete; front faced in limestone, rear brick; flat roof; projecting main entrance with long vertical windows either side + above door; raised "COUNTY BUILDING" + "201" lettering (picture summary); small brick bell tower/monument on front lawn with bell from 1872 courthouse. Palette: buff `#cbb489`, limestone `#ddd2ba`. Era: pre-1980 = 2-storey, no wings — important silhouette change. | A |
| **Federal Building & U.S. Courthouse** | 526 Water St; 42.974722,-82.426111 | **3 storeys** + cupola | **1873–77**; 1-storey rear addition 1932–33; cupola restoration 1986–87 and again ~2017 | Renaissance Revival/Greek Revival: limestone ground level, sandstone upper walls; 9-bay N/S, 5-bay E/W; centred 3-bay pedimented pavilions, dentil moulding; rectangular 1st/2nd windows, smaller square 3rd; copper-roofed cupola (repainted base). Palette: sandstone `#b98d5f`, limestone base paler, copper patina roof. | A |
| **Ladies of the Maccabees Building** | 901 Huron Ave; 42.983333,-82.424722 | **2 storeys** (tall ceilings ~14½ ft) + shallow dome/cupola | **1904–06**; HQ to 1928; Port Huron Junior College 1928–1957; law offices from 1981; restoration from 2026 (target 2027) | Smooth limestone walls, rusticated foundation, low-pitched roof, red-tile shallow dome (SAH), cornice + parapet; symmetrical facades, projecting centre pavilion; 2-storey portico, 4 Corinthian/Composite columns (sources differ on order), monumental stair; large 1-over-1 double-hung windows, elaborate surrounds, ~110 oversized windows; inscription of organisation name. Palette: limestone `#d6c9a8`, dome tile red `#8f4436`. | A |
| **Supreme Tent, Knights of the Maccabees** | 525–27 Huron Ave | **4 storeys** | 1893 2-storey core incorporated; current building **1900** | Moorish-themed exterior decoration (Wikipedia district summary) — texture must differ from the Ladies' classical limestone; details beyond that not in sources read, C. | B/C |
| **DoubleTree by Hilton Port Huron (ex-Thomas Edison Inn)** | 800 Harker St | **3 floors**, 149 rooms | Thomas Edison Inn earlier; renovated/converted, reopened **2013**; Blue Water Convention Center added after (groundbreak Oct 2013) | Contemporary design in "classic 1920s aesthetic" (operator); expansive lobby glass, private balconies on many river rooms, small balconies 3rd floor river side. Signage era: Thomas Edison Inn → DoubleTree. Note: one listing aggregator says "built 2013" — that is the renovation, not construction. | A/B |
| **St. Clair Landings** | 3345 Military St | **4 storeys**, 90 units, 55+ | **1999** | Multi-storey white apartment building (picture summary); regular windows/balconies [inferred]. Below highrise threshold, listed for south-riverfront completeness. | B/C |
| **Downtown historic commercial tall fabric** (Ballentine/Balentine 208 Huron, Winkleman 216 Huron, Howard Block 201–205 Huron, Sperry's, etc.) | Huron Ave / Military St | **3 storeys** typical (lofts over retail) | Ballentine originally **1875**, renovated 2019 (19 lofts, floors 2–3); Howard Block **1875** (1874 in one source), 3-storey red-brick Italianate, angled Huron/Quay footprint | Red/dark brick Italianate commercial blocks, storefront glass at grade, tall narrow upper windows, cornices. Spelling conflict: Ballentine vs Balentine in sources. These are storefront-lane buildings, not highrise textures — cross-ref `research-storefronts.md`. | B |
| **Fort Gratiot / Marysville hotels & apartments** | e.g. Super 8 Marysville 1484 Gratiot Blvd; Hampton/Holiday Inn Express/Comfort/Best Western Port Huron interstate cluster | **2–4 floors** | various | Standard interstate hotel slabs, brand signage. **No ≥5-storey example found.** Comfort Inn listed 4 floors/96 rooms is the tallest found in that cluster. | B (negative) |

### West-bank texture recipes (procedural)

- `ph_mcmorran_brick`: orange-red brick courses, limestone banding, sparse tower
  slits, gold clock disc as separate decal/mesh, not painted into brick.
- `ph_civic_buff`: buff brick + limestone front, vertical strip windows at entry,
  flat parapet; era variant without 3rd floor/wings pre-1980.
- `ph_sandstone_federal`: rusticated limestone base, smoother sandstone above,
  pediment + cupola silhouette carries recognition more than texture.
- `ph_hospital_slab`: punched window grid, light institutional panels [colour C],
  rooftop mechanical boxes; South Tower more glass at base.
- `ph_senior_slab_1977` / `ph_condo_2021`: keep generic until the maintainer visual-QA;
  do not borrow Sarnia balcony textures for these.

---

## East bank — Sarnia / Point Edward

SkyscraperPage Sarnia list (built): Kenwick Place 18/1979, Seaway Centre 16/1979,
Water's Edge 15/2010, The Bayfront 15/2023, First Sarnia Place 14/1978,
Harbour Front 14/2006, Centennial Park Place 13/1973, 10 Derby 12, Marina Park
Place I/II/III 12 (III 2003), Northgate Towers 12, Northgate Manor 11,
11 Derby 11, Royal Oak Towers 11, Fairview/Fairway Towers 11 (see conflict),
Nottingham Towers 10, The Sandpiper 10, Pontiac Court 10, Bayview Towers 10.
That list is the backbone below; operator/listing sources add addresses/years.

| Building | Address / approx coords | Height / storeys | Built / era states | Facade / window grid / balconies / signage | Conf. |
|---|---|---|---|---|---|
| **Kenwick Place / The Kenwick ("the boat building")** | 160 George St (George/Vidal N/Christina); 42.97483,-82.40555 | **18 floors, roof ~200 ft** — tallest in Sarnia | **1979**; first major downtown residential highrise; recent renovation (suites/amenities) | **Elliptical/curved plan** — the defining texture/geometry feature; tall curved highrise with balconies (picture summaries), rooftop terrace/penthouse lounge ("Top Deck"). Cladding colour not stated in text — C. Signage: The Kenwick. Era: absent <1979 (site was Kenwick Terrace / St. Andrew's before). | A (floors/shape), C (colour) |
| **Seaway Centre** | 155 Front St N | **16 floors, roof ~165 ft**, 143–144 units, 10 units/floor from 2nd, 3 penthouses on 16th | **1979**; condos registered 1994; renovations noted ~2020s | Beige highrise (multiple picture summaries); **angled balconies**; concrete exterior per condo site, but listings say exterior finish **brick** — conflict, likely beige brick/concrete mix, flag for QA. Underground parking, exterior sign/branding at entry. Palette suggestion: beige `#c9b48f`, darker balcony rails. | A/B, facade material conflict |
| **Water's Edge** | 392 Front St N (Front/London Rd) | **15 floors, 175 ft / 53.3 m**, 133 units (one listing: 12 floors/143 units — conflict) | **2010**, Tricar | Modern luxury rental slab, balconies, large windows [inferred from Tricar generation]; colour not in text — C. Neighbour immediately north of Harbour Front; pair them visually but do not clone. | B |
| **The Bayfront** | 275 Front St N | **15 storeys**, 123 units | Leasing fall **2022**; SkyscraperPage says built **2023**; former Gazette newspaper site (1953–95) | Tricar premier rental; **balconies with tempered-glass + aluminium railings** (operator), rooftop lounge/terrace, stone/wood lobby (interior). Exterior colour not in text — C. Era: absent <~2021, present 2022/23+. | A/B |
| **First Sarnia Place (ex-Polysar HQ)** | 201 Front St N | **14 floors** (condo site says 12 residential floors + 14th restaurant level — see conflict), 38 condos | Opened **1978** as Polysar world HQ, first downtown highrise; 2006–08 conversion of 7 floors to condos (floors 6–12), offices below; 14th-floor restaurant/patio designed | **Enclosed balconies encased in a concrete exterior grid** (condo site) — strong regular concrete frame texture; floor-to-ceiling windows, covered balconies, wrap-around top patio. Materials in listings: concrete / concrete-stucco. Palette: pale concrete grid `#cfc8b8`, dark glass. Signage era: Polysar → First Sarnia Place / Seaway Centre management. | A/B |
| **Harbour Front Condominiums** | 350 Front St N | **14 floors**, 64 units; 6/floor 3rd–11th, 4/floor 12th–13th, 2 on 14th (stepped top) | Built **2005**, registered 2006, Tricar (one aggregator says Format Group — conflict) | Exterior finish **concrete/stucco** (listings); balconies, stepped upper floors. Colour not in text — C. | B |
| **Centennial Park Place** | 131 Maxwell St; 42.980819,-82.404577 | **13 storeys**, 112 units, penthouse level | **1973** | Waterfront rental slab, balconies with river views; updated suites. Cladding not in text — C, use 1970s slab recipe pending QA. | B |
| **10 Derby Lane** | 10 Derby Ln (Derby/Front) | **12 floors** (unit 1107 exists) | **1972** (one listing says 1954 — outlier/conflict) | Exterior finish **brick**, concrete foundation; balconies ~16–19.6 ft × ~4–5 ft (listing dimensions), large windows. Brick colour not stated — C. | B |
| **11 Derby Lane / Derby Lane Apartments** | 11 Derby Ln | **11 floors** | year not found | Rental slab opposite 10 Derby; facade details not in text — C. Do not assume twin of 10 Derby. | C |
| **Marina Park Place I / II / III** | 1275 / 1285 / 1295 Sandy Ln (Ernest St, Canatara/north end); I approx 43.002049,-82.409788 | **12 storeys each**, roof ~132 ft (II/III), 157–164 suites | III finished **2003**; I/II years not stated (sister buildings, Drewlo) | Three separate side-by-side slabs; balconies [inferred, Drewlo generation]; above/below-ground parking. Colours not in text — C. Era: absent <~2000s. | B |
| **Northgate Towers** | 340 Willowdale Cres | **12 storeys**, 139 suites | year not found, Drewlo | Rental slab near Exmouth; balconies [inferred]. Colour C. | B/C |
| **Northgate Manor** | 345 Willowdale Cres | **11 floors** | year not found, Drewlo | Sister to Northgate Towers across street; details C. | C |
| **Royal Oak Towers** | 501 Errol Rd W (Lite St, opp. Sarnia Golf & Curling) | **11 storeys**, 117 suites | year not found, Drewlo | Rental slab; details C. Cluster with Fairway/Northgate for texture family, vary tint. | B/C |
| **Fairway Towers** (SkyscraperPage: "Fairview Towers" 11 — likely same building, name/floor conflict) | 495 Errol Rd W (Christina N/Errol W) | **10 storeys**, 107 units (operator/listings) vs 11 in database | **1967** — earliest dated slab in inventory | Private balconies, large windows; renovated lobby/suites (Realstar). Cladding colour not in text — C. Era: present from 1967, so it anchors late-60s Sarnia skyline alone with Centennial (1973) before the 1978–79 downtown trio. | B, name/floor conflict |
| **Bayview Towers** | 161 Nelson St | **10 storeys**, 139 units, penthouse suites | **1977** | Spacious private balconies, waterfront/Centennial Park views; Realstar. Colour C. | B |
| **Nottingham Towers** | 56/64 Finch Dr (Wellington/Finch) | **9 storeys** in listings (10 in SkyscraperPage), 184 units, two addresses = likely two slabs/entrances | **1978** | Private balconies. Colour C. South/east Sarnia, not waterfront — texture should read inland rental, not condo glass. | B, floor conflict |
| **The Sandpiper** | 175 Wellington St | **10 storeys**, 120 units | year not found | Details C. | C |
| **Pontiac Court (Highrise)** | 1270 Pontiac Crt | **10 floors** (plus separate lowrise component) | year not found | Highrise + lowrise pair — model both masses or the highrise reads wrong. Details C. | C |
| **Bluewater Health, Sarnia (Norman / London / Russell Buildings)** | 89 Norman St | Norman Building **7 storeys** (levels 6–7 mechanical penthouse in one account; 5 clinical floors), 325,000 sq ft addition | Original 1944 building (Russell), 1990s building, Norman addition built Oct 2007–Apr 2010, opened July **2010**; old Sarnia General (Mitton St, 1896) decommissioned after consolidation | Modern hospital massing, atrium link between new and existing, Maria St main entrance, Norman St ED entrance; wayfinding colours green/blue/orange are interior/signage, not facade paint — do not paint the building green. Exterior colours not in text — C. Era: pre-2010 = smaller 1944+1990s campus; 2010+ = 7-storey Norman slab. | A (mass/year), C (colour) |
| **Lambton College** | 1457 London Rd; residence 1485 London Rd, 42.980645,-82.344914 | Campus low-rise; residence low-rise; **new residence 5 storeys, 311 beds, opening Sept 2027** (under construction from 2025) | College since 1967; residence/event centre est. 2003 | No existing highrise. Era trap: do **not** show the 5-storey 2027 residence in ≤2026 states; construction state 2025–27 if modelled. | A/B |
| **Holiday Inn Express Sarnia–Point Edward** | 1460 Venetian Blvd, Point Edward | **6 floors**, 115 rooms | **2019** | Interstate hotel slab, brand signage (green/white Holiday Inn Express identity is brand knowledge — label inferred). | A/B |
| **Hampton Inn Sarnia; Best Western Plus Guildwood Inn** | Venetian Blvd area (Guildwood 1400 Venetian Blvd) | Hampton **6 floors**/95 rooms; Guildwood floor count not confirmed in sources read | years not confirmed | Hotel slabs near Hwy 402/bridge. Details C. | B/C |
| **Sarnia City Hall** (below threshold, civic landmark) | 255 Christina St N | **3 storeys** + 1-storey volume, on plinth/plaza | **1965**, post-1954-tornado urban renewal | High-quality materials/craftsmanship (DOCOMOMO), object-in-landscape civic modernism. Include for downtown texture contrast with 1970s slabs. | A/B |

### East-bank texture recipes (procedural)

- `sarnia_slab_1970s`: beige/brick repetitive grid, projecting balconies with solid
  or rail fronts, small punched windows, flat roof + penthouse/mechanical box.
  Variants: Seaway (angled balconies, beige), 10 Derby (brick), Fairway/Bayview/
  Centennial/Northgate/Royal Oak/Marina (tint + balcony rhythm variations only
  until QA — do not claim distinct observed colours).
- `sarnia_concrete_grid_1978`: First Sarnia Place only — deep concrete frame,
  enclosed balconies inside grid, dark floor-to-ceiling glass.
- `sarnia_kenwick_curve`: geometry first (elliptical plan, continuous balcony
  bands following curve), texture second.
- `sarnia_tricar_2005_2023`: stucco/concrete panels, larger glass, glass-railed
  balconies (explicit for Bayfront), stepped/penthouse tops (Harbour Front),
  amenity terrace levels. Harbour Front/Water's Edge/Bayfront are one family,
  three tints/heights.
- `sarnia_hospital_2010`: large floor plates, atrium glass link, mechanical top
  floors, entrance canopies; no balconies.

---

## Grain elevators and other tall masses

| Structure | Address | Era | Notes | Conf. |
|---|---|---|---|---|
| **Cargill Sarnia Grain Terminal** | 101 Exmouth St, Sarnia harbour slip | Opened **1927** (one account: founded 1926); Cargill acquired 1987/88 (sources differ by a year); still operating | Massive **concrete silo** complex: 185 storage silos (Kiwanis talk summary), workhouse/towers, conveyor bridges/galleries, loading spouts, 5 fertilizer domes + large green barn/warehouse (later additions — era-layer them, do not show domes in 1927), ~250 m dock. Weathered grey concrete, rust streaking, green-painted piping (picture summary), sparse small windows in workhouse only. Signage: Cargill (modern); earlier Maple Leaf Mills association in comments — verify before era signage. Height in ft/m **not found** in sources read; derive from footprint/LiDAR height in bake, do not invent. This is the east bank's industrial tall landmark and was visible across the river. | A/B |
| Port Huron grain elevator | — | — | **No Port Huron-side grain terminal found**; references to "Cargill grain elevator" in river views are the Sarnia terminal seen from Port Huron. Do not mirror it on the west bank. | B (negative) |
| **Marysville Power Plant (demolished)** | 301 Gratiot Blvd, Marysville | Operated 1922–2001; decommissioned 2001/12; boiler house imploded **7 Nov 2015** | Four stacks **300 ft** each (EIA profile), turbine/boiler halls on riverfront. Era states: present ≤2015 (industrial brick/steel + stacks), absent after. Only if demolished-layer work wants it; cross-ref `research-demolished.md`. | A/B |
| Fort Gratiot Lighthouse | Omar St, Port Huron | 1829, raised 1860s to **84–86 ft** (sources differ) | White tower — structures lane, not building facade; listed to prevent it being counted as a "highrise". | A |
| Blue Water Bridge towers/spans | St. Clair River | 1938 span 210 ft high; 1997 span 233 ft | Bridges lane (`research-bluewater-bridge.md`), not here. McMorran Tower being "2nd highest structure in PH after the bridge" is a local saying, not a surveyed ranking. | A |

Chemical Valley (south Sarnia, partly inside lat ≥42.89): refinery/chemical
stacks, columns and tank farms are tall industrial structures, **not inventoried
here** — they belong with the industrial lane and most of the complex sits at/below
the bbox south edge. Flagged so the absence is a decision, not an oversight.

---

## Conflicts and open QA (do not silently resolve)

1. **McMorran Tower year**: complex opened 1960 vs SAH "1965 arena tower" vs a
   guide listing "McMorran Arena (1957) / Tower (1965)". Era-hide date for the
   tower specifically is uncertain 1960 vs 1965. **Affects 1960–64 era states.**
2. **First Sarnia Place floors**: 14 (operator/SkyscraperPage) vs condo site
   "Floors 12, condos 6–12, 14th-floor restaurant". Likely 12 residential +
   mechanical/restaurant levels; model 14 levels of mass, label residential 6–12.
3. **Seaway Centre facade**: concrete exterior (condo site) vs brick exterior
   finish (listings) vs beige (picture summaries). Needs the maintainer visual QA.
4. **Water's Edge**: 15 floors/133 units (SkyscraperPage/SKYDB) vs 12 floors/
   143 units (Rentals.ca). Prefer 15/175 ft (two databases agree on height).
5. **Harbour Front builder**: Tricar (condo site) vs Format Group (aggregators);
   built 2005 vs registered/built 2006 in listings. Use 2005–06.
6. **The Bayfront year**: leasing 2022 (Tricar newsletter) vs built 2023
   (SkyscraperPage). Era-present from 2022 is safer.
7. **Fairway vs Fairview Towers**: 10 storeys/1967 (operator+listings) vs
   "Fairview Towers 11" (SkyscraperPage). Treat as one building, 10 storeys,
   flag name.
8. **Nottingham Towers**: 9 storeys (listings) vs 10 (SkyscraperPage).
9. **10 Derby Lane year**: 1972 (most listings) vs 1954 (one listing).
10. **SC4 "6-storey highrise"**: UrbanOhio caption does not name which SC4
    building; Main Building is 4 storeys per SC4 catalog. Identify before modelling.
11. **Cargill dates**: opened 1927 / founded 1926; Cargill acquired 1987 vs 1988.
12. **Colours**: most Sarnia slabs and both hospitals have **no written colour
    source** in this pass. All tints above are placeholders. the maintainer photo-QA
    (his own pictures / judgement) is the gate before any colour is claimed real,
    per the no-download/no-trace rule for this research.
13. **Heights in feet** exist only for Kenwick (~200), Seaway (~165),
    Water's Edge (175), Marina Park II/III (~132), McMorran (150). All other
    heights should come from the bake's footprint/LiDAR heights, with storey
    counts here as a sanity check (residential ~3 m/floor, hospital ~4–4.5 m/floor).

## Suggested implementation order (texture lane)

1. Silhouette-critical: Kenwick curve, McMorran octagon + clock, First Sarnia
   concrete grid, Seaway angled balconies, Cargill silos.
2. Family textures: Sarnia 1970s slab variants, Tricar waterfront family,
   Port Huron civic masonry (courthouse/Federal/Maccabees/McMorran).
3. Era variants: courthouse pre/post-1982, McLaren pre/post-2018, Bluewater
   Health pre/post-2010, Front St Sarnia pre-1978 (no downtown highrises),
   Bayfront/Bluewater View absent before 2020s, Marysville plant ≤2015.
4. Signage as separate decals with era ranges (Polysar→First Sarnia Place,
   Thomas Edison Inn→DoubleTree, McMorran→+SC4 Fieldhouse, Cargill modern only).

## Sources (selected, verbatim URLs)

- SkyscraperPage Sarnia list: https://skyscraperpage.com/c325/canada/sarnia
- Kenwick Place: https://skyscraperpage.com/b24432/sarnia/kenwick-place ;
  https://www.sarnia.ca/app/uploads/2020/01/E.-Franklin-Heritage-Walking-Tour-Working-Script-Edited-Jan-2020.pdf
- Seaway Centre: https://www.sarniacondos.com/sarnia/bay/155-front-street-north/ ;
  https://skyscraperpage.com/cities/?buildingID=24433
- First Sarnia Place: https://www.sarnialambton.on.ca/news-events/slepnews-downtown-sarnia-tower-set-for-further-transformation ;
  https://www.sarniacondos.com/sarnia/bay/201-front-street-north/
- Harbour Front: https://www.sarniacondos.com/sarnia/bay/350-front-street-north/
- Water's Edge: https://skyscraperpage.com/b86683/sarnia/waters-edge
- The Bayfront: https://www.tricar.com/locations/275-front-st/
- Centennial Park Place: https://www.forrent.com/on/sarnia/centennial-park-place-apartments/v5qvx8d
- Marina Park Place: https://www.drewloholdings.com/apartments-for-rent/marina-park-place ;
  https://skyscraperpage.com/b45263/sarnia/marina-park-place-3
- Fairway Towers: https://www.realstar.ca/apartments/on/sarnia/fairway-towers?rcstdid=MzA%3D-PnQFQsUfwuo%3D
- Bayview Towers: https://www.apartments.com/bayview-towers-sarnia-on/xn76g0q/
- Nottingham Towers: https://www.apartments.com/nottingham-towers-sarnia-on/f2xnvdv/
- Bluewater Health: https://www.newswire.ca/news-releases/bluewater-health-celebrates-opening-of-new-hospital-addition-544346412.html ;
  https://www.infrastructureontario.ca/en/news-and-media/news/bluewater-health/bluewater-health-reaches-new-heights/
- Lambton College residence: https://www.lambtoncollege.ca/news/article/2025/06/17/lambton-college-announces-innovative-partnership-to-build-new-student-residence
- Holiday Inn Express Point Edward: https://www.ihg.com/holidayinnexpress/hotels/gb/en/point-edward/yzrpe/hoteldetail/amenities
- Cargill Sarnia: https://www.sarnialambton.on.ca/members/cargill-aghorizons ;
  https://shipowners.ca/port-of-sarnia-and-st-clair-river-shipping
- McMorran Place: http://en.wikipedia.org/wiki/McMorran_Place ;
  https://sah-archipedia.org/buildings/MI-01-SC3 ;
  https://bluewaterlivingandtravel.com/2015/07/15/topping-the-tower/
- Courthouse: https://courthouses.co/us-states/m/michigan/st-clair-county/ ;
  https://stclaircountycourt.org
- Federal Building: https://en.wikipedia.org/wiki/Federal_Building_(Port_Huron,_Michigan)
- Harrington Hotel: https://en.wikipedia.org/wiki/Harrington_Hotel
- Ladies of the Maccabees: https://en.wikipedia.org/wiki/Ladies_of_the_Maccabees_Building ;
  https://sah-archipedia.org/buildings/MI-01-SC4
- SC4: https://catalog.sc4.edu/content.php?catoid=8&navoid=582 ;
  https://sc4.edu/news/st-clair-county-community-college-celebrates-95-years-of-education-and-service/
- McLaren Port Huron: https://healthcaredesignmagazine.com/projects/photo-tour-mclaren-port-huron-north-tower-renovation/47469/ ;
  https://www.michiganbuildingtrades.org/newspaper/port-huron-mclaren-hospital-expansion-keeps-local-trades-busy
- Bluewater View Condos: https://www.gatorsports.com/story/news/2019/05/23/construction-bluewater-view-condo-tower/1210214001/
- Grandview Towers: https://www.yellowpages.com/port-huron-mi/mip/grandview-towers-5710526
- DoubleTree Port Huron: https://www.hotelexecutive.com/newswire/46068/149-room-doubletree-by-hilton-port-huron-opens-in-michigan
- Marysville Power Plant: https://en.wikipedia.org/wiki/Marysville_Power_Plant
