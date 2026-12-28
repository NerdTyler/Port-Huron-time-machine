# Expansion audit — renderer / traffic / perf / packaging lane

Scope: Port Huron Time Machine live v1.0.34 (`site/`), expansion to
"Port Huron and its surrounding area" — full surrounding ring
(Fort Gratiot / Jeddo / Wadhams named; by the addendum also the rest of
the ring: Lakeport/Burtchville north, Clyde/Kimball/Port Huron Twp,
Marysville south, and the Sarnia-side ring), tiered coverage,
performance-guarded at ~2.5× area. Read-only audit; no code edited.
Line refs are to the v1.0.34 tree.

## 0. Baseline numbers (measured from the tree)

- Bbox (manifest): lon −82.485..−82.30, lat 42.935..43.045 =
  15.09 × 12.22 km = **184 km²**. Origin lat 43.0, lon −82.45;
  x −2854..12231, z −4999..7221 (+x east, +z south).
- Terrain/aerial chunks: 1 km grid, cx −3..12 × cz −5..7 = **208 chunks**,
  `data/aerial/{cx}_{cz}.jpg`, 698×512 px each (~0.7 px/m), 15.9 MB total.
- DEM: 1850×1100 uint16, `dem.bin` 4.07 MB, spacing ≈8.2 × 11.1 m.
- Counts: 60,330 buildings (38,374 east), 63,507 trees, 44,584 addresses,
  676 named, 1,360 street clusters, 2,677 intersections, 8,089 street
  segments, traffic graph 10,599 nodes / 8,082 edges, 528 lots,
  street furniture ~17.6k items (9,000 streetlights, 4,050 crossings…).
- Eager upfront download (index.html:178-185): buildings 5.56 MB +
  streets 4.07 + dem 4.07 + furniture 2.10 + index 1.89 + trees 1.50 +
  traffic 1.40 + parks/water/etc ≈ **21 MB raw** (Cloudflare edge
  compresses JSON; origin does not — checkpoint S3), plus ~1.5 MB JS
  modules + 1.3 MB three.js. All of it is parsed and geometry-built on
  the main thread before first frame, regardless of where you stand.
- Zip v1.0.34: 23,229,208 B. `site/download/` currently holds **35 zips,
  711 MB** (every version since 1.0.0) — see §8.

At 2.5× area (~460 km², linear ×1.58): ~520 aerial chunks, DEM ~10.2 MB
at same spacing, aerial ~40 MB on disk. Content counts will NOT scale
2.5× — the ring is suburban/rural — but every system that is
area-proportional and eager (DEM, aerial files, terrain meshes, label
pool, address index) does, and every system that is content-proportional
and eager (buildings/streets/trees/furniture geometry) scales with
whatever the ring adds. The audit below is mostly about which is which.

**Golden rule for the expansion: do not move the origin.** Origin
43.0/−82.45 and the m/deg constants are baked into ~212 hardcoded
coordinate pairs in `site/*.js`+index.html (LANDMARKS, heroes, BW bridge
chains in both index.html and build_traffic.py, rail anchors, tours,
labels, exclusions). Keeping the origin makes the whole existing map
bit-identical; only bbox/chunk ranges grow. Note the equirectangular
scale error grows with latitude span (cos lat): at ±0.09° from origin
the lon scale is off ~0.1% ≈ 10 m at 10 km — registration-audit the new
corners against aerial, don't assume.

## 1. Hardcoded extent constants — what breaks, what doesn't

Manifest-driven (good, scales for free): bbox, origin, m/deg, x0/x1/z0/z1,
cx0/cx1/cz0/cz1, DEM w/h, water_m (build.py:314-319 emits from corridor
metadata). Renderer consumes them for: terrain chunk loop
(index.html:223), water plane size (+3000 m margin, :257-261), player
clamp in teleport + movement (:1608, :2840-41), `elev()` DEM mapping
(:194-199, clamps outside → edge smear, unreachable while clamp holds),
coords readout (:2911), address-search coord bounds (address-search.js:
302-304, with stale fallbacks −3000/12300/−5000/7300).

