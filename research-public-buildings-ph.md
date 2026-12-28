# Port Huron public buildings — texturing / era expansion research

the maintainer order 2026-12-25: public buildings textured to real life, era
appearance, high school slowly expanding. Research only, no code edits
in this pass. Companion to research-demolished.md,
research-old-post-office-powers.md, research-facade-audit.md.

## How to use this file / confidence

- **documented** = date/material/address in a cited source below
  (Wikipedia is used as an index; where possible the underlying
  GSA / SAH Archipedia / school yearbook / city / college / marker
  source is cited instead or as well).
- **bracketed** = bounded by two documented events (e.g. bond passed
  2002, centre rededicated 2005 → construction 2003–05).
- **estimated** = texture/form guidance inferred from era + building
  type, or an approximate coordinate. Do NOT ship estimated dates as
  fact labels; use them only to pick a facade palette / window rhythm.
  Verify footprint/centroid against the existing buildings.json
  footprint in the build pass — that centroid outranks every
  approximate coordinate here.
- Era rule for the Time Machine: a building renders only
  `built <= year < demolished/replaced`; signage, name and additions
  switch at the phase years listed. Where a phase is an interior
  remodel only, note it but do not change the exterior massing.
- Sanborn fire-insurance maps for Port Huron exist for Aug 1887,
  Jun 1892, Jan 1898, Nov 1903, 1911 and 1950 (Library of Congress
  editions, listed at ldsgenealogy.com/MI/St-Clair-County-Map-Records.htm).
  Sanborn sheets are the authority for pre-1950 footprints, storeys,
  wall material (pink = brick, yellow = frame, blue = stone/concrete
  in the standard Sanborn key), roof type and outbuildings for the
  schools/fire houses/churches below — pull the sheet before
  modelling any pre-1911 phase; this file does not reproduce sheet
  data it did not view.

## At-a-glance era switches (the ones a visitor will notice)

| Year | Switch |
|---|---|
| 1870 / 1874 / 1908 | High school built / rebuilt / rebuilt on Erie St (now SC4 Main) |
| 1872–73 | City Hall + county courthouse, Huron/McMorran site |
| 1877 | Federal Building (post office/customs/court), 526 Water |
| 1889–91 | Grace Episcopal stone church, 1213 6th |
| 1895 | First Presbyterian, 811 Wall |
| 1904 | Carnegie library, 1115 6th |
| 1922–23 | St. Joseph Catholic, 1331 7th |
| 1925 | PHHS Erie St addition + Civic Auditorium gym/auditorium |
| 1932–33 | Federal Building rear addition |
| 1949-02-12 | City Hall/courthouse burns |
| 1953–54 | New county courthouse, 201 McMorran |
| 1956 | St. Mary Catholic dedicated, 1505 Ballentine |
| 1957-01-28 | PHHS moves to Court/24th; Erie St becomes junior college |
| 1959–60 | McMorran Place auditorium/arena opens 1960-01-21 |
| 1960 | Central Fire Station, 515 River |
| 1964 / 1965 | McMorran junior arena / 150-ft arena tower |
| 1965-01/02 | Port Huron Northern opens, 1799 Krafft |
| 1967-11 | Main library opens, 210 McMorran; Carnegie → museum 1968 |
| 1975–78 | Municipal Office Center (city hall/police), 100 McMorran |
| 1980–82 | Courthouse 3rd storey + east/west wings |
| 1988 | Carnegie rear addition |
| 1991–92 | PHHS 24th St enlargement, +10 rooms, media centre |
| 1996–98 | County Administration Building, 200 Grand River (bracketed, see entry) |
| 2005 | Performing arts centres at BOTH high schools |
| 2016 bond → c.2018–20 | Northern STEAM addition + entry/admin rework (bracketed) |
| 2024 | Fire Station No. 1, 1400 10th, replaces 1960 Central |

---

## 1. SCHOOLS

### 1.1 Port Huron High School (PHHS) — the "slowly expanding" case

Two sites. Do not merge them: Erie St 1870–1957, Court/24th 1957–present.

**Site A — Erie Street, now SC4 Main Building, 323 Erie St**
(approx 42.980, -82.424, estimated; verify vs footprint)

- Pre-1840: first school building "probably" in/near middle of Court
  St just east of 7th; no organised high school. First HS class
  entered c.1865 (five months after Civil War), 4 graduates 1869,
  64 enrolled 1868–69. Confidence: documented as tradition in the
  school's own history/yearbooks; the pre-1840 building is
  **bracketed/uncertain** — do not model it as a dated hero.
- 1870: new high school on Erie St, $41,000, also Third Ward School
  with library/reading room/laboratory. Burned Feb 1873 (county
  offices temporarily in it; records saved).
