# Hospitals — phased growth (the maintainer 2026-12-24 09:58 EST)

the maintainer, verbatim: "The hospital too / It slowly got added on"

Method: documented phase years from hospital/institutional histories;
massing layout within each campus estimated from present footprints in
`site/data/buildings.json` (McLaren cx1652,cz1470 181x231 m; Lake Huron
cx1344,cz4886; Bluewater civic cx4878,cz2535) and address points.
Original geometry, plain-text signs, no logos/imagery shipped.
Google Street View not viewed (generic subagent, no live browser);
open sources carried it. Facade colours/bay counts are bracketed.

## McLaren Port Huron — 1221 Pine Grove Ave
Source: McLaren official history
https://www.mclaren.org/port-huron/documents-and-links/history-of-mclaren-port-huron-7194
- 1882 first hospital built in White Park, 15 patients
  ("Port Huron Hospital and Home"). White Park today: east side of
  10th between Chestnut and White St (City of Port Huron Parks);
  USGS place coord 42.96892,-82.43241 -> world (1434,3453).
  Exact 1882 footprint estimated; building sold 1905 for $325.
- 1905 new 32-bed hospital on Richardson Street opens 8 June.
- 1918 enlarged by 18 beds (Spanish flu year), property purchased.
- 1919 name -> Port Huron Hospital.
- 1932 cornerstone, Willow Street expansion; 1937 new 105-bed
  hospital opens February.
- 1949 city gives Emergency Hospital (contagious diseases) =
  Jenks Unit. Margaret Jenks Unit later ER/children's/polio, then
  HR/admin; demolition began c.2016 as 96-year-old building
  (CDRecycler/Times Herald) -> built c.1920 bracketed, demolished
  2016 bracketed.
- 1953 new 56-bed addition north of main building.
- 1972 new east wing, 250 beds. 1978 sixth floor completed
  (ICU/CCU). 1980-82 parking structure + power plant.
- 1984 Emergency Center etc in new east addition.
- 1993 Emergency Center entrance redesign; 1998 Outpatient Center +
  Miriam F. Acheson Family Birth Place; 2003 Emergency Center
  Addition opens; 2008 ER expanded.
- 2009 Medical Office Building opens (NE campus; footprint in data
  cx1677,cz1346 year 2009).
- 2014 renamed McLaren Port Huron (12th McLaren hospital).
- 2016 Barbara Ann Karmanos Cancer Institute opens July (east
  addition, ~17,000 sq ft; Michigan Building Trades).
- 2018 South Patient Tower opens October: 4 storeys, 174-175k
  sq ft, 72 private rooms, new Emergency Center/ICU/ORs, main
  entrance canopy/lobby. North tower renovation follows.
Conflict flagged: building-trades caption says campus grew from a
"small three-story (now demolished) building on site since 1912" —
does not match 1905 Richardson opening; 1905 wing demolition year
not established, modeled replaced by 1984 east addition (estimated).

## Lake Huron Medical Center — 2601 Electric Ave
Sources: Prime Healthcare acquisition release 2015; hospital about
page via search results.
- 1954 founded by Religious Sisters of Mercy as St. Joseph Mercy
  Port Huron; original building still serves.
- "Several major expansions" — years not found in open sources
  read; modeled 1970s east wing + 1990s front/ER as ESTIMATED.
- 2015 Prime Healthcare acquisition; renamed Lake Huron Medical
  Center (144 beds then).

## Bluewater Health, Sarnia — 89 Norman St (St. Joseph's site)
Sources: Wikipedia Bluewater Health (cited institutional history),
Sisters of St. Joseph history, Sarnia Historical Society,
Infrastructure Ontario.
- 1944 construction starts; opened fully 1 Mar 1946, 150 beds
  (Sisters say completed Oct 1946 — conflict flagged, 1946 used).
- 1959 seven-storey addition, +150 beds; 1960 45-bed pediatric wing.
- 1990 re-opened as St. Joseph's Health Centre (12 Oct).
- 2003 amalgamation with Sarnia General -> Bluewater Health;
  both sites operated until 2011.
- 2007-2010 redevelopment: new seven-storey building linked to
  Norman building, Russell building renovated, new main entrance;
  ~600,000 sq ft, $319M, opened summer 2010, LEED 2012.

## Sarnia General Hospital — 220 Mitton St N (demolished)
Sources: Sarnia Historical Society; City of Sarnia planning reports;
Wikipedia Bluewater Health.
- Opened 3 Oct 1896, three-storey, 26 beds, ~$25,000, Mitton/
  George/Essex/MacKenzie site (former grammar school).
- 1920 trust -> city, municipally operated.
- 1929 south wing, +~80 beds (oldest structure in later complex).
- Jan 1953 closed; original torn down; new five-storey hospital
  opened Mar 1954, 266 adults + 50 newborns, ~$2.7M.
- Nov 1963 East Wing expansion, 315 beds (first psychiatric unit).
- 2003 amalgamation; vacated 2011 (city report: formally Jan 2012 —
  conflict flagged); derelict; demolished 2017-2018 for housing.
  Modeled absent from 2018, foundation ghost after.

## Interiors
Lobby/ER archetype per campus era (reception, waiting, ER bays,
nurses station, ward beds). Layout estimated — no public floor
plans found; name/phase years documented. Confidence labeled
in-game basis line.

## McLaren bespoke campus fix (the maintainer QA 2026-12-25 12:38 EST)
the maintainer screenshot near 818 Lincoln Ave looking NW: "port huron
hospital is not good" — plain grey slabs, blurry aerial campus
ground, crude lots. Root causes found: (1) wing() window bands
only on +/-x faces, south faces blank; (2) two generic footprint
slabs survived suppression (shed h13.9 at 1598,1469; garage
h26.7 at 1618,1505 — stair/elevator towers mis-kinded);
(3) modern phases coloured flat grey; (4) no modelled campus
ground. Fixes in site/hospitals.js + index suppression:
windows/spandrels/cornice/base on all faces, rooftop penthouse/
HVAC, brick+glass modern state (north tower renovated to mirror
south, per McLaren campaign literature), Karmanos rippled metal
panels + glass stair towers (SmithGroup design notes), South
Tower patient-entrance canopy + ER ambulance apron, modelled
lawn/drives/striped lots/walks/landscaping, directional signage.
Rooftop heliport documented: FAA 73MI, 40x40 ft asphalt rooftop,
activated Jul 2004 (AirNav/SkyVector FAA data) — modelled 2004+
with H marking, perimeter lights, windsock. Massing layout
within campus remains estimated from footprints; phase years
documented as above.
