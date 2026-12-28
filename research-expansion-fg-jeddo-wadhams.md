# Port Huron Time Machine — surrounding-area expansion research

the maintainer orders, 2026-12-25: "Expand to fort gratiot and Jedho (i forgot spelling), and
Wadhams" — Jeddo — and addendum: "should be port huron and its surrounding aera"
[sic]. This lane: geography/landmarks only, no code edits.

**Bottom line up front:** Jeddo is the bbox-breaker. It sits ~14.6 mi
northwest of downtown Port Huron, so any single rectangle that honestly
contains Fort Gratiot + Wadhams + Jeddo + the surrounding ring is ~4.3× the
current map area. That is only survivable with tiered detail inside the
rectangle (full core, medium village enclaves/corridors, low farmland
backdrop) and chunk streaming — **not** by baking the whole rectangle at
current core density. Recommendation below.

## Current state

- Current corridor bbox: **lon −82.485..−82.30, lat 42.935..43.045**
  (README.md in this workspace) ≈ 15.1 × 12.2 km (9.4 × 7.6 mi), ~184 km².
- That already contains: Port Huron, Sarnia/Point Edward, the southern strip
  of Fort Gratiot Township (Birchwood Mall / Krafft Rd / 24th Ave corridor is
  inside the north edge), northern Port Huron Township, and only the northern
  fringe of Marysville. Wadhams (−82.539) is west of the west edge; Lakeport
  (43.115) and Jeddo (43.152) are well north of the north edge.

## Places: centers, extents, character

Coordinates are published community/township centers (sources at end).
Township *polygon* extents below are derived from those centers, published
areas, and named boundary roads — **verify against Census TIGER / Michigan
GIS municipal boundaries before baking**; do not treat the derived edges as
surveyed.

### Fort Gratiot Township (named)
- Center **43.039, −82.477**; 16.05 sq mi, pop. 11,242 (2020).
- Borders: Burtchville Twp north (**Metcalf Rd is the boundary**, per
  township minutes), Clyde Twp west, City of Port Huron + Port Huron Twp
  south, with the Black River forming part of the southern boundary
  (township master plan). M-25 runs the east side; M-136 enters from the west.
- Communities: Gardendale (43.039, −82.493; Pere Marquette station),
  Keewahdin/Keewahdin Beach (43.040, −82.444; resort developed 1914).
- Sensible full extent for the map: the whole township, south Black River
  line to Metcalf Rd (~43.075, derived), west to the Clyde line (~−82.53,
  derived), east to the Lake Huron shore. Most of the *built* township is
  the southern half (24th Ave/M-25 retail, subdivisions); the northern half
  is shore, park, and semi-rural lots — cheap to render honestly.
- Note the naming trap: **Fort Gratiot Light Station is in the City of Port
  Huron, not the township** (already a hero in the build); the 1814–1879 fort
  site is likewise at the river mouth in the city. Township history proper:
  recognized governmental unit 1866, charter township 1977, suburbanization
  driven by Port Huron infrastructure extensions and Birchwood Mall
  (township site).

### Jeddo (named; unincorporated, Grant Township)
- Center **43.152, −82.583**, at Wildcat Rd / Jeddo Rd, northern Grant Twp,
  ~1 mi south of the Sanilac County line, ~14.6 mi NW of downtown Port Huron.
  Not a village government — no municipal polygon exists; "Jeddo" for map
  purposes = a village enclave of ~1–2 km radius around the crossroads plus
  the rail/elevator site. The 48032 ZIP covers all of Grant Twp and bits of
  Fremont/Worth (Sanilac) and SW Burtchville — do **not** use the ZIP as the
  extent, it is far larger than the community.
