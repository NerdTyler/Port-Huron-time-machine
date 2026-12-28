# Port Huron Time Machine — boat models research (category 3/10)

For `site/models-boats.js`. Original procedural geometry only; no logos, no vessel
names, no traced imagery. Confidence tags: HIGH = documented date/dimension,
MED = well-established general history, LOW = tuned/inferred for the diorama.

Note: `research-traffic-fleet.md` has **no boat section** (checked 2026-12-24 —
boat hits there are incidental). Era gates below come from the sources cited here
plus the existing `traffic.js` behaviour (steamer before 1955, ferry before 1938,
coastguard from 1970), which this module refines rather than contradicts.

## Convention (integrator, read this)

- `THREE.Group`, origin at the **waterline** (y=0), midships z=0, **+Z = bow**,
  metres. Draft is below y=0; place the group at water-surface height.
- Right-handed coords with bow +Z ⇒ **port = +X (red), starboard = −X (green)**.
- Heading: `group.rotation.y = Math.atan2(tx, tz)` for unit heading (tx, tz).
  This **differs from current `traffic.js`**, whose `boatMesh` is built bow-+X
  with `rotation.y = atan2(-tz, tx)`. Swapping builders in without changing the
  heading math will sail every boat sideways.
- `userData`: kind, label, lengthM, beamM, draftM, freeboardM, era{from,to,note},
  eraValid (vs opts.year), navLights{port,starboard,stern,masthead} [x,y,z],
  wake{sternAnchor,bowAnchor,beamM,suggestedLengthM,halfAngleDeg=19.5,
  propWashWidthM}, triCount, meshCount. Nav-light meshes in `userData.nav`
  (visible=false, same contract as traffic.js); `opts.wakeMesh` adds a wake plane
  as `userData.wakeMesh`.
- opts: `{year, seed, lengthM, hullColor, sailsUp, cargo, outboard, heelDeg, wakeMesh}`.
- Hulls are lofted from stations (sheer, raked stem, bilge fullness, transom or
  double-ender stern, boot-top stripe, bulwark following the sheer) — no box hulls.

## Era gates and forms

### Cross-river ferry — the sharpest local gate [HIGH]
- US port of entry 1836, first ferry a sailboat; pony-powered vessel in the 1840s;
  steam/paddle-wheelers followed. First auto-capable ferry **1921** (35 cars /
  500 passengers, 170 ft ≈ 52 m); a 1923 boat was 107 ft ≈ 33 m, 42 autos,
  1,000 passengers. 1937: ~1.17M passengers, 220,555 autos carried.
- Blue Water Bridge opened **Oct 1938**; ferry operations ceased **within a year**
  (one boat sank at her dock Apr 1939). Passenger-only revival **1946–1957** with
  converted military landing craft. Rail ferries ran 1859–1890 (not modelled;
  the swing/chain ferry and rail ferry are a possible future hero, not ambient).
- Model: default 38 m double-ended-ish hull, saloon over vehicle deck, pilothouse,
  single stack. `year < 1921`: benches/crates/dray wagon instead of cars.
  `1921–1939`: plain period car silhouettes on deck. `1946–1957`: separate
  landing-craft form, passenger-only. eraFleet ferry = 0 in 1940–45 and after 1957.
- Sources: https://en.wikipedia.org/wiki/Port_Huron%E2%80%93Sarnia_Border_Crossing ·
  https://en.wikipedia.org/wiki/Ferries_in_Michigan ·
  https://sarniahistoricalsociety.com/story/sarnia-port-huron-ferries/ ·
  https://www.hmdb.org/m.asp?m=256984

### Great Lakes freighter, straight-decker [HIGH/MED]
- Classic laker plan dates to the first modern bulk carrier of **1869**: pilothouse
  at the bow, engines aft, one long row of hatches between. ~600 ft (183 m) was
  standard by ~1916; a 1937 flagship example: 18 hatches. Last laker built with
  pilothouse forward: **1974**. Straight-deckers (no self-unloading gear, shore
  unloaders) faded as self-unloaders took over, largely gone by the 1990s, a few
  survivors after.
