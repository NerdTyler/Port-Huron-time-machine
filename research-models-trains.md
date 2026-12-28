# Port Huron Time Machine — train models research (category 4/10, TRAINS)

the maintainer ranked 2026-12-24. Companion to `research-rail.md` (routes/ops/dates —
not re-derived here). This file covers only what the model library
`site/models-trains.js` needs: dimensions, era gates, consists.
Original procedural geometry, generic paint, no logos/badges/reporting marks.
**[verified]** primary/multiple concordant · **[sourced]** single credible ·
**[estimate]** typical-of-type value used for a generic model, not a specific
prototype claim.

## 0. Universal constants

| Item | Value | Confidence |
|---|---|---|
| Gauge | 1.435 m (4 ft 8½ in) standard, both sides, all eras in bbox (PM narrow-gauge predecessor was standard-gauged 1889, outside scene use) | [verified, research-rail §1.2/§9] |
| Coupler centre height | 0.876 m (34½ in) above railhead — AAR/Type-H standard; freight legal range 31½–34½ in (49 CFR 232.2) | [verified] |
| Origin convention (this library) | Group origin = vehicle centre at railhead, y=0 top of rail, +Z forward, metres. Couplers at z = ±length/2. | spec |
| Car width | 2.9–3.05 m freight, 3.05 m passenger; modern road diesel cab 3.12 m | [estimate typical] |
| Wheel diameters | freight 33 in (0.84 m), passenger 36 in, diesel 40–42 in, steam drivers 51–63 in freight / 63–69 in 4-4-0-era passenger | [estimate typical] |

Note: shipped `traffic.js` rail is X-forward with rails at ±0.72 m and
~15.5 m car pitch. This library is +Z-forward per task spec; integrator
rotates `rotation.y = atan2(tx, tz)` (plus π when running reversed) and
places y at railhead (traffic ballast top ≈ surfaceY+0.30 m).

## 1. Locomotives — typical dimensions used

| Builder | Length (incl. tender) | Height | Era in scene | Notes |
|---|---|---|---|---|
| `locoAmerican440` 4-4-0 | ~16.5 m w/ tender | 4.3 m (diamond stack early) | 1859–~1900 | Balloon/diamond stack + cowcatcher + wood load pre-1880s; straight stack + coal later [estimate] |
| `locoConsolidation280` 2-8-0 | ~19 m w/ tender | 4.4 m | ~1890–1950s | Freight workhorse of 1900s–20s |
| `locoMikado282` 2-8-2 | ~21.5 m w/ tender | 4.6 m | ~1912–1960 | USRA-era type; GTW/CN freight + passenger relief |
| `locoBoxCabElectric` | ~11 m | 4.4 m | 1908–1958 | Baldwin-Westinghouse 65-ton tunnel box-cabs, 3,300 V AC catenary; 2–4 units freight, 1–2 passenger [verified, research-rail §2/§5]. Bonus builder beyond task list — tunnel consists are wrong without it. |
| `locoSwitcher` | ~13.5 m | 4.3 m | 1945–today | End-cab switcher; PH&D dieselized 1945 with 660-hp switchers [sourced, research-rail §5]; yard/Paper Spur/local work |
| `locoFUnit` | 15.2 m (50 ft) | 4.4 m | 1948–1970s | GTW first mainline road diesels F3A 1948 [sourced]; cab-unit streamliner-era freight/passenger |
| `locoGP` | 17.1 m (56 ft) | 4.6 m | 1954–today | GTW GP9s 1954 [sourced]; road-switcher, also stands in for 1970–2004 road power (SD/GP40 types not separately modeled — labeled generic) |
| `locoRoadDiesel` GEVO-style | 22.3 m (73 ft 2 in) | 4.7–4.9 m | 2005–today | ES44-class: 73′2″ long, 15′5″–16′0″ high, 10′3″ wide, C-C, 42-in wheels [verified]. Generic wide cab + flared radiator, no badges. ET44 is 74′6″ — same silhouette at diorama scale. |

## 2. Steam → diesel gates (the documented local sequence)

- **Apr 1957: GTW main line dieselized** (Flint Sub through Port Huron)
  [sourced — research-rail §5; Trains/american-rails concur, Pinkepank].
  Model rule: through-freight steam ends at 1957.33 (fractional year).
- Steam remnants: last scheduled US steam passenger, GTW Detroit–Durand
  locals 21/56, **27 Mar 1960**; steam freight into 1960, roster to 1961
  excursions [verified/sourced]. Model rule: passenger/local steam may
  appear 1957.33–1960.25 at low seeded probability; none after.
- **1908–1958 tunnel electrics**: steam/diesel road power never enters the
  bore; box-cabs haul through, power swapped at portals [verified].
  De-electrified Sept 1958 (last run 28 Sept 1958), diesels through after.
- Pre-1859: no railroad in bbox (GW Sarnia Dec 1858, GT Point Edward
  Nov 1859) — `eraConsist` returns empty before 1859.
- Pre-1891: ferry era — consists are short cuts for the car ferry, passengers
  crossed separately, never in coaches [verified]. Consist length capped.

## 3. Passenger cars

