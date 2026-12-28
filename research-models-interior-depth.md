# Interior depth — furniture sets by room, era, and style persistence

Model program category 9/10 (the maintainer ranked 2026-12-24). Deliverable:
`site/models-interior-depth.js` only — no index/interiors edits, no deploy.
Companion to `site/interiors.js` (whole-home archetype interiors) and
`site/building-interiors.js` (named-building interiors): this module is the
reusable furniture-set library those lanes (or a future coordinator pass)
can drop into a room shell. Original procedural geometry only, no brands,
no logos, no traced imagery. CC0/MIT asset intent (the maintainer law).

## Honest label

ROUGH / ESTIMATED, same as the interiors lane. No per-home furniture
inventory exists in the data. Sets are archetype reconstructions: furniture
forms from decade furniture history, appliances/systems from the adoption
timelines already sourced in `research-era-interiors.md` §3–§5 (heating,
lighting, plumbing, kitchen, radio/TV), decor from the seeded
style-persistence model (§6 there). Never present a set as a specific
family's actual room.

## API

```js
// after THREE
var g = window.PHTMInteriorDepth.roomSet('kitchen', 1950, 'keeper');
// g: THREE.Group, floor y=0, centered on origin, focal wall toward -Z
//    (seating faces -Z; entry/viewer side is +Z).
// style: 'keeper' | 'gradual' | 'updater' (default 'updater' = era-true),
//        or { type, seed }, or a numeric style year.
// 4th arg opts: { seed, backdrop: false } — backdrop panels (blackboard,
//        church screen, basement paneling) can be suppressed.
// g.userData: { room, era, year, style, formYear, systemsYear, label,
//               note, items:[{id,label}], bounds, triCount,
//               materialCount, estimated:true, basis }
window.PHTMInteriorDepth.sets.parlor_1890('keeper'); // same, era-anchored
window.PHTMInteriorDepth.describe('bathroom', 1890); // metadata, no THREE
```

Rooms: `parlor` (alias `living`), `kitchen`, `bedroom`, `bathroom`,
`dining`, `basement`, `office`, `store`, `school`, `church`.
Era anchors: 1890 / 1920 / 1950 / 1970 / 2026 (`roomSet` snaps any year
1850–2026 to the nearest anchor; form/systems years use the actual year).

## Style persistence (the point of the category)

the maintainer: "some people keep their style even as they age." Reuses the
interiors-lane model (keeper 18% / gradual 52% / updater 30% seeded
distribution lives in `interiors.js`; here the type is an input):

- **Form year** = era year − lag (keeper ~35 yr, gradual ~14 yr,
  updater ~2 yr). Furniture forms + palette are keyed to form year, so a
  keeper 1970 parlor wears a c.1935 overstuffed suite and a keeper 2026
  living room wears c.1991 oak-and-floral.
- **Systems year** = era year − min(15, lag × 0.35), matching
  `interiors.js systemsYear()`: people keep the sofa, still buy a TV.
  Appliances/electronics (fridge, range, TV, washer) key to systems year,
  so the keeper 1950 kitchen has a refrigerator but a Hoosier-era table.
- Palette tint: keeper colors are darkened/desaturated (faded, kept),
  gradual slightly, updater full era saturation. Palette bands follow
  `research-era-interiors.md` §5 (deep green/burgundy pre-1900 → sage/oak
  1900s–10s → cream/rose 1920s–30s → pastel 1940s → pink/aqua/gray 1950s
  → avocado/harvest/orange 1960s–70s → mauve/beige 1980s–90s → gray/white
  2010s+), seeded variant per set.

## What changes per room (form year drives furniture, systems year drives kit)

- **Parlor/living** — 1890: settee + parlor chairs, upright piano,
  phonograph horn, fireplace focal, grandfather clock, oil lamp.
  1920: overstuffed sofa, console radio, fireplace. 1950: sofa suite,
  B&W console TV with rabbit ears, table lamps. 1970: low sofa, color
  console TV, shag rug. 2026: sectional-ish sofa, flat-screen on stand,
  floor lamp. Keeper variants lag one-to-two furniture generations.
- **Kitchen** — icebox (wood, top ice compartment) → rounded-top fridge
  (1930s–50s) → pastel/almond boxy → stainless French-door. Wood/coal
  cook range with warming shelf + stovepipe → legged gas range → boxy
  range → slide-in. Pump + basin → apron farmhouse sink → steel cabinet
  sink → undermount in stone-look counter. Hoosier cabinet + work table
  → built-in painted cabinets → laminate → shaker. Dinette appears
  mid-century. (Adoption windows: research-era-interiors §3 — fridge
  seeded 1928–48 there; here systems year <1932 shows the icebox.)
