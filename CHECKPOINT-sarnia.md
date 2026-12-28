# Sarnia side expansion — checkpoint

Order: the maintainer, 2026-12-23 17:29 EST, Port Huron Time Machine chat: "do the sarnia side as well"
Scope: extend the shared 1:1 corridor east across the St. Clair River to cover Sarnia + Point Edward, Ontario at the same depth open data allows (terrain, aerial ground, buildings, trees, streets, addresses/teleport, labels, era slider). Single shared source with BLUE WATER — no fork. Diorama deploy to argutus.party/PortHuron; BLUE WATER consumes the same source on its next build.
Status: STARTED 2026-12-23 17:30 EST. Coordinator spawned from Time Machine chat.
Units: [ ] data-source audit (Canada/Ontario open data) [ ] bbox/extent decision [ ] corridor pipeline extension [ ] registration audit [ ] diorama package rebuild [ ] deploy + live verify [ ] report with honest cuts
Collisions: corridor/shared-source lane from BLUE WATER chat was still active at spawn (agent 04cbf5bd, last activity ~17:29 EST). One editor on corridor files at a time — coordinate/serialize, record here.
Failures: none yet.
Last update: 2026-12-23 17:30 EST (Gord, spawn)

## 2026-12-23 17:32 EST coordinator start
- Read skills, README, build.py, PACKAGE.md, CHECKPOINT17, build_corridor.py.
- Pipeline: map/build_corridor.py (DEM 800x1100 aspect-locked, NAIP aerial chunks 698x512, OSM Overpass bands, depth/flood) -> build_parcels.py (SEMCOG merge, MI only) -> build_addresses.py (MS ML fill, fronts/intersections) -> build_trees.py (NAIP canopy). Diorama build.py packages corridor -> site/data.
- Collision: agent 04cbf5bd still running, last activity ~2 min before 17:32 EST; corridor metadata.json mtime 17:22 EST. Integration serialized after it finishes; research parallel.
- Spawned child lanes: (A) Canadian open-data audit + Sarnia built-up extent measurement; (B) pipeline/diorama/BLUE WATER bbox-consumption + deploy-route audit. Both read-only except own report files.
Phase: data-source audit + bbox decision.

## Added unit 2026-12-23 17:30 EST — the maintainer QA building completeness
the maintainer verbatim: "I'm not seeing every building, its looking a lot better"
Gord evidence: footprint winding non-uniform (21,826 negative vs 1,248 positive signed area; positive mostly kind "yes" OSM-fill), MeshLambertMaterial FrontSide -> reversed buildings invisible from outside. Fix at source (normalize winding, all consumers) + audit other invisible classes; Sarnia buildings must ship fixed too. Same deploy train as Sarnia if possible.
Units: [ ] winding fix + visibility audit (added)

### Winding audit 17:31 EST (coordinator, read-only)
- Verified: 23,074 buildings; 21,826 negative signed area (outward normals, visible), 1,248 positive (inward, FrontSide-invisible), 0 zero-area. Positive by kind: yes 1,164, house 52, roof 15, garage 7, other 10.
- East bank (x>2900, current Sarnia strip): 1,453 buildings, 1,040 positive = 72% invisible. US side only ~208 invisible. the maintainer's missing buildings are mostly across the river + OSM-fill.
- Triangulation check: wall tri (x1,base)(x2,base)(x2,top) normal (-dz*h,0,dx*h); positive xz shoelace => inward. Negative is the correct uniform winding for this renderer.
- Other classes: buried top<=uphill ground 16; >60% buried 20; base floats >0.5m above downhill vertex ground 459 (slope float); unknown-year 9,225 (transparent bucket, depthWrite default true, minor sorting only); frustum culling default on merged buckets (bounding sphere spans corridor, not a cull risk); era 2026 shows all.
- Fix design: (1) normalize winding to negative signed area in diorama build.py emit AND corridor bake writers (build_corridor/build_parcels/build_addresses final writes) so BLUE WATER inherits; (2) site building material DoubleSide belt-and-braces (concave roof-fan tris can flip even with correct winding; protects future Canadian sources); (3) base = min(centroid, min-vertex ground)-0.4 to kill slope float, top unchanged. Apply in Sarnia integration train, verify positive count = 0 in emitted buildings.json.

### Roof QA addendum 17:31 EST — the maintainer: "just generally everywhere, i dont see roofs either"
- Proven: majority negative winding => walls outward (visible) but roof tri order (centroid,p2,p1) => roof normal y<0, roofs backface-culled from above (21,826 buildings roofless). Minority positive (1,248) => walls inward invisible, roofs up. One orientation bug class, both symptoms.
- Required fix (geometry correct, DoubleSide alone NOT acceptable): normalize winding negative in build.py + corridor writers; swap roof order to (centroid,p1,p2) in site/index.html so roof normal y>0 for normalized winding; DoubleSide only as extra safety for concave roof-fan.
- Selftest gate (programmatic, 100% buildings): signed area <0 for all; roof normal y>0 for all roof tris (renderer order); wall normal consistent with winding. Before counts: roofs up 1,248/23,074, walls outward 21,826/23,074. After must be 100%/100% incl. Sarnia.
- Screenshot proof: headless chrome exists at ~/workspace/tools/browsers/chrome-headless-shell — overhead screenshots residential + downtown after fix (may add ?x/z/yaw/pitch view params for reproducible shots + shareable views).

## Pipeline audit done 17:32 EST (child B) — research-sarnia-pipeline.md
Key traps: 3DEP nodata east -> flat 176m flooded sheet if unmerged (need CA DEM merge); Michigan NAIP east coverage unproven + blank-chunk cache permanence; build_parcels stale scale constants 111320/81300 (fix before rerun); MS Canada tile row needed (same quadkey to -82.30); diorama street-name centroid averaging across river; water plane x<=7400 hardcoded; unknown-year Sarnia visible in 1850; BLUE WATER world_map.gd hardcoded extent + bridge deck x_east=X1-60 pin + handheld map schematic paints Sarnia water; metadata clobber on build_corridor all; no git repos -> snapshot corridor/ before integration. Deploy: rsync site/ -> ThinkPad ~/argutus-craft-site/PortHuron/ only, scan.sh first, curl verify all sites. Selftest: godot --headless --path game res://selftest.tscn (tools/godot-4.8).

## Added unit 17:32 EST — the maintainer QA: "a lot of the industrial stuff is also missing it seems"
- Industrial buildings in data (122 industrial + 128 warehouse, 76 >1000m2, largest 34,970m2), majority winding => walls visible, roofs culled => hollow/missing from fly height. Roof fix restores most.
- Genuinely absent class: tanks/silos/stacks/cooling towers/cranes/substations not in corridor package. Add industrial structures layer to SHARED source from OSM (man_made=storage_tank/silo/chimney/cooling_tower/crane, power=substation/plant/generator, etc.) both sides, real position/footprint, height tag else labeled estimate by type, simple cylinder/stack forms. Diorama renders; BLUE WATER inherits data. Era honest (unknown=estimate).
- Re-audit industrial areas overhead vs aerial after roof fix; counts by type per side in final report.
Units: [ ] industrial structures layer (added)

## Added unit 17:33 EST — the maintainer QA: "anothing thing missing is bridges, we have bridges that go up and down on the black river whenever boats go past"
- Verified: OSM bridge tags stripped in pipeline (roads pts/name/class/lanes only); no bridge decks in package except Blue Water Bridge hero in index.html.
- Required: bridges layer in SHARED source (OSM bridge=yes/structure/movable/layer/clearance, roads+rail+paths, both sides incl Sarnia), decks at real elevation, piers/abutments, ramped approaches. Black River movable bridges verified individually (name, bascule vs vertical-lift, location, year; the maintainer native — get right, cite sources), each movable span animated piece w/ counterweight/towers. Boat traffic on Black River triggers open sequence (lights, span up, boat under, span down); minimum believable boat-tied cycle. Era by construction year labeled. BLUE WATER inherits data, no forced release.
Units: [ ] bridges layer + movable animation (added)

### Roof QA clarification 17:35 EST — the maintainer: "roofs disappeared when i was flying i think"
Consistent with downward roof normals (visible from below, culled from above). Camera far/fog ruled out. Acceptance proof MUST include fly-view screenshots above rooftops looking down (residential + industrial), not only street level.

## Bridges research done 17:36 EST (child C) — research-bridges.md
- 5 Black River draws per USCG 33 CFR 117.625, ALL bascule (no vertical lift): Military St double-leaf rolling-lift 1990-91 (42.97562,-82.42434); 7th/Erie St SINGLE-leaf fixed-trunnion 1932, only one in MI (42.97645,-82.42738); 10th St double-leaf 1957/58 (42.98089,-82.43349); GTW/CN-LSRC rail single-leaf Scherzer 1929, default RAISED summer (42.98471,-82.44247); Pere Marquette/CSX 1931 DEMOLISHED Apr 2023 (era-only, absent present).
- Animation sequence from real ops: highway draws stagger :00/:30 Military+10th, :15/:45 7th; boat transit opens in sequence. Rail span raised default, lowers for train.
- OSM census: 157 bridge ways +1 relation to -82.30 (95 W / 62 Sarnia); bridge:structure/movable/maxheight/start_date tags ~0 — movable type/era/clearance hard-coded from hero table; layer=1 on 155. Footway ways = bascule sidewalks, merge don't double-build. Sarnia: Hwy 402 grade seps, Perch/Waddell Creek, no movable.

## Data research done 17:41 EST (child A) — research-sarnia-data.md
- East edge DECIDED: lon -82.30, lat band unchanged. Buildings cliff-drop -82.315..-82.31; 208 chunks (+117), 15.09x12.22km. Chemical Valley south of 42.935 = labeled cut (~240 polygons, no housing).
- Terrain: 3DEP already real over Sarnia (0% nodata, downtown 181.88m) — same pipeline, assert CA half. HRDEM ON-Sarnia 2022 1m DTM+DSM for heights/canopy.
- Aerial: Ontario SWOOP 2025 16cm OGL-Ontario via GEO-IDS ImageServer, renderingRule SWOOP_2025, ~19s/export parallel<=4. NAIP strip to -82.372 for cross-registration.
- Buildings: City of Sarnia open Buildings 34,930 east of -82.405 in band (OGL-City, no height/year) primary; MS Canada ML 27,476 84% height gap-fill/donor; OSM names + Point Edward (City data excludes Point Edward: 48 vs OSM 769/MS 1,173). Addresses: City 23,486 + OSM Point Edward. No year-built any CA source — era honest cut.
- Collision check 17:41: corridor lane 04cbf5bd still running but editing game/build/site (slice23 publish), no corridor/map edits since 17:22 EST. Integration still serialized; staging downloads (new dirs only) proceed parallel.
Phase: staging downloads (imagery + vector), integration gated on corridor lane finishing.

## Added unit 17:41 EST — the maintainer: "make sure /porthuron also works just like PortHuron"
Verified broken: /porthuron[/], /PORTHURON -> 200 SPA fallback (Argutus title), /porthuron/data/manifest.json -> HTML not JSON. Required: 301 any case variant /porthuron[/...] -> /PortHuron[/...] preserving subpath+query, in ThinkPad site server routing following /play->/games pattern; backup config, restart, verify titles/content not just 200, other sites unbroken. Serialize with server-config lanes.
Units: [ ] case-redirect /porthuron -> /PortHuron (added)

## Added unit 17:42 EST — the maintainer: "make the blue water bridges look as realistic as possible it doesnt look good right now, and its like the main piece most of the map sees"
- Current hero: two 2700m box decks, 4 stick towers, LineBasicMaterial fake suspension cables — wrong type (real: 1938 cantilever truss arch + 1997 tied arch twin spans).
- Required: verified dimensions (MDOT/FHWA/refs, cited), fix scale/position/approaches to road centerlines + plazas both sides; distinct truss-arch vs tied-arch modeling, twin decks separation, piers real spots, approach viaducts, portal frames, steel tones per span, asphalt/concrete, dusk/night deck+arch lights if perf allows; instanced/merged, triangle budget in report; era: pre-1938 none, 1938-96 single, 1997+ twin; params in shared corridor heroes file for BLUE WATER reuse; screenshots downtown/light/mid-river/Sarnia day+dusk vs reference photos (reference only).
Units: [ ] Blue Water Bridge hero rebuild (added)

## Blue Water Bridge research done 17:44 EST (child G) — research-bluewater-bridge.md
- 1938 north/westbound arch-cantilever Warren through-truss, main 265.5m, top 64m, deck ~48m; 1997 south/eastbound continuous tied arch vertical hangers, main 281m, crown 71m, deck ~49.7m; centre-lines 38.1m apart; total ~1.86-1.99km.
- Current hero errors: axis azimuth 110.6deg not E-W (tips 470-550m off), length 43-45% too long, centre ~98m east, separation 28 vs 38.1m, flat deck at clearance height vs 4.5% ramps, 108m stick towers vs 64/71m tops, no towers/cables exist.
- Paint light grey both; signature BLUE decorative lighting outlining top chords/ribs (1997+, LED) + warm deck lights. Era: ferry pre-1938, single 1938-96 (no blue lights), twin 1997+.
- Modeling spec parametric in report; budget ~1,100-1,400 instanced members ~25k tris.

## Redirect inspection done 17:45 EST (child F) — research-redirect.md
- Fix needs BOTH: ingress regex case-sensitive (variants -> Social SPA :3010) AND origin :3020 404s lowercase. Patch server.py _redirect_target() first + restart argutus-craft-site.service + origin verify, THEN ingress PortHuron -> (?i:porthuron) scoped + validate + restart cloudflared-relay. Backups server.py.bak-20261223-porthuron-case / config.yml.bak-20261223-porthuron-case. Ingress hot today (kart 17:25) — re-read both files immediately before patching, never patch stale copy.

## Realism program ordered 17:45 EST — the maintainer: "try to make the map look as realistic to real life as possible"
Headline goal, phased BEHIND correctness train (winding/roofs, Sarnia, industrial, bridges, BW Bridge hero, redirect). Laws: open/free only; Street View human reference only, nothing traced/shipped/scraped; signage fictionalized; estimates labeled; perf budget per slice; the maintainer native-eye QA verdict, fixed-viewpoint before/after screenshots.
Phases: R0 facade data audit (Mapillary/KartaView coverage+license, OSM facade/roof tag census, retain tags in shared source) -> R1 roofs real (shape from tags/geometry/year inference labeled, roof color sampled from NAIP/SWOOP aerial per footprint) -> R2 facades procedural by year+type+stories (downtown/heroes first) -> R3 street truth (markings, sidewalks, signals, signs, parked cars aerial-detected) -> R4 ground/vegetation/shoreline -> R5 light/atmosphere (shadows, dusk glow, water, fog).
Units: [ ] R0 facade audit (research lane H) [ ] R1 roofs [ ] R2 facades [ ] R3 street [ ] R4 ground [ ] R5 light

### Placement accuracy sharpening 17:46 EST — the maintainer: "with window placement, door placement, parkinglot placement, i want it as close as possible"
Confidence tiers per element, counted, never blended: T1 MEASURED (open street imagery detection/reference, OSM entrance/parking polygons/building:part), T2 DERIVED (aerial-classified lots/stalls validated vs OSM agreement %, door at facade nearest address front/walkway/driveway, windows from facade width+stories+era rhythm), T3 ESTIMATED (era/type procedural, per-building confidence field in shared source, labeled).
Current anchors: 15,301/23,074 address front points, 15,429 addresses, ZERO parking features in package.
Audit gate: >=30 buildings + >=10 lots sampled across types/neighborhoods/both sides, placement scored vs reference, tier % reported. Shared source carries placement+confidence (BLUE WATER doors = diorama doors).

## Hero buildings order 17:47-48 EST — the maintainer: "use google street view for the famous buildings" + "and museums"
Method law: Street View = reference look only; recreate in original geometry/materials from written facade notes (bay rhythm, window/door placement, cornices, materials, colors, signage placement fictionalized). NO bulk scraping, tracing, shipping SV photos/textures, automated extraction. Notes in shared heroes file; model ours. Wikimedia Commons/public photos + the maintainer photos supplementary. Heroes = measured-reference placement tier, counted separately. Priority after correctness+Sarnia base, before generic facade rollout finishes.
Hero list PH: McMorran, County Courthouse, Huntington/Michigan National Bank bldg, AT&T art-deco, Carnegie Center/Port Huron Museum, Harrington Inn, Sperry's, Edison Depot Museum, Huron Lightship, Fort Gratiot Light+station, Birchwood Mall, SC4, county jail, BW Bridge (ordered), Huron Ave landmark blocks.
Sarnia/PE: Imperial Theatre, City Hall, Lawrence House, Stones 'N Bones Museum, Point Edward village hall/waterfront, skyline churches/towers.
Museums: exterior true; interiors only where public floorplan/reference legitimately allows, else labeled generic. Era behavior per hero.
NOTE: reference looks via Street View need a browser-capable lane (parent delegation); generic subagents cannot operate live browser. Wikimedia/public-photo reference can proceed via web fetch.
Units: [ ] hero buildings + museums (added)

## Naming law ruling 17:49 EST — the maintainer tapped: "Real names in diorama, fictionalized in BLUE WATER"
- Diorama: real local brand/business names on labels + plain-text signage (nominative/documentary). No copied logos/trade dress; our typeface; placement/size/colors may match reference.
- BLUE WATER: private brands fictionalized (close variants), real places/gov agencies may be named, no exact seals/badges/endorsement/team or Chemical Valley company branding.
- Shared source stores BOTH real_name + fictional_name per business; consumers render lawful layer. Fictional variants reviewed, not gibberish. Permission exception only with recorded permission.
- Supersedes earlier "signage fictionalized" notes for diorama heroes/storefronts.

## Vector staging done 17:50 EST (child E) — staging-sarnia/vector/
- City buildings 35,870 (Res 22,639/Accessory 10,820/Ind 982/Comm 900; no height/year, OGL-City); City addresses 24,028 (no owner fields verified); MS Canada 29,580 in bbox, height 82.8% (CDLA); OSM east 32,486 elements (buildings 11,599 name 237; highways 7,561; trees 3,176; addr nodes 8,806 Point Edward layer).
- Bridges staged 158 (W90/E68). Structures 6,825, height tags 0 — all estimated: storage_tank 429 (169W/260E, mostly nodes radius estimated), chimney 29, silo 5, water_tower 3, substation 25, plant 2; generator 6,330 = Sarnia solar PV panels east — aggregate, don't instance. Cogeneration plant way mis-mapped Michigan-side, verify.
- HRDEM COGs 20.6+21.4GB not downloaded; STAC URLs in LOG for /vsicurl/ window reads.

## Demolished-building layer ordered 17:55 EST — the maintainer: "the old YMCA isnt where it is supposed to be before it got torn down. thats the type of stuff i want on this map"
Named priority, not someday. Era slider currently survival-only; past must be complete: built<=Y<demolished solid in era, absent present (optional ghost/foundation toggle). Old Port Huron YMCA first as proof (real location/footprint/height/built/demolished/facade; distinguish old vs new YMCA in data). Demolished table in shared source (name/footprint/height/built/demolished/kind/source/confidence documented|estimated) from Sanborn PD, historic aerial diff, SEMCOG historical, museum/local history, OSM demolished tags. Landmarks first both sides, then aerial-diff candidates labeled. BLUE WATER inherits (ruins/lore), no forced release.
Units: [ ] demolished layer + old YMCA proof (added; research lane I)

### Old YMCA site follow-up 17:55 EST — the maintainer: "well a new building is built there now"
Redeveloped-site pattern: present era = new building (keep, correct footprint), earlier eras = old YMCA, transition at researched demolition/construction years incl. documented empty-lot gap years. Both in shared source with dates, no overlap/double-render any era. Present-day ghost outline may overlay new building. Same pattern all redeveloped demolished sites.

### Old YMCA succession clarification 17:56 EST — the maintainer: site is an apartment building in modern day
YMCA torn down -> apartments built there. Verify apartment identity/year; confirm in current footprints (apartments kind); link old YMCA + apartments as same-site succession records in shared source.

## R0 facade audit done 18:00 EST (child H) — research-facade-audit.md
- No measured facade dataset in open data: Mapillary token-gated (coverage unmeasurable without the maintainer app registration; derived data ODbL+attribution path), KartaView arterial-only 2017-18, downtown both sides 0, Panoramax 9 pics. OSM facade/roof tags ~0 both sides; entrance nodes 14 total.
- Parking: OSM US 95 lots (~6-10% of visible mapped), CA 345 (~72-79% downtown Sarnia). Driveways ~2% residential measured.
- Front points 66.3% but 98.6% at footprint corners — door placement must select street-facing edge (facade T2, along-wall T3).
- Roof color measured-strong: NAIP 98.9% / SWOOP 96.5% usable, plane-aware sampling. Lidar DSM (HRDEM CA + MI QL2) roof shape class 85-95% practical.
- Achievable tiers: roof color T1 96-99, shape T1/T2 85-95, commercial lots 85-95, door facade ~95 T2, window rhythm 70-90 T2 exact ~100 T3, wall color ~100 T3 palette.
- Gates for the maintainer: Mapillary token+ODbL or reference-only; labeled T2/T3 vs own capture; slice order R1 roofs -> R3 lots -> R2 windows recommended.

## SWOOP staging done 18:00 EST (child D) — staging-sarnia/aerial/
- 130/130 chunks, extent asserted all, 8.84MiB, OGL-Ontario. Cross-registration vs NAIP: dx=dy=0px, <1px (<1.4m EW/<2.0m NS) — meets <2m assert.
- BLACK NODATA over Lake Huron (SWOOP land-clipped): 14 pure-black + 11 partial shoreline chunks. DECISION (coordinator): integrator composites — keep NAIP where it exists (cx=3 water), replace pure-black pixels elsewhere with NAIP-sampled water tone + noise (labeled in sources), never ship black lake. Fix build_corridor aerial cache/source logic so NAIP rerun cannot overwrite SWOOP chunks (cx>=3 source-aware skip; <8KB black chunks otherwise refetched blank).
- Tone seam leaf-off pale vs leaf-on will show despite grade — honest cut, seam on river.

## Mobile order 18:00 EST — the maintainer: "make sure mobile users can use the site too"
Gaps: touch only fwd+fly, no strafe/back/pinch, no simultaneous look+move; desktop panels cover phone viewport; pixelRatio 2 heavy; emoji touch icons violate professional-icons law.
Required with train: responsive collapsible HUD/bottom-sheet sliders/safe-area/360px floor; virtual joystick+drag look multi-touch, fly up/down, speed, >=44px targets; adaptive quality coarse pointers (pixelRatio~1.5, fog/LOD, compression check, lazy radius); phone viewport screenshots portrait+landscape + perf numbers; no desktop regression.
Units: [ ] mobile pass (added)
## Integration plan 18:00 EST (coordinator)
Corridor lane finished; staging complete. Sequential slices, checkpoint-gated:
S1 data: corridor widen to -82.30 merge (DEM/aerial SWOOP composite/OSM east/City+MS buildings/addresses/trees), winding normalization in writers, structures+bridges layers, metadata/sources/package bump, BLUE WATER extent constants+bridge deck pin+selftest.
S2 diorama: build.py package + index.html (roof order, bridges/movable/boats, BW Bridge hero, industrial render, landmarks/attribution/water/era, mobile pass).
S3 deploy PortHuron only + redirect both layers + screenshots (fly roofs, industrial, bridges, BW bridge day/dusk, mobile) + live verify all sites.
Later slices: demolished layer (research I), realism R1+ (R0 done), heroes/museums (Street View reference needs browser lane).

## Demolished research done 18:00 EST (child I) — research-demolished.md
- Old YMCA verified: 700 Fort St (x~2301,z~2036), built/opened 1957, demolished 2011, empty lot 2011-2017, successor Bluewater View Condominiums 201/203 Beers St (8-storey, SEMCOG year 2018, occupied 2019-20) — the maintainer right, apartments in ordinary language. New YMCA 1525 3rd St 2008, both stood 2008-2010. Current data: neither named; successor present unnamed condo 2018; new YMCA year=0 fix to 2008. Old Y facade form undocumented — recover footprint from NAIP 2009/10 + museum photos, do not invent.
- 29 documented demolished landmarks (16 MI/13 ON) with succession chains. Sources: Sanborn PH 1887-1911 rev1950 PD pre-1931; Sarnia Goad 1958 Lambton Archives not PD; SEMCOG public snapshot retains ~no demolished (ask master/2010); NAIP 2005-22/NAPP1998, SWOOP 2006-25 aerial diff.
- Provenance tiers documented/bracketed/estimated, never bracket->exact year.

## S1 data integration started 18:01 EST (Slice 1 lane)
- Serialization: corridor mtimes last 17:22 EST (metadata), osm 16:26 EST, trees 17:16 EST; no corridor/map edits in ~40 min. Proceeding as sole corridor editor.
- Snapshot: snapshots/pre-sarnia-2026-12-23/ (corridor/ + map scripts/md + BLUE WATER world_map/main/map_screen/selftest), 17M, 210 files.
- Plan: preserve west package (winding normalization + naming fields only), merge staged east via new map/build_sarnia.py; widen writers (build_corridor LON_E -82.30, DEM 1850x1100, source-aware aerial cache, depth east-bank cap, metadata merge-not-clobber, bridge/structure/facade tag retention in OSM stage; build_parcels scale fix; build_addresses winding), SWOOP composite, City+MS+OSM buildings, addresses/fronts, trees east, structures/bridges/heroes layers, naming real/fictional, BLUE WATER extent+deck pin+handheld+selftest. No diorama render/deploy (S2/S3), no BLUE WATER publish.

## Skill updated 18:04 EST (Gord) — build_1to1_replica_maps SKILL.md
the maintainer: "make sure you update the map generation skill too" — lessons section appended (winding/roof proof, tag retention, movable draws, structures, demolished+successions, placement tiers, facade reality, naming law, cross-border nodata, hero era, mobile, URL case, shared source). Integration lanes reread before slices; append new lessons one editor at a time, note here.

