# Sarnia expansion — pipeline / diorama / BLUE WATER / deploy audit (read-only lane)

Date: 2026-12-23. Scope: what breaks / must change to widen the shared
corridor east from lon -82.405 to ~-82.32 or -82.30 (lat band unchanged
42.935..43.045, origin 43.0/-82.45 kept). No code/data edited by this lane.
Canadian data-source choice is the sibling lane's; this file flags where
US-only sources silently produce wrong data east of the border.

## 0. Extent math (both candidate east edges)

Current: bbox -82.485..-82.405 x 42.935..43.045 (0.08 x 0.11 deg),
x0=-2853.9 x1=3669.3 z0=-4999.2 z1=7221.0, chunk 1000 m,
cx -3..3 (7 cols; metadata cx1=4 is the exclusive ceil bound),
cz -5..7 (13 rows; cz1=8 exclusive) = 91 aerial chunks. DEM 800x1100.

| east edge | deg width | DEM w @10,000 px/deg | x1 (m) | cx1 | cols | chunks |
|---|---|---|---|---|---|---|
| -82.405 (now) | 0.080 | 800 | 3,669 | 4 | 7 | 91 |
| -82.32 | 0.165 | 1650 | 10,600 | 11 | 14 | 182 |
| -82.30 | 0.185 | 1850 | 12,231 | 13 | 16 | 208 |

DEM aspect rule (build_corridor.py:63-68): ArcGIS exportImage silently
expands extent unless image aspect == bbox degree aspect exactly.
800x1100 = 0.08/0.11 at 10,000 px/deg both axes. Keep 10,000 px/deg:
-82.32 -> 1650x1100, -82.30 -> 1850x1100. That preserves spacing
8.15 m x 11.11 m/px (metadata dem.spacing_m) and every consumer that
maps (x-x0)/(x1-x0) over the grid. Do NOT keep w=800 (spacing doubles
to ~16.8 m, shoreline/depth/tree water mask all coarsen) and do not
pick a w that breaks the exact degree ratio (extent assertion at
build_corridor.py:78-79 will catch it, good).

## 1. map/*.py hardcoded assumptions

### build_corridor.py
- :29-30 LON_W/LON_E/LAT_S/LAT_N — the one true bbox; X0..Z1, CX0..CZ1
  derived :31-37, metadata bbox/x0..cx1 written :39-42. Change LON_E only.
- :68 DEM w,h hardcoded 800,1100; :104 spacing divides by literal
  800/1100 (not w/h) — change both places or spacing_m lies.
- DEM source USGS 3DEP (:73-74) is US coverage. East of the border
  expect nodata; :96-97 maps v<-100 or v>400 to 176.0 m = water level.
  Unmerged, Sarnia land becomes a flat 176.0 sheet: depth mask
  (elev<=176.45, :312) marks it all water, flood class 2 (:335),
  build_trees water exclusion kills its trees, diorama terrain sits at
  ~-0.2 m. A Canadian DEM must be merged into this grid (or the fetch
  replaced) BEFORE depth/trees/diorama — this is the single biggest
  silent-failure trap. Also check vertical datum of the CA source vs
  NAVD88 (water_m 176.2, flood thresholds 177.0/178.4 at :335-338).
- Aerial :121-187: jobs = range(CZ0,CZ1) x range(CX0,CX1) (:124) —
  auto-widens. Source Michigan NAIP 2022 ImageServer (:133-136),
  aspect size 698x512 per 1 km chunk (unchanged by widening).
  NAIP is US-flown; existing cx=3 column (x 3000..4000, already
  Sarnia shore) has real imagery (80-111 KB/chunk land rows), so
  spillover exists, but coverage to x=10,600/12,231 is unproven —
  expect blank/white chunks somewhere east. Cache trap :137: any
  existing file >8000 bytes is treated as final and never refetched
  (asserts 698x512 only). A blank-but->8 KB graded chunk is cached
  forever; conversely hand-placed Ontario-imagery chunks (698x512)
  in aerial/ will be respected as cache — that is the seam for a
  Canadian aerial source, but blank detection must run before
  trusting the cache. Fresh-fetch tree sampling bug :167 uses
  px[int(u*511),...] vs cached path :146 int(u*697) — sample trees
  from fresh chunks are x-compressed; harmless only if build_trees.py
  runs after (it overwrites trees.json). meta aerial_chunks/tree_count
  :182-183; sources.aerial text :184-187 must be updated if a second
  imagery source is mixed in (attribution).
