# Port Huron / Sarnia 1:1 Diorama — argutus.party/PortHuron

Walkable + teleportable mirror of the BLUE WATER map minus disaster.
Single shared corridor source: `~/workspace/blue-water/game/assets/corridor/`
(the maintainer 2026-12-23 17:18). `build.py` emits a versioned data package
(`site/data/manifest.json`, data_version = hash of source files) consumed
by this site; BLUE WATER consumes the same source. Never fork data here —
fix the blue-water pipeline, rebuild, redeploy `PortHuron/` only.

## Phases
1. Base diorama (shipped): terrain/aerial/buildings/addresses/trees,
   walk/fly, teleport search, labels, day cycle, era slider by year-built.
2. Time-travel snapshots: historic aerial ground per era (open sources:
   1911 Sanborn public domain, historic NAIP/USGS aerial years), period
   trees/materials/signage/vehicles, demolished buildings, honest
   estimate labels + provenance. Research first.
3. Deep history (last, research first): Fort Gratiot 1814 fort era;
   Ojibwe/Anishinaabe river life (canoes, encampments), battles only
   where historically documented, labeled estimate/reconstruction,
   respectful, sources cited.

## Status (2026-12-23)
Live at https://argutus.party/PortHuron/ (any case variant of /porthuron
301-redirects to canonical, subpath+query preserved). Corridor bbox
-82.485..-82.30 x 42.935..43.045 (Port Huron + Sarnia/Point Edward),
60,330 buildings, 208 aerial chunks, structures/bridges layers, movable
Black River bascules + boat traffic, Blue Water Bridge twin-span hero,
mobile joystick/bottom-sheet HUD. data_version 260a5541e815.
Later slices: demolished-building layer (old YMCA first), realism
R1+ (roof shape/colour, facades, street truth), hero buildings/museums,
deep history. Detail: CHECKPOINT-sarnia.md.

## Downloadable package (the maintainer 2026-12-23 18:35 EST)
People can download the whole diorama: zip at
https://argutus.party/PortHuron/download/port-huron-time-machine-<version>.zip
(button in the HUD search row; games store reads site/version.json live).
Repackage after EVERY site slice: bump download-version.txt, run
`python3 package_download.py` (scans private patterns + owner-leak gate,
writes zip + download/latest.json + version.json manifest), redeploy
site/. Download version must track site version going forward — a stale
zip is a bug. Code MIT; data keeps source licenses (LICENSE.txt in zip).
