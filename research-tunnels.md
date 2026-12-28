# Tunnels — car tunnel under bridge roads + rail tunnel under river

the maintainer 2026-12-26, verbatim sequence:
- "the blue water bridge tunnel isnt in the map yet"
- correction: "also, the tunnel under the bridge for cars is what i meant, its just under the bridge roads"
- addendum: "the rail under the river too for the train also shoudl exist"

## 1. Pine Grove Avenue car tunnel (the one the maintainer meant)

- Pine Grove Avenue passes under the Blue Water Bridge approach/plaza
  roads on the Port Huron side. Locals call the underpass "this little
  tunnel": concrete sidewalk, dark ribbed underside, overhead lights,
  multi-lane road beside the walkway (2026 social video description,
  look-notes only, nothing shipped).
- Documented form change: in the early 1990s the customs/toll booths
  were reconfigured for the twinning project; on the American side the
  I-beam girder overpass crossing Pine Grove Avenue was replaced by a
  much wider embankment, with a four-story customs office in the center
  (Blue Water Bridge history). That widening is what turned an open
  overpass into a tunnel-length underpass.
- Model: alignment from baked streets.json Pine Grove Avenue points
  (1011,38) -> (1049,108) -> (1123,233) -> (1172,321) -> (1214,397).
  Tunnel section modelled (1058,128)-(1186,345), ~235 m, ESTIMATED
  length; era switch ESTIMATED 1992 for "early 1990s". Before that,
  1938-1991: shorter I-beam girder overpass, open sides, steel
  girders. Before 1938: no bridge, no underpass.
- Drivable/walkable: the road and traffic already ran through; the
  model adds ceiling slab, ribs, lights, side walls, sidewalk, lane
  dashes, portal brows, wing walls, embankment shoulders, plain-text
  signs. Player walk surface uses nearest-candidate logic, so walking
  under stays under; driving through uses the road surface.
- Also documented but NOT public/modelled as a route: a utility
  tunnel runs under the toll booths (Kiwa SUE case study), and plaza
  reconstruction included pedestrian elevator/stair access to
  underground pedestrian tunnels (HRC). Those are staff/utility, not
  the car tunnel the maintainer meant; noted here, not invented as public
  passages.

## 2. St. Clair rail tunnel under the river (bonus, also ordered)

Documented (research-rail.md §2, NPS NHL nomination 70000684,
Wikipedia/American-Rails cross-check 2026-12-26):

- 1891 bore: opened Sept 1891 (first engine 9 Apr 1891, first freight
  24 Oct 1891). 6,025 ft / 1,836 m portal to portal, 19 ft 10 in /
  6.05 m diameter cast-iron tube, single track. River only ~2,290 ft
  wide; most of length is approach grades ~2%. First full-size
  subaqueous rail tunnel in North America; first international
  underwater tunnel.
- Portals: rough-cut/quarry-faced limestone, about 140 ft wide x
  36 ft tall (42 x 11 m), circular opening ~20 ft, date stone 1890,
  nameplate ST. CLAIR. US portal 200 ft west of 10th Street centre
  line, between Cedar and Beard; approaches ~55 ft below grade,
  2,700 ft US / 3,500 ft Canadian open cuts (NPS).
- Electrification: catenary by 1907, box-cab electrics regular
  service 17 May 1908 after asphyxiation deaths; retired 1958
  (last run 28 Sept 1958), diesels through, ventilation fans added.
- Replacement: oversize cars (hi-cube, autorack, intermodal) could
  not fit; went by rail ferry/barge until new bore. Construction
  from 1993 (TBM driven Canadian to US, ~89 ft / 27 m north of old
  bore, narrowing to 55 ft at Sarnia portal), opened to traffic
  1994, dedicated 5 May 1995. 6,129 ft / 1,868 m, 27 ft 6 in /
  8.4 m bore, double-stack capable. Renamed Paul M. Tellier Tunnel
  Nov/Dec 2004; sign over each portal.
- Old bore sealed 1994/95, still exists underground, NRHP-listed.
- Modern traffic ~18 freight trains/day (2019 TSB).

Model (site/tunnels.js + traffic.js fix):

- Both bores as segmented tubes under the river with depth sag,
  ring joints, interior rails/walkway/lights near US end (fly-in
  explore; no walk collision inside bore — honest cut).
- Portal faces both banks, both bores, wing/retaining walls,
  approach cuts with ballast/rails, signal gantry, catenary portals
  1908-1958, ventilation fan house 1958+, sealed plug + fence +
  SEALED 1994 sign on old bore 1994+, construction scene 1889-90,
  new-bore construction sign 1993, Tellier signs 2004+.
- Mid-river museum marker sign "ST. CLAIR TUNNEL BELOW" (labelled
  museum dressing, not a real navigation marker).
- Trains: traffic.js previously rode surfaceY across the river —
  visible driving on water. Fixed: units hidden between portals
  (x 1395-3235, z 4150-4900), approach dip to -13 m at portals,
  pre-1994 consists offset 27 m south into the 1891 bore. Track
  ballast/rails likewise hidden in the bore and dipped on approaches.
- Portal coordinates from OSM tunnel geometry in research-rail §9.3:
  active bore (42.96022,-82.43302) -> (42.95849,-82.41020), converted
  to corridor metres US (1385,4420), Sarnia (3245,4612); old bore
  offset south ~27 m. Approach dressing length/positions estimated.

## Honest cuts

- Car tunnel length and 1992 switch year estimated; no surveyed
  underpass drawing found in open sources.
- Rail bore interior explore is fly-only; player ground collision
  does not follow the bore. Train consists still generic traffic
  silhouettes; tunnel-electric swap at portals not animated.
- Utility/pedestrian plaza tunnels documented but not modelled
  (staff-only, exact public geometry unverified).
