# Satellite ground by era (the maintainer 2026-12-27)

the maintainer verbatim: "I'd like to have the satellite image disappear when
it is not relevant for the year/era" + "with the aerials matching
the ground for the era if one exists, if one does not then make the
ground look realistic based on what would likely be there" + "you
can use google maps or other satelite for reference, only use the
images if its open source and free".

## Open/free epochs shipped (reference look-only for anything else)

| side | epoch | source | licence |
|---|---|---|---|
| west cx<3 | 2022 | USDA NAIP via Michigan imagery server | public domain |
| west | 2014 | USDA NAIP 2014, same server | public domain |
| west | 2005 | USDA NAIP 2005, same server | public domain |
| west | 1998 | Michigan NAPP 1998 colour-infrared, recolored to approximate natural colour (approximation labelled) | public domain |
| east cx>=3 | 2025 | Ontario SWOOP 2025 | OGL-Ontario |
| east | 2015 | Ontario SWOOP 2015 | OGL-Ontario |
| east | 2010 | Ontario SWOOP 2010, LIO historic tile service SWOOP_2010_TPK | OGL-Ontario, © King's Printer for Ontario |
| east | 2006 | Ontario SWOOP 2006 (flown 2006-07), LIO historic tile service SWOOP_2006_TPK | OGL-Ontario, © King's Printer for Ontario |

Historic chunks are half-res (349x256) on the same 1 km grid,
fetched as 4 km tiles and sliced by `fetch_historic_aerial.py`;
west graded like the current pipeline, SWOOP black lake nodata
composited to water tone. No CORS on either ImageServer, so epochs
ship as chunks (offline/museum copies keep them).

SWOOP 2006/2010 added 2026-12-27 after the maintainer tapped "Add SWOOP
2006/2010 free" (asked "Anything we can pay once and include?").
Licence verified before fetching: Open Canada / Ontario release
schedule lists SWOOP 2006, 2010, 2015 in the 2022 Open Government
Licence release; both LIO tile MapServers describe the imagery as
part of LIO's open data catalogue, "free to use", copyrightText
"© King's Printer for Ontario, 2022"; GeoHub metadata limitations
of use: Open Government Licence – Ontario. Attribution shipped in
manifest/LICENSE: "contains information licensed under the Open
Government Licence - Ontario, (c) King's Printer for Ontario".
They are not in the GEO_Imagery ImageServices (2013+ oldest), so
east chunks (320 per epoch) are warped from zoom-16 Web Mercator
tiles (2.389 mercator m/px, tileInfo origin -20037700/30241100)
onto the lon/lat chunk grid, bilinear; missing cache tiles
(river/lake/west buffer) are black nodata, deblacked to water
tone like SWOOP 2015. Registration spot-check vs SWOOP 2015
chunk 5_0: correlation peak within 1 px (2.9 m) of zero offset.

## Gaps — modeled era ground instead (estimated, labelled)

- East before SWOOP 2006: no earlier open epoch in the Ontario
  services; pre-2006 Ontario air photos are fee/archive.
- West before NAPP 1998: MSU RS&GIS archive $30/frame (the maintainer
  per-frame gate), USGS single frames EarthExplorer account gate,
  Ontario air photos 1920-1999 fee/archive. None bought/created.
- Modeled ground: opaque terrain shader mixes epoch aerial over
  procedural era ground (field/forest/marsh/lawn noise tones,
  palette stops 1850/1900/1950/2000/2026); modeled streets, lots,
  parks, marsh/creek/sand landscape layers ride above. It is an
  estimated likely-ground, not surveyed land use per parcel.

## Relevance rule

Nearest epoch per side wins (ties prefer older); full strength
within 4 years of the flight, smoothstep fade to modeled ground
by 9 years away. Present-day satellite therefore disappears in
deep past (west gone by 1989, east by 1997 since SWOOP 2006/2010
landed; east full-strength from 2002, fading 1998-2001), 1953/1850 ground is
modeled, and each slider year names its ground in the era note.
Option: era-panel checkbox / Deck D-pad left / `?aerial=always`
keeps present-day satellite at every era; share links carry it.
Faded-out chunks are not fetched (bandwidth/memory saving); epoch
swaps dispose the old texture and reload nearest-first.

## Honest cuts

- Historic chunks half-res: softer than present-day at eye level.
- 1998 recolor is an approximation of CIR, not true colour.
- Epoch is nearest-flight, not exact-year: e.g. 2012 east shows
  SWOOP 2010, 2013 east SWOOP 2015, labelled with flight years
  in the era note. SWOOP 2006 was flown 2006-07.
- Modeled ground tones are procedural estimates; per-parcel
  historic land use (Sanborn/aerial-diff) remains queued.
- the maintainer QA owed: slider 1850/1953/1998/2005/2006/2010/2014/2026
  ground, river seam in 2005 (west NAIP 2005 / east SWOOP 2006),
  Deck/phone perf on epoch swap, checkbox/D-pad left.
