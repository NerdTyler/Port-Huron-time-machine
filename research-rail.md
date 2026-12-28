# Port Huron / Sarnia railroad research — Time Machine rail slice

the maintainer order: "railroad as well". Research only, 2026-12-23. No code edits.

**Confidence key:** **[verified]** = primary/official or multiple concordant sources;
**[sourced]** = single credible secondary source; **[estimate]** = labeled inference for
animation, not a fact; **[conflict]** = sources disagree, both values given.
Era slider currently runs 1850–2026, so pre-1859 = no railroad at all in the bbox.

---

## 0. TL;DR for implementation

1. One dominant through route: **CN Flint Subdivision (west) → St. Clair Tunnel →
   CN Strathroy Subdivision (east, Sarnia yard → London/Toronto)**. This is the train
   the maintainer will actually see/hear. Animate this first, both directions, long modern
   manifests + double-stack intermodal + autoracks through the tunnel portals.
2. Second: **Amtrak Blue Water** daily round trip terminating at the 16th St station
   (overnight layover there), and **VIA** daily round trip terminating at Sarnia's
   1891 Tunnel Station. Short passenger consists, timetable-anchored.
3. Third: **Paper Spur local** (LSRC since 2018) over the 1929 Scherzer bascule to
   Dunn/Domtar waterfront — the only train that interacts with a movable bridge.
4. Fourth: locals — CSX south on the old Port Huron & Detroit to Marysville/St. Clair,
   CSX Sarnia south toward Wallaceburg, CN St. Clair (Chemical Valley) spur south
   from Sarnia. Short cuts, slow, tank-car heavy.
5. Yards should be **static car cuts + one slow switcher each** (Sarnia A/C yard,
   Tunnel Yard Port Huron, VIP Rail south Sarnia), not simulated classification.
6. Era swaps that matter visually: ferry (pre-1891) → steam + tunnel electrics
   (1908–1958, catenary + box-cab electrics at portals) → diesel streamliner era
   (3 Chicago–Toronto round trips/day into the 1960s) → 1971–74 passenger gap →
   Turboliner/Amfleet Blue Water → International through tunnel 1982–2004 →
   modern double-stack (only possible after 1994 tunnel).
7. **Data warning first:** the shipped `osm.json` rail array double-counts ~128 ways
   (58 km). Dedupe before building any track graph or rendering ballast, or the
   Sarnia/CSX side will draw double track everywhere. Detail in §9.

---

## 1. The lines, both sides

### 1.1 CN / Grand Trunk Western — the main line [verified]

- **Flint Subdivision** (Battle Creek–Port Huron, ~159 mi): ex-Grand Trunk Western,
  Chicago–Port Huron main. Enters bbox from the west, runs through Tunnel Yard /
  Tappan Junction, dives into the tunnel approach east of 16th St. Amtrak Blue Water
  + CN freight + a daily CSX trackage-rights movement share it.
- **Strathroy Subdivision** (London–Sarnia–Port Huron, Mile 0.0 London to 61.7
  Port Huron, joining Flint Sub at its MP 334.2): ex-Grand Trunk / Great Western.
  East of the tunnel it passes Sarnia station + Sarnia Yard, then east out of bbox
  toward London/Toronto. VIA passenger + CN freight. OSM `maxspeed` tags in data:
  45 mph through Sarnia/yard zone, 80 mph at the east bbox edge.
- **Mount Clemens Subdivision** (West Detroit–Port Huron): the *original* 1859
  Grand Trunk line (Chicago, Detroit & Canada Grand Trunk Junction Ry, opened
  21 Nov 1859 — first railroad in Port Huron; Edison worked it as a newsboy/
  telegrapher era line). In the bbox its surviving north end is the **Paper Spur /
  HR Track**: Tappan/Tunnel Yard north across the Black River Scherzer bridge,
  along the St. Clair River boardwalk under the Blue Water Bridge to Dunn Paper
  (site of original GT car shops + ferry slip). CN local L524 ran it until
  10 June 2018; **Lake State Railway (LSRC) leased MP 55.8–59.7 (3.9 mi) from
  11 June 2018**, GTW/CN retaining Black River drawbridge responsibility
  [verified, STB FD 36179]. Domtar closed 2021, Dunn 2022; LSRC said it would
  keep/develop service; former Domtar sold 2025 to Legacy Paper Group to restart
  one machine [sourced]. Treat modern Paper Spur frequency as **occasional/
  as-needed [estimate]**, not daily, until the maintainer confirms what he sees.
- Southward Mount Clemens Sub main (to Detroit via Richmond/Mount Clemens) leaves
  the bbox to the southwest; the Port Huron end was progressively severed from
  direct connection (Michigan St overpass era) so the Paper Spur is operationally
  a branch off Tunnel Yard [sourced].

### 1.2 CSX / Pere Marquette [verified/sourced]

Two separate CSX presences — do not merge them:

- **Michigan side — CSX Port Huron Subdivision** (today Port Huron–Marine City
  stub): this is **not** Pere Marquette trackage originally; it is the
  **Port Huron & Detroit Railroad** (Port Huron & Southern 1901 to Marysville;
  extended to Marine City 1918, 19.1 mi; Duffy family owned 1922–1984; sold to
  C&O Dec 1984 → CSX). Leaves bbox south along the river (Marysville ethanol/
  NGL, St. Clair transload/plastics/LPG customers). CSX reaches it via trackage
  rights over CN Flint Sub from Flint (daily H710/H711-type movement [sourced,
  railfan-grade]) — i.e. a CSX-painted train on CN track through Port Huron is
  prototypical.
