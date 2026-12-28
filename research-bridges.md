# Port Huron / Sarnia bridges research — Black River movable bridges + OSM census

Date: 2026-12-23. Research lane, READ-ONLY except this report. No corridor/diorama code or data edited.
Corridor: lon -82.485..-82.405 expanding east to ~-82.32/-82.30, lat 42.935..43.045, origin 43.0/-82.45.
the maintainer QA: bridges missing; Black River bridges go up/down for boats. OSM bridge tags stripped by pipeline.

## TL;DR for integrator

- **Exactly 4 movable bridges operate today on the Black River, all bascule, none vertical-lift, none swing:**
  Military St (double-leaf rolling lift, 1990–91), 7th St/Erie St (single-leaf fixed-trunnion, 1932),
  10th St (double-leaf rolling lift, 1957/58), and the GTW/CN railroad bridge (single-leaf Scherzer
  rolling lift, 1929; trains now LSRC). A 5th, the Pere Marquette/CSX Abt bascule at the river mouth
  (1931), stood locked-open for decades and was **demolished April 2023** — era-slider only, absent in 2026.
  The U.S. Coast Guard drawbridge rule lists exactly these five [USCG-2017/2018], which is the
  completeness proof for the navigable reach.
- **OSM will not tell you any of this.** In the full census bbox (lon -82.485..-82.30) there are
  157 bridge ways + 1 `man_made=bridge` relation, but **zero** `bridge:structure`, **zero**
  `bridge:movable`, **zero** `maxheight`/clearance, **zero** `start_date`. Only one way is even
  tagged movable (`bridge=movable`, the railroad bridge). The three highway bascules are plain
  `bridge=yes, layer=1`. Movable type/era/clearance must come from the hero table in §1, hard-coded
  by OSM way id / position, not from tags.
- Deck elevation must be derived (§5): OSM gives only `layer=1` (155/157 ways). Use USCG closed
  vertical clearances for the 4 heroes + corridor water level; heuristics for the rest.

---

## 1. Black River movable bridges — verified individually

River miles + clearances are USCG [USCG-2017/2018]: "All five drawbridges provide an unlimited
vertical clearance in the open position." Lat/lon = OSM bridge-way center (Overpass, §2) unless noted;
that is the span center to ~±30 m (way includes some approach). Opening schedule (33 CFR 117.625,
2018 rule): May 1–Oct 31, 8am–11pm, Military + 10th open on hour/half-hour, 7th on quarter/
three-quarter hour (staggered so a boat transits in sequence); Nov 1–Apr 30, 12-hour notice.
That stagger is a gift for the boat-traffic animation: boat goes mouth → Military → 7th → 10th → rail.

### 1a. Military Street Bridge — MOVABLE, double-leaf bascule (rolling lift), current span 1990–91

| field | value |
|---|---|
| Carries | Military Street, BL I-69 / BL I-94 (OSM ref `I 69 BL;I 94 BL`), primary |
| Lat/lon (OSM way 172029274 center) | **42.97562, -82.42434**; OSM way length 43 m (141 ft), ends (42.97544,-82.42442)→(42.97581,-82.42426) |
| River mile | 0.33 [USCG] |
| Type | Double-leaf bascule. Current span is **rolling-lift** design, hydraulic, chosen to meet clearance in a tight downtown footprint; leaves roll back as they rise [HB-MIL]. NOT vertical lift, NOT swing (a swing span was here ca. 1880s–1913) |
| Year | Current span constructed **1990–91**, replacing the 1913/1914 Strauss-trunnion double-leaf [AAROADS][HB-MIL]. Old bridge: main span 82.5 ft, structure 140 ft, roadway 40 ft, counterweights below deck [HB-MIL]. New structure length ~147 ft per Bridgehunter snippet — **flag: not independently verified**, OSM way 141 ft is the safer geometry |
| Clearance (closed) | Horizontal 73 ft (22.3 m), vertical 13 ft (4.0 m) above Low Water Datum [USCG] |
| Operator/owner | MDOT responsible (Interstate Business Loop) [HB-MIL]; MDOT does annual cleaning/inspection [MDOT-2026]. USCG rule says "The City of Port Huron operates the three highway bridges" [USCG-2017] — so: **MDOT-owned/maintained, city-operated tender** (both statements sourced; the split is my reconciliation, flag it) |
| Status | Open to traffic, operating drawbridge. 2014–15 rehabilitation (hydraulics overhaul) [HB-MIL] |