## Metadata maximalism law 18:04 EST — the maintainer: "never strip any tags, use as much metadata as possible"
Retain FULL source attributes in shared corridor source (complete OSM tag dicts, all SEMCOG/City/MS fields, source IDs, vintages, per-record provenance; sidecar full-fidelity files OK, consumers ship curated subsets). Hard exclusion: personal data (owner names/private IDs) never in shipped packages/rendered. Audit retained fields before deriving; derived labeled, never overwrite measured. Final report: field inventory gained vs previous package with counts; silent field loss on rerun = bug.
- S1 merge run 1 (18:06 EST): buildings 60,330 (east x>2900 38,378; City 35,553, MS-CA gap 2,674, OSM-only 676, existing OSM east-bank replaced 1,647), roads 8,104, rail 640, paths 4,736, water 139, parks 209, POIs 195, addresses 30,384 points / 23,301 matched+fronts, structures 530 (tanks 429, chimneys 29, solar 6,288 panels -> 34 farm areas, cogeneration mis-map excluded), bridges 159 ways + 6 heroes, trees 43,655 (OSM east 2,833, SWOOP detection 114, park-modelled 9,375), aerial 208 chunks composited, winding 60,760 polygons 0 non-negative. Metadata-maximalism law landed mid-slice: adding join keys/full tags/sidecars and rerunning merge from snapshot for clean provenance.

## Private-retention ruling 18:06 EST — the maintainer: "keep the data saved but dont ship it"
SEMCOG owner/ref_name: retain locally in ~/workspace/blue-water/map/private/ (0700/0600, outside shipped trees/deploy paths/public git, README stating never ship/render/commit/publish), NEVER ship. Pre-deploy scan gate: shipped artifacts grep owner fields + sample values = 0, permanent in scan/deploy checklist. Never print owner names in reports/chat/logs.
Units: [ ] private owner store + scan gate (child J)

## Future political sim seed 18:07 EST — the maintainer: "I might want to use that data later on, along with voting records to simulate a political sim later on"
Design implication only: NO sim build, NO voter-data acquisition in this train. Private store keeps stable join keys (building_id, parcel_id/apn, normalized address). Public political geography retained in shared metadata when convenient (precinct/district boundaries, census tract/block-group per building/address, TIGER/MI open, vintages; public aggregate precinct results OK as data layer). Shipping rule: aggregate/anonymized only. Future lane seed.

## Private owner store + scan gate DONE 18:08 EST (child J)
- Schema verified live: SEMCOG FeatureServer layer 60 has ref_name but NO owner field (21 fields; keys gid/building_id/parcel_id/apn/address/zipcode).
- Retained: ~/workspace/blue-water/map/private/semcog_owners.jsonl — 15,450 records (bbox -82.485..-82.405/42.935..43.045, demolished IS NULL, mirroring build_parcels.py; 8 pages x2000), fields gid/building_id/parcel_id/apn/address/address_norm/zipcode/ref_name. Join keys: building_id+parcel_id+apn+zipcode 15,450/15,450, address/address_norm 15,429/15,450. ref_name non-empty 1/15,450 (1 distinct). Political-sim join readiness noted in private README; aggregate/anonymized shipping only; no sim, no voter data.
- Perms: private/ 0700; semcog_owners.jsonl + README.md + scan_private_leak.py all 0600. map/.gitignore added (private/). blue-water not a git repo.
- Deploy-path exclusion evidence: argutus-games/deploy.sh rsyncs argutus-games/site/ only; blue-water/site/DEPLOY.md rsyncs blue-water/site/ only; diorama pipeline rsyncs port-huron-diorama/site/ only; grep map/private in DEPLOY.md/scan.sh/deploy.sh/diorama build.py = 0 each.
- Scan proof (private/scan_private_leak.py, counts only): port-huron-diorama/site 99 files, blue-water/game/assets/corridor 306 files, blue-water/site 59 files — field_key_hits ("owner"/"owner_name"/"ref_name" JSON keys) = 0 and sample_value_hits = 0 in all three (sample = the 1 distinct ref_name value that exists; up-to-20 sampling in script). Bare "ref_name" string occurs only in 2 provenance notes ("Owner/ref_name not shipped", corridor metadata.json + diorama manifest.json) — no values.
- Slice 3 integration (scan.sh untouched by J): add after PATTERNS loop, before hits check: `python3 ~/workspace/blue-water/map/private/scan_private_leak.py "${DIRS[@]}" || hits=$((hits+1))`
Units: [x] private owner store + scan gate (child J)

## Private political map future lane 18:08 EST — the maintainer: "I want to keep a private political map for database search uses privately"
Spec: ~/workspace/port-huron-diorama/PRIVATE-POLITICAL-MAP.md (Gord). FUTURE lane after current train — do not build now, do not slow S1-S3. Current obligations only: private store join keys (done, lane J), precinct/district/census geography retention, deploy scans. Local-only authenticated search (address/parcel/owner/precinct/district), never public route/repo/package. Hosting pending the maintainer (ThinkPad LAN/tailnet vs local app).
- S1 data merge DONE 18:09 EST (corridor_package 4): bbox -82.485..-82.30; DEM 1850x1100 CA-asserted; aerial 208 (NAIP cx<3, SWOOP cx>=3, 25 chunks black-composited, 0 black px remain, tone 32.8/79.3/96.4); buildings 60,330 (east 38,378; City 35,553 h-donor 24,629/estimate 10,924, MS-CA gap 2,674, OSM-only 676, replaced 1,647, named 374); roads 8,104 rail 640 paths 4,736 water 139 waterways 417 parks 209 POIs 195; addresses 30,384 pts, 23,301 matched+fronts, 813 unmatched; structures 530; bridges 159+6 heroes; trees 43,655; intersections 2,677; winding gate 60,760/60,760 negative. Metadata maximalism: map/full_fidelity/ sidecars + MANIFEST (OSM east 378 tag keys, bridges 82, structures 27; City bldg 9 fields/addr 13, MS height; personal created_user/owner excluded, verified 0 in shipped osm.json); shipped join keys src_id 38,227 buildings, osm_id + full tags named/structures/parks/POIs/bridges; west full fidelity owed next rebake (writers fixed). Naming real/fictional on 374 buildings + 194 POIs + structures/bridges/parks. BLUE WATER world_map LON_E/X1 widened, bridge deck pinned x_east=3609.3, handheld schematic Sarnia land, selftest assertions raised. Skill lessons appended (maximalism practice, leaf-off canopy trap, merge order, widening traps). Godot import 208/208 chunks. Selftest running.
- S1 COMPLETE 18:15 EST: BLUE WATER selftest PASS exit 0, 545 PASS / 0 FAIL (incl. new Sarnia extent/counts/winding/structures/bridges/depth assertions); winding gate script map/check_winding.py 60,760/60,760; aerial SWOOP black px 0/46.5M verified; metadata counts == osm.json actuals; corridor_package 4. No diorama render/deploy (S2/S3), no BLUE WATER publish.
- S1 honest cuts for S2+: east year-built unknown all 38,378 (era label/hide decision S2); east heights MS donor 24,629 City + estimates labelled; trees east residential under-count (OSM 2,833 + park-modelled 9,375 + SWOOP detection 114; HRDEM window owed); props (poles/lamps/fences/driveways) west-only until props rebake (build_parcels props bbox widened); parks east-only (west leisure stripped pre-law); west full-fidelity metadata owed next full rebake; fictional names machine-generated close variants, review owed; cogeneration plant excluded (mis-mapped), correct footprint owed; Chemical Valley south of 42.935 cut; osm.json now 31M (tags retained) — consumers subset for shipment; diorama street-name centroid averaging across river still S2 trap.
- S2 diorama render+mobile STARTED 18:15 EST (Slice 2 lane): owns build.py + site/index.html (+assets/heroes.json/shots-s2); corridor/blue-water read-only; no deploy. Plan: compact structures/bridges/parks/heroes packaging + winding/roof/wall gate, roof order fix + earclip roofs (fan fails 9,762 concave bldgs), unknown-year ghost era handling, generic+movable bridges w/ boats, BW Bridge parametric hero, industrial render, mobile joystick/bottom-sheet/adaptive quality, headless screenshots.
- S2 COMPLETE (local, no deploy): build.py packages structures/bridges+heroes/parks/POIs compact, winding belt assert 0 positive, street clusters by side (1,360 entries, no mid-river centroid), addresses 43,600 deduped incl Sarnia, named 632 real_name, manifest counts+CA attribution, manifest-first cache bust (?v=data_version on all data+aerial), stale aerial orphans deleted. Gate (build.py + node selftest.mjs over emitted buildings.json): 60,330 buildings, positive area 0, roof tris 211,791/211,791 up, wall tris 332,447/332,447 outward (before: roofs up 1,248/23,074, walls out 21,826/23,074). Roof = earclip triangulation (site/earclip.js; centroid fan flipped on 9,762 concave bldgs; 2 self-touching footprints flipped-fan fallback), DoubleSide belt only, slope-float base=min-vertex-ground-0.4. Era: unknown-year 46,481 (38,374 east) solid present, 0.16-opacity ghost + labelled note in past eras; BW none pre-1938/single 1938-96/twin 1997+, blue lights 1997+ only; movable era-gated (Pere Marquette 1931-2023 absent present); generic bridges/structures/parks ghost past. Bridges rendered: 144 generic decks (159 ways - 4 hero ways - 11 BW-named ways replaced by hero) by class motorway_link 33/footway 24/motorway 23/tertiary 15/secondary 14/service 9/rail 8/other 18, decks at end-elev/clearance, piers/abutments/ramped approaches; 5 bascules animated (Military+10th double rolling, 7th single fixed-trunnion overhead CW, GTW Scherzer raised default, PM Abt era-only), warning lights/barriers, 2 boats Black River triggering openings, staggered schedule compressed+stated. BW Bridge hero parametric (heroes.json local, BLUE WATER reuse note; corridor bridge_heroes consumed): azimuth 110.6, centre 2152,154, sep 38.1m, 1938 truss 28 panels top 64m + 1997 tied arch crown 71m hangers/tie fascia/hammerheads, approach ramps ~4.5% tails curve to plazas, 891 instanced members ~13k tris (budget 25k), blue+warm lights dusk. Structures 530 rendered by type/side in manifest (tanks 429, solar farms 34 panel fields, chimneys 29, substations 25, silos 5, water towers 3, generator 2, crane/gasometer/solar_plant 1 ea), heights estimated labelled. Mobile: collapsible HUD, chips h-scroll, bottom-sheet sliders toggle, safe-area, 360px floor, joystick+look multi-touch by pointerId, fly up/down/speed SVG buttons >=44px no emojis, coarse pixelRatio 1.5/fog/tree 55%/tile culling/aerial lazy 2.6km, loading progress; desktop WASD/pointer/search unchanged. View params ?x/z/y/yaw/pitch/fly/era/tod (+still/sim for shots), share-link button. Proof: shots-s2/ 15 PNGs + INDEX.md (fly roofs residential+industrial, downtown, Christina, movable open/closed, BW downtown/light/mid-river/Sarnia day + dusk, era1850 ghost, mobile 390x844 + 844x390). Perf headless swiftshader honest: desktop 1.1-1.75M tris/143-377 calls by view, mobile portrait 0.59M/240; upfront data ~12.2MB JSON+DEM, aerial lazy. Honest cuts: flat roofs (R1 pitched later), uniform kind colours, generic bridge deck elev derived, PM position estimated, boat speed/leaf time compressed, east trees/props S1 cuts stand, draw calls high on desktop wide views (tile culling helps, era-bucket x tile meshes), no deploy (S3) incl redirect + private-leak scan gate integration.
- S3 DEPLOY + REDIRECT + LIVE VERIFY COMPLETE 18:33 EST: build.py fresh gate PASS (60,330, positive 0, roofs 211,791/211,791 up, walls 332,447/332,447 out), node selftest.mjs PASS, scan.sh wired permanently with private leak scan (after PATTERNS loop) and run on site = 0 hits (220 files, field_key 0, sample_value 0). data_version 260a5541e815 (was 9aa3725a4e80). Rsync site/ -> ThinkPad PortHuron/ only (--delete scoped, 224 files, 140 transferred); buildings.json sha256 live==local eddd9ae354d9858ddc4ddfe937217f7fdb51b04e332bf943976ad7507880d60f. Title live "Port Huron / Sarnia — 1:1 Diorama" (S2 rename, supersedes old title). Manifest bbox -82.485,42.935,-82.3,43.045 buildings 60,330; aerial 8_2.jpg 200 JPEG 95,574B. Gzip: origin no compression, Cloudflare edge serves br/gzip for JSON (verified) — no server.py gzip added (risk to all sibling sites, edge covers public).
- Redirect DONE both layers, order per research: server.py backup server.py.bak-20261223-porthuron-case, _redirect_target case-variant 301, restart argutus-craft-site.service, origin verified; then config.yml backup config.yml.bak-20261223-porthuron-case, ingress PortHuron -> (?i:porthuron) scoped, ingress validate OK + rule tests, restart cloudflared-relay.service (brief 530 reconnect window, active after). Pre-patch mtimes unchanged from research (server 16:16, config 17:25 kart) — no stale patch. Rollback: restore either -porthuron-case backup + restart that service.
- Live redirect proof: /porthuron 301 /PortHuron; /porthuron/ 301 /PortHuron/; /PORTHURON 301 /PortHuron; /porthuron/data/manifest.json?x=1 301 /PortHuron/data/manifest.json?x=1 then JSON data_version 260a5541e815; /porthuronfoo 200 Social title (not diorama); /PortHuron/ 200 no loop; /play 301 /games legacy intact.
- Other sites live titles verified: argutus.party "Argutus — open social on Nostr", book "Argutus Book — classic social, on Nostr", /bluewater/ "BLUE WATER on Argutus", /games/ "Argutus Games — free, open-source games", /island/ "Argutus Island Life on Argutus", /kart/ "Argutus Kart on Argutus".
- Mobile live screenshot: headless chrome cannot traverse proxy (ERR_TUNNEL_CONNECTION_FAILED) — S2 local mobile shots stand; the maintainer iPhone QA owed.
- Honest cuts remaining: demolished layer + old YMCA ghost (later slice, research done), realism R1+ (flat roofs, uniform colours), heroes/museums, east year-built unknown ghost era, east trees/props undercount, generic bridge deck elev derived, PM position estimated. the maintainer QA owed: Sarnia, roofs fly view, movable bridges, BW Bridge, mobile iPhone.
Units: [x] deploy + live verify [x] case-redirect [x] mobile pass (local proof; live phone QA owed)

## Downloadable package LIVE 18:38 EST (the maintainer: "allow people to download it if they want to")
- v1.0.0 zip 19,559,693 B sha256 8009ffc81b4cf9581be8ec79f736d0eb7c0bd9b46ecba7e51e0e39521ef4544a, 223 files (full site minus download/+version.json, + README run/self-host instructions, LICENSE.txt all source notices, VERSION data_version 260a5541e815). Live https://argutus.party/PortHuron/download/port-huron-time-machine-1.0.0.zip application/zip, downloaded + sha256 byte-identical.
- Scans: package patterns 0, private owner leak field_key 0/sample 0, blue-water scan.sh on site 0.
- Buttons: diorama HUD search row Download (SVG, mobile-visible); games store webOnly buy-box Play primary + Download zip 19 MB, read live from https://argutus.party/PortHuron/version.json manifest (builds.zip; CONTRACT.md section 2 amended, registry never hardcodes version/download per argutus-games AGENTS rule 1).
- Proof: unzipped to /tmp, python http.server, headless chrome era=1911 render (shots-download/proof-unzipped-era1911.png). file:// does not work (data fetches) — README says so with one-command server.
- Future: bump download-version.txt + python3 package_download.py + redeploy site/ after every slice; download version tracks site version.

## Blue Water Bridge placement fix 18:51 EST (the maintainer QA: "too close to some peoples houses" + "not connected to the highway")
- Audit vs OSM carriageways: main span was 0-4m true; straight 110.6deg axis + quadratic tails put west approach up to 169m NORTH of real carriageway (deck centreline 1.8m from 1219 Elmwood St house centre; real nearest building 56m), east approach up to 40m off + 178m south overshoot past CA abutment, decks ended floating short of plazas/highways.
- Fix: each span rides its real OSM centreline (Blue Water Bridge ways + CBP/CBSA plaza lanes + I-94/Hwy 402 continuations), Catmull-Rom spline on arc length, control points BW_N/BW_S in site/index.html, heroes.json placement note for BLUE WATER reuse. Decks extend to I-94 merge (x~760-850) and Hwy 402 (x~3400), descending 4.5% to grade; piers extended, skipped near grade. Era preserved (none pre-1938, single 1938-96, twin 1997+).
- Residual vs OSM bridge carriageway: max 1.0m, mean 0.1m. Shots: shots-bwfix/ (overhead west/east vs aerial, Elmwood houses, route I-94/plaza-span/402). Scan 0, download v1.0.1 packaged.
- DEPLOY PENDING (egress/tunnel down 18:57-19:03 EST: argutus.party 530 site-wide, ThinkPad ssh proxy closed): when egress returns, rsync site/ -> thinkpad:~/argutus-craft-site/PortHuron/ (ssh -F ~/workspace/gord-tools/tp_ssh_config), then verify live title + BW_N in index + version.json 1.0.1 + /porthuron 301. Local site + zip 1.0.1 already packaged/scanned.

## Street-level ground truth 18:39 EST (the maintainer: "walk along the street and have it look and feel like a street not an arial image" + era surfaces + "each street was dirt at different times")
- Research research-street-surfaces.md: PH dirt -> wood-block downtown by 1895 -> brick program 1901-c.1910 (Water St first, Hocking Valley vitrified, cement grout) -> asphalt/concrete cover; Pine Grove paved 1883; streetcars 1866/67-1930 tracks in surface; Sarnia NO brick era (hard c.1899-1901, concrete sidewalks replacing plank), Front St horsecar 1875/electric 1901-31. Marking gates: none pre-c.1910, white centreline 1915+, yellow standard 1962, edge lines 1960s+, crosswalks two-line 1920s -> continental 1970s.
- Data staging-streets/REPORT.md: fresh full-tag OSM both sides (sidecars map/full_fidelity/osm_streets_west/east.json); width 0% mapped (class+lanes model), footway=sidewalk 567km mapped, parking polygons W103/E331, aerial lot detection FAILED validation (recall 10-40%, precision 4-23% at 1.43x1.95m/px) -> aisle-seeded derived pads instead.
- Shared layer corridor/streets.json via map/build_streets.py: 8,089 segments / 1,388km, per-segment born + surface timeline + conf (bracketed 22.6km named arterials, estimated 1,365km class/development model w/ per-street jitter + adjacent year-built prior west, core-distance prior east), streetcar years, sidewalk mask; 4,736 footways; lots 420 measured (50,831 stalls est.) + 108 derived aisle pads (18,337 stalls); crossings 4,316 measured nodes + 2,202 derived crosswalks; driveways 296. Transition years p10 1900 / median 1950 / p90 1960.
- Renderer: tile-merged ribbons (crown, miter, terrain-following), shader picks surface by era uniform per segment (dirt ruts / gravel / woodblock / brick running-bond cement grout / concrete joints / asphalt + era-gated markings + streetcar rails), intersection discs, sidewalks (mapped footways + derived, boardwalk downtown pre-1901/05 -> concrete), curbs with hard paving, grass verges, crosswalks+stop bars era-gated, lots earclip + stall striping clipped point-in-poly, driveways. Aerial = far layer, modeled = near (tile cull 3.4km/2.1km coarse).
- Proof shots-streets/: huron-1880 dirt+boardwalk, huron-1911 brick+rails, huron-2026 asphalt+double-yellow, christina-2026 zebra crosswalk, residential-2026 sidewalk/verge/curb, mobile, dusk. Perf downtown 2.14M tris/329 calls (was ~1.1-1.75M).
- build.py packages streets.json + counts/meta, data_version b648747f3f87, scan clean 0 incl private gate. BLUE WATER inherits streets.json next build (sporadic state consumer-side).
- Honest cuts: width/lanes modelled west; derived lots are hull pads not surveyed polygons; turn arrows/parked cars/rail-crossing panels not yet; lot light poles via furniture layer; east born years estimated (no year data); brick cover-over years estimated.
- DEPLOY PENDING same egress outage: repackage download 1.0.2, rsync site/ -> PortHuron/ when tunnel returns, verify live manifest data_version + streets.json + /porthuron 301 + other sites.

## Historical data acquisition 18:43 EST (the maintainer: "get what you can, i dont think i have a library of michigan card")
- Open stack staged in historical/ with MANIFEST.md (licenses/URLs/gates): LOC Sanborn all 6 editions 1887-1950 rev, 273 sheets public domain (JPEG pct:25 + item JSON indexes; hi-res per-sheet via IIIF); SCCL directories 1871/1901/1920/1940-41/1960-61 + plat atlases 1876/1897 (20 PDFs, 124-PDF inventory saved); Ruger 1867 bird's-eye via LOC PD; USGS topo quads Port Huron 1912/1929/1939/1949/1952/1968/1991 GeoPDF PD; IA Sarnia Vernon 1916-17 + Union directory + county histories 1883/1912/1921 + Picturesque Sarnia (PDF+OCR); Wikimedia curated heroes reference w/ licenses.
- Gated: ProQuest newspapers/Sanborn = free Library of Michigan eCard online application (the maintainer applies, 2-5 business days, michigan.gov/libraryofmichigan/public/get-a-library-card) — highest-value unlock for paving/demolition dates; Lambton Archives + SCCL Michigan Room reading rooms; MSU aerials $30/frame; EarthExplorer/NHGIS free accounts. Chronicling America has no digitized Port Huron titles; Digital Michigan Newspapers portal unreachable from VM 2026-12-23.
- No paving/demolition dates in IA OCR grep; Sanborn surface notes + Ruger (Military St only Black River bridge 1867) earliest on-disk evidence. Directory residents/landowners = private layer only.

## Street furniture 18:58 EST (the maintainer: "add street signage and lights including street lights and stop lights" + "for the time machine they should be functioning, for bluewater it should be sporadic working")
- Audit first: pipeline Overpass query never pulled signal/lamp/stop nodes. Measured (W/E): traffic_signals nodes 61/87, stop 4/27, give_way 0/3, street_lamp 97/27, crossings 2791/1259, lit=yes ways 54/33, maxspeed ways 70/495, oneway 392/706. Full tags retained map/full_fidelity/osm_street_furniture.json (5,947 elements).
- Shared layer corridor/street_furniture.json via map/build_street_furniture.py (cache-first, --refresh): signals 122 groups/148 measured heads/19 ped, streetlights 9,000 (measured 130, derived 6,811 lit+arterial 40m, estimated 2,059 residential 60m density-prioritised, cap hit), stop 1,386 (31 measured + 1,355 derived minor-meets-arterial), yield 3, blades 2,674 (real names, green W/blue E), speed 336 (value measured), oneway 82, crossings 4,050 measured. Tiers counted, never blended; era gates estimated: lamps/blades 1900, stop 1925, signals/speed/oneway 1930, ped/yield 1950 — nothing in 1850.
- State model (the maintainer): Time Machine functioning=1.0 — every signal cycles (24s, cross-axis offset, per-group hash), every lamp glows at dusk (emissive fixture + additive glow + light pool, instanced, no per-lamp dynamic lights), signage intact. BLUE WATER sporadic consumer model documented in research-street-furniture.md + JSON meta: FNV-1a seeded hash per record + 1km district shift (lamps working 35-70%/flicker/dead; signals working 30-70%/flash_red/dark), deterministic across sessions; BLUE WATER lane notified separately, no release forced.
- Renderer: instanced poles/arms/heads/lenses (~20 draw calls added), canvas-atlas merged sign planes (1,169 unique blade keys, 384x48 cells — 512px cells overflowed 8192 texture limit), era-group gating in setEra, dusk hook in updateBridgeLights. build.py packages street_furniture.json + counts/tiers in manifest (merged cleanly with streets lane manifest b648747f3f87).
- Proof: shots-furniture/ downtown day/dusk, Sarnia, mobile; scan.sh on site clean 0 incl private gate (229 files).
- Honest cuts: 107/122 signal groups single measured node (other heads not invented); lamp measured coverage 130/9,000, residential capped 2,059/8,421 candidates; stop derivation minor-meets-arterial only; speed/oneway positions way midpoints; era years population estimates.
- DEPLOY PENDING same egress outage (argutus.party 530 site-wide at 19:05 EST): rsync site/ -> thinkpad:~/argutus-craft-site/PortHuron/ when tunnel returns (with BW-fix + streets + traffic lanes), repackage download (1.0.2+), verify live title/manifest counts/street_furniture.json//porthuron 301/other sites.

