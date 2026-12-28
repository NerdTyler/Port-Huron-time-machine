# Sarnia-side expansion — Canadian open-data research

Date: 2026-12-23. Research lane (read-only except this file). All counts below were
measured live on 2026-12-23 (Overpass API, ArcGIS REST queries, test image/elevation
fetches) unless a publisher page is cited. Polite use: 3 Overpass queries total.

Current corridor: lon -82.485..-82.405, lat 42.935..43.045, origin 43.0,-82.45,
x east / z south metres 1:1, m_per_deg_lon 81541, m_per_deg_lat 111093.

## Recommendation up front

- **East edge: lon -82.30.** Covers Sarnia + Point Edward built-up area in the lat
  band with ~0.9 km rural margin; 99.1% of OSM buildings east of the current edge.
- **Terrain: keep USGS 3DEP ImageServer** (tested: real values over Sarnia, seamless
  with US side). HRDEM 1 m DTM/DSM (2022 Sarnia lidar project) as height/validation source.
- **Aerial: Ontario GEO-IDS ImageServer, SWOOP 2025** (16 cm, 4-band, OGL-Ontario,
  test-fetched). Michigan NAIP 2022 also covers a border strip to ~-82.372 — useful
  for cross-registration, not as the Sarnia source.
- **Buildings: City of Sarnia open Buildings primary** (34,930 polygons east of
  -82.405 in lat band; OGL – City of Sarnia), **Microsoft Global ML Canada gap-fill +
  height donor** (CDLA Permissive 2.0; 27,476 in bbox, 84% with height), **OSM for
  names + Point Edward** (Point Edward is NOT in City of Sarnia data).
- **Addresses: City of Sarnia open Addresses** (23,486 points east of -82.405 in lat
  band) + OSM addr nodes (8,463) for Point Edward/gaps. No owner fields exist in
  either; never add owner names.
- **Streets: OSM** (7,093 highway ways in -82.41..-82.30 lat band), ORN as check.
- **Trees: HRDEM DSM−DTM canopy blobs + OSM natural=tree (2,995)**; SWOOP is leaf-off.

Licence stack to attribute: ODbL (OSM), OGL – City of Sarnia, OGL-Ontario,
OGL-Canada (NRCan HRDEM), CDLA Permissive 2.0 (Microsoft), USGS/NAIP public domain.
No Google/Bing/Esri World Imagery — terms do not allow this use; not needed anyway.

---

## 1. Extent — measured built-up Sarnia + Point Edward

Method: one Overpass query, `way/relation["building"](42.935,-82.41,43.045,-82.20)`,
`out center tags` (11,096 elements, 1.70 MB), binned locally by centre longitude.
East of current edge -82.405: **10,019 OSM buildings** (to -82.20).

| lon bin | OSM buildings | cumulative |
|---|---:|---:|
| -82.405..-82.400 | 1,274 | 1,274 |
| -82.400..-82.390 | 2,345 | 3,619 |
| -82.390..-82.380 | 1,337 | 4,956 |
| -82.380..-82.370 | 1,110 | 6,066 |
| -82.370..-82.360 | 1,140 | 7,206 |
| -82.360..-82.350 | 1,215 | 8,421 |
| -82.350..-82.340 | 798 | 9,219 |
| -82.340..-82.330 | 344 | 9,563 |
| -82.330..-82.320 | 208 | 9,771 |
| -82.320..-82.310 | 149 | 9,920 |
| -82.310..-82.300 | 12 | 9,932 |
| -82.300..-82.200 | 87 (rural farmsteads) | 10,019 |

The built-up city ends in a cliff at **≈-82.315..-82.31** (subdivisions stop;
Highway 402 continues east through farmland). Median building lon -82.379,
90th pct -82.346, 99th pct -82.310.

