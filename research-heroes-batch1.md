# Hero landmark models, batch 1 — facade research notes

the maintainer order 2026-12-23 23:45 EST: museum-grade models for the Time Machine.
Reference law honoured: written notes only, original procedural geometry in
`site/heroes-models.js`, no photo/Street View imagery shipped or traced;
real names as plain-text canvas signs, no logos. CC0/MIT asset intent.

Labels: **[D]** documented in a cited source · **[B]** bracketed between
dated sources · **[E]** estimated (proportions/footprint inference) — every
model dimension not labelled [D] in the code comments is [E].
Footprints/heights marked OSM are measured from this repo's corridor data
(`site/data/buildings.json`, `site/data/index.json` named places), which is
the same source the diorama already ships.

---

## 1. Fort Gratiot Light Station — 2802 Omar St
- Era: station 1825 [D]; first tower 32 ft, collapsed 1828 [D]; present
  brick tower 1829, 65 ft, 25 ft dia [D]; raised 1861/62 to 82 ft focal
  plane (tower ~85 ft, 84'10" to ventilator ball, base dia 24 ft, parapet
  dia 14 ft, 1912 USLHS report) [D]; inner brick lining, walls 12 ft thick
  at base [D]. White tower, red lantern roof [D]. 10-sided lantern, glazed
  5'9.5", 3rd-order lens, attached lamphouse/storeroom entry [D].
- Keeper's duplex 1874 (occupied fall 1875), brick, two-storey centre,
  each unit living room/kitchen/parlour [D]; original 1829 dwelling west of
  tower, burned/removed 1874 [D/B].
- Fog-signal building 1900 (finished July 1901), brick 22×40 ft, tin
  fireproof roof, 25 ft chimney [D]; replaced two shore fog houses [D].
- Circular iron oil house 1890, 7 ft dia, 360 gal, ~70 ft SW of tower [D].
- Single keeper's dwelling 1932/33 [D]; Coast Guard station 1932 south of
  complex [D]; equipment building 1939 [D]; automated 1933 [D]; county
  ownership 2010, tours 2012 [D].
- Model: tower at origin; duplex west, fog building south, keeper east,
  equipment SE — offsets [E], nudge to aerial at integration. Era gates:
  <1825 absent, 1825–28 short tower, 1829–61 mid tower, duplex ≥1874,
  oil house ≥1890, fog ≥1900, keeper ≥1932, equipment ≥1939.
- Sources: bwhlarchives.com/the-port-huron-museums-the-fort-gratiot-light-station/;
  bwhlarchives.com/fort-gratiot-lighthouse-celebrates-190-years-of-service/;
  lighthousefriends.com/light.asp?ID=167; old-site.uslhs.org light station
  report id=422 (1912); ibiblio.org/lighthouse/misel.htm;
  research-parks-history.md (Lighthouse Park row).

## 2. McMorran Place — 701 McMorran Blvd
- Era: groundbreaking Aug 1958, opened 21 Jan 1960, Alden B. Dow [D];
  junior arena/pavilion 1964, octagonal tower 1965 (SAH) [D]; plaza
  reconfigured, splash pad 2022 [D, research-parks-history.md].
- Facade: large rectilinear complex, light orangish-red brick, limestone
  accents [D]; Huron Ave (east) limestone memorial wall with giant
  sunburst clock, 22 ft dia, gold anodized aluminium, Marshall Fredericks,
  Night and Day fountain figures before a pool [D]. Arena floor 85×185 ft,
  pavilion 25,000 sq ft, theatre 1,157 seats [D]. Tower slender octagonal,
  150 ft, observation deck, 188 steps [D].
- Model: OSM footprint 69.9×66.5 m, h9.8 (arena roof) [OSM]; clock wall +
  fountain on east front, abstract original fountain figures (not a copy
  of Fredericks' sculpture) [E]; theatre block + fly tower south [E
  massing]; tower at front-north corner [E offset]. Era: absent <1960,
  pavilion ≥1964, tower ≥1965.
- Sources: sah-archipedia.org/buildings/MI-01-SC3; en.wikipedia.org/wiki/
  McMorran_Place; research-demolished.md (predecessor courthouse fire 1949).