- History: settled ~1840 by A.S. Potter (Potter's Corners); post office
  Pottersburg Feb 1859; renamed **Jeddo July 1864** (reportedly to avoid
  confusion with Petersburg). Port Huron & Northwestern Railroad stop
  (~25 rail-miles north of Port Huron, later Pere Marquette), 1898: passenger
  stop, daytime agent/operator, 15-car passing siding.
- Historic-building candidates (photo-documented 1900–1950; **extant status
  unverified — field/OSM check owed before modeling any as present-day**):
  grain elevator + PM depot, McIntyre one-room school (bell tower; not to be
  confused with Fort Gratiot's McIntyre Park), Methodist Episcopal parsonage,
  early steel truss bridge over the Black River nearby, pickling station
  (cucumber era), farmsteads on Burtch Rd. Era read: lumber/agriculture →
  rail grain town → Depression farm gardens/church socials → 1930s auto
  tourism spilling east to Lakeport cabins/beaches → quiet residential
  crossroads today, very few businesses.

### Wadhams (named; unincorporated, NE Kimball Township)
- Center **42.987, −82.539** at Wadhams Rd / Lapeer Rd (old M-21), elev.
  669 ft, ~5.8 mi west-northwest of downtown. Just west of the current bbox.
- History is the oldest in the ring: 1825 Scotsman Robert Smart (Detroit
  backing) built a Black River mill and named it **Clyde Mills** for the
  River Clyde; sold to **Ralph Wadhams 1827**, who moved there 1829, built a
  grist mill 1830 (second in the county), postmaster of Clyde Mills
  1835–1872. Clyde Township (organized Mar 1836, originally spanning what is
  now 20 townships) took its name from this settlement; when Kimball Twp was
  set off in 1855 the namesake settlement landed in Kimball — "reportedly
  greatly disappointed Ralph Wadhams." Modern growth is I-69 / old M-21
  interchange development, not the mill village.
- **Black River bridges at Wadhams Rd (42.990, −82.538)** — a four-generation
  sequence, ideal era-gated landmark:
  1. Massive wooden bridge (first known; alignment between the later two).
  2. Single pin-connected **Pratt through truss** + stringer approaches on
     the old Bartlett Rd alignment; ruined caissons survive west of the
     current bridge.
  3. **1939/40 deck plate girder**, 527 ft, 3 spans, E.C. Nolan & Son —
     early Michigan highway plate girder, unusual 6% grade (this reach of
     the Black River toward Croswell has some of the greatest relief in the
     Thumb); rehabbed 1976; weight-posted 2006; demolished 2010–11.
  4. **Current bridge built 2010**, 501 ft, longest span 247 ft, ~16,270
     veh/day (NBI). Water-trail access/parking on the east bank.
  Also on the corridor south: Wadhams Rd over the Pine River, 1927 concrete
  curved-chord through girder, 150 ft.

### The surrounding ring (addendum)

- **Port Huron Township** — center 42.967, −82.471 (Census point
  42.978, −82.479); ~13 sq mi, pop. 10,792 (2020), established 1827.
  Bordered by the city north, Fort Gratiot NW, Kimball west/SW, Marysville
  south. Communities South Park (42.943, −82.456) and Tappan (42.966,
  −82.483, Michigan/Griswold at the rail tracks). Mostly already inside or
  just below the current bbox; full inclusion is nearly free. Landmarks:
  South Park / Shiloh Baptist Church (organized 1918, one of Port Huron's
  first Black neighborhoods), township museum, Lions Club Park (sledding
  hill), Black River golf/boat club, Glacier Pointe, 40th St Pond, Hoover
  School Park.
- **Marysville (edge)** — center **42.910, −82.480**, on the St. Clair River
  across from Corunna, Ontario; village 1919, city 1924. Deep history for a
  small city: sawmill at Bunce Creek 1786 (Antoin Morass), Zephaniah Bunce
  1817, Meldrum & Park mill on Cuttle Creek 1792, renamed Marysville 1859
  for Nelson Mills's wife Mary, C.H. Wills auto plant 1919–26 (Wills Sainte
  Claire; plant later Chrysler Mopar distribution), Morton Salt plant +
  "Salt Block" worker housing, Detroit Edison Marysville Power Plant
  (decommissioned 2001, razed 2015 — a demolished-layer hero). Sensible
  edge: include the city proper down to ~42.895 (cuts only the southernmost
  industrial tip); going to the full south boundary (~42.88, derived) drags
  in more Corunna, Ontario as backdrop — label it as such, don't detail it.
- **Kimball Township** — center 42.949, −82.571; ~37 sq mi, organized 1855,
  named for John S. Kimball. Communities: Wadhams (above), Kimball
  (42.948, −82.563; PH&NW station 1882), Smiths Creek (42.914, −82.604;
  Grand Trunk station 1865, **county seat 1869–Apr 1871**, Edison
  kicked-off-the-train depot story — depot itself now at Greenfield Village,
  so model the site, not the building, in modern eras), Sparlingville
  (42.964, −82.523; c.1923 developer town, township hall/fire/library/
  elementary). Landmark: **Wadhams-to-Avoca Trail** (12.4 mi rail-trail) and
  its **Mill Creek Trestle** (640 ft long, ~60 ft above the valley, overlooks)
  — a genuine hero structure. Port Huron State Game Area touches the west.
- **Clyde Township** — center 43.039, −82.588; ~35.7 sq mi, organized 1836
  (namesake settlement is Wadhams, above). Communities: North Street
  (43.058, −82.527, on North Rd south of Carrigan — the eastern gateway from
  Fort Gratiot), Ruby (43.042, −82.608; settled 1854, John Beard sawmill/post
  office on the Black River, Ruby Methodist Church organized 1854, Michigan
  State Historic Site 1990, M-136/Beard Rd commissioned 1931, Detroit Bay
  City & Western rail era), Atkins (43.063, −82.577; settled 1837/39),
  Abbottsford (rail hamlet paired with Ruby). Black River runs NW→SE through
  the township; lumber → "one of the best improved agricultural districts"
  by 1883.
- **Burtchville Township / Lakeport** — township center 43.119, −82.499;
  ~15.5 sq mi. Lakeport center **43.115, −82.490** on M-25/Lakeshore Rd,
  ~8–10 mi north of Port Huron, pop. 720 (2020 CDP, 1.03 sq mi). Settled
  1837 as Milwaukie City (Jonas Titus), replatted/renamed Lakeport 1853–58
  by lumberman B.C. Farrand; township organized 1862, named for lumberman
  Jonathan Burtch; U.S. Life-Saving Service Lake View Beach Station 1898
  (Coast Guard 1915). North Lakeport 43.137, −82.497. **Lakeport State
  Park**: 565 acres in two units straddling the community, established 1938
  as Port Huron State Park, opened 1947; South Unit is the former UAW
  retreat where the **Port Huron Statement** was completed in 1962, acquired
  by the state 1965. Sensible edge: include the M-25 shore strip through
  North Lakeport and both park units, cut ~43.145 — full Burtchville to the
  Sanilac line adds mostly farmland/forest for little landmark return
  (Bidwell Sanctuary / ridge-and-swale preserves along Metcalf–Norman are
  the exception, backdrop-tier).
- **Sarnia / Point Edward** — already in the current bbox east side; keep as
  is. Note the rectangle's NE quadrant is open Lake Huron and the SE/south
  extension brings Corunna, Ontario into frame — water/backdrop tier, honest
  labeling, no new Ontario detailing implied by the maintainer's order.

## Recommended bbox

### Primary recommendation (tiered bake)
**lon −82.625 .. −82.30, lat 42.895 .. 43.165**
≈ 26.4 × 30.0 km (16.4 × 18.6 mi), ~793 km² — **4.3× current area**.

Why these edges:
- West −82.625: contains Jeddo (−82.583) with ~3.4 km of Grant Twp context,
  Ruby (−82.608) and Smiths Creek (−82.604) enclaves; cuts only the far-west
  farmland strips of Clyde/Kimball.
- North 43.165: contains Jeddo village context and North Lakeport/state
  park north unit; stops short of the Sanilac line farmland.
- South 42.895: contains Marysville city proper (center 42.910) and all of
  Port Huron Twp; cuts Marysville's southernmost industrial tip and limits
  Corunna backdrop.
- East −82.30: unchanged — Sarnia/Point Edward as existing; the added NE
  area is Lake Huron water, nearly free.

### Full-municipal-ring alternative (only if the maintainer wants whole townships)
lon −82.65 .. −82.30, lat 42.88 .. 43.175 ≈ 28.5 × 32.7 km, ~933 km²
(5.1× current). Buys: all of Clyde/Kimball/Burtchville/Marysville polygons.
Costs: ~140 km² more, almost all farmland/forest/water. Not recommended as
a uniform bake; viable only as backdrop tier around the primary bbox.

### What not to do
Do not bake either rectangle at current core density (addressed buildings,
interiors, trees per-parcel). At 4.3× area with the ring's lower building
density the building count maybe ~2–2.5×, but terrain/aerial/road/tree data
and load time scale with area. The current build's own history (spawn
fall-through, tree counts) says audit cost scales too.

