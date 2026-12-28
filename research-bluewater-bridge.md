# Blue Water Bridge — hero modeling research (Lane G)

Date: 2026-12-23. READ-ONLY research; no code/data edited.
Corridor: origin 43.0 / -82.45, x east / z south in metres,
`x=(lon+82.45)*81541`, `z=(43.0-lat)*111093`. Water datum y=0.
Current hero (site/index.html): two 2700 m box decks, centre x=2250, z=150±14
(z=136/164), deckY=46, stick towers at x=2050/3050 height 108, line cables.

**Grade flags on every number:** **[S]** = stated in a cited source,
**[D]** = arithmetic derived from [S] numbers, **[E]** = estimate / modeling
choice, not sourced. Do not present [E] as surveyed fact in-game.

## TL;DR for integrator

- **1938 span is NORTH and WESTBOUND; 1997 span is SOUTH and EASTBOUND** [S].
  the maintainer's "westbound?" is confirmed. North = smaller z.
- Neither span is a suspension bridge. Delete towers/cables entirely.
  1938 = riveted **arch-cantilever Warren through-truss** (top chord is a low
  parabolic arch, bottom chord dives toward the piers) [S].
  1997 = **continuous tied arch, semi-through**: two box arch ribs, vertical
  hangers/columns (NOT network/diagonal hangers), deep box tie girders at deck
  edge, anchor/back spans each side [S].
- Real total lengths ~1,883 m / 1,862 m [S] — current 2,700 m decks are
  **43–45% too long** [D]. Real centreline separation **38.1 m (125 ft)** [S];
  current 28 m is 26% too tight [D].
- **Axis is NOT due east–west.** HAER: "east-southeasterly to
  west-northwesterly axis," approaches curve south at both ends [S].
  Azimuth ≈ **110.6°** [D from HAER UTM endpoints], i.e. ~20.6° south of east,
  dz/dx ≈ 0.376 [D]. This is the single biggest placement error in the hero:
  a due-EW deck at constant z is hundreds of metres off at its ends (§5).
- Deck surface is ~48–50 m above water [D/E]; current deckY=46 is the
  *clearance/underside* height, ~3–4 m low for the road surface [D].
  Tops: 1938 top chord 64.0 m, 1997 arch crown 71.0 m above water [S] —
  current 108 m stick towers overshoot by 37–44 m [D].