### 1b. Seventh Street–Black River Bridge — MOVABLE, single-leaf bascule (fixed trunnion), 1932

| field | value |
|---|---|
| Carries | Seventh Street north of river / **Erie Street** south of it — OSM names the bridge way "Erie Street" (way 172029019). Same bridge; do not build two |
| Lat/lon (OSM center) | **42.97645, -82.42738**; OSM way 67 m (220 ft). Wikipedia/NRHP coords 42.97611, -82.42750 [WIKI-7TH]; NBI coords 42.97654, -82.42737 [NBI-7TH] — all within ~40 m |
| River mile | 0.50 [USCG] |
| Type | **Single-leaf fixed-trunnion bascule** — the only single-leaf highway bascule in Michigan [WIKI-7TH][HB-7TH]. Designed by J.A.L. Waddell; girders haunched at both ends so it *looks* like a double-leaf [HMS-7TH] — the maintainer will see a symmetric arch profile but only one leaf moves |
| Year | Completed **July 1932** [HMS-7TH][WIKI-7TH]; NBI/HistoricBridges list built **1933** [NBI-7TH][HB-7TH]. Era year: use 1932, label 1933-in-NBI. Rehab 2009 incl. operator's house demolished + replaced in original-like design [WIKI-7TH][HB-7TH]; NBI reconstructed 2007 [NBI-7TH] |
| Dimensions | Leaf/main span 114 ft (34.7 m); structure 273 ft (83.2 m) [HB-7TH], NBI total 272.3 ft, longest span 114.8 ft, out-to-out width 56.8 ft [NBI-7TH]. Wikipedia's "entire span 565.8 ft railing to railing" conflicts with NBI/HB — **flag, do not use 565.8**. Roadway 40 ft (12.2 m) + sidewalks; two deck plate girders 35 ft apart; counterweight 620 tons reinforced concrete [WIKI-7TH]. Bascule pier on the **south** bank, rest pier north [HMS-7TH] (Wikipedia snippet says trunnions on north bank — conflicts with the engineering paper; trust HMS, flag) |
| Clearance (closed) | Horizontal 83 ft (25.3 m), vertical 12 ft (3.7 m) above LWD [USCG]. Top of pavement ~20 ft (6.1 m) above river water surface [HMS-7TH] — best deck-height anchor of the four |
| Operator/owner | City or municipal highway agency owns + maintains [NBI-7TH]; city operates [USCG] |
| Status | Open, no restriction, fair condition 2025 NBI, inspected Oct 2024 [NBI-7TH]. NRHP-listed 2000 |

### 1c. Tenth Street Bridge — MOVABLE, double-leaf bascule (rolling lift), 1957/58

| field | value |
|---|---|
| Carries | 10th Street (OSM way 172029022, tertiary) |
| Lat/lon (OSM center) | **42.98089, -82.43349**; OSM way 111 m (364 ft). NBI coords 42.98053, -82.43353 [NBI-10TH] |
| River mile | 0.94 [USCG]; furthest-upriver highway drawbridge, highest clearance, most vessels pass without opening [USCG-2017] |
| Type | **Double-leaf rolling-lift bascule**, variable-depth deck girder, fixed stringer approaches [HB-10TH]. NOT vertical lift (candidate guess refuted) |
| Year | Built **1958** [HB-10TH] / **1957**, reconstructed 2002 [NBI-10TH]. Era year 1957–58, label both |
| Dimensions | Structure 375 ft (114.3 m), main span 190 ft (57.9 m), roadway 44 ft (13.4 m) [HB-10TH]; NBI width out-to-out 57.4 ft, 3 spans [NBI-10TH]. Note main span 190 ft ≫ horizontal clearance 90 ft — leaves are long relative to channel (skew/approach geometry); model leaf ≈ half the OSM way, not half the channel |
| Clearance (closed) | Horizontal 90 ft (27.4 m), vertical 18 ft (5.5 m) above LWD [USCG] |
| Operator/owner | City/municipal owns + maintains [NBI-10TH]; city operates [USCG] |
| Status | Open; fair condition 2025 NBI, superstructure 5/9 [NBI-10TH] |

### 1d. Black River Railroad Bridge (GTW/CN, now LSRC trains) — MOVABLE, single-leaf Scherzer rolling lift, 1929

