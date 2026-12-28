# Lexington + St. Clair + Capac expansion (the maintainer, 2026-12-26)

Orders, verbatim: "include lexington in the map" (12:43 EST),
"and marysville" (already in ring — verified, counts in checkpoint),
"and st clair", "smiths creek also" (already in ring — verified),
"Expand to Capac too" (tapped).

## Extent decision
- New bbox lon -82.97..-82.30, lat 42.775..43.295. Origin 43.0/-82.45
  FIXED; existing extent (-82.65..-82.30, 42.89..43.17) preserved
  verbatim (additive ring merge, same law as 2026-12-25 expansion).
- North strip to 43.295 covers Lexington village (43.268) + harbor,
  Croswell (43.272,-82.617), Worth/Lexington Twp shore.
- South strip to 42.775 covers St. Clair city (42.820), East China,
  Courtright ON across the river.
- West strip to -82.97 covers Capac (42.997,-82.931), Emmett, Yale,
  Memphis, Richmond, Armada edge.
- DEM 6700x5200 extent-exact; core DEM preserved byte-for-byte,
  strips fetched from USGS 3DEP 2026-12-26 (full-extent export 502s;
  strip fetches verified extent == requested).
- Aerial: NAIP 2022 west / SWOOP 2025 east for north+south strips
  full width; far-west Capac strip aerial is corridor/town tier
  (M-21/I-69 band, Yale, edge columns) for size/perf — unfetched
  rural west chunks render terrain-green fallback, labelled tier,
  never black. Buildings/roads/addresses cover full bbox.
- Buildings: SEMCOG (St. Clair Co incl. St. Clair/Capac, year-built),
  Microsoft ML gap-fill (Sanilac/Lexington), OSM names/addresses.
  Lexington year-built largely unknown (no SEMCOG in Sanilac) —
  era ghosting honest, famous buildings era-gated documented.
- Trees: NAIP canopy detection new strips, town-tier spacing,
  cap raised; picture-position law stands where photos exist
  (bespoke module trees), canopy % elsewhere labelled.

## Lexington (documented)
- First Euro-American settlement north of Port Huron; John Smith
  1837; named 1846 for Battle of Lexington; village incorporated
  1855; Sanilac county seat 1848 (later moved); lumber port,
  first steamboat 1846; fishing harbor; resort town 1920s.
- Cadillac House, 5502 Main St: Italianate hotel built 1860 by
  Jeremiah Jenks + John L. Woods, opened 4 July 1860; tavern to
  2016; restored 2018 with replicated porch/cupola/chimneys;
  NRHP 2018. Marker L2330 at 43.2682,-82.5312.
- Moore Public Library, 7239 Huron Ave: built 1859 as John
  Devine (first Sanilac lawyer) law office; Moore sisters deeded
  1903, library opened 17 Jan 1903. Mary Moore m. Albert E.
  Sleeper, Michigan governor 1917-20.
- Old Town Hall + Masonic Temple: 1876 three-storey Italianate,
  village fire dept + opera house below, Masons third floor.
- Charles H. Moore–Albert E. Sleeper House, 7277 Simons St,
  built 1859/c.1860, Gothic Revival/Queen Anne, NRHP 1985.
- Trinity Episcopal Church built 1874, Gothic, lumber era.
- B.R. Noble Building 1882, cast-iron Grecian columns, first
  library upstairs.
- Lexington State Harbor: harbor of refuge ~20 mi north of Port
  Huron; 1970s rubble-mound breakwater completed 1976, ~1,300 ft,
  rehabilitated 2025-26 (USACE grout curtain, dredging); 190
  berthing slips; Patrick Tierney Park, 5451 Dallas St, pavilion.
- 1909: dock ~1,200 ft into lake, no storm protection (USACE
  preliminary examination) — era harbor is dock, not breakwall.

## St. Clair (documented)
- Fort Sinclair 1764 (Patrick Sinclair, Pine River mouth);
  settled 1818; platted Palmer 1828; village 1850, city 1858;
  county seat until 1871 (moved to Port Huron); shipbuilding
  (Langell), Diamond Crystal Salt; resort hotels Oakland 1881,
  Somerville 1888.
- St. Clair Inn, 500 N. Riverside Ave: Tudor Revival, opened
  22 Sept 1926, Rotary/community stock, first hotel with central
  air conditioning (promoted), indoor pool; closed 2014,
  restored/reopened 2019; NRHP 1995.
- Murphy Inn, 505 Clinton Ave: 1836 boarding house (Farmers
  Home), among Michigan's oldest continuously operating inns.
- Palmer Park + boardwalk: 1969 HUD urban renewal expanded park;
  boardwalk billed world's longest freshwater boardwalk (~half
  mile) — claim labelled as billed.
- Pine River mouth, harbor/marina, Langell Shipyard Walk.

## Capac (documented)
- Platted 1857 by George R. Funstan + Judge DeWitt C. Walker
  (from Romeo), named for Huayna Capac, Sapa Inca; post office
  1858; Grand Trunk station 1866 (line opened to Capac 1870 —
  sources conflict, labelled); village incorporated 1873.
- Depot: 1914 wood-frame station (fourth), closed 1973, moved
  1988 ~3/4 mi NE, reopened 1994 as Capac Community Historical
  Museum.
- Palmer House hotel, 3-storey brick by 1912 across Main from
  depot; State Savings Bank founded 1898, failed June 1912;
  chicory mill, paper mill, cattle pens/stockyards.
- Preston Tucker born near Capac 1903.
- Algonquin village/burying ground ~1 mi north (pre-settlement;
  acknowledgment only, no pinpointing/rendered graves).

## Marysville / Smiths Creek verification
Counts recorded in CHECKPOINT-sarnia.md expansion entry
(buildings/addresses/search/tour/tornado touchdown).