- Paint: both spans **light grey** steel (1997 topcoat documented "light grey
  urethane" [S]; 1938 same family by photo [E]). Not blue, not green.
  The blue is the **decorative lighting**: blue fixtures outlining both spans
  at night, upgraded blue metal-halide → blue LED in 2026 [S].

---

## 1. Verified dimensions per span

| quantity | 1938 span (north, westbound) | 1997 span (south, eastbound) | grade |
|---|---|---|---|
| Opened | Oct 10, 1938 (pedestrians Oct 8) | July 22, 1997 (walk July 12 per museum) | [S] MDOT/Modjeski; museum date conflicts, use July 22 |
| Direction now | 3 lanes westbound (into US) | 3 lanes eastbound (into Canada) | [S] MDOT, FHWA |
| Type | Cantilevered Warren through-truss in arch form ("arch cantilever") | Continuous tied arch / bowstring, semi-through | [S] HAER, Modjeski, MDOT |
| Total/structure length | 6,178 ft = 1,883 m (excl. plazas); 6,463 ft = 1,970 m overall incl. approaches as summed; 6,535 ft = 1,992 m abutment-to-abutment; 8,020 ft = 2,444 m incl. plazas | 6,109 ft = 1,862 m | [S] — see reconciliation below |
| Main (river) span, pier to pier | 871 ft = 265.5 m | 922 ft = 281.0 m | [S] |
| Side/anchor spans | Anchor arms 326 ft = 99.4 m each side of main piers | Anchor/back spans 85 m (280 ft) each; tied-arch unit total 451 m [D] | [S] HAER; [S] Modern Steel/Midwest |
| Suspended / middle segment | 435 ft = 132.6 m suspended section, carried by 218 ft = 66.4 m cantilever arms from each pier | 209 m main arch between "knuckle joints"; knuckle is 36 m from each main pier toward centre | [S] HAER; [S] Modern Steel |
| Width out-to-out | 38 ft = 11.6 m (40 ft = 12.2 m in MDOT 2025 testimony) | 51 ft = 15.5 m | [S] |
| Roadway | 32 ft = 9.75 m, now 3 lanes, no shoulders to speak of | 3 lanes + shoulders + sidewalk within 15.5 m; lane/shoulder split not found | [S] / split [E] §7 |
| Walkway | Originally 4.2 ft sidewalk south + 20.5 in walkway north; sidewalks later removed for 3rd lane; pedestrians now prohibited | Pedestrian sidewalk built into cross-section (latex-modified concrete), railing; public pedestrian crossing still not permitted in normal operation | [S] HAER; [S] Modern Steel; prohibition [S] 1994 profile |
| Clearance below (over channel) | 150 ft = 45.7 m design requirement; 152 ft = 46.3 m quoted as actual | 155 ft = 47.2 m | [S] reconciled §3 |
| Overall height above water | 210 ft = 64.0 m (top chord) | 233 ft = 71.0 m (arch crown) | [S] |
| Deck surface above water | ~48 m | ~49–50 m | [D/E] §3 |
| Rise of arch/top chord above deck | ~16 m | ~21 m | [D] from height − deck |
| Truss/arch depth | Truss depth 68 ft = 20.7 m at midspan, 113 ft = 34.4 m at portals over main piers, 48 ft = 14.6 m at outer anchor-arm ends | Arch rib box ~1.2 m square; tie girder box 1.2 m wide × 2.5 m deep | [S] HAER; [S] Modern Steel |
| Main piers | 2, one on each bank; 53 ft = 16.2 m tall reinforced-concrete twin shafts, braced near top, beveled corners, incised horizontal lines at 5 ft intervals; caissons 24–26 ft dia. to rock ~95–100 ft below water | 2 main piers (concrete, column under each arch rib) + anchor piers; concrete hammer-head approach piers | [S] HAER; [S] Modern Steel/SAH |
| Anchor towers | Steel tower at outer end of each anchor arm, 120 ft = 36.6 m above ground, ~40 ft wide, 4 legs of 2×2 ft units, heavy diagonal bracing; forms first 26 ft approach span | No towers; tie+rib merge into variable-depth box at ends; concrete counterweight at anchor-span ends | [S] HAER; [S] Modern Steel |
| Approach spans | US: 2,283 ft = 696 m (2,301 ft in HAER), 32 spans, 4.316% grade; Canada: 2,657 ft = 810 m, 40 spans, 4.25% grade. Two Warren deck trusses (260 ft + 204 ft) next to each anchor tower, then deck plate-girder spans 44–80 ft on steel towers/bents | Remainder of 1,862 m: 39 spans total in whole bridge; box-girder + multi-girder approaches; US precast concrete beams (6/segment), Canada precast concrete box girders (3/segment), same depth/profile; grade 4.65% on main structure | [S] HAER/HistoricBridges; [S] TRB/Modern Steel/Wikipedia-cross-check |
| Centreline separation | — | 125 ft = 38.1 m south of 1938 alignment ("less than 200 ft" in Modjeski project page; 125 ft in Modjeski history + local history) | [S] use 38.1 m |
| Designers | Modjeski & Masters + Monsarrat & Pratley; architect Paul Philippe Cret (consulting) | Modjeski & Masters + Buckland & Taylor (now COWI); first major US bridge to AASHTO LRFD, SI units | [S] |

**Length reconciliation (1938) — do not average these, they measure different
things:** 6,178 ft = NBI/HistoricBridges structure length excluding plazas [S];
6,463 ft = 871+2×326+2,283+2,657 summed overall [D, matches SAH/MDOT text];
6,534/6,535 ft = abutment-to-abutment (HAER; MDOT 2025 testimony "Length:
6,534 ft") [S]; 8,020 ft = including elevated plazas [S HAER]. For modeling,
the visible elevated structure is ~1,970–1,990 m end to end [D]; the 1,883 m
figure is the inventory length. Either way 2,700 m is wrong by ~700–800 m [D].
1997: 6,109 ft is consistent across sources [S]; tied-arch unit is only
451 m of it [D], the rest is approach viaduct — same for 1938 (main+anchor
truss unit = 1,576 ft = 480 m [S HAER], rest is approach).

**Approach span counts:** 1938: 3 main + 64 approach spans (HistoricBridges
header) vs 32 US + 40 Canada approach spans (HAER) — HAER count includes
tower/bent sub-spans [S, flag conflict]. 1997: 39 spans total [S TRB].

## 2. Structure system / member layout (what to actually model)

### 1938 — arch-cantilever through truss
- Two vertical truss planes at deck edges (through truss: traffic passes
  between them, portal frames overhead) [S/E from type + HAER portal photos].
- **Top chord**: continuous low parabolic arch curve, highest near midspan,
  ~64 m above water [S height; parabolic form S HAER]. It does NOT peak in
  twin towers over the piers — that is the traditional cantilever look this
  design deliberately avoided ("towers essentially upside down, extending
  down from the deck to the piers… smoothly curved top chord reminiscent of
  an arch" [S HistoricBridges]).
- **Bottom chord**: near deck level at midspan, diving down toward each main
  pier so truss depth grows 20.7 m (mid) → 34.4 m (over pier), then rising
  along the anchor arm to 14.6 m depth at the anchor tower [S depths].
  Lower chord is part of the deck floor system [S HAER].
- **Web**: Warren diagonals (triangulated, alternating) + verticals at panel
  points [S type]. Riveted built-up members, V-lacing/lattice on most
  built-up beams except diagonals/verticals in the first quarters of the
  main span [S HistoricBridges]. 2,228,000 rivets originally [S] — texture/
  normal detail only, never geometry.
- **Suspended section** (132.6 m centre) hangs between cantilever arm tips;
  pin connections at the junctions are the tell [S]. Visually the curve is
  continuous — model continuous chords, optionally a slightly heavier
  vertical + pin plate at the two junctions [E].
- **Portal/lateral bracing**: overhead portal frames over the piers and
  lateral X-bracing between top chords along the main unit [S HAER photo
  captions: portal panels, upper-chord lateral bracing]. This overhead
  lattice is a major silhouette feature from the deck and from below.
- **Anchor arms** (99.4 m each) run from main pier to a steel anchor tower;
  anchor links concealed in large bents at anchor ends [S].
- **Approaches**: deck trusses (260+204 ft, same depth as anchor truss —
  smooth visual transition [S]) then shallow deck girders on open steel
  tower/bent supports: two-leg and four-leg bents, X-braced [S HAER].
  Silhouette = thin deck ribbon on spindly braced legs, NOT solid piers.
  That spindliness is very visible from Riverside/Thomas Edison Parkway.

### 1997 — continuous tied arch
- Two **arch ribs**, one at each deck edge (semi-through: rib crosses deck
  level at the knuckles, 36 m inside each main pier [S]; between knuckles
  the rib is above deck, outside them it dives below deck through the
  anchor spans and merges with the tie).
- **Hangers/columns are vertical** — "steel vertical columns and hangers
  connect the arch rib and the tie girder" [S Modern Steel]. No network
  (diagonal) hangers. Above-deck portion: hangers in tension; below-deck
  anchor portions: columns in compression supporting the tie [D].
- **Tie girders**: deep (2.5 m) box at each deck edge, the dominant visual
  element from the side — a continuous deep fascia beam the full 451 m
  arch unit, stiffer/more prominent than the 1.2 m rib [S sizes].
- **Continuity**: arch+tie act together flexurally over main piers into
  85 m anchor spans — hence "continuous": the rib curve does not stop at
  the piers, it sweeps down through them [S/D]. Model one continuous
  curve pier-to-anchor-end, not a simple bowstring between piers.
- Cross-bracing between ribs overhead: present in photos as light X/portal
  frames at hanger points [E — not sourced in text; keep light or omit at
  distance, it is far less dense than 1938 portal lattice].
- **Approaches**: solid-looking concrete hammer-head piers + precast girder
  deck, deliberately simpler than 1938 truss approaches so the spans read
  as different eras [S]. US vs Canada girder type differs but side profile
  identical [S] — model one profile both sides.

## 3. Clearance / deck elevation reconciliation

- 150 ft (45.7 m) = Army Corps design requirement, quoted by HAER/MDOT/
  HistoricBridges/SAH [S]. 152 ft (46.3 m) = quoted actual clearance of
  1938 span (Wikipedia/Sarnia history) [S]. 155 ft (47.2 m) = 1997 clearance
  (TRB design paper + Wikipedia) [S]. These are clearance to **lowest steel
  over the navigation channel**, not deck height.
- Deck surface = clearance + floor-system depth. 1997: tie girder 2.5 m deep
  with deck at its top ⇒ deck ≈ 47.2+2.5 ≈ **49.7 m** [D]. 1938: floor
  system shallower at midspan; deck ≈ **48 m** [E, ±1 m]. The two decks are
  near level with each other (1997 slightly higher/wider — "slightly wider
  and higher" [S museum]).
- Grades: approaches climb at 4.25–4.65% [S]; over ~700–800 m approaches
  that is ~30–34 m of rise [D], so plaza/abutment decks sit ~15–20 m above
  water/ground [D/E]. Model deck as a grade profile: plaza ~17 m → anchor
  end ~38 m → pier ~47 m → crown ~49–50 m [E profile fitted to S grades].
  A flat deck at constant y (current hero) reads wrong from every shore
  viewpoint: real bridge is a long ramp with a shallow crown.
- Note the 1938 depth arithmetic does not perfectly close (top 64.0 −
  midspan depth 20.7 = bottom chord 43.3 m, below the 45.7–46.3 m
  clearance) — sources' height/depth/clearance were measured at different
  points/datums [flag]. For modeling, honor clearance + top height +
  pier depth, and let midspan bottom chord sit at ~46 m (depth ~18 m at
  centre) [E resolution].

## 4. Geographic alignment

- Published centre coordinate: **42.99861, -82.42361** [S Wikipedia/HAER
  listing] → corridor **x=2152, z=154** [D]. GNIS point 42.99920,-82.42380
  → x=2136, z=89 [S/D] (a label point, not necessarily span centre — flag).
  Treat (2152,154) as midpoint between the two centre-lines at main-span
  centre [E interpretation].
- HAER UTM endpoints (zone 17): US 383020E/4761520N, Canada
  384940E/4760800N [S] ⇒ ΔE=1920 m, ΔS=720 m, distance 2051 m,
  **azimuth 110.6°** [D]. Consistent with "east-southeasterly" [S] and with
  plaza-to-plaza length ~2,444 m along the curved alignment [S/D].
- Unit vectors [D]: along-bridge (toward Canada) u=(0.936, 0.352) in (x,z);
  toward north side p=(0.352, -0.936). Centre-lines offset ±19.05 m [D]:
  1938 (north) centre at main centre ≈ (2159, 136); 1997 (south) ≈ (2145, 172).
- Derived pier/anchor positions (straight-axis model, ±20 m [E]):

  | point | x | z | lat | lon |
  |---|---|---|---|---|
  | 1938 main pier W (US bank) | 2034 | 90 | 42.99919 | -82.42505 |
  | 1938 main pier E (CA bank) | 2283 | 183 | 42.99835 | -82.42200 |
  | 1997 main pier W | 2014 | 123 | 42.99889 | -82.42531 |
  | 1997 main pier E | 2277 | 222 | 42.99800 | -82.42208 |
  | 1938 anchor tower W / E | 1941 / 2376 | 55 / 218 | — | — |
  | 1997 anchor-span end W / E | 1934 / 2356 | 93 / 252 | — | — |
  | Straight-axis abutment W (1938, ±996 m) | 1226 | -214 | 43.00192 | -82.43496 |
  | Straight-axis abutment E (1938) | 3091 | 487 | 42.99562 | -82.41209 |

  All [D] from centre + azimuth + [S] span lengths. Piers sit on the banks,
  not in the channel [S HAER "piers on opposite banks"].
- **Ends curve south** [S HAER]: straight extrapolation puts the west
  abutment at z=-214, but the US plaza (Elmwood St) is at approx
  x=1142, z=195 (toll place point 42.998241,-82.435999 [S place data, grade
  it low]) and Canadian plaza (Venetian Blvd, Point Edward) at approx
  x=2975, z=740 (42.993342,-82.413516 [S place data]). So both approach
  tails bend south (right, heading east) into the plazas — model approach
  centrelines as curves, straight only through main+anchor+inner approach.
  Customs/toll plazas: US at Port Huron west end (1410 Elmwood St [S MDOT];
  historic plaza 410 Elmwood, Streamline Moderne, rebuilt 1994–96 [S]);
  Canada at Point Edward east end (1555 Venetian Blvd [S]). Toll paid on
  departure side, inspection on arrival side [S FHWA]. Plaza decks elevated
  (US slab originally 685 ft long; Canadian plaza 900 ft on fill [S HAER]).

## 5. Current hero errors, quantified

| item | current hero | real | error |
|---|---|---|---|
| Deck length | 2,700 m, x=900..3600 | ~1,862–1,992 m along a 110.6° axis | +43–45% too long; ~350–420 m overshoot each end [D] |
| Axis | due E–W, constant z | azimuth 110.6°, dz/dx=0.376, tails curve south | At hero's own ends the real axis is at z≈-317 (x=900) and z≈698 (x=3600) vs hero z=150: **~470–550 m lateral error** at the tips [D]. Even at hero centre x=2250, real mean z≈191 vs hero 150 (41 m north) [D] |
| Main-span centre | implicitly x=2250 (towers 2050/3050, "span" 1000 m) | x≈2152, main spans 265/281 m | centre ~98 m too east; implied main span ~3.6× too long [D] |
| Separation | 28 m (z=136/164) | 38.1 m perpendicular | 10.1 m (26%) too tight; decks nearly touch vs real clear gap ~24 m between deck edges [D] |
| Deck width | 13 m both | 11.6 m (1938) / 15.5 m (1997) | 1938 +12% wide, 1997 −16% narrow; equal widths erase the era contrast [D] |
| Deck height | y=46 flat | deck ~48–50 m at crown, ramping to ~17 m at plazas | ~3–4 m low at crown; flat profile misses ~30 m of approach fall [D] |
| Towers/cables | 108 m stick towers + suspension cables | no towers/cables at all; tops 64/71 m | wrong structure type; silhouette 37–44 m too tall [D]. (Ironically the rejected 1920s suspension proposals are what the hero resembles.) |
| Which is which | identical twins | north=1938 truss westbound, south=1997 arch eastbound | direction/era assignment absent [S] |

What the hero accidentally got right: mean z=150 at mid-river is within
~4 m of the real centre z=154 at x=2152 [D], and deckY=46 ≈ clearance
height. Everything else should be rebuilt on the axis in §4.

## 6. Visual identity

- **Steel paint**: light grey both spans. 1997 documented light-grey
  urethane topcoat [S]; 1938 reads the same pale grey in photos [E].
  Slight tone difference is fine (1938 a touch darker/weathered [E]) but
  do NOT paint either span blue or green — a "distinctive blue paint"
  claim on one low-grade web page is contradicted by the paint spec and
  every photo; reject it.
- **Concrete**: main piers pale concrete with incised horizontal banding
  and beveled shaft corners (1938, decorative [S]); 1997 hammer-head
  approach piers plain concrete [S].
- **Deck/barriers**: dark asphalt wearing surface [S 1997 bituminous];
  concrete traffic barriers + metal pedestrian railing (1997 [S]);
  1938 railing = two horizontal channels + vertical pickets at 5 in
  intervals + pipe top rail [S HAER, historic; current barrier form E].
  Lamp standards along deck [S HAER].
- **Lighting (signature)**: **blue decorative lights outlining the arch/
  top-chord curve of BOTH spans** — first switched on at the 1997 opening
  [S local history], blue metal-halide replaced by blue LED on both spans
  Sept 2026, "preserves the historic blue lighting" [S FBCL]. Warm-white
  roadway lighting on deck [E/photo]. Night model: blue point/line lights
  following both top chords + warm deck lights is THE night silhouette.
- **Navigation lights**: red/green channel/pier lights under main span
  seen in night photos [E — standard practice, not sourced per-fixture];
  small red obstruction beacons on crowns [E]. Keep subtle.
- **Signage**: I-69/I-94 shields US side, Ontario 402 crown Canada side,
  border/USA–Canada marker at midspan, flags at plazas [E general; route
  numbers S]. No big name sign on the steel itself [E].
- Reference photos (look, never trace/download): HistoricBridges gallery
  https://historicbridges.org/bridges/browser/?bridgebrowser=truss/bwb/
  (overview + detail + construction galleries); HAER 48 photos in
  https://historicbridges.org/truss/bwb/mi0524.pdf ; Modjeski timeline
  https://www.modjeski.com/about/history-timeline/1930-1939/blue-water-bridge/
  (1938 single-span and twin views); FBCL night photo
  https://federalbridge.ca/the-federal-bridge-corporation-limited-completes-energy-efficient-led-lighting-upgrade-on-the-blue-water-bridge/

## 7. Modeling spec (parametric, metres, ready to code)

Local frame per span: s = distance along axis from main-span centre
(+ toward Canada), n = lateral offset from span centreline, y = height
above water. World: `pos = C + u*s + p*(sideOffset + n)`, C=(2152,154),
u=(0.936,0.352), p=(0.352,-0.936), sideOffset = +19.05 (1938) / −19.05 (1997)
with sign convention p pointing north [D]. Approach tails: blend s beyond
|s|>~650 m onto a southward curve toward plaza points §4 [E].

### Shared
- Deck profile y_deck(s): crown 49.5 (1997) / 48.5 (1938) at s=0, falling
  at ~4.5% beyond |s|=140 m to ~18 m at |s|=930 m [E fitted to S grades].
  Simple form: `y = crown − 0.045*max(0,|s|−140)`, clamp min 16.
- Deck slab: box strip, thickness 0.6 m visual [E], asphalt top, concrete
  edge barriers 1.1 m [E], lane markings 3 lanes [S count].

### 1938 truss (all [S] lengths, [E] member sizes)
- Truss unit s = −240..+240 m (480 m [S]); panel length **16.6 m** [D:
  435 ft suspended = 8 panels, 218 ft cantilever = 4, 326 ft anchor = 6;
  54.4 ft panels divide all three exactly — almost certainly the design
  panel]. 28 panels total, 29 panel points per truss plane.
- Truss planes at n = ±5.5 m [E within 11.6 m width]; roadway 9.75 m [S].
- Top chord y_top(s): parabola peaking 64.0 m at s=0, ~58 m over piers
  (s=±132.7), ~44 m at anchor ends (s=±240) [E fit to S height/depths].
  `y_top = 64 − 20*(s/240)^2` gives 58.0 at piers, 44.0 at ends [D/E].
- Bottom chord y_bot(s): 46.0 at centre [E §3], diving to ~26 m over piers
  (depth ~32–34 m [S]), ~30 m at anchor ends (depth 14.6 [S] under
  y_top 44 ⇒ 29.4 [D]). Piecewise-linear through
  (−240,29.4),(−132.7,26),(0,46),(132.7,26),(240,29.4), smoothed [E].
- Members per plane: top/bottom chord segments between panel points
  (box 0.9×0.9 m chords [E]), verticals at panel points (0.6×0.6 [E]),
  Warren diagonals alternating per panel (0.55×0.55 [E]); heavier
  (×1.4) within one panel of piers and at suspended-span junctions [E].
- Overhead: portal frame at each panel point over deck (top strut +
  X diagonals in plan between top chords, 0.4 m members [E]) — only where
  y_top − y_deck > 6 m, i.e. most of main unit [E].
- Main piers at s=±132.7: twin concrete shafts (each ~3×3 m [E], centres
  n=±5.5) from y=−2 to y≈26 (16.2 m above ground/waterline [S] + bank
  offset [E]), cross beam near top, slight taper, banding texture [S form].
- Anchor towers at s=±240: 4 steel legs (0.61×0.61 m = 2 ft [S]) at
  n=±5.5, s±4 m [E], ground to y≈30, X-braced faces [S form].
- Approaches |s|=240..~990: first 141 m (260+204 ft [S]) deck truss
  (bottom chord ~14 m below deck, Warren diagonals, no overhead) [S/E];
  then girder spans 13–24 m [S 44–80 ft] on braced steel bents/towers
  every ~20 m [E from S span counts], legs 0.5 m, X-bracing [E].
  Deck width stays 11.6 m widening near plaza [S].

### 1997 tied arch
- Arch unit s = −225.5..+225.5 m (451 m [D]); main piers s=±140.5 [D],
  knuckles s=±104.5 [D from 209 m arch], anchor ends s=±225.5 [D].
- Ribs at n = ±7.2 m [E within 15.5 m width]; rib box 1.2×1.2 m [S].
- Rib curve y_rib(s): parabola peaking 71.0 m [S] at s=0, crossing deck
  (~48 m) at knuckles s=±104.5 [D], continuing below deck to merge with
  tie at anchor ends y≈36 m [E]. Fit `y_rib = 71 − k*s^2` with
  k=(71−48)/104.5²=0.002106 ⇒ y=29.5 at piers, below tie at ends — clamp/
  blend into tie for |s|>190 [E]. Flattened profile (rise/span ≈ 23/209
  above deck) is the visual match to 1938 [S design intent].
- Tie girders at n=±7.2, box 1.2 wide × 2.5 deep [S], top at deck level,
  continuous s=−225.5..225.5 [S/D]. This deep fascia must be visible.
- Verticals: hangers/columns at spacing **13.1 m** [E: 209/16] from
  s=−104.5..104.5 above deck (17 per rib) and continuing as columns
  through anchor spans to ±225.5 (~35 per rib total), box 0.45×0.45 [E].
  Vertical only — no diagonals [S].
- Floor beams under deck at each vertical [S form], 0.8 m deep [E];
  light overhead X-bracing between ribs at every 2nd hanger [E].
- Main piers s=±140.5: concrete column under each rib [S], ~3.5 m dia./
  square [E], water/bank to tie underside (~44 m at pier [D profile]);
  anchor piers at s=±225.5 with counterweight block [S form].
- Approaches |s|=225.5..931: precast girder deck (depth ~2.2 m [E]) on
  concrete hammer-head piers every ~38 m [E from 39-span total [S]]:
  single central column ~2.5 m + hammer-head cap under deck width [E form,
  S type]. Width 15.5 m [S]: 3 lanes 3.6 m + shoulders + sidewalk split
  [E]: e.g. sidewalk 2.0 m north side, barriers, shoulders 2.5/1.5 m.

### Triangle budget / LOD [E]
- Instanced unit-box members (12 tris each): 1938 truss planes
  ~2×(56 chords+29 verticals+28 diagonals)=226, overhead ~84, approaches
  bents/girders ~400; 1997 ribs 2×48 segments, verticals 70, ties/floor
  ~80, approach piers ~40×3. Total both spans ≈ 1,100–1,400 instances
  ≈ **15–20k tris** + deck strips/piers ≈ **25k tris LOD0**. Trivial.
- LOD1 (>1.5 km): chords/ribs as segmented ribbons, diagonals/hangers as
  alpha-tested planes or dropped, keep: twin silhouettes, separation,
  crown heights 64 vs 71, deep 1997 tie fascia, 1938 bottom-chord dive
  at piers, approach leg spindliness vs hammer-heads. ~3–5k tris.
- Night LOD: blue emissive points/lines along both top chords/ribs [S
  lighting], warm deck light strip, red/green channel lights [E].

### Silhouette priorities by viewpoint [E]
- **Downtown / Thomas Edison Parkway (south, looking north)**: 1997 arch
  in front, taller (71) and cleaner; 1938 truss lattice behind/above
  deck line; blue outlines both. Separation gap must read.
- **Fort Gratiot Light (northwest, looking southeast)**: 1938 truss in
  front — dense Warren web + portal lattice is the hero; 1997 rib behind.
- **Sarnia waterfront (southeast, looking northwest)**: 1997 in front,
  approach hammer-heads + curve south into Point Edward plaza.
- **Point Edward / Canadian shore (northeast, looking southwest)**:
  1938 in front, anchor tower + deck-truss approach transition visible.
- From all shores: long graded approaches (not flat), piers on banks with
  clear channel, no towers, no cables.

## 8. Era facts for the slider

- **Pre-1938**: no bridge. Port Huron–Sarnia ferry: company established
  1881 [S SAH] (licensed sail ferry 1836, steam from 1850 [S Sarnia Hist.
  Soc.]); auto ferries from 1921 [S]. Sarnia dock at foot of Cromwell St;
  Port Huron dock in Black River, from 1930s on St. Clair north of Black
  River [S Sarnia Hist. Soc.]. Final boats incl. *City of Sarnia* /
  *City of Port Huron* [S]. Ferry ops ceased <1 yr after bridge opened;
  passenger-only ferry 1946–1957 [S]. Rail crossing was the St. Clair
  Tunnel (1891) [S] — no rail bridge here in any era.
- **1938–1997**: single 1938 span, two-way. Originally 2 lanes + sidewalks
  [S]; sidewalks removed 1980s, 3rd (centre) lane added [S]. Streamline
  Moderne US plaza until 1990s rebuild [S]. Blue decorative lighting is a
  **1997** feature [S] — pre-1997 night = roadway lamps only [E].
- **1997–1999**: new span carries both directions while 1938 renovated
  (deck replaced/widened) [S MDOT/Modjeski].
- **1999–present**: couplet as §1. 2018 pier protectors/gussets westbound;
  eastbound closed May–Oct 2024 for redeck/coating [S]. Blue LED relight
  Sept 2026 [S FBCL] — same blue look, no visual era change.

## Sources

- [MDOT-HIST] MDOT, Blue Water Bridge history (directions, dates, plazas):
  https://www.michigan.gov/mdot/programs/bridges-and-structures/blue-water-bridge/history
- [MDOT] MDOT Blue Water Bridge page:
  https://www.michigan.gov/mdot/programs/bridges-and-structures/blue-water-bridge
- [MDOT-2025] MDOT testimony to Michigan House Transportation Subcommittee,
  2025-09-17 (truss 6,534 ft / arch 6,109 ft, widths 40/51, heights 210/233):
  https://www.house.mi.gov/hfa/PDF/Transportation/Transportation_Subcmte_Testimony_BlueWaterBridge_9-17-25.pdf
- [HAER] Historic American Engineering Record MI-16-A (1995): axis, lengths,
  truss depths, piers, anchor towers, approaches, grades, plazas, UTM:
  https://historicbridges.org/truss/bwb/mi0524.pdf
- [HB] HistoricBridges.org, original/westbound span (arch-cantilever
  explanation, approach lengths, clearance, MDOT findings text):
  https://historicbridges.org/bridges/browser/?bridgebrowser=truss/bwb/
- [SAH-1] SAH Archipedia, First Span: https://sah-archipedia.org/buildings/MI-01-SC13
- [SAH-2] SAH Archipedia, Second Span: https://sah-archipedia.org/buildings/MI-01-SC13.1
- [MODJ] Modjeski & Masters history timeline (871 ft, 125 ft south, dates):
  https://www.modjeski.com/about/history-timeline/1930-1939/blue-water-bridge/
- [MODJ-2] Modjeski & Masters, Second Blue Water Bridge design:
  https://www.modjeski.com/projects/arch/second-blue-water-bridge-design/
- [MSC-1997] Modern Steel Construction, Oct 1997 (anchor 85 m, knuckle
  36 m, arch 209 m, rib 1.2 m, tie 1.2×2.5 m, vertical hangers, light grey
  paint, 4.65% grade, sidewalk):
  https://vpn2.modernsteel.com/globalassets/modern-steel/archives/1997/10/1997v10_international.pdf
- [TRB] Kulkarni (MDOT), "A Second High-Level Blue Water Bridge" (155 ft
  clearance, tied arch): http://onlinepubs.trb.org/Onlinepubs/conf/1995/cp7/cp7v1-026.pdf
- [TRID] "Building the Second Blue Water Bridge" (39 spans, girder types):
  https://trid.trb.org/View/474931
- [FHWA] FHWA Blue Water Bridge site report, Apr 2002 (directions, plazas):
  https://ops.fhwa.dot.gov/freight/freight_analysis/blue_water/index.htm
- [FBCL-LED] Federal Bridge Corporation, LED lighting upgrade, Sept 8 2026
  (blue decorative lighting both spans):
  https://federalbridge.ca/the-federal-bridge-corporation-limited-completes-energy-efficient-led-lighting-upgrade-on-the-blue-water-bridge/
- [FBCL] Blue Water Bridge Canada: https://www.bluewaterbridge.ca/
- [MUSEUM] Lambton Heritage Museum (north=westbound original, south=
  eastbound twin, half-through arch, decorative piers):
  https://www.heritagemuseum.ca/learn/articles-stories/the-blue-water-bridge/
- [SARNIA-HIST] Sarnia Historical Society, ferries + second span (125 ft):
  https://sarniahistoricalsociety.com/story/sarnia-port-huron-ferries/
  and https://sarniahistoricalsociety.com/story/second-span-added-to-blue-water-bridge/
- [MIDWEST] Midwest Steel, Canadian side (main 922 ft, back spans 280 ft):
  https://www.midweststeel.com/our-projects/blue-water-bridge---canadian-side.html
- [WIKI] Wikipedia, Blue Water Bridge — cross-check only (widths, heights,
  clearances 152/155, coordinates 42.99861,-82.42361):
  https://en.wikipedia.org/wiki/Blue_Water_Bridge

## Uncertainties (explicit)

1. 1938 length has four legitimate values by definition (§1) — model
   ~1,970 m visible structure, label inventory length 1,883 m if shown.
2. Clearance 150 (design) vs 152 ft (actual) 1938; deck heights derived,
   ±1 m. Height/depth/clearance arithmetic does not perfectly close (§3).
3. Centre coordinate is a published label point; pier lat/lons in §4 are
   derived from axis model, ±20 m, not surveyed. Plaza points are
   low-grade place data.
4. 1997 hanger spacing/count, overhead bracing density, lane/shoulder
   split, member sizes (except rib/tie), navigation-light fixture layout:
   estimates [E] from form/photos, not drawings.
5. 1938 panel length 16.6 m is derived [D] from exact division of
   suspended/cantilever/anchor lengths; panel count not stated in sources.
6. Second-span opening: July 22, 1997 (MDOT/Modjeski) vs July 12 walk
   (museum) — use July 22 for traffic, July 12 was likely the walk.
