# 1953 F4 tornado — Port Huron / Sarnia (the maintainer 2026-12-26)

the maintainer: "make sure the tornado in the 50s in Port Huron and the damage
is reflected" + "it was an f4 tornado apparently 1953" + "use real
weather data for data in the simulation too".

## Documented record (verified)
- Thursday 21 May 1953. Violent F4 (Fujita scale, retrospective).
  Touched down 4:21 p.m. EDT near Smiths Creek, MI (~10 mi SW of
  Port Huron), moved ENE ~35 mph through Tappan, devastated the
  southern edge of Port Huron ~20 min later: widespread F3/F4 damage,
  2 killed, 68 injured in Port Huron; close to 400 homes damaged or
  destroyed in the US (300 damaged + 90 destroyed in one summary),
  US losses $2.6M (1953 USD).
- Crossed the St. Clair River, entered Canada ~5:45 p.m. just south
  of Sarnia Harbour, over 1 mi wide at peak (SPC US segment max
  width 1,760 yd; total path estimates 75-90 mi to south of
  Stratford, dissipating ~7:00 p.m.; likely a tornado family after
  Sarnia, possibly up to four tornadoes).
- Downtown Sarnia: nearly 100 commercial buildings damaged, 150+
  homes damaged/some levelled, 250+ buildings total. Vendome Hotel
  (waterfront, four floors) lost many upper floors; Taylor's
  furniture store on Christina St lost upper floors; Imperial Bank
  hit; the old Imperial Theatre auditorium completely collapsed /
  roofless, later demolished (it stood several doors north of the
  present Imperial/Capitol building — do not model the current
  theatre as the collapsed one). Steel-reinforced telephone
  exchange minimally damaged. City Hall (Christina, 1953 site)
  undamaged amid rubble. CHOK radio severely damaged. Debris
  cluttered Christina St, trees toppled along a half-mile-wide
  swath, 20+ blocks uprooted trees/tangled cables/roofless houses,
  Oxford St area south of Exmouth damaged exiting the city.
- Canada: 5 killed (incl. one in central Lambton), 48 injured
  (38 by glass/debris in Sarnia accounts), 500 homeless/evacuated.
  Total: 7 fatalities, 117 injuries, $17.6M (1953 USD) in most
  summaries; Lambton Archives says $10M, County of Lambton $5M in
  Sarnia / $59.7M in 2000 dollars — figures conflict, reported as
  reported. Lambton County page also says F3 for the Sarnia strike
  vs F4 overall rating — flagged, F4 is the tornado's max rating.
- Preceded in Sarnia by heavy rain + golf-ball hail, credited with
  clearing streets and reducing casualties. Imperial show had ended
  ~15 min earlier.
- SPC US segment: start 42.92,-82.60, end 42.98,-82.42, 10 mi,
  1,760 yd max width, F4, 2 deaths, 68 injuries.
- Other 1950s tornado near Port Huron: 8 June 1953 F4 (Flint-
  Beecher outbreak) passed ~11 mi away, 33.8 mi path — outside the
  city/map core, not a Port Huron strike; noted, not modeled as
  city damage.

## Real weather data (documented actual day)
NOAA GHCN-Daily station USC00206680 PORT HURON (42.975,-82.4194),
file historical/weather-ncei/USC00206680_port_huron.dly (1933+):
21 May 1953: TMAX 23.3 C, TMIN 13.3 C, TOBS 18.9 C, PRCP 14.5 mm,
SNOW 0, WT11 = 1 (high/damaging winds flag). The full GHCN daily
record 1933-2026 is now bundled as site/weather-daily.js feeding
window.PHTM_WEATHER_DAILY, so actual-day weather mode uses real
station observations where they exist (labelled documented) and
falls back to ERA5 normals + seeded variation (labelled estimated)
before 1933 / on missing days. Cite GHCN-Daily doi:10.7289/V5D21VHZ.
Station moves/instrument changes not homogenized.

## Modeling (site/tornado-1953.js)
Era scene only: 1953 = damage year (debris, roofless/damaged
houses along the documented path corridor Smiths Creek -> south
Port Huron -> river -> downtown Sarnia -> Oxford/Exmouth exit,
fallen trees/poles, damaged commercial blocks Christina/Front,
collapsed old Imperial auditorium shell, Vendome/Taylor upper-floor
loss), 1954-55 = recovery (scaffolds, repaired roofs, debris
cleared, some vacant lots), 1956+ = healed (no damage dressing).
Path corridor and damage placement are estimated dressing inside
the documented swath; no deaths depicted, no spectacle. Exhibit
label 53 documented with conflicts stated.

Sources: en.wikipedia.org/wiki/1953_Sarnia_tornado (Grazulis 1990
cited therein); lambtonarchives.ca Tornado of 1953;
lambtoncounty.ca Past Emergencies; sarniahistoricalsociety.com
The Tornado of '53 + personal account; theweathernetwork.com
21 May 1953 history; tornadohistorymap.com SPC segment record;
NOAA GHCN-Daily USC00206680.

## 909 Bancroft + backyard tents (the maintainer's mother, via the maintainer 2026-12-26)
the maintainer, verbatim: "can we model some houses without a roof, for
example 909 bancroft (per my mother) lost its roof in that storm"
+ "the roof went across the street and down a house" + "im sure
other houses had similar effects happen to them. people had to
live in tents in the back yards of their house".
- Credit: the maintainer's mother, family oral history relayed by the maintainer
  2026-12-26. Not upgraded to documented; no quote invented
  beyond the maintainer's own words above.
- 909 Bancroft St in address index (1548,4050); footprint
  centroid 1547,4043, ~8.3x10.7 m, h 5.8, built 1918
  (buildings.json), south side of Bancroft inside the south
  Port Huron swath. Generic stock excluded in index.html;
  tornado-1953.js builds the house every era 1918+: intact,
  1953 roofless with broken rafters/debris, displaced roof
  section across the street (north side) and one house down
  (direction estimated, landing x1567,z4067), backyard tent
  south yard; 1954 tarp+scaffold+tent; 1955 re-roofing
  (one slope shingled, one rafters); 1956+ healed intact.
- Elsewhere along the documented swath: roofless houses,
  displaced roof sections in yards, and canvas backyard tents
  at damaged houses, 1953 damage + 1954-55 recovery, all
  placement estimated and labelled as such in census/label.
  Respectful: no figures in tents, no deaths depicted.
- Exhibit label bancroft-909-tornado (oral-history) added;
  labels +1 (54 at writing; concurrent lanes may add more).
