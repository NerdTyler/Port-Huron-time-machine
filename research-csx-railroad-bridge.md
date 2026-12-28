# CSX / Pere Marquette Railroad Bridge — bespoke model

the maintainer, 2026-12-27 13:46 EST, verbatim: "MODEL THE CSX RAILROAD BRIDGE please"

## Audit of what stood before (v1.0.82)
A generic bascule from the shared hero builder, wrong in the ways that
matter: 44 m leaf (documented main span 173 ft = 52.7 m, structure
234 ft = 71.3 m, width 18 ft = 5.49 m), arbitrary 0.6 rad alignment
with no rail way to mesh into, round-number estimated position
(42.974,-82.420), plate-girder sides instead of the through truss, no
operator tower, no south approach span, counterweight a plain box,
and boats were explicitly never held at this span (traffic boats
skipped it: clearance was null). Demolished-layer record sat 333 m
away at (2450,2555). No chip, no exhibit label, search only via the
demolished record under a different name.

## Documented form (sources checked 2026-12-27)
- HistoricBridges.org, Pere Marquette Railroad Bridge: main span
  173.0 ft (52.7 m), structure 234.0 ft (71.3 m), roadway 18 ft
  (5.49 m), 1 main + 1 approach span; metal 8-panel rivet-connected
  Warren through truss, single-leaf Abt bascule, approach spans metal
  through girder; built 1931 by American Bridge Company; demolished
  April 2023. Warren through-truss leaf, riveted connections, built-up
  beams with v-lacing and lattice; tracks remained on the bridge;
  operator building standing boarded up; small through plate-girder
  approach span on the SOUTH side with American Bridge Co. 1931
  plaque. Abt mechanism: counterweight pin-linked, rotates opposite
  the leaf; motor carriage with two motors and pinion walks a fixed
  rack; basket counterweight of riveted steel plate filled with
  concrete. Eight Abt bascules ever built.
- The Keel, "Remembering the Pere Marquette Railroad Bridge": leaf
  lowered into place 10 July 1931 replacing the old downtown (1898
  swing) bridge; draw 100 ft wide, largest on the Pere Marquette;
  locked upright 1975 after decommissioning; demolished April 2023;
  Port Huron Yacht Club bought the land 2011.
- Published coordinates 42.973761,-82.420287 (bridgehunter via
  HistoricBridges locator). River mile 0.09, Black River mouth.
- Conflicts kept labelled: locked raised 1975 (Keel) vs 1980 (CSXT
  Historical Society journal); operable as late as 1978 / last
  confirmed movement 1973 (michiganrailroads.com comments, railfan
  grade). 1975 used in the model, conflict in label text.
- research-rail.md: Court Street Yard along the St. Clair River
  reached over this bridge; brick depot end of Water St south of the
  drawbridge; track north abandoned 1975.

## Modelled (site/index.html buildCSXBridge, movable system)
- 52.7 m 8-panel Warren through-truss leaf with verticals at every
  panel point, polygonal top chord, v-lacing/lattice, gussets, floor
  beams/stringers, ties, rails, guard timbers, plank walkway, portal
  and top-lateral bracing. Pivot north bank, leaf reaching SSW.
- Abt counterweight basket (plate ribs, rim) on its own pivot
  rotating opposite the leaf (dir -0.55), operating links, fixed
  A-frame towers, trunnion bearings, fixed rack teeth, motor
  carriage with two motors and pinions at mid-travel.
- South through plate-girder approach span 18.6 m (structure minus
  main span) with stiffeners and plain builder's plaque, rest pier,
  pivot pier, fender piles, south abutment.
- Operator/interlocking tower, boarded window/door (abandonment
  state documented), hip roof. Position estimated.
- Track stubs on embankment/ballast meshing into both banks (north
  toward Holland Ave industries, south toward Court St yard);
  alignment estimated perpendicular to the channel bend, labelled.
- Era states: absent pre-1898; 1898 swing predecessor (rotates
  sideways, boats pass side channel) 1898-1930; Abt operates for
  boats 1931-1974 (index boats held until leaf up, traffic boats
  request via clearance 4.6 m estimated); locked raised snap pose
  1975-2022; demolished 2023, absent today -- no invented remnants.
- Walkable: movable walk candidates cover leaf + approaches;
  locked-raised leaf is a gap from ground hint, walkway plank on
  deck. Clearance closed ~4.6 m estimated (deck 5.6 m estimated);
  pleasure boats 3.0 m fit under, sail/index masts request opening.
- Chip "CSX Railroad Bridge", era-label timeline (swing -> Abt ->
  locked raised -> demolished site), exhibit label 64, demolished
  record renamed/coords fixed, bridges.json + shared corridor source
  (blue-water/map/build_sarnia.py) hero record corrected.

## Honest cuts
Alignment, deck height, clearance, truss height, operator-tower and
motor-carriage positions estimated -- no surveyed way survives in
open data and the structure is gone. Motor carriage modelled at
mid-travel, not animated along the rack. Paint/weathering is one
weathered state, not era-swapped. No trains cross in era (CSX route
split at the demolished bridge in traffic data; historic PM route
not reconstructed). the maintainer QA owed: slider 1900/1950/2010/2026 at
the mouth, boat transit 1950, walk the deck 1950 vs locked 2010,
search "CSX Railroad Bridge".