- 1874: rebuilt same site, **five-storey brick**, grades + high
  school. Burned 1906-05-29 (one yearbook says May 26 — conflict,
  see §8). c.300 students. Temporary school in Sanborn House,
  present site of St. Joseph's.
- 1908: third building same site, $120,000, "modern". This is the
  surviving SC4 Main Building — see §5.1 for texture.
- 1925: addition to the high school; same year old Civic Auditorium
  on Broad St bought and rebuilt as gymnasium + auditorium. Complex
  valued $420,665. Confidence: documented (1968 centennial yearbook).
  Which elevation the 1925 wing is on is **not** stated in sources
  viewed — check Sanborn 1911 vs 1950 sheets before assigning it.
- 1957-01-28: student body moves to Court/24th; Erie St building
  handed to Port Huron Junior College (now SC4).

Texture, Site A by era (estimated unless noted): 1870/1874 phases =
tall red-brick Victorian school, steep roof, regular tall sash
windows in strict bays, stone lintels/sills, central entrance
pavilion; 1874 explicitly five storeys (documented). 1908 phase =
see SC4 Main. Signage: "Port Huron High School" until 1957 only.

**Site B — 2215 Court St at 24th St** (approx 42.971, -82.458,
estimated). 45-acre plot on western edge of city; first parcel bought
Dec 1944; blueprints begun 1954; construction started 1955 (one
yearbook says under construction 1954, completed 1956 — conflict §8);
cost $1,800,000; **one-storey modern complex, 50 classrooms**;
occupied Jan 1957, first class never to attend "old" HS entered
Sep 1957. Double sessions 1962–65 until Northern opened.
- 1991 fall – Oct 1992: $1.2M enlargement/remodel, **24th St side
  enlarged**; +10 rooms incl. instrumental (band) and vocal music
  rooms, cafeteria +40%, school store (Trading Post), CRC room,
  +2 science labs, office remodel with glass partition, new larger
  Media Center with computer complex, new school sign. Documented
  (1993 yearbook). This is the clearest post-1957 exterior growth.
- 2002 bond ($16.25M, passed 2002-09-24) → **2005 performing arts
  centre**, near-identical twin of Northern's, plus gymnasium
  remodel. Bracketed construction 2003–05, documented opening era.
- 2016 bond proposals ($125.89M + $27.505M) **failed** 2016-05-03 —
  do not model a 2016 replacement elementary/early-childhood centre
  from that bond. Later STEAM/flexible-learning work at PHHS is
  plausible but **not documented in sources viewed**; flag for a
  district facilities check before adding a phase.
- Colours red/white (later red/white/black); mascot Big Reds →
  Red Hawks spring 2023 (signage/lettering switch only).

Texture, Site B (estimated palette, verify with photos): low,
sprawling 1950s red/brown brick, flat roof with pale coping,
continuous ribbon classroom windows with aluminium mullions,
recessed entries, minimal ornament; 1992 addition matching brick
but larger glazing at media centre/cafeteria and a freestanding
sign; 2005 PAC = taller blank brick fly-tower volume with a glazed
lobby band. Keep the 1957 core visibly lower/simpler than the
1992/2005 volumes so the expansion reads at a glance.

Sources: en.wikipedia.org/wiki/Port_Huron_High_School;
phsphhs.ss7.sharpschool.com/phhs_quicklinks/history;
archive.org/stream/PortHuronHigh1968.2/PortHuronHigh1968.2_djvu.txt;
archive.org/stream/PortHuronHigh1976/PortHuronHigh1976_djvu.txt;
archive.org/stream/PortHuronHigh1993/PortHuronHigh1993_djvu.txt;
treas-secure.state.mi.us/apps/findschoolbondelectinfo.asp?countyname=74&schooldistrictname=74010

### 1.2 Port Huron Northern High School — 1799 Krafft Rd
(approx 43.005, -82.448, estimated)

- Built during PHHS double sessions; expected complete mid-Nov 1964
  (1964 PHHS yearbook); **opened Jan/Feb 1965** (1966 Northern
  yearbook: Jan 1965; 1968 PHHS centennial: Feb 1965 — conflict §8,
  use 1965). Founded 1965 (Wikipedia). Designed for c.2,000,
  grade centres/counsellors, team-teaching flexibility. Annexed to
  city Jun 1995 (1996 yearbook) — signage/jurisdiction only.
- 2005: auditorium rebuilt/rededicated as performing arts centre,
  $7M, 650 seats, near-identical to PHHS PAC, interior colours
  differ. Documented.