| field | value |
|---|---|
| Carries | Single rail track, Mount Clemens Subdivision "Paper Spur" to Dunn Paper/Domtar waterfront (OSM way 159384221, `railway=rail, usage=branch, old_railway_operator=GTW, operator=LSRC`) — **the only `bridge=movable` way in the whole census** |
| Lat/lon (OSM center) | **42.98471, -82.44247**; OSM way 94 m (308 ft), ends (42.98441,-82.44289)→(42.98500,-82.44205) |
| River mile | 1.56 [USCG], as "Canadian National Railroad Bridge" |
| Type | **Single-leaf Scherzer-type rolling-lift bascule**, through plate girder main span, deck-girder approach each end, concrete piers/abutments, counterweight linked by braced steel beams, exposed gears [HB-CN]. NOT swing (an 1859 swing bridge was a predecessor on this line [DMHS-CN]) |
| Year | Built **1929**, Wisconsin Bridge and Iron Co. [HB-CN] |
| Dimensions | Main (movable) span 150 ft (45.7 m), structure 330 ft (100.6 m), 1 main + 3 approach spans [HB-CN] |
| Clearance (closed) | Horizontal 80 ft (24.4 m), vertical 14 ft (4.3 m) above LWD [USCG] |
| Operator/owner | GTW/CN owns; LSRC (Lake State Railway) leased/operates the Paper Spur from ~June 2018, GTW/CN continuing to maintain the drawbridge per STB filing summary [TO-LSRC]. One local-history page says LSRC began operating in 2020 [MR-LSRC] — **flag: 2018 lease vs 2020 operations start, unresolved**. OSM says operator=LSRC |
| Status | Still operates: **open (raised) in summer, lowered only for trains; down in winter** [HB-CN]. Animation default should be RAISED in boating season — opposite of the highway bridges. Crew-operated (conductor lowers, walks across, train follows) per 2018 account [TO-END] |

### 1e. Pere Marquette / CSX Railroad Bridge — FORMERLY MOVABLE, single-leaf Abt bascule, 1931–2023, DEMOLISHED

| field | value |
|---|---|
| Carried | Pere Marquette (later C&O/Chessie/CSX) single track at the **mouth** of the Black River, river mile 0.09 [USCG] |
| Lat/lon | **Estimate only: ~42.974, -82.420** (east/downstream of Military St, at the mouth; no OSM way — demolished, correctly absent from census). Do not present as surveyed |
| Type | Single-leaf **Abt bascule** (Hugo Abt / American Bridge Co.), Warren through-truss leaf, overhead counterweight linkage [HB-PM][CSXTHS] |
| Year | Built **1931** (leaf lowered into place July 10, 1931), replacing an 1898 swing bridge [KEEL-PM][CSXTHS]; main span 173 ft, structure 234 ft, width 18 ft [HB-PM] |
| Status history | Track north of bridge abandoned 1975; bridge placed/locked in raised position (1975 per [KEEL-PM], 1980 per [CSXTHS] — flag conflict); USCG 2017: "out of service and locked in the fully open position"; **demolished April 2023** [HB-PM][KEEL-PM] |
| Era use | 1931–2023: raised truss landmark at the mouth. Pre-2023 eras only; must NOT appear in present-day scene. the maintainer grew up with this silhouette — worth a hero form for historic eras, raised position |

### 1f. Refuted / fixed Black River crossings (not movable)

- **No vertical-lift bridge** exists on the Black River in Port Huron; **no swing bridge** operates
  (swings are pre-1914 history at Military, pre-1931 at the mouth). All four operating draws are bascules.
- **I-69/I-94 over Black River + Riverside Drive** — FIXED variable-depth deck girder, built **1950**,
  length 766 ft, main span 146 ft, roadway 56.8 ft [HB-I94]. OSM: two unnamed motorway ways,
  centers ~(42.99399,-82.44637) and (42.99411,-82.44658), each ~411–415 m long (includes approaches
  over Riverside Dr / floodplain — much longer than the 766 ft structure; trim to structure length).
  Upstream of the CN draw; boats do not go under it in the animation sense.
- **Flint Subdivision rail bridge ways** at (42.9614, -82.4521), 4 parallel ways (main ×2, yard, siding),
  `bridge=yes` fixed [OSM]. Upstream/southwest, beyond the navigable drawbridge reach. **Flag:**
  crossing target not independently verified (presumed Black River upstream reach); treat as fixed
  simple rail deck, do not animate.