## Living traffic + rail + boats + pedestrians 19:17 EST (the maintainer: "add traffic, make sure the cars are era appropriate" + "railroad as well" + "the cars should have some collision" + "they should also let pedestrians walk" + "add pedestrians with era appropriate clothing" + "people getting in and out of cars" + "letting you the player steal one potentially" + "same with boats" + "people go to the docks to moor them, to the marina" + "adopt the dockings/moorings from the arial map... check on open maps")
- Research: research-traffic-fleet.md (16-class fleet weights 1850-2026 interpolated, density index 0.04->1.00, palettes, streetcar PH horse1866/electric1886-1930 vs Sarnia horse1875/electric1901-1931, bus gaps PH 1968-76) + research-rail.md (tunnel 1891, electrified 1908-58, Tellier 1994, ~18 freights/day, steam->diesel GTW Apr1957, Amtrak Blue Water, 128 duplicate rail ways in source).
- Data build_traffic.py -> site/data/traffic.json (1.16MB): road graph 10,599 nodes/8,082 edges from corridor streets.json (oneway/lanes/width/born/streetcar years; speeds class-estimated, maxspeed absent), rail routes pathfound over OSM rail (Flint-Tunnel-Strathroy 14.8km, Mount Clemens, CSX PH, CSX Sarnia, Point Edward Spur; CSX split at demolished PM bridge gap, no invented track), 40 grade crossings computed, 528 lots, 2 OSM marinas (leisure=marina measured polygons; slips derived rows inside, labeled; aerial dock classification not done — honest cut).
- Renderer site/traffic.js (shared design for BLUE WATER reuse): instanced era silhouettes (wagon/carriage+horse, streetcar, brass, Model T black, 30s/50s/60s/70s/80s/90s/modern/SUV/pickup/truck/bus, no badges), right-hand lanes, signal-phase obedience (replicates furniture 24s cycle), stop signs, drawbridge queues, grade-crossing gates/lights + train priority, GTW Scherzer lowers for trains (window.__railBridgeClose), following/queueing/merge gate/intersection yield, player-in-road braking, ped yield at crossings, parked curb+lot (tier-labeled, collision-checked), head/taillights dusk, density by era+time-of-day, UI toggle+density slider (SVG icon).
- Pedestrians: instanced figures realistic proportions, era clothing table (hats/long coats/skirts -> modern), sidewalk-edge paths, intersection crossing, cars yield, gentle player collision.
- Lifecycle: hero-car events (walk to car, animated door, get in, door close, yield + pull out into traffic; reverse implied), marina events (walk dock, unmoor, depart, return, moor, walk back), cap 3-4 concurrent.
- Player steal/drive: E near parked/stopped car or moored boat; era handling caps (wagon 3.4m/s..modern 31), collision vs cars/peds/buildings-water/shore/docks/boats (brake/deflect, no running people over), owner-area peds step back, HUD speed+exit, mobile drive buttons. No police chase (diorama scope; future hook noted).
- Rail: steam pre-1950/diesel transition/modern intermodal-autorack-tank-box, passenger consists, track ballast+rails rendered, era_from per route. Boats: freighter/steamer, ferry pre-1938, sail/pleasure/fishing/coastguard, wake+nav lights, Black River small craft draw request, moored fleet era-shrunk (240 cap).
- Audit audit_traffic.mjs (THREE stub, 60 sim-s per era): 1890 33 veh (wagon/carriage/streetcar) 110 peds; 1925 88 veh Model T 46 + streetcar 7; 1955 152 veh sedan50 91; 2026 210 veh SUV108/modern57/pickup33, 79 peds, 190 parked, trains+boats; overlap delta 0 in 1955+2026 runs (checks 110k/218k pair-ticks, maxPen from earlier eras 3.6), signal stops 52/68, ped yields 193/185, crossing stops 89, player-in-lane stops 2. Perf in-frame swiftshader: downtown 2026 4.24M tris/1110 calls (streets lane geometry dominates; traffic ~80 calls), mobile 95 veh/38 peds/216 calls.
- Proof shots-traffic/: downtown 1890/1925/1955/2026 same corner, bridge-freighter(+dusk), marina, train-crossing, mobile. Freighter/train small in frame — counts in HUD perf line.
- build.py runs build_traffic.py + traffic_meta in manifest; download repackaged 1.0.3 (20.9MB, sha256 3e77775d..., scan 0 incl private gate, 230 files).
- Honest cuts: fleet/density/schedule estimated (no local census); bus/streetcar not strictly headway route-locked (streetcar line-restricted, bus arterial-weighted); marina slips derived not aerial-adopted; channel estimated; lifecycle reverse (arrive+exit) partial; no horn audio; draw calls high downtown from streets layer.
- DEPLOY PENDING same egress outage (argutus.party 530 at 19:17 EST): rsync site/ -> thinkpad:~/argutus-craft-site/PortHuron/ when tunnel returns (with BW-fix+streets+furniture), verify live title/manifest/traffic.json/traffic.js/version 1.0.3//porthuron 301/other sites.

## Drawbridge visuals + cars-under-water fix 20:22-20:24 EST (the maintainer QA photos)
- Root causes: bascule leaf = one asphalt-dark box (raised underside = giant black slab, fake side trusses); river = transparent plane over 25m DEM triangles (zigzag banks, blurry aerial); traffic rendered at terrain height, no deck elevation (cars at water level under Blue Water spans).
- Fix: leaves rebuilt as deck-girder structures (asphalt+sidewalks top, painted haunched edge girders/stringers/floor beams/X-bracing under, railings highway / through-girder+truss rail, CW by type in pit/behind/overhead, trunnion shaft, fender piles, operator house windows, paired warning lights, striped barriers), merged to 1 mesh/leaf (draw calls back ~622-765 in shots). Water: 139 OSM water polygons packaged (water.json) as ShapeGeometry surface + bank/dock walls over DEM. Traffic: build_traffic bakes per-edge deck elevation (BW crown 48.5m 4.5% ramps mirroring hero, hero draws 6.5/6.1/8.0/6.0m, generic decks end-elev+camber, approach ramp propagation 85m), bridges_elev segments for free-drive/peds/trains surfaceY; parked excluded from bridge edges. Audit: 118 bridge edges/378 samples/269 deck segments, 0 low-deck violations; BW centre sample 48.5m.
- data_version a8851b815309 (hash now includes traffic+water), download v1.0.4 scan 0. Shots shots-drawfix/.

- 2026-12-23 21:26 EST the maintainer: hide bottom-left box. Done+live: chevron hide button in #bar, info-icon reopen bottom-left, H key, localStorage phtm-bar-hidden persists, mobile unchanged (bar+reopen suppressed, attribution in sliders About). Inline-script wiring (works pre-module-load). Download v1.0.5 (sha b441c5dc, scan 0), deployed+verified live, shots-barhide/.

