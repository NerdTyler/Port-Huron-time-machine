# Era vehicle models — reference notes (2026-12-24)

the maintainer order: "keep going assets, Time Machine cars eras reference photos
real cars good spread." Fleet mix/density/palettes remain
`research-traffic-fleet.md`; this file is the model-shape reference.

Law: open photos first, Google only as gap-fill reference; written notes,
original procedural geometry, **no badges/logos/model trim shipped**.
Brand names below are research shorthand for a silhouette, never rendered.

## Reference sources consulted (open)
- Wikimedia Commons, Category:Ford Model T (1924–1925) Touring —
  https://commons.wikimedia.org/wiki/Category:Ford_Model_T_(1924%E2%80%931925)_Touring
  and (1917–1922) Touring category: high upright body, folding top,
  thin spoked wheels, flat radiator shell, running boards, black paint.
- Wikimedia Commons, 1924 Ford Model T Tudor Sedan; 1920 Model T fire
  truck (CC0): closed-car greenhouse, ladder/hose fire body proportions.
- Wikimedia Commons, Category:Automobile tailfins (174 files): late-50s
  fin height/spear chrome, two-tone breaks, whitewalls.
- Wikimedia Commons, 1955 Ford Country Squire (Smithsonian), 1964 Ford
  Country Squire, Plymouth Suburban category: wagon greenhouse length,
  woodgrain panel placement, roof rails era.
- Library of Congress / Digital Library of Georgia horse-drawn ice wagon
  (1899–1900) and LOC delivery-wagon imagery: big rear wheels, box bed,
  driver bench, draft horse harness/collar proportions.
- Existing local research: streetcar dates/liveries, bus history,
  colour palettes, dimensions table (research-traffic-fleet.md §10.4).

Google Maps/Street View: not needed this pass — modern silhouettes are
generic (crossover/crew-cab/EV) and well covered by open photos.

## Model spread shipped (`site/vehicles-models.js`)
64 variants across the 16 fleet classes, era-gated with fleet lag
(variant available from-2 to to+6 years at spawn):
- Horse: farm/dray/covered-delivery/lumber wagons, buggy, surrey,
  enclosed cab, stagecoach, horse + electric streetcars. Spoked/wood
  wheels, harness collar, loads (barrels/crates/lumber).
- Brass: runabout, touring, closed — brass radiator/lamps, folding top.
- Model T era: touring, roadster (turtle deck), closed sedan.
- 1930s/40s: sedan, coupe, fastback, woody wagon; upright chrome grille,
  separate fenders, running boards.
- 1950s: sedan, hardtop, wagon (woodgrain), convertible; tailfins,
  two-tone cream roofs, whitewalls, chrome bumpers/spears.
- 1960s: sedan, muscle coupe (scoop, alloys), compact, wagon.
- 1970s: land yacht, personal-luxury coupe (opera window, vinyl roof),
  woodgrain wagon, compact; rectangular lamps, earth palettes.
- 1980s: boxy sedan, hatchback, early minivan, wagon, boxy SUV.
- 1990s: aero sedan, minivan, coupe, wagon, large SUV, extended cab.
- Modern: sedan, hatch, EV sedan (blank nose, LED bars), compact,
  crossover, large SUV, EV crossover, crew-cab pickup (tonneau).
- Pickups every era: early, 50s stepside, 70s, 90s extended, modern crew.
- Trucks: stake, box, dump, tanker (Chemical Valley), cargo van, semi.
- Buses: early motorcoach, rounded transit, boxy transit, low-floor,
  school (warning lamps). Bank/era windows unchanged from fleet research.
- Roles (generic liveries, no text/badges): taxi (roof sign + checker
  stripe, black pre-1950 then yellow), police (white doors, red/blue
  light bar), fire (ladder, hose bed, brass bell; horse wagon pre-1925),
  ambulance (red stripe/cross, beacon). Rare spawn rates ~3–5% of
  eligible classes.

Detail: extruded side profiles (sloped hoods/greenhouses/fastbacks),
cylinder wheels with whitewalls/alloy spokes/wood spokes, wheel-arch
shadow discs, glass greenhouses with paint/two-tone/vinyl roofs, chrome
grilles/bumpers/side spears, door lines, mirrors, era lamps
(round → rectangular → LED), head/taillight glow scaled by era at dusk.

Perf: instanced per variant+role (lazy), avg ~2,026 tris/model, max
~3,936 (dray). Mobile caps unchanged (95 vehicles coarse). Parked,
traffic, lifecycle hero cars, and steal-drive all share the same
variant/role/colour (exit preserves the car you took).

## Blender / CC0
`argutus-assets/blue-water/src/vehicles_era.py` mirrors the catalogue
for .blend generation on the Steam Machine pipeline. NOT YET RUN —
no Blender on this VM (same honest cut as heroes batch 1). In-engine
models are the shipped artifact; .blend sources follow the maintainer law when
the pipeline runs.

## Honest cuts
- Silhouettes are generic era archetypes, not measured per-model scans;
  proportions from reference photos + dimensions table, labelled as such.
- Horses are stylised (barrel/neck/head/legs/harness), not animated gait.
- No motorcycles/bicycles yet (fleet research §10.3 specials queue).
- Screenshots: headless WebGL blocked in this environment; proof is the
  software-rendered era lineup (shots-vehicles/era-lineup.png) + audit.
  the maintainer's street-level view is the verdict.