- OSM :200-293: bands=6 latitude bands (:205-209), bbox from
  LON_W/LON_E — auto-widens, but each band's lon width grows
  0.08->0.165/0.185 deg and Sarnia/Point Edward is dense: raise bands
  (e.g. 12) or split lon too, else Overpass timeout:180 (:210) /
  fetch timeout 240 (:224) risk. Buildings get no addr/year fields
  here (:263-266) — Canadian buildings stay year=0/addr="" unless a
  later pass fills them (see parcels/addresses). POI amenity/tourism
  nodes auto-include Sarnia (:219-220).
- Depth/flood :296-352: grid size from DEM (:310-311) auto-widens.
  Cap logic :331-333: z<-300 -> Huron cap 25 m (also hits Point
  Edward / Sarnia north shore + river mouth — defensible, it is
  lake/river there); x<2100 and z>1200 -> Black River cap 4.5 m;
  else St. Clair cap 14 m. Sarnia-side inland water south of z=1200
  (canals, creeks, marina basins east of x~2800) therefore gets the
  14 m river cap — too deep; add an east-bank inland rule (e.g.
  x>river-east-shore and z>1200 -> 4.5 m) or accept + record.
  Flood classes are pure elevation thresholds (:335-338) — will paint
  low Sarnia land flood-prone/drowned by NAVD88 numbers; that is the
  model working as designed, but datum-check the CA DEM first.
- parse_contours :427 bbox filter uses LON_E — auto-widens (dead code
  path currently; contours unavailable).
- main() :432-453 metadata clobber: meta starts as a FRESH dict
  (:39-42). only="all" writes it wholesale — parcel_audit,
  registration_audit, address_audit, corridor_package, package_doc,
  and sources.{semcog_buildings,osm_props,microsoft_footprints,
  addresses,trees} are all LOST, osm_counts resets to raw OSM,
  tree_count resets to the canopy-sample count. Partial runs
  (dem/aerial/osm/depth) merge old metadata (:447-451) BUT still
  overwrite bbox/x1/cx1 from the new constants — running e.g.
  `build_corridor.py dem` alone after widening publishes widened
  metadata over un-widened osm/aerial; consumers trusting cx1/x1
  then request missing chunks. Partial aerial run also overwrites
  trees.json with sample trees (:179-181).

### build_parcels.py (SEMCOG merge)
- :26 scale constants are STALE: M_LAT=111320, M_LON=81300 vs corridor
  111093/81541 (registration fix never propagated here). SEMCOG
  footprints + props fetched through this script are projected with
  the old constants: up to ~11 m E-W / ~12 m N-S offset vs DEM/OSM at
  corridor edges. Fix to 111093/81541 before any rerun (this also
  shifts existing MI buildings by metres — intended, it is the
  registration fix; note it in the audit).
- :27 BBOX string hardcoded; :143 props Overpass bbox hardcoded
  (lat,lon order). SEMCOG query :86-106 is an envelope-intersects
  FeatureServer query paged at 2000 — widening the envelope over
  Canada should simply return no CA features (SEMCOG is MI-only;
  metadata note_canada already records this), at worst a slower
  spatial query; it cannot error on empty space in any way visible
  in code, but this lane did not test it live. Safer: keep SEMCOG
  BBOX at the MI extent, widen only the props bbox (:143) so Sarnia
  poles/lamps/fences/driveways are fetched. Props fetch is a single
  unbanded Overpass query (:144-154) — widened area ~2.3x, consider
  banding like build_corridor.
