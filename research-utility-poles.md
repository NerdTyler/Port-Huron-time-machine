# Utility poles, powerlines, streetlights, hanging signals

the maintainer 2026-12-25 15:10 EST: "add powerlines/utility poles, base it off
of real life, and fix the streetlights to resesmlbe real life, with
the hanging style signals"

## Data tiers (never blended)
- **Measured**: OSM Overpass snapshot 2026-12-25
  (`historical/osm-power/power.json`, ODbL): 328 power ways
  (247 shipped after simplification), 2,785 pole/tower nodes.
  Voltages real: 40 kV subtransmission (140 ways), 120 kV ITC (77),
  230 kV (23), 24/13.2/4.8 kV distribution fragments. Operator names
  dropped at bake (personal-strip precedent); voltage/cables kept.
- **Derived**: local distribution is not mapped in OSM (4 minor_line
  ways in the whole bbox), so 27,542 poles derived along real street
  alignments: one side (hash-seeded), behind curb (width/2+2.4 m),
  spacing by class (primary/secondary 55 m, tertiary 60, residential
  75, unclassified 90). Side/spacing estimated, alignment real.
- **Estimated**: downtown underground cores (PH Huron/Military r=520 m,
  Sarnia Christina/Front r=480 m) — no distribution poles, as in real
  life where utilities are buried; boundary approximate.

## Forms (original procedural geometry, reference notes only)
- Distribution: 11 m wood pole, two crossarms, glass insulators,
  transformer cans on ~16% (seeded), 4 conductors (3 primary +
  neutral) with catenary sag.
- Transmission: steel monopole + arms (tower nodes), wood H-frame
  (pole nodes), conductor count from OSM cables tag, height by
  voltage (120 kV 25.2 m, 40 kV 15.8 m, lower 12.5 m).
- Telegraph/telephone era 1870-99: shorter poles, three stacked
  crossarms, sparser (1/3 density) on the same alignments.
- Era gates: telegraph 1870-99, distribution 1900+, transmission
  1930+. All estimated brackets; PH gas streetlights documented
  first lit 13 Dec 1870 (research-historical-sources.md).

## Streetlights by era (same positions, form + glow change)
- 1870-99 gas lantern post, warm dim glow.
- 1900-54 acorn globe on fluted post.
- 1955-2011 cobra-head, sodium-orange glow.
- 2012+ LED cobra, white glow.
District survival (downtown acorn posts today) not split — estimated.

## Signals: hanging span-wire + mast arm
Michigan practice: most PH intersections hang heads from span wires
corner-to-corner. Implemented: wood span poles flanking each hanging
approach, sagging span wire, hanger, head over approach lanes with
tunnel visors + backplate. Downtown/older groups span-wire, ~62%
elsewhere (hash), rest mast-arm — split estimated, no per-junction
survey. Pre-1960 all-span-wire not separately gated (style fixed per
group; honest cut). Lenses cycle as before.

## Perf
Instanced poles (tile-culled 2 km), tile-merged wire line segments,
COARSE stride 2 on distribution poles/wires. utility.json 1.1 MB.

## Honest cuts
Street View not viewed (generic lane, no live browser) — forms from
documented Michigan/Ontario practice + OSM geometry. Per-street pole
side, transformer spots, signal style per junction, underground
boundaries all estimated. Service drops to houses not modeled.