| Builder | Length | Era | Notes |
|---|---|---|---|
| `coachWood` | ~18.3 m (60 ft) | 1859–~1915 | Wood, clerestory roof, open end platforms, truss rods |
| `coachHeavyweight` | 25.9 m (85 ft) | ~1910–1960s | Steel, arched/clerestory roof, paired windows, diaphragm ends |
| `coachStreamlined` | 25.9 m | 1930s–1971 | Smooth/fluted sides, window band; International Ltd/Maple Leaf era (3 Chicago–Toronto RT/day to 1964 [verified]) |
| `coachAmtrak` | 25.9 m | 1974–today | Generic stainless coach, plain stripe, no logo. Blue Water from Sept 1974; Turboliner 1976–81 not modeled (labeled gap); International through tunnel 1982–2004; after 2004 Amtrak terminates PH, VIA terminates Sarnia, no tunnel passenger [verified] |
| — | — | **1971–74** | **No passenger trains at Port Huron** [verified]. `eraConsist(year,'passenger')` returns empty with note. (Sarnia–Toronto CN/VIA service continued — use kind `'passenger-sarnia'`.) |

## 4. Freight cars — lengths & gates

| Builder | Length | Era gate | Notes |
|---|---|---|---|
| `boxcarWood` | 12.2 m (40 ft) | 1859–1940s | Wood sheathing, truss rods early |
| `boxcarSteel` | 12.2 m → 15.2 m (50 ft, post-1960 opts) | 1920s–today | Ribbed steel; 40-ft dominant to ~1960 |
| `boxcar` (dispatch) | by year | — | wood <1925 mix, steel after; hi-cube (18.3 m, 5.0 m tall) only ≥1965 **and never through old tunnel pre-1994** |
| `tankCar` | 12–16.5 m by year | 1900s–today | Chemical Valley staple; dome + walkway; modern long tank ≥1970 |
| `hopperOpen` | 12.8 m | 1900s–today | 2–3 bay, coal/aggregate load optional |
| `hopperCovered` | 15.2 m | 1940s–today | Grain/plastics pellets (Sarnia chemical traffic) |
| `gondola` | 15.9 m (52 ft) | 1900s–today | Scrap/steel; low wood-side variant pre-1920 via year |
| `flatcar` | 15.2–18.3 m | all eras | Lumber/machinery load optional; TOFC is intermodal, not this |
| `reefer` | 12.2 m ice / 15.2 m mech | 1900s–today | Ice hatches pre-1960; mechanical grille + plug door after |
| `autorack` | 27.1 m (89 ft) | 1960s–today | Open racks 1960s, enclosed panels 1970s+; **oversize: ferry/barge only until 1994 tunnel** [verified] |
| `wellCar` | 16.2 m (53 ft well) | 1980s–today | Single-stack pre-1994 through tunnel; **double-stack only ≥1994** (new bore 27′6″) [verified]. Containers generic corrugated, no logos |
| `caboose` | 9.1 m | 1870s–~1989 | Cupola; bay-window variant ≥1960 opts; gone from through freights by ~1990 (FRED/EOT era) [estimate] |

Tunnel clearance rule encoded in `eraConsist`: before 1994, through-freight
consists exclude autoracks, hi-cube boxcars, and double-stacks (they crossed
by ferry/barge — research-rail §2). Local/yard kinds may still show them
post-introduction, since they existed on both banks.

## 5. Consist recipes (`eraConsist(year, kind)`)

Kinds: `freight` (through tunnel/main), `passenger`, `passenger-sarnia`,
`local` (Paper Spur / CSX south / Chemical Valley — short, tank/box heavy),
`switcher` (yard job: switcher + short cut), `intermodal`, `autorack`,
`tunnel` (1908–58 electric haulage set; outside that window returns the
road-power consist with a note). Deterministic per (year, kind, seed).
Lengths compressed for diorama legibility vs. prototype 100–140-car modern
through freights [verified specimen, research-rail §7/§8] — counts are
labeled estimates, car *mix and gates* are the researched part.
Modern freight: 2–3 road diesels (incl. mid-train DP on long consists),
manifest mix tank/covered-hopper/box/gondola + autorack/intermodal blocks.
Passenger: 4–8 cars by era. Local: 3–10 cars. Caboose on freight ≤1989.

## 6. Sources

Local: `research-rail.md` (all route/ops/dieselization/tunnel dates, with its
own source list). Added this pass:
- Coupler height 34½ in / 49 CFR 232.2 range — federalregister.gov 96-2740;
  AAR Type-H 34.5 in mounting height (AAR Manual §S, via secondary).
- ES44AC dimensions 73′2″ × 15′5″, 42-in wheels, C-C — american-rails.com
  ES44AC data sheet; production width 10′3″ / height 16′0″ — trains.com
  Model Railroader reviews.
- GTW main-line dieselized April 1957; last regular passenger steam
  Durand–Detroit Mar 1960 — trains.com GTW history; american-rails.com GTW
  roster (Pinkepank).
Everything else dimensional is typical-of-type [estimate] for generic
models; no specific road number, paint scheme, or builder plate is claimed.