- Downtown footway `bridge=yes` ways at Military/7th/10th are the **sidewalks of the same bascules**
  (paired footways flanking each road way, §2) — merge into the hero bridge, never separate decks.

---

## 2. OSM bridge census — lon -82.485..-82.30, lat 42.935..43.045

Method: 3 Overpass queries total (1 succeeded census, 1 failed 502, 1 waterway+geometry retry),
`[timeout:120]`, polite UA. Query 1:
`(way["bridge"](bbox); way["man_made"="bridge"](bbox); relation["man_made"="bridge"](bbox); relation["bridge"](bbox);); out center tags;`
Query 2: named waterways + geometry of 10 key bridge ways. Data as of 2026-12-23.

### Counts

- **157 bridge ways + 1 relation.** Relation 13883293 = `man_made=bridge, name=Blue Water Bridge`
  (multipolygon outline, center 42.99863,-82.42349). One additional way is `man_made=bridge` with no
  name/highway (way 1153592653, 42.99888,-82.43280 — a Blue Water Bridge approach outline piece).
  So `man_made=bridge` structures: **1 relation + 1 way, both Blue Water Bridge.**
- `bridge` tag: `yes` 154, `movable` 1 (CN/LSRC rail, §1d), `viaduct` 1 (construction footway,
  42.95807,-82.40701, Sarnia side), absent 1 (the man_made way above).
- **`bridge:structure`: 0/157. `bridge:movable`: 0/157. `maxheight`: 0/157. `start_date`: 0/157.
  `bridge:name`: 0/157.** No clearance/height/structure/era tagging anywhere in bbox.
- `layer`: `1` on 155/157; absent on 2 (London Line way 477885654; a steps way 1533199976).
  No layer=2+ anywhere — stacked interchanges are not distinguished.
- `name`: 84/157 ways named (39 distinct names, table below), 73 unnamed. Names are the *road*
  name, not bridge names (except Blue Water Bridge).
- By class (highway unless rail): motorway_link 33, motorway 32, footway 24, tertiary 17,
  secondary 14, service 9, rail 9, primary 4, residential 3, cycleway 3, path 3, primary_link 2,
  trunk 1, construction 1, steps 1, none 1.
- West of old east edge (-82.405): 95 ways. East strip (-82.405..-82.30, Sarnia/Point Edward): 62 ways.
- Unnamed 73 = footway 24 (mostly sidewalks paired with road bridges + trail crossings),
  motorway_link 19, motorway 10, service 7, rail 3, path 3, primary_link 2, cycleway 2,
  man_made 1, construction 1, steps 1. **Integrator warning:** rendering every way as its own deck
  double-builds sidewalks and splits each interchange ramp; cluster by proximity/class first.

### Every named bridge (39 names; name = carried road unless noted)