**Caveat that changes the building budget:** OSM is only ~28% of structures here.
City of Sarnia open Buildings (see §4) has **34,930** polygons east of -82.405 in
the lat band (to -82.30) vs OSM's 9,932 — it includes accessory structures
(garages/sheds, 12,225 of 40,444 citywide). Plan instancing/LOD for ~35k added
buildings, not ~10k.

Landmarks (OSM centres, measured 2026-12-23 unless noted):

- Blue Water Bridge: centre 42.99861,-82.42361 (Wikipedia); OSM Canadian-side
  segments centred 42.99686,-82.41849 and 42.99824,-82.42253; US-side segments
  42.99898,-82.43201 / 42.99950,-82.42950. CBSA plaza ≈42.9915..42.9948,-82.409..-82.4135.
- Christina St downtown: lon ≈**-82.406** at lat 42.975 (segments -82.40721 @42.97267,
  -82.40528 @42.97641); Christina St North drifts east to ≈-82.3955 by lat 43.005
  (Canatara/Point Edward side). Note: downtown Christina is essentially AT the
  current east edge -82.405 — the present corridor clips downtown Sarnia in half.
- Point Edward village node 42.99790,-82.41329 (pop. 2,037); waterfront/bridge park
  ≈42.9967,-82.4192. Village is west of -82.40, mostly already inside current bbox
  lon range but its buildings/addresses were never in the US-side pipeline.
- Canatara Park 43.00220,-82.40389. Sarnia city node 42.97438,-82.40353.
- Lambton Mall 42.98254,-82.35164. Modeland Road (Hwy 40 N–S) lon ≈-82.3445.
- Highway 402: lat ≈42.987..42.991 across the whole expansion (42.9905 @-82.34,
  42.9903 @-82.31, continues east).
- Highway 40 / Churchill Line: lat ≈**42.9359** — i.e. the current south edge
  42.935 runs right along Churchill Line, the city's southern arterial.

### Recommended east edge: -82.30

- Covers all subdivisions (end ≈-82.31), Lambton Mall (-82.352), Modeland Rd
  (-82.3445) and its Hwy 402 interchange, plus ~900 m rural margin so the city
  doesn't end flush at the map edge. East of -82.30 in the lat band: 87 OSM
  buildings over 8 km of farmland — honest cut.
- Chunk math (1000 m chunks, cx = floor(x/1000), x=(lon+82.45)·81541):
  west edge x=-2,854 m (cx -3); current east -82.405 → x=3,669 (cx 3), 7 cols;
  **-82.30 → x=12,231 m (cx 12), 16 cols**. Lat band z=-4,999..7,221 → 13 rows
  (cz -5..7). Total chunks 91 → **208 (+117)**. New corridor 15.09 km × 12.22 km.
  (Edge -82.31 would be 15 cols/195 chunks but leaves subdivisions at the seam;
  the extra column is cheap farmland and buys the margin.)
- Added content estimate east of -82.405, lat band, to -82.30: ~34,930 City
  building polygons (incl. accessory), 23,486 City address points, 9,932 OSM
  buildings (subset, for names), ~7k OSM highway ways, 2,995 OSM trees.

### South of lat 42.935 — honest cut if the lat band stays

South is Chemical Valley: the refining/petrochemical strip along the St. Clair
River (Imperial Oil Sarnia refinery 602 Christina St S at 42.9542,-82.4158 is
*inside* the band; the plant complex and neighbours — Shell, Suncor, NOVA,
LANXESS etc. — continue south along the river toward Corunna). Measured: City
Buildings south of 42.935 down to 42.90 (-82.42..-82.30) = only **240 polygons**,
95 address points; OSM building ways 42.85..42.935 = 56. So keeping the lat band
loses industrial plant detail (tanks/racks are mostly not building polygons in any
source) and essentially no housing — residential Sarnia ends at Churchill Line.
Name it in-product as a cut ("Chemical Valley continues south") rather than
silently truncating. Extending south is a separate decision; data sources below
all cover it if ordered.