## 3. St. Clair County Courthouse — 201 McMorran Blvd
- Era: built 1953–54 (fourth courthouse; 1872 predecessor burned 1949
  [D, research-demolished.md]); renovated 1980–82 adding third storey and
  east/west wings [D]; renovated 2002 [D].
- Facade: Moderne, faces south, three storeys today, buff brick +
  limestone + concrete; front faced in limestone, rear brick; projecting
  main-entrance section with long vertical windows either side and above
  the doorway; flat roofline; murals/mosaic inside (not modelled) [D].
  Bell from the 1872 courthouse on the front lawn [D]. Facade lettering
  "COUNTY BUILDING" + "201" [D, photo caption in search results — text
  only used].
- Model: OSM footprint 76.9×47.1 m, h13.1 [OSM]; modelled 74 m wide with
  wings, 13.2 m; pre-1982 variant two-storey core without wings [B].
  Bell monument form [E].
- Sources: courthouses.co/us-states/m/michigan/st-clair-county/;
  stclaircountycourt.org (county court history page).

## 4. Sperry's building — 301 Huron Ave
- Era: J.B. Sperry store from 1893 at 242 Huron [D]; present block-long
  three-storey building excavated Aug 1922 on north side of Grand River
  between Huron and Superior, opened 1923 [D]; third floor added in plan
  for furniture dept [D]; main floor renovated 1956 [D]; exterior from
  Huron matches the 1955 remodel incl. neon Sperry's marquee and Art Deco
  soffit [D]; store closed 29 Sep 2000 [D]; House of Denmark 2004–06 [D];
  Sperry's Moviehouse opened 15 Dec 2016, entrance west side [D].
- Facade: three-storey brick department store [D]; green tiled awning on
  east face, brick parapet, porcelain panels (2015 damage reports) [D].
- Model: OSM footprint 67.4×30.3 m [OSM] — Huron front 30 m, depth 60 m
  west, long Grand River storefront side; height 13.6 m [E] (OSM h7.6
  rejected: inconsistent with documented 3 department-store floors).
  Era: absent <1923, flat sign + awnings <1955, marquee ≥1955,
  Moviehouse lettering ≥2016.
- Sources: bwhlarchives.com/john-benjamin-sperry/ and part 2
  (bwhlarchives.com/amp/john-benjamin-sperry-2/); newspapers.com Times
  Herald Sperry's closing retrospective, 23 July 2000.

## 5. Harrington Inn (Harrington Hotel) — 1026 Military St
- Era: built 1896, NE corner Military & Wall [D]; NRHP 1982 [D];
  assisted-living conversion 1986 [D]; closed 2017, extant/shuttered [D,
  research-demolished.md non-demolished warning].
- Facade [D, NRHP nomination]: five-storey red brick, Richardsonian
  Romanesque + Classical Revival; tri-part facade, deeply set round-arched
  windows; single-storey base with large arches on Military, smaller
  arches in groups of three on Wall; double-hung 2nd–3rd; 4th-floor large
  arched openings with door flanked by windows (balcony level); 5th paired
  small round arches per bay; brick panel frieze + elaborate metal cornice
  (once balustraded); Wall St facade three 3-storey bay windows 2nd–4th;
  rounded towerlike SW corner [D, SAH]; U-plan around light well, 128
  rooms [D, SAH]; main entrance west to Military under two-tier frame
  porch, Ionic columns, frieze + balustrade [D]; 1930 single-storey coffee
  shop in front of Military facade [D]; original 2.5-storey rear kitchen
  wing [D].
- Model: OSM footprint 41.1×32.6 m, h22.6 [OSM]; modelled h20.5 + corner
  cone [E]. Era: absent <1896, coffee shop ≥1930.
- Sources: catalog.archives.gov NRHP nomination 82004468;
  sah-archipedia.org/buildings/MI-01-SC5; en.wikipedia.org/wiki/
  Harrington_Hotel.

## 6. Carnegie Center / Port Huron Museum — 1115 Sixth St
- Era: Carnegie grant 1902 ($40–45k, sources differ) [D]; built 1903–04,
  Patton & Miller, opened as Port Huron Public Library 26 May 1904 [D];
  library moved to 210 McMorran 1967 [D]; saved from demolition, opened as
  Port Huron Museum of Arts and History 3 May 1968 [D]; Michigan Heritage
  Site 2006 [D].