- :179-180 assert: refuses to run if osm.json already contains
  src=semcog buildings. Rerun requires a FRESH build_corridor osm
  stage first (which is exactly the metadata-clobber path above —
  ordering in §5).
- :259-261 audit osm_only_east_bank_canada counts centroid x>2400 —
  after widening that threshold counts most of Sarnia; rename/redefine
  or the audit number becomes meaningless. note_canada text :261
  must be rewritten once CA buildings have a real source.
- Writes metadata parcel_audit + osm_counts.buildings +
  sources.semcog_buildings/osm_props (:286-300); assumes those keys
  exist (meta["osm_counts"], meta["sources"]).

### build_addresses.py (MS ML fill, fronts, intersections)
- :35-36 constants correct (111093/81541); BBOX tuple hardcoded —
  widen east edge or MS fill + nothing else changes (fronts/
  intersections derive from osm.json contents, no bbox).
- :37-38 MS_LINKS + single MS_QUADKEY "030223210". Quadkey math
  (zoom 9): tile 030223210 spans lon -82.96875..-82.265625, so BOTH
  -82.32 and -82.30 stay inside the same quadkey — no new quadkey
  needed. BUT :130 selects dataset-links row parts[0]=="UnitedStates";
  Microsoft partitions by country, so Sarnia footprints are in the
  Canada row for the same quadkey. fetch_ms_tile (:121-142) fetches
  exactly one country/tile and caches by path size>1 MB (:122) —
  integrator must fetch US + Canada tiles (two cache paths) and run
  the fill loop (:165-225) over both. Default cache path
  /tmp/bw-addr/ms.csv.gz (:146) is ephemeral; a stale US-only cache
  silently yields zero CA fill.
- Idempotent by design: strips src=microsoft + front/street before
  redoing (:151-154) — safe to rerun after widening. Address fronts
  only for buildings with addr (:245-247): OSM-only CA buildings have
  addr="" so no Sarnia address search/fronts until a CA address
  source fills addr (and street-name normalization :40-61 is US
  suffixes; Sarnia "St/ Ave/Blvd" mostly covered, check "Line"/"Concession"-style names if present).
  Intersections (:297-376) auto-include Sarnia named roads; sign
  corner logic is bbox-free. Exclusion :306 drops CBP/CBSA/U.S. road
  names (border facilities) — fine east too.
- Writes metadata sources.microsoft_footprints (text hardcodes the
  quadkey :388-391 — update for Canada tile), sources.addresses,
  osm_counts.buildings, address_audit (:386-408). Sample-address
  list :411-413 is MI-only (audit cosmetics).

### build_trees.py (canopy)
- No hardcoded bbox: iterates range(META cx0, cx1+1) x (cz0, cz1+1)
  (:107-108) — NOTE inclusive +1 vs corridor/diorama exclusive cx1;
  missing chunk files are skipped (:110-111), so it probes one phantom
  column/row east/north. Auto-widens from metadata; requires metadata
  + aerial chunks + depth_flood.png + osm.json already widened and
  consistent (water mask maps via META x0..z1 :96-101 — if depth png
  is old-width while metadata is new, water test is silently wrong
  everywhere east).
- Canopy mask thresholds (:116) tuned on NAIP 2022 colour; a different
  CA imagery source/year/grade will shift detection — re-audit counts.
  Species rules (:159-172) are place heuristics (z<-1500 pine etc.) —
  apply unchanged to Sarnia, fine as approximation, record it.
- Road exclusion bug (pre-existing): :68 reads r.get("kind") but
  build_corridor roads carry "class" (:270) — ROAD_W lookup always
  misses, road_dist returns 1e9, so trees are NOT excluded from roads
  anywhere. Fixing it changes tree counts map-wide; decide explicitly.
- Does NOT update metadata: tree_count/sources.trees in metadata.json
  are stale today (tree_count 5462 = corridor sample count vs actual
  trees.json 31,333). Diorama manifest counts trees from trees.json
  directly, so display is right; metadata readers are misled. Add the
  metadata write when touching this for Sarnia.

