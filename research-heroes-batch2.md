# Hero landmark models, batch 2 exteriors — facade research notes

the maintainer ranked order 2026-12-24, category 1/10. Builders in
`site/heroes-batch2.js` (15 builders, `window.PHTMHeroes2`, merged into
`window.PHTMHeroes` if batch 1 loaded first), placement in
`site/data/heroes2-placement.json`, selftest
`heroes-batch2-selftest.mjs` (PASS, see tri table). No index.html edit,
no deploy — coordinator integrates.

Reference law honoured: open sources first (heritage registers, GSA,
SAH, city/SC4 institutional, Olde Town survey, Docomomo, Cinema
Treasures, Wikipedia CC BY-SA), written notes only, original procedural
geometry, plain-text canvas signs, no logos, no imagery shipped/traced.
Google/Street View: **none viewed this pass** — gaps below stay flagged
for look-only reference fill per `reference-index.md`.

Labels: **[D]** documented · **[B]** bracketed · **[E]** estimated.
Footprints/heights marked OSM are from `site/data/buildings.json` /
`structures.json` / `index.json` (the data the diorama already ships).

## 1. Imperial Theatre — 168 Christina St N, Sarnia
- Opened New Year's Eve 1936 as Capitol (Famous Players), Art Deco,
  ~600 seats, no seat >60 ft from stage [D]; closed 1988, derelict,
  restored 1995–97, reopened 31 Dec 1996 as Imperial [D]. Christina St
  facade + foyer etc. designated heritage features, 2000 by-law [D].
  Architect credit conflict Kaplan & Sprachman vs Mandel Sprachman [D].
- Model: OSM footprint id 53000, ~53 deep × ~30 wide, front east;
  stepped deco facade/pylon/sunburst/marquee/blade sign [E massing].
  Era: absent <1936, CAPITOL <1996, boarded/dark 1988–96, IMPERIAL ≥1996.
- Sources: heritagetrust.on.ca file 9369 (Ontario Heritage Register);
  sarnia.ca heritage walking tour PDF; imperialtheatre.net via tour;
  research-building-interiors.md Imperial section.

## 2. Sarnia City Hall — 255 Christina St N
- Opened 7 May 1965 [D]; three-storey volume intersecting one-storey
  volume, plinth + urban plaza, silver-grey Queenston limestone +
  Canadian granite, Front St limestone portal in transparent lobby
  wall, armorial crest on limestone panel, terrazzo/mahogany interior
  [D, Docomomo + Sarnia Historical Society]. Built to take two more
  storeys (never added) [D].
- Model: OSM id 52953, 42.6×52.1, h7.1 in data (plinth level);
  modelled ~14.7 m for 3 storeys [E]. Era: absent <1965.
- Sources: docomomo-ontario.ca/gallery/sarnia-city-hall/;
  sarniahistoricalsociety.com City Hall Opens May 7 1965.

## 3. Lawrence House — 127 Christina St S, Sarnia
- Queen Anne, 1892 (1893 variant), William F. Lawrence, $30,000, NW
  corner Wellington/Christina [D]; conical tower, circular bay SE
  corner second level, tall decorated chimney south, stained glass
  [D]; family to 1940, vacant furnished 1940–77, donated 1977,
  restored 1986 (Suncor) library art/AV centre, Centre for the Arts
  opened 17 June 2001 [D].
- Model: OSM id 52841, 19.6×14.8; porch/front gable [E]. Era: absent
  <1892, dim vacant 1940–86, sign 1986+/2001+.
- Sources: sarnia.ca cultural heritage page; lawrencehouse.ca via
  research-building-interiors.md; bdac.info Garnsey entry.

## 4. Stones 'N Bones / Park Theatre — 223 Christina St N, Sarnia
- Building was Crystal Theatre by 1917 (468 seats early 1930s),
  remodelled/enlarged, reopened Park Theatre by 1942 (619 seats),
  closed by 1963 [D, Cinema Treasures]. Stones 'N Bones founded 1994
  Bayside Mall, at 223 Christina by 2008, 10,000 sq ft, 2 floors [D];
  collection donated to Lambton County, Christina St museum closed
  Sept 2026, Sarnia Library relocation planned [D 2026].