- **Ontario side — CSX Sarnia Subdivision** (Chatham–Sarnia): ex-Erie & Huron Ry
  (1880s) → Pere Marquette → C&O (1947) → Chessie → CSX. Enters bbox from the
  south along the river/Chemical Valley to CSX's Sarnia yard/office (1929 PM
  depot on Clifford St; 1910 Erie & Huron roundhouse remains). Since the
  **30 Jan 2006 CN–CSX haulage agreement**, CN hauls CSX Sarnia traffic to/from
  Buffalo/Toledo; CSX itself keeps local switching (up to ~2 jobs/day, 2 GP40-3s
  in 2025 [sourced]) serving Imperial/Suncor/Shell/Arlanxeo/CF etc. The line
  south of Wallaceburg was sold off (2013/2020) — in-bbox it is a local/industrial
  railroad, not a through route. **No CSX train crosses the tunnel under its own
  power in the modern era** [sourced] — its cars cross in CN trains.
- **Historic Pere Marquette in Port Huron proper:** PM reached Port Huron from
  Saginaw/Thumb (Port Huron & Northwestern narrow gauge, bought 1889, standard-
  gauged) and from the south; downtown **Court Street Yard** along the St. Clair
  River, reached over the Black River Abt bascule at the river mouth (§6);
  roundhouse at 16th St overlooking the tunnel entrance (closed 1975, demolished
  1978; 90-ft turntable preserved at Mayville 1999); brick depot at end of Water
  St south of the drawbridge, long used by CSX. 1909 agreement let PM use GTW
  depot + tunnel to Canada. Track north of the Abt bridge abandoned 1975 — that
  is what killed the bridge's purpose. The PM Thumb lines (to Croswell/Port Austin,
  to Saginaw/Brown City) are **outside/at the edge of the bbox** and were abandoned
  (Croswell–Port Huron 1972) or sold to Huron & Eastern (1986/1998); do not draw a
  modern PM main line north out of Port Huron.

### 1.3 Sarnia-side CN spurs [verified/sourced]

- **Point Edward Spur:** waterfront north from Sarnia yard area to Point Edward —
  remnant of the Grand Trunk's original Point Edward terminus/ferry docks (§2).
  Industrial/local only today.
- **St. Clair Spur / St. Clair River Industrial Spur:** ~14.2 mi single track
  Sarnia → Courtright through Chemical Valley (Corunna/Mooretown), serving
  Imperial, NOVA, CF, ethanol, plastics, fertilizer. 2012 court evidence: ~4 CN +
  2 CSX trains/day used it then [verified as of 2012]. Leaves bbox south.
- **Sarnia Farm Track:** short industrial trackage south of the yard (OSM name
  only; function not independently verified — label as industrial spur).
- **VIP Rail** (private terminal, 300 Kenny St, south Sarnia): railcar storage/
  switching/transload/cleaning for Chemical Valley, >950–2,150 spots after 2026
  expansion [sourced]. Explains the dense yard grid in the data at x≈2.8–4.0 km.
  Static tank-car storage is the correct visual.

### 1.4 Interurban / streetcar (era dressing, optional) [sourced]

Rapid Railway / Detroit & Port Huron Shore Line interurban (Detroit–Mount
Clemens–Algonac–Marine City–St. Clair–Port Huron, river route) + Port Huron city
streetcars to the Tunnel Station: electric cars ~1900/01–**13 Jan 1930**
(interurban) and Jan 1930 (city cars). If the era slider ever gets a 1900–1930
street-level pass, this is a visible overhead-wire layer on Military/Gratiot/
river roads — but it is **not in the OSM rail array** and should be a separate,
explicitly-labeled historic overlay, not inferred from current track.

---

## 2. St. Clair Tunnel — verified dates

| Item | Value | Confidence |
|---|---|---|
| First tunnel opened | **1891** (first engine through 9 Apr 1891; formally opened Sept 1891; first freight 24 Oct 1891; last GT ferry train 7 Dec 1891) | [verified] |
| First tunnel size | 6,025 ft (1,836 m) portal-to-portal, 19 ft 10 in (6.05 m) bore, single track; river only ~2,290 ft wide — most of length is approaches at ~2% grade | [verified] |
| Significance | First full-size subaqueous rail tunnel in North America; first international underwater tunnel | [verified] |
| Electrification | Catenary by 1907; electric locos in regular service **17 May 1908** (first electric freight 20 Feb 1908) after 10 asphyxiation deaths 1892–1904; six Baldwin-Westinghouse 65-ton box-cabs (3,300 V AC), +3 in 1927; 20–30 mph; ~1,000-ton trains | [verified] |
| De-electrification | Electrics retired **1958** (last run 28 Sept 1958), scrapped 1959; diesels run through thereafter; ventilation fans added | [verified] |
| Why replaced | Post-WWII cars outgrew bore: hi-cube boxcars, autoracks, intermodal, chemical tankers had to go by **rail ferry/barge** (PM 10 / PM 12 → *St. Clair*) until the new tunnel | [verified] |
| Second tunnel | Construction from 1993 (TBM "Excalibore", driven Canadian→US side, ~30 m north of old bore); **opened to traffic 1994**; dedicated 5 May 1995; 6,129 ft (1,868 m), 27 ft 6 in (8.4 m) bore — double-stack + multilevel autorack capable | [verified; 1994 operation vs 1995 dedication explains both years in sources — use 1994 for era switch] |
| Name | Renamed **Paul M. Tellier Tunnel** Nov/Dec 2004 for CN president Paul Tellier | [verified] |
| Old bore fate | Sealed 1994/95; still exists underground, NRHP-listed (ref 70000684) | [verified] |
| Modern traffic | **~18 freight trains/day** and ~125M gross tons/yr at time of 2019 TSB investigation; 2.0–2.1% grades; Class 4 single main track | [verified, 2019] |
| 2019 derailment (context, not animation) | 28 June 2019, CN M38331-27: 140 cars, 9,541 ft, 15,674 tons, 2+1 DP locos, 44 mph in tunnel; 45 cars + DP loco derailed, sulphuric acid release; tunnel closed ~12 days | [verified, TSB R19T0107] |