- Post-2016 bond: STEAM suite addition (5,000 sq ft, 4 rooms:
  engineering/biomedical), front-entry classroom wing converted to
  admin/counselling, science suites, window/infrastructure/furniture
  modernisation, "drab finishes" → modern look inside and out.
  Bracketed c.2017–20; exact completion year not in sources viewed.
- Huskies; stone marker "PORT HURON NORTHERN HIGH SCHOOL / HOME OF
  THE HUSKIES" with flagpole (documented in reunion photo caption).

Texture (estimated): 1960s two-storey (part) brick school, flat
roof, regular punched/ribbon windows, plainer than PHHS 1957;
2005 PAC taller volume; STEAM addition contemporary glazing/metal
panel contrast at entry. Do not back-date the STEAM entry to 1965.

Sources: en.wikipedia.org/wiki/Port_Huron_Northern_High_School;
archive.org/stream/PortHuronNorthern1966/PortHuronNorthern1966_djvu.txt;
tmp-architecture.com/project/port-huron-northern/;
kibbe.com/port-huron-northern-high-school-port-huron-mi/

### 1.3 Middle schools

Current (documented addresses, Wikipedia/district):
Central 200 32nd St; Holland Woods 1617 Holland Ave;
Fort Gratiot 3985 Keewahdin (outside city, include if map reaches).
Closed: Chippewa Middle (2800 Chippewa Trail) closed 2011;
Washington Junior High closed 1980; Central High School closed 1980.
- Washington Junior High: at 10th/White (chess-club history, venue
  from Jan 1969); PHHS basketball home until 1935 → building existed
  by early 1930s (bracketed). Exact build year **not found** — do
  not invent; Sanborn 1911/1950 + city directories are the next step.
- Central Middle: 2002 bond added band room (documented); build
  year not found in sources viewed. Holland Woods / Fort Gratiot /
  Chippewa build years likewise **not found** — treat all three as
  post-war brick, flat-roof, ribbon-window schools (estimated
  palette) and date them only from aerials/Sanborn 1950 absence/
  presence in the build pass. District note 2016: 17 schools
  averaging 63 years old, youngest Indian Woods turning 38 in 2016
  (→ built c.1978, bracketed) — useful ceiling for elementary ages.

### 1.4 Elementary schools (notable / in-city)

Documented current list + addresses: Cleveland 2801 Vanness St;
H.D. Crull 2615 Hancock St (founded 1965 per ESEA distinguished-
schools listing — bracketed, may be founding not building);
Garfield 1221 Garfield St; Michigamme 2855 Michigan Rd (addition
dedicated Nov 1966, documented in 1968 yearbook → building pre-1966);
Roosevelt 1112 20th St; Woodrow Wilson 834 Chestnut St (operating by
1955, documented photo caption); Indian Woods 4975 W. Water,
Kimball Twp (c.1978 bracketed above); Keewahdin 4801 Lakeshore,
Fort Gratiot; Thomas Edison 3559 Pollina Ave, Fort Gratiot.
Closed: Kimball 2019, Lakeport 2014, Sparlingville 2010 (new
17-room Sparlingville + Harrison annex were 1964 building programme,
documented), Grant Learning Center 2010, Jefferson Adult 2009.
Early Childhood Center 2400 Garfield; Phoenix Academy 1109 20th
(shares PHHS building — note address vs 2215 Court, same complex);
Adult Education 55 15th St Entrance F; district admin 2720 Riverside Dr.

Texture (estimated, uniform system): 1950s–60s one-storey red/
brown brick, flat roof, classroom ribbon windows to playground side,
small glazed entry + flagpole + name letters; Garfield gym remodel
2002 bond. Pre-1950 neighbourhood schools (Wilson/Garfield/Roosevelt
cores) may be two-storey brick with stone trim — verify per building
before using the one-storey template; this is the biggest
elementary-school unknown in the file.

Sources: en.wikipedia.org/wiki/Port_Huron_Area_School_District;
eseanetwork.org/ds/schools/h-d-crull-elementary-school;
phs.ss7.sharpschool.com/UserFiles/Servers/Server_14801/File/Superintendent/JamesCainEditorial-January2016.pdf

---

## 2. CITY / COUNTY / COURTS

### 2.1 Old City Hall + County Courthouse (demolished) — Huron Ave at McMorran
(approx 42.977, -82.424, estimated; McMorran site today)

- County seat moved St. Clair → Port Huron 1871 (legal fight from
  1866 vote; seat effective 1871-05-03). County first in school
  building; city offered a city hall large enough for courtroom +
  county offices, rent free.
- Built 1872–73, builder Stephen T. Probett, cost $31,440 (courthouse
  history); wings added 1896. Victorian brick civic block (postcard
  evidence), multi-storey, prominent tower/cupola in period views
  (estimated form — model from postcards/Sanborn, not generic).