Hardcoded, must change or consciously keep:

| Constant | Where | Expansion impact |
|---|---|---|
| chunk size 1000 (manifest `chunk_m` ignored) | index.html:224-225, trees :728, streets tileBucket, storefronts.js TILE=1000 | Keep 1000; just stop pretending chunk_m is read. Any future chunk-size change touches 4+ places. |
| building tile 2000, cull r 4200/3000 | index.html:369, :494 | Fine as-is. |
| camera far 17000, fog 900–6500 / 700–4200 | :205-206 | Ring never visible whole from fly height cap y≤900 (:2846). That's a perf feature; but kiosk/overview shots of "the whole area" won't exist. Decide, don't discover. |
| `WATER_SIDE_X = 2900` straight-line east/west split | build.py:19 (buildings/structures/bridges/street clusters), address-search.js:136, traffic.js:239 `x>2900`, flags.js:295, census-people.js district boxes | **Breaks in the ring.** The river bends: north (Fort Gratiot/Lakeport shore) and south (Marysville/St. Clair) the shoreline x moves well off 2900. Side drives era-ghosting (unknown-year east), street-cluster labels ("Port Huron" vs "Sarnia/Point Edward" — every ring street west of 2900 is labelled "Port Huron", build.py street_list), fleet streetcar/bus windows, address city default. Replace with a shoreline polyline side-test (point-in-polygon vs river centreline) in build.py, ship `side` in the data (already does for buildings), and delete the client-side `x>2900` tests in favour of shipped fields. |
| downtown centres (2050,2600)/(3590,2780)/(2050,2680)/(3900,2400) | index.html:2018,2068 (sidewalk/crosswalk detail), traffic.js:318-319 (ped density) | Ring towns get no sidewalks-detail and 55%-rejected peds. Replace with a town-centres list (name,x,z,r) in manifest/data; detail + ped density key off nearest centre. |
| rail anchors at old bbox edges | build_traffic.py rail_route calls (−2600,4000 / −850,6800 / 1801,6928 / 10200,5036…) | Routes truncate at old boundary; ring track (CSX north, CN west/south, Sarnia-side) unanimated and its grade crossings unbaked. Move anchors to new edges; add routes if new lines enter. |
| BW bridge chains, hero coords, exclusions, landscape polys | index.html passim, build_traffic.py:54-55 | Unaffected if origin fixed. |
| city suffix strip list | build.py `_addr_key` (only Point Edward/Port Huron/Sarnia) | New suffixes (Fort Gratiot, Marysville, Jeddo, Wadhams, Kimball…) won't dedupe; same address with/without suffix ships twice. Extend list from the same town list as above. |
| `CITIES` hint list | address-search.js:20-21 (has fort gratiot/marysville/kimball/port huron township/st clair; missing jeddo, wadhams, lakeport, clyde, burtchville, grant, columbus, china, east china, st. clair township…) | "1234 Main St Jeddo" parses Jeddo as street token → no match. Extend; also city→side mapping (citySide) must come from data, not E/W guess. |
| attribution / counts text | build.py:327-340, package_download.py README ("60,330 buildings", town list), index.html:106 download title "20 MB zip", HUD sub :105 | All stale on expansion. Generate counts/towns/size from manifest+version.json; stop hand-editing. |
| aerial source seam cx≥3 = SWOOP, cx<3 = NAIP | corridor pipeline (manifest sources text) | Data-lane item, flagged here: with a bent shoreline the cx threshold mis-sources chunks near Lakeport and south Sarnia. Seam should follow the river, not a column. |

## 2. Chunk culling / LOD — what exists, what's missing

Exists (distance culling, all `frustumCulled=false`, visibility toggled
every 0.25 s in loadChunkTextures/updateCulling, index.html:236-255,2908):