## Landmark trees (2026-12-23 21:42 EST, the maintainer father-in-law oral history)
Court St oak 7th/Court: oral history only, written corroboration NOT found in county histories OCR/web; geometry straight, no curve. Hero oak planted NE corner, era-scaled, label "(oral history)". Pine Grove Park northern red oak documented (girth 20'6", age est ~317, MonumentalTrees/Friends of SCR), position estimated in park. research-landmark-trees.md. Download v1.0.6 live. Screenshots blocked: headless Chrome WebGL domain policy in this env. Next corroboration: ProQuest newspapers (eCard requested), SCCL index, Sanborn 7th/Court.

## Deep-history landscape (2026-12-23 21:46 EST, father-in-law oral history)
Indian Creek documented anchors (Jarvais mill pre-1800, crosses Lapeer 1/3mi W of Military flowing 1880, mouth nr 10th St bridge), course estimated, era-faded 1900-1950 (fill date unknown, labeled). Burial grounds federal-building area: published accounts (Water St mound, destroyed 1870s Customs House; Young Gull tradition disputed Thames vs Black River per David D. Plain) — general acknowledgment label/chip only, NO geometry, tribal consultation proper path. Ancient Nipissing beach ridge sand tint + marsh polygons + pre-settlement forest scatter (pine sand/oak hardwood) era-faded; neighborhood trees planting-wave gated (sparse pre-1860, ramp to 1920, DED dip, full present). research-deep-history-landscape.md. Download v1.0.7 live, scan 0. Father-in-law maps pending would refine creek/marsh. Slider floor still 1850; 1814/1700s extension needs documented in research file.

## Ground lift above aerial (2026-12-23 21:53 EST, the maintainer: satellite bleed-through)
Layer stack: aerial renderOrder 0 polygonOffset +2 < water 1 < landscape 2 < modeled ground 3 polygonOffset -2. Lifts m over DEM: road .12+crown .04 (service .10), disc .11 per-vertex sampled, driveway/lot .10 (lot tris subdivided <=14m), paint .13-.15, verge .15, curb .17, footway .21, sidewalk .22; ribbon densify 18->9m. Road<curb<sidewalk preserved, flush eye height. Proof shots-lift/ (downtown eye/fly, lot, residential, 1911 brick) no bleed. Download v1.0.8 scan 0, deployed+live verified.

## 1515 Griswold hero house (2026-12-23 22:31 EST)
Father-in-law front/back photos (reference only, NOT shipped in site/download — zip checked). the maintainer ruling: NO golden retriever, house/yard only. Footprint 10.0x12.4m h7 built 1913, centre (695.4,3653.3) front +z. Implemented original geometry: stone foundation, white siding, dark upper front, full-width porch round columns/balustrade/louvers/teal ceiling, stone steps white caps, hedges, oak street trees; back bay window, wood deck+bunting+lattice+stairs, arborvitae row+wood fence, young tree, path, hose coil. Modern subgroup (flag/string lights/planters/bunting) 2000+, house 1913+. Landmark chip "1515 Griswold St". Facade notes heroes.json griswold_1515. Download v1.0.9 scan 0, deployed+live-verified. Screenshots blocked: headless Chrome WebGL domain policy (same as oaks lane) — the maintainer view owed front/back.

## House archetypes (2026-12-23 22:34 EST, the maintainer: "arent a lot of houses 4 square houses")
Yes: Foursquare signature (1895-1935, ratio<=1.4, 60-200m2, h>=5 LiDAR-median) = 558/5,115 west era houses (10.9%); east 501 shape-only. 1515 Griswold itself foursquare-form. research-house-archetypes.md. Renderer: residential archetypes by year+footprint+height (gable-front/queen-anne/foursquare hip+dormer+full porch/bungalow/colonial/cape/ranch/split/modern), roof forms replace flat cap, porch columns, window rhythm, door, chimney, era siding palette; front = nearest street segment; merged into era/tile buckets (no new draw calls); Griswold parcel excluded (hero override). East unknown-year stricter shape criteria, estimated tier. Counts west: bungalow 3715, ranch 3518, modern 1806, colonial 1701, cape 973, foursquare 618, split 264, gable-front 242, queen-anne 121. Download v1.0.10 scan 0 deployed live-verified. Screenshots blocked headless WebGL policy — the maintainer street view owed.

## City parks accurate present+past (2026-12-23 23:33 EST, the maintainer via BLUE WATER chat + Street View/reference add-ons)
- Audit audit-parks-osm.md: west parks were STRIPPED by pipeline (build_sarnia replaced osm parks with east-strip only); Pine Grove/Lakeside in OSM all along, 35 named west parks + 351.6ha absent. Fresh full-tag Overpass 1,137 elements staging-parks/, sidecar map/full_fidelity/osm_parks.json.
- Shared layer map/build_parks.py -> corridor/parks.json (BLUE WATER inherits): 153 park surfaces (95 named; park W36/E70, beach W8/E2, cemetery W4/E3, golf W4/E4, nature_reserve 1/1, recreation_ground W7/E8, garden 5), 498 facilities (pitch W92/E70, playground W23/E21, bench 214, pool public W2/E18 private excluded, track 9, shelter/pavilion W8, picnic E10, bandstand Canatara, fountain, marina/slipway). Host-park assignment point-in-polygon; facility era clamped to park era.
- Era history research-parks-history.md: documented Pine Grove 1870 (Congress grant, 1902 claim rejected), Palmer 1912 deed, Veterans/Market Square 1853->Victoria 1891->Veterans 1998, Norm Perry Athletic 1924, Germain 1954, Centennial 1967 (Sifto fill, closed 2013-17), River Walk 2014, Fort Gratiot Light 1829; bracketed Lakeside c.1910, Lighthouse beach by 1930, Canatara 1931-33, Wawanosh 1980s; undated small parks postwar estimated, never invented. Facility era patterns: playground 1930, pool post-1945 (no local pre-WWII pool documented), tennis 1930, soccer 1970, pickleball 2020, skate 2002. Conf: documented 10 / bracketed 7 / estimated 634.
- Reference notes research-parks-reference-notes.md (open imagery/city pages, reference-only law; no lifeguard stands PH beaches documented, Canatara lifeguarded; Street View look by browser lane/the maintainer photos would refine per-park playground equipment — currently era-typed steel pre-1970, bright modular after).
- Renderer: era-bucketed surfaces (grass/sand/cemetery/golf translucent over aerial, pitch sport colors+white lines, baseball dirt infield+backstop, tennis net, basketball hoops, soccer goals, playground mulch+swings/slide/climber, pool blue, track, pavilion posts+roof, bandstand, benches/picnic/fountain), real-name park signs canvas atlas at boundary. setEra gates park buckets.
- Proof shots-parks/: Pine Grove 2026 vs 1860 (absent pre-1870), Lakeside beach, Germain, Canatara. data_version 080c46816450, named places 632->676, download v1.0.11 scan 0, deployed+live-verified (manifest parks 153/facilities 498, parks.json 200, /porthuron 301, siblings 200). Stale in-page download href fixed 1.0.9->1.0.11.
- Honest cuts: Fort Gratiot Parks coarse polygon suspect; Norm Perry duplicate OSM polygons; playground equipment generic era-typed not per-park measured; pool founding years unknown (postwar gate); lost parks (Bayview 1891-1920s, Watkins Field) researched, geometry waits demolished layer; park paths from streets footways only.

## Museum-grade phase 1 LIVE 2026-12-23 23:52 EST (v1.0.12)
the maintainer: museum use + era-correct homes + enterable interiors/basements + educated guess (aggregate census only, never individual/voting inference).
- Museum UX: site/museum.js, data/tours.json (2 tours/16 stops), data/labels.json (14), MUSEUM.md. Kiosk ?kiosk=1 attract/idle-reset, &lock=1, tours, labels w/ confidence+sources, large-text/reduced-motion/keyboard.
- Heroes batch1: site/heroes-models.js 8 builders (Fort Gratiot, McMorran, Courthouse, Sperry's, Harrington, Carnegie, Edison Depot, Huron Lightship), data/heroes-placement.json, research-heroes-batch1.md; bpy mirror argutus-assets/blue-water/src/heroes_batch1.py NOT YET RUN (no Blender on VM).
- Era homes: site/homes-era.js seeded life-history palettes, CPU recolor on era slider (5yr snap), research-era-homes.md. Appearance estimated; derived west year-known.
- Interiors: site/interiors.js enter nearest home (I key/button), basement included, style persistence keeper/gradual/updater, aggregate-profile weights, basis label; research-era-interiors.md; selftest ALL PASS.
- Deploy rsync OK, live verified modules/data/version 1.0.12 zip 200, scan 0. Screenshots BLOCKED headless Chrome exit 13 (WebGL policy) — the maintainer QA owed: kiosk attract, hero overlays vs generic footprints, era street 1900/1930/1960/2026, enter home + basement stairs.
- Next queue: heroes batch2 (Imperial, Sarnia City Hall, Lawrence, Stones N Bones, federal, Birchwood, SC4, bridge refinement), era vehicles/peds/boats/trains model upgrade, facade depth, porch/window era geometry, census aggregate profiles wired per tract, Blender .blend generation on Steam Machine.

## Building interiors + reference dossiers — v1.0.13 LIVE 2026-12-24 ~00:10 EST
the maintainer orders 00:03 "interiors as close as possible using as many pictures as you can, accurate per year" + "google maps images for reference but try to use open stuff" + 00:06 "most famous buildings/icons/landmarks have images for reference data."
- `site/building-interiors.js`: 19 enterable landmark interiors (I key/tap at door, precedence over homes, era rebuild in place on slider change, clamp/floors/stairs, basis label with confidence). Builders: Sperry's, McMorran, Carnegie, Harrington, Courthouse, Edison Depot, Huron Lightship, Fort Gratiot Light, Federal 526 Water, Imperial, Sarnia City Hall (from 1965), Lawrence House, Stones 'N Bones (from 1994), Birchwood, SC4, Grace Episcopal, school, Brass Rail Bar (410 Huron), downtown store. Era switches per research (store->Moviehouse/Arcadehouse, wooden->padded arena seats + Fieldhouse 2016, library->carpet-wall museum 1972->2017 restoration, hotel->senior->closed, wings 1982, depot->museum, coal/hammocks->diesel/bunks 1948, postal lobby->SSA->restored 2008, Capitol->dark->Imperial, Lawrence house->frozen 1940-77->arts, Birchwood anchors/neon/carousel, City Hall stations 2012/mural 2025, saloon->ice-cream parlor->Brass Rail). Self-test 19x8 eras PASS, tri 784-11,720.
- Research: `research-building-interiors.md` (269 lines, per-building plan/era/confidence/photo inventory URLs+rights, conflicts flagged, Google gap-fill candidates listed, none used). `reference-index.md`: 26 icons checked — A strong open 9, B usable thin 10, C open gap 7 (water towers both sides top gap, Sperry marquee, St Joseph, Central United, Dow, SC4 Fieldhouse exterior). No imagery shipped/traced.
- Labels 14->19, Through Time tour 10->13 stops (Sperry's inside, Federal inside, Imperial inside).
- Package v1.0.13 zip 21,118,046 B sha256 0e6df453..., scan 0. Deployed rsync ThinkPad, live verified: title, building-interiors.js 200 71,828 B, version.json 1.0.13, labels/tours 200, zip 200, /porthuron 301, root/games 200.
- Honest cuts: screenshots blocked headless WebGL (the maintainer QA owed: doors/era interiors); door offsets estimated; department maps/room layouts estimated where flagged; Google reference fill queued not viewed; Blender .blend mirror not run.

## Storefronts — v1.0.14 LIVE (2026-12-24 09:00 the maintainer "Build storefronts now" + 09:01 "street view for reference")
- `site/storefronts.js`: 1,552 commercial storefronts (downtown-ph 184, priority-ph 40, corridor-ph 595; downtown-sarnia 168, priority-sarnia 73, corridor-sarnia 492; detail 2/1/0=465/1076/11; named signs 284 modern-only, generic trades past eras). Recessed entries w/ angled cheeks, display glass+mullions, bulkheads, transoms (prism plate-era), sign bands plain-text + blade signs (neon-red 1932-74), awnings canvas->metal w/ valance+rods, cornices/dentils, upper brick wash + window rhythm/lintels/sills. Seeded life history wood->plate 1900-26->vitrolite 1931-42->aluminum 1950-66->mansard 1968-84->modern/restoration 1990-2016 (NPS Brief 11 timeline; Military Road NRHP + Sarnia Thom/tornado notes in research-storefronts.md).
- Era counts: 1880 1,052 wood; 1911 1,089 plate912/wood177; 1938 1,154; 1955 1,234 aluminum plurality; 1975 1,371; 2026 1,552 modern1040/mansard267/aluminum193/plate16/vitrolite35/wood1. Unknown-year (Sarnia) ghost past eras period-styled. Heroes excluded. Downtown-store + Brass Rail interior entries re-anchored to generated doors. Merged 1km tiles main/glass/sign, ~163-200k tris, era rebuild 5yr snap debounced.
- Reference honest cut: generic subagent cannot operate live browser — Street View NOT viewed this pass; open sources used (NPS, NRHP/SAH, City of Sarnia). Street View per-building refinement queued for browser lane/the maintainer photos. Screenshots blocked headless WebGL (shots-storefronts/INDEX.md); selftest storefronts-selftest.mjs ALL PASS.
- Package v1.0.14 zip 21,128,251 B sha256 1853a406..., scan 0 (237 files). Deployed rsync ThinkPad, live verified title/storefronts.js 200 25,576B/version 1.0.14/zip 200//porthuron 301/root+bluewater+games 200.

## Era vehicles model upgrade — v1.0.15 LIVE (2026-12-24 09:02 the maintainer "keep going assets, cars eras reference photos real cars good spread")
- `site/vehicles-models.js`: 64 variants/16 fleet classes era-gated w/ fleet lag — horse wagons (farm/dray/delivery/lumber), buggy/surrey/cab/stagecoach, horse+electric streetcars, brass runabout/touring/closed, Model T touring/roadster/closed, 30s sedan/coupe/fastback/woody, 50s sedan/hardtop/wagon/convertible (fins/whitewalls/two-tone), 60s sedan/muscle/compact/wagon, 70s land yacht/opera coupe/woodgrain wagon/compact, 80s boxy/hatch/minivan/wagon, 90s aero/minivan/coupe/wagon, modern sedan/hatch/EV/compact, SUV boxy/crossover/large/EV, pickups early/50s stepside/70s/90s ext/modern crew, trucks stake/box/dump/tanker/van/semi, buses early/rounded/boxy/low-floor/school. Roles generic no badges: taxi checker+roof sign, police white doors+light bar, fire ladder/hose/bell, ambulance stripe/cross. Extruded profiles, spoked/whitewall/alloy wheels, arches, glass+paint/two-tone/vinyl roofs, chrome, door lines, mirrors, era lamps round->rect->LED, dusk glow era-scaled.
- Reference research-era-vehicles.md: open first (Wikimedia Model T/tailfins/wagons, LOC wagons), Google not needed; notes only, no imagery/badges shipped.
- Traffic/parked/lifecycle/steal-drive share variant+role+colour (exit preserves car); instanced per variant+role lazy, avg 2,026 tris max 3,936, mobile caps unchanged. Audit 1890/1925/1955/2026 fleets w/ byVariant; overlap interpenetration pre-existing (1955 delta 22, 2026 delta 106 checks) not claimed fixed.
- Blender mirror argutus-assets/blue-water/src/vehicles_era.py NOT YET RUN (no Blender VM; registry entries wait real exports per assets AGENTS). Proof shots-vehicles/era-lineup.png software-rendered (headless WebGL blocked); the maintainer street QA owed.
- Package v1.0.15 zip 21,209,075 B sha256 4ae25e6d..., scan 0, deployed rsync, live verified title/vehicles-models 200 37,016B/version 1.0.15/zip 200//porthuron 301/root+bluewater+games 200. Stale href fixed.

## Bridge deck regression audit — v1.0.16 LIVE (2026-12-24 09:05 the maintainer "make sure the bridges are where the cars drive, not underneath them on a road under the bridge")
- Root causes found: (1) Blue Water approach traffic sat at ground under rendered approach viaduct west of plaza (elev cliff 22.1->5.6 at node 1410,78); (2) ground road ribbons+sidewalks/curbs rendered under all 129 bridge decks; (3) OSM grade-separated ways snapped to deck nodes allowed routing cliff (service road 21.7m under BW deck); (4) ramp-merge elev pops up to 3.9m.
- Fixes: build_traffic.py mirrors rendered BW deckStrip deckY(s,crown) on motorway/link edges within 22m of BW_N/BW_S chains (bridge edges 118->129, deck segs 269->342, samples 378->462); merge harmonization 3 passes <=6m; traffic.js routing refuses >4m elev transitions (vehicles+peds); index.html skips ground ribbon/sidewalk/curb/verge for bridge segments (bridgeRibbonsSkipped), elevated approach ribbons follow traffic elev profile (elevatedRibbons).
- Audit audit_bridges.py + audit_bridges.mjs: surfaceY 1634 deck samples 0 violations; sim BlueWater/DowntownDraws/Sarnia402 x 1890/1925/1955/2026, 2.9M vehicle samples, yJumps>2m 0, belowDeck 0, parkedOnHighDeck 0; non-bridge low-over-water 0. Legit under-deck ground ways remain (tertiary under east viaduct, plaza service, merging ramps) with routing guard.
- Package v1.0.16 zip 21,355,606 B sha256 feca2130..., scan 0, deployed rsync, live verified title/version/traffic counts 129 bridge edges/zip 200//porthuron 301/root+bluewater+games 200. Screenshots blocked headless WebGL (prior lanes) — the maintainer QA: BW approach westbound, Military draw queue, 402 overpasses.

## Model program ranked categories + ferry + bespoke — v1.0.17 (2026-12-24 09:03-09:08 the maintainer)
- All 10 ranked categories built as modules + ferry priority + bespoke: heroes-batch2 (15), street furniture (27), boats (13), trains (26), storefront dressing (16), yard life (22), industrial (21), animals (24, no golden/Griswold exclusion enforced), interior depth (50 sets), deep history (12, burial acknowledgment-only, fort 1850-79 in-slider), ferry-downtown (docks both sides, era boats, customs, streetcars, 6 streetwall segments, Ferry to Canada tour stop merged 14 stops), bespoke (75 builders/placements monuments/playgrounds/signs; 68/93 named parks generic remaining).
- Integrator site/models-program.js: era-rebuilt merged-by-material+900m-tile, counts 2026 heroes2 15/bespoke 74/ferry/streetwall era/industrial 6/boats 5/trains 14/furniture 70/dressing 28/yards ~55 sampled/animals 36; node integration test 1880/1929/1955/2026 PASS.
- Honest cuts: boats/trains showcase placement, traffic.js instanced swap deferred (heading +Z vs +X noted); interior-depth module loaded, room-set wiring into enter-home deferred; furniture/dressing/yard/animal scatter seeded estimated placement; Sarnia water tower placement low confidence; streetwall segment positions estimated; Blender .blend mirrors not run (no Blender VM); screenshots headless-blocked, the maintainer QA owed.
- Package v1.0.17 scan 0.

## Census-weighted fictional residents — LIVE in v1.0.17 (2026-12-24 09:12 EST the maintainer: "use census data to make the racial population of the city accurate for the part of city and year")
- `site/census-people.js`: aggregate published census only (US decennial/ACS Port Huron; Statistics Canada Sarnia/Aamjiwnaang), district x era weights (south-park + aamjiwnaang own tables; downtown/north/west/fort-gratiot/point-edward/sarnia-north/central/south factor vectors), six harmonised groups, skin-tone range sampled within every group. Fictional sampled residents ONLY — no identity to real people/houses/addresses, no surname/photo inference, no individual data shipped. Categories as recorded per census; category changes (Hispanic 1970/80, two-or-more 2000, CA visible-minority/Indigenous identity) + historical undercount labelled documented/bracketed/estimated, never blended.
- Anchors: PH 1980 W91.0/B6.3/H3.0, 1990 WNH88.7/B6.8/H3.0, 2000 84.5/7.6/4.3, 2010 81.1/8.8/5.4, 2020 77.5/8.0/5.8/A0.7/I0.6/multi7.0; South Park 2019 W49.8/B18.7/H15.3/A4.9/multi10.5 (factory town 1901, Holmes Foundry Black migration c.1917, Shiloh Baptist 1918); Sarnia 2021 W86.2/VM8.3 (South Asian2.7/Black1.6/Latin0.9)/Indigenous5.5 origin (4.2 identity); Aamjiwnaang Sarnia45 Indigenous identity 93.1%. Pre-1980 PH + pre-2021 Sarnia bracketed/estimated from documented history (1859 46% foreign-born/children European/Canadian; 1900 foreign-born 7,142/19,158; 1st Ward Mexican/Italian/Polish/Irish/Greek).
- Wired: traffic.js spawnPed + heroPerson(x,z) lifecycle/marina people sample at spawn location+era; render head p.skin; stats pedGroups aggregate. Museum credits method note in tours.json. Research research-census-people.md; selftest census-people-selftest.mjs ALL PASS (weights sum, anchors, sampled distribution n=20k, skin variety, no individual fields).
- Coordination: ranked program ffc333d2 shipping concurrently — slice landed inside their v1.0.17 package/deploy (zip contains census-people.js, sha 7987ec76...), live-verified census-people.js 200 11,590B, traffic.js census hooks x3, index tag x1, version 1.0.17, zip 200, /porthuron 301, siblings 200. No separate bump to avoid clobbering their train.
- Honest cuts: mannequin display forms keep wax/plaster tones (objects, not residents); NHGIS 1850-1970 place/tract tables + ACS tract factors + StatCan 1981-2016 profiles queued to replace bracketed anchors; age/household mix by district later slice.

## Demolished layer + old post office + Powers — v1.0.18 LIVE (2026-12-24 09:24 the maintainer)
- the maintainer: "old post office by dairy queen that got torn down" / "Downtown by what used to be powers diner" / "powers is still a diner, its just a new name now".
- Identified: U.S. Post Office 1300 Military St (DQ 1220, Powers 1209 same stretch). Site chosen 1957, built late-1950s (postal ops left Federal Bldg 1959-60), 35k sq ft, operated c.1959-2010, Bay Mills bought late 2010 casino plan stymied, vacant/blighted, demo permit Nov 2023, razed 2023-24 capped/seeded. Model built=1959 demolished=2024 bracketed; measured footprint from buildings.json; facade estimated (Street View gap-fill candidate, not viewed).
- Powers: original 1930s/1939 stand demolished for 2003 chrome diner; closed 2011, reopened Powers 2015, sold 2020, Nicky D's Burgerz 27 Sep 2021. NOT demolished — era signage Powers Hamburgers->J&J's 1975->Powers Diner->Nicky D's; shuttered boarded 2011-15. Hamburger Stand Pine Grove demolished 1992 data-only.
- Framework site/demolished.js: 33 records (29 researched + PO + Powers x2 + Hamburger Stand), solid built<=Y<demolished, ghost foundation PO/YMCA after, data-only unknown/partial. Rendered massing subset incl YMCA/Majestic/CityHall/GT station/Peerless/PHHS/Huron Hotel/Vendome/Sarnia market+town hall/George St school/Armoury. Generic PO footprint suppressed index building loop. Labels 19->21 (old-post-office, powers-diner). Research research-old-post-office-powers.md; selftest demolished-selftest.mjs ALL PASS (era gates 1850-2026).
- Package v1.0.18 zip 21,387,107 B sha256 a9abd92a..., scan 0, deployed rsync, live verified title/demolished.js 200 16,061B/version 1.0.18/labels/zip 200//porthuron 301/siblings 200. Stale href fixed.
- Honest cuts: massing heights/forms estimated for non-bespoke; Vendome demo year conflict mid-1970s; screenshots headless-blocked, the maintainer QA: Military St 1980 (PO+Powers original), 2012 (vacant PO, shuttered diner), 2026 (ghost slab, Nicky D's sign).

## Fire losses + town hall verdict — v1.0.19 LIVE (2026-12-24 09:44 the maintainer "old burnedd down port huron?" + 09:45 "town hall burned down before i was alive")
- Town hall verdict: Port Huron City Hall/Courthouse 1873 gutted 12 Feb 1949 (floor-wax heater), McMorran 1960 successor — the maintainer corroborated written. Sarnia Town Hall NOT fire (tornado 1953, demolished 1954). Fort Gratiot/PH Township halls no account found (gap).
- research-fire-losses.md: 1871 Great Fire + 1881 Thumb aggregate-only; Sarnia 1866 Front block + 1867 Christina block (half downtown); St Clair Hotel 18 Feb 1903 (fireman Campbell killed); City Opera House 1914; Windermere 28 Aug 1920 reconciled (Gratiot Inn separate); PHHS 1870 + 1874 both burned; Botsford elevator 1881; Methodist 1879; GTW shops 1913; Point Edward station 1871 + elevators 1877/1903/1913 + 1892 business section; Vendome-site 1892 arson; Sperry's 1946 + Belchamber 1917 refit-not-loss; 1953 tornado separate.
- demolished.js 33->46 records, 15 cause:fire; fire-year ruin shell (charred walls, sign, NO flames/spectacle), solid before, successor/ghost after. Labels 21->23 (city-hall-burned-1949, fires-that-built-the-towns), Through Time tour 14->15 stops (City Hall before the fire 1948).
- Selftest ALL PASS (ruin gates 1866/1903/1920/1949). Package v1.0.19 zip 21,389,510 B sha256 b4c0a227..., scan 0, deployed rsync, live verified title/version/demolished fire x15/labels 23/zip 200//porthuron 301/siblings 200.
- Honest gaps: 1871/81 building lists, Methodist site/date conflict, Opera House built year, screenshots headless-blocked — the maintainer QA: McMorran site 1948/1949/1950, Huron Ave 1903, Sarnia Front 1866.

## Bars inside+outside (2026-12-24, v1.0.20)
the maintainer: "Make sure the bars are accurate inside and outside".
research-bars.md: inventory 24 (PH 11, Sarnia 13). site/bars.js:
15 placed bespoke era facades (sign band/blade-neon/windows/awning,
Ontario Ladies-and-Escorts/Men beverage-room signage) + 14 enterable
interiors (Roche Gaffney->1904, Lynch's, Casey's, Active, Laundry Room
modern-themed labeled, Ups N' Downs 1979, Tin Fiddler, Sideways, Bad
Dog, AJS, GRIND, Lola's, Riverport Arlington/St Clair/Riverport,
Belchamber 1834/1866/prohibition) + Brass Rail exterior (interior
existing). Saloon/Prohibition soft-drink (documented Hibye only, no
invented speakeasies), Ontario 1916-27 prohibition, 1934 beverage
rooms, LCBO. Generic: Conner, Palms Krystal, Office, Hillger's,
Vendome rooms, Sarnia Hotel. Selftest ext=56 int=50 fail=0.
Street View not viewed (no live browser); photo refinement queued.

## Hospitals phased growth — v1.0.21 LIVE (2026-12-24 09:58 the maintainer "The hospital too / It slowly got added on")
- research-hospitals.md; site/hospitals.js 5 campuses phased massing + era signage + enterable lobby/ER interiors (module:'hospitals' dispatch in index, placement in models-program, generic footprints suppressed McLaren/LakeHuron/Bluewater/MOB/parking).
- McLaren: 1882 White Park 15-bed (1434,3453) -> 1905 Richardson 32-bed -> 1918 +18 -> 1937 Willow 105-bed -> 1953 north 56 -> 1972 east wing 250 -> 1978 sixth floor -> 1982 parking/power -> 1984 east ER -> 2003 ER addition -> 2009 MOB -> 2014 McLaren rename -> 2016 Karmanos -> 2018 South Tower/ER/lobby; Jenks Unit c.1920-2016 bracketed (city gave 1949).
- Lake Huron: 1954 St Joseph Mercy original, expansions estimated 1975/1995 (years not in open sources), 2015 rename.
- Bluewater Sarnia: 1946 St Joseph 150 -> 1959 seven-storey +150 -> 1960 peds -> 1990 Health Centre -> 2003 Bluewater -> 2010 new seven-storey/entrance.
- Sarnia General demolished: 1896 26-bed -> 1929 south wing -> 1953 original torn down -> 1954 five-storey 266 -> 1963 East Wing 315 -> vacated 2011 -> demolished 2017-18, ghost slab after.
- Labels 23->25. Selftest hospitals-selftest.mjs ext=41 int=39 fail=0 (phase growth asserted). Package v1.0.21 zip 21,404,475 B sha256 3524a357..., scan 0, rsync deployed, live verified title/hospitals.js 200 16,984B/version/labels 25/zip 200//porthuron 301/siblings 200.
- Honest cuts: massing layout estimated within campuses; Lake Huron expansion years estimated; 1905 wing demolition estimated 1984 (source conflict flagged); Street View not viewed; screenshots headless-blocked — the maintainer QA: McLaren 1910/1955/1980/2026 slider, Sarnia General 1965 vs 2026 ghost, enter ER lobby eras.

## Mobile + Steam Deck audit (2026-12-24, v1.0.22 live)
the maintainer: "Make sure mobile users can use the Time Machine" + "And steamdeck".
Regressions found/fixed: drive/steal prompt was pointer-events:none text (mobile could not enter vehicle) -> tappable button; museum launcher overlapped joystick/where/slider-toggle on portrait -> scroll row + portrait stack bands (launcher/where/joy/prompt non-overlapping); no pinch zoom -> two-pointer FOV 32-80; sub-44px targets (buttons/results/range/checkbox/summary) -> 44px coarse; drive buttons overlapped touch buttons -> driving class hides touchui; JS modules cached 4h stale vs new index -> ?v= cache-bust all modules.
Steam Deck: gamepad full mapping (sticks move/look, A enter/drive, B exit, X fly, Y teleport menu, LB/RB era +-5, LT/RT down/up, Start panel, Back hide box), 1280x800 layout tier, Deck DPR cap 1.25, legend + README Deck run notes. Trackpad/touch fallback = existing mouse/touch paths.
Perf: FPS adaptive degrade (DPR steps + fog) added to static caps (traffic 95/peds 42 coarse, trees 55%, antialias off, fog/cull radii).
Proof: mobile-selftest.mjs ALL PASS (32 checks). Honest cut: no headless Chrome in env, no physical iPhone/Android/Deck test — the maintainer device QA owed (iPhone portrait/landscape, Deck Game Mode browser gamepad).
Download v1.0.22, 21,406,477 B, sha256 419b1a3c..., scan 0, live-verified.

## Statues bespoke audit (2026-12-24, v1.0.23)
the maintainer: city statues as close as possible. Inventory 17, bespoke 15,
generic-form 2 (Rainbow/Great Lakes photo gaps). Added statues.js:
William Pitt Edison transit sculpture 2018 (Kramer, 16x7.5ft),
Alexander Mackenzie pillar 1968 + Lakeview grave monument 19ft,
Souls Memorial plinth (Henry-Shawnoo), Rocky Rock Snake 2023,
City of Port Huron barge 2026. Existing audited: Soldiers&Sailors
1893, Maiden 1964/66, young Edison, Night&Day Fredericks, Sarnia
Tommy 1922 Tickle, Stella/Sugar/Seven Grandfather. Labels 27.
Research research-statues.md, selftest ALL PASS, scan 0, deployed.

## Flagpoles + era-accurate flags (2026-12-24, v1.0.24)
the maintainer: "Make sure flag poles are represented too with accurate flags".
site/flags.js via models-program (cloth noMerge, shader wind wave,
tick in frame loop); research-flags.md; flags-selftest ALL PASS.
47 sites / 61 poles 2026 (tier A civic/memorial, B school/park/
fire/police generic), era-gated by site year; counts 1850 1/1,
1911 12/13, 1938 23/25, 1965 41/47.
Flags: US stars exact by year (31 in 1850 -> 48 in 1912 -> 50 in
1960); Michigan 1837 white Brady / 1865 blue / 1911 blue arms;
Canada Union Jack (govt bldgs to 1945) / Red Ensign composite
1870-1921, green leaves 1922-57, red 1957-65 / maple leaf 1965;
Ontario 1965; Sarnia city post-1993 arms; POW/MIA 1972+ memorial
lowered; Franco-Ontarian Lochiel flag court 2016+. Original
canvas drawings, simplified heraldry. Gaps: Port Huron city flag
design unverified (not invented), former Sarnia flag, Aamjiwnaang
flag (consultation path). Labels 28. Download v1.0.24
21,419,682 B sha256 3d5ef7ac..., scan 0, deployed, live-verified
flags.js 200/version/labels/zip/301/siblings. Also fixed stale
in-page download href (was 1.0.22). the maintainer QA: courthouse 1911 vs
1912 stars, Sarnia City Hall 1964 vs 1965, bridge plazas.

## Address teleport completeness (2026-12-24, v1.0.25)
the maintainer: "make sure any address is teleportable, i want someone to be able
to put in their own address and see it in the game".
- Root gap: build.py dedupe key was house-number+first street token
  within 45 m, dropping lot/unit homes; addressed buildings without a
  front point skipped. Fixed: full-label key (city suffix stripped,
  unit/lot kept) + centroid fallback. Index 43,701 -> 44,584 addresses
  (E 29,183 / W 15,401; 1,012 unit/lot). All 38,849 addressed buildings
  + 30,384 source points (Sarnia City/OSM/SEMCOG) now exact-searchable.
- site/address-search.js: tolerant parser (St/Street, directionals,
  ordinal words, unit/apt/lot/#, ZIP/postal/state stripped, Sarnia
  formats, reversed "Griswold St 1515"), fuzzy/typo street matching,
  intersections ("7th and Court"), coordinates paste, labelled
  interpolation/extrapolation along known street range (tier estimated,
  never blended). Arrival: street-edge/sidewalk stand facing building,
  era preserved, mobile collapses HUD, keyboard Enter/arrows via
  focusable results, kiosk search unchanged in HUD.
- Shareable ?at=<address>&year=<era> (+ tod/x/z fallback); Copy view
  link includes at+year.
- Proof address-search-selftest.mjs ALL PASS (21): sample battery
  603/603 exact across index, arrival inside-building 0/603.
- Package v1.0.25 21,463,345 B sha256 80fe3ad7..., scan 0, rsync
  deployed, live verified title/address-search.js 200/version/
  manifest 44,584/zip/301/siblings/?at= 200. Data 070a74531d08.
- Honest cuts: interpolation is estimated position only; addresses
  with no source point and outside known street range still miss;
  the maintainer QA: own address, family address ?at= link, phone search.

## Pools, evidence only (2026-12-24, v1.0.26)
the maintainer: "add pools, above and in-ground if you can tell" + "only if
the records support it or the arial view shows it". No seeded pools.
detect_pools.py -> site/data/pools.json (685): west 472 NAIP 2022
0.5m/px aerial detection (above 387/in 29/unknown 56), east 213 OSM
geometry (above 160/in 14/unknown 39; SWOOP winter covered, aerial
not used east). Public pools parks layer 20 verified, deduped.
Validation: loose mask ~40% precision rejected; final cyan mask
random 48-crop ~46/48 true. Type derived/estimated from shape/deck;
eraFrom bracket (in 1955/above 1975/unknown 1965, house-year floor),
fence dressing in-ground 1985+. site/pools.js via models-program;
label pools-evidence (29). research-pools.md, pools-selftest ALL
PASS, scan 0, download v1.0.26 21,464,501 B sha256 8ddc0f7f...,
deployed live-verified pools.js/pools.json/version/zip/301/siblings.
Cuts: recall floor (trees/covers/9 edge chunks), seasonal covers
not modelled (no season control), type readings imperfect.

## Owner-tag bake fix (2026-12-24, BLUE WATER lane catch)
Shipped corridor parks.json carried raw OSM tags incl. owner/contact
(build_parks copied full tag dict; TM site copy was already curated
clean). Fix at bake: new blue-water/map/personal_strip.py
(owner/*owner*/ref_name/contact:*/phone/email stripped, public
operator orgs retained per build_doors precedent, assert_clean gate);
wired into build_parks (strip_tags per record), build_corridor +
build_sarnia (strip_recursive at shipped osm.json/trees.json dump;
full_fidelity sidecars untouched/retain). Sibling audit:
addresses/doors/parcels/streets/furniture/trees ship no raw tag dicts
(doors/parcels already strip). Rebuilt parks 153/498; existing
corridor osm.json stripped in place (contact/phone/email out,
operators restored from sidecars). Scan: corridor 6 JSON + site
19 JSON = 0 personal-key hits. Site unchanged (already clean) ->
no TM deploy/download bump (stays v1.0.26).

## Docked ships bespoke (2026-12-24, the maintainer "Model docked ships bespoke")
site/docked-ships.js via models-program; research-docked-ships.md;
docked-ships-selftest ALL PASS; label docked-ships (30 total).
12 bespoke builders era-gated at real docks: cutter berth succession
Acacia 1958-75 / Bramble 1975-2019 (museum 2003+) / Hollyhock 2003-23;
station boats UTB41 1973-2013, RB-S 2003+, RB-M 2013+; Manitou+barge
1984-2024; Huron Lady I 1995-99/II 1999+; Duc d'Orleans I 1979-2005/
II 2005+; CCGS Cove Isle + Griffon (visiting, labelled) Sarnia harbour;
Tashmoo docked 1900-36. Lightship + ferries already bespoke (audited).
Generic remaining: marina fleet, passing freighters (traffic silhouettes;
models-boats instanced swap still deferred, heading convention noted),
Gaelic tugs transit-only, no permanent research vessel found.
Download v1.0.27 21,473,840 B sha256 87f57c30..., scan 0, deployed
live-verified docked-ships.js/version/labels/zip/301/siblings.
Cuts: berth offsets estimated (Hollyhock/Bramble overlap, CCG Sarnia
berth), Duc II dims conflict flagged, screenshots headless-blocked.

## Listing-reference modern homes (2026-12-24, v1.0.28)
the maintainer: "Can you use realtor sites and stuff to get inside pictures and
outside pictures for how houses should look today" + "make the insides
look as similar as possible" + "Private homes are going to be in the
game from the realtor pictures and layout". Boundary held: NO
address-identifiable private home interior/exterior replication from
listings; aggregate archetype/neighborhood similarity maximized;
opt-in homes (the maintainer/family/owner permission) bespoke (1515 Griswold
precedent). Sampled 42 unique Port Huron/Sarnia public listings
(Realtor/REALTOR.ca/Zillow/Homes/Movoto/brokerages) as descriptions +
structured fields + photo-tour summaries; no scraping/downloads/
tracing/shipping imagery. Sale bias damped, confidence estimated.
research-listing-reference-homes.md. Exterior: modern palette +
vinyl factory colors re-weighted white/grey/blue-grey first, black
trim minority 2015+, charcoal roofs; LISTING_REFERENCE metadata in
homes-era.js. Interior: 4 modern palettes, grey sectional, white/
dark-wood/grey cabinets + light counters, wood-look floors, bedroom
carpet minority, finished basement 0.55->0.64/0.68 (damped); basis
label era>=2000 cites aggregate sample + no-address-replication.
listing-reference-selftest ALL PASS (ranch vinyl+brick 1672/2000,
light walls 1240/2000, rec 239/400). Download v1.0.28 21,474,680 B
sha256 bbb55dd5..., scan 0, deployed live-verified title/modules/
version/zip/301/siblings. Cuts: 42-listing pattern sample not survey,
staged interiors, district fitting needs larger sample/photo drive.

## Facade overrides + floorplan variants (2026-12-24, v1.0.29-1.0.30)
the maintainer: realtor pictures for outsides where Street View unavailable;
interior as close as possible, gaps by build type; gather floor plans
from realtor photos for similar buildings with variations.
Exterior: site/facade-overrides.js, 14 listings sampled, 11 matched
(W3/E8) per-building facade attributes (materials/roof/porch/fence/
garage), bracketed, modern snapshot era>=2020 only, vinyl colour not
invented, no imagery shipped/traced. research-facade-overrides.md,
facade-overrides-selftest ALL PASS.
Interiors: PLAN_VARIANTS in interiors.js — anonymized archetype layout
types harvested aggregate from listings, detached from addresses,
seeded variations (mirrored/open/ensuite/family), modern variants
gated style>=1990, basis labels cite variant + build-type gap fill,
estimated. NO address-linked interior/floorplan replication.

## Tree placement audit (2026-12-24, v1.0.31)
the maintainer: "are trees placed where tree cover makes sense?" + aerial/Street
View reference basis. Audit (audit_trees.py): west NAIP trunk-on-canopy
97.8% sound but 604 on roads/331 lots/540 footways/33 buildings, canopy
recall@9m 57.7%; east SWOOP leaf-off mask ~0, trees OSM+park only,
Sarnia yards bare. Fix (fix_trees.py): removed 1,937 surface conflicts
(final 0 building/road/lot/pool/footway), west dense-canopy infill
+10,878 (recall 62.4%, trunk-on-canopy 98.7%), east yard +6,798 /
street-row +4,123 modelled estimated (manifest tree_tiers; HRDEM LiDAR
measured fix queued). Site coordinate rounding to whole metres fixed
to 0.1m. Renderer species form/colour, era thinning shuffled spatial,
pre-1860 12%->5%. Total 63,507 (W38,518/E24,989). research-trees-audit.md,
trees-selftest ALL PASS, download v1.0.31 21,634,081 B sha256 f16bc045...,
scan 0, deployed live-verified title/version/manifest/trees/zip/301/siblings.
Street View not viewed this lane (no live browser); species form from
prior street-reference notes, estimated by place.

## Bridge clearance audit (the maintainer 2026-12-24 16:15 EST) — v1.0.32 live
Root causes: (1) freighter channel crossed Blue Water EAST APPROACH at s~1000
(deckY 15m) vs freighter air draft 26.5m — clipped approach, sailed over
Sarnia land; channel rerouted under main span x~2150 (underside ~46m
documented). (2) traffic.js Black River sailboats (mast 11.7m) never
requested draw openings (drawRequest unused) and clipped closed leaves
(clearances Military 4.0/7th 3.7/10th 5.5/GTW 4.3m documented); now
airDraft per kind, __drawRequests consumed by index movable loop, boats
HOLD before span until leaf angle >=0.95. Index boats (mast 7.1m) hold too.
(3) generic footway decks duplicating movable heroes sat 1-5m in channel —
suppressed; generic water decks min 4.6m (underside 3.75 > pleasure 3.0m).
clearance-selftest.mjs ALL PASS incl sim transits 0 clips. Download v1.0.32
21,635,029 B sha256 488c0c75..., scan 0, live-verified.

## Seasons/weather + sounds + then-and-now (the maintainer 2026-12-24 16:16 "All", v1.0.33)
Coordinated after bridge-clearance v1.0.32 shipped (one editor index).
- site/seasons-weather.js: date/season presets, weather Auto/Clear/Rain/
  Snow/Fog/Haze, snow overlay on terrain chunks, river ice strips
  (era-heavier pre-1950), fall color/bare/blossom tree recolor, rain/snow
  particles, fog/haze, daylight by date lat43. Normals ERA5-derived
  1991-2020 labelled estimated; actual-day documented ONLY if
  PHTM_WEATHER_DAILY present (NOAA GHCN ingest queued, never faked).
  research-seasons-weather.md, selftest 121 PASS.
- site/soundscape.js: 100% procedural WebAudio, no samples; drawbridge
  bell, freighter horn, streetcar <1931, church bells, horses->putter->
  modern hum, birds/water/factory/rail/wind; spatial anchors+pan;
  NO autoplay (gesture Enable, off default, kiosk silent), volume/mute
  persist. research-soundscape.md, selftest ALL PASS (70).
- site/photo-spots.js + site/data/photos/ 8 LOC Detroit Publishing PD
  JPEGs c.1900-1910 (ferry/Huron, Military, Harrington, post office,
  Black River, City Hall, high school c.1908-10 note, panorama);
  stand-here teleport+era, Then<->Now fade slider, credit/rights/LOC
  link per spot, viewpoints estimated/bracketed. Rights: ferry item
  verified no-known-restrictions; other 7 same collection/era PD
  inferred, per-item LOC check still owed. research-photo-spots.md,
  selftest ALL PASS (112).
- Labels 30->33 (seasons-weather/soundscape/photo-spots), credits added.
  Mobile/Deck: 44px focusable controls in #sliders, bottom-sheet photo
  panel. Download v1.0.33 23,227,121 B sha256 d9a8199e..., scan 0,
  rsync deployed live-verified title/modules/photo/labels33/version/
  zip/301/siblings. QA owed: Jan ice visual, fall recolor Deck frame
  time, listen levels phone/kiosk, photo fade alignment (panorama/
  Military), drawbridge bell sync to bascule animation (follow-up).

## Update check for downloaded copies (2026-12-25, v1.0.34)
- Gap: zip copies had NO update check (version.json excluded from zip, no
  embedded version). site/update-check.js added: package_download.py stamps
  the package version into the zip copy only (web keeps placeholder + skips
  argutus.party host), fetches live version.json, banners with zip link when
  newer, dismiss persists per version, silent offline. version.json has no
  CORS header, so cross-origin fetch fails from self-hosts: packager also
  writes site/version.js mirror, checker falls back to script-tag load.
  Zip excludes both manifests. update-check-selftest.mjs 13 PASS.
- Download v1.0.34 23,229,208 B sha256 70fb7f36..., scan 0, rsync deployed,
  live-verified version.json/version.js/index tag+href/zip sha byte-identical,
  siblings 200. Copies <=1.0.33 have no checker and cannot be notified.

## Surrounding-area expansion (the maintainer 2026-12-25 12:17, IN PROGRESS)
"Expand to fort gratiot and Jedho (i forgot spelling), and Wadhams" +
"should be port huron and its surrounding aera" [Jeddo].
- Bbox chosen lon -82.65..-82.30, lat 42.89..43.17 (origin 43.0/-82.45
  FIXED, east unchanged). Justification: Jeddo 43.152/-82.583 needs
  north 43.17 + west context; Ruby -82.608/Smiths Creek -82.604/
  Abbottsford -82.633 need west -82.65; Marysville 42.910 needs south
  42.89; Lakeport 43.115/North Lakeport inside. ~28.5x31.1 km,
  chunks cx -17..12 x cz -19..12 = 960, DEM 3500x2800.
- Snapshot: snapshots/pre-expansion-2026-12-25/ (corridor+site-data+
  checkpoint, 99 MB) taken before any edit. Before counts: buildings
  60,330, trees 63,507 (E 24,989), addresses indexed 44,584, aerial
  208, DEM 1850x1100, download v1.0.34.
- Strategy: additive ring merge preserving the maintainer-QA'd core records
  exactly (full rebake would destroy fix_trees infill, doors fronts,
  east modelled trees); builders' bbox constants patched so a future
  full rebake targets the same extent. Tiered: core full, ring towns
  full-ish, rural capped trees/lamps, south-Canada OSM/MS tier.

## Bridge/road alignment + player deck walking (the maintainer 2026-12-25 12:21, v1.0.35)
- Audit (bridge-walk-selftest.mjs ALL PASS): cars already exact on deck
  surface (462 samples, 0 off >0.35m, 129 bridge edges); movable hero
  deckY == traffic surface; BW crown 48.5m. Real defect: rendered
  generic decks (plaza/viaduct links) sat up to 9.5m UNDER car surface
  (40/120 samples >1m) — cars floated over them. Renderer now raises
  generic deck pts to deckSurfaceMax (bridges_elev car surface).
- Player feet were terrain-only (walked under every bridge, fell through
  decks). Stateful playerFeet + walkSurface: candidates = ground +
  bridges_elev + elevated approach edge profiles + movable leaf/approach
  surfaces (ride leaf as it opens, era-visible only; BW deck excluded
  pre-1938). Picker chooses candidate closest to current feet: approach
  ramps climb onto deck, banks/roads underneath stay underneath, stepping
  off an edge falls (22m/s) to ground, no fall-through. Teleport lands
  ground-side, fly-off lands highest surface below, driving exit keeps
  car deck height, interior exit resets to ground.
- BW pedestrian note in About: no legal ped access real life, museum
  liberty labelled.
- Download v1.0.35 23,230,981 B sha256 18b9d8cb..., scan 0, rsync
  deployed live-verified title/walkSurface/version/zip/301/siblings.
  Expansion lane (FG/Jeddo/Wadhams) concurrent research only, no editor
  collision. QA owed: the maintainer walk Military deck + under, BW deck walk,
  draw leaf ride, plaza viaduct cars.

## Construction states + lot era law + Wikipedia dates (2026-12-25, v1.0.37)
- the maintainer 12:23 build states, 12:24 lots not dirt before building,
  12:26 check Wikipedia famous/public dates.
- site/construction.js: stages foundation/framing/walls/roof/
  finishing, height-fraction on real geometry, absent before start
  (exact-year gating replaces decade buckets), duration by type/
  size/era estimated, 19 DOCUMENTED starts (Wikipedia/GSA/city
  heritage; conflicts flagged: Birchwood 1990 vs 1991, Ladies
  Maccabees 1904 vs 1906, Sarnia City Hall 1964 vs 1965).
  Dressing cap 240 big sites: timber derrick pre-1950, tower crane
  after, scaffold/piles/hoarding. Demolished: framing yr before,
  teardown in demolition yr. Census construction: 1900:48 1925:61
  1955:104 1980:43. Unknown-year east: no invented construction.
- Lots: bug 425/528 baked 1960 default. Birth tied nearest known-
  year substantial building <=180m (bracketed) else 1962 estimated;
  grass/field -> dirt -> gravel -> asphalt/concrete, paint post-pave.
- Label 34 construction-states. research-construction-states.md,
  construction-selftest ALL PASS. Download v1.0.37 23,238,074 B
  sha256 5f24bb6c..., scan 0, rsync live-verified. QA owed: McMorran
  1959 framing+crane, Birchwood lot 1985 field vs 1991, house 1913.

## Public buildings textured + era expansion (the maintainer 2026-12-25 12:28, v1.0.39)
- site/public-buildings.js: 28 public buildings both banks, 46 phases
  in 2026, procedural canvas textures (brick courses, buff/Wawanosh,
  limestone, marble, granite, blue enamel glass curtain, pebble
  aggregate, lancet/bay/ribbon/punched windows, fire bays), plain-text
  era signage, partial height in phase first year (construction tie).
- PHHS slowly expanding: Erie St 1870/1874/1908+1925 (now SC4 Main),
  Court St 1957 core -> 1992 enlargement -> 2005 PAC. Northern PH
  1965/2005/c.2018. Courthouse 1954 -> 1982 third storey+wings.
  McMorran 1960, junior arena 1964, tower 1965 (absent 1960-64),
  Fieldhouse 2016. MOC marble/glass 1978, Federal 1877+1933,
  Carnegie 1904+1988, library 1967, fire 1960->2024, churches.
- Sarnia: SCITS 1922+1960s, Northern Collegiate 1957+1959+1960,
  Great Lakes 1961 + additions 1962-2007 (name not backdated),
  St Pat East 1955-2017 demolished, City Hall 1965 limestone,
  Justice 1961, Cullen blue enamel 1960, library pebble 1961+1969,
  police 1987, Lambton College 1966+2019 glass, PASA 1998 signage
  eras SSEC/RBC/SSEC/PASA, Wawanosh churches 1867-1883, Bridgeview.
- Research research-public-buildings-ph.md / -sarnia.md (Wikipedia +
  cited sources; 26 conflicts flagged, not resolved). Label 35.
  public-buildings-selftest ALL PASS. Download v1.0.39 23,248,139 B
  sha256 81413bd4..., scan 0, rsync deployed live-verified title/
  module/labels 35/zip/301/siblings. Expansion lane concurrent, no
  editor collision (index script tag + version bump only).
- Honest cuts: massing layout estimated from footprints, generic
  footprint may show inside overlay in pre-phase eras, elementary
  schools mostly inventory-only (build years not found), positions
  estimated for Northern Collegiate/Grace/Fire No.1, screenshots
  headless-blocked. QA: PHHS 1957/1995/2026, McMorran 1962 vs 1966,
  SCITS, PASA sign 2012, Great Lakes sign 2000 vs 2020.

## Tree shadow/water/field audit (the maintainer 2026-12-25 12:30, v1.0.40)
- Shadows were NOT used originally (ExG canopy only). audit_trees_shadow.py:
  empirical shadow sector WNW/NW (8,880 isolated west trees, mean V 100 vs
  112 south; sun SE NAIP), pairing NW dark-frac 0.063 vs SE 0.057 over
  38,332 west trees -- weak (mosaic), used to reject 19 shadow-only false
  crowns, not placement.
- Root cause pitch trees: fix_trees pitch_idx read site parks (no pitch
  kind, empty). Polygons in corridor osm.json. Fixed fix_trees +
  expand_ring excluded() (pitch/track/playground/ice_rink/pool/beach).
- Removed 572: pitch E344/W6, beach E76/W7, playground 15, track 2,
  ice_rink 6, pool 1, aerial blue-water W96, shadow-only W19.
  63,507 -> 62,935 (W38,389/E24,546). trees-shadow-selftest ALL PASS,
  post-fix 0 violations. DEM depth mask != water (11,642 canopy-green
  wetland trees kept); golf trees kept.
- build.py tree coords 0.1m. Download v1.0.40 23,253,421 B sha256
  e1f83e60..., scan 0, rsync live-verified version/title/manifest
  trees 62,935/zip/301/siblings. Expansion lane concurrent: corridor
  trees fixed at source so ring merge preserves clean core.

## Era labels (the maintainer 2026-12-25 12:33, v1.0.41)
- Answer was mostly no: building signage changed by era, floating
  labels/chips/search were static modern names (676 named + 5,455
  street + 38 chips in every year).
- site/era-labels.js: 29 documented timelines/69 spans (Market Sq/
  Victoria/Veterans, Capitol/Imperial, PASA SSEC/RBC/PASA, Powers/
  J&J's/Nicky D's, McMorran/City Hall, Ferry/Blue Water, hospitals,
  malls absent pre-build, ghost site labels demolished). Generic named
  born: park era 95 / nearest building year 157 / class floor 424
  estimated (east no years). Streets born nearest segment. Chips rename
  with slider; search historical aliases + era annotation; exhibit
  detail era context; label 37. research-era-labels.md,
  era-labels-selftest 36 PASS. Visible pool 1850:1,380 1955:5,603
  2026:6,131 of 6,131.
- Download v1.0.41 23,260,793 B sha256 11ff8910..., scan 0, rsync
  live-verified title/module/version/labels37/zip/301/siblings.
  QA owed: Veterans Park 1880/1950/2026, McMorran chip 1900, arena
  2012 RBC, search Capitol Theatre at 1950.

## Rivers + swimming (the maintainer 2026-12-25 12:30, live in v1.0.41/42 train)
- Order: "make sure the rivers actually look like rivers with the
  player swimming in it". Concurrent lanes (trees/public-buildings/
  era-labels/waterline) shipped the integration inside v1.0.41->42;
  verified live module byte-identical to local, zip 1.0.42 contains
  it, labels 37 (rivers-swim), scan 0, 301 + siblings 200.
- site/rivers-swim.js: procedural water shader replaces flat sheet +
  surveyed polygon surfaces (identified by shared Phong surfMat,
  per-polygon waterline level preserved; bank/dock walls untouched).
  Flow geographic: St Clair south, Black east to mouth, lake drift
  SW; DEM depth-texture colour (shore turquoise -> channel blue),
  bank/dock foam, fresnel sky + sun glint, vertex waves base sheet,
  era clarity (industrial murk -> modern clear, estimated), seasons
  ice floes/damping tie.
- Swimming: walk in >0.55m (deck feet-gate, no swim off bridges),
  head above, stroke bob/roll/splash rings, visible body/arms,
  WASD/joystick/Deck 1.35m/s (Shift 2.1), current in full (St Clair
  ~1.9 channel/0.7 bank, Black ~0.45, lake ~0.44, estimated HUD),
  Space surface / C dive + underwater tint, no death/cold any era,
  ice slows only, shallow wade-out, 52px Climb out at low bank/dock
  (tap/gamepad A), shore slide collision, boats push swimmer clear.
- research-rivers-swim.md, rivers-swim-selftest 21 PASS (caught +
  fixed Black corridor box swallowing St Clair channel). Headless
  screenshot timed out (swiftshader, pre-existing models-program
  console error only) — the maintainer QA: Black mouth swim, ride St Clair
  under bridge, dive, dock climb-out, January ice, phone/Deck.

## Waterline audit (the maintainer 2026-12-25 12:31, v1.0.42)
- the maintainer: dry stuff underwater in Time Machine; BLUE WATER flooding
  untouched (no corridor change, renderer+manifest only).
- Root: water_m 176.2 was 0.4m above DEM hydro-flattened flats
  (175.8E/175.3W; Huron LWD 176.0 IGLD85), polygon sheet +0.24,
  east-shore DEM flattened to 175.8 (Point Edward/Canatara shore,
  Bright's Grove), inland ponds 108/125 sampled buried at sea level,
  DEM-pit buildings sunk.
- Fix: datum 175.9 (build.py override), plane y0, per-polygon surfY
  from interior DEM median, terrain shoreClampY dry clamp outside
  water polys/main channel, building base>=-0.2/top>=+0.12, road/lot/
  structure clamps -0.5->+0.1. Buildings below datum 87->61, outside
  water 67->51 (residual clamped dry). Pine Grove gy -0.2->+0.1,
  Canatara -0.4->clamped +0.12.
- research-waterline.md, waterline-selftest ALL PASS. Fix rode live
  in rivers v1.0.41, explicit bump v1.0.42 23,260,794 B sha256
  15c19e5c..., scan 0, rsync live-verified version/water_m/title/
  zip/301/siblings. QA owed: Point Edward shore, Canatara, Pine
  Grove, Bright's Grove, inland pond, Black River banks. Expansion
  DEM must re-run waterline-selftest.
- Progress: DEM 3500x2800 extent-exact (CA core-band land frac 0.752,
  downtown Sarnia 182.05 m); NAIP west ring 535 chunks fetched direct
  f=image (href route 400-flaky; sampled extent asserts + aspect law),
  west total 640 chunks; SWOOP east ring 190 staging; OSM banded ring
  fetch running. Renderer: aerial LRU cap 72/56/40 + load queue,
  furniture/signage tile culling, town centres, shoreline side test
  (build.py + index/traffic/address-search), ring chips, search
  debounce + ring cities, traffic long-edge sampled indexing.
  BLUE WATER world_map.gd extent constants patched to new bbox (DEM
  sampling would stretch otherwise); no BLUE WATER release forced.
  Client lane concurrent: download version already 1.0.38 at check;
  expansion bumps to next at packaging.

## McLaren Port Huron bespoke campus (the maintainer QA 2026-12-25 12:38, v1.0.43)
- the maintainer screenshot 818 Lincoln Ave NW: "port huron hospital is not
  good" — grey slabs, blurry aerial ground, crude lots.
- Root causes: wing() windows only +/-x faces (south blank); two
  generic slabs unsuppressed (shed h13.9 1598,1469; garage h26.7
  1618,1505 stair towers); modern phases flat grey; no campus ground.
- Fix site/hospitals.js: windows/spandrels/cornice/base all faces,
  rooftop penthouse/HVAC, brick+glass modern (north renovated to
  mirror south), Karmanos rippled metal + glass stair towers,
  South Tower canopy/ER ambulance apron, modelled lawn/drives/
  striped lots/walks/landscaping, directional signage, bespoke
  stair towers + index suppression of generic slabs.
- Rooftop heliport FAA 73MI documented (40x40ft, activated Jul
  2004) modelled 2004+ H marking/lights/windsock.
- hospitals-selftest ALL PASS; 2026 campus 20,052 tris. Download
  v1.0.43 23,262,437 B sha256 ddc68e77..., scan 0, rsync deployed
  live-verified title/version/module/zip/301/siblings 200.
- Honest: massing layout estimated from footprints; screenshots
  headless-blocked, the maintainer QA owed same viewpoint + slider eras.

## Downtown facade fidelity (the maintainer 2026-12-25 12:40, v1.0.44)
- the maintainer: downtown should use Street View or something so buildings
  look like real life. Generic lane cannot operate live Street View;
  Street View NOT viewed. Open heritage/district records + public
  photo descriptions used as look-notes only; no imagery shipped/
  traced. research-downtown-facades.md.
- site/storefronts.js five district/street profiles: PH Huron/
  Military 45, Quay/Water 28, PH mixed 111; Sarnia Christina/Front/
  Lochiel 92, Sarnia mixed 76. All 352 downtown storefront records
  refined (PH 184 + Sarnia 168), tier bracketed district character /
  estimated individual building.
- Geometry: procedural brick coursing/tint patches, string courses,
  segmental arch heads/keystones, bracketed/stepped cornices, raised
  centre parapets, profile masonry/trim/frame/awning/sign colours.
  Painted-brick minority modern-only; 13 abstract mural colour-band
  approximations modern-only (artwork not copied), 0 murals 1955.
- Era life history preserved (wood/plate/vitrolite/aluminum/mansard/
  modern), real names modern-only plain text, Sarnia ghost law.
- storefronts-selftest ALL PASS (352/352 profiled, tris 191,532 in
  2026). Download v1.0.44 23,264,990 B sha256 e2e65b57..., scan 0,
  rsync deployed live-verified title/module/version/zip/301/siblings.
  Stale download href 1.0.42 fixed to 1.0.44.
- Honest cuts: not measured per building; exact awning/bay/sign/
  painted-brick/mural placement needs browser Street View lane or
  the maintainer photos. Front facade only. QA: Huron Ave + Christina St eye
  level 1911/1955/2026.

## Gas stations + unique churches/schools/public/downtown (the maintainer 2026-12-25 12:45-12:49, v1.0.45-46)
- the maintainer: gas station models, churches unique to show respect,
  based on images if possible; priority churches/schools/public/
  downtown-historic over gas; principle "higher traffic = higher
  detail people will be paying attention to" recorded in
  replica-maps skill.
- site/gas-churches.js: 38 gas sites (35 OSM fuel + 3 documented
  historic: 1522 Military Standard Red Crown 1922, Sinclair 1858
  Water, Sinclair 1402 Lapeer) era forms curbside 1905/cottage
  1920s/oblong 1930s/porcelain 1946/canopy 1960s-70s/convenience
  1980s/modern; brand name+colours only from documented brand era
  (Speedway Marathon 1962-74, Petro-Canada 1980, Pioneer 1956,
  Circle K Sarnia 2015), earlier generic predecessor estimated,
  price pylons era/Canada cents-litre. Street View NOT viewed
  (generic lane), open typology + documented local forms.
- Churches 58 inventory, 55 modelled here (3 heroes skipped):
  denomination-true (Catholic twin tower/rose, Anglican stone
  Gothic, Orthodox onion domes, LDS spire, mainline/Baptist
  steeple, modern restrained), seeded unique material/roof/tower/
  glass/buttresses, own name sign, stained glow. Added documented
  PH missing from OSM: St Mary 1956, First Presbyterian 1895,
  Trinity Lutheran 1942. Era building year known else denom floor
  estimated. West under-named gap remains.
- Schools 8 unique (cupola pre-1960, window bands, portico, gym
  wing/playground postwar, flagpole); public buildings seeded
  portico/steps/cornice/flagpole; downtown historic gateway
  markers 1980+ x4 (352 storefronts already profiled v1.0.44).
- research-gas-churches.md, gas-churches-selftest ALL PASS (30),
  exhibit label 38, download v1.0.46 23,276,024 B sha256
  37d67b6e..., scan 0, rsync live-verified title/module sha match/
  version/zip/301/siblings 200. QA: 1522 Military 1925 vs 2026,
  First Presbyterian/Trinity/St Mary, Orthodox domes Sarnia,
  Speedway slider 1965 (Marathon) vs 2026, school playground.
- v1.0.47 church-form corrections from research: postwar Catholic
  modern campanile (not twin towers), Greek hemispherical dome
  restraint, Dunlop A-frame window; download 23,276,169 B sha256
  d9ef9a83..., scan 0, live-verified.

## Building lookup by name (the maintainer 2026-12-25 13:01, v1.0.48)
- the maintainer: "alow building look ups by name, like st mary church or
  port huron northern". Root gap: search only carried 676 generic
  named places; curated inventories in model modules were invisible
  (St Mary/First Presbyterian/Trinity Lutheran/PH Northern/McLaren
  all missed; "Northern" returned Sarnia streets).
- New site/building-lookup.js harvests at runtime (no forked table):
  public buildings 28, hospitals 5, heroes 23 placements, churches
  57, schools 8, bars 15, demolished 46, gas 38, historic districts
  4, bespoke 75, statues 6, docked ships 15, parks 95 named,
  facilities, POIs 194, flag sites, named places 676, LANDMARKS
  chips. Raw 1,355 -> merged 890 records (same place across modules
  merges within 600m curated/120m generic, richest pin wins;
  chain branches stay separate). Categories: church 62, school 14,
  college 7, hospital 7, bar 23, gas 38, demolished 46, park 89,
  landmark 96, restaurant 82, place 281, etc.
- address-search.js rich records: label/alias/historical-name/
  category/address-number matching, HS=High School, Saint=St,
  OSM "Presbysterian" typo folded, exact-phrase + building-over-
  street ranking, city-side hint, branch-preserving dedupe,
  city-only queries (Jeddo/Wadhams) fixed. Era annotation in
  results: era name worn in slider year, not-standing/demolished
  notes, category + address disambiguation. Arrival unchanged:
  street-side facing entrance. Placeholder invites building names.
- building-lookup-selftest.mjs ALL PASS (48): the maintainer examples +
  variants/PHN, historical names (Capitol, Port Huron Hospital,
  St Joseph Mercy, Hibye), branches, generic church/gas lists,
  era metadata, arrival outside/facing, address+intersection
  regression. address-search-selftest ALL PASS (603/603),
  era-labels 36 PASS, index module syntax OK.
- Download v1.0.48 23,283,269 B sha256 7ce52411..., scan 0
  (package + site private-leak), rsync deployed, live-verified
  title/version/building-lookup sha match/zip 200//porthuron 301/
  siblings 200. Expansion lane was staging-only (site untouched
  since 17:52 UTC); no editor collision. QA owed: the maintainer types
  St Mary / Northern on phone + era slider 1950 (Northern not
  standing) / 1900 (Capitol).

## Surrounding-area expansion LIVE (the maintainer 2026-12-25 12:17, v1.0.49)
- the maintainer: "Expand to fort gratiot and Jedho (i forgot spelling), and
  Wadhams" + "should be port huron and its surrounding aera".
  Bbox -82.485..-82.30 x 42.935..43.045 -> -82.65..-82.30 x
  42.89..43.17 (28.5x31.1 km, origin 43.0/-82.45 fixed, east edge
  unchanged). Covers Fort Gratiot, Jeddo, Wadhams, Lakeport/North
  Lakeport, Burtchville, Clyde, Kimball, Ruby, Smiths Creek,
  Sparlingville, North Street, Marysville, Port Huron Twp, Sarnia/
  Point Edward + south Canada to Corunna reach. Snapshot:
  snapshots/pre-expansion-2026-12-25/ (99 MB).
- Method: additive ring merge (map/expand_ring.py, corridor_package
  6), core records preserved verbatim (the maintainer-QA'd trees/doors/lamps
  not rebaked); builder bbox constants patched for future rebake.
  Concurrent client lane shipped v1.0.35-48 during the build and
  removed 572 east trees; expansion packaged as v1.0.49 on top.
- Counts before -> after: buildings 60,330 -> 88,187 (SEMCOG ring
  +18,343, 90% year-built; MS US fill +14,374 incl north quadkey
  030223032; Sarnia-south +462; MS-CA +258; 590 fringe outside-bbox
  dropped), addresses 44,584 -> 62,861, trees 63,507 -> 108,680
  (ring west canopy capped 44,727 at 14m town/28m rural, caps
  120/35 per chunk; east yard scatter +1,018 estimated), roads
  8,104 -> 13,658, street segments 8,089 -> 13,640, intersections
  2,677 -> 3,815, bridges 159 -> 257 (Wadhams Rd Black River bridge
  in), structures 530 -> 799, parks 153 -> 250 (Lakeport State Park
  documented 1938), furniture lamps 9,000 -> 12,000 (core protected
  + ring 3,000), blades 2,674 -> 3,812, traffic 10,599/8,082 ->
  20,083 nodes/13,628 edges, rail routes extended (Flint 29.9 km,
  Mt Clemens 15.8 km, CSX Sarnia 6.1 km), aerial 208 -> 960 chunks
  (NAIP west 640, SWOOP east land 180 + pure-lake water-tone
  composite, never black), DEM 1850x1100 -> 3500x2800 extent-exact.
- Renderer perf: aerial texture LRU (72 desktop/56 Deck/40 coarse)
  + nearest-first queue max 4 concurrent, furniture/signage 2 km
  tile culling, shoreline side test replaces x>2900 straight line,
  ring town chips/labels (2600 m radius), search cities + 80 ms
  debounce, traffic edge index sampled every 200 m (long rural
  mile-roads), ped centres ring towns. Labels 38 -> 45, tours 2->3
  (surrounding-area tour: Fort Gratiot/Lakeport SP/Jeddo/Wadhams
  bridge/Ruby/Smiths Creek/Marysville).
- Gates: winding 89,159/89,159 negative, roof/wall gate 100%
  (321,681/498,051 tris), personal-strip scan 0 (package + site),
  registration anchors verified (Jeddo Rd/Wildcat addresses at
  Jeddo centre, Lakeshore Rd at Lakeport, Wadhams Rd bridge at
  crossing), selftests PASS address-search (605/605)/trees/mobile/
  clearance/update-check/trains. BLUE WATER: world_map.gd extent
  constants + selftest DEM assert patched to new bbox (DEM sampling
  would have stretched silently); no BLUE WATER release forced.
- Deploy: zip 76,280,242 B sha256 2e775725..., old zips pruned
  (kept 1.0.48+1.0.49, remote 1.1G -> 206M), rsync --delete scoped
  PortHuron/, live-verified title/version 1.0.49/manifest bbox+
  counts/zip sha byte-identical/corner aerial 200/Jeddo+Wadhams
  search data//porthuron 301/siblings 200. Games registry
  tagline/description edited in argutus-games working tree but NOT
  deployed (that site has another lane's in-progress changes;
  rides their deploy).
- Honest cuts: NAIP extent assert sampled (href route 400s, direct
  f=image used); pure-lake NE chunks water-tone composite (Ontario
  shore east of bbox there); north-lake DEM ~176.7 m above water
  mask threshold (depth 0 cells, flood class + water plane cover);
  south Canada + east year-built unknown (ghost honestly); Jeddo
  elevator/depot extant status unverified; Mill Creek Trestle chip
  approximate; dem.bin 19.6 MB upfront; Deck/phone physical QA owed.
- the maintainer QA: Jeddo crossroads, Wadhams bridge valley, Lakeport
  State Park, Marysville riverfront, Fort Gratiot north shore,
  Ruby church, Smiths Creek, search a ring-town address, teleport
  tour across map (aerial LRU), Deck/phone load + chip strip.

## Canopy coverage matching (the maintainer 2026-12-25 14:22-14:25 EST)
- Orders: match canopy to aerial; Sarnia estimate from naked trees;
  tree size by age/era; father-in-law oral history heavier historic
  canopy; shared source export-ready (Arma/Ready or Not/BLUE WATER).
- Root cause: crowns ~4 m shrubs; rendered canopy 0.03-0.36% vs aerial
  4.8-10.2% by district. Fix canopy_match.py + canopy_adjust.py:
  refined west mask (grass-excluded, trunk-hit 92%), crown calibration
  + district/density boost, west infill +24,000 uncovered canopy,
  east naked branch-crown detection +15,000 estimated labelled.
  Total 108,680 -> 147,680 (perf cap 150k), 0 new surface violations.
- Coverage ratio rendered/aerial before -> after: PH core .076 -> .81,
  Fort Gratiot/Lakeport .010 -> .47, Sarnia core .017 -> .45 (est.
  target), Wadhams/Kimball/Marysville .024 -> .27, Jeddo rural
  .013 -> .14, Corunna .005 -> .20. Rural perf-capped, denominators
  include farms/lake/industrial; sample recall 45.6% precision 48.6%.
- Era age sizing: planting year + species growth/maturity/lifespan,
  decline/replacement, elm-era boost; oral-history label in About.
- Export-ready corridor trees.json field/coordinate metadata; skill
  updated. Rode live inside concurrent restaurants/landmarks lane
  v1.0.50 (live manifest 147,680 trees data_version 7c5356971960,
  title/zip/301 verified, scan 0); canopy-selftest ALL PASS.
- the maintainer QA: PH residential canopy vs aerial, Sarnia street summer
  crowns, era slider 1900 elm canopy vs 1980 dip vs today, Deck perf.

## Doors fidelity LIVE (the maintainer 2026-12-25 14:26 EST, v1.0.50)
- the maintainer: "doors clearly outlined based on street data. can you use
  google streetview for reference". Street View = reference-only law
  (look/notes/original geometry); generic lane cannot operate live
  browser, so SV NOT viewed this slice — open data carried it,
  per-building SV refinement queued browser lane/the maintainer photos.
- frontDir projects onto street SEGMENTS (was vertices; skewed
  diagonal fronts on long blocks). House doors: trim frame outline,
  era-colour panel, transom pre-1940/colonial, step, walkway to
  faced street; archetype door offset (estimated); interior entry
  anchor = exact visual door (doorBase).
- Generic entrances added civic/school/office/apartments/condo/
  hotel/health/government/leisure/library/college/industrial/
  warehouse/etc on street-facing footprint edge, double doors
  public kinds, frame+step+path. Commercial = storefront system;
  churches/public/heroes/bars/hospitals bespoke already.
- Audit doors-audit.py: T1 measured OSM entrances 18; house doors
  50,781 (T2 front/T3 offset); generic entrances 6,783 (T2);
  storefront-system 1,753. doors-selftest 6 PASS. Research
  research-doors.md.
- Coordinated concurrent landmarks lane (same v1.0.50 package);
  download bumped, scan 0, rsync deployed, live-verified title/
  version 1.0.50/door code in live index/zip 200//porthuron 301/
  siblings 200.
- QA owed: street-level house door+walkway, corner house front,
  school/civic double doors, enter-home at offset Foursquare door.

## Statues/landmarks + restaurants + Beards Hills (the maintainer 2026-12-25 14:20-14:21, v1.0.50)
- the maintainer: "and all statues and landmarks" + "the coney islands, all
  the different places cheap charlies was located" + "also extend
  the map to beardhills".
- Research: research-statues-landmarks-ring.md (26 major new + 2
  era-only + 31 markers; Jeddo/Wadhams/Clyde/Ruby/Kimball/Smiths
  Creek NO confirmed permanent memorial — negative finding, none
  invented), research-restaurants-famous.md,
  research-landmark-poi-audit.md.
- site/landmarks.js: 60 placements (Marysville vets/water tower,
  tunnel-explosion bronze worker, Fighting Yank, Calamity Sherman,
  cenotaph tablets, Nixon anchor, Chemical Valley memorial,
  Aamjiwnaang steles, Legacy cube, Point Edward range light/bell,
  Corunna cairn, Homage 1975-2005 + Sign No.9 era-only, 31 MI/ON
  markers) + Beards Hills overlook + DNR HQ. Beards Hills = Port
  Huron State Game Area, already inside v1.0.49 bbox; now named/
  signed/searchable, no bbox change needed.
- Dow Great Lakes Model resolved (1999 concrete basin, Centennial
  Park, not Point Edward) fixed in models-bespoke; Souls Memorial
  year corrected 2000->dedicated 2003. Rainbow Park 3 sculptures
  remain generic-labelled unresolved.
- site/restaurants.js: 34 bespoke, enterable interiors, era sign
  succession. All coneys in bbox: Mama Vicki downtown 1923- +
  north, Ted's south 1985- + north closed, Gratiot Blvd Marysville,
  Leo's Express c.2025; no Canadian coney found. Cheap Charlie's
  BOTH sites: 3990 24th 1980-2000, gap, 4495 24th 2005- ex-Chi-Chi's
  (Chi-Chi's sign pre-2005). Plus Palms Krystal 1936, Freighters,
  Quay brewing succession, HAC/Tio/Bootleggers, Raven, Junction
  Buoy 1937, Paddy Flaherty's, Tang's 1970, Olives->Dhillon's,
  Purdy's, Wadhams/Jeddo-area diners.
- Labels 45->48 (Beards Hills, Coney Island row, Cheap Charlie's).
  Building lookup harvests landmarks+restaurants (total 1,393).
- landmarks-restaurants-selftest ALL PASS (21), building-lookup
  ALL PASS (48). Download v1.0.50, scan 0.

## Utility poles/powerlines + streetlights + hanging signals (the maintainer 2026-12-25 15:10, v1.0.51)
- the maintainer: "add powerlines/utility poles, base it off of real life, and
  fix the streetlights to resesmlbe real life, with the hanging style
  signals".
- Measured: OSM Overpass power snapshot (historical/osm-power/,
  ODbL) 247 lines shipped (40/120/230 kV real voltages), 2,785
  pole/tower nodes; operator names dropped at bake. Derived: 27,542
  distribution poles along real street alignments (OSM maps no local
  distribution), 23,037 spans, downtown PH/Sarnia underground cores
  pole-free (estimated boundary). build_utility.py -> utility.json.
- Forms: wood pole/crossarms/insulators/transformers (~16%), sagging
  4-conductor wires; monopole + H-frame transmission; telegraph era
  1870-99 stacked crossarms; distribution 1900+, transmission 1930+.
- Streetlights era forms on same positions: gas lantern 1870-99,
  acorn globe 1900-54, cobra sodium 1955-2011, LED white 2012+,
  glow/pool colour per era. eraGroup gained until-window.
- Signals: hanging span-wire Michigan style (wood span poles, sag
  wire, hanger, tunnel visors + backplate) downtown + ~62% elsewhere
  (estimated split), mast-arm rest; lenses cycle unchanged.
- utility-selftest 18 PASS; labels 48->49; download v1.0.51
  76,959,668 B sha256 161408df...; scan 0; rsync deployed,
  live-verified title/version/utility.json/zip//porthuron 301/
  siblings 200. Street View not viewed (generic lane).
- QA owed: residential street poles/wires, downtown no poles,
  hanging signal junction, lamp eras 1880/1930/1980/2026 dusk,
  transmission corridor, Deck perf.

## Highrise unique textures (the maintainer 2026-12-25 15:10)
- the maintainer: "give the highrise buildings their own textures based on
  real life pictures". Research research-highrise-textures.md:
  written descriptions of pictures/operator/Wikipedia/SAH only, no
  photo downloaded/traced/shipped. Sarnia 16 highrises vs PH tallest
  slab 8 floors; colours without written source = estimated, the maintainer
  visual QA gate. Water towers excluded (structures lane).
- site/highrise-textures.js: 26 named towers own procedural canvas
  texture (Kenwick curve balconies, Seaway angled, First Sarnia
  concrete grid + Polysar->First Sarnia sign eras, Tricar glass-rail
  family, Derby brick, Drewlo slabs, Cargill silos sign modern only,
  Grandview senior slab, Bluewater View condo, Harrington Romanesque,
  Point Edward hotels), documented floor-count height shell over
  footprint (bake heights understate: Kenwick 3.2m), plain-text
  signage on longest edge, era gates + unknown-year ghost law.
  Generic tall >=15m allowlisted kinds seeded variant skins,
  hospital campuses excluded. Audited NOT duplicated: McMorran/
  courthouse/SC4 (heroes/public), hospitals (hospitals.js).
- Wired models-program integrator + building-lookup harvest
  (lookup 1393->1413, highrise category 26) + exhibit label 50
  "Two skylines, one river". highrise-selftest 11 PASS,
  building-lookup 48 PASS. Scan 0 (one false-positive phrase in
  hotel sign reworded mixed-case).
- Coordinated utility lane (v1.0.51) + concurrent v1.0.53 package
  carried module live; module sha live==local verified.
- QA owed: Kenwick/Seaway/First Sarnia from river, Front St 1967 vs
  1979 vs 2026, Grandview/Bluewater View, Cargill silos, Deck perf.

## Real-life textures program (the maintainer 2026-12-25 15:13, v1.0.53)
- the maintainer: "add real life textures and assets based on real life
  pictures and review picturs and such". Audit by attention:
  heroes/public/churches/hospitals/bars/restaurants/downtown/
  houses/highrises already textured; remaining flat stock =
  generic commercial/office/apartment/industrial slabs.
- site/real-textures.js: 9 original procedural canvas material
  patterns (brick x4, stucco, concrete panel, stone office, glass
  band, metal panel) from written picture review; 9,840 buildings
  >=60m2 skinned, era by kind+year, unknown-year present-only.
  No photo shipped/traced; Street View NOT viewed (no live
  browser), per-building SV refinement queued.
- research-real-textures.md; real-textures-selftest ALL PASS;
  download v1.0.53 76,970,253 B sha256 29331da5..., scan 0,
  rsync deployed, live-verified version/module sha match/zip 200/
  /porthuron 301/siblings 200. Coordinated on top of utility
  v1.0.51 + highrise v1.0.52.
- QA owed: generic retail/industrial/apartment street level,
  era slider pre/post built year, Deck perf.

## Harrington heyday (the maintainer 2026-12-25 15:41, v1.0.54)
- the maintainer: "the old hotel in port huron should look like a poping hotel in its heyday".
- heroes-models.js harrington(): era states heyday 1896-1949 (roof balustrade documented NRHP, striped awnings, flags, porch lamps/planters, doorman+bellhop+luggage cart, 10 guests, carriage pre-1915 -> early cars, lit windows, HARRINGTON HOTEL sign), decline 1950-85 (ROOMS BY WEEK, sparse), assisted living 1986-2016, shuttered 2017+ (boarded, CLOSED, faded). Documented: opened fanfare 1896, social/political hub, Edison/Ford 1914, Truman honeymoon 1919, Young Tom Edison guests 1940, decline 1950s-60s, weekly/monthly early 1980s, closed 2017 (NRHP/Wikipedia/marker/SAH). Activity placement estimated.
- building-interiors.js buildHarrington(): heyday carpet/palms/chandeliers/guests+staff/luggage/dining settings/ballroom orchestra+dancing sign; decline weekly/monthly sign; shuttered dust-sheeted + CLOSED 2017. Labels cite Truman etc.
- harrington-selftest.mjs ALL PASS (era states, absent pre-1896, interior tris). Download v1.0.54 76,973,541 B sha256 9c4ad495..., scan 0, rsync deployed, live-verified version/title/module/zip 200//porthuron 301/siblings 200.
- QA owed: Military St slider 1896/1919/1940/1965/2026, enter lobby heyday vs shuttered.

## Trump rally McMorran (the maintainer 2026-12-25 16:26, v1.0.55)
- the maintainer: "i want trump to show up in 2026 like he did in real life".
- Documented: Sun 25 Oct 2026 midterm rally, McMorran Place Arena
  701 McMorran Blvd, doors 11:30, remarks 3pm; first sitting-
  president visit to Port Huron/St Clair County (Times Herald/
  Free Press). Rogers/James on stage, Nicki Minaj surprise,
  podium "MAKE AMERICA GREAT AGAIN! PORT HURON, MICHIGAN",
  30-40 protesters. Crowd estimates conflict (~3k arena Free
  Press; ~6k arena+overflow; ~20k downtown city claim) — label
  reports all as reported. Research: research-trump-port-huron-2026.md.
- site/trump-rally-2026.js exterior rally-day scene 2026-only
  (plaza stage/podium/figure generic suit+red tie, guests,
  security, crowd+queues, barriers, motorcade SUVs, flags,
  small protest); building-interiors.js McMorran arena interior
  stage/podium/flags/floor crowd era==2026. Placement estimated.
- Exhibit label trump-rally-2026 (52 labels; concurrent
  port-huron-statement label carried in same package).
- trump-rally-selftest 9 PASS; download v1.0.55 76,979,668 B
  sha256 6a71b5ed..., scan 0, rsync deployed, live-verified
  version/module/title/zip 200/labels 52//porthuron 301/siblings 200.
- QA owed: McMorran 2026 exterior + enter arena; slider 2025 absent.

## Port Huron Statement exhibit (the maintainer 2026-12-25 16:27, live v1.0.55)
- the maintainer: "and the port huron statement needs to be a thing, even though
  i disagree" + monument included in map. Personal reaction private,
  NOT exhibit text; presentation neutral/factual, no endorsement or
  opposition.
- Research research-port-huron-statement.md: SDS first convention
  11-15 June 1962, FDR Camp UAW retreat, Lakeport (now Lakeport State
  Park south unit, NOT city limits), ~60 delegates, Hayden draft,
  adopted 15 June, ~25,700 words, participatory democracy; DNR
  acquired 1965-66; Michigan Historical Marker Site 732C unveiled
  Oct 2025 near site.
- Exhibit label 51 "The Port Huron Statement, 1962" documented,
  surrounding-area tour stop (8 stops), era scene landmarks.js form
  fdr1962 gated 1962 only (log bunkhouses, dining hall, FDR CAMP sign,
  delegate figures; layout estimated labelled) at marker site
  x -4077 z -13331; 2025+ green/gold markerMI monument stands there,
  absent before 2025.
- port-huron-statement-selftest 11 PASS. Coordinated Trump lane:
  their v1.0.55 package/deploy carried slice (labels 52 live); zip
  initially 404 live, rsync completed by this lane, zip 206 verified,
  version 1.0.55, /porthuron 301, siblings 200, package scan 0.
- QA owed: Lakeport slider 1962 scene vs 2026 marker, label/tour read.

## Street View + review-photo reference (the maintainer 2026-12-25, v1.0.56)
- Browser lane look-notes only (no imagery scraped/traced/shipped);
  priority by reviews Raven 3514, Cheap Charlie's 2784, Lakeside
  2516, Casey's 2247, Fort Gratiot Light 2196, Ted's 2057, Vintage
  1547, Lynch's 1477, Maritime 1326, Mama Vicki's 646; Sarnia
  Canatara 3325, Centennial 2015, Germain 754, Stones N Bones 586.
  Method in replica-maps skill; notes research-streetview-reference.md.
- Corrections: Sperry's brown ribbed upper/sloped parapet/cream base/
  white dimensional/poster cases/mint canopy/side SPERRY limestone
  (no marquee-bulb modern); McMorran Auditorium blank red-brown +
  white band green AUDITORIUM + glass ground; Casey's taupe stucco/
  white standing-seam hip awnings/red script/parking-front; Raven
  3-storey red brick/arched top/black awnings/Victorian storefront/
  teal-purple transom + interior book walls/mezzanine/Poe abstract;
  Vintage red-orange brick/glass block/black rooftop terrace;
  Wrigley 4-storey orange/grey/white panels/balconies/diagonal;
  Imperial buff striped/stepped/mint vitrolite/red band+doors/black
  marquee yellow bulbs/roof IMPERIAL (CAPITOL pre-1996); Grace rubble
  stone/slate/lancets/red awning; PH water tower pale spheroid slender
  legs lettering REMOVED unverified south side; Sarnia tower lettering
  removed (not Maps-listed, don't invent); Cheap Charlie's 4495 log
  lodge/river-rock chimney/green porch/teal sign/green pylon/deep
  parking; Ted's blue mansard/cream parapet red diamonds/ribbon
  windows/brick base/pylon; Marathon 1300 Military white/blue canopy
  brick piers; awnings black/red/mint/white hip mostly.
- Gaps honest: Water St, Kate's/Bella Bolla/Mama Vicki facades,
  schools, Lochiel not retail row, Front St Sarnia 2020 outdated.
- streetview-reference-selftest 15 PASS; heroes-batch2/bars/
  gas-churches/building-lookup PASS; landmarks-restaurants 2 stale
  count fails pre-existing (landmarks 61 vs 60, labels 52 vs 48 from
  Statement/Trump slices). Download v1.0.56 76,983,103 B sha256
  8e92f96b..., scan 0, rsync deployed, live-verified version/title/
  5 module sha match/zip 200//porthuron 301/siblings 200.
- QA owed: Sperry's Huron front, Raven Military + interior mezzanine,
  Imperial Christina, Cheap Charlie's 24th, Casey's parking front,
  Wrigley, PH water tower blank spheroid, Deck perf.

## Street View surroundings + interiors pass 2 (the maintainer 2026-12-26, v1.0.57)
- the maintainer: famous first, surroundings around them, insides+outsides
  like pictures, every visible building like Street View where
  possible spreading outward. Browser look-notes only; full notes
  research-streetview-surroundings.md.
- site/streetview-surroundings.js: 21 priority-place context sets
  (Raven gravel/boat yard/fire escape/tan garage/mural colors;
  Cheap M-25 setback/Birchwood across/Chase/Moran; Lakeside thin
  lot/cemetery opposite/shade sails blue poles/houses; Casey's
  river+condos NE; Fort Light lawn/red-roof keepers/Garfield
  houses/Coast Guard; Ted's strip neighbors plain-text/houses;
  Vintage Michigan/river front; Lynch's streetwall; Maritime
  era states; Mama Vicki light storefront+projecting sign;
  Sperry's Bella Bolla + SC4 sign; McMorran lawns/lots; Canatara
  wooded/Lake Chipican/animal farm; Centennial riverwalk/Maxwell
  utility+rail; Germain fenced fields/light poles; Stones hidden
  behind row/pub/mural pink-teal-yellow/alley; Imperial Christina
  row; Kate's Art Deco limestone/red door/pocket park; PHHS
  lawn/bus loop/houses; Elm school tan ribbon/Germain behind;
  Water St civic/lots) + 14 street-character segments (Huron
  streetwall/awnings/blade/banner lamps, Michigan river, Military/
  4th/Pine warehouse gravel boats, Wall/Court offices, 24th strip
  pole signs, Gratiot houses/cemetery, Christina/Lochiel painted
  brick/trees/string lights, Front park-apartment, residential
  porches/garages/poles, Quay riverfront), era-gated, ~73k tris.
- Interiors: Raven exposed brick/Edison bulbs; Cheap stone
  fireplace/beams/wood booths; Casey's blue walls/reclaimed bar/
  pipe footrail/chalkboard/pendants; Ted's tan booths (medium);
  Vintage long dark bar/brick wine wall; Lynch's wood pillars/
  brick; Stones black railings/taxidermy mounts; Imperial balcony
  already present (colors medium).
- Maritime Center verified: opened 2006, closed 2023, demolished
  Feb 2025 (Boatnerd/WGRT) — open 2006-22, closed 2023-24, vacant
  + Desmond Landing arch 2025+. Sperry's verified: Moviehouse
  closed Nov 2025, reopened SC4 Cinema at Sperry's Nov 2025;
  era label updated, Bella Bolla 309 Huron inside complex.
- WIRING BUG FOUND+FIXED: landmarks.js + restaurants.js were
  never loaded by index.html (served, never executed) — script
  tags added; 61 landmark placements + 34 restaurants now render.
- streetview-surroundings-selftest 21 PASS; download v1.0.57
  76,993,301 B sha256 3136ef56..., private scan 0, rsync deployed,
  live-verified version/title/module sha match/zip 200/
  /porthuron 301/siblings 200. Old zips 1.0.51-53 pruned.
- Gaps: interiors unverified Mama Vicki/Bella Bolla/Lakeside
  bathhouse/keeper house/Canatara barns/Germain arena; Ted booth
  + Imperial auditorium colors medium; every-building matching is
  spreading program not complete; surroundings offsets estimated.
- QA owed: Raven rear 4th St, Cheap across-24th context, Lakeside
  sails/cemetery, Maritime 2015 vs 2026, Sperry's SC4 sign, Kate's
  red door, Christina string lights dusk, Deck perf +73k tris.

## Church reference pass (the maintainer 2026-12-26, v1.0.58)
- the maintainer: church interiors close to real life if possible, exteriors
  from Street View/photos, tree positions from pictures, canopy %
  where no pictures, main traffic streets first then spread.
- Browser look-notes from PHOTOS (mobile pano would not open; Tier 1
  pano verification queued). Notes research-churches-streetview.md.
- Identity: Holy Trinity Parish PH = St Mary+St Joseph+St Stephen,
  no separate building; Holy Trinity Ukrainian Sarnia separate,
  permanently closed (closed state 2015+, estimate year); no St John
  Evangelist in PH proper (Allenton ring; Pine = St John's UCC);
  Dunlop Central United 757 Rosedale; Central United George/Brock
  no photos, amalgamation to verify, canopy estimated.
- site/churches-reference.js: 18 churches (Tier1 main streets 9:
  Colonial Woods cupola+west/north tree belt, St John's UCC green
  spire trees sides centre clear, Our Lady buff/green copper spire
  evergreen+red maple, St Andrew's clock/red doors/tri glass oak
  left only, Holy Trinity Ukr cream 3 copper onion domes closed,
  Demetrios low brick NO dome blue spruce centre front, LDS tan oak
  left no cross, Dunlop A-frame exterior GAP canopy est, St George
  yellow/teal round glass/red doors; Tier2 First Pres dark spire
  tree front-right, Grace crenellated/red awning/maple entry,
  St Joseph twin octagonal red caps/rose, Trinity Lutheran parapet
  evergreen left, Central United GAP, River City charcoal warehouse;
  Tier3 St Mary low tan no spire slot grid statue garden spruce
  left, St Stephen slender spire/A-frame pos estimated, Allenton
  white stucco pos estimated). Full bespoke replaces generic seeded;
  heroes accent+trees, no duplicate nave. 19 picture trees, ~10k tris.
- Interiors enterable (building-interiors church variants, 18):
  photo-noted Colonial stone chancel/wood cross, OLM star vault/dark
  pews, Holy Trinity pale-green dome/iconostasis, Demetrios
  iconostasis/red aisle, Dunlop A-frame brick/red platform,
  St George iconostasis, First Pres blue carpet/oak pews, Grace
  hammerbeam/red aisle/organ, St Joseph coffered barrel/apse,
  Trinity blue triple lancet/white altar, River City stage/chairs,
  St Stephen stone sanctuary. GAP archetype labelled estimated:
  St John's UCC, St Andrew's nave, LDS, Central United, St Mary,
  Allenton.
- churches-reference-selftest 40 PASS; download v1.0.58 77,002,198 B
  sha256 bf320d54..., private scan 0, rsync deployed, live-verified
  version/title/module sha match/zip 200//porthuron 301/siblings 200.
- QA owed: Tier1 pano verification, Colonial cupola/belt, Demetrios
  spruce/no dome, St Andrew's oak/clock, Holy Trinity closed domes,
  enter Colonial/OLM/Demetrios/Dunlop/River City, Deck perf.

## Schools + public reference pass (the maintainer 2026-12-26, v1.0.59)
- Photo look-notes, date confidence low, gaps honest.
  Notes research-schools-public-streetview.md.
- Identity: SCITS closed, St Clair Secondary closed separate,
  Great Lakes Secondary opened Sept 2016 Murphy Rd; Alexander
  Mackenzie closed 2014 students to Northern (pos/opening est);
  library main 210 McMorran NOT Carnegie (museum 1115 6th);
  Federal permanently-closed listing flag era unverified;
  arena RBC Centre era name 2009-15.
- site/schools-public-reference.js: 26 records (14 schools,
  12 public), accent over public-buildings massing, full only
  Mackenzie + Fire Station 3 (1914 Sanborn, addr-index coords).
  PHHS tan/buff curved glass rotunda canopy 8-12 interior GAP;
  Northern facade GAP campus fields 12-18; SC4 red-brick historic
  18-25 + Fieldhouse blank gym 5-10; GLSS green-grey/red Wolfpack
  mature Murphy row 18-24; NCIVS exterior GAP library orange/green;
  Lambton dark/blue gym blue-white 8-14; elementary typology
  verify closures/amalgamations. McMorran blank/gold medallion/
  plaza 5-10; Courthouse facade GAP; Federal limestone pediment/
  columns/tree front; City Hall PH fins/glass/obelisk; Library
  buff horizontal; Carnegie limestone portico; fire brick bays/
  apron no trees Station1 1400 10th Station3 1914 Sanborn;
  Sarnia City Hall bronze ribbon/fountain; arena grey/vast lots
  3-7 Sting rink; police/post/water GAP typology only.
- Interiors sp- variants (10): NCIVS library, Lambton gym, arena
  rink, fire bay, library/civic/classroom GAP labelled.
- schools-public-selftest 52 PASS, ~16.6k tris. Download v1.0.59
  77,009,911 B sha256 f9c76741..., scan 0, rsync deployed,
  live-verified version/title/module sha match/zip 200/
  /porthuron 301/siblings 200. Old zips 1.0.54-56 pruned.
- QA owed: PHHS rotunda, GLSS Murphy row/Wolfpack, SCITS/Mackenzie
  closed states, library vs Carnegie, fire aprons, arena sign eras,
  enter NCIVS/Lambton gym/arena, Deck perf.

## Bus stops + stations (the maintainer 2026-12-26, v1.0.60)
- Measured GTFS: BWAT 296 stops in bbox (12 routes), Sarnia
  Transit 366 (18 routes), total 662 modeled, 30 route lines.
  data/transit.json; notes research-transit-stops.md.
- Shelters 19 named in BWAT GTFS (measured); Sarnia feed no
  shelter flag — sign+bench, gap honest. Benches route-rich.
- Terminals bespoke: BWAT Downtown Transfer 720 McMorran
  (Dec 2015, island+2 buildings; Quay St predecessor est),
  Sarnia Downtown/Northgate/Clearwater (27 May 2024, 8 bays).
- Era: PH streetcar 1866-1930 subset derived, bus 1927-67,
  1968-75 hiatus ABSENT, BWAT 1976+; Sarnia street railway
  1875-1931, bus 1932+. Route ribbons modern only.
- transit-selftest 18 PASS. Download v1.0.60 77,055,796 B
  sha256 df2bf35a..., scan 0, rsync deployed, live-verified
  version/title/module sha/zip 200/301/siblings 200.
- QA owed: Transfer Center island, a shelter stop, Clearwater,
  slider 1900 streetcar/1970 hiatus/2026, Deck perf 662 stops.

## Historic Victorian homes (the maintainer 2026-12-26, v1.0.61)
- Picture/Street View look-notes, exterior street-visible private,
  interiors GAP except Lawrence public gallery generic.
  Notes research-victorian-homes.md.
- site/victorian-homes.js: 13 records, 5 heroes, 7 variants,
  2 labelled district templates, 20 picture trees, ~31.6k tris.
  Castle/Thomson 1719 Military stone Richardsonian round turret
  conical cap NO wraparound porch elevated lawn (from 1890 est);
  Jenkinson 1820 Military deep green/teal cream burgundy turret
  wraparound spindle porch (1895 est); Wilbur Davidson 1707
  Military white/cream red/blue twin-gable Eastlake NOT stone
  (1890); Court St brick turret exact address GAP — template
  labelled estimated, 816 Court NOT assigned; Lawrence 127
  Christina red brick cream turret veranda accent over hero (1892).
- Variants: 1229 7th tan wraparound (1896), 1215 8th, 1623
  Military, 1905/1906 Military, 831/819 Court — painted trim,
  iron fences, spindle porches; years est except 1229.
  James Davidson/Secory identity GAP unlabelled; Pine Grove stone
  turret address GAP template estimated.
- Streetscapes: Military mansion row deep setbacks/lawns/fences/
  mature trees vs Olde Town Court tight porches/iron fences.
  Era paint whitewash 1945-84 painted stock (est), stone/brick
  never painted. Lookup harvest +12 historic house (Lawrence
  merges hero), total 1426.
- victorian-homes-selftest 68 PASS, building-lookup 48 PASS.
  Download v1.0.61 77,062,369 B sha256 c381aebf..., scan 0,
  rsync deployed, live-verified version/title/module sha match/
  zip 200//porthuron 301/siblings 200. Old zip 1.0.57 pruned.
- QA owed: Castle turret/lawn from Military, Jenkinson teal/
  spindle porch, Davidson twin gables, Court template label,
  Lawrence veranda, mansion row vs Olde Town, Deck perf.

## KOA cabins (the maintainer 2026-12-26, v1.0.62)
- Review-page picture look-notes only, notes research-koa-cabins.md.
  Port Huron KOA Resort 5111 Lapeer Rd Kimball, 1946 reviews.
- site/koa-cabins.js: 146 MEASURED baked OSM cabin footprints
  skinned; family by footprint length estimated: 134 rustic log
  (cedar-shake steep gable, honey logs/chinking, deep porch log
  posts, swing, picnic; interior knotty pine double+bunks no
  bath/kitchen, bathhouse nearby) + 12 deluxe patio (gray-brown
  siding, white trim, red fascia, clerestory, raised deck/lattice,
  red paver patio, fire ring, pad; interior kitchen/bath/bedroom/
  loft probable labelled).
- Layout estimated: Lacey Ave entrance sign, pool, mini golf,
  playground/jumping pillow, Trading Post western false front,
  Sawmill City sluice (boundary uncertain), bathhouse, RV loops
  angled pads. Trees dappled shade gaps roads/pool, denser
  south/east belts, evergreen shrubs, oak between deluxe.
- Era modern gate 2000 estimated (founding unverified). Lookup
  harvest +1 campground. koa-cabins-selftest 15 PASS,
  building-lookup 48 PASS. Download v1.0.62 77,070,045 B sha256
  9cda41a1..., scan 0, rsync deployed, live-verified version/
  title/module sha match/zip 200//porthuron 301/siblings 200.
  Old zip 1.0.58 pruned.
- QA owed: rustic porch swing, deluxe deck/patio, Trading Post,
  pool/mini golf, slider 1990 absent vs 2026, Deck perf.

## Real weather data (the maintainer 2026-12-26, v1.0.64)
- the maintainer: "use real weather data for data in the simulation too".
  NOAA GHCN-Daily free .dly ingested, builder build_weather.py,
  raw historical/weather-ghcn/, notes research-weather-real-data.md.
- Stations: Port Huron USC00206680 1933-2026 primary; Sarnia x5,
  Jeddo 1891-1920, Forest ON 1924-, Wyoming ON 1871-1907 gap-fill
  (missing fields only, station cited per day in UI).
- 51,383 documented days 1871-01-01..2026-12-24, 136 full years,
  every year 1933-2025 >=300 days. site/data/weather/<decade>.json
  lazy-loaded by era year (~130KB/decade) + meta.json extremes.
- Auto mode uses documented record for era date when one exists:
  high/low/precip/snow/gust/WT fog-thunder-hail-highwind, calendar
  date record flags, snow depth drives ground cover. No record
  (pre-1871/gaps) = ERA5 normals estimate, labelled estimated.
- Extremes: 41.1C 1918-08-06 Jeddo (PH 39.4C 1936-07-09),
  -31.7C 1918-02-05 Jeddo (PH -28.3C 1994-01-19), 100.8mm
  1996-09-07, snow 559mm 1937-11-21 as recorded, pack 584mm
  2000-12-13. Jeddo 1912 SNWD >1200mm dropped as unit errors.
- weather-selftest 14 PASS, seasons-weather 121 PASS. Download
  v1.0.64 77,514,261 B sha256 c5b362b3..., scan 0, rsync deployed
  (tornado lane v1.0.63 carried), live-verified version/title/
  module sha match/weather data 200/zip 206//porthuron 301/
  siblings 200.
- QA owed: era 1936 Jul 9 heat readout, 1994 Jan 19 cold,
  winter snow-depth ground, 1850 estimate label, Deck perf.

## 1953 F4 tornado + real weather data (the maintainer 2026-12-26, v1.0.63/64)
- Verified: Thu 21 May 1953 F4, Smiths Creek 4:21pm -> south Port
  Huron (2 killed, 68 injured, ~400 homes damaged/destroyed) ->
  river -> downtown Sarnia 5:45pm (~100 commercial + 150 homes,
  Vendome/Taylor upper floors lost, old Imperial auditorium
  collapsed, later demolished; N of present theatre). Total 7/117.
  Damage $ conflicts flagged. June 8 1953 F4 passed ~11mi away,
  not a city strike. Notes research-tornado-1953.md.
- site/tornado-1953.js: 1953 damage along documented swath
  (damaged/roofless houses, debris, fallen trees, snapped poles,
  Christina/Front commercial, memorial plaque), 1954-55 recovery
  (scaffolds/tarps/less debris), 1956+ absent/healed. Placement
  estimated inside documented path, no deaths depicted.
- REAL WEATHER: site/weather-daily.js bundles NOAA GHCN-Daily
  USC00206680 PORT HURON 1933-2026 (33k+ days, build_weather_daily.py);
  actual-day mode documented where record exists, estimated fallback
  pre-1933/missing. 21 May 1953: TMAX 23.3C TMIN 13.3C PRCP 14.5mm
  WT11 damaging-wind flag.
- Labels 52->53 tornado-1953. tornado-1953-selftest 17 PASS,
  seasons-weather 121 PASS. Packaged 1.0.63 scan 0; concurrent lane
  carried live inside 1.0.64, module sha live==local, zip 200,
  /porthuron 301, siblings 200.
- QA owed: slider 1952/1953/1954/1956 south PH + Christina St,
  actual-day weather May 21 1953, Deck perf.

## 7th Street swing bridge predecessor (the maintainer 2026-12-26, v1.0.65/66)
- the maintainer: "apparently 7th street had a suspension bridge that swung
  sideways?" Verdict: swung sideways YES, suspension NO. Pre-1932
  bridge was a Warren through-truss SWING span rotating horizontally
  on a center pivot pier (HistoricBridges construction gallery,
  "removal of the Warren truss swing bridge", City of Port Huron
  photos). Bridge at site c.1875; 1928 at least 50yo, horse-and-buggy
  narrow (two autos barely pass); closed 22 July 1931, demolished;
  Waddell bascule accepted July 1932 (NBI 1933 conflict labelled).
  c.1875 span = same truss? Unestablished, flagged. Suspension
  memory likely Military bowstring swing / Caswell Pine River
  footbridge. Notes research-7th-street-swing-bridge.md.
- Implemented in site/index.html buildSeventhSwing: 56m Warren
  through truss (polygonal top chord, estimated dims), timber plank
  deck, outside sidewalks, center pivot pier + fender piles, rest
  piers, approach decks, tender shanty (position estimated), gates/
  lamps shared logic. Era c.1875-1931 swing, 1932+ bascule, absent
  before c.1875. Animation: boat-triggered angle maps to ~90deg yaw
  sideways; traffic queues same signal; sim boats offset to side
  channel past pivot pier in swing era; walk deck closed, gap open.
- Label seventh-swing-bridge (54th; concurrent lane ->55). Selftest
  seventh-swing-selftest.mjs 19 PASS. Packaged v1.0.65 scan 0
  (77,517,325 B sha256 28a6285f...), rsync deployed; concurrent lane
  carried live inside v1.0.66, live index sha == local, swing code
  live, labels live, zip 200, /porthuron 301, siblings 200.
- QA owed: slider 1870 absent / 1900 swing closed+open sideways /
  1931 / 1932 bascule, boat passing side channel, walk deck, Deck.

## 909 Bancroft roofless + backyard tents (the maintainer's mother, v1.0.66)
- the maintainer verbatim: 909 Bancroft "(per my mother) lost its roof in
  that storm", "the roof went across the street and down a
  house", "people had to live in tents in the back yards".
  Credit the maintainer's mother family oral history via the maintainer 2026-12-26;
  research-tornado-1953.md section; label bancroft-909-tornado
  oral-history (labels 55 with bridge lane's seventh-swing).
- 909 Bancroft (1547,4043, 1918, 8.3x10.7m): generic excluded,
  tornado-1953.js builds all eras 1918+; 1953 roofless broken
  rafters/debris + displaced roof across street/down a house
  (1567,4067, direction estimated) + backyard tent; 1954 tarp/
  scaffold/tent; 1955 re-roofing; 1956+ healed intact.
- Multiple roofless houses in path: census 48 roofless, 36
  backyard tents, 17 displaced roofs in 1953 dressing along
  documented swath (placement estimated), recovery 9/18/0.
- tornado-1953-selftest 25 PASS. Download v1.0.66 77,519,640 B
  sha256 f55e2def..., private-leak scan 0, rsync deployed,
  live-verified version/title/module sha match/zip 206/
  /porthuron 301/root+games 200. Old zips 1.0.62/63 pruned.
- QA owed: teleport 909 Bancroft slider 1952/53/54/55/56,
  roof across street, backyard tent, Deck perf.

## Bridges era audit (the maintainer, v1.0.67)
- the maintainer verbatim: "make sure the correct bridges are modeled for the
  correct era". Audit found Military/10th/GTW/PM heroes vanished
  before current spans; all 257 generic decks showed in 1850; PM Abt
  locked raised in all eras; Wadhams only 2010 form.
- Predecessors implemented site/index.html: Military 1850-54 wooden
  windlass draw (1833, destroyed 1854) -> timber bowstring swing
  1855-84 est. -> iron Pratt swing 1885-1913 est. -> 1914 Strauss
  double-leaf ornate railing/wooden walkways -> 1991. 10th pin swing
  1898-1957 -> 1958 bascule. GTW 1859 iron swing -> 1929 Scherzer.
  PM 1898 swing -> 1931 Abt, locked raised 1975+ only (1980 conflict
  labelled), demolished 2023 absent. 7th Warren swing kept. Blue
  Water 1938/1997 kept. Swings rotate sideways, boats side channel.
- Wadhams four: wooden est. -> Pratt west alignment est. -> 1939
  girder -> 2010 generic. Generic decks era buckets: documented
  I-94 Black River 1950, Christina 1951, 402 1953/1982, I-94 1964,
  Wadhams 2010; class estimates otherwise, timber colour pre-1900.
- Notes research-bridges-era-audit.md, label bridges-correct-era
  (56), bridges-era-selftest 37 PASS, seventh-swing 19 PASS,
  bridge-walk ALL PASS. Download v1.0.67 77,524,709 B sha256
  c61a0b82..., scan 0, rsync deployed, live-verified version/index
  sha match/labels 56/zip 206//porthuron 301/root+games 200.
  Old zip 1.0.64 pruned.
- QA owed: Military slider 1850/1870/1900/1950/2026, 10th 1920 swing,
  GTW 1900, PM 1960 operating vs 1990 locked vs 2026 absent,
  Wadhams 1880/1920/1960/2026, generic decks 1850 vs 2026, Deck.

## Plaza-expansion demolished neighborhood (the maintainer, v1.0.68)
- the maintainer verbatim: reconstruct buildings torn down to expand Blue Water Bridge that never happened.
- Documented footprint Hancock north / 10th east / Pine Grove south-west; census 129 residences + 30 businesses + 1 church = 160. Acquisition 2005, vacant by 2011, original full plaza unbuilt; later reduced phases resumed 2020s.
- site/plaza-demolished.js: full neighborhood through 2004, thinning 2005-2012, foundations/plaque after; placement/forms estimated archetypes, no invented business names. Named Free Methodist church 10th/Elmwood moved 2010; E.C. Williams duplex saved exception; Holiday Inn/Quality Inn not demolished excluded.
- Notes research-plaza-demolished.md, label plaza-demolished-neighborhood (57), selftest 8 PASS, download v1.0.68 77,527,553 B sha256 39efa5c6..., scan 0.
- QA owed: slider 2004/2008/2013/2026 west of 10th, church, Williams house, Deck perf.

## Tunnels: car under bridge roads + rail under river (the maintainer, v1.0.69, live in v1.0.70)
- the maintainer verbatim: "the blue water bridge tunnel isnt in the map yet",
  correction "the tunnel under the bridge for cars is what i meant,
  its just under the bridge roads", addendum "the rail under the
  river too for the train also shoudl exist".
- Car: Pine Grove Ave under Blue Water Bridge plaza embankment
  (1123,233), alignment from streets.json. 1938-91 I-beam girder
  overpass open sides; early-1990s wider embankment (documented)
  = tunnel, switch est. 1992, length ~235 m est. Ribbed ceiling,
  lights, walls, sidewalk, portals, signs; drivable/walkable.
  Utility/pedestrian plaza tunnels documented, staff-only, noted
  not modelled.
- Rail: St. Clair Tunnel both bores. 1891 bore 1,836 m/6.05 m,
  limestone portals 42x11 m, 1890 date stone, catenary 1908-58,
  sealed 1994+ plug/fence; new bore 1994 1,868 m/8.4 m ~27 m
  north, Tellier signs 2004+; construction 1889-90; approach
  cuts/signals/fan house; mid-river museum marker.
- Traffic fix: trains previously rode surface across river; now
  hidden between portals, approach dip -13 m, pre-1994 offset
  27 m south into old bore; track hidden/dipped likewise.
- Notes research-tunnels.md; labels pine-grove-car-tunnel +
  st-clair-rail-tunnel (59); lookup aliases both; tunnels-
  selftest 36 PASS. Packaged v1.0.69 scan 0 (77,535,299 B
  sha256 e5c93906...); rsync raced concurrent lane, carried
  live inside v1.0.70, live tunnels.js sha == local, labels 59,
  zip 206, /porthuron 301, root/games 200.
- QA owed: drive/walk Pine Grove tunnel 1950 vs 2026, rail
  portals 1890/1930/2026, train vanish/surface, sealed old
  portal, Deck perf.

## Highway modeled road fix (the maintainer screenshot QA, v1.0.70)
- the maintainer verbatim: "this highway isnt right, its only on the aerial
  not the modeled road" (near 2321 Pine Grove, plaza approaches).
- Root cause: traffic bridge flag covers elevated approach/plaza/
  viaduct segments with no generic deck; ribbon loop skipped all
  bridge-flagged segments -> aerial-only highway. 216 bridge-flagged
  segments, 43 motorway near plaza (5.6 km).
- Fix site/index.html: bridge-flagged segments render modeled ribbon
  on traffic elevation profile (surface+markings), generic deck below
  = structure; only parametric Blue Water hero span skips (7 segs);
  no sidewalk/curb/verge on elevated decks. Shader: dashed divider
  for 2-lane oneway freeway, edge lines left-yellow/right-white,
  weathered concrete darkened so modeled road reads modeled.
- highway-modeled-selftest.mjs 8 PASS. Download v1.0.70 77,535,652 B
  sha256 cad5e5e4..., scan 0, rsync deployed, live version 1.0.70,
  index sha live==local cd905c00..., zip 206, /porthuron 301,
  root/games 200. Old zip 1.0.65 pruned. Concurrent tunnels/plaza
  lanes carried (1.0.68/69 underneath).
- QA owed: the maintainer re-screenshot same Pine Grove/plaza view, freeway
  divider/edge lines, Deck perf.

## Bridge approach wonky fix (the maintainer screenshot QA, v1.0.71)
- the maintainer verbatim: "the bridge looks wonky too" (near 1012 State St,
  plaza approaches: pale wide slabs beside dark carriageways, ramps
  merging wonky).
- Root causes: hero deckStrip ran full plaza/highway chain drawing
  duplicate slab beside real ramp ribbons; generic deck fixed 12.5m
  motorway width regardless lanes; road ribbon motorway 14.6m for
  2 lanes; flat barrier strips; floating slabs no embankment.
- Fix: hero deck only where genuinely elevated (>2.4m, |s|>480),
  vertical parapets, darker asphalt; generic deck + ribbon widths
  by lane count; concrete parapets motorway/link/trunk; embankment
  skirts where deck low (<7m).
- bridge-approach-selftest 7 PASS, highway 8, bridges-era 37.
  Download v1.0.71 77,536,378 B sha256 906197b0..., scan 0,
  rsync deployed, live version 1.0.71 index sha live==local
  91a3be67..., zip 200, /porthuron 301, root/games 200.
- QA owed: the maintainer re-screenshot same plaza view, Deck perf.

## Vegetation hide toggle (the maintainer, v1.0.72, concurrent underwater lane carried)
- the maintainer verbatim: "allow the time machine to hide trees and bushes and such".
- Toggle: "Trees & bushes" checkbox in era/sliders panel (mobile/Deck),
  T key, Deck D-pad up; persisted localStorage phtm-veg-hidden;
  ?veg=0/1 URL wins; share link carries veg state.
- Hides: 147,680 instanced canopy (cullTiles eraVisible, no draw),
  pre-settlement forest, landmark oaks (era gate respected),
  picture trees/shrubs via veg sub-batch registry in churches/
  koa/schools/streetview-surroundings/victorian/hospitals modules,
  yard hedge/flower-bed/vegetable-garden/planter/sugarBush name scan,
  Griswold hedge. Era-hidden veg stays hidden on show.
- Perf: hidden canopy skipped in draw + era matrix recompute skipped
  while hidden, forced recompute on show.
- Honest cut: inline greenery merged into other bespoke batches
  (some landscaping in heroes/landmarks/etc.) not separately hideable.
- vegetation-toggle-selftest 33 PASS. Packaged v1.0.72 scan 0;
  concurrent underwater/embankment lane edited index.html + packaged
  same version mid-deploy; final tree carries both, live index sha
  == local 0c437c69..., module shas live==local, zip 200
  77,539,720 B sha256 1c002257..., /porthuron 301, root/games 200.
- QA owed: the maintainer toggle T / checkbox / Deck D-pad, slider era while
  hidden then show, Deck perf hidden vs shown.

## Flooded houses / embankment fix (the maintainer 2026-12-26, v1.0.72)
- the maintainer verbatim: houses underwater/flooded, below water level
  behind an embankment; BLUE WATER disruption exception preserved.
- Audit: 2,105 buildings in water polys, 802 (561 houses) below
  covering sheet. Root cause: clipped lake/river rings close with
  chord across land; interior-median surfY put Lake Huron sheet
  +3.93m. 73 buildings centroid below +0.12 (Point Edward/Canatara
  -0.1 flat, Bright's Grove -1.0).
- Fix renderer only, BLUE WATER/shared corridor untouched: flat
  pond own level (350), large clipped main = datum sheet (17),
  flow = low percentile (87); shallow shore clamps dry +0.18;
  embankment crest +0.55 with cap, 195 segs where low buildings
  behind shore; dry pads 96 low + basin-overlap buildings, wall
  base above sheet; walk surface dry clamp.
- flooded-houses-selftest ALL PASS (0 below sheet), waterline ALL
  PASS. Download v1.0.72 77,539,720 B sha256 1c002257..., scan 0,
  rsync deployed, live index sha == local, version/zip/301/
  siblings verified. Old zips 1.0.68-70 pruned.
- QA owed: Point Edward/Canatara/Bright's Grove shore houses dry,
  embankment crest, Black River, inland pond, Deck perf.

## Sam-form trees integration (the maintainer approved Sam trees in games, v1.0.73)
- Simplified Sam batch-1 form language (tiered pine, broad oak, rounded
  maple, 3-stem birch, droop willow, tall cottonwood) as merged
  trunk+canopy-cluster geometry in site/index.html SP_GEO, normalised to
  the exact old cone/blob unit envelope (radius 1.000, top 1.12 pine /
  1.50 round, node geometry audit ALL PASS) so aerial canopy footprint,
  top height, era scaling/thinning, veg toggle unchanged. Direct Sam
  GLBs not used (4.8-13.7x tri budget at 147,680 instances, assessment
  ~/workspace/sam-trees-games-assessment.md).
- Species-split 1km tiles (was pine/round), mesh userData.species/isPine;
  seasons-weather.js pine/species from tag (geometry fallback kept),
  fall recolour now true species not hashed mix. Birch stems separate
  pale mesh, no instance colour (white bark year-round).
- Tris 72.9 -> 66.2/instance (-9%); visible tree tris desktop median
  707k -> 641k, coarse 187k -> 167k (data simulation). Tree draw calls
  desktop median 54 -> 140, coarse 22 -> 60 (species split + birch stems).
- Selftests: sam-trees (new) ALL PASS, trees/canopy/seasons (121)/
  vegetation-toggle (33) PASS. Before/after summer/fall/winter renders
  ~/workspace/sam-trees-integration/ (standalone exact-geometry proof;
  full-diorama headless renderer crashes in this env, same as prior
  lanes -- the maintainer street-level + Deck/phone frame check owed).
- Download v1.0.73 77,541,287 B sha256 22bf7201..., scan 0, rsync
  deployed, live index/seasons sha == local, version/zip 206/
  /porthuron 301/root+games 200. Old zip 1.0.71 pruned.
- QA owed: the maintainer street-level look summer/fall/winter (fall colours now
  per true species), birch stems, era slider thinning, T toggle, Deck
  perf (draw calls up, tris down). Pre-settlement forest + landmark/
  yard trees unchanged. Phase 2 near-tier Sam GLBs held per assessment.

## Memorial Stadium (the maintainer 2026-12-26, v1.0.74 carried into v1.0.75)
- the maintainer verbatim: "is memorial stadium modeled?" Answer was no
  bespoke (gap note only); now modelled site/memorial-stadium.js.
- Documented: selected 12 Apr 1945 WWII memorial, first PHHS game
  Sept 1946, 5,000 seats + field house (5,500 later, conflict
  labelled), lighted, 27 ac, quarter-mile track, tennis, 4+4
  diamonds present-day count, Memorial Wall south field-house wall
  (panel modelled, no names shipped), rededicated 9 Nov 1984.
  860 24th St x-179 z2840. Court St pool gate 1965 estimated
  (bracketed pre-1972, not 1946).
- 1945 construction state, absent before; grandstand/press box/
  scoreboard/lights/diamond phasing/trees estimated labelled.
  Searchable Memorial Stadium/Recreation Park; label 60.
- memorial-stadium-selftest 24 PASS, building-lookup 48 PASS.
  Download v1.0.74 77,547,351 B sha256 b86f9029..., scan 0;
  concurrent lane carried into live v1.0.75, module sha live==local
  63e76c88..., /porthuron 301, root/games 200.
- QA owed: grandstand from 24th St, Memorial Wall, slider
  1944/1945/1946/2026, Deck perf. Street View pano refinement queued.

## Fast food signage (the maintainer 2026-12-26, v1.0.75)
- 75 named fast-food POIs (measured index coords) dressed in
  site/fast-food.js: 53 freestanding (fascia plain-text name, pylon,
  drive-thru wrap/menu island/speaker/pickup, parking, dumpster,
  shrubs), 17 in-line fascia-only, 5 ice-cream (A&W/DQ service
  windows + patio). Plain-text names, colour families, NO copied
  logos. Era gates chain-era estimates; 1960 census 5, 2026 75.
  Culver's/Chick-fil-A not in POI layer (gap). Coneys distinct,
  already bespoke. Lookup harvest +75. Selftest 15 PASS.
- Download v1.0.75 77,552,651 B sha256 4222b50a..., scan 0, rsync
  deployed, live version/title/fast-food sha == local, zip 206,
  /porthuron 301, root+games 200. Old zip 1.0.73 pruned.
- QA owed: the maintainer eye-level 24th McDonald's, Pine Grove BK, Exmouth
  A&W patio, London Rd Wendy's, slider 1960/2026, Deck perf.

## Tree density fix (the maintainer 2026-12-26 "a lot of trees are missing", v1.0.76)
- Audit: disc-claim ratios (core .81, Sarnia .45 est, rural .14-.47)
  overstated visual canopy. Two renderer shrinkages: (1) seeded era
  age curve scaled OBSERVED 2026 trees to mean g^2=0.658 crown area;
  (2) Sam-form cluster geometry fills ~60-70% of assumed disc.
  Effective visual ~43% of aerial core, ~6-20% rural. the maintainer right.
  Also mobile LOD cut 45% of trees, cull radius 3.0km desktop /
  1.9km coarse vs buildings 4.2km.
- Fix renderer-only (expansion-proof, no trees.json change, picture
  positions/gaps untouched): era growth anchored per-tree to its
  2026 size (2026 = full observed crown/height, past relative,
  1950 area factor 0.547, elm boost kept); species crown-fill XZ
  calibration (oak 1.25->1.42, maple 1.05->1.28, cottonwood
  1.15->1.45, birch .7->.84, pine .8->.84, willow 1.5->1.56);
  mobile count 55%->70%; cull radius coarse 2300 / Deck 3400 /
  desktop 4200. Adaptive pixel-ratio/fog degrade unchanged = perf
  guard. No new infill positions invented; rural disc ratio remains
  perf-capped labelled (expansion lane owns new-area trees).
- trees-density-selftest 7 PASS, canopy/trees/sam-trees/veg-toggle
  PASS. Download v1.0.76 77,553,126 B sha256 57277712..., scan 0,
  rsync deployed, live index sha == local afd62329..., version/zip
  206//porthuron 301/root+games 200.
- QA owed: the maintainer eye-level + flyover canopy vs aerial, Deck/phone
  perf with longer tree draw, era slider 1950 vs 2026.

## v1.0.77 LIVE 2026-12-26 — Lexington + St. Clair + Capac expansion
the maintainer orders: "include lexington in the map", "and marysville",
"and st clair", "smiths creek also", "Expand to Capac too".
- Bbox lon -82.97..-82.30, lat 42.775..43.295; origin fixed; prior
  extent preserved verbatim (additive ring). DEM 6700x5200
  extent-exact, core preserved. Aerial 2,256 chunks (NAIP west /
  SWOOP east; far-west Capac corridor/town tier, rural fallback
  terrain-green labelled, missing chunks no-retry).
- Buildings 88,187 -> 148,666 (SEMCOG St Clair Co + MS gap-fill
  Sanilac/west + OSM + Sarnia south). Addresses index 62,861 ->
  89,611. Roads 29,291, streets 29,269 segments, bridges 521,
  parks 426, trees 147,680 -> 177,667, traffic 48,445 nodes,
  streetlights 16,500. Gate roof/wall 100%.
- Town counts (3km): Lexington 2,080 bldg / 10 addr (Sanilac
  sparse, interpolation + named lookup; TIGER addrfeat queued);
  St Clair 4,102 / 3,359; Capac 1,631 / 975; Marysville verified
  5,397 / 4,035 + tour/search; Smiths Creek verified 757 / 367,
  tour stop + 1953 tornado touchdown area.
- Bespoke site/lexington-stclair-capac.js wired models-program +
  building-lookup: Cadillac House 1860, Moore Library 1859/1903,
  Town Hall/Masonic 1876, Moore-Sleeper House, Main St row,
  harbor dock era -> 1976 breakwall/marina/Tierney Park;
  St Clair Inn 1926 (closed 2014-18), Murphy Inn 1836, Palmer
  Park boardwalk 1969; Capac Main/Mill row, Palmer House 1912,
  depot 1914 -> museum move 1988. Labels 63, tour 12 stops,
  landmark chips added. Research:
  research-expansion-lexington-stclair-capac.md.
- Download 1.0.77 zip 179,748,858 B sha256 1d092cdb... scan 0.
  Live verified latest.json 1.0.77, /porthuron 301, manifest bbox.
- Honest cuts: Lexington year-built/address sparse (no SEMCOG
  Sanilac), bespoke placement estimated, furniture ring signals
  cache-limited, far-west aerial sparse tier, the maintainer QA owed
  Lexington harbor/downtown, St Clair boardwalk/Inn, Capac
  Main/depot, phone/Deck perf at 148k buildings/177k trees.

## MAP FINISH pass (the maintainer "lets get the map finished first", v1.0.78)
- MAP-FINISH.md: bounded finish line, grouped gaps, gates. Zero
  fixable-now open; remaining = the maintainer QA / source / browser gates.
  Outlaw slice 1 gate released on shared source.
- Safari memory (the maintainer reload screenshot): coarse DEM 2x downsample
  67->~17MB, terrain geometry lazy/disposed (was 3363 chunks upfront),
  coarse SEG 16, aerial TEX_CAP 24, DPR 1.25.
- Address ZIP-strip ate 5-digit rural house numbers; sample 525/602
  -> 602/602 exact. Stones 'N Bones B.sph crash fixed. POI dedupe
  394->375 + spelling. Trees tiers metadata sum fixed (expansion
  45,173 labelled). Selftests 16 fail -> all 68 pass.
- Download v1.0.78 scan 0. Standalone zip + Argutus Client manifest
  verified; separate standalone client own lane.
- QA owed: the maintainer iPhone Safari reload verdict, Deck/phone perf.

## Bridges walkable + road mesh (the maintainer 2026-12-26 15:57, v1.0.79)
- the maintainer verbatim: "make sure all the bridges are walkable and mesh
  well into the road". Audit all 521: 51 bridges (mostly footway/
  path/cycleway) had NO walk surface at any sample, 182 generic deck
  samples fell through to ground (feet only knew bridges_elev +
  elevated approaches); deck arch slab sat above road ribbon where
  formula > car surface (19 samples); long segments inserted into
  midpoint grid cell only, ends lost.
- Fix: ONE genericBridgeLine profile shared by rendered deck, road
  surface, player feet. Deck top = car surface where one exists;
  formula deck where none (foot/cycle/path/rail). All 506 generic
  bridges register era-gated (born year) walk segments incl. both
  35m approach ramps; hero movable leaf/swing + Blue Water parametric
  unchanged. segGridAdd inserts into every cell crossed.
- bridges-walkable-selftest ALL PASS (521 census: 4 hero + 11 BW +
  506 generic, 1059/1241 centreline pts on car surface dev 0);
  bridge-walk/approach/era/highway/seventh-swing/clearance PASS.
- Download v1.0.79 179,750,127 B sha256 ac6a654d..., scan 0, rsync
  deployed, live version.json 1.0.79, zip 206, /porthuron 301,
  root/games 200, live index contains genericBridgeLine. NOTE:
  standalone lane concurrently edited index.html + bumped
  download-version to 1.0.80 during deploy; bridge fix is in the
  shared tree and carries into their package. /tmp is 512M tmpfs:
  package with TMPDIR under workspace.
- QA owed: the maintainer walk footway/path bridge, drive/walk generic deck
  approach mesh, era slider pre-born deck absent, Deck perf.

## House interiors + floor counts (the maintainer 2026-12-26 16:00, v1.0.80)
- Audit: 75,015 houses, 72,845 archetype-eligible enterable (I/tap,
  9 archetypes, basement, style persistence). Interiors estimated
  archetype reconstructions; private-home boundary holds.
- DEFECT fixed: corridor `stories` existed all 148,666 buildings but
  build.py dropped it; floors guessed from height -> 13,929 eligible
  houses wrong interior floor count. Now stories shipped (6th tuple),
  exterior window rows/form + interior levels from source; fractional
  1.25/1.5/1.75 partial upper, 2.25/2.5 partial third, 3-storey rooms
  + stairs. Basement separate, not counted.
- Interior-depth 50 room sets wired into enter-home (parlor/kitchen/
  dining/bedroom/bathroom replace duplicate furnishing, scaled).
- setEra crash inside non-home building fixed; not-yet-built homes
  not enterable; unknown-year no longer invented 1950.
- house-interiors-floors-selftest 50 PASS; interiors + depth ALL PASS.
- Research: research-house-interiors-floors.md. Download v1.0.80
  179,800,269 B sha256 8c21ff16..., private scan 0. NOTE /tmp is
  512MB: package with TMPDIR=$PWD/.tmp-pkg.
- QA owed: the maintainer enter 1.5-storey cape + 2-storey foursquare +
  Sarnia house, depth-set scale/rotation eye-level, Deck perf.

## Separate standalone client (the maintainer 2026-12-26 "yep, separate standalone client", client v1.0.0)
- Electron shell at ~/workspace/port-huron-time-machine-client/ (NOT
  Argutus Client): small shell, first run downloads map payload zip
  from live version.json, size+sha256 verify, extract, atomic flip,
  previous kept, unproven flip auto-rolls-back next launch, offline
  after first download (served 127.0.0.1 from userData, streamed).
  Menu: check updates / open data folder. Renderer heap capped;
  payload memory streaming is finish-lane v1.0.78+ (DEM downsample,
  lazy terrain) — client adds no whole-payload buffering.
- Builds verified: Linux AppImage 103MB + tar.gz 98MB, Windows zip
  107MB (unsigned, signAndEditExecutable off — no wine), macOS zip
  95MB (unsigned, right-click>Open). Icon: bridge+clock SVG/PNG,
  professional, no emoji. Updater test 12 PASS (hash/flip/rollback/
  traversal). Linux binary smoke: xvfb launch, real v1.0.80 payload
  extracted by client extractor (2367 files), map loaded, ready
  signal cleared pending. Win/Mac binaries built, not run (no
  Windows/Mac here) — the maintainer real-machine QA owed.
- Published site/download/client/ + client.json; version.json
  builds.client merged (package_download.py now preserves it across
  map repackages). Rsync deployed, live verified: PortHuron 200,
  /porthuron 301, version.json 1.0.80 with client 1.0.0 x4 artifacts,
  client.json 200, artifact range 206s, games 200. Games registry
  description updated to standalone app + deploy.sh scan clean.
- Nothing on gaming PC boot drive; builds in workspace only.

## Canopy coverage round 2 (the maintainer 2026-12-27, v1.0.81)
- the maintainer: "map to look like the satelite footage with our own trees
  making the coverage, are we there yet?" Honest: core/towns close,
  rural still perf-capped. Audit canopy_audit_2026.py (5m raster disc
  union, visual=disc x0.68 Sam fill): PH core ratio .786->.915
  (visual .535->.622, recall .549->.670), Fort Gratiot .439->.521,
  Sarnia est .429->.482, Corunna .257->.586, Wadhams/Marysville
  .176->.229, Jeddo .102->.156, Lexington .009->.108, St Clair
  .011->.152, Capac .000->.048. Aerial mask includes crop green,
  denominators lake/farms -- ratios understate true match.
- Root causes: expansion tier 45,173 trees never crown-calibrated
  (median scale 2.1/h 5.5 shrubs; Lex/StClair ~1% aerial rendered);
  Capac/far-west strip ZERO trees. Fix canopy_infill_2026.py:
  recalibrate expansion x2.7 crown/x2.2 height + 83,000 uncovered-
  canopy infill town-first, surface-excluded, east naked est.
  Trees 177,667 -> 260,667. Town 3km: Capac 0->10,178, Lexington
  2,215->7,825, St Clair 3,146->8,907, Jeddo 3,336->11,907.
  Corridor source updated, tiers sum exact, Sam geometry/cull
  radii/mobile 70% unchanged.
- Selftests trees/canopy/sam-trees/trees-density/veg-toggle/seasons
  ALL PASS (counts/cap updated exact). Download v1.0.81
  181,603,718 B sha256 608f34c0..., private scan 0, rsync deployed,
  live version 1.0.81, manifest trees 260667, zip 206, /porthuron
  301, root/games 200. Notes research-canopy-coverage-2026-12-27.md.
- QA owed: the maintainer flyover canopy vs satellite, eye-level Lexington/
  St Clair/Capac, Deck/phone perf at 260,667 trees, Safari memory.

## Sidewalks/driveways/slabs/doors (the maintainer 2026-12-27 13:10, v1.0.81)
- the maintainer verbatim: "make sure sidewalks are accurate along with
  driveways and concrete slabs matching the streetview or sattelite
  footage" + "with doors pointing the right way based on streetview
  footage". Street View NOT viewed (generic lane, no live browser);
  look-notes law stands, per-building refinement queued.
- Audit: derived sidewalk both sides all arterial/residential =
  6,434 km incl rural highways, village unclassified none; mapped
  footways 3,171 sidewalk + 715 footway measured centreline.
  Driveways 12,291 mapped DOUBLE-DRAWN (12,660 service=driveway road
  ribbons 5.5 m, 11,919 identical geometry + 3 m ribbon same lift),
  no aprons, most houses no slab. Concrete one 6 m joint shader.
  Doors: corridor bake door/normal/tier 109,814 (measured 4 /
  derived 103,455 / estimated 6,355) was DROPPED by build.py;
  renderer faced nearest street from centroid (corner lots wrong).
- Fix: build.py ships door tuple, buildings.json alignment-verified;
  porch/door/walkway face baked normal, door bay from baked door,
  walkway 1.5 m slabs along normal, generic entrances on baked door.
  Sidewalks per 40 m chunk/side by built-up frontage (42 m resid /
  65 m arterial) + town centre; downtown 3.2 m to curb boardwalk->
  concrete, arterial 1.8, residential 1.5, verge/curb only where
  present; sim derived ~6,434 -> ~2,152 km (42 m) + arterial raise.
  Driveway road ribbons skipped; mapped width 3.2/3.8/4.6 by length,
  gravel->concrete 1945, curb aprons; derived house slabs door-side
  where no mapped within 9 m (single/double, era surface, apron).
  Shader slabs: sidewalk 1.5 m joints, driveway 3 m + tyre polish,
  road 6 m, lot concrete world-z joints. Patios existing yard module.
- sidewalks-driveways-doors-selftest 10 PASS. Download v1.0.81
  181,603,718 B sha256 4c5bdd41..., private scan 0, rsync deployed,
  live version.json 1.0.81, live index sha == local, zip 206,
  /porthuron 301, root/games 200. Research:
  research-sidewalks-driveways-doors.md.
- QA owed: the maintainer Huron Ave walk, Pine Grove/24th gaps, corner-lot
  door, apron crossing sidewalk, slider 1900/1950, Deck perf.

## Chunk streaming (the maintainer 2026-12-27 13:24, v1.0.82)
- the maintainer verbatim: "can we load the map in chunks to save performance"
- Audit v1.0.81: terrain geometry + aerial textures already streamed
  (lazy build/dispose, LRU cap). Everything else upfront: buildings
  19.4 MB + streets 14.9 + trees 7.2 + traffic 6.6 + index 3.8 +
  furniture 3.9 MB JSON parsed at load; all geometry/instance buffers
  allocated; visited tiles accumulated on GPU forever (tour/teleport
  memory growth, Safari reload class). Building bucket pos/col and
  street tile attribute JS arrays duplicated geometry copies.
- Shipped: (1) GPU residency streaming for every cull tile (buildings,
  trees, streets, furniture, storefronts): upload inside prefetch ring
  r*1.18 ahead of visible radius, dispose beyond r*1.45 hysteresis;
  JS attributes retained so re-entry re-uploads, no rebuild/pop-in.
  (2) Tree DATA chunked: chunk_trees.py splits trees.json into 374
  2 km chunk files + trees-index.json (260,667 exact); runtime fetches
  spawn chunks before Ready (20/374 chunks, 59,932/260,667 trees at
  desktop radius), streams nearest-first max 3 concurrent, unloads
  beyond draw+1900 m; teleport re-queues via loadChunkTextures;
  whole-file fallback for pre-chunk copies; zip excludes trees.json,
  ships 374 chunks. Seasons syncTreeOriginals for streamed chunks;
  era state reapplies to fresh chunks. (3) buckets/streetTiles
  duplicate JS arrays dropped. window.__chunks() stats.
- Proof: chunk-streaming-selftest 764 PASS; trees/canopy/sam-trees/
  density/vegetation selftests PASS; local headless fetch log shows
  trees-index + spawn chunks only, zero trees.json (headless swiftshader
  timed out before Ready - heavy monolith, not a chunk failure).
  Download v1.0.82 181,785,280 B sha256 a117d103..., scan 0, rsync
  deployed, live version 1.0.82, index sha == local 446effda...,
  trees-index/chunk 200, zip range 206, /porthuron 301.
- Honest cuts: buildings/streets/traffic/index/furniture JSON still
  parse upfront (global consumers: search, interiors, storefronts,
  traffic); their geometry residency streams but data chunking is a
  later slice. the maintainer QA owed: Deck/phone/Safari memory touring +
  teleport Lexington/Capac tree pop-in, era slider after teleport.

## Canopy round 3+4 + surface cleanup (the maintainer 2026-12-27 13:40)
- the maintainer: "we are getting better at tree coverage, but i feel like
  its not enough yet" + "make sure trees arent in roads or in the
  water". Chunk headroom spent: +288,021 rural/town infill
  (Lexington/St Clair/Capac/Jeddo/Wadhams 42-52k each district cap,
  spacing 6.2, woodlot crowns 5.0-7.0) +63,016 shore refill,
  -10,329 surface removals (road 52, water 10,013, building 151,
  lot 17, pitch 9, footway 87; marsh nature-reserve kept).
  Trees 260,667 -> 601,375; chunks 389, spawn resident 99,553.
- Ratios: Capac .048->.175, Lexington .108->.238, Jeddo
  .156->.313, St Clair .152->.380, Wadhams .229->.400, Fort
  .521->.631, Sarnia est .482->.632, Corunna 1.297, PH core
  .915->.872 (water cleanup). Rural still below satellite, honest.
- Selftests trees/canopy/sam/density/chunk(794)/veg/seasons PASS.
  Concurrent lanes shipped 1.0.83-85 carrying round-3 trees;
  this lane packages next bump. QA: the maintainer flyover vs satellite,
  Deck/phone/Safari perf at 601k total / 99.5k spawn resident.

## Demolished landmarks bespoke (the maintainer 2026-12-27 13:48 "do the same for other torn down landmarks")
- Audit: 46 records, 23 render (2 city halls delegated render:false to
  city-hall.js lane), 3 bespoke before, 20 generic massing. After:
  20 new bespoke builders in site/demolished.js, ZERO generic massing
  left. Famous first: Majestic Theatre (closed 1952 boarded, ghost
  lot), Vendome (Queen Anne corner tower/balconies, ghost lot, demo
  year conflict 1970 vs 1979 flagged), old YMCA gym/pool volume,
  GT station 1907 platform/dormers, Peerless silos/kilns/stack,
  PHHS 1870+1874 five-storey turrets, Windermere veranda/flags,
  Armoury/Boys' Brigade sign era, Huron/St Clair hotels, Opera
  House, Sarnia market, George St School bell tower, Botsford +
  Point Edward elevators x3, Sarnia 1866/67 frame rows. Correct
  spot/years per record; fire ruin year; construction/teardown
  scale bespoke. 21 data-only remain (unknown dates/partial/overlap/
  non-loss refits) — not invented.
- Research research-demolished-bespoke.md. demolished-selftest
  77 PASS. Carried live in concurrent lanes' v1.0.83-1.0.85 deploys
  (live demolished.js sha256 == local 08e19b06...); package scan 0
  in package_download.py. Zip upload lagged those rsyncs (404 at
  check); zip rsync completed separately.
- QA owed: the maintainer Majestic 1930/1955/2026, Vendome 1930, Peerless
  stack 1950, GT platform 1930, PHHS 1900, Windermere 1910, Deck.

## Ghosts toggle (the maintainer 2026-12-27 13:48 "make seeing ghosts an option")
- Default ON = previous behaviour. Controls: era-panel checkbox
  "Ghosts (demolished / unknown-year)", G key, Deck/gamepad D-pad
  down; ?ghosts=0/1 URL wins, else persisted phtm-ghosts-hidden;
  share link carries ghosts=0/1. Registry site/ghosts.js
  (PHTMGhosts, mirrors vegetation toggle).
- Covers: demolished foundation ghost slabs (demolished.js),
  plaza-expansion foundation ghosts (own registered mesh, opaque
  default preserved), Sarnia General site ghost (models-program),
  unknown-year highrise ghost shells+roofs, unknown-year building
  buckets (eraVisible off in past eras, solid present unaffected),
  era-ghost materials (solar etc.), storefront ghost materials
  (refreshGhosts instant), floating ghost-state era labels.
  Search/chips still find demolished sites (lookup, not seeing).
- ghosts-toggle-selftest 23 PASS; demolished/era-labels/veg/
  chunk/plaza/storefronts/highrise selftests PASS. Packaged
  v1.0.84 scan 0 (183,960,989 B sha256 66fc4d5d...); concurrent
  lanes carried it live in v1.0.85/1.0.86 (live index sha256 ==
  local eda2ce03..., live ghosts.js sha256 == local 176e6fac...,
  /porthuron 301, root/games 200). Own rsync killed as stale once
  lanes' newer deploys landed (avoid --delete clobber); zip upload
  lagged lanes' rsyncs (404 at check, same as demolished lane).
- QA owed: the maintainer G key + checkbox past era (Sarnia ghosts vanish,
  present solid), demolished site 2026 ghost slab on/off, Deck
  D-pad down, ?ghosts=0 link.

## CSX Railroad Bridge bespoke (the maintainer 2026-12-27 13:46 "MODEL THE CSX RAILROAD BRIDGE please")
- Audit: generic bascule was 44 m leaf vs documented 52.7 m main
  span / 71.3 m structure / 5.49 m width, arbitrary 0.6 rad
  alignment, round-number position, no operator tower/south
  approach, boats never held (clearance null), demolished record
  333 m off, no chip/label.
- Bespoke buildCSXBridge in movable system: 8-panel Warren
  through-truss leaf w/ verticals, v-lacing, gussets, walkway;
  Abt counterweight basket rotating opposite leaf, operating
  links, A-frame towers, fixed rack, motor carriage; south
  through plate-girder approach 18.6 m + plaque; operator tower
  boarded; track stubs both banks; pivot north bank, axis SSW
  across mouth channel, published coords 42.973761,-82.420287.
- Era: absent pre-1898, 1898 swing, Abt operates boats
  1931-74 (index boats held, traffic requests via 4.6 m est.
  clearance), locked raised snap 1975-2022 (1980 conflict
  labelled), demolished 2023 absent today, no invented remnants.
  Walkable leaf+approaches; locked leaf = gap.
- Chip, era-label timeline, exhibit label 64, demolished record
  fixed, bridges.json + shared source hero corrected.
  csx-bridge-selftest 26 PASS; bridges-era/clearance/walkable
  PASS. Research research-csx-railroad-bridge.md.
- Packaged v1.0.83 scan 0; concurrent lanes raced deploys to
  v1.0.86 carrying it (live index sha == local, buildCSXBridge
  live, labels live, /porthuron 301); zip upload lagged, single-
  file rsync completing separately.
- QA owed: the maintainer slider 1900/1950/2010/2026 at mouth, boat
  transit + deck walk 1950 vs locked 2010, search CSX.
- Deploy note: concurrent lanes carried trees through 1.0.83-87; this lane packaged 1.0.86 scan 0, killed its rsync when 1.0.87 went live carrying 601,375 trees, restored download dir (zip range 206 verified).

## City Hall bespoke (the maintainer 2026-12-27 13:48, live v1.0.87)
- the maintainer verbatim: "please put the city hall modeled bespoke based
  on pictures, put it in its spot for the correct years"
- site/city-hall.js, 4 sites: old PH City Hall/Courthouse
  Huron/McMorran 1873-1948 red brick corner turrets/steep gables/
  central clock tower (c.1910 postcard notes), wings 1896, charred
  ruin 1949, vacant 1950-59, absent 1960+ McMorran; Municipal
  Office Center 100 McMorran construction 1975-77, standing 1978+
  white Georgia marble 7-storey cube fins/glass + low circular
  meeting room + lobby + fountain plaza + garage mouth + police
  ground floor (SAH); Sarnia Town Hall 1876-1954 yellow Wawanosh;
  Sarnia City Hall 255 Christina construction 1964, opened 1965
  Queenston limestone 3+1 plinth/plaza/Nelson fountain (Docomomo).
- Generic boxes suppressed (public-buildings moc/sarnia phases,
  schools-public fins/bronze accents, demolished generic renders);
  lookup harvest + exhibit label city-hall (65 labels), veg
  registered. Research research-city-hall.md.
- Proof: city-hall-selftest 26 PASS. Download v1.0.87
  200,465,822 B sha256 6284bcfc..., private scan 0, rsync deployed,
  live version.json 1.0.87, live city-hall.js sha == local, zip
  range 206, /porthuron 301, root/games 200. Concurrent lanes
  1.0.83-86 carried module in shared tree; this lane packaged/
  deployed 1.0.87 (killed own 1.0.85 rsync to avoid clobbering 86).
- Honest cuts: Street View pano not viewed; fine detail estimated
  labelled; MOC/old-hall interiors not added (Sarnia interior
  already enterable). QA owed: slider 1910/1948/1949/1955/1965/
  1977/1978/2026, MOC fountain/circular room, Sarnia plaza, Deck.

## Satellite ground by era (the maintainer 2026-12-27 13:57, v1.0.88)
- the maintainer verbatim: "I'd like to have the satellite image disappear
  when it is not relevant for the year/era" + aerials matching era
  if one exists, else realistic likely ground + Google/other
  satellite reference look-only, ship only open/free imagery.
- Open epochs shipped half-res 349x256 same 1 km grid
  (fetch_historic_aerial.py, 4 km tiles sliced): aerial-2014
  2,256 chunks (NAIP 2014 west public domain + SWOOP 2015 east
  OGL-Ontario), aerial-2005 1,936 west NAIP 2005, aerial-1998
  1,936 west NAPP 1998 CIR recolored approx natural (labelled).
  No open east epoch pre-2015 / west pre-1998 in services (MSU
  $30/frame, USGS account, Ontario fee/archive gates) -> modeled
  era ground: opaque terrain shader mixes epoch aerial over
  procedural field/forest/marsh/lawn tones (palette stops
  1850-2026, estimated labelled), streets/lots/parks/marsh above.
- Relevance (site/aerial-era.js): nearest epoch/side, ties older,
  full within 4 yr, smoothstep fade to modeled by 9 yr; satellite
  gone west by 1989, east by 2006, 1953/1850 modeled. Era note
  names ground per side/year. Option checkbox/D-pad left/
  ?aerial=always keeps present satellite; share link carries it;
  faded chunks not fetched; epoch swap disposes/reloads.
- aerial-era-selftest 27 PASS. Download v1.0.88 291,527,867 B
  sha256 15593cb3..., private scan 0, rsync deployed (first pass
  broken pipe, retry OK), live version 1.0.88, index sha == local,
  epoch chunks 200, zip range 206, /porthuron 301, root/games 200.
  Headless WebGL context fails here, no screenshot proof.
- QA owed: the maintainer slider 1850/1953/1998/2005/2014/2026, 2005 river
  seam (west aerial/east modeled), checkbox/D-pad left, Deck perf
  epoch swap. Notes research-aerial-era-ground.md.

## Download options (the maintainer 2026-12-27 14:44, v1.0.89)
- the maintainer: browser mode + hosting on their network, or standalone;
  addendum "standalone launched like bluewater does".
- Download button (was stale 1.0.78 href) now opens options panel:
  1 browser play, 2 standalone app Win/macOS/Linux (direct launch,
  double-click, no browser/server, self-updates map, offline),
  3 self-host zip with LAN instructions
  (python -m http.server 8000 --bind 0.0.0.0, network address URL,
  keep-on-own-network warning). Links/sizes read live from
  version.json builds (web/zip/client.artifacts) — never stale.
  ?download opens panel. Zip README gained network + three-options.
- Games store buy box: builds.client artifacts now render
  Standalone Windows/macOS/Linux buttons beside Play in browser +
  Self-host zip, "three ways to run it" text (was Argutus-Client
  wording, standalone invisible). Deployed via deploy.sh scan clean.
- download-options-selftest 12 PASS. Package v1.0.89
  291,529,560 B sha256 356de44e..., private scan 0, rsync deployed,
  live version.json 1.0.89, panel + games text live, zip/Win/Mac range 206,
  Linux AppImage 200, tar.gz HEAD 200.

## SWOOP 2006/2010 free east epochs (the maintainer tap 2026-12-27, v1.0.91)
- the maintainer asked "Anything we can pay once and include?"; Gord found
  Ontario SWOOP 2006/2010 in the 2022 Open Government Licence
  release; the maintainer tapped "Add SWOOP 2006/2010 free".
- Licence verified before fetching: Open Canada release schedule
  lists SWOOP 2006/2010/2015 as OGL; LIO tile MapServers
  SWOOP_2006_TPK/SWOOP_2010_TPK describe imagery as LIO open data
  catalogue "free to use", copyrightText (c) King's Printer for
  Ontario 2022; GeoHub limitations: Open Government Licence -
  Ontario. Attribution in manifest/build.py/LICENSE: contains
  information licensed under OGL-Ontario, (c) King's Printer.
- Not in GEO_Imagery ImageServices (2013+); fetched as zoom-16
  Web Mercator tiles (1,679/epoch, mixed JPG/PNG, 404 nodata =
  black) warped bilinear to 349x256 lon/lat chunks, deblacked:
  aerial-2010 320 chunks 3,742,881 B, aerial-2006 320 chunks
  3,823,882 B (east cx>=3 only). fetch_historic_aerial.py
  TILE_EPOCHS; tile cache .tmp-pkg/swoop-tiles.
- Registration vs SWOOP 2015 land chunks: correlation peak
  within 1 px (2.9 m) of zero offset; black fraction <0.04%.
- Fade revised: east epochs 2025/2015/2010/2006, nearest wins
  ties older, full within 4 yr (east full from 2002), fade
  1998-2001, modeled east by 1997 (was 2006). 2005 east now
  SWOOP 2006 full; 2008 tie -> 2006; 2012 -> 2010, 2013 -> 2015.
- aerial-era-selftest 37 PASS. Concurrent lane shipped 1.0.89
  mid-fetch; this lane packaged 1.0.90, caught stale
  aerial-era.js?v=1.0.88 cache-bust in index (returning users
  would keep old epoch list), bumped script ?v=1.0.91 and
  repackaged v1.0.91 299,167,593 B sha256 e536ae77...,
  private scan 0, rsync deployed, live version 1.0.91,
  aerial-era.js sha == local, epoch chunks 200 size == local,
  zip range 206, /porthuron 301, root/games 200. Old zips pruned.
- QA owed: the maintainer slider 2005/2006/2010 east ground + era note,
  1997 modeled east, river seam 2005, Deck perf epoch swap.
  Notes research-aerial-era-ground.md.
