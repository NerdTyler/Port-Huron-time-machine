# Street furniture data layer - audit, tiers, era/state model

the maintainer order 2026-12-23: "add street signage and lights including street
lights and stop lights"; refinement: Time Machine 100% functioning,
BLUE WATER sporadic working (consumer state model, deterministic seeded).

Generated 2026-12-26 by `blue-water/map/build_street_furniture.py`
(cache-first; `--refresh` re-pulls Overpass, `--lamp-cap N` changes the
streetlight budget). Outputs:

- `blue-water/game/assets/corridor/street_furniture.json` (3948988 bytes) - curated shipped layer
- `blue-water/map/full_fidelity/osm_street_furniture.json` (1917909 bytes) - raw Overpass elements, complete tags retained
- this file

Nothing existing was edited: `osm.json`, `metadata.json`,
`build_corridor.py`, `build_doors.py`, and the diorama site are untouched.
Coordinates reuse build_corridor.py exactly (origin lat 43.0, lon -82.45;
x east, z south, metres). Corridor bbox lon -82.485..-82.30,
lat 42.935..43.045. West/east split: west x < 2900 (Port Huron side),
east x >= 2900 (Sarnia side). License: ODbL 1.0, (c) OpenStreetMap
contributors.

## Measured audit (before deriving)

Raw Overpass pull in 12 latitude bands (same banding as build_corridor; `traffic_signals:*`/`crossing:*` pulled on highway/railway nodes because bare key-regex queries full-scan and time out on the public instances):
nodes `highway=traffic_signals|stop|give_way|crossing|street_lamp`,
`man_made=street_lamp`, any node with `traffic_signals:*` or `crossing:*`
tags, and highway ways carrying `lit` / `maxspeed` / `oneway` tags
(full tags retained in the sidecar). The corridor pipeline's original
query never pulled any of these node types, which is why the shipped
corridor had only 98 props lamps and no signals at all.

| measured type | west | east | total |
|---|---|---|---|
| node highway=crossing crossing=(none) | 761 | 124 | 885 |
| node highway=crossing crossing=marked | 31 | 11 | 42 |
| node highway=crossing crossing=pedestrian | 0 | 1 | 1 |
| node highway=crossing crossing=traffic_signals | 12 | 26 | 38 |
| node highway=crossing crossing=uncontrolled | 734 | 260 | 994 |
| node highway=crossing crossing=unmarked | 1780 | 845 | 2625 |
| node highway=give_way | 0 | 3 | 3 |
| node highway=stop | 4 | 27 | 31 |
| node highway=street_lamp | 99 | 27 | 126 |
| node highway=traffic_signals | 73 | 87 | 160 |
| node with crossing:* tag | 2532 | 1148 | 3680 |
| node with traffic_signals:* tag | 3 | 15 | 18 |
| props lamps already in osm.json (source unknown) | 101 | 1 | 102 |
| way lit=no | 80 | 5 | 85 |
| way lit=yes | 54 | 33 | 87 |
| way maxspeed=* | 135 | 515 | 650 |
| way oneway=-1 | 1 | 0 | 1 |
| way oneway=no | 61 | 36 | 97 |
| way oneway=yes | 647 | 723 | 1370 |

## Derived layer counts

Tiers are never blended: **measured** = OSM/props position, **derived** =
computed from measured geometry/tags, **estimated** = modelled placement.

| layer | total | by tier | west | east |
|---|---|---|---|---|
| signals | 134 | derived 134 | 71 | 63 |
| streetlights | 17000 | derived 16866, measured 134 | 11886 | 5114 |
| stop_signs | 3157 | derived 3126, measured 31 | 2414 | 743 |
| yield_signs | 3 | measured 3 | 0 | 3 |
| blades | 6595 | derived 6595 | 5215 | 1380 |
| speed_signs | 396 | derived 396 | 87 | 309 |
| oneway_signs | 103 | derived 103 | 31 | 72 |
| crossings | 4585 | measured 4585 | 3318 | 1267 |

Signals: 160 measured approach nodes grouped
into 134 intersection groups (cluster radius 35 m);
119 groups are a single measured node.
Pedestrian heads: 28 of
40 ped-signal crossing nodes attached to a
signal group within 45 m (the rest remain in the crossings layer).

### How each layer was derived

