# Public-source gleaning audit — 2026-12-24

the maintainer: "Anything else public we can glean information from"
Staging: `historical/` now ~1.1 GB, 66 source folders, each with NOTES.md.
Acquired this pass ~446 MB free/keyless. No accounts created, nothing paid,
owner/parcel/resident/student/burial-name data stripped or never staged.

## Ranked wins (acquired)
1. **SEMCOG Buildings 2024** — 17,483 PH polygons, year_built 91.3% known,
   530 demolished-since-2010, stories/height/use. Exact-1900 = assessor
   default suspect, bracketed. Verify SEMCOG EULA before shipping derivatives.
2. **Sanborn complete 273/273** (1950 rev finished). Public domain.
3. **Sarnia GeoHub open data (OGL)** — 24,040 addresses, ~36k buildings,
   zoning, heritage, hydrants/manholes/catch basins, roads w/ PAVSTATUS.
4. **Bridge engineering HAER** — Blue Water/plaza/Military St 1914 plans,
   St Clair Tunnel. 7th/10th plans = MDOT/city request.
5. **GLO plats** 7 townships — 1816-18 deep history, Fort Gratiot.
6. **LiDAR samples** 2016 St Clair LAZ tiles verified; full county ~33GB queued.
7. **Directories gap years** 1873/1906/1928 + 1916/Lambton 1880 atlas OCR.
8. **Weather** Port Huron GHCN daily 1933+; climate normals both sides.
9. **MDOT traffic 2025** 698 segments AADT; Ontario Hwy 40/402 history.
10. **Environment/terrain** NWI wetlands 359, SSURGO, geology/beach deposits,
    bathymetry contours, EGLE Part201/UST/brownfield, FEMA generalized flood.
11. **Heritage** MI markers 15, Ontario plaques 7, NRHP 12, Wikidata 197.
12. **Council minutes** PH 2003/2010 PDFs, Sarnia CivicWeb 2005+; GTFS both
    cities; Grand Trunk 1880 timetable; LOC Detroit Publishing 8 photos;
    yearbook inventories (103 PHHS etc, reference-only); church histories;
    cemetery block maps; MS footprints 47k w/ heights; OSM notes 95.

## Blocked / queued (exact gate)
- **Library of Michigan eCard (the maintainer, free, pending)** → ProQuest PH
  newspapers 1910+ + Michigan Digital Sanborn. Highest value unlock.
- **Lambton Archives** → Goad Sarnia fire plans (not PD), Observer 1853+,
  58k negatives. Reading room + reproduction permission.
- **SCCL Michigan Room / PH Museum** → newspaper index 1844-1939, photos.
- **Free accounts (the maintainer creates)**: EarthExplorer (USGS aerial frames),
  NHGIS (census tracts/HISDAC), Mapillary token (only street-imagery unlock;
  Panoramax has just 9 corridor pics), Census/DPLA API keys, ohsome v2.
- **Paid per-item (the maintainer approves)**: MSU aerials $30/frame; NAPL/AO Sarnia
  frames; MTU 1938 aerial 130.6MB free but deferred to 1938 epoch work.
- **Manual/browser checks**: NOAA historical chart JPGs by number
  (14852/14865/14862/14850), NARA railroad valuation sections PM/GTW,
  StatCan profile CSVs, PH minutes 2011-2025 links.
- **Retries**: FEMA NFHL official, St Clair County GIS host, HIFLD
  substations, SSURGO geometry, NLCD canopy raster, MTO current AADT.
- **Terms-barred**: Find a Grave/BillionGraves bulk, BS&A scraping,
  PHMSA exact pipeline geometry, nominal census/burial/student bulk.

## Dedupe note
SEMCOG staged twice (semcog-buildings/ clip + semcog-buildings-2024/);
transit in railroad-transit/ + transit-streetcar/. Deduplicate at ingest.
