# Parks / leisure OSM audit — Port Huron / Sarnia diorama

Date: 2026-12-23 (OSM base 2026-12-24T04:32:18Z). Audit only; no site/code
changes. Staging: `staging-parks/osm_parks.json` (+ `.overpassql`,
`fetch_parks.py`, `census.py`).

## Verdict

**Pine Grove Park and Lakeside Park are missing because of the pipeline,
not OSM tagging.** Both are ordinary named `leisure=park` ways in OSM
(Pine Grove way/282185689, 9.61 ha, operator City of Port Huron; Lakeside
way/544408391, 6.86 ha, operator City of Port Huron). The current 209
polygons are almost entirely the **Sarnia east strip**: the west
(Port Huron) leisure layer was stripped before the Sarnia merge, and the
merge then *replaced* `osm["parks"]` with east-strip-only data. In total
**35 named `leisure=park` elements (34 west + 1 east node), 351.6 ha of
park polygon, are absent**, plus every west pitch/playground/golf course,
all cemeteries, all beaches, and all node facilities (benches, picnic
tables, fountains, shelters).

Transform verified in `blue-water/map/build_corridor.py:25-45` and
`build_sarnia.py:36-40`: origin lat 43.0, lon -82.45, x east
`(lon+82.45)*81541`, z south `(43.0-lat)*111093`. Sign as briefed.
Side split below uses the pipeline's own `x<=2900` west / `x>2900` east
convention (`port-huron-diorama/build.py:19` WATER_SIDE_X, build_sarnia
buildings split) — see the borderline caveat in §5; it mislabels a few
riverfront parks near the mouth.

## 1. Current parks layer (corridor osm.json → site parks.json)

209 polygons, identical count/kinds in
`blue-water/game/assets/corridor/osm.json` (`parks`) and
`site/data/parks.json`. Site build (`build.py:160-164`) is a pass-through:
ships `[name, kind, flat pts]` and drops `osm_id`/`tags`/`sport` at ship
time (retained at source, per metadata-maximalism law).

Fields retained at source: `pts, name, kind, osm_id, tags` on all 209;
the 57 named also carry `real_name, fictional_name`. Full tag dicts ride
along (sport on 61, access on 46, operator on 9, source on 59).
208 unique osm_ids — Centennial Park relation/20388311 appears twice
(one record per outer ring; inner rings are dropped everywhere).

| kind | n | named | area ha | west x≤2900 | east x>2900 |
|---|---|---|---|---|---|
| park | 69 | 44 | 316.8 | 6 | 63 |
| pitch | 53 | 0 | 21.6 | 1 | 52 |
| swimming_pool | 49 | 0 | 0.4 | 0 | 49 |
| playground | 17 | 1 | 0.6 | 2 | 15 |
| track | 6 | 0 | 15.4 | 0 | 6 |
| sports_centre | 6 | 5 | 2.8 | 1 | 5 |
| golf_course | 4 | 3 | 83.9 | 0 | 4 |
| marina | 2 | 1 | 12.0 | 1 | 1 |
| ice_rink / bowling_alley / nature_reserve | 1 ea | 1 ea | 0.3/0.3/65.4 | 0 | 1 ea |
| **total** | **209** | **57** | **519.3** | **11** | **198** |

Centroid x range 2334…12216: **nothing west of x=2334** (lon ≈ -82.421),
i.e. nothing from Port Huron proper. The 11 "west" records are the
riverfront sliver the east-strip fetch (lon -82.42…-82.30) happened to
overlap. Named west (7): Waterfront Park 16.21 ha, Bridgeview Marina
6.99, Municipal Office Center Waterfront Walkway 3.32, Blue Water River
Walk 1.57, Kiefer Park 1.38, Vantage Point Waterfront Walkway 0.29,
Waterfront Park Playground 0.05. (Waterfront Park is Point Edward side;
the x-split mislabels it — §5.)