**Ferry era (pre-1891 + oversize after):** Great Western reached Sarnia (Cromwell
St) Dec 1858; Grand Trunk reached Point Edward Nov 1859 (largest station west of
Toronto, ferry docks, immigration sheds). Cars crossed by rail ferry, passengers
by separate ferry — passengers never crossed in coaches. After GT+GW amalgamation
1882 all cross-river rail traffic concentrated at Point Edward; tunnel shifted
everything to Sarnia in 1891 and Point Edward collapsed as a rail town (pop.
2,000→780 by 1901). PM/C&O car ferry Port Huron–Sarnia ran 1903–1933, reopened
1950 (Dow Sarnia traffic), dock abandoned **1994**. So: **a car-ferry/barge with
railcars on deck is correct for 1859–1891 (main event) and as an occasional
oversize move 1950–1994** [verified/sourced].

**Portal geography for the scene:** US portal in the cut east of 16th St (visible
from 10th St area), approach descending eastward; Canadian portal south Sarnia
west of the yard/station. In data (§9) both bores are present as geometry: active
Tellier bore (Strathroy Sub, `tunnel=yes`, layer −1, 1,871 m) and abandoned 1891
bore (1,835 m, `railway=abandoned`, NRHP tags) — plus an untagged duplicate of
the old bore. Render: two portal faces ~30 m apart; pre-1994 trains use the south
(old) bore, post-1994 the north (new) bore; never show a train inside the river —
fade/hide between portals, keep headlight glow + sound if audio exists.

---

## 3. Yards

| Yard | Side | Role / size | Confidence |
|---|---|---|---|
| **Sarnia Yard (CN)** | ON | Largest flat switching yard in CN's Great Lakes District; ~30 trains/day incl. through/terminating/originating; 1,600-car capacity, ~1,100 cars/day worked; A-Yard ~47 tracks (classification) + C-Yard ~30 tracks (industrial hub), tower-controlled; petrochemical/fertilizer/LPG/acid traffic. Immediately east of tunnel, Strathroy MP 57.2 | [verified/sourced: TSB 2011, Sarnia-Lambton] |
| **Tunnel Yard / Tappan (CN/GTW)** | MI | Port Huron staging/interchange + border processing; acts as extension of Sarnia Yard; ex-GTW car shops (1882 Fort Gratiot site, burned 1913, rebuilt 1918 on 55 acres at Griswold/32nd, closed 1995, demolished after 2001), roundhouse demolished 1964, coaling tower demolished 1976 | [sourced] |
| **CSX Sarnia yard** | ON | Clifford St, ex-PM; small local yard + 1929 depot office + 1910 roundhouse remnant; 2 locos | [sourced] |
| **CSX Port Huron yard (ex-PM)** | MI | Water St / Court St area + 16th St roundhouse site; much reduced; property sold, depot preservation promised [2012-era source — recheck before labeling present-day] | [sourced, dated] |
| **PH&D yard** | MI | Alongside Tunnel Yard, 6-bay roundhouse near 32nd St (standing 2003) | [sourced, dated] |
| **VIP Rail Sarnia** | ON | Private storage/switching terminal, §1.3 | [sourced] |
| Point Edward yards | ON | GT yards replaced by Sarnia yards by ~1899; tracks Point Edward–Blackwell lifted 1938 | [sourced] |

Animation: Sarnia yard gets parked cuts (tank cars dominant) + 1 switcher shoving
a cut at walking speed on the lead; Tunnel Yard gets staged through-train cuts +
Amtrak overnight set; everywhere else static cars only. A full classification sim
would be invisible at diorama scale and wrong in detail.

---

## 4. Stations & passenger service

### 4.1 Port Huron station / Amtrak Blue Water [verified]

- Historic GTW Tunnel Depot (south Port Huron, near tunnel approach) served
  Chicago–Toronto/Montreal trains; demolished 1975 [sourced]. Fort Gratiot/
  Edison depot (1859-era, north end, now Thomas Edison Depot Museum) is the
  *original* GT station on the Paper Spur — heritage building, not a working
  station in any modern era.