### audit_registration.py
- :12 X0,X1,Z0,Z1 hardcoded to current extent — elev()/depth()
  mapping (:37-43) breaks (stretched) after widening until updated;
  better: read metadata.json. Transect scan :49 range(0,3600,10)
  stops at old east edge; shoreline transects need an east-bank
  crossing too (first water west->east is now mid-river; Sarnia shore
  is a second crossing the current single-crossing logic cannot see).
  Anchors :24-26 MI-only — add Sarnia anchors (e.g. bridge east
  landing, Point Edward, downtown Sarnia) + cross-river pairs.
  Heroes nearest-building :78 will happily match a CA building for an
  MI anchor if data is wrong — actually a useful tripwire.
  Writes metadata registration_audit + AUDIT-registration.md
  (:98-105); fix text :90 hardcodes DEM 800x1100.

### metadata.json fields consumers read (contract)
bbox, origin_lat/lon, m_per_deg_*, x0/x1/z0/z1, chunk_m, cx0/cx1/
cz0/cz1, dem{w,h}, depth.water_m, sources.* (attribution), counts
(osm_counts, aerial_chunks, tree_count). cx1/cz1 are EXCLUSIVE bounds
(ceil) — build_trees treats them inclusive (harmless), everyone else
exclusive. Any widening must keep that convention or fix all readers.

## 2. Diorama (build.py + site/index.html)

build.py: fully manifest-driven, no hardcoded extent. DEM decode
:27-36 (dem.bin = w*h*2 bytes: 1.7 MB now -> 3.6 MB @1650 / 4.1 MB
@1850). Buildings/trees/index passthrough :38-78. Traps:
- Streets index keyed by NAME ONLY (:69-74): a Sarnia street sharing
  a name with a Port Huron street (e.g. Front St, Christina vs
  Michigan Ave collisions, "Water St" both sides) gets ONE entry
  whose centroid averages both cities — teleport lands mid-river.
  Key by name+side/cluster or emit per-cluster entries.
- Address index requires addr+front (:59) — zero Sarnia addresses
  until pipeline fills CA addr/front (see §1 addresses).
- Aerial copy :81-83 copies every *.jpg in corridor/aerial and never
  deletes stale files from site/data/aerial — shrinking/renaming
  chunks leaves orphans deployed. Counts in manifest from len(chunks).
- data_version hash covers metadata/osm/trees/dem.png only (:101) —
  aerial-only changes do not bump the version string shown in HUD.

index.html loading model:
- ALL data upfront: Promise.all manifest+buildings+trees+index+dem.bin
  (:74-79). Current site/data: buildings.json 2.2 MB (23,074 bldgs),
  index.json 536 KB, trees.json 692 KB (31,333), dem.bin 1.7 MB,
  manifest 3.4 KB; aerial dir 6.9 MB / 91 chunks on disk.
- Terrain: one mesh per chunk created upfront (:108-123), SEG=40
  (41x41 verts each); textures LAZY within 4200 m of player
  (:124-135), loaded flag never cleared — no eviction. Missing chunk
  texture = silent green fallback (error cb empty :132).
- Buildings: ALL extruded upfront into ~era-bucket merged meshes
  (:149-178), no spatial streaming/culling (bucket bounding sphere =
  whole map, always drawn). Trees: 2 InstancedMesh, all upfront
  (:193-214). Labels: labelPool scanned every 0.25 s (:294-295).
- Era slider: bucketOf year=0 -> "unknown" (:147); setEra shows
  unknown at EVERY year incl. 1850 (:183), 0.92 opacity (:176).
  Today 9,225/23,074 buildings are year=0. Sarnia OSM/MS buildings
  will be ~all year=0, so in 1850 view all of modern Sarnia stands
  as "estimate" — honest per current labelling (note text :60,:187)
  but visually wrong; options: CA year source, or era-hide unknown
  east of river, or accept+label. Integrator/the maintainer call.