- Terrain chunks: visible < CHUNK_R 6000 desktop / 3800 coarse.
- Buildings: era-bucket × 2 km tile meshes, r 4200/3000. (Era buckets
  multiply draw calls per tile; checkpoint S2 measured 143-377 calls
  desktop by view. Ring adds tiles, not calls-per-view — culling radius
  is fixed, so per-frame cost is roughly area-independent. Good.)
- Trees: 1 km tile × 2 forms, r 3000/1900; coarse count = 55% of tile
  (buffer still allocated full-size, :732).
- Streets: 1 km tiles, r 3400/2100 (:2168). Storefronts: 1 km tiles
  ×3 meshes ×2 era, r 4000/2800 (storefronts.js:262-266).

Not culled at all (whole-map instanced/merged, drawn every frame,
vertex cost scales with total content): street furniture (all
instanced() lists, :2185ff — 9k lamps ×4 meshes, signs, blades,
crossings), structures, bridges, parks era groups, water polygons
(one mesh each, :301), heroes/bespoke/models-program placements,
traffic rail ballast/rails (instanced over all 5 routes, traffic.js
:415ff). At ring scale furniture is the big one: derived streetlights/
stop signs/blades over rural mile roads could double the count for
zero visible benefit beyond 2 km. **Tile the furniture instancing by
1 km (or 2 km) and register in cullTiles** — same pattern as trees,
mechanical. Same for structures/bridges if counts grow; parks/water
are small.

Missing entirely: any LOD *within* a tile (a 2 km building tile at
4 km draws full archetype detail — porches, dormers, window rhythm).
Fog far 6500 hides some of it. For the ring this matters less (rural
tiles are light) than downtown already does; deprioritise vs §3/§4.

Adaptive quality (index.html:2802-2812): fpsEMA<28 → step pixelRatio
1.25/1.0/0.85, fog far ×0.75 at step 2. Never recovers, doesn't touch
cull radii, tree count, or traffic density. Extend steps to shrink
TEX_R/CHUNK_R/cull radii and traffic densityScale — those are the
levers that actually cut draw/vertex load on a weak GPU.

## 3. Aerial lazy load — the #1 perf risk

Current: texture loads when chunk centre < TEX_R 4500/2600
(index.html:247-253), `loaded=true` forever. **No eviction, no dispose,
no concurrency limit, no priority queue.** Each texture is
698×512 RGBA + mips ≈ 1.9 MB GPU. Standing still you hold the TEX_R
disc: ~64 chunks desktop (~120 MB), ~21 coarse (~40 MB) — fine.
But teleporting/touring across the map accumulates every chunk ever
visited: all 208 = ~400 MB GPU today; **all ~520 ring chunks ≈ 1 GB**
— tab kill on mobile/Deck, exactly the museum-kiosk attract-tour
pattern (museum.js attract cycles tour stops every 14 s). This must be
fixed before/with the expansion, not after:

1. LRU eviction with a hard cap (e.g. 72 desktop / 40 coarse / 56
   Deck textures): on exceed, dispose farthest-from-player textures,
   reset `loaded=false`, restore flat colour.
2. Load queue: nearest-first, max ~4 concurrent; cancel/skip queued
   loads that fall outside TEX_R after a teleport (today a teleport
   fires every chunk in radius at once).
3. Low-res backdrop so CHUNK_R > TEX_R doesn't show flat green:
   one coarse whole-map texture (or per-4 km low-res tiles) always
   resident, hi-res chunk fades over it. Also fixes fly-overview.