- Model: OSM id 52956, 55.6 long × 14.1 wide — narrow Christina front,
  auditorium west. Era: absent <1917 [B], CRYSTAL <1942, PARK
  1942–63, blank 1963–2007, museum sign ≥2008.
- Sources: cinematreasures.org/theaters/47286; lambtoncounty.ca
  Stones 'N Bones partnership release; research-building-interiors.md.

## 5. Federal Building — 526 Water St, Port Huron
- 1873–77, Alfred B. Mullett, oldest Michigan federal building still
  occupied [D, GSA]; 3 storeys Renaissance Revival, limestone ground +
  sandstone upper, 9 bays N/S, 5 bays E/W, centred 3-bay pedimented
  pavilions, pilasters, bracketed cornice, octagonal cupola, copper
  mansard with oval windows [D]; rear addition 1932–33 [D].
- Model: OSM id 4211, 36.2×43.1, h13.4; addition massing [E].
  Era: absent <1877, addition ≥1933.
- Sources: gsa.gov/node/162033 [PD]; sah-archipedia.org MI-01-SC1.

## 6. Birchwood Mall — 4350 24th Ave, Fort Gratiot
- Enclosed, 1 floor, ~729k sq ft, food court + antique carousel, neon
  archways at opening mostly removed [D]; opened Oct 1990 / Apr 1991
  (sources differ — kept flagged) with Target/Sears/JCPenney/Prange's
  [D]. Anchor eras: Prange's→Younkers 1992→Carson's 2013→closed
  2018→Dunham's 2020; Hudson's 1997→Marshall Field's 2001→Macy's
  2006→closed 2018→CubeSmart 2021; Sears closed Mar 2016 [D].
  Pylon retired Sept 2025 [D, reference index].
- Model: OSM main id 4460 bbox 182×390 + anchor ids 7549/6650/11962/
  6649/6233; simplified spine + 5 anchor masses, anchor positions
  [E — verify on aerial]. Era: absent <1990, tenant signs per above,
  pylon absent ≥2026.
- Sources: en.wikipedia.org/wiki/Birchwood_Mall [CC BY-SA, Commons
  2018 entrance/concourse]; research-building-interiors.md.

## 7. SC4 campus — 323 Erie St (+ Fieldhouse 400 Erie)
- Port Huron Junior College 1923, Ladies of the Maccabees 1928–57
  (separate building, not modelled here), North Building acquired
  1963, Mackenzie + Theisen 1960s, College Center + Fine Arts 1970s,
  library into expanded College Center 2006, Fieldhouse/Experience
  Center 2010s [D, SC4]. Main Building 4 storeys [D]. Fieldhouse
  opened 3 Oct 2016, 25,000 sq ft, in former McMorran pavilion beside
  the 150 ft tower [D] — tower stays batch-1 McMorran, Fieldhouse
  builder is a frontage overlay, integrator must not double-place.
- Model: Main OSM id 11698 81×50 h14 centre (1794,2426); other blocks
  from neighbouring school footprints, assignment [E]; decade era
  gates [B] where SC4 gives only decades. Fieldhouse facade [E],
  reference grade C.
- Sources: catalog.sc4.edu college overview; sc4.edu address list +
  centennial history; sanilaccountynews.com Fieldhouse opening 2016.

## 8. Water towers (4 builders)
- Reference grade C both sides [reference-index.md]. Port Huron white
  PORT HURON; Township pedestal EST. 1827 white/blue (2026 repaint
  documented in social posts, REF only); Fort Gratiot spheroid green
  lettering; LAWSS Sarnia tower on Indian Road between Plank and
  Churchill [D, city inspection reports], booster/WLPS 12 Indian Rd S
  [D]. Positions/heights from structures.json water_tower ids
  475 (478,4181), 474 (837,-1910), 445 (2235,-457), all h35 [OSM].
  Sarnia tower has no structures record: placement (6050,6400) is
  **[E] low confidence — verify on aerial/Google before final**.