- Model: default length by year (82 m pre-1880 with auxiliary spars, 150 m c.1900,
  190 m c.1930, 214 m late), `lengthM` 70–260, beam 0.115×L, forward castle +
  bridge wings, hatch row, aft castle + stack, fore/aft masts + rigging, lifeboats.
- Sources: https://www.worldatlas.com/lakes/why-great-lakes-freighters-have-their-bridge-at-the-front.html ·
  https://wiki.ax-h.com/content/wikipedia_en_all_maxi_2026-08/Lake_freighter

### Great Lakes freighter, self-unloader [HIGH]
- First self-unloading conversion **1902**; gear = conveyor + long swinging boom.
  First 1000-footer entered service **1972** (305 m × 32 m, the only one with the
  pilothouse forward); later thousand-footers put all accommodation aft. Longest
  laker ~309 m. Seaway-size boats ~225 m.
- Model: default 185 m (pre-1950) / 225 m / 262 m, `lengthM` 150–305 (305 = the
  scaled 1000-footer option), beam 0.122×L capped 32 m, unloading boom stowed
  raised over the deck with A-frame and falls, bulbous bow. `year >= 1970`:
  all-aft accommodation; earlier: forward pilothouse + aft house.
- Sources: https://www.boatnerd.com/import/import-vessels/stewart-j-cort-2/ ·
  https://interlake-steamship.com/our-fleet/m-v-stewart-j-cort/ ·
  https://wmhs.org/stewart-j-cort-arrives-in-sturgeon-bay/

### Sidewheel excursion steamer [HIGH for the type example]
- The big Detroit–Port Huron sidewheeler ran **1900–1936**: 311.5 ft (95 m) long,
  37.5 ft hull beam, **68 ft (20.7 m) over the guards**, paddlewheels 22.5 ft
  diameter, three decks (main/promenade/hurricane), glass saloon band, regular
  stops incl. Port Huron and Sarnia; lost 1936. Smaller paddle ferries/steamers
  on the river from 1860.
- Model: default 92 m, beam reported over guards (~21 m), paddle boxes with
  bucket wheels, three white decks with window bands, twin slender stacks,
  pilothouse, masts + rigging, guard rails, lifeboats. eraFleet: present 1850,
  peak c.1900, zero after 1948.
- Sources: https://en.wikipedia.org/wiki/Tashmoo_(sidewheeler) ·
  https://sarniahistoricalsociety.com/story/st-clair-excursions-on-the-tashmoo/ ·
  https://gihistsoc.org/uploads/1/0/6/3/106337091/tashmoo.pdf

### Coast Guard: cutter/tender + response boat [HIGH/MED]
- Lifesaving station near Port Huron from **1898**; **Coast Guard Station Port
  Huron officially opened 13 Apr 1932** beside Fort Gratiot Light; current
  facility 2004. USCG itself formed 1915. The Huron lightship station ran
  1893–1970 (the surviving boat is already a hero model — not duplicated here).
- Model cutter: generic 42 m white hull, plain diagonal red/blue service stripe
  from 1967 (no emblem, no text), mast, stack, aft working deck with crane and
  buoy shapes (tender work), lifeboats. Response boat: 13.7 m collar boat,
  orange collar from ~2008, grey before; eraFleet zero before 1962 (motor
  lifeboat lineage).
- Sources: https://www.atlanticarea.uscg.mil/Portals/7/Ninth%20District/Documents/Sector_Detroit_Documents/Sector_Detroit_Welcome_Aboard_Package.pdf?ver=2017-06-28-111443-563 ·
  https://www.lighthousefriends.com/light.asp?ID=166

### Tug, fishing tug, work barge [MED/LOW]
- Steam harbour tugs (tall thin stack, tyre fenders, towing bitt) to the 1940s,
  diesel after (shorter stack + exhaust). Default 24 m.
- Great Lakes fishing tug: the distinctive **fully enclosed house** over the
  working deck, low freeboard, gillnet lifter mast/boom, fish boxes, floats.
  Commonest 1900–1970, survivors after. Default 15 m.
