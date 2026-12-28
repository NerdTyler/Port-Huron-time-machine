# Sidewalks, driveways, concrete slabs, door facing (the maintainer 2026-12-27 13:10 EST)
"make sure sidewalks are accurate along with driveways and concrete slabs
matching the streetview or sattelite footage" +
"with doors pointing the right way based on streetview footage"

## Reference honesty
Street View was NOT viewed in this lane (generic subagent, no live
browser). Standing law: Street View/review photos are look-notes only,
never scraped/traced/shipped. This slice used OSM measured geometry,
the corridor door bake (address-street facade), aerial-era surface
research already in research-street-surfaces.md, and built-up frontage
derived from building footprints. Per-building door bay / sidewalk
presence refinement from Street View remains queued for a
browser-capable lane or the maintainer photos. Tiers never blended.

## Audit findings (live v1.0.80 data)
- Sidewalks: OSM sidewalk tags sparse; bake derived BOTH sides for
  every primary/secondary/tertiary/residential segment = 6,434 km of
  derived sidewalk, including rural highway stretches; village
  unclassified main streets got none. Derived ribbon was whole-segment
  (suppressed only if its midpoint touched a mapped footway), fixed
  1.9 m width at fixed offset, downtown gap between curb and walk.
- Mapped footways: 7,860 ways; 3,171 subtype=sidewalk + 715 footway
  (measured centreline, width estimated), 2,730 crossings.
- Driveways: 12,291 mapped OSM driveway centrelines (measured) were
  DOUBLE-DRAWN: 12,660 service=driveway segments rendered as 5.5 m
  service roads (11,919 identical geometry) plus a 3 m driveway ribbon
  at the same lift. No curb aprons. Houses without mapped driveways
  (most of 72,845 enterable houses) had no slab at all.
- Concrete: one shader branch, 6 m joints for road/sidewalk/driveway
  alike; parking-lot concrete UV was x*0.01 (no real joints).
- Doors: corridor bake already carried door point + outward normal +
  tier for 109,814 buildings (measured 4 / derived 103,455 /
  estimated 6,355; 38,852 none: garages/sheds/agricultural/small),
  chosen facing the ADDRESS street. build.py dropped it; renderer
  faced the nearest non-service street from the centroid -- wrong on
  corner lots and alley-fronting houses, door bay seeded not baked.

## Fix
- build.py ships door [x,z,nx,nz,tier] as 7th building tuple field;
  buildings.json updated alignment-verified (bbox centre, 0 mismatch).
  Renderer: porch/dormer/windows/door/walkway face the baked normal,
  door bay from baked door projection, walkway 1.5 m concrete slabs
  along the normal to the faced street, generic entrances centred on
  the baked door, homeRecs carry door normal for driveway alignment.
- Sidewalks per 40 m chunk/side: mapped footway wins; else built-up
  frontage (buildings that side, 42 m residential / 65 m arterial
  commercial setback) + town-centre distance decides presence.
  Downtown 3.2 m paved to curb (boardwalk -> concrete 1905 W / 1901 E),
  arterial 1.8 m, residential 1.5 m, grass verge + curb only where a
  sidewalk is present. Audit simulation: derived sidewalk
  6,434 km -> ~2,152 km at 42 m (arterial 65 m raises main-street
  coverage: Pine Grove frontage-present 2.7 -> 8.8 of 16.2 km both
  sides; Gratiot 4.6 -> 15.9 of 66.2 -- rural tails stay bare).
- Driveways: service-driveway road ribbons skipped (counted);
  mapped driveways width by length (3.2/3.8/4.6 m), gravel ->
  concrete slab 1945, curb apron quad at street end cutting the
  sidewalk. Derived house slabs where no mapped driveway within 9 m:
  door-side offset, single 3.0 m / double 5.6 m post-1975, dirt ->
  gravel 1922 -> concrete (76%) or asphalt (24%) at pave year
  (build year postwar, 1948-71 estimated prewar), apron at street.
- Concrete slabs in shader: sidewalk 1.5 m control joints + edge
  joints, driveway 3 m joints + tyre polish, road 6 m joints,
  per-slab tone; parking-lot concrete joints on world z.
- Patios: existing yard-module concrete patio 1948+ / wood deck
  1970s+ (seeded, estimated); not re-aligned in this slice.

## Tiers
- Measured: mapped footway centrelines, mapped driveway centrelines,
  4 OSM entrance doors.
- Derived: door facade/normal from address street (103,455),
  sidewalk presence from frontage, apron placement.
- Estimated: sidewalk/driveway widths, era years, derived house
  driveway side/surface, door bay where tier=estimated (6,355).

## QA owed
the maintainer eye-level: Huron Ave downtown walk width/curb, Pine Grove and
24th Ave sidewalk gaps vs real, a corner-lot house door facing its
address street, driveway apron crossing a sidewalk, slider
1900 boardwalk / 1950 concrete, Deck perf.
