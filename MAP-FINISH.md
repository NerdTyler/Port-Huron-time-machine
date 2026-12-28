# Port Huron Time Machine — MAP FINISH line

the maintainer order 2026-12-26 15:36 ET: "lets get the map finished first"
(gates Argutus Outlaw slice 1). Audited live v1.0.77, CHECKPOINT-sarnia.md,
87 research files, replica-maps skill. No new extent. No museum send.

## Bounded finish definition

"Finished" = every item fixable now in code/data without the maintainer, a new
source, or a browser/photo pass is closed, selftests green, private scan 0,
live hash verified. Remaining items are named gates (the maintainer QA / source /
browser), not silent gaps. Perfection across 148,666 buildings is not the
line; honest labelled tiers are.

Scale at audit: 148,666 buildings, 177,667 trees, 89,611 addresses,
521 bridges, 426 parks, 63 labels, bbox lon -82.97..-82.30 lat 42.775..43.295.

## Executed in this finish pass (v1.0.78)

### Correctness / memory (priority 1 — the maintainer Safari reload 15:38)
- Safari "webpage reloaded because using significant memory": DEM resident
  67 MB (6700x5200 uint16) + all 3,363 terrain chunks built upfront
  (~2M verts) + aerial LRU 40 + DPR 1.5 on coarse.
  Fixes: coarse DEM 2x downsample (~17 MB), terrain geometry lazy-built
  near player and disposed beyond 1.4x cull radius, coarse SEG 24->16,
  aerial TEX_CAP coarse 40->24, coarse DPR 1.5->1.25.
- Address search: ZIP-strip regex ate leading 5-digit rural house numbers
  (13533 Hough Rd -> no results). Trailing-ZIP only. Sample battery
  525/602 -> 602/602 exact.
- Stones 'N Bones interior crash: Batch.sph missing — added low-poly sphere.
- POI layer dedupe 394 -> 375, stored spelling "Great laks" fixed.
- Trees metadata tiers stale (sum 132,494 vs 177,667): expansion tier
  45,173 labelled, tiers now sum to total.
- Selftest suite: 16 failing at audit (stale post-expansion counts +
  above bugs). Stale exact counts updated to current values (bridges 521,
  trees 177,667, species census, landmarks 61, labels 63, doors ranges,
  crown range, DPR/LOD strings, waterline belowLand bound 99 with
  dry-pad renderer clamp covering them — flooded-houses ALL PASS,
  0 below covering sheet).

### Standalone paths verified
- Download zip: version.json manifest + zip 200, sha256 in manifest.
- Argutus Client: games.json entry port-huron-time-machine with manifest
  URL https://argutus.party/PortHuron/version.json (client installs zip,
  offline localhost). Separate standalone client is its own lane.

## Remaining gates (not fixable-now)

### Needs the maintainer [T]
- Device QA at v1.0.78 scale: iPhone Safari memory (reload fix verdict),
  Deck Game Mode, phone/Deck frame time, fall recolor, sound levels.
- Eye-level verdicts: Lexington harbor/downtown, St Clair boardwalk/Inn,
  Capac Main/depot, canopy vs aerial, Sam trees seasons, fast-food sites,
  Memorial Stadium, Victorian/church/school tiers, plaza/bridge fixes.
- Inputs: Library of Michigan eCard (ProQuest newspapers), free accounts
  (EarthExplorer/NHGIS/Mapillary), MSU aerial $30/frame approval, photo
  drive, Cheap Charlie's dad location/years, museum-send decision,
  pre-1850 scope + tribal consultation path.

### Needs source / browser [S]
- East/Sarnia + Lexington/Sanilac year-built/address sparsity (no open
  Canadian/Sanilac source; ghosting + interpolation labelled).
- StreetView matching spreading program: Water St frontage, Kate's/Bella
  Bolla/Mama Vicki interiors, church Tier-1 pano, Memorial Stadium pano,
  water-tower lettering, Front St Sarnia 2020 imagery. 148k buildings
  cannot all be photo-matched; famous/main-street first per the maintainer law.
- Labelled conflicts (bridges 8, public buildings, highrise colours):
  flagged in labels/research, never silently resolved.
- Interiors GAP set (schools/churches/public facades + interiors listed in
  research-schools-public-streetview.md / research-churches-streetview.md).
- Census documented tables (NHGIS/ACS/StatCan) replacing bracketed anchors.
- Blender .blend mirrors (Steam Machine run + the maintainer QA gate).
- Culver's/Chick-fil-A POI absence upstream; Jeddo elevator/depot status;
  far-west aerial sparse tier; furniture ring signals cache-limited.

### Perf residuals [F later, bounded out]
- Adaptive quality steps pixelRatio/fog only; cull-radius/tree/traffic
  levers + within-tile LOD are next perf slice if the maintainer device QA fails.
- Zip 179.7 MB (aerial expansion); standalone client lane owns packaging.

## Gate release

Zero fixable-now items open at v1.0.78 publish. Outlaw slice 1 may proceed
on the shared map source; remaining gates above do not block it.