## Tiered coverage (honest labeling)

- **Tier 0 — existing core, full detail:** current bbox. No regression.
- **Tier 1 — inner ring, full-ish** (buildings, roads, addresses, era
  gating; interiors only for heroes): all of Fort Gratiot Twp to Metcalf Rd;
  Port Huron Twp; Marysville north/central + riverfront; Wadhams crossroads
  + Lapeer/Wadhams/I-69 corridor + Black River bridge sequence; Clyde east
  (North Street, M-136 to Ruby); Burtchville M-25 shore strip (Lakeport,
  both state-park units, North Lakeport); Sparlingville.
- **Tier 2 — village enclaves, medium** (accurate street pattern, building
  footprints/archetypes, named landmarks bespoke, no interiors, address
  teleport best-effort): Jeddo (~2 km radius), Ruby/Abbottsford, Smiths
  Creek, Kimball, Atkins, Gardendale, Keewahdin.
- **Tier 3 — backdrop, low** (terrain, water, road/rail lines, field/forest
  pattern, sparse instanced farmsteads, no address guarantee): Grant Twp
  around Jeddo, western Clyde/Kimball, inland Burtchville, Corunna/Ontario
  south, Lake Huron. Label in UI/museum text as surrounding countryside,
  not surveyed replica — same honesty rule as era estimate labels.