- Hardcoded MI-only surface: title/meta/HUD text (:4-5,:43-44),
  attribution block #attr (:54 — add CA sources here; manifest
  sources are NOT rendered, only data_version :80), LANDMARKS chips
  (:245-250, 12 MI chips; add Sarnia/Point Edward chips), spawn
  downtown PH (:255,:262, fine to keep).
- Water plane hardcoded 14000x16000 at (400,1100) (:137-139):
  covers x -6600..7400. At x1=10,600/12,231 the NE lake/river and
  any east water beyond x=7400 has no water surface (terrain clamp
  -14 m shows through). Resize/recentre from manifest x0..x1/z0..z1.
- Camera far 16000, fog 900..6500 (:94-95): east edge 12.2 km from
  origin still inside far plane from most viewpoints; fog hides the
  rest. Player clamp uses manifest bounds (:386-387) — auto-widens.
  Bridge hero geometry (:221-234) ends x=3600 — already reaches the
  CA landing area; no change needed for widening.
- Perf at ~2x: buildings maybe ~40-48k -> buildings.json ~4-4.5 MB,
  upfront parse+extrude roughly doubles (already the load bottleneck
  on phones); index.json grows with CA intersections/named (~+0.3-0.5
  MB; addresses only if CA addr source lands, then ~+0.5 MB);
  trees ~55-65k -> ~1.3 MB; dem.bin 3.6/4.1 MB. Total upfront
  ~5.1 MB -> ~10-11 MB uncompressed (check server gzip). Aerial on
  disk 182/208 chunks ~14/16 MB but lazy; resident textures within
  4.2 km ~55 chunks x 698x512 RGBA (~1.4 MB GPU each) ~77 MB, and
  teleporting across the whole map accumulates ALL chunks resident
  (182 -> ~260 MB GPU) since nothing evicts. Recommend texture
  eviction beyond ~6 km or radius cut to ~3.2 km in the same change.
  Terrain meshes 182/208 draw calls + bucket meshes — fine.
  Label scan doubles (~8k entries / 0.25 s) — fine.

## 3. BLUE WATER game consumption

The game does NOT read bbox/extent from metadata.json. Extent is
hardcoded constants in game/scripts/world_map.gd:23-31
(LON_W/LON_E/LAT_S/LAT_N/X0/X1/Z0/Z1/CHUNK_M); metadata.json is loaded
(world_map.gd:126-136) only for audits/selftest. Consequences:
- Widen data without touching world_map.gd: _grid_px (:142-155) maps
  the wider DEM/depth grids onto old X0..X1 — Sarnia terrain squeezed
  into the river/old east edge, registration silently destroyed;
  corridor streaming stops at old X1 (corridor.gd:187-191
  _chunk_in_corridor vs WorldMap.X1); buildings/roads/trees east of
  x=3669 are indexed by chunk (corridor.gd:57-120, bbox-free) but
  never built. Nothing crashes — it just lies. This is the game-side
  twin of the DEM trap.
- Required game change is small: world_map.gd LON_E + X1 (3669.3 ->
  10600.3 @-82.32 / 12231.2 @-82.30) + header comment :8-17. Origin
  and scale constants unchanged, so ANCHORS lat/lon (:62-90), POIs,
  war nodes (:230-246), contracts, and SAVE positions (absolute game
  metres / anchor-relative) are all unaffected by widening east.
  Old-save migration (selftest :649-653) unaffected.
- Auto-widening consumers of X1 (verify each is desired):
  flood water surface box main.gd:839-841 (spans whole corridor —
  Sarnia land below FLOOD_Y gets disaster water, by design?);
  boat clamp main.gd:1968-1969; map_screen extent/title
  map_screen.gd:13-17,144-145 (local map aspect changes: corridor
  becomes 13.5x12.2 km, near-square; shore schematic polygon
  :129-141 paints everything east of the MI shoreline as water —
  Sarnia land will render as river on the handheld map until the
  schematic gains an east shore; title text says Port Huron+Fort
  Gratiot only).