- Build years undocumented in sources checked: era gates 1965/1975/
  1985/1975 are **[E] placeholders flagged in meta**, not facts.
- Sources: sarnia.civicweb.net water distribution inspection reports;
  reference-index.md water-tower row; structures.json.

## 9. Grace Episcopal — 1213 6th St, Port Huron
- Stone Gothic Revival 1889–91, Phillip Floeter [D]; T-plan, Lake Erie
  limestone foundation, Pointe aux Barques bluestone + buff Amherst
  accents, front gable, grey slate, square tower NE corner 14×64 ft,
  gabled transepts, round bays conical roofs SE+NW [D, Olde Town
  survey]; Goulden Chapel 1909–11, Holy Innocents 1977 [D].
- Model: OSM id 2483 bbox 45.5×49.4; chapel massing [E].
  Era: absent <1891 (frame predecessors not modelled), chapel ≥1911,
  Holy Innocents ≥1977.
- Sources: oldetownporthuron.com Grace Episcopal survey;
  michiganstainedglass.org building 208-792-619.

## 10. St. Joseph Catholic — 1331 7th St, Port Huron
- Romanesque Revival, Donaldson & Meier, cornerstone 1922, dedicated
  Mar 1923 [D]; Latin-cross, red tile cross-gabled roof, dark red
  brick + limestone, twin square towers open belfries/balconets/
  octagonal tiled roofs, recessed arcaded entrance six polygonal
  columns, checkerboard front + Pewabic tiles, rose window, tower
  peak 59 ft [D, Olde Town survey].
- Model: OSM id 13955 39×27.4 h11. Era: absent <1923.
- Sources: oldetownporthuron.com St Joseph survey (Buildings of
  Michigan); 1924 American Architect plates noted in reference index.

## 11. Central United — 220 George St, Sarnia
- Central Methodist 1882, dedicated 11 Nov 1883, Queen Anne (rare for
  Canadian churches), George Waddell [D, city heritage reports];
  Turner Hall east 1922, gym/offices/chapel 1950s [D]; closed
  15 Nov 2020, adaptive reuse + designation debate 2025–26 [D].
- Model: OSM id 52299 bbox 54×61; tower/roof form [E] (grade C).
  Era: absent <1883, Turner ≥1922, gym ≥1955, sign blank ≥2021.
- Sources: sarnia.civicweb.net 220 George St reports 2021/2025;
  sarnia.ca cultural heritage page.

## Triangle counts (node stub, 2026; budget ≤16,000, batch-1 max ~11k)
imperialTheatre 5778 · sarniaCityHall 3860 · lawrenceHouse 2684 ·
stonesNBones 3378 (theatre eras 5000) · federalBuilding 8028 ·
birchwoodMall 2486 · sc4Campus 6490 · sc4Fieldhouse 1664 ·
portHuronWaterTower 2016 · township 760 · fortGratiot 776 ·
sarniaWaterTower 2016 · graceEpiscopal 4850 · stJoseph 5922 ·
centralUnited 4282. Selftest: builders × 9 eras + era-gate spot
checks + placement coverage, **fail 0**.

## Honest gaps / integrator checks
1. Sarnia water tower exact position, form, lettering, build year —
   Google/aerial reference fill (priority 1 in reference index).
2. All water-tower build years [E gates]; Township/Fort Gratiot
   lettering from REF social posts only.
3. Birchwood anchor-to-footprint assignment + entrance positions;
   SC4 non-Main block assignment; Fieldhouse facade (grade C) and
   overlap choice vs batch-1 McMorran pavilion.
4. Imperial/Stones/Central United facade detail is written-note
   massing, not measured elevation; Lawrence porch/gable [E].
5. Mesh counts high on federalBuilding (514) / sc4Campus (547) —
   shared materials; merge per material if draw calls matter.
6. CC0 .blend mirror: `heroes-batch2-blend-mirror.py` (argutus-assets
   style, simplified massing table) — **not run, no Blender on this
   VM**; run on Steam Machine per argutus-assets AGENTS.md, the maintainer QA
   gates any publish.