- **Streaming:** chunk the rectangle (e.g. ~2 km tiles) and load Tier 1/2
  detail by proximity; Tier 3 always-resident low-poly. Jeddo as a teleport
  destination must not require loading the whole NW quadrant at Tier 1.

## Landmark shortlist for heroes (ranked)

1. Wadhams Black River bridge sequence (4 eras, caissons, 6% grade valley).
2. Lakeport State Park north+south units, Port Huron Statement site (1962),
   Lake View Beach lifesaving station site (1898).
3. Jeddo grain elevator + depot site, McIntyre school, Methodist parsonage
   (verify extant first).
4. Mill Creek Trestle + Wadhams-to-Avoca Trail.
5. Marysville: Wills Sainte Claire plant/Mopar, Morton Salt + Salt Block,
   Marysville Power Plant (demolished 2015), City Park/boardwalk, Bunce/
   Cuttle Creek mill sites (deep-history layer).
6. Fort Gratiot: Birchwood Mall (opened 1990/91 — sources differ Oct 1990
   vs Apr 1991; township says 1991; flag, don't assert), Krafft Rd corridor,
   Fort Gratiot County Park (30 ac, 852 ft shore, Metcalf Rd), Keewahdin Rd
   Beach (township's oldest park, est. 1899), McIntyre Park/Pond, Veterans
   Memorial Wetland Preserve + Canine Commons, North River Rd Park;
   schools: Keewahdin Elementary, Thomas Edison Elementary, Fort Gratiot
   Middle, Port Huron Northern HS (Krafft Rd).
7. Ruby Methodist Church (1854, state historic site), Ruby/Abbottsford rail
   hamlet; Smiths Creek depot site + county-seat era (1869–71).
8. South Park / Shiloh Baptist (1918); Tappan rail crossing.

## Era notes (ring-wide)

- **1850s:** Wadhams/Clyde Mills and Ruby lumber mills, Lakeport plat,
  Jeddo/Pottersburg post office, Marysville sawmills — the ring is lumber
  country feeding Port Huron's river trade; Clyde Twp already organized
  (1836) and huge.
- **1864–1900:** Jeddo renamed (1864), Smiths Creek county seat (1869–71),
  rail arrives (Grand Trunk 1865 Smiths Creek; PH&NW through Kimball 1882,
  Jeddo, Gardendale), Keewahdin-style shore resorts begin, lifesaving
  station 1898.
- **1900–1945:** Wills auto plant remakes Marysville (1919–26), Morton Salt,
  Sparlingville (c.1923), Keewahdin Beach resort (1914), M-136 (1931),
  Lakeport State Park established 1938, Wadhams plate-girder bridge 1939/40,
  tourist cabins at Lakeport.
- **1945–1990:** Lakeport park opens 1947, Port Huron Statement 1962,
  I-69/I-94 + interchange growth at Wadhams and 24th Ave, Fort Gratiot
  charter 1977, suburban subdivisions eat interior farmland.
- **1990–2026:** Birchwood Mall era and anchor churn (Sears 2016, Macy's/
  Carson's 2018), Marysville Power Plant razed 2015, Wadhams bridge replaced
  2010, rail-trail conversion (Wadhams–Avoca), wetland/preserve purchases
  along the Fort Gratiot–Lakeport shore.

## Open verification (before bake)

1. Exact municipal polygon extents from Census TIGER/Michigan GIS (derived
   edges above are planning-grade).
2. Jeddo extant-building survey (elevator, school, parsonage, truss bridge).
3. Birchwood Mall opening date conflict (1990 vs 1991).
4. Metcalf Rd latitude / Fort Gratiot north line, Marysville south line.
5. Whether the maintainer wants Tier 3 backdrop inside the rectangle, or Jeddo as a
   detached enclave scene with a road corridor — the rectangle assumes
   continuous driveable countryside, which matches "surrounding area."

## Sources

- Fort Gratiot Twp (center, area, Gardendale/Keewahdin):
  https://en.wikipedia.org/wiki/Gardendale,_Michigan
- Fort Gratiot master plan (borders, Black River south line):
  https://www.fortgratiot.us/download/13090/fort-gratiot-master-plan-2020-2025.pdf
- Metcalf Rd = Fort Gratiot/Burtchville boundary (township minutes):
  https://www.fortgratiot.us/download/13874/06-21-2023-minutes.pdf
- Fort Gratiot Twp history/parks: https://www.fortgratiot.us/ and
  https://www.fortgratiot.us/visit-fort-gratiot/
- Birchwood Mall: https://en.wikipedia.org/wiki/Birchwood_Mall
- Jeddo (center, Potter's Corners/Pottersburg/1864):
  https://en.wikipedia.org/wiki/Grant_Township,_St._Clair_County,_Michigan
- Jeddo rail (PH&NW, 1898 station): https://www.dm-hs.org/stations-locations/138-st-clair-county-74/1898-jeddo-mi
- Jeddo photo history (elevator, McIntyre School, parsonage, truss bridge):
  https://flipboard.com/article/jeddo-michigan-10-rare-photos-reveal-a-nearly-forgotten-town/f-646d8240bd%2Fyoutube.com
- Wadhams/Kimball (Clyde Mills 1825, Ralph Wadhams, Smiths Creek, Sparlingville):
  https://en.wikipedia.org/wiki/Kimball_Township,_Michigan
- Wadhams Bridge history (wooden → Pratt truss → 1939 girder → demolished):
  https://historicbridges.org/bridges/browser/?bridgebrowser=other/wadhams/
- Current Wadhams bridge (2010, 501 ft, NBI): https://www.bridgereport.org/bridge/mi/MI-000000000010108
- Ralph Wadhams biography (Jenks 1912): https://ldsgenealogy.com/MI/books/St-Clair-County-Michigan-its-history-and-its-people-a-narrative-account-of-its-historical-progress-and-its-principal-interests-Vol-I-part-17.htm
- Lakeport (center, Milwaukie City, 1853–58 plat, lifesaving station):
  https://en.wikipedia.org/wiki/Lakeport,_Michigan
- Lakeport State Park (565 ac, 1938/1947, Port Huron Statement, UAW south unit):
  https://en.wikipedia.org/wiki/Lakeport_State_Park
- Burtchville/North Lakeport: https://en.wikipedia.org/wiki/Burtchville_Township,_Michigan
- Clyde Twp/Ruby/North Street/Atkins: https://en.wikipedia.org/wiki/Ruby,_Michigan
  and https://sites.rootsweb.com/~mistcla2/Andreas_Clyde.htm
- Port Huron Twp (13 sq mi, South Park/Tappan, parks plan):
  https://www.porthurontownship.org/departments/treasurer/port-huron-twp-rec-plan-2027-2031-draft-oct-29.aspx
  and https://en.wikipedia.org/wiki/Port_Huron_Township,_Michigan
- Marysville (Bunce/Meldrum mills, Wills, Morton Salt, power plant):
  https://en.wikipedia.org/wiki/Marysville,_Michigan
- Shiloh Baptist / South Park marker: https://www.hmdb.org/results.asp?Search=County&County=St.+Clair+County&State=Michigan+&Page=2
- Current bbox: README.md, this workspace.