- MUST pin, not widen: bridge deck east end main.gd:7359
  x_east := WorldMap.X1 - 60 — today deck ends at the CA landing
  (x~3609); after widening the deck would stretch to x=10,540, a
  10 km bridge over Sarnia. Pin to a real landing coordinate/anchor.
  Comment :7352-7355 ("Canada is lights and radio beyond the
  barricade, not a walk") also stops being true — gameplay call for
  the maintainer/coordinator: is Sarnia walkable in BLUE WATER, barricaded,
  or diorama-only depth? Data widening alone makes it walkable
  (chunk streaming + collision follow the player anywhere in X1).
- current_at world_map.gd:188-202: Black River branch is lon-guarded
  (<-82.432) so CA-safe; Huron drift branch lat>43.0005 applies to
  Point Edward shore water (fine); else-branch gives any east-bank
  inland water (canals) St. Clair southward current — minor.
- Aerial textures load by path corridor.gd:310-314, null-safe
  (missing chunk = tinted terrain). New chunk jpgs need Godot
  .import sidecars generated (editor/headless import pass) or they
  load null in exported builds; dem.png/depth_flood.png .import
  already exist and survive content replacement. Export size grows
  ~+7-9 MB aerial + osm.json roughly doubles (7.45 MB now) — check
  web pck/download sizes + version.json manifest after export.
- Addresses index addresses.gd:88-90 _by_key first-wins on normalized
  address: if CA addresses are added, same-number/same-street
  collisions across the river resolve to whichever building is first
  in osm.json (SEMCOG MI first). Lookup needs a side/city qualifier
  or from_pos disambiguation (lookup already takes from_pos :140).

Selftest (game/scripts/selftest.gd) — what breaks / what to raise:
- Nothing asserts the east edge: DEM extent check :606 tests only
  ymin/ymax; aerial_chunks >=90 (:600) passes at 182/208 (raise to
  the new count so a partial bake fails loudly); buildings/roads
  floors :612-613 pass (raise); trees >20000 + species floors
  :1402-1406 pass.
- WILL fail if metadata is clobbered by a corridor "all" rerun and
  parcels/addresses not rerun after: parcel_audit merged/houses/
  median_hgt floors :607-610 read meta.parcel_audit ({} if wiped).
- Anchor distances/round-trips :615-626, channel depth at
  (2850,3000) :632-640, downtown signs/plaques :1331-1342, MS fill
  >4000 :1329, mall footprint :646-648: all coordinate-stable under
  east widening, should pass unchanged — they are the regression net
  proving MI registration didn't move. Add: Sarnia anchor distance,
  depth=0 on Sarnia land / >0 in river at east transect, chunk
  streamed at a Sarnia position, DEM extent xmax == new LON_E.
- NODES.size()==15 (:677) breaks only if a Sarnia campaign node is
  added — deliberate change, update count + node list check :678.
- Run headlessly (README.md:45-48), from ~/workspace/blue-water:
  `godot --headless --path game res://selftest.tscn` (exit 0/1,
  prints SELFTEST PASS/FAIL). Godot 4.8 binary per README/DEPLOY.md
  (~/workspace/tools/godot-4.8/); `godot` was not on PATH in this
  lane's shell — use the full path if needed. Note selftest loads
  the main scene; run it AFTER the import pass for new chunks.

## 4. Deploy route — PortHuron/ only

How v1 shipped (CHECKPOINT17-porthuron.md:7-16): live
https://argutus.party/PortHuron/ ~17:25 EST 2026-12-23; Cloudflare
Tunnel ingress path rule added (backup config.yml.bak-20261223-porthuron
beside the live tunnel config on the ThinkPad), tunnel restarted, all
sites verified 200; scan 0 hits. Ingress already exists — a data
update needs NO tunnel/config change and NO restart (restart blips
every hostname; DEPLOY.md risks section). Only re-touch ingress if
routing itself changes, with dated backup + validate + verify
Social/Book/every game path (argutus-games/AGENTS.md rule 5).
Tunnel service on ThinkPad: cloudflared-relay (system service,
--no-autoupdate, Restart=always; home-infrastructure topic) — never
a bare manual connector.

Serving model (blue-water/site/DEPLOY.md + argutus-games/README.md,
deploy.sh): Python static server on ThinkPad 127.0.0.1:3020 serves
~/argutus-craft-site/ ; each game is a subdir (play/, bluewater/,
games/, island/, PortHuron/); tunnel ingress path rules route
argutus.party/<path> to :3020 ahead of the Social catch-all.
IdentitiesOnly (exact opts in argutus-games/deploy.sh:12-15; target
user@host there — copy from that file, not printed here).

Integrator commands (placeholders for target; scoped to PortHuron/):
```
cd ~/workspace/port-huron-diorama && python3 build.py   # prints data_version + counts
~/workspace/blue-water/site/scan.sh ~/workspace/port-huron-diorama/site
# scan patterns (site/scan.sh): tailnet/LAN IPs, /home/<user>, /root/,
# usernames, .ssh/id_* paths, api-key/secret/password assignments,
# nsec1..., ghp_/github_pat_, PRIVATE KEY blocks, real team branding.
# Expect 0 hits. (buildings/index JSON is scanned as text — CA address
# data must not carry owner names; SEMCOG owner already excluded.)
  -i "$HOME/.ssh/id_ed25519" -o IdentitiesOnly=yes -o ConnectTimeout=20)
TARGET=<user@thinkpad-tailnet-host from argutus-games/deploy.sh>
rsync -az --delete -e "ssh ${SSH_OPTS[*]}" \
  ~/workspace/port-huron-diorama/site/ "$TARGET:~/argutus-craft-site/PortHuron/"
```
--delete is safe ONLY scoped inside PortHuron/ (never the
argutus-craft-site root — would wipe play/bluewater/games/island;
DEPLOY.md). Verify remote dir name/case (PortHuron) with a read-only
`ssh ... ls ~/argutus-craft-site/` before first rsync of this lane.
Cache: static server sends Last-Modified, no Cache-Control (DEPLOY.md
caching risk). Diorama fetches data/*.json + dem.bin by fixed names —
a returning visitor can pair new index.html/manifest with cached old
buildings.json. Mitigate: stamp-web-assets.py exists in argutus-games/
and blue-water/tools/ (?v=content-hash) but diorama fetch() URLs are
in JS, not HTML attributes — simplest robust fix is fetching
data/manifest.json first (no-cache) then versioned data URLs
(data/buildings.json?v=<data_version>); or accept + hard-refresh note.
Decide before deploy; data_version only changes when
metadata/osm/trees/dem.png change (build.py:101).

Live verify (all 200; bare /PortHuron may 301 to /PortHuron/):
```
for u in https://argutus.party/PortHuron/ \
  https://argutus.party/PortHuron/data/manifest.json \
  https://argutus.party/ https://book.argutus.party/ \
  https://argutus.party/play/ https://argutus.party/bluewater/ \
  https://argutus.party/games/ https://argutus.party/island/; do
  curl -s -o /dev/null -w '%{http_code} %{url_effective}\n' -L --max-time 20 "$u"; done
curl -s https://argutus.party/PortHuron/data/manifest.json | head -c 400  # bbox/counts/data_version == local
```
Plus sha256-compare one large live file vs local (e.g. data/buildings.json)
and confirm a Sarnia aerial chunk URL 200s. BLUE WATER publish is a
separate lane/path (bluewater/ + version.json manifest contract,
blue-water/AGENTS.md) — do not bundle into the PortHuron rsync.

## 5. Risks / ordering / state

Script order (only safe sequence; each step's inputs in parens):
1. build_corridor.py (DEM+aerial+OSM+depth) — fresh osm.json +
   metadata. "all" clobbers audits/sources/package fields (§1);
   snapshot metadata.json first and restore/merge
   corridor_package, package_doc + any audit blocks not regenerated,
   or fix main() to merge like partial runs. Bump corridor_package
   (map/PACKAGE.md: version bump = both consumers re-consume) and
   update PACKAGE.md bbox/bake-script list (it currently omits
   build_corridor/build_parcels entirely).
2. Canadian DEM/aerial merge seam — wherever the sibling lane's data
   lands, it must be inside step 1's outputs (dem.png grid +
   aerial/<cx>_<cz>.jpg 698x512) BEFORE depth/trees, or depth mask
   and canopy inherit the 176.0 m nodata sheet / blank imagery.
   Blank-chunk detection before trusting the >8000-byte aerial cache.
3. build_parcels.py (needs unmerged osm.json, asserts :179; fix stale
   scale constants :26 first; keep SEMCOG bbox MI-only, widen props).
4. build_addresses.py (idempotent; US+Canada MS tiles, same quadkey
   030223210, country row differs; widen BBOX; CA addr fill if any
   must land before this so fronts/street matching cover Sarnia —
   or rerun it after, it is safe to rerun).
5. build_trees.py (needs widened metadata+aerial+depth+osm; add
   metadata tree_count/sources.trees write; decide road-exclusion
   kind/class bug :68 explicitly).
6. audit_registration.py (fix hardcoded extent :12 + transects +
   add Sarnia anchors) — after all data final, it writes
   registration_audit that selftest-adjacent checks read.
7. port-huron-diorama/build.py -> site/data; scan; rsync PortHuron/
   only; live verify (§4). BLUE WATER: world_map LON_E/X1 + bridge
   deck pin + map_screen shore/title, Godot import pass, selftest,
   then its own publish lane.

Top risks, ranked:
1. Silent wrong-data traps (no crash): 3DEP nodata -> 176.0 m sheet
   floods Sarnia; Michigan NAIP blanks cached >8 KB forever;
   world_map X1 not widened squeezes terrain; bridge deck stretches
   10 km; handheld map paints Sarnia as water; street-name centroid
   averaging across the river (diorama build.py:69-74).
2. Metadata clobber on corridor "all" rerun wipes parcel/address/
   registration audits + sources + corridor_package; partial rerun
   publishes widened bbox over un-widened data. Snapshot + diff
   metadata.json before/after every stage; selftest parcel floors
   are the tripwire.
3. build_parcels stale projection constants (111320/81300) shift MI
   buildings ~10 m vs DEM if rerun unfixed — reintroduces the exact
   misregistration fixed 2026-12-23.
4. Era slider: all-year=0 Sarnia stands in 1850 as "estimate"
   (index.html:147,183). the maintainer-visible; decide labelling/hiding.
5. Perf: diorama upfront ~5.1 -> ~10-11 MB, buildings extrude 2x,
   aerial textures never evict (~260 MB GPU if whole map visited).
   BLUE WATER export +~15 MB; chunk streaming itself is radius-based
   and unaffected.
6. Address/name collisions across the river (diorama streets index,
   game addresses.gd _by_key first-wins) once CA addresses exist.
7. Attribution: CA sources must land in metadata sources.* AND the
   hardcoded #attr block index.html:54 (manifest sources not
   rendered); SEMCOG notice must survive metadata merges.
8. No git: neither ~/workspace/blue-water nor
   ~/workspace/port-huron-diorama is a git repository (checked
   2026-12-23 ~17:31 EST) — no diff/rollback safety net; snapshot
   corridor/ + metadata.json + site/ before the bake. Other lanes
   were active on corridor files at spawn (CHECKPOINT-sarnia.md);
   mtimes at audit time: metadata.json 22:22 UTC, trees.json 22:16,
   osm.json 21:26 — re-check before editing, one editor at a time.
9. Overpass load: unbanded props query (build_parcels:143-154) and
   6-band main query over 2.3x area with dense Sarnia — band/split
   or expect timeouts/retries (fetch tries=5-8, no backoff in
   build_corridor.fetch).
10. Cache pairing on deploy (fixed data filenames, no Cache-Control)
    — versioned fetch URLs or accept stale-pair risk (§4).