- Amtrak service began **13/15 Sept 1974** (sources differ by 2 days — label
  Sept 1974) as *Blue Water* (→ *Blue Water Limited* 1975), new Port Huron station
  at **2223 16th St** (current small AmStation-prototype building opened 1979
  [sourced]); Turboliners 1976–81, then Amfleet/conventional; today Charger +
  Venture sets, pull-pull, overnight layover/servicing at Port Huron.
- **1982–2004:** extended through tunnel to Toronto as *International (Limited)*,
  jointly Amtrak/VIA; Port Huron an intermediate stop, trains backed in/out of
  the station track to reach the tunnel, customs at Port Huron. Cut back
  25 Apr 2004 (post-9/11 border delays) — *Blue Water* name/terminus restored.
- **Today: 1 round trip/day** (364 eastbound arriving late evening, 365 westbound
  departing early morning). That overnight parked train at 16th St is a
  present-day landmark — always show it there overnight.

### 4.2 Sarnia station / VIA [verified]

- **Sarnia Tunnel Station, 125 Green St, built 1891** (Joseph Hobson, Gothic
  Revival), Canadian terminus/maintenance depot for the tunnel, major immigration
  transfer point; heritage-designated 1994/95. Still VIA's western terminus:
  **1 round trip/day to Toronto** (84 dep. ~08:40, 87 arr. ~22:20) via London/
  Kitchener. Pre-1891 passenger focus was Point Edward (GT) / Cromwell St (GW).

### 4.3 Historic named trains through the tunnel [verified/sourced]

- *International Limited* (1900–1907, 1919–1971): Chicago–Port Huron–Toronto–
  Montreal overnight; 1940s consist ~3 sleepers + buffet-lounge + diner + 3+
  coaches. Cut to Port Huron June 1970, gone 1971.
- *Maple Leaf* / *Inter-City Limited* / *La Salle*: daytime Chicago–Toronto
  counterparts; **until 1964 three daily Chicago–Toronto round trips** on GTW/CN
  through Port Huron/Sarnia. *Maple Leaf* last ran 30 Apr 1971.
- Detroit–Port Huron locals (Mount Clemens Sub) and Detroit–Muskegon trains via
  Durand filled out GTW service; last GTW steam passenger run in the US was
  Detroit–Durand local No. 21, 27 Mar 1960 (§5).
- **Pere Marquette passenger:** Port Huron–Port Austin Thumb locals (2/day in
  ~1910s, 27 mi Croswell–Port Huron carded 1 hr; daily mixed by Depression;
  ended during 1930s [sourced]) and Port Huron–Saginaw service; PM's famous
  streamliners (*Pere Marquette*, 1946, E7 + 7 cars) ran Detroit–Grand Rapids/
  Chicago, **not** Port Huron — do not put a yellow/blue streamliner in Port
  Huron. PM Ontario passenger (Sarnia–Erieau etc.) was minor and gone well
  before C&O merger era ended it systemwide in stages (1955 Ontario [sourced]).
- **1971–1974: no passenger trains at Port Huron at all** (Amtrak Day gap).
  Era slider must show an empty station then — a good honesty check.

---

## 5. Steam → electric → diesel, locally

| Date | Change | Confidence |
|---|---|---|
| 1858/59–1908 | Steam everywhere; tunnel worked by special coke/anthracite camelback 0-10-0s (Baldwin 1891) | [verified] |
| 1908–1958 | **Tunnel electrics** haul *all* trains (passenger + freight) through bore; road steam/diesel power swapped at portals. Catenary over ~4 mi of approaches | [verified] |
| 1945 | Port Huron & Detroit fully dieselized — claimed first Michigan railroad to do so; 660-hp switchers | [sourced] |
| 1946–47 | PM diesel streamliners (elsewhere); PM merged into C&O 1947 | [verified] |
| 1948 | GTW first mainline road diesels (EMD F3A); GP9s 1954 | [sourced] |
| Apr 1957 | GTW **main line dieselized** (Flint Sub through Port Huron) | [sourced] |
| Sept 1958 | Tunnel de-electrified; diesel road power runs through; CN/GTW power begins running through (previously swapped) | [verified] |
| 27 Mar 1960 | Last scheduled steam passenger train in US (GTW Detroit–Durand); steam freight ends 1960 (No. 6327 last steam in Port Huron [sourced]); last GTW steam on roster 1961 (excursions) | [verified/sourced] |
| 1970s–90s | GTW identity folded into CN (1991 CN North America, 1996 submerged); Alco switchers linger at Port Huron into 1970s | [sourced] |

Visual rule: **steam locos never enter the tunnel 1908–1958** — box-cab electrics
(2–4 units on freight, 1–2 on passenger) take the train through while the road
engine waits. Pre-1908, tunnel steam switchers; post-1958, road diesels through.

---

## 6. Black River rail bridges

(Full detail in `research-bridges.md` §1d/1e — summary here, do not re-derive.)

- **GTW/CN Scherzer rolling-lift bascule, 1929** (Paper Spur, river mile 1.56):
  single-leaf through plate girder, 150 ft movable span / 330 ft structure.
  **Normally RAISED in boating season (Apr–Oct), lowered only for a train;
  down in winter.** Crew-operated: conductor lowers, walks across, train follows
  [sourced]. Animation sequence: bridge down → gates/flashers → LSRC local crosses
  at walking speed → bridge back up. Default pose raised in summer is the
  single most recognizable rail behavior in the scene.
