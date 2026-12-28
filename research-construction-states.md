# Construction states + parking-lot era law (the maintainer 2026-12-25 12:23–12:24)

Verbatim: "make sure that buildings have build states where they
slowly are being made from when construction started if possible or
guessing where not possible to find info" + "can you compare with
historical maps so big parkingl ots are not just drit parking lots
before the building comes lol"

## Buildings
- Completion = year-built record (SEMCOG west, OSM; 13,849 known-year
  of 60,330; unknown-year east stays ghost, no invented construction).
- Start: DOCUMENTED for 8 landmarks (McMorran groundbreaking Aug
  1958→opened 21 Jan 1960; Blue Water spans 1937–38 / 1995–97;
  Federal Building 1873–77; City Hall 1872–73; Bluewater Health
  1944→1 Mar 1946; Bluewater View Nov 2017→2019; Sperry 1922–23).
  All other starts ESTIMATED bracket: duration by type/size/era
  (house ~5–10 months, apartments/hospital/civic 1.5–4 years,
  pre-1900 masonry slower, postwar tract faster), seeded per building.
- Stages by progress: foundation (<12%) → framing (<45%, timber
  tint) → walls (<75%) → roof (<92%) → finishing. Height fraction
  scales the real footprint geometry; absent before start — this
  also replaces decade-bucket visibility with exact-year gating.
- Dressing on big active sites (h≥9 m or area≥900 m², cap 240):
  timber derrick pre-1950, steel tower crane after, scaffold bays,
  material piles, hoarding fence. Documented sites dressed in window.
- Demolished layer: framing state year before completion (large),
  partial teardown in demolition year (fire ruins unchanged).
- Census (selftest): construction sites 1900:48, 1925:61, 1955:104,
  1980:43, 2010:2 (recent year-built records thin).

## Parking lots (historical-map logic)
- Bug found: 425/528 lots carried baked year 1960 default → asphalt
  fields from 1960 regardless of building (the maintainer's catch).
- Fix: lot birth tied to nearest known-year substantial building
  within 180 m (bracketed), else baked non-default year (bracketed),
  else 1962 postwar default (estimated, labelled in stats).
  Sanborn/aerial logic: lots arrive WITH their buildings.
- Timeline: grass/field 1850→birth−1 (prior houses/woods stand via
  their own layers; prior land use beyond field is not claimed),
  dirt during construction year, gravel from birth, asphalt
  (measured) / concrete (derived) after paving lag (pre-1950 +15y,
  1950s +8, 1960s–70s +3, 1980s–90s +1, 2000+ 0), stall paint only
  after paving (and ≥1948).
- Honest cuts: nearest-building tie is a bracket, not a deed;
  Sarnia lots mostly tie to unknown-year buildings → estimated
  default more often east; prior-land-use is field approximation,
  per-lot Sanborn verification queued with newspaper/archive work.

## Wikipedia check (the maintainer 2026-12-25 12:26)
Checked Wikipedia + cited/official sources for famous/public
buildings. DOCUMENTED list now 19 entries with hero-placement coords.
- Confirmed: McMorran groundbreaking 24 Aug 1958/opened 21 Jan 1960;
  Blue Water groundbreaking 23 Jun 1937/opened 10 Oct 1938, second
  span Jun 1995–22 Jul 1997; Federal Building 1873–77 (GSA);
  Harrington 1896; Carnegie opened 26 May 1904; Knights Maccabees
  completed 1900; Fort Gratiot Light Apr–Dec 1829; Huron LV-103
  laid down 5 Jun 1918/launched 1 May 1920; Lambton Mall 1971.
- No dedicated Wikipedia article: Sperry's, Imperial Theatre,
  Lawrence House, Sarnia City Hall — city heritage/Docomomo used
  (Imperial/Capitol 1936, Lawrence 1892, City Hall 1964/65).
- CONFLICTS flagged, not silently resolved: Birchwood Mall
  infobox opened 10 Oct 1990 vs article text April 1991; Ladies of
  the Maccabees infobox Built 1904 vs text architect hired 1906;
  McMorran district article "built 1958-59" vs opened Jan 1960;
  Sarnia City Hall built 1964 (tour) vs inaugurated 1965 (Docomomo);
  first Imperial Theatre 1919 vs opened Mar 1920 (historical society).
- Citations followed (the maintainer 12:27): GSA primary history for Federal
  Building, MDOT + Modjeski & Masters for bridge spans, SAH
  Archipedia for McMorran, NRHP list for Harrington/Federal/Fort
  Gratiot Light, City of Sarnia heritage for Imperial/Lawrence,
  Docomomo Ontario for Sarnia City Hall, St. Clair County for light
  station. Credits carried in construction.js notes + exhibit label.