- **Signals** - measured nodes clustered within 35 m; group centre is the
  mean (derived). Each node is an approach head position (measured).
  `facing_deg` is the bearing from node toward cluster centre (direction
  of travel), or the `traffic_signals:direction` / `direction` tag when
  present (numeric/cardinal parsed; forward/backward approximated against
  the nearest road segment's stored direction). A renderer placing a head
  AT the node should face the lenses opposite (`facing_deg + 180`) toward
  approaching traffic, or offset the head to the far side and face it
  back. Singleton groups fall back to the nearest road segment's bearing.
- **Streetlights** - measured: OSM lamp nodes + the 98 props lamps from
  osm.json deduped within 8 m (8 props lamps kept,
  134 measured total). Derived: along `lit=yes` ways
  (332) and arterial classes primary/secondary/
  tertiary/trunk (30549) at 40 m spacing, alternating
  sides, 6 m offset from centreline, `arm_dir_deg` toward the road.
  Estimated: named residential streets in built-up areas (address +
  building density proxy, 250 m cells) at 60 m spacing, density-
  prioritised until the 17000-lamp cap
  (0 placed of 28789 candidates
  over 1898 km of named residential frontage).
- **Stop signs** - measured nodes (31) with facing
  from direction tag, else outward from the nearest intersection.
  Derived (3126): minor-road approaches (residential/
  service/unclassified/living_street) meeting an arterial (tertiary+,
  links included) at osm.json intersections, placed 8 m back from centre
  and 4 m to the right shoulder of approaching traffic, facing that
  traffic; signalized intersections (signal group within 40 m) skipped.
  Unnamed service stubs under 50 m (driveways/parking aisles) are excluded.
- **Yield signs** - measured `highway=give_way` nodes only; no derived
  placement (yield placement rules are not inferable from geometry alone).
- **Street-name blades** - all 6595 osm.json intersections;
  names are measured, position is the intersection's sign position
  (sx, sz) - tier derived overall. `dirs` are the intersection's unit
  direction vectors per named street.
- **Speed signs** - measured `maxspeed` value, position derived at way
  midpoint offset 6 m to the right of travel, facing approaching traffic;
  mph vs km/h kept from the tag (bare numbers assumed km/h per OSM
  convention and flagged in `src`); deduped by value+unit+street within
  200 m; 0 unparsable values (e.g. "signals") skipped.
- **One-way signs** - sparse by design: `oneway=yes` + named + arterial
  only, midpoint placement, deduped by street within 250 m, cap 300.
- **Crossings** - measured crossing nodes with their `crossing` kind,
  retained whole so renderers can paint crosswalks / place ped heads.

## Era model (renderer gates)

All era years are estimates; per-intersection install dates are not in
open data. Nothing in this layer belongs in an 1850 scene.

| layer | era_from | tier | note |
|---|---|---|---|
| signals | 1930 | estimated | electric traffic signals; no per-intersection install dates in open data |
| ped_signals | 1950 | estimated | pedestrian signal heads postdate vehicle signals |
| streetlights | 1900 | estimated | electric street lighting; gas/oil lamps existed earlier in both downtowns but positions are not modelled |
| stop_signs | 1925 | estimated | 1920s stop-sign adoption; exact local dates unknown |
| yield_signs | 1950 | estimated | yield sign introduced in the US in 1950 |
| blades | 1900 | estimated | street-name blades; earlier eras used building-mounted / painted signs, not modelled |
| speed_signs | 1930 | estimated | posted numeric speed limits |
| oneway_signs | 1930 | estimated | one-way regulation signage |
| crossings | 1930 | estimated | marked crosswalks; unmarked crossings are a modern legal concept |

## Working-state model (consumer-applied, not baked in)

The shared source carries position/type/tier/era only.

- **Time Machine**: functioning fraction 1.0 - every signal cycles,
  every lamp lit at night, every ped head works.
- **BLUE WATER**: sporadic, deterministic seeded hash per record so the
  same world seed gives the same dark corner on every machine and load:

```
fnv1a32(s): h = 2166136261; for byte b in utf8(s): h = (h ^ b) * 16777619 mod 2^32; return h
u(record) = fnv1a32(f"{world_seed}:{record_type}:{record_key}") / 2^32   # in [0,1)
record_key = osm_id if present else f"{round(x)},{round(z)}"  (metre-rounded coords)
district = fnv1a32(f"{world_seed}:district:{floor(x/1000)},{floor(z/1000)}") / 2^32
lamp:    working if u < 0.35 + 0.35*district; flicker if u < 0.55 + 0.35*district; else dead
signal:  working if u < 0.30 + 0.40*district; flash_red if u < 0.65 + 0.25*district; else dark
ped head follows its parent signal group state
```

District variation: 1 km cells shift the working fraction (lamps 35-70%
working, signals 30-70% by district) so some districts read maintained
and others abandoned. Thresholds are starting tuning owned by the BLUE
WATER consumer; changing them never requires regenerating this layer.
Signs/blades have no powered state; damage/weathering is an art choice.

## Honest cuts

- **Residential lamps are capped, not complete.** Named residential
  frontage is ~1898 km; at 60 m that alone is
  ~28789 lamps, and derived arterial/lit lamps already
  consume most of the 17000 budget. Estimated lamps fill the
  remainder highest-density first, so downtown grids are lit and sparse
  subdivisions are cut. Re-run with a larger `--lamp-cap` to fill more.
- **Singleton signal groups** (119 of
  134) are one measured node, common in US OSM mapping.
  The other approach heads are not invented here; a renderer may
  synthesize them from intersection geometry, but they would be
  estimated, not measured.
- **Measured lamp coverage is thin** (134 measured of
  17000 total). Almost every lamp position is
  derived/estimated from road geometry; spacing/offset are modelling
  choices, not surveyed pole positions. `lit=no` ways get no derived
  lamps from the lit rule but may still get arterial-class lamps.
- **Stop-sign derivation only covers minor-meets-arterial.** All-way
  stops at residential/residential junctions, school crossings, and
  private-lot exits are not modelled; measured nodes cover only what
  OSM has mapped.
- **Speed/one-way sign positions are way midpoints**, not surveyed sign
  posts; one sign per street segment cluster, not per regulatory
  placement. Bare-number maxspeed assumed km/h (flagged in `src`) - on
  the Michigan side that assumption can be wrong where mappers omitted
  "mph".
- **Era years are population-level estimates.** A 1930 gate means "signals
  existed by then", not "this intersection was signalized in 1930".
  Gas-era lighting, building-mounted street names, and pre-1920s traffic
  control are not modelled.
- **No renderer work**: this lane is data only. Instancing, head/lens
  models, sign-face textures, light pools, and the BLUE WATER state
  application are consumer work.