| name | ways | lat range | lon range | class |
|---|---|---|---|---|
| 10th Street | 1 | 42.98089 | -82.43349 | tertiary — §1c bascule |
| Airport Road | 2 | 42.98792..42.99008 | -82.31001..-82.30994 | secondary (Sarnia) |
| Blackwell Sideroad | 3 | 42.97426..43.00521 | -82.32189..-82.32055 | tertiary (Sarnia) |
| Blue Water Bridge | 7 | 42.99638..42.99950 | -82.43201..-82.41737 | motorway, ref I 69;I 94 / 402 — §3 |
| Blue Water Bridge Approach | 2 | 42.99835..42.99861 | -82.43447..-82.43347 | motorway |
| CBP Port of Entry lanes (6 name variants) | 17 | 42.99840..42.99927 | -82.43945..-82.43420 | motorway_link/service — border plaza structures, not river spans |
| Christina Street North | 1 | 42.98794 | -82.39831 | secondary — over Hwy 402 (see §3) |
| Confederation Line | 3 | 42.95893..42.95943 | -82.32548..-82.30349 | tertiary (Sarnia south) |
| Erie Street | 1 | 42.97645 | -82.42738 | tertiary — §1b 7th St bascule |
| Flint Subdivision | 2 (+2 unnamed parallel) | 42.96136..42.96140 | -82.45214 | rail, CN — §1f fixed |
| Fort Gratiot Bike Path | 1 | 43.04061 | -82.47906 | cycleway |
| Gratiot Avenue | 1 | 43.02401 | -82.43441 | tertiary — Black River Canal area |
| Highway 402 | 11 | 42.98749..42.99080 | -82.40367..-82.33444 | motorway (Sarnia) |
| Indian Road North | 2 | 42.98721..42.98722 | -82.37572..-82.37556 | secondary |
| Indian Road South | 1 | 42.95655 | -82.37634 | secondary |
| Keewahdin Road | 1 | 43.03893 | -82.47788 | tertiary |
| Krafft Road | 1 | 43.02532 | -82.45082 | tertiary — Black River Canal area |
| Lapeer Connector | 2 | 42.99037..42.99038 | -82.45851..-82.45840 | secondary — Stocks Creek area |
| London Line (ref 22) | 3 | 42.98363..42.98441 | -82.33986..-82.31913 | secondary |
| Michigan Line | 1 | 43.00800 | -82.31731 | tertiary (Sarnia north) |
| Michigan Road | 1 | 42.97421 | -82.48339 | residential (west edge) |
| Military Street | 1 | 42.97562 | -82.42434 | primary — §1a bascule |
| Modeland Road (ref 40) | 3 | 42.95551..42.98498 | -82.34553..-82.34396 | primary |
| Mount Clemens Subdivision | 1 | 42.98471 | -82.44247 | rail — §1d, only `bridge=movable` |
| Murphy Road | 1 | 42.98687 | -82.36631 | tertiary |
| North River Road | 1 | 43.01664 | -82.46713 | tertiary |
| Parker Road | 1 | 43.03722 | -82.47637 | residential |
| Pine Grove Avenue (M 25) | 1 | 43.01642 | -82.45072 | trunk — Black River Canal area |
| Scott Road | 1 | 42.95116 | -82.39650 | tertiary (Sarnia) |
| St. Clair spur | 1 | 42.95118 | -82.39884 | rail, CN (Sarnia) |
| Strathroy Subdivision | 2 | 42.95406..42.95410 | -82.30958 | rail, CN/VIA (Sarnia) |
| Telfer Road | 1 | 42.93508 | -82.30103 | residential (SE corner) |
| Vidal Street South | 3 | 42.94606..42.95877 | -82.41723..-82.40605 | secondary (Sarnia waterfront) |
| Water Street | 2 | 42.99162..42.99347 | -82.45511..-82.45133 | tertiary — Stocks Creek / west Black River bank |

### `bridge:movable` ways

**None.** The sole movable indication in all of OSM here is `bridge=movable` on way 159384221
(Mount Clemens Subdivision rail, 42.98471,-82.44247, operator=LSRC, old_railway_operator=GTW,
usage=branch, layer=1). The three highway bascules carry no movable tagging at all.

### Sarnia side waterways (named, from query 2)

Named waterways in bbox: Black River (MI), Saint Clair River, Black River Canal
(lat 43.0161..43.0248, lon -82.4513..-82.4322 — the north Port Huron canal; Pine Grove/Gratiot/
Krafft crossings sit on it), Stocks Creek + Bunce Creek + Howe Drain (MI west/north), and on the
Ontario side **Perch Creek** (lat 42.9545..42.9760, lon -82.3262..-82.3245, i.e. Cull Drain/Perch
Creek through south Sarnia) and **Waddell Creek** (lat 42.9533..42.9721, lon -82.3175..-82.2904 —
mostly east of even the -82.30 edge). Sarnia bridge ways are overwhelmingly Hwy 402 grade
separations, rail crossings, and small creek/drain crossings — **no movable bridges on the
Sarnia side in bbox**, and no St. Clair River crossing other than Blue Water Bridge.
**Flag:** assigning each Sarnia way its crossed feature (402 vs rail vs Perch Creek) needs
intersection analysis against road/rail/water geometry; this lane did not do it — do not guess
per-way in the integrator, derive from what the way actually crosses.

---

## 3. Other notable fixed bridges worth hero/simple forms

### Blue Water Bridge (St. Clair River, Port Huron ↔ Point Edward) — hero, already in diorama

- Twin spans: **1938 westbound** cantilever through-truss (opened Oct 10, 1938) and **1997 eastbound**
  continuous tied/bowstring arch (opened July 22, 1997), 3 lanes each [WIKI-BWB].