- **Pere Marquette Abt bascule, 1931–2023** (river mouth, mile 0.09): Warren
  through-truss leaf, 173 ft main span. Operating 1931–1975; locked raised
  1975 [conflict: 1980 in one source]–2023; **demolished April 2023**.
  Era rule: pre-1975 it lowers for PM/C&O trains to Court St Yard; 1975–2023
  permanent raised-truss landmark (the maintainer grew up with this silhouette);
  **2023+ must not exist**. Absent from OSM data — correct for present day,
  must be hand-placed for historic eras (position estimate only, ~42.974,-82.420).
- Flint Sub fixed rail bridge(s) upstream/southwest (42.9614,-82.4521, 4 parallel
  ways in bridge census): fixed deck, do not animate [sourced].

---

## 7. Modern freight — what actually moves

Through the tunnel (CN, ~18/day 2019 [verified]): Toronto–Chicago corridor
manifests (M382/M383-type, incl. CSX haulage cars), intermodal double-stack
(Z/Q symbols), autorack/automotive priority (E symbols, Flint/Lansing/Flat Rock
auto plants), grain/potash as-needed, chemical tank cars to/from Sarnia. Typical
modern consist anchors: 100–140 cars, 8,000–9,500+ ft, 2–3 locos incl. mid-train
distributed power, mixed manifest with autorack blocks + tank cars + covered
hoppers + gondolas (the 2019 derailment train is a documented specimen).
Locos: CN GE/EMD road power (ES44/ET44, SD70M-2, Dash-9), GTW-painted survivors
rare by now [estimate].

Local/industrial: Chemical Valley tank cars (sulphuric acid, LPG, ethylene/
polyethylene pellets in covered hoppers, caustic, ethanol), fertilizer, plastics;
Marysville ethanol + NGL tank cars; paper boxcars on Paper Spur (historic/
restarting); grain covered hoppers on CSX Sarnia south.

**Not prototypical:** coal unit trains as a daily tunnel staple, passenger cars
in tunnel post-2004, CSX road power through tunnel, double-stack pre-1994,
autoracks/hi-cubes through old tunnel (they went by ferry).

---

## 8. Frequency / length / speed by era — labeled

All numbers below are **[estimate] for animation pacing** unless marked verified.
Real railroading is lumpy (fleets, meets at sidings); a diorama should run a
compressed, legible version: roughly 1 through freight per 2–4 game-minutes
modern, passenger trains on clock time.

| Era | Through tunnel | Passenger PH/Sarnia | Local | Length | Speed in bbox |
|---|---|---|---|---|---|
| 1859–1891 ferry | ferry transfers, few/day [estimate] | 1–2/day each side + ferry | — | 10–25 cars, 40-ft era later | 15–25 mph |
| 1891–1908 steam tunnel | growing; tunnel limit ~760 tons/train [verified] | 2–3 round trips/day [estimate] | PM Thumb 2/day | 20–40 cars | 20–30 mph |
| 1908–1945 electric tunnel | electrics 1,000-ton trains @ up to 30 mph [verified capability]; frequency [estimate] 8–16/day | *International Ltd* + daytime trains; interurban hourly-ish to 1930 [estimate] | PH&D 3/day WWII [verified 1943–44] | 30–60 cars | freight 25–40, pass. 40–60 mph |
| 1945–1971 diesel/streamliner | [estimate] 12–20/day | **3 Chicago–Toronto round trips/day to 1964** [verified], then thinning to 1 by 1970 | PM gone; PH&D 2/day 1980s [sourced] | freight 60–100 cars; pass. 7–12 cars | freight 40–55, pass. 60–79 mph |
| 1971–74 | freight only | **none** [verified] | — | — | — |
| 1974–2004 | [estimate] 14–20/day; oversize by ferry to 1994 | Blue Water 1 RT/day; *International* through tunnel 1982–2004 1 RT/day [verified] | CSX/CN locals daily-ish | 80–120 cars | as above |
| 2004–today | **~18/day (2019)** [verified]; Sarnia yard ~30 movements/day [sourced]; Flint Sub 17–20/day at Imlay City FRA counts [sourced] | Amtrak 1 RT + VIA 1 RT, no tunnel passenger [verified] | CSX Sarnia ≤2 jobs/day; LSRC Paper Spur as-needed; St. Clair spur ~6/day (2012) | 100–140 cars, to ~9,500 ft [verified specimen]; Amtrak/VIA 4–6 cars | tunnel ~40–45 mph [verified specimen 44]; Sarnia 45 mph tag; east edge 80 mph tag (VIA); Amtrak Flint Sub timetable ~75 mph west of bbox [sourced], slow through yard/tunnel approach [estimate 25–40] |

Grade-crossing implication: modern through freights at 9,500 ft block a crossing
for ~2.5 min at 45 mph — gates down that long is prototypical, not a bug.

---

## 9. Data inventory — `osm.json` rail array (measured 2026-12-23)

File: `~/workspace/blue-water/game/assets/corridor/osm.json`, key `rail`.
Coordinates are metres in corridor space (origin 43.0,-82.45; x east, y south;
bbox −82.485..−82.30 × 42.935..43.045 per `metadata.json`).

### 9.1 Headline counts