North edge 43.045 is Lake Huron open water east of Point Edward/Canatara — fine.

## 2. Elevation

### USGS 3DEP — tested, returns real values over Sarnia (RECOMMENDED for terrain)

Endpoint (same as US side): `https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer`
Service extent is global (Web Mercator), pixel 1.0 m in service units.
`identify` point values measured 2026-12-23:

| point | lon,lat | value (m) |
|---|---|---:|
| Port Huron control | -82.455,42.975 | 184.65 |
| Downtown Sarnia (Christina) | -82.406,42.975 | 181.88 |
| Point Edward | -82.413,42.998 | 179.19 |
| Lambton Mall | -82.352,42.983 | 183.88 |
| East rural | -82.310,42.980 | 185.88 |
| River centre (bridge) | -82.4236,42.9986 | 176.07 |
| South Sarnia | -82.390,42.945 | 188.57 |

`exportImage` F32 TIFF test, bbox -82.43,42.96,-82.39,43.00 @400×400:
min 175.25, max 189.12, mean 180.16, **0% nodata**. East-rural bbox
-82.34..-82.30: min 177.90, max 186.35, 0% nodata. Values are plausible
(~176 m river/lake level, 179–189 m land). So the existing DEM fetch can simply
be re-run over the widened bbox — no seam at the river, same vertical handling as
the US side. **Extent assertion for the build:** after fetch, assert min>170,
max<210, nodata fraction ≈0 over the Canadian half; fail loud otherwise (a
nodata/0 fill east of the border is exactly the silent-failure mode to guard).

### NRCan HRDEM — 1 m lidar DTM+DSM, project covering Sarnia (RECOMMENDED for heights/validation)

- Open Government Licence – Canada. Publisher: Natural Resources Canada.
  Dataset: https://open.canada.ca/data/en/dataset/957782bf-847c-4644-a757-e383c0057995
  Mosaic: https://open.canada.ca/data/en/dataset/0fe65119-e96e-4a57-8bfe-9d9245fba06b
- STAC API tested: `https://datacube.services.geo.ca/stac/api/search?collections=hrdem-lidar&bbox=-82.42,42.935,-82.30,43.045`
  returns **2 projects**: `ON-Sarnia_Lake_Huron_OMAFRA_2022-1m`
  (bbox -82.4323,42.8655,-81.1600,43.6448; datetime 2022-04-24) and
  `ON-2017-LakeErie-1m`. Mosaic collections `hrdem-mosaic-1m` / `-2m` return item
  `8_1-mosaic-1m` covering the area. CRS EPSG:3979 (Canada Atlas Lambert),
  heights CGVD2013.
- Assets are cloud-optimized GeoTIFFs on S3, e.g.
  `https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-Sarnia_Lake_Huron_OMAFRA_2022-1m-dtm.tif`
  and `...-dsm.tif` (+ `-vrt`, extent, coverage). Read a window only
  (GDAL `/vsicurl/` + `-projwin`, or HTTP range) — whole tiles are huge.
- WCS also exists: `https://datacube.services.geo.ca/ows/elevation?service=wcs&version=2.0.1&request=GetCapabilities`
  (WCS 1.1.1, coverage identifiers `dtm` and `dsm`; follow redirects).