- 1938: total 6,178 ft (1,883 m), main span 871 ft (265 m), anchor arms 326 ft each, width 38 ft,
  height 210 ft (64 m), clearance below 152 ft (46 m) [WIKI-BWB]; HistoricBridges gives clearance
  150 ft, approach spans 2,283 ft US + 2,657 ft Canada [HB-BWB] — **flag 150 vs 152 ft**.
- 1997: total 6,109 ft (1,862 m), main span 922 ft (281 m), width 51 ft, height 233 ft (71 m),
  clearance below 155 ft (47 m) [WIKI-BWB].
- Deck height above water ≈ clearance + structure depth; use ~46–47 m underside, deck ~48–50 m
  above water (estimate, labeled). OSM: 7 motorway ways + approach/CBP ways + man_made relation (§2).
  Era: pre-1938 no bridge (ferry/tunnel era); 1938–1997 single truss span, two-way; 1997+ twin.

### Fixed Black River / canal / creek spans (simple forms)

- I-69/I-94 over Black River (1950, §1f) — biggest fixed span after Blue Water; deck girder on piers.
- Black River Canal crossings: Pine Grove Ave (M-25, trunk), Gratiot Ave, Krafft Rd (+ paired
  footways) — low fixed decks over canal, simple slab/girder form. Years not found — era unknown.
- Water Street (2 ways, 26 m + 78 m OSM lengths) and Lapeer Connector (74 m) over Stocks Creek /
  west bank area; Flint Subdivision rail (§1f). Simple forms.
- Sarnia: Christina Street over Hwy 402 — concrete rigid-frame, 211 ft, main span 53 ft, built
  **1951** [HB-LAMBTON]; Old Lakeshore Road over Cull Drain (Perch Creek) — pony truss, main span
  100 ft, built 1910 per locator snippet [HB-LAMBTON] (**flag: snippet-level, verify before era use**);
  Hwy 402 mainline + Indian/Modeland/Blackwell/Airport/Confederation/London Line crossings —
  generic highway overpass forms. Strathroy Subdivision (CN/VIA) + St. Clair spur rail bridges —
  simple rail decks.
- Rail tunnel note: the St. Clair rail tunnel (CN, 1995 bore) is *under* the river — no bridge form;
  portals only if the integrator wants them. Not researched further here.

---

## 4. Era years for the era slider (source vs estimate)

| bridge | era year | basis |
|---|---|---|
| Military St (current) | 1991 (built 1990–91) | sourced [AAROADS][HB-MIL]; predecessor bascule 1914 (1912–13 in some sources), swing ca. 1880s, first bridge 1833 |
| 7th St / Erie St | 1932 | sourced, completed July 1932 [HMS-7TH]; NBI says 1933 — label |
| 10th St | 1957–58 | sourced, NBI 1957 vs HB 1958 — label range |
| GTW/CN/LSRC rail | 1929 | sourced [HB-CN] |
| Pere Marquette/CSX rail | 1931–2023, demolished Apr 2023 | sourced [HB-PM][KEEL-PM]; raised/locked-open from 1975 or 1980 — label conflict |
| I-69/I-94 Black River | 1950 | sourced [HB-I94] |
| Blue Water westbound / eastbound | 1938 / 1997 | sourced [WIKI-BWB] |
| Christina St over Hwy 402 | 1951 | sourced [HB-LAMBTON] |
| Old Lakeshore Rd over Perch Creek | 1910 | **snippet only — estimate-grade, verify** |
| All other census bridges | unknown | OSM has zero start_date; show in all eras or tag estimate by road class — honest-label either way |

Predecessor note for deep eras: Military St site had a bridge from 1833 (wooden, two 20-ft windlass
leaves), then wooden swing ca. 1850s, iron through-truss swing ca. 1880s, Strauss bascule 1914,
current 1991 [HB-MIL]. 7th St site had a bridge from ca. 1875 [WIKI-7TH].

---

## 5. Geometry notes for integrator

**Deck elevation.** OSM gives `layer=1` only — no heights. Derive per bridge:
1. Heroes: deck underside = water level + USCG closed vertical clearance
   (Military 4.0 m, 7th 3.7 m, 10th 5.5 m, CN rail 4.3 m above LWD). Corridor water_m=176.2 is
   close to but not identical to LWD — treat clearance as above corridor water plane, error <1 m,
   label estimate. Deck top = underside + girder depth: 7th St anchor is pavement 6.1 m above water
   with 3.7 m clearance ⇒ ~2.4 m structure depth there [HMS-7TH]. Use 2–3 m for highway bascules,
   ~1.5–2 m rail through-girder (estimate).