Named east (50 records, ha): Canatara Park 79.19, Wawanosh Wetlands
Conservation Area 65.36, Blackwell Trails Park 38.33, Germain Park 26.38,
Sarnia Golf and Curling 22.91, Sunset Golf Course 22.47, Clearwater
Community Centre Park 13.43, Centennial Park 11.98+3.30 (2 rings),
Twin Lakes Park 8.84, Holiday Inn Golf Course 8.03, Tecumseh Park 5.29,
Sarnia Harbour 4.88, Sherwood Park 3.88+2.98, Norm Perry Memorial Park
3.73, Norm Perry Park 3.44, Baxter Park 3.35, Rainbow Park 3.35,
Blackwell Dog Park 3.34, Cathcart Park 3.31, Coronation Park 3.25,
Wiltshire Park 3.17, Lansdowne Park 2.99, Errol Russell Park 2.69,
Bayshore Park 2.43, Brentwood Park 1.79, Afton Park 1.76, Hollands Park
1.52, Vye Park 1.47, Seaway Centre Park 1.34, Camp Saredaca 1.03,
McCrae Park 0.98, Jaycee Park 0.90, Progressive Auto Sales Arena 0.85,
Harry Turnbull Skate Park 0.79, Autumn Breeze Park 0.74, Riopelle Park
0.72, Clearwater Arena & Library 0.60, Veteran's Park 0.57, YMCA 0.52,
Sarnia Arena 0.41, Lions Park 0.40, Avondale Park 0.33, Marcin Bowl
0.31, Point Edward Arena 0.30, Germain Arena 0.28, Paul Blundy Park
0.15, Terry Fox Park 0.04, Hillier Park 0.01. Largest unnamed: golf_course
30.46 ha at (4207,833), park 9.86 ha at (8879,3297), horse-racing track
7.62 ha at (10186,1333), marina 5.01 ha at (3222,2162).

Duplicates in current data: Norm Perry Park / Norm Perry Memorial Park
are two overlapping polygons (3.44 + 3.73 ha, centroids ~45 m apart);
Sherwood Park twice (two distinct polygons ~350 m apart, both plausibly
real); Centennial Park split by ring.

## 2. Why the west is missing — pipeline chain

1. **`build_corridor.py:259-260`** (west/full-bbox builder) only queries
   `leisure~park|pitch|golf_course|cemetery|playground` — no
   swimming_pool/track/sports_centre/marina/dog_park/nature_reserve, no
   `landuse=recreation_ground|cemetery` (cemetery is a landuse key;
   `leisure=cemetery` matches ~nothing, which is why all 7 cemeteries,
   99.1 ha, are absent), no `natural=beach`, no node facilities. Its park
   records (`:363-366`) keep only `pts/name/kind` — no osm_id, no tags,
   no sport. The `elif` chain means `building=*` or `highway=*` wins over
   `leisure=*` on the same element (sports-centre buildings, slipways).
   Relations: outer rings only, one record per ring, holes dropped.
2. **West leisure was then stripped entirely**: the pre-Sarnia snapshot
   `snapshots/pre-sarnia-2026-12-23/corridor/osm.json` has **no `parks`
   key at all**. `build_sarnia.py:892-893` admits it in a comment:
   "parks: east only in staged data (west leisure was stripped by old
   pipeline; honest cut, fresh build_corridor retains it)".
3. **`build_sarnia.py:863-907`** builds parks only from staged
   `osm_east.json` (lon -82.42…-82.30, `staging-sarnia/vector/LOG.md:19,98`,
   query `way/relation["leisure"]` — all leisure kinds, hence pools/
   tracks/marinas east) and does `osm["parks"] = parks` — a replace, not
   a merge. Filters applied: ring area **> 50 m²** (kills most backyard
   pools and small playgrounds/gardens), dedupe by **same name +
   centroid < 25 m** (kills adjacent unnamed tennis/pickleball courts —
   see §4), simplify tol 3 m, clip to bbox. Records here do retain
   `osm_id` + full `tags`, and named ones get real/fictional names.

So a fresh `build_corridor` run alone would not fix it either: its query
is too narrow and its records too thin, and build_sarnia would overwrite
the result with east-only data again.

## 3. Fresh Overpass fetch

Single polite query, whole bbox lon -82.485…-82.30, lat 42.935…43.045,
`out geom`, full tags, overpass-api.de, plain urllib (proxy env present,
same pattern as `staging-streets/fetch_osm_streets.py`). Succeeded first
try in 4.7 s: **1,137 elements** (844 ways, 271 nodes, 22 relations),
916 KB cached at `staging-parks/osm_parks.json`; query in
`osm_parks.overpassql`. Coverage: `nwr["leisure"]` (all kinds),
`landuse=recreation_ground|grass|cemetery`, `natural=beach`,
`amenity=bench|fountain|bbq|grave_yard`, `sport=*`, `node["playground"]`
(equipment), `tourism=picnic_site`, `building=roof|pavilion`.