- Use: **DSM−DTM per building footprint = measured building height** for the
  ~35k City polygons (which have no height field), canopy blobs for trees (§6),
  and an independent check on 3DEP (expect decimetre-level datum differences
  CGVD2013 vs NAVD88 — measure at bridge landings, don't assume).

### Ontario lidar DTM (GeoHub / Land Information Ontario)

- "Ontario Digital Terrain Model (Lidar-Derived)": bare-earth, 1 km × 1 km tiles
  grouped into download packages, tile index on GeoHub. Licence verified via
  Ontario Data Catalogue API: **Open Government Licence – Ontario (OGL-ON-1.0)**.
  https://data.ontario.ca/dataset/ontario-digital-terrain-model-lidar-derived
  GeoHub: https://geohub.lio.gov.on.ca/datasets/mnrf::ontario-digital-terrain-model-lidar-derived
- Same underlying provincial lidar family as the HRDEM Sarnia project; package
  download route is clunkier than the HRDEM COG window read. Fallback only.

## 3. Aerial / ortho

### Ontario GEO-IDS + SWOOP 2025 — tested (RECOMMENDED)

- Service: `https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/AerialImagery/GEO_Imagery_Data_Service_2023to2027/ImageServer`
  Metadata measured: pixel size **0.16 m**, 4 bands (RGB+NIR), max image
  30000×30000, Web Mercator, raster functions include `SWOOP_2025`, `NDVI`.
- SWOOP 2025: spring 2025 capture (Mar 13–May 10, 2025; leaf-off/low-leaf),
  16 cm, 45 cm stated ground accuracy, **Open Government Licence – Ontario**
  ("imagery products described in this metadata record are open data… acceptance
  of the Open Government Licence – Ontario" — SWOOP 2025 1 km index record,
  https://www.arcgis.com/home/item.html?id=2235d025068245148dd7b5a5956e4f53).
  Program page: https://geohub.lio.gov.on.ca/pages/ontario-imagery-program
  (GEO-IDS 2023–2027 service added SWOOP 2025 in May 2026 per that page).
- Test fetches (`exportImage`, bboxSR/imageSR 4326, 512×512 PNG), all HTTP 200,
  ~100% non-black, real imagery:
  - Downtown Sarnia -82.410..-82.400, 42.970..42.980: 515,289 B default;
    536,560 B with `renderingRule={"rasterFunction":"SWOOP_2025"}` (brighter —
    pin the vintage with the rule; default mosaic may blend sources).
  - Lambton Mall -82.360..-82.350, 42.975..42.985: 509,748 B.
  - Point Edward -82.420..-82.410, 42.995..43.005: 467,716 B.
- Speed warning: ~19 s per 512² export measured (8 exports ≈155 s across both
  services). 117 new 1 km chunks sequential ≈ 40 min; parallelize politely
  (≤4 concurrent) and cache. Chunk recipe mirrors NAIP: exportImage per 1 km
  chunk bbox, downsample to corridor chunk size (~1.95 m/px is a 12× downsample
  of 16 cm — plenty of headroom; could raise Canadian chunk resolution later).
- **Extent assertion:** assert each chunk PNG is >50 KB at 512²-equivalent and
  <5% pure-white/black pixels before accepting (nodata renders white on NAIP,
  see below; assume similar failure modes here).
- Older vintages also open if era work wants them: SWOOP 2020/2015/2010/2006 via
  GEO-IDS period services / OIWMS (Ontario Imagery Web Map Service,
  `https://ws.lioservices.lrc.gov.on.ca/arcgis2/rest/services/LIO_Imagery/Ontario_Imagery_Web_Map_Service/MapServer`).
  Note leaf-off spring imagery: ground reads browner/paler than NAIP leaf-on
  summer — expect a visible tone seam at the river; colour-match chunks or own it.

### Michigan NAIP 2022 east-of-border strip — tested

`https://imagery.michigan.gov/server/rest/services/Michigan_NAIP_2022/ImageServer`
(0.6 m, 4-band). Real imagery over downtown Sarnia (-82.41..-82.40: 563,876 B)
and -82.39..-82.38 (577,526 B); Lambton Mall bbox returns white nodata
(1,897 B, mean RGB 253). Strip test -82.39..-82.34 @1000×200: data ends at
**lon ≈-82.372** (first sustained >90%-white column). So NAIP covers downtown +
Point Edward + ~2.7 km into Sarnia. Uses: (a) cross-registration control vs
SWOOP in the overlap strip, (b) leaf-on canopy reference for trees downtown.
Not a Sarnia-wide source.

### Fallbacks / gates

- Sentinel-2: 10 m, free under Copernicus open licence — far too coarse vs
  16 cm SWOOP; only a sanity backdrop. Not needed.
- NRCan federal imagery: no finer open ortho than provincial SWOOP for Sarnia.
- **Gates, plainly:** Google/Bing/Esri World Imagery terms do not permit
  extracting tiles into a shipped product — do not use. (Microsoft *footprints*
  below are a different, explicitly CDLA-licensed product.)

## 4. Buildings

Measured coverage in proposed bbox (east of -82.405, lat 42.935..43.045, to -82.30):

| source | count | height | year | licence |
|---|---:|---|---|---|
| City of Sarnia Buildings | **34,930** | none | none | OGL – City of Sarnia |
| Microsoft Global ML (Canada tile) | 27,476 | **84%** (22,985) | none | CDLA Permissive 2.0 |
| OSM buildings | 9,932 | 1 tagged `height`, 14 `building:levels` (0.14%) | none | ODbL |

### City of Sarnia open data (primary)

- Buildings: `https://services1.arcgis.com/ICybsLmBXrZCZV3x/arcgis/rest/services/Buildings_Open_Data_AGOL/FeatureServer/2`
  (item 06d19190ebe24188afe310c94a05fbcc, "Building polygons with generalize
  land use"). 40,444 total; fields: `Descr, LandUse, Entity` + edit metadata.
  LandUse distribution: Residential 25,140; Accessory 12,225; Industrial 1,348;
  Commercial 932; Agricultural/Rural 332; Institutional 272; Vacant 158;
  Municipal 37. CRS EPSG:26917 (UTM 17N). Query with envelope + paging
  (maxRecordCount 2000).
- Addresses: `https://services1.arcgis.com/ICybsLmBXrZCZV3x/arcgis/rest/services/Addresses_Open_Data_AGOL/FeatureServer/0`
  (item 2ed254db85d6442a8b040213c0c6b097). 26,958 total, 23,486 in bbox.
  Fields: `ADDRESS, STNUM, STNAME, STTYPE, STDIR, CITY, TOWNSHIP` — no owner fields.
- Roads Centerline also listed in the city catalogue (includes Lambton County +
  MTO roads within city limits).
- Licence: **Open Government Licence – City of Sarnia** (based on OGL-Canada
  2.0; attribution "Contains information licensed under the Open Government
  Licence – City of Sarnia"; personal information excluded).
- **Point Edward gap (measured):** village bbox -82.425..-82.400, 42.990..43.010
  returns only 48 City buildings / 7 addresses — Point Edward is a separate
  municipality and is not in City of Sarnia data. OSM has 769 buildings there,
  Microsoft 1,173 (885 with height). Downtown Sarnia control: 3,525 City
  buildings / 2,444 addresses in -82.415..-82.395, 42.965..42.985.

### Microsoft footprints

- Current: **Global ML Building Footprints**, CDLA Permissive 2.0,
  https://github.com/microsoft/GlobalMLBuildingFootprints — index
  `https://bfppub.blob.core.windows.net/%24web/2026-11-12/dataset-links.csv`
  (30,108 tiles, L9 quadkeys, geojsonl `.csv.gz`, `height`/`confidence`
  properties, null where unmeasured).
- Whole expansion is one quadkey: **030223210**. Canada tile 4.5 MB:
  `https://bfppub.z5.web.core.windows.net/2026-11-12/global-buildings.geojsonl/RegionName=Canada/quadkey=030223210/part-00130-4b4e6876-7466-49a9-940f-834dab87ccde.c000.csv.gz`
  Downloaded + counted: 49,515 in tile; **27,476 in bbox, 22,985 with height
  (83.7%)**, 0 with confidence in bbox. (A separate UnitedStates tile same
  quadkey covers the Michigan side.)
- Legacy CanadianBuildingFootprints repo (11.84M, Ontario.zip 808 MB) is
  **ODbL**, no heights — superseded by Global ML; don't use it.
- Canada Structures / Statistics Canada Open Database of Buildings v3.0
  (Apr 2025, ~14.4M records, OGL-Canada, zipped GeoPackages by province,
  https://www150.statcan.gc.ca/n1/pub/34-26-0001/342600012018001-eng.htm)
  harmonizes municipal sources incl. presumably Sarnia's — but going direct to
  the City service is fresher and smaller. ODB is a fallback, not a layer.

### OSM buildings

9,932 in bbox; tag coverage measured: `addr:housenumber` 83 (0.83%),
`addr:street` 92, `name` 212 (2.12%), `building:levels` 14, `height` 1,
`start_date`/`building:year` 0. Types mostly `building=yes` (9,175) /
`house` (690). Value = names (212), Point Edward coverage, schools/commercial
typing — not bulk geometry, not heights, not era years.

### Recommended merge order (mirror of SEMCOG→MS on US side)

1. **City of Sarnia polygons** = geometry + LandUse class (drop or shrink
   `Accessory` if instancing budget bites — they're real garages/sheds though).
2. **Height**: HRDEM DSM−DTM sampled per polygon (2022 lidar, measured) →
   fallback Microsoft `height` by spatial match → fallback class defaults
   (Residential 1–2 storey etc.). No source gives year built: era slider on the
   Canadian side cannot do per-building year filtering from open data — say so
   in-product (buildings appear in all eras, or gate by SWOOP vintage only).
3. **Microsoft gap-fill** where City has nothing: Point Edward (1,173),
   rural east, industrial tanks it caught; dedupe by overlap vs City.
4. **OSM overlay** for `name` + building type on matched polygons; OSM-only
   polygons in Point Edward where MS missed.

## 5. Addresses / streets / named

- **City Addresses** (above): 23,486 points in bbox — teleport search parity
  with US side is achievable. Sample format: `1622 Modeland Road` split into
  STNUM/STNAME/STTYPE/STDIR. No owner names in schema; keep it that way.
- **OSM addresses**: 8,463 `addr:housenumber` nodes + 149 ways in
  -82.41..-82.30 lat band (vs 963 nodes on the US side in current bbox) — a
  substantial imported address layer; primary source for Point Edward, gap-fill
  elsewhere. Building-tag addr coverage is near-zero (§4); the nodes are the layer.
- **Statistics Canada National Address Register**: free under Statistics Canada
  Open Licence, PUMF download by province (catalogue 46-26-0002,
  https://www150.statcan.gc.ca/n1/en/catalogue/462600022026001); ~35,511 Sarnia
  records per a Dec 2026 third-party read. Heavier than City+OSM; fallback only.
- **Streets**: OSM 7,093 highway ways in -82.41..-82.30 lat band — use as-is
  (same pipeline). Ontario Road Network (ORN) Segment with Address is open
  (OGL-Ontario; REST `https://ws.lioservices.lrc.gov.on.ca/arcgis2/rest/services/LIO_OPEN_DATA/LIO_Open09/MapServer/0`,
  GeoHub https://geohub.lio.gov.on.ca/datasets/mnrf::ontario-road-network-orn-road-net-element)
  — authoritative names/address ranges, useful as a name check, not needed as geometry.
- **Lambton County GIS**: public viewer exists (lambtongis.ca) but no open-data
  portal/licence found in search — do not scrape it; City + OSM + ORN cover the need.
- Named places: OSM name tags (212 named buildings, parks, schools) + City
  LandUse; Point Edward/Sarnia place nodes measured in §1.

## 6. Trees

- OSM: **2,995 `natural=tree` nodes**, 104 `natural=wood` ways in
  -82.41..-82.30 lat band (one Overpass count query).
- SWOOP 2025 is leaf-off spring: canopy detection like the US NAIP pass will
  under-read deciduous canopy; NIR band + NDVI raster function exist on the
  service, and NAIP leaf-on covers only to -82.372.
- **Best: HRDEM 2022 DSM−DTM** — canopy-height blobs >2–3 m outside building
  footprints, same window read as building heights. April 2022 lidar is also
  leaf-off-ish for deciduous, but trunk/branch returns still register height;
  validate density against OSM tree nodes downtown before committing.
- Recommendation: OSM trees as placed instances + DSM−DTM blobs for massing in
  parks/ravines (Canatara, riverfront), deduped. Honest label: canopy is
  modelled, not surveyed, same as US side.

## 7. Registration control points

| control | lon,lat | source |
|---|---|---|
| Blue Water Bridge centre | -82.42361, 42.99861 | Wikipedia infobox |
| Bridge Canadian landing segments | -82.41849, 42.99686 / -82.42253, 42.99824 | OSM way centres |
| Bridge US landing segments | -82.43201, 42.99898 / -82.42950, 42.99950 | OSM way centres |
| CBSA plaza | ≈-82.410, 42.992 | OSM |
| Christina St @ downtown (42.975) | ≈-82.406 | OSM segments |
| Christina St North @ 43.005 | ≈-82.3955 | OSM segments |
| Point Edward village | -82.41329, 42.99790 | OSM place node |
| Lambton Mall | -82.35164, 42.98254 | OSM |
| Modeland Rd (Hwy 40) | lon ≈-82.3445 | OSM segments |
| Hwy 402 centreline | lat ≈42.987..42.991 | OSM segments |
| Churchill Line (Hwy 40) | lat ≈42.9359 | OSM segments |

Checks for the build lane:
1. **Overlap-strip registration:** NAIP (US pipeline) and SWOOP both cover
   -82.41..-82.372. Export the same downtown chunk from both, cross-correlate;
   assert offset <2 m before trusting SWOOP chunk alignment. SWOOP stated
   accuracy 45 cm; NAIP ±5–6 m — if they disagree, SWOOP + OSM/City vectors
   (UTM 17N, survey-grade municipal) win on the Canadian side.
2. **Vector-vs-imagery:** City buildings (EPSG:26917) should sit on SWOOP
   rooftops; sample downtown + Lambton Mall + Point Edward (MS/OSM there).
3. **Vertical:** compare 3DEP vs HRDEM DTM at bridge landings and Christina St;
   record the offset, apply one datum consistently. River surface ≈176 m in
   3DEP at bridge centre — flood/depth logic should treat both banks identically.
4. River centreline: OSM `waterway`/`natural=water` for the St. Clair River +
   bridge midpoint above; the border follows the river, but the corridor grid
   doesn't care — only the data-source seam does, and it's at ≈-82.42..-82.41
   (shoreline), west of the old east edge. I.e. part of "new" Sarnia (Point
   Edward, downtown west of Christina) is inside the *current* bbox and may
   already have NAIP ground + 3DEP terrain in existing chunks — audit before
   re-fetching; buildings/addresses there are the actual gap.

## Gaps / honest cuts summary

- Point Edward: no municipal open buildings/addresses — MS + OSM only.
- No year-built anywhere open for Sarnia buildings → era slider can't filter
  Canadian buildings by year. (SWOOP 2006/2010/2015/2020/2025 vintages could
  gate *ground* by era later.)
- Chemical Valley south of Churchill Line (42.935) excluded if lat band stays:
  ~240 City polygons + plant detail; no housing lost. Label it.
- East of -82.30: farmland + Hwy 402 to London; 87 OSM buildings cut.
- SWOOP leaf-off tone vs NAIP leaf-on: visible seam at river unless colour-matched.
- GEO-IDS export speed (~19 s/chunk at 512²): budget fetch time, cache chunks,
  assert non-blank per chunk.
- City data vintage: edit-metadata fields exist (`last_edited_date`) — check
  max value at ingest and record it; not sampled in this lane.