- Work barge: flat raked hull, spud poles; `opts.cargo` aggregate piles /
  containers (gate to post-~1970 at the integrator — eraFleet can't see cargo) /
  derrick crane / empty. Default 46 m. Barges + tugs also cover the
  tug-barge conversions of old lakers from the 1990s at large `lengthM`.

### Sail, pleasure, canoe, rowboat [MED/LOW]
- Sailboat: gaff rig + tan sails + bowsprit before ~1935 (working/early pleasure),
  Bermuda sloop with fin keel after; `sailsUp:false` = furled cover for marinas
  (moored fleet), `heelDeg` optional. Pre-1869 bulk sail (schooners) is covered
  only by this small form — a large lake schooner is a known gap (see below).
- Pleasure cruiser: long narrow canopy launch 1895–~1930; wooden cabin cruiser
  1930s–60s; fibreglass planing hull, raked windshield, flybridge/arch and twin
  outboards after ~1962.
- Canoe: double-ender, open hull, seats/thwarts/gunwales/paddle; bark-tan before
  1900, canvas green mid-century, modern colours late. Rowboat: transom stern,
  benches, oars; outboard from ~1950 (`outboard:false` suppresses).

## eraFleet(year) weights [LOW — tuned, not a census]

Share of vessels *seen on the river*, all sizes mixed, anchors at
1850/1870/1900/1925/1937/1942/1952/1965/1980/2000/2026, linearly interpolated,
hard gates applied after (ferry 1940–45 & >1957 = 0; sidewheeler >1948 = 0;
self-unloader <1902 = 0; straight-decker <1869 = 0; response <1962 = 0;
cruiser <1895 = 0), renormalized to sum 1. Small craft dominate counts in every
era; freighters dominate *visual mass* — an integrator spawning by count should
cap large vessels separately (as traffic.js already does: max 2 big ships).
Anchors are in the code (`ANCHORS`) and printed by the selftest.

## Tri budgets (selftest, vendored three)

Freighters ≤3,500 (actual ~1,600–1,900), sidewheeler ≤3,000 (~2,290),
ferry ≤2,500 (~1,250–2,050), cutter ≤2,000 (~1,350), tug/cruiser/response
≤1,500 (~700–1,320), fishing/sail/barge ≤1,200, canoe/rowboat ≤800.
Mesh counts: big ships 57–102, small craft 13–42 — the moored fleet (up to 240
in traffic.js) should use sailboat/cruiser at `sailsUp:false`; if mesh count
bites, merge static geometry at integration time (not done here).

## Known gaps / integrator notes

- No large pre-1869 lake schooner, no rail ferry (1859–1890), no whaleback
  (1888–c.1920 cigar hulls), no icebreaker variant, no Canadian Coast Guard
  variant (same hull, different stripe — add via hullColor/stripe option later).
- Wake is metadata + optional plane; Kelvin-angle foam, bow wave and prop wash
  shading belong to the integrator's water work. `halfAngleDeg` 19.5 is the
  classic Kelvin wake angle.
- Nav lights are spheres at metadata positions; sectors/intensity are the
  integrator's call. Anchor light not modelled (use masthead position moored).
- Smoke/steam from stacks not modelled — stack positions are implicit in the
  geometry; expose if the integrator wants emitters.
- Nothing here is wired into index.html/traffic.js and nothing was deployed,
  per task scope. Aliases for traffic kinds: freighter→self-unloader,
  steamer→sidewheel, sail, fishing, coastguard→response, pleasure.

## Selftest

`node boats-models-selftest.mjs` (workspace root) — 23 builds across eras with
the vendored three.module.js: tri budgets, bbox vs lengthM, waterline contact,
nav-side sign (port +X), wake anchor signs, eraValid samples, eraFleet sums and
hard gates, 305 m option, car-era vs pre-auto ferry mesh delta. All pass
2026-12-24. Hull winding checked separately: outward normals on all hulls
(transom cap excepted, correctly facing −Z).