2. Fixed water crossings: deck top = max(DEM bank elevations at way ends) + small camber, but not
   below water + 4 m (Black River/canal) or water + 2.5 m (creeks/drains) — estimate heuristics.
3. Grade separations (over road/rail): deck = crossed feature elevation + 5.5 m road / 6.5 m rail
   clearance + 1.5 m structure (estimate). Requires knowing what each way crosses — compute by
   intersection in pipeline, since tags don't say.
4. Approaches: ramp deck ends down to DEM/road elevation over the OSM way's non-bridge continuation;
   bascule approaches are short and steep downtown (7th St pavement 6.1 m over water within a
   67 m OSM way).

**Movable span proportions (simple-form, real position/size):**
- Double-leaf (Military, 10th): split OSM way at center; each leaf ≈ half way length
  (Military leaf ~21 m, 10th leaf ~55 m — note 10th leaves ≫ half channel, §1c), width = roadway
  + sidewalks (Military ~15 m out-to-out est., 10th 17.5 m NBI), girder depth 2–3 m haunched
  (deeper at pivot). Pivot at leaf shore end; rolling-lift leaves also translate back ~10–15% of
  leaf length as they rise (estimate from rolling-lift geometry [HB-MIL] description).
  Counterweights are below deck / in tail pits on both — **not visible**; don't model overhead
  counterweights on the highway bridges. Operator/tender house at one corner (Military + 7th
  documented; 10th presumed, flag).
- Single-leaf highway (7th): one 34.7 m leaf pivoting at south pier, haunched girders both ends
  (symmetric fake-double profile), 620-ton concrete counterweight below/behind south pier —
  model as a concrete block in a pit at the south end, mostly hidden. Roadway 12.2 m, girders
  10.7 m apart.
- Single-leaf rail (CN/LSRC): 45.7 m through plate girder leaf (girders beside/above rail deck,
  ~5–6 m tall estimate), counterweight linked by braced beams behind pivot, exposed machinery —
  this one *should* show its counterweight frame. Default pose raised in summer.
- Abt (Pere Marquette, historic eras): 52.7 m Warren through-truss leaf, overhead counterweight
  linkage, raised pose = near-vertical truss at river mouth, ~53 m tall silhouette.
- Open angle: bascules typically raise leaves to ~70–80° from horizontal (general practice,
  **estimate — not sourced per-bridge**). Unlimited vertical clearance when open [USCG] just
  means boats pass; visually 75° reads right.
- No lift towers anywhere — if a form has towers, it's wrong for Port Huron.

**Animation timing anchor:** USCG stagger (Military/10th :00/:30, 7th :15/:45) + boat transit
mouth→mile 1.56 gives a believable sequence; rail bridge normally already up in season, lowers
only for a train. Winter: highway bridges effectively closed to boats (12-hr notice), rail bridge down.

---

## Uncertainties (explicit)

1. Military St new-span structure length ~147 ft is snippet-grade; OSM way 141 ft preferred.
   Owner/operator split (MDOT vs City) reconciled from two sources, not stated in one.
2. 7th St: built 1932 vs 1933; structure 273 ft vs Wikipedia 565.8 ft (rejected); bascule pier
   south [HMS] vs north [Wikipedia snippet] — HMS trusted.
3. 10th St: built 1957 vs 1958. Operator house presumed, not sourced.
4. CN/LSRC: LSRC start 2018 (lease/STB) vs 2020 (local history). Current maintenance split
   (CN maintains draw) is from a 2018 filing summary, not re-verified for 2026.
5. Pere Marquette: lat/lon is an estimate at the river mouth; locked-open year 1975 vs 1980.
6. Flint Subdivision rail bridge crossing target unverified; assumed fixed upstream Black River.
7. Sarnia per-way crossed features not assigned; Old Lakeshore 1910 year snippet-grade.
8. Blue Water clearance 150 vs 152 ft (1938 span) between sources.
9. Open angles, girder depths (except 7th), rolling-lift rollback, and grade-separation
   clearances are labeled estimates, not sourced dimensions.

## Sources

- [USCG-2017] Federal Register 82 FR 58145 (2017-12-11), drawbridge rule proposal — five drawbridges,
  miles, clearances, city operates highway bridges: https://www.govinfo.gov/content/pkg/FR-2017-12-11/html/2017-26605.htm