Zero hits worth noting: `leisure=dog_park` 0 (Blackwell Dog Park is
tagged `leisure=park`), `tourism=picnic_site` 0, `amenity=bbq` 0,
`amenity=grave_yard` 0, `building=pavilion` 0. One OSM typo:
`leisure=swinningpool` ×1 east. `sport=*` added only 5 elements not
already caught (2 scuba-diving wreck nodes west, 2 karting ways east —
one is `highway=raceway` 6.98 ha — 1 tennis way east) plus a named
`amenity=fuel` (Esso) and the 13 `amenity=shelter` gazebos/picnic
shelters (all west, all also `building=roof`).

## 4. Census: fresh vs current

143 named elements fresh; 57 in current, **86 named missing** (62 west,
24 east — most east "missing named" are indoor fitness_centre/dance/
escape_game nodes, not parkland).

| kind | fresh n | W | E | named (W/E) | ha (W/E) | in current | missing |
|---|---|---|---|---|---|---|---|
| leisure=park | 106 | 41 | 65 | 78 (40/38) | 696.2 (411.7/284.6) | 68 el. / 69 poly | 38 (34W/4E) |
| leisure=pitch | 170 | 94 | 76 | 1 (1/0) | 50.6 (27.7/22.8) | 53 | 117 (93W/24E) |
| leisure=playground | 44 | 24 | 20 | 7 (4/3) | 4.0 (3.5/0.6) | 17 | 27 (22W/5E) |
| leisure=swimming_pool | 234 | 3 | 231 | 0 | 1.2 (0.1/1.1) | 49 | 185 (3W/182E) |
| leisure=golf_course | 8 | 4 | 4 | 7 (4/3) | 277.8 (193.9/83.8) | 4 | 4 (all W) |
| leisure=track | 9 | 2 | 7 | 1 (0/1) | 18.3 (2.8/15.5) | 6 | 3 (2W/1E) |
| leisure=sports_centre | 10 | 5 | 5 | 9 (4/5) | 3.2 (0.5/2.7) | 6 | 4 (all W) |
| leisure=marina | 8 | 5 | 3 | 5 (5/0) | 16.2 (11.2/5.0) | 2 | 6 |
| leisure=nature_reserve | 2 | 1 | 1 | 2 (1/1) | 86.9 (21.3/65.6) | 1 | 1 (W) |
| leisure=garden | 8 | 2 | 6 | 0 | ~0 | 0 | 8 |
| leisure=slipway | 5 | 5 | 0 | 1 | 3.9 | 0 | 5 |
| leisure=fitness_centre | 13 | 2 | 11 | 13 | 0 (nodes) | 0 | 13 |
| leisure=picnic_table | 10 | 0 | 10 | 0 | nodes | 0 | 10 |
| leisure=firepit/bandstand/fitness_station | 1 ea | 1/0/1 | 0/1/0 | 0 | nodes | 0 | 3 |
| leisure=bowling_alley | 2 | 1 | 1 | 2 | 0.5 | 1 | 1 (W) |
| leisure=ice_rink | 1 | 0 | 1 | 1 | 0.3 | 1 | 0 |
| landuse=recreation_ground | 15 | 7 | 8 | 1 (0/1) | 50.2 (0.9/49.3) | 0 | 15 |
| landuse=grass | 190 | 155 | 35 | 0 | 40.9 (26.6/14.3) | 0 | 190 |
| landuse=cemetery | 7 | 4 | 3 | 6 (4/2) | 99.1 (60.5/38.6) | 0 | 7 |
| natural=beach | 10 | 8 | 2 | 1 (0/1) | 15.7 (11.9/3.8) | 0 | 10 |
| amenity=bench | 214 | 142 | 72 | 0 | nodes | 0 | 214 |
| amenity=fountain | 3 | 2 | 1 | 2 | nodes | 0 | 3 |
| amenity=shelter (gazebos) | 13 | 13 | 0 | 0 | 0.1 | 0 | 13 |
| building=roof (non-shelter) | 38 | 25 | 13 | 0 | 1.0 | 0 | 38 |
| playground=* equipment nodes | 3 | 2 | 1 | 0 | nodes | 0 | 3 |