- Facade: two-storey Beaux-Arts classical, Indiana limestone; projecting
  pedimented entrance pavilion approached by monumental staircase [D, SAH];
  reading rooms north/south of circular delivery room [D, interior not
  modelled].
- Model: OSM footprint 27.5×32.6 m, h10.1 [OSM]; modelled 32×23 m + west
  pavilion/stair, low hip roof + skylight drum [E — roof form not in
  sources checked; verify on aerial]. Sign era: PUBLIC LIBRARY <1968,
  PORT HURON MUSEUM ≥1968.
- Sources: sah-archipedia.org/buildings/MI-01-SC9; phmuseum.org/
  carnegie-reimagined/; en.wikipedia.org/wiki/Carnegie_Center_
  (Port_Huron_Museum).

## 7. Edison Depot Museum — 510 Thomas Edison Pkwy (520 State St)
- Era: built 1858 by Grand Trunk Railway as Gratiot station [D]; Edison
  news butcher 1859–63 [D]; larger depot 1907 (demolished 1973 — do not
  confuse, research-demolished.md) [D]; NRHP 1977 [D]; museum opened
  11 Feb 2001 [D]; restored baggage car on short spur [D].
- Facade: single-storey rectangular seven-bay, Italian Villa, wood
  siding, low gabled roof supported by gracefully carved brackets, varied
  windows incl. ocular vent openings [D, NRHP description].
- Model: length 24 m [E from OSM diagonal footprint 26.8×26.5 incl. car];
  pale siding + dark trim [E colours]; platform, brackets, ocular gable
  vents; baggage car + track ≥2001 only. Sign era: GRAND TRUNK RAILWAY
  <2001, THOMAS EDISON DEPOT ≥2001.
- Sources: en.wikipedia.org/wiki/Thomas_Edison_Depot_Museum;
  phmuseum.org/thomas-edison-depot-museum/; research-rail.md.

## 8. Huron Lightship LV-103 — Pine Grove Park (800 Prospect Pl)
- Era: keel 1918, launched 1 May 1920, in service 22 Dec 1920 [D];
  RELIEF duty, red hull white lettering [D]; assigned Corsica Shoals
  (6 mi north of Port Huron) 1935, repainted black — only black US
  lightship; transitional split red/black c.1935–45 [D/B]; last Great
  Lakes lightship, decommissioned 25 Aug 1970 [D]; dry-berthed Pine Grove
  Park Aug 1972, dedicated 1974 [D]; NHL 1989 [D].
- Dimensions [D]: 96.5 ft (29.4 m) × 24 ft (7.3 m), draft 9.5 ft, 310–312
  tons, steel riveted hull, crew 11; lantern mast 42'9" and main mast
  52'8" above waterline (museum brochure) [D].
- Model: lofted hull stations [E lines, D overall dims]; deckhouse,
  funnel, ventilators, two masts + lantern cage, lifeboat, windlass,
  mushroom anchor; paint/name era gates as above; concrete berth cradle
  ≥1972, full hull afloat before (integrator places at Corsica Shoals
  station for 1935–70 if wanted — placement file gives Pine Grove berth).
  Bow direction at berth [E] — verify on aerial.
- Sources: en.wikipedia.org/wiki/United_States_lightship_Huron_(LV-103);
  npgallery.nps.gov NHL study 76001974; lighthousefriends.com/light.asp?
  ID=166; research-parks-history.md (Pine Grove row).

## Honest cuts / not yet museum-proof
- No measured drawings were available in sources checked for McMorran,
  Sperry's, Carnegie roof, courthouse bay spacing, or station outbuilding
  offsets — those are [E] and flagged in code/placement for aerial nudge.
- Interiors, murals (courthouse), Fredericks sculpture detail (McMorran),
  and lens optics (Fort Gratiot) are evoked abstractly, not reproduced.
- Mesh counts are high (shared-material boxes); integrator may merge
  geometries per material if draw calls matter. Triangle counts verified
  by node stub: all ≤11,052 (see report).