- **640 ways, 6,886 points, 332 km gross polyline length.**
- **Only 335 ways carry `osm_id`/`kind`/`tags`; 305 are bare `{pts,name}`.**
  The bare set is the west (Michigan) pull; the tagged set is mostly the east
  (Ontario) pull — and they **overlap**: **128 ways are exact/reversed geometric
  duplicates (58 km)**. Unique geometry ≈ 512 ways / ~274 km. **Dedupe by
  geometry before any graph/render work** — otherwise CSX Sarnia, tunnel, and
  yard leads double-draw.
- Names: 573/640 ways unnamed (268 km). Named: Strathroy Sub 16 ways/17.9 km,
  Point Edward Spur 6/8.5 km, Sarnia Sub (CSX) 5/7.0 km, CSX Transportation
  4/6.9 km, Flint Sub 11/6.8 km, Mount Clemens Sub 8/6.7 km, St Clair Tunnel
  2/3.7 km, Sarnia Farm Track 4/3.1 km, St. Clair spur 5/2.6 km (case variants
  `spur`/`Spur` — normalize), CSX Sarnia Sub 2/0.16 km, Sarnia (station) 2,
  CN Mount Clemens Sub 1, Grand Trunk Western Railroad 1 (59 m, Paper Spur
  fragment at Fort Gratiot).
- `kind` (335 tagged): rail 307, abandoned 20, disused 5, platform 1,
  traverser 1, facility 1.
- `service` tag: yard 197 ways/120 km, spur 87/22.5 km, siding 4, crossover 3,
  none 349 (incl. all 305 untagged). Yard trackage is 36% of gross length —
  this is a yard-dominated dataset, mostly Sarnia.
- `operator` tag: CN 113 ways/104 km, VIP RAIL 52/20.6 km, CN;VIA 9/7.7 km,
  CSX 10/7.9 km, none 456. **No LSRC, Amtrak, or VIA-only operator tags** —
  Paper Spur and passenger routes must be assigned by route logic, not tags.
- `usage`: main 15, branch 7, industrial 9, none 609. `railway:traffic_mode`:
  freight 263, mixed 10 (Strathroy passenger segment), none 367.
- Gauge 1435 + electrified=no on 320 ways; `maxspeed` on only 9 ways (all
  Strathroy: 45 mph ×6 through Sarnia, 80 mph ×3 east edge). No speed data
  Michigan side — use §8 estimates.

### 9.2 Connectivity / longest continuous routes (graph on shared points)

- One giant component: 590/640 ways, 315 km gross, spanning full bbox
  (x −2,854..12,231). Everything that matters is connected through yards/
  junctions — good for pathfinding, bad if duplicates create phantom parallels.