East-side losses inside the strip itself: of 182 missing east pools, 170
are ≤50 m² (the area filter; 207 of 231 east pools are `access=private`
backyard pools, 41 of the 49 shipped pools are private too). 16 east
pitches >50 m² are also missing — mostly adjacent tennis/pickleball
courts whose centroids sit <25 m apart (the name+distance dedupe), plus
possibly post-staging OSM edits; 2 unnamed east parks (1.35 ha at
(5872,-1143), 930 m² at (3303,1963)) and all 6 east gardens likewise.

Pitch sports (fresh): tennis 56 (34W/22E), baseball 45 (26/19),
basketball 14 (all W), soccer 24 (14/10), shuffleboard 8E, pickleball
6E, multi 2W, bowls 2E, skateboard 1W, chess 1W (node), gaelic_games/
shooting/canadian_football 1E ea, american_football 1W + combos.
Current shipped pitches: baseball 19, tennis 13, soccer 9, rest ≤2.

### Missing major parks — west (Port Huron / Fort Gratiot / township)

Named `leisure=park` missing, ha: Fort Gratiot Parks 138.78 (way/547357393,
coarse polygon — treat area with suspicion), 40th Street Pond 32.69,
Undeveloped Park of Port Huron Township 28.79, Bakers Field Park 23.72,
Port Huron Township Memorial Park 22.24, Sanborn Park 16.94, Future Port
Huron Township Park 13.04, **Pine Grove Park 9.61**, Roger Hyatt Memorial
Park 8.30, **Lakeside Park 6.86**, Sixteenth & Dove Park 5.81, Thomas
Ediison Parkway 5.60 (OSM spelling), Lincoln Park 4.97, Mueller Fields
4.17, Lions Club Park 4.07, Lighthouse Park 3.78, Knox Field 3.40,
Palmer Park 3.12, North River Road Park 2.68, Fort Gratiot Light Station
2.09, Wetlands County Park 1.63, Optimist Park 1.55, Gratiot Park 1.00,
Hoover School Park 0.91, Quay Street Dock 0.82, Amerindians Sculpture
Park 0.76 (east shore, x-split artifact), Haynes Park 0.60, Fort Street
Dock 0.49, Mansfield Park 0.40, 11th & Division Tot Lot 0.38, McMorran
Terrace 0.31, K.I.N.D. Tot Park 0.23, Renaissance South Tot Park 0.22,
Heritage Park on the Quay 0.15. Plus: Michigan Road Preserve
(nature_reserve) 21.30; golf — Port Huron Elks Lodge 65.19, Port Huron
Golf Club 52.27, Black River Golf Club 51.66, Willow Ridge 24.82;
cemeteries — Lakeside 33.43, Mount Hope 15.04, Woodlawn 11.74, Mount
Sinai 0.29; beaches 8 unnamed west polygons 11.9 ha total (largest
3.90 ha at (1648,-2237), by Lakeside Park; 2.58 ha at (2215,-864) by the
lighthouse); marinas River Street 4.01, Coast Guard Basin 0.21, Desmond
Marine ×2 nodes; U.S. Coast Guard Station slipway 3.91; Tennis House
sports_centre ×2 at Sanborn; McMorran Place Arena + McMorran Fountain
nodes; Port Huron Lanes bowling 0.20; 93 pitches, 22 playgrounds,
142 benches.

### Missing major parks — east (Sarnia / Point Edward)

East parkland is nearly complete. Missing: Hiawatha Horse Park
(`landuse=recreation_ground`) 48.17 ha — the single biggest east gap;
Lakeview Cemetery 28.37, Resurrection Cemetery 9.77 (+1 unnamed east
cemetery); Canatara Beach (`natural=beach`) 3.62; unnamed park 1.35 ha
at (5872,-1143); Huron Park (node only, no polygon); 14 unnamed
recreation_ground polygons (7W/7E, 2.0 ha total outside Hiawatha);
karting raceway 6.98 ha; 24 pitches, 5 playgrounds, 72 benches, 10
picnic tables, 1 bandstand (Canatara).

### Facilities inside named parks (point-in-polygon, centroid approx)

237 of 738 facility records fall inside a named park/recreation_ground/
nature_reserve polygon: pitch 93, bench 89, playground 33, picnic_table
9, swimming_pool 3, fountain 2, track 2, beach 2, firepit 1, bandstand 1,
playground slide/splash_pad 1 ea. Outside: pools 231 (backyards),
benches 125, pitches 77 (schoolyards etc.), building=roof 38,
playgrounds 11, beaches 8.