- [USCG-2018] Federal Register 83 FR 10617 (2018-03-12), final rule; 33 CFR 117.625:
  https://www.govinfo.gov/content/pkg/CFR-2025-title33-vol1/xhtml/CFR-2025-title33-vol1-part117-subpartB-subjectgroup-id1901.html
- [HB-MIL] HistoricBridges.org, Military Street Bridge: https://historicbridges.org/bridges/browser/?bridgebrowser=other/military/
- [AAROADS] Business Loop I-94 Port Huron (Military St 1990–91): https://www.aaroads.com/guides/i-094b-port-huron-mi
- [MDOT-2026] MDOT bascule cleaning/inspection notice: https://www.michigan.gov/mdot/news-outreach/pressreleases/2026/04/30/cleaning-inspection-of-st-clair-county-bascule-bridges-may-11-12
- [WIKI-7TH] Seventh Street–Black River Bridge: https://en.wikipedia.org/wiki/Seventh_Street%E2%80%93Black_River_Bridge
- [HB-7TH] HistoricBridges.org, 7th Street Bridge: https://historicbridges.org/bridges/browser/?bridgebrowser=other/7th/
- [HMS-7TH] Heavy Movable Structures 2008, Reconstruction of the 7th Street Bridge:
  https://heavymovablestructures.org/wp-content/uploads/2017/12/Reconstruction-of-the-7th-Street-Bridge.pdf
- [NBI-7TH] 7th St NBI record (2025 file): https://usbridgecompass.com/mi/bridge/?c=147&id=000000000010256
- [HB-10TH] HistoricBridges.org St. Clair County list (10th St 1958, 375/190 ft):
  https://historicbridges.org/b_a_list.php?ct=&c=&ptype=county&pname=St.+Clair+County,+Michigan
- [NBI-10TH] 10th St NBI record: https://usbridgecompass.com/mi/bridge/?c=147&id=000000000010257
- [HB-CN] HistoricBridges.org, Black River Railroad Bridge (CN, 1929):
  https://historicbridges.org/bridges/browser/?bridgebrowser=other/blackrrr/
- [DMHS-CN] Michigan railroad history, Black River Bridge (CN): https://www.dm-hs.org/stations-locations/138-st-clair-county-74/31-port-huron-cn-black-river-drawbridge
- [TO-LSRC] Trainorders, Lake State Railway expands east (STB FD_36179 summary):
  https://www.trainorders.com/discussion/read.php?2,4532191
- [TO-END] Trainorders, end of CN Paper Spur operations 2018: https://www.trainorders.com/discussion/read.php?2%2C4573012
- [MR-LSRC] MichiganRailroads, Port Huron LSRC operations:
  https://www.michiganrailroads.com/stations-locations/138-st-clair-county-74/7329-port-huron-mi-lsrc-operations
- [HB-PM] HistoricBridges.org, Pere Marquette Railroad Bridge (demolished Apr 2023):
  https://historicbridges.org/bridges/browser/?bridgebrowser=truss/phrailb/
- [KEEL-PM] The Keel, Remembering the Pere Marquette Railroad Bridge: https://thekeelph.com/pere-marquette-railroad-bridge/
- [CSXTHS] CSXT Historical Society journal, Port Huron bascule: https://csxthsociety.org/journal/v10-2021/v10n1/csxthsjournalv10n1-michiganoddsneds-footer-r.pdf
- [HB-I94] HistoricBridges.org locator (I-69/I-94 Black River 1950, 766/146 ft):
  https://historicbridges.org/b_a_locate.php?bitem=latitude&bsearch=42.994540&bitem2=longitude&bsearch2=-82.445370&bitem3=srange&bsearch3=16
- [WIKI-BWB] Blue Water Bridge: https://en.wikipedia.org/wiki/Blue_Water_Bridge
- [HB-BWB] HistoricBridges.org, Blue Water Bridge original span: https://historicbridges.org/bridges/browser/?bridgebrowser=truss/bwb/
- [HB-LAMBTON] HistoricBridges.org, Lambton County list (Christina St 1951, Perch Creek trusses):
  https://historicbridges.org/b_a_list.php?ct=&c=&ptype=county&pname=Lambton+County,+Ontario
- [OSM] OpenStreetMap via Overpass API (overpass-api.de), queries in §2, retrieved 2026-12-23.
  © OpenStreetMap contributors, ODbL.