4. Ring aerial at lower JPEG quality/resolution (tiered coverage):
   rural chunks don't need 698×512; 512×384 q70 halves zip+GPU.
   Keep core chunks untouched (registration/look already QA'd).

Terrain geometry itself: 208 PlaneGeometry 40×40 seg (24 coarse) built
upfront, ~350k verts desktop — at 520 chunks ~875k verts resident,
only ~113 chunks visible in the 6 km disc. Acceptable, but build
chunk geometry lazily on first visibility if memory bites; seasons
module iterates chunkMeshes (seasons-weather.js:289) — keep the array
complete even if geometry is lazy.

DEM: single eager 4.07 MB → ~10.2 MB at same spacing. `groundY()` is
synchronous and called everywhere during geometry build, so tiling
the DEM is invasive. Tiered alternative: keep core DEM as-is, add a
coarser ring DEM (20-30 m spacing, ~1-2 MB) and dispatch in elev()
by bounds. Or accept 10 MB (edge-gzipped, uint16 noise compresses
poorly — measure). Do not coarsen the core: shoreline/drawbridge
registration was fought for.

## 4. Eager monoliths — load time & memory

Everything in §0 is fetched, JSON-parsed, and geometry-built before
first frame (loading bar to 100%). Ring content (buildings, streets,
trees, furniture, addresses) inflates parse + build + resident
geometry roughly proportionally to added content, on the main thread,
including on phones that will only ever see 3.8 km of it.

Phased recommendation:
- **Phase A (expansion ship):** keep monoliths, but (a) tier the ring
  data (§7) so rural content is intrinsically light, (b) furniture
  tiling (§2), (c) aerial eviction (§3). Measure load time + heap on
  Deck/phone at ring scale before deciding more.
- **Phase B (if Phase A measurements fail):** shard buildings/trees/
  streets/furniture/index by 2 km tile, lazy-load by distance with
  unload — the cullTiles registry is already the seam; builders take
  tile subsets. Binary-pack numeric arrays (Float32/Uint16) instead of
  JSON text for the big four; JSON parse of 5.6 MB buildings is
  already a visible slice of load.
- Address index specifically: `createSearch` parses all 44,584 labels
  with the full query parser at startup (address-search.js:133-141)
  and every keystroke runs doSearch with no debounce (index.html
  search input handler), scanning all street keys / named pool /
  intersections linearly. At +15-30k ring addresses this is still
  probably OK on desktop, marginal on phone. Cheap wins: precompute
  normalized street keys at build time in index.json (ship them),
  debounce input 80 ms, inverted token index for searchText.
  Arrival grids (createArrival) already spatial — fine.

## 5. Traffic graph (build_traffic.py + traffic.js)

Runtime is the best-scaled system in the app: spawn near player
(≤1050-1150 m), despawn >1500 m (traffic.js:791), hard caps
MAXV 340/150, MAXP 130/60, MAXPARK 280/130, targets 210/95 vehicles
etc. — **per-frame cost is area-independent.** Ring risks are
correctness/coverage, not perf:

- `eGrid` indexes each edge by its **midpoint only** (400 m cells,
  traffic.js:127-141). Rural ring edges are long (mile-road segments
  can exceed 1 km between intersections); an edge passing beside the
  player with midpoint 800 m away is invisible to spawn/ped/parked.
  Index edges by sampled points every ~200 m along length.
- Parked-lot spawn filters **all** lots per attempt (:349); 528 today,
  maybe ~900 ring — grid lots like edges while in there.
- Ped downtown test (§1) and class weights: rural primary/secondary
  carry traffic fine; residential weight 3.2 with `wgt/900` acceptance
  (:269) makes ring subdivisions near-empty — acceptable, maybe
  town-centre boost via the §1 centres list.
- build_traffic.py scaling: harmonization 3 passes over edges,
  crossings spatial hash, Dijkstra rail — all near-linear, fine at
  2-3× edges. `nearest_rnode` is O(n) per anchor (5 anchors) — fine.
  Node snap 2 m grid — fine. Elev profile per point duplicates
  streets.json points; traffic.json 1.40 MB → est. 2.5-3.5 MB ring.
  Acceptable; delta-encode only if Phase B happens.
- Era `born` gating and streetcar windows use side test (§1) — ring
  streets with born=0/estimated will carry modern traffic in 1900
  unless the streets pipeline dates them; label honestly in manifest
  like east unknown-year.
- Signals/stops come from furniture layer; rural ring signals are few
  — derived stop signs at every rural intersection would be wrong
  (many are 2-way). Data-lane flag; traffic obeys whatever ships.

## 6. Address search / teleport chips / labels / tours

- Search: §4. Plus CITIES/suffix/side fixes (§1). Street-cluster
  teleport targets are cluster centroids (build.py union-find, 700 m
  chaining, O(n²) per street name — long rural roads with hundreds of
  segments make build.py slower and the centroid a meaningless
  teleport). For ring: cap cluster span, label clusters with nearest
  town (not "Port Huron"), and prefer intersection/address hits.
  Duplicate street names across townships (e.g. multiple "Main St",
  "Gratiot Ave" continuing) need town-qualified labels in results —
  the side-label hack must become a real locality field.
- Chips: 22 hardcoded LANDMARKS (index.html:1583-1595), horizontal
  scroll on mobile/Deck. Adding ring chips one-by-one makes an
  unusable strip. Group: core chips as-is + a "Surrounding area"
  menu/group (Fort Gratiot, Jeddo, Wadhams, Marysville, Lakeport…)
  — gamepad Y already opens the HUD; keep chip count ≤ ~26 visible.
- Labels: pool = landmarks + 676 named + intersections×names ≈ 6k,
  scanned + sorted every 0.25 s, 26 DOM els, named <4200 m, street
  <650 m (index.html:1650-1683). Ring pool maybe 9-11k — scan is
  cheap but allocates arrays each tick; spatial-grid the pool like
  addrGrid (200 m cells, :1755ff) and it stops mattering. Named-label
  radius 4200 m in a rural ring will label distant towns through fog;
  tier label radius by kind (town 4200, place 1500, street 650).
- Tours/labels: tours.json 2 tours (15+6 stops), labels.json 33.
  Add a ring tour ("Surrounding area") rather than stretching
  tours[0] — museum attract mode cycles tours[0] only
  (museum.js:492-493), so ring stops won't enter attract unless
  attract rotates tours; decide deliberately. museum.js fetches
  tours/labels **unversioned** (:48-49) — same pools.js/heroes
  placement fetches; stale-cache risk on every data bump, fix with
  the manifest data_version like index.html does.
- Share links `?x=&z=&at=` — coordinate-stable under fixed origin;
  `at=` search must resolve ring addresses (§1 city fixes).

## 7. Tiered coverage — recommended renderer contract

Data ships a `tier` per chunk/record (manifest-level chunk tier map
is enough): **T0 core** (current bbox, full detail as today),
**T1 ring towns/suburban** (Fort Gratiot, Marysville, Wadhams,
Jeddo, Lakeport, Port Huron Twp, Sarnia ring): buildings, streets
with sidewalks near centres, trees, addresses, traffic, aerial hi-res;
no storefront dressing/interiors/pools/yard models, furniture derived
only where plausible. **T2 rural**: buildings (archetype-lite: no
porch/dormer/window detail), roads without curb/sidewalk/driveway/
lot-striping/footways, sparse trees, aerial lower-res, addresses,
traffic on arterials. Renderer builders skip detail passes by tier —
most already iterate records, so tier checks are local. This is what
keeps Phase A (§4) viable: area ×2.5, content maybe ×1.5, detail
×1.1.

## 8. Download packaging + deploy route

package_download.py: copies site/ minus download/+version manifests,
stamps version into zip's update-check.js, scans every file as text
(PATTERNS: tailnet/LAN IPs, username, home path, key names, nsec,
private-key header) + private owner-leak scan (counts only), zips
deflate-9, writes latest.json + version.json + version.js mirror.
Solid; expansion notes:

- Zip size: aerial is incompressible JPEG; 208→520 chunks adds
  ~24 MB raw → zip ~47 MB before data growth, **50-60 MB** total
  unless ring aerial is tiered (§3.4). HUD "20 MB" title and README
  counts/towns are hardcoded (§1) — generate them. Consider whether
  the maintainer wants a single fat zip (offline-complete, current law) vs
  core zip + ring pack; recommend single zip, tiered aerial, honest
  size in HUD from version.json.
- Scan cost: reads every file including ~40 MB JPEG + DEM as text
  (errors=ignore). Still seconds; fine. But PATTERNS scan would also
  catch legit ring data containing e.g. "192.168" in an address —
  no, addresses don't look like that; leave it.
- **Old zips:** site/download/ accumulates every version (35 zips,
  711 MB) and the deploy rsyncs site/ wholesale. Prune server-side
  to latest (+maybe previous) or exclude old zips from rsync;
  update-check and games store only need latest. Local archive can
  stay; deployed tree shouldn't grow 50 MB per slice forever.
- Version stamping: index.html carries `?v=1.0.34` on ~31 script tags
  + download href + title — hand/sed bumped each slice (checkpoint
  shows stale-href fixes repeatedly). Generate or single-source it
  before the expansion train adds more slices.
- Deploy route (per README/checkpoint, unchanged by expansion):
  scan.sh (incl. private-leak gate) → rsync site/ → ThinkPad
  `~/argutus-craft-site/PortHuron/` only, `--delete` scoped → curl
  verify: title, manifest bbox/counts/data_version, version.json,
  zip 200 + sha256 byte-identical, /porthuron 301, siblings
  (root/games/bluewater) 200. Expansion adds to verify list: aerial
  chunk at each new corner 200, a Jeddo + a Wadhams address resolves
  in live search, manifest chunk ranges match files on disk
  (build.py already deletes orphan aerial; rsync --delete mirrors).
  Rsync delta makes the 50 MB zip cheap after first deploy; first
  ring deploy is the big one — schedule it, don't discover egress.
- build.py data_version hashes source files + aerial **names+sizes**
  (:346-350): a same-size aerial content swap wouldn't bump it.
  Hash a sample (first/last KB) per chunk or accept; note only.

## 9. Mobile / Deck caps

- COARSE = pointer:coarse OR width<700 (index.html:167): pixelRatio
  ≤1.5, no antialias, fog 4200, TEX_R 2600, CHUNK_R 3800, trees 55%,
  traffic caps ~44% of desktop, terrain SEG 24.
- Deck (1280×800, fine pointer) is **not** COARSE: DECKLIKE only caps
  pixelRatio 1.25 (:202-203); fog/TEX_R/trees/traffic all desktop
  values on an APU. This is already the riskiest tier today and the
  ring makes texture accumulation (§3) worse. Give DECKLIKE its own
  intermediate tier: TEX_R ~3400, CHUNK_R ~4800, trees 70%, traffic
  base ~150, texture LRU cap ~56.
- Adaptive quality extension (§2) matters most on Deck/phone.
- HUD: chips scroll (§6), sliders bottom-sheet, 44 px targets —
  expansion-neutral except chip grouping.

## 10. Priority list for the expansion train

1. **Aerial LRU eviction + load queue** (§3) — blocker at 520 chunks.
2. **Side test**: shoreline polyline replaces x>2900 everywhere (§1).
3. **Town-centres list** drives detail/peds/chips/labels/city hints (§1,§6).
4. **Furniture tiling + cullTiles** (§2); Deck tier (§9); adaptive
   steps shrink radii/density (§2).
5. **Tier contract T0/T1/T2** in data + builder skips (§7); ring
   aerial lower-res (§3.4); DEM tier decision (§3).
6. Traffic edge indexing by samples; rail anchors to new edges (§5).
7. Address: city/suffix lists, locality labels, precomputed keys,
   debounce (§4,§6). Chips grouped; ring tour; versioned museum fetch.
8. Packaging: generated counts/size, prune deployed old zips,
   single-source version string (§8). Deploy verify list extended.
9. Measure Phase A load/heap/fps on Deck + phone at ring scale;
   Phase B tile-sharding only if measurements demand it (§4).

Explicitly fine as-is: fixed origin, manifest-driven extents, culling
radii, traffic caps/spawn model, chunk naming (negative cx/cz already
work), build.py orphan-aerial cleanup, scan gates, rsync route.