Top hosts: Waterfront Park 35 (32 benches, splash pad, playground,
pitch), Canatara Park 27 (22 benches, 2 playgrounds, track, bandstand,
slide), Bayshore Park 23 (17 benches, 5 picnic tables, fountain),
Germain Park 17 (12 pitches, 2 playgrounds, 3 benches), Sanborn Park 15
(12 pitches, 2 pools, playground), Port Huron Township Memorial Park 13
pitches, Brentwood Park 9, **Pine Grove Park 7 (5 benches, playground,
pitch)**, Clearwater 7, Roger Hyatt 6, Fort Gratiot Light Station 6
benches, Knox Field 5, Mueller Fields 5, Sixteenth & Dove 5, North River
Road 5, Tecumseh 4, Centennial 4 (3 picnic tables, playground),
Lincoln 4. Lakeside Park hosts its beach polygon centroid only —
playground/benches there are unmapped or just outside the ring.

Pavilions: `building=roof` totals 51 (38 plain + 13 amenity=shelter).
**11 of 13 shelters sit inside named parks** (Pine Grove gazebo
way/544041370, Optimist picnic shelter, Lincoln gazebo, 40th Street Pond
×5, Hoover School Park ×3) — these are the real park pavilions. The 38
plain `building=roof` ways: **0 inside a named park** (gas-station
canopies, school/industrial roofs; 25W/13E, 29…782 m²). Corridor
buildings layer has 383 footprints whose centroid lands in a named park
polygon, but that count is contaminated by coarse park polygons
overlapping built areas (Fort Gratiot Parks, Centennial) — not a
pavilion census without filtering.

## 5. Caveats

- **Side split**: fixed x=2900 mislabels riverfront parks. Centennial
  Park (Sarnia) centroid x=2568 and Waterfront Park (Point Edward)
  x=2517 count as "west"; Municipal Office Center Walkway (Port Huron)
  x=2507 is genuinely west at a different z. The river centreline x
  varies ~2100…2900 by z. Counts above are pipeline-convention, not
  country truth, for the 1800<x<3400 band (22 named parks).
- **OSM completeness is asymmetric**: east pools 231 (207 private) vs
  west 3 mapped — west backyard pools simply aren't in OSM. Benches
  west 142 vs east 72; picnic tables east 10 vs west 0; playground
  equipment nodes 3 total. Facility counts measure mapping effort as
  much as reality.
- Areas are shoelace on outer rings only (holes ignored; 22 relations,
  incl. 2 west track multipolygons and 14 grass/golf-fairway relations
  with inner rings). Coarse polygons (Fort Gratiot Parks 138.78 ha)
  overstate.
- `landuse=grass` (190, 40.9 ha) is mostly school/golf/roadside grass,
  not parkland — included for census completeness, probably not a ship
  layer as-is. Golf fairways ride in as grass relations west.

## 6. Recommended fix (not implemented)

1. Re-fetch leisure for the **full bbox** (staging query already does)
   and **merge by osm_id** into corridor parks — never replace; retire
   the east-strip-only `osm["parks"] = parks`.
2. Widen build_corridor's query to match the staging query
   (`nwr["leisure"]`, landuse recreation_ground/cemetery, natural=beach,
   node facilities) and retain `osm_id` + full `tags` on park records
   like build_sarnia does; run the real/fictional naming pass on the 35
   newly named west parks for BLUE WATER.
3. Dedupe by (type, osm_id), not name+25 m; make the area floor
   kind-aware (pools/playgrounds/gardens legitimately <50 m²; decide
   explicitly whether 41+ private backyard pools ship at all).
4. Keep relation inner rings (holes) or at least record them; merge
   Centennial's two outer rings under one record or keep ring records
   but dedupe names downstream. Resolve Norm Perry double polygon.
5. Node facilities (bench/picnic_table/fountain/shelter/firepit/
   playground equipment) need their own point layer — 214+10+3+13+1+3
   records currently have nowhere to go in the parks polygon layer.
6. Cemeteries (99.1 ha), beaches (15.7 ha), recreation_ground (50.2 ha)
   as their own kinds so renderers can style them apart from parks.