- **Bedroom** — high wood/iron bedstead + washstand + wardrobe +
  chamber-pot note (pre-bath) → wood bed, mirrored dresser → chenille-
  spread bed, vanity → dresser + clock radio, shag → platform bed,
  nightstands, dresser/TV.
- **Bathroom** — 1890: **no indoor bath** — washstand, pitcher/basin,
  commode; `userData.note` states the privy/outhouse is outside and not
  modeled in the set (same honesty rule as interiors.js). 1920: clawfoot
  tub, high-tank toilet, pedestal sink. 1950: alcove tub, pastel suite,
  low tank. 1970: avocado/harvest suite, vanity cabinet, shower head.
  2026: tub/shower with glass screen, vanity, modern toilet. Keeper 2026
  keeps a c.1991 oak vanity.
- **Dining** — round pedestal table + press-back chairs + sideboard +
  china cabinet → rectangular oak + buffet → table + hutch → pendant
  era → modern table/sideboard.
- **Basement** — 1890: coal bin, canning/root storage, laundry tubs,
  cistern. 1920: octopus gravity furnace with duct stubs, coal bin,
  canning shelves, wringer tubs, workbench. 1950: converted furnace,
  empty coal-bin remnant, wringer washer, canning (chest freezer joins
  at systems year ≥1952, per the interiors-lane timeline).
  1970: forced-air furnace + trunk duct, washer/dryer, paneled rec-room
  corner (sofa + TV) when form year reaches the rec-room era.
  2026: high-efficiency furnace, water heater, front-load pair, storage
  totes; keeper keeps the paneled rec room. (Basement systems:
  research-era-interiors §4.)
- **Office** — rolltop desk + safe + oil lamp → flat oak desk +
  typewriter + steel files → steel desk + rotary phone → wood-grain
  desk + credenza → desk + dual monitors + mesh chair.
- **Store** — long wood counter, shelf wall with jars/goods, brass-look
  register, scale, barrel → glass display counter → checkout counter +
  cooler chest → conveyor checkout lane + gondola shelving → checkout +
  self-checkout kiosk + gondolas. Generic goods only, no brands/labels.
- **School** — double desks with inkwells + recitation bench + slate
  board → attached seat-desks in rows + globe → metal/wood desks →
  molded chair-desks + projector cart → tables/chairs + whiteboard +
  laptop cart.
- **Church** — dark wood pews (two banks, center aisle), tall pulpit,
  communion table → lighter pews, lectern → pews + choir chairs →
  padded pews → chair rows, low platform, music stands, screen.
  Generic archetype; plain furnishings only.

## Geometry / perf

Merged `BufferGeometry` per material color (house Batch pattern from
interiors.js/building-interiors.js): boxes, low-segment cylinders, low-poly
spheres; `MeshLambertMaterial`, emissive insets for screens/lamps/fire;
one transparent material where glass is needed (shower screen, display
case). No textures, no lights, no imports. Budget: every set < 6,000
triangles (selftest-enforced; typical 1,200–3,500), one interior set at a
time per room is trivially cheap; dispose via `disposeSet(group)`.

## Integration notes (coordinator)

- Load after THREE; nothing here edits index.html or interiors.js.
- Place group at room center on the floor, rotate so -Z faces the focal
  wall. `userData.bounds` gives the footprint for fit checks;
  `userData.items` is the museum-label item list; show `userData.label` /
  `basis` / `note` (bathroom privy note especially) on entry.
- To match a whole-home interior, pass the household type from
  `PHTMInteriors.householdProfile(seed).type` as style and the same seed.
- Backdrop panels (`opts.backdrop:false` to suppress) are set dressing
  for standalone display; suppress when the room shell provides walls.

## Sources

- `research-era-interiors.md` (this workspace) §3–§6 — systems adoption
  timelines, basement evolution, decade decor, persistence model, and its
  cited sources [1]–[14]. This module reuses those windows rather than
  re-deriving them.
- `research-building-interiors.md` archetype notes (church/school/store)
  for the generic institutional sets.
- Furniture-form sequencing (settee→overstuffed→sectional, Hoosier→
  built-ins, clawfoot→alcove→vanity suite, rolltop→steel→monitor desk,
  pew→chair rows) is standard secondary-source furniture history,
  treated as estimated like the rest of the lane. No imagery shipped or
  traced; all geometry original.