- **Burned 1949-02-12** ("Fire Wrecks 77-Year-Old City Hall, County
  Offices", Feb 13 1949 paper); records largely lost — this fire is
  why many Military Road District builders/architects are unknown.
- Site passed to McMorran Authority 1957; McMorran Place built there
  1959–60. Era: solid 1873–1949, ghost/vacant 1949–59, McMorran after.
- Bell from 1872 courthouse now on lawn of 201 McMorran courthouse.

Sources: courthouses.co/us-states/m/michigan/st-clair-county/;
oldetownporthuron.com/oldetown_h.htm;
en.wikipedia.org/wiki/Military_Road_Historic_District

### 2.2 St. Clair County Courthouse — 201 McMorran Blvd at Fort St
(approx 42.978, -82.422, estimated)

- Built 1953–54, $2.3M, Moderne, architects Wyeth & Harman +
  Smith, Hinchman & Grylls. Three-storey (after expansion)
  buff brick, limestone front, concrete; faces south; landscaped
  grounds; murals/mosaic tile inside (interior only).
- 1980–82: $5M renovation/expansion — **third storey and east/west
  wings added** (Roy G. French Associates). Pre-1980 model must be
  lower/narrower — a real era massing switch, not just texture.
- Renovated again 2002 (exterior change not documented).
- Houses 31st Circuit, District and Probate courts. City shared
  space in a joint city-county building for c.30 years before MOC
  (SAH) — i.e. city offices were here c.1954–78 (bracketed).

Texture: pale buff brick + smooth limestone civic front, regular
punched windows in strict bays, flat/low roof behind parapet,
minimal signage, flag + 1872 bell on lawn. 1980 wings match material
but read as later, plainer bays (estimated).

Source: courthouses.co/us-states/m/michigan/st-clair-county/

### 2.3 Municipal Office Center (City Hall + Police) — 100 McMorran Blvd
(approx 42.979, -82.421, estimated; riverfront, east head of McMorran)

- 1975–78, architect Richard C. Cogley; opened/built 1978; 7 storeys,
  112,829 sq ft; on reclaimed riverbed/industrial wasteland cleared
  with federal grants (wastewater plant, Kiefer Park, seawall same
  programme). Nicknamed "Taj Mahal"; Brutalist, cf. Boston City Hall.
- Form (documented, SAH): cube-shaped administration building +
  low circular public-meeting-room structure, joined by entrance
  lobby; entrance plaza with fountain at McMorran Blvd terminus;
  parking garage beneath north/west plaza.
- Materials (documented): smooth hammer-finished **white Georgia
  marble + reflective glass** over cast concrete (tower/lobby);
  broken-faced textured white marble masonry + same glass (round
  meeting building). This is the most texture-distinctive public
  building in the city — do not brick it.
- Police HQ: ground floor of MOC (documented, city). Department
  founded 1881. No separate historic police station building was
  documented in sources viewed; pre-1978 police location is an
  open question (likely city hall/city-county building — bracketed
  guess, do not label).
- Future (do not model as built): listed for sale 2021 ($5M);
  voters approved sale 2023; Sep 2026 council approved $2M sale +
  $1M purchase of Woman's Life Building, 1338 Military St
  (Woman's Benefit Association HQ built 1915–17, state marker) as
  future city hall/police, due diligence, no move yet. Era label
  stays "Municipal Office Center / City Hall" through 2026.

Sources: sah-archipedia.org/buildings/MI-01-SC2;
porthuron.org/government/departments/port_huron_police_department/index.php;
themittendaily.com/stories/port-huron-womans-life-city-hall-1006.html

### 2.4 County Administration Building — 200 Grand River Ave
(coords 42.976761, -82.421535, documented in county listing)

- Built 1996–98 (courthouses.co county page; **bracketed** — single
  secondary source, no architect/material found). Donald Dodge
  Auditorium, Register of Deeds, commissioners, HR, planning.
- Texture (estimated): 1990s civic office, brick/stone-panel,
  punched windows, flat roof, modest entry canopy; verify by photo.
  Pre-1996 site use unknown — check aerials before back-dating.

### 2.5 Federal Building & U.S. Courthouse (old post office/customs) — 526 Water St
(coords 42.974722, -82.426111, documented; NRHP 1974)

- Authorised 1872; construction 1873–77, cornerstone 1874-10-08,
  occupied May 1877, $200,000; architect Alfred B. Mullett
  (Supervising Architect of the Treasury). Oldest federal building
  in Michigan still federally occupied. Renaissance Revival with
  Greek Revival influence.
- 1916: fountain in front replaced by war memorial.
- 1932–33: one-storey rear addition, $115,000, James A. Wetmore,
  materials/design match original, flat stone parapet.
- 1959–60: post office vacates (to 1300 Military, see companion
  file); first floor remodelled for Social Security. 1986–87:
  exterior restoration + copper roof, $1.15M. 2007–08: postal lobby
  restored. Courts 2nd floor, CBP/Marshals today.
- Texture (documented, GSA/SAH): 3 storeys; rusticated Sandusky
  limestone base, smooth light yellowish-brown Berea sandstone
  upper walls; N/S elevations 9 bays, E/W 5 bays; centred 3-bay
  pedimented pavilions; pilasters (Doric 1st, simplified Corinthian
  above), belt courses, bracketed/dentil cornice; rectangular
  1st/2nd windows, smaller square 3rd windows, flat stone arches
  with egg-and-dart; low-pitched roof, **octagonal cupola with
  copper-clad mansard roof + oval windows**. Signage era: post
  office/customs/court to 1959, federal offices/court after.

Sources: gsa.gov/node/162033; sah-archipedia.org/buildings/MI-01-SC1;
en.wikipedia.org/wiki/Federal_Building_(Port_Huron,_Michigan)

### 2.6 Post offices after 1959

- 1300 Military St: built late 1950s, operated c.1959–c.2010,
  demolished 2023–24 — full entry in research-old-post-office-powers.md
  (coords 42.970416, -82.424119 documented).
- Successor opened 2010 at 852 32nd St (per companion file).
  Texture (estimated): modern single-storey brick postal retail +
  dock, blue USPS signage; do not back-date before 2010.

---

## 3. LIBRARY / MUSEUM

### 3.1 Carnegie library → Port Huron Museum — 1115 6th St
(coords 42.97228, -82.42613 from marker 42°58.337′N 82°25.568′W, documented)

- Carnegie money secured 1902 ($40,000 gift; $45,000 total cost —
  both figures documented, gift vs cost, not a conflict);
  opened/dedicated 1904-05-26, Melvil Dewey keynote; architects
  Patton & Miller, Chicago; **Beaux-Arts, Indiana limestone-clad**.
- Public library 1904–67; museum of arts & history from 1968-05-03
  (slated for demolition, saved by volunteers); **rear addition
  1988**; Michigan historic marker 2006; upgrades funded 2016.
- Texture: pale limestone temple-front civic block, raised main
  floor, tall arched/rectangular windows in bays, classical cornice,
  low hipped/tiled roof behind parapet (roof detail estimated),
  broad entry stair. Signage: "Public Library" 1904–67,
  museum after; 1988 addition plainer, at rear only.

Sources: en.wikipedia.org/wiki/Carnegie_Center_(Port_Huron_Museum);
hmdb.org/m.asp?m=76105

### 3.2 St. Clair County Main Library — 210 McMorran Blvd
(approx 42.978, -82.423, estimated; government campus, across from court)

- County library system founded Dec 1917 (first in Michigan);
  Carnegie contract expired Apr 1964, temporary Fort Gratiot site;
  new downtown building **opened Nov 1967**, city + county libraries
  merged. 29,765 sq ft, three storeys (basement local history,
  adult/teen 1st, children/meeting 2nd).
- Texture: mid-century brick facade, large windows, flagpole,
  landscaping/benches (documented photo description); flat roof,
  regular window bays (estimated). No major addition documented.

Sources: stclaircountylibrary.org/locations/list/main_library;
stclaircountylibrary.org/content/download/6477/114665/version/2/file/Summer+Reading+Passport+2023.pdf

---

## 4. FIRE / POLICE / ARENA

### 4.1 Fire stations

- Volunteer dept 1853; first steam engine housed 1867; Eagle Hose
  Co. 1860s; Sixth Ward Hose Co. organised 1875-10-20; salaried
  part-time 1877; full-time 1901; horse-drawn to 1913, first motor
  apparatus 1913; Engine Cos. 1–2 + North End No. 3 by 1900s,
  Hose Co. No. 4 South Park added c.1907. Historic hose-house
  addresses/materials **not documented** in sources viewed —
  Sanborn sheets + city directories required; model early stations
  only as small brick/frame hose houses with a single arched
  apparatus door + hose tower (estimated type, unlabelled).
- Central Fire Station, 515 River St: built 1960 on ruins of a
  six-storey brewery (brewery footings reused), Black River bank
  west of downtown; settling/foundation failure; replaced 2024.
  Texture (estimated): low mid-century brick/CMU, wide apparatus
  bays with sectional doors, flat roof, small office windows.
- Station 3, 1914 Sanborn St (north end) and Station 4, 3114 24th St
  (south end): operating 2021, ages not documented; Station 4
  operations combined into new No. 1. Estimated same mid-century
  brick bay-door type; date from aerials before labelling.
- Fire Station No. 1, 1400 10th St at Chestnut (former White Park
  School playground): $10.3M, 20,000 sq ft, six-bay single-deep
  drive-through, c.19 months construction, completed/opened 2024
  (expected Mar 2024). Texture: contemporary brick/stone civic,
  full-height glazed bay doors, training tower element (estimated
  detail), "Port Huron Fire" signage. Era switch 2024 only.

Sources: porthuron.org/government/departments/fire_department/department_history.php;
fireapparatusmagazine.com/the-fire-station/the-station-articles/port-huron-mi-fd-moves-into-new-10-3m-fire-station-no-1/;
thekeelph.com/number-one-fire-station/

### 4.2 Police — see §2.3 (MOC ground floor from 1978). Sheriff/county
jail and court security are county functions at the courthouse
campus; no separate historic city police building documented here.

### 4.3 McMorran Place (arena/theatre/pavilion) — 701 McMorran Blvd
(approx 42.977, -82.424, estimated; old city hall site)

- McMorran Foundation 1944 (Emma McMorran Murphy, Clara McMorran
  MacKenzie, Andrew J. Murphy); $1.2M auditorium offer 1955;
  total gifts $3.5M; groundbreaking 1958-08-24; **opened 1960-01-21**;
  architect Alden B. Dow. (Military Road district summary says
  auditorium built 1958–59 — construction vs opening, not a conflict.)
- Complex: 1,157-seat theatre (1,135 in current venue copy; 1,169 in
  SAH — capacity conflict §8, exterior unaffected), main arena
  (hockey 2,200–3,400 by era/source, concerts 4,800; floor 85×185 ft),
  pavilion 25,000 sq ft.
- **1964 junior arena; 1965 arena tower** — slender 150-ft octagonal
  tower marking pavilion/arena entrance (documented, SAH). Tower
  must NOT appear in 1960–64 era.
- 2016: pavilion sold to SC4 for $1, renovated, reopened Oct 2016
  as SC4 Fieldhouse (signage switch). 2019: 3,000 seats donated from
  Palace of Auburn Hills (interior).
- Texture (documented, SAH): large rectilinear **light orangish-red
  brick** complex; Huron Ave facade fronted by **limestone memorial
  wall** with giant gold anodised-aluminium sunburst clock (22-ft
  diameter) centred; Marshall Fredericks Night and Day sculptures
  over a pool/fountain before the wall; broad low auditorium mass +
  taller arena volume behind. Signage "McMorran" + theatre/arena
  entrances; Prowlers home ice in modern era (hockey references only
  in BLUE WATER, real name fine in Time Machine).

Sources: sah-archipedia.org/buildings/MI-01-SC3;
en.wikipedia.org/wiki/McMorran_Place; mcmorran.com/about

---

## 5. SC4 — St. Clair County Community College, downtown campus
(25–29 acres, Erie/Huron/riverfront; approx 42.980, -82.424, estimated)

Founded 1923-06-11 as Port Huron Junior College (Michigan's second-
oldest community college); classes first in PHHS auditorium, by 1928
in Ladies of the Maccabees building on Huron Ave (Greek/Roman
inspired, then 12 years old → built c.1916, bracketed) until 1957;
county district vote 1967-06-12, SC4 name from 1967/68.

- **Main Building, 323 Erie St** = 1908 PHHS (see §1.1), 4 storeys,
  admin/classrooms/faculty. Texture (estimated from type + photos
  to verify): red-brown brick, stone trim, regular tall classroom
  sash windows in strict bays, classical entry, flat/low roof with
  cornice; 1925 addition matching brick. Signage: high school to
  1957, junior college/SC4 after. Michigan State Historic Site
  designation 1988-12-15 attaches to PHHS history (Wikipedia infobox).
- **North Building**: acquired 1963, gymnasium/athletics/faculty.
  Original build date/use not documented in sources viewed.
- **Clara E. Mackenzie Building** (library-science): announced 1963
  (Murphy gift), opened in the 1960s, c.80,000 sq ft, science labs/
  lecture hall/greenhouse; named for Clara McKenzie. Exact opening
  year bracketed 1964–69 — a 1969 yearbook already calls it "new".
- **A.J. Theisen Building**: opened 1960s; classrooms/computer labs;
  later Health Sciences renovation (2010s, $9.8M project).
- **College Center + Fine Arts Building**: opened 1970s; library
  (Learning Resource Center moved into expanded College Center
  2006), cafe, Fine Arts Theatre/galleries/studios.
- **Applied Technology Center**: early 1980s. Citizens First
  Michigan Technical Education Center (M-TEC) also on campus list.
- **2010s**: Health Sciences Building, college housing (Huron St
  residence hall), SC4 Fieldhouse (ex-McMorran pavilion, 2016),
  Experience Center (opened fall 2018, 10,000 sq ft), Challenger
  Learning Center.
- Texture by decade (estimated): 1960s brick + ribbon/punched
  windows, flat roofs; 1970s larger brick masses, fewer/smaller
  windows, theatre fly volume; 2010s glass/metal-panel entries and
  signage ("SC4" branding is modern — pre-1967 signage must read
  Port Huron Junior College, and no SC4 buildings before their
  decade brackets above).

Sources: sc4.edu/news/sc4-celebrates-official-100th-birthday-june-11/;
catalog.sc4.edu/content.php?catoid=3&navoid=322;
thekeelph.com/sc4-history/; thekeelph.com/historical-architecture/

---

## 6. CHURCHES (public-facing, notable)

- **Grace Episcopal, 1213 6th St** (approx 42.973, -82.427, est.):
  congregation 1839/40; frame churches 1841 (Huron/Butler) and 1854
  (Wall/6th, brown-painted frame); present **Gothic Revival stone**
  church cornerstone 1889, completed 1891, $27,000, P.C. Floeter &
  Co. (Bay City); Lake Erie limestone foundation/walls + bluestone
  from Pointe aux Barques; T-shaped; Goulden Memorial Chapel
  1909–11 (ded. Apr 1912, George Harvey); Chapel of Holy Innocents
  1977; state historic site 1991. Texture: grey/tan rough stone,
  steep slate roof, lancet stained-glass windows, buttresses, tower.
- **First Presbyterian, 811 Wall St**: organised 1868; Broad/Merchant
  church ded. 1871; present building constructed 1895 after 1887
  denominational split. Material not documented in sources viewed —
  estimated brick/stone Romanesque/Gothic revival, verify by photo.
- **St. Joseph Catholic (Holy Trinity), 1331 7th St** at Chestnut:
  society 1888, school/church combo 1890 on SW corner; present
  church NW corner, cornerstone 1922, built 1922–23, dedicated
  1923-03-18 (one source Mar 17 — conflict §8), Donaldson & Meier
  (Detroit), **Romanesque Revival, Latin-cross plan, red brick**,
  richly patterned gabled front, twin towers, rose window, arched
  entrances, porte-cochère. Texture documented in outline above.
  Note: Sanborn House/temporary HS site is given as present
  St. Joseph site — era label on that parcel switches 1906–08 school
  use, church from 1923.
- **St. Mary Catholic, 1505 Ballentine St**: parish formed 1946;
  present church cornerstone 1956-07-22, dedicated 1956-10-07;
  distinctive glued-laminated timber V-arches (9 spans, Unit
  Structures, Peshtigo) — interior structure; exterior estimated
  mid-century brick, low pitched roof, tall narrow windows, modest
  tower/cross. Do not model before 1956.
- **First Baptist, Erie Square**: Michigan historic site listed 1971,
  demolished (date not in sources viewed) — include only with a
  demolished-era bracket from Sanborn/aerials.
- Others on state list (addresses documented, dates not viewed):
  Gratiot Park United Methodist 2503 Cherry St; Saint Johannes
  Evangelische Kirche 710 Pine St at 7th; Trinity Evangelical
  Lutheran 1517 10th St. Texture estimated brick Gothic/vernacular;
  date each from Sanborn presence before labelling.

Sources: oldetownporthuron.com/houses/grace%20episcopal.htm;
michiganstainedglass.org/month/month.php/month=08&year=2007/;
oldetownporthuron.com/houses/st%20joseph.htm;
churchpages.net/first-presbyterian-church-port-huron-michigan-64480;
en.wikipedia.org/wiki/List_of_Michigan_State_Historic_Sites_in_St._Clair_County

---

## 7. Texture palette summary (for facade overrides)

- 1870s federal/civic stone: buff/yellow-brown sandstone + limestone
  base, copper mansard/cupola (Federal Bldg only — unique).
- 1870s–1900s brick civic/school/church: red brick, stone lintels,
  tall sash/lancet windows, steep or corniced roofs.
- 1904 Carnegie: pale Indiana limestone, Beaux-Arts (unique pale).
- 1920s Romanesque church/school addition: darker red brick, round
  arches, patterned gable (St. Joseph).
- 1950s schools/courthouse/fire/library: buff-to-red brick, flat
  roof, ribbon or punched windows, aluminium mullions, minimal trim.
- 1960 McMorran: orangish-red brick + limestone memorial wall +
  gold sunburst clock + 1965 octagonal tower.
- 1960s Northern/SC4: plainer brick, flat roof, regular bays.
- 1978 MOC: white marble + reflective glass cube + round drum
  (unique — never brick).
- 1990s–2000s additions (PHHS 1992, PACs 2005, county admin):
  matching brick, larger glazing, taller blank volumes for PACs.
- 2010s–24 (STEAM, SC4 housing/Experience, Fire No. 1): glass/metal
  panel accents, contemporary signage.

## 8. Conflicts / open questions (flagged, not resolved)

1. PHHS 1874 building fire date: May 29 vs May 26, 1906 (yearbooks).
2. PHHS Court St construction: started 1955 vs under construction
   1954/completed 1956; occupied Jan 1957 is consistent — use 1957.
3. Northern opening: Jan vs Feb 1965; principal "since opening in
   1964" in one yearbook (likely appointment year) — use 1965.
4. McMorran theatre capacity 1,135 / 1,157 / 1,169 by source;
   arena hockey capacity 2,200 / 2,450 / 3,400 by era/source.
   Exterior modelling unaffected.
5. St. Joseph dedication Mar 17 vs Mar 18, 1923.
6. County Administration Building 1996–98 rests on one secondary
   source; architect/material unverified.
7. Build years unknown: Central/Holland Woods/Fort Gratiot/Chippewa
   middle schools; most elementary cores; Washington Junior High;
   fire Stations 3/4 and all pre-1960 hose houses; pre-1978 police
   HQ; SC4 North Building origin; exact Mackenzie/Theisen opening
   years; PHHS post-2005 exterior phases. Next sources, in order:
   Sanborn 1911/1950 sheets, historic aerials, city directories,
   district/city facilities assessments, Times Herald via Library
   of Michigan eCard (the maintainer's credential, not held here).
8. Approximate coordinates marked "estimated" are neighbourhood-
   level only; build pass must snap to existing footprint centroids.

## 9. Source list (URLs as retrieved)

- https://en.wikipedia.org/wiki/Port_Huron_High_School
- https://en.wikipedia.org/wiki/Port_Huron_Northern_High_School
- https://en.wikipedia.org/wiki/Port_Huron_Area_School_District
- https://en.wikipedia.org/wiki/McMorran_Place
- https://en.wikipedia.org/wiki/Carnegie_Center_(Port_Huron_Museum)
- https://en.wikipedia.org/wiki/Federal_Building_(Port_Huron,_Michigan)
- https://en.wikipedia.org/wiki/Military_Road_Historic_District
- https://en.wikipedia.org/wiki/List_of_Michigan_State_Historic_Sites_in_St._Clair_County
- https://www.gsa.gov/node/162033
- https://sah-archipedia.org/buildings/MI-01-SC1
- https://sah-archipedia.org/buildings/MI-01-SC2
- https://sah-archipedia.org/buildings/MI-01-SC3
- https://courthouses.co/us-states/m/michigan/st-clair-county/
- https://phsphhs.ss7.sharpschool.com/phhs_quicklinks/history
- https://archive.org/stream/PortHuronHigh1968.2/PortHuronHigh1968.2_djvu.txt
- https://archive.org/stream/PortHuronHigh1976/PortHuronHigh1976_djvu.txt
- https://archive.org/stream/PortHuronHigh1993/PortHuronHigh1993_djvu.txt
- https://archive.org/stream/PortHuronNorthern1966/PortHuronNorthern1966_djvu.txt
- https://treas-secure.state.mi.us/apps/findschoolbondelectinfo.asp?countyname=74&schooldistrictname=74010
- https://www.tmp-architecture.com/project/port-huron-northern/
- https://kibbe.com/port-huron-northern-high-school-port-huron-mi/
- https://sc4.edu/news/sc4-celebrates-official-100th-birthday-june-11/
- https://catalog.sc4.edu/content.php?catoid=3&navoid=322
- https://thekeelph.com/sc4-history/
- https://www.hmdb.org/m.asp?m=76105
- https://stclaircountylibrary.org/locations/list/main_library
- https://www.porthuron.org/government/departments/fire_department/department_history.php
- https://www.fireapparatusmagazine.com/the-fire-station/the-station-articles/port-huron-mi-fd-moves-into-new-10-3m-fire-station-no-1/
- https://thekeelph.com/number-one-fire-station/
- https://www.porthuron.org/government/departments/port_huron_police_department/index.php
- https://www.mcmorran.com/about
- https://www.oldetownporthuron.com/oldetown_h.htm
- https://www.oldetownporthuron.com/houses/grace%20episcopal.htm
- https://www.oldetownporthuron.com/houses/st%20joseph.htm
- https://ldsgenealogy.com/MI/St-Clair-County-Map-Records.htm