- Shortest-path through route **west bbox edge → east bbox edge** (Flint Sub →
  tunnel → Strathroy Sub): **15.1 km**. South edge (CSX PH&D) → east edge:
  19.5 km (via Tappan + tunnel — CSX cars' actual path in CN trains).
- Isolated fragments: a 2-way/7.9 km component SW (Mount Clemens Sub south
  exit, severed from Paper Spur — prototypical, §1.1), small clusters N
  (Paper Spur/Dunn area pieces, 10+8 ways) that need snapping to the main graph,
  1-way stubs. Snap tolerance ~5–15 m will be needed; verify Paper Spur
  continuity across the Scherzer bridge explicitly.
- Longest single ways are yard leads (Sarnia A-yard lead 3.76 km) and mainline
  segments (Mount Clemens 3.52 km, CSX Sarnia 3.11 km ×2 duplicate, Flint Sub
  parallels ~2.4–2.5 km ×4 — double track + yard/siding, prototypical).

### 9.3 Tunnel geometry — present, both bores

- Active: Strathroy Sub way, `tunnel=yes, layer=-1, tunnel:name=Paul M. Tellier
  Tunnel`, 6 points, 1,871 m, (42.96022,-82.43302)→(42.95849,-82.41020).
  Matches 6,129 ft spec. **Present and usable.**
- Abandoned: `St Clair Tunnel`, `railway=abandoned, tunnel=yes, layer=-1,
  historic=yes, ref:nrhp=70000684`, 2 points (straight chord), 1,835 m — plus
  its untagged duplicate. Straight-line chord is fine (bore is essentially
  straight) but portal points are shared/approximate.
- Other `tunnel` tags (8 ways) are building passages / industrial underpasses
  in Sarnia yards — not rail tunnels; ignore or render as covered track.
- `bridge=yes` on only 3 rail ways (tiny 10–12 m spans) — **the Scherzer and
  Abt bridges are not in this array** (Scherzer is in bridge census, Abt
  demolished). Rail-over-Black-River geometry must come from bridges work.

### 9.4 Yard areas in data

- **Sarnia CN yard:** dense grid x≈4.5–10.0 km, y≈4.6–5.2 km; CN yard-tagged
  94 ways/88 km total (incl. C-yard + leads). Matches A~47 + C~30 tracks.
- **VIP Rail:** x≈2.83–4.04 km, y≈5.79–6.31 km (south Sarnia); 51 yard ways/
  18.8 km. Distinct cluster — label separately from CN.
- **CSX Sarnia:** x≈1.7–3.2 km corridor south from yard; CSX yard-tagged only
  7 ways/1.9 km (rest untagged duplicates).
- **Port Huron Tunnel Yard:** untagged, so invisible to tag queries; ~41 ways
  touch x −1.2..1.6 km, y 3.6–5.0 km box (main + yard + PM/PH&D remnants).
  Needs manual yard polygon/assignment.
- Abandoned/disused (25 ways/9.1 km): old tunnel, Sarnia waterfront/Point
  Edward remnants, CSX Sarnia north-end fragments, south Sarnia industrial
  stubs, and a chain of abandoned ways SE (Chemical Valley old alignments).
  Era use: render as track pre-abandonment only if dates are researched per
  way — **do not guess abandonment years**; default hide in modern, show as
  faint roadbed in historic eras [estimate treatment].
- Station objects: Sarnia platform (459 m polygon) + facility/stop_area with
  VIA tags present; **no Port Huron Amtrak platform object** in rail array.
  Traverser object at (42.95631,-82.33903) is a yard traverser/retaining wall
  artifact — ignore.

### 9.5 What's missing from data (must hand-author)

Paper Spur operator/route identity; Amtrak/VIA routes + PH platform; Scherzer/
Abt bridge track segments; ferry docks/slips (Point Edward, Fort Gratiot/Dunn,
PM Court St); catenary (1908–58); interurban/streetcar lines; grade-crossing
inventory (no crossing nodes in rail array — derive from road×rail intersections
+ FRA inventory if protection type per crossing is wanted); historic alignments
(PM to Thumb, Point Edward–Blackwell lifted 1938, Court St yard full extent).

---

## 10. Grade-crossing protection — history & era dressing

Local per-crossing install dates were **not found** in this pass [gap — FRA
crossing inventory + Sanborn/aerial check would close it]. General North
American sequence, applied locally as [estimate] dressing:

- Pre-1900: crossbuck predecessors / warning signs; flagmen at busy crossings;
  hand-operated gates at the busiest urban crossings (gates from ~1870).
- ~1900–1913: standard X crossbuck widespread; bells on track circuits.
- 1913–14: first flashing-light signals; **wigwags** (swinging banner + bell)
  from 1914 — the classic 1920s–40s small-town device. New wigwag installs
  stopped 1949; survivors lingered decades.
- 1930s: automated gates widespread; 1935 MUTCD standardizes crossbuck.
- Post-WWII: flashing-light pairs + bells standard, gates at high-volume/
  multi-track crossings; cantilevers over wide roads later.
- Modern: gates + flashers + bells at virtually all public crossings on the
  Flint/Strathroy mains and Paper Spur street crossings (Lapeer, Griswold,
  Pine Grove/Elk/Whipple, Washington/12th in Domtar switching), crossbucks-only
  at private/industrial spurs; horn sequence long-long-short-long.

Era dressing rule [estimate]: 1850–1900 signs+flagman at downtown crossings;
1900–1930 crossbuck+bell, wigwag at main-street crossings; 1930–1960 wigwag/
flashers mix, gates downtown; 1960+ flashers+gates. Animate: flashers/bell start
~20–30 s before train, gates descend ~10–15 s before, rise after tail clears —
compressed to ~5 s warning at diorama time scale. Paper Spur street-running/
switching crossings (Washington/12th) get flagman/conductor protection instead
of relying on devices during switching moves [sourced behavior].

---

## 11. Implementation recommendations (priority order)

1. **Dedupe + graph:** collapse 128 duplicate geometries, normalize names
   (`St. Clair spur` case, CSX variants), snap fragments (Paper Spur north
   cluster, Mount Clemens severed component stays severed), assign route IDs:
   `cn_through` (Flint–tunnel–Strathroy), `amtrak_ph`, `via_sarnia`,
   `paper_spur`, `csx_south_phd`, `csx_sarnia`, `cn_stclair_spur`,
   `point_edward_spur`, yard leads. Operator by route+era, not OSM tags.
2. **Animate `cn_through` first:** bidirectional long freights, portal-to-portal
   tunnel hiding, era consists (§5/§7/§8), meets only at yard/siding if trivial.
   This alone makes the railroad read correctly from any viewpoint.
3. **Passenger clock trains:** Amtrak overnight at 16th St + morning departure/
   evening arrival; VIA Sarnia morning departure/evening arrival; historic eras
   swap in *International Ltd/Maple Leaf* (through tunnel, electric swap
   1908–58) and 1971–74 empty station.
4. **Paper Spur + Scherzer sequence** (§6) with short boxcar/tank cut, LSRC
   switcher modern / GTW switcher + steam historic; bridge raised default summer.
5. **Locals:** CSX south (tank/covered-hopper cut to Marysville), CSX Sarnia
   south, CN Chemical Valley spur — 5–20 cars, 10–25 mph, tank-heavy.
6. **Yards:** static cuts with era-correct car mix (tank cars Sarnia/VIP,
   boxcars paper, autoracks/intermodal staged Tunnel/Sarnia), one slow switcher
   per big yard, no classification logic.
7. **Era overlays (only with dates attached):** ferry + docks pre-1891 and
   oversize barge 1950–94; catenary + box-cab electrics 1908–58; Abt bridge
   operating pre-1975 / raised 1975–2023 / absent 2023+; PM Court St yard +
   roundhouse pre-1975; GTW car shops 1918–1995; interurban/streetcar 1900–30
   (separate overlay, labeled); wigwag→gates crossing dressing (§10).
8. **Sound (if/when):** horn at crossings (long-long-short-long), bell, tunnel
   rumble, Scherzer machinery, yard coupling clanks — distance-attenuated.
   the maintainer hears this railroad from home; audio sells it more than car count.
9. **Honesty labels:** frequency/length/speed are compressed estimates (§8);
   Abt position, crossing install dates, abandonment years per way, and modern
   Paper Spur frequency are open gaps — label in UI/notes, don't invent.

---

## 12. Sources

Tunnel / electrification / modern ops:
- https://en.wikipedia.org/wiki/St._Clair_Tunnel
- https://tile.loc.gov/storage-services/master/pnp/habshaer/mi/mi0300/mi0363/data/mi0363data.pdf (HAER MI-67)
- https://npgallery.nps.gov/GetAsset/8857b96f-2eef-4c7e-8e86-6cc64d4fc5bc (NHL nomination)
- https://www.tsb.gc.ca/eng/enquetes-investigations/rail/2019/r19t0107/r19t0107.html
- https://www.tsb.gc.ca/eng/securite-safety/rail/2019/r19t0107/r19t0107-617-08-19.html
- https://www.american-rails.com/st-clair-tunnel.html
- https://trainweb.US/elso/stclair.htm

CN/GTW, Flint/Mount Clemens/Paper Spur, dieselization:
- https://en.wikipedia.org/wiki/Grand_Trunk_Western_Railway
- https://www.dm-hs.org/timetables-routes/325-grand-trunk-western-timetables/4971-time-table-gtw-mount-clemens-sub
- https://www.trains.com/ctr/railroads/fallen-flags/grand-trunk-western-history-remembered/
- https://www.american-rails.com/gtw.html
- https://www.trainorders.com/discussion/read.php?2%2C4573012 (last CN Paper Spur run, 2018)
- https://docketyard.org/document/f92ccd712a44233a31fda9036f3cbe2b21a345caf94d95ea3ddaa58007e4b368.pdf (STB FD 36179 lease notice)
- https://www.trains.com/trn/news-reviews/news-wire/12-lake-state-railway-picks-up-gtw-track-in-port-huron/
- http://sites.rootsweb.com/~miporthu/PH_Railroad.htm (Port Huron railroad history paper)

CSX / Pere Marquette / PH&D:
- https://en.wikipedia.org/wiki/Sarnia_Subdivision
- https://investors.csx.com/news-and-events/news/news-details/2006/CN-and-CSX-Transportation-Sign-Haulage-Agreement-for-Sarnia-Ont-Freight-Traffic/
- https://railroadsillustrated.com/csx-in-canada-sarnia-and-montreal-sub-operations/
- https://en.wikipedia.org/wiki/Pere_Marquette_Railway
- https://www.american-rails.com/pm.html
- https://en.wikipedia.org/wiki/Port_Huron_and_Detroit_Railroad
- https://michiganrailroads.org/railroads-in-history/484-n-p/3897-port-huron-and-detroit-railroad-company
- https://www.pmhistsoc.org/mitstruc.shtml (PM Port Huron depot/roundhouse/turntable)
- https://www.dm-hs.org/stations-locations/138-st-clair-county-74/1910-port-huron-mi-pm-facilities
- https://www.michiganrailroads.com/stations-locations/138-st-clair-county-74/8429-port-huron-mi-pm-court-street-yard
- https://www.pmhistsoc.org/ferries.shtml (PM river ferry fleet)
- https://www.hmdb.org/m.asp?m=241461 (Port Huron carferry marker)

Passenger:
- https://en.wikipedia.org/wiki/Blue_Water_(train)
- https://en.wikipedia.org/wiki/International_(Amtrak_train)
- https://en.wikipedia.org/wiki/Maple_Leaf_(GTW_train)
- https://en.wikipedia.org/wiki/Sarnia_station
- https://www.pc.gc.ca/apps/dfhd/page_hrs_eng.aspx?id=2211 (Sarnia heritage station)
- https://www.subwaynut.com/amtrak/port_huron/index.php (16th St station detail)
- https://www.marp.org/?page_id=7653 (Michigan Amtrak history)

Sarnia yards / Chemical Valley / VIP:
- https://www.sarnialambton.on.ca/rail-connectivity
- https://tsb.gc.ca/eng/rapports-reports/rail/2011/r11t0113/r11t0113.html (Sarnia Yard A/C)
- https://www.candorail.com/cando-expands-its-sarnia-terminal/
- https://www.viprail.com/about/
- https://sarniahistoricalsociety.com/story/point-edward-1679-1981/
- https://sarniahistoricalsociety.com/story/the-grand-trunk-railroad/
- https://sarniahistoricalsociety.com/story/the-great-western-railway/
- https://www.villageofpointedward.com/living-point-edward/history

Interurban / crossings:
- https://michiganrailroads.com/railroads-in-history/485-q-s/4054-rapid-railway-company-the
- https://bwhlarchives.com/a-brief-narrative-on-the-history-of-streetcars-in-port-huron/
- https://www.thehenryford.org/collections/explore/sets/detail/railroad-crossings
- https://docs.iascaled.com/Tips%20and%20Tricks/Articles/xing-basics/

Local data (measured, §9): `~/workspace/blue-water/game/assets/corridor/osm.json`
rail array + `metadata.json` (OSM via Overpass, ODbL, fetched 2026-12-23);
bridges detail in `~/workspace/port-huron-diorama/research-bridges.md` §1d/1e.
