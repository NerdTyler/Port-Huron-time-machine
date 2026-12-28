# Street furniture models — era dates, confidence, integration

Category 2/10 of the maintainer's model program (ranked 2026-12-24). Deliverable:
`site/models-street-furniture.js` (`window.PHTMFurniture`), a model-quality
upgrade module only. Placement is NOT rewritten: the shipped layer
(`research-street-furniture.md`, live v1.0.13) already instances signals
(122 groups), lamps (9000), stops (1386), blades (2674), speeds (336),
one-ways (82), yields (3) in `index.html`. The coordinator swaps the
instanced box geometry for these builders; no `index.html` edit and no
deploy were made by this lane.

## API

```js
window.PHTMFurniture = {
  builders: { name: (THREE, opts) => THREE.Group },  // (opts) + global THREE also works
  eraFor(name, year[, side]),   // variant key for that year, or null = absent
  eras, meta,
  partsGeometry(THREE, nameOrGroup, opts),  // per-part merged geometry
  mergedGeometry(THREE, nameOrGroup, opts), // one vertex-coloured geometry
  stats(THREE, name, opts)                  // meshes/tris/parts/size
}
```

- `opts`: `{year, side, lod, ...extras}`. `side`: `'US'|'CA'` (aliases
  `'west'/'W'` Port Huron, `'east'/'E'` Sarnia). `lod:0` = instanced-mass
  (fewer segments, no chains/bolts/joint spheres).
- Conventions match `heroes-models.js`: group at origin, ground y=0,
  metres, +Z front (sign faces, lenses, mailbox slot, bench sitter,
  shelter opening). Lamp arms and signal mast arms extend **+X** so the
  shipped `yawForX(arm_dir_deg)` lamp placement works unchanged; a mast
  signal head still faces +Z (arm perpendicular to travel, as built —
  note the shipped renderer runs its arm along travel instead, so the
  coordinator must yaw mast signals by lens facing, not arm direction).
- Specific-era builders always build their model; `eraFor` says whether
  it belongs in a year. Dispatchers (`streetLamp`, `signalHead`) return
  an empty group with `userData.absent=true` before their first era.
- Extras: `bladeSign {names:[a,b], pole}`, `speedSign {value}`,
  `modernSignal {mast, armLen, pole, backplate, housing}`,
  `fourWaySignal {mount:'hang'}`, `semaphoreSignal {state:'go'}`,
  `pedSignal {count, pole}`, `acornLamp {crook}`, `bench {length}`,
  `hydrant {color, bonnetColor, flowColor}`, `mailbox` (side-driven),
  `trashCan {recycle}`, `bikeRack {count, style:'grid'|'wave'}`,
  `newspaperBox {count, label, color}`, `busStop {shelter, bench}`,
  `parkingMeter {twin, kiosk}`, `fire/policeCallBox {number, lamp}`.

### Instancing (merged-geometry helper)

`partsGeometry` returns non-indexed `position+normal+color` geometry per
part, transforms baked, model at origin — the same shape as the shipped
`boxGeo` + `MeshLambertMaterial({vertexColors:true})` instancing:

| part | material | use |
|---|---|---|
| `solid` | Lambert vertexColors | workhorse, one InstancedMesh per model type |
| `lens-red/amber/green` | Basic vertexColors | scale by phase, as the shipped lens meshes do |
| `glow` | Basic vertexColors | dusk opacity/colour, replaces fixture+glow meshes |
| `glass` | transparent | shelter/lantern/newspaper glazing |
| `textPlanes` | records `{text,w,h,fg,bg,position,rotationY}` | keep the shipped canvas atlas (crisp text, one draw for 2674 blades) |

Measured budgets (selftest): cobra-head lod0 **126 solid tris**, LED lod0
92, blade lod0 64, stop lod0 124, modern signal mast 432, four-way 944.
9000 lamps at lod0 ≈ 0.8–1.1M solid tris + 12-tri glow panels (vs 36
tris/lamp shipped) — coordinator call: full swap, distance LOD, or
near-field only. Sign centres/heights deliberately match the shipped
geometry (stop/yield centre y2.55, blade y3.42/3.08, lamp fixture
x2.75 y7.32, pole 7.5) so placement math carries over.

## Era table and confidence

Dates are national-standard / first-install dates. **No per-street
Port Huron or Sarnia install dates exist in open data**; local adoption
lagged by unknown years, and old fixtures survived alongside new ones
for decades. Treat every boundary as ±5–15 years locally. Confidence:
**H** = documented standard date, **M** = documented nationally, local
timing estimated, **L** = modelled estimate.

| model | era in code | basis | conf |
|---|---|---|---|
| gasLamp | 1860–1925, dispatch <1890 | gas street lighting from 1816 Baltimore / 1834 Boston; cities converted to electric 1900s–1910s, residential gas lingered | M |
| arcLamp | 1882–1920, dispatch 1890s | Brush arc lights Cleveland 1879, Wabash 1880, LA 1882; arc era 1880s–1900s, displaced by incandescent | M |
| acornLamp | 1905–1960, dispatch 1910–54 | ornamental incandescent (acorn globe, bishop's crook) 1900s–1930s installs | M |
| cobraHeadLamp | 1955+ | mercury vapour 1948; cobra-head fixture unveiled 1957 (Westinghouse OV-25); HPS amber from ~1970 (lens colour switches in code) | H/M |
| ledLamp | 2009+, dispatch 2012+ | LED pilots 2007–09 (Ann Arbor MI early), LA retrofit 2009–13; local conversion year unknown | M/L |
| semaphoreSignal | 1905–1930 | officer-worked semaphore arms common in US cities 1900s–1920s; Morgan 3-position patent 1923 | M |
| fourWaySignal | 1920–1950 | Potts 4-way 3-colour, Detroit 1920 (Woodward/Fort); 3 colours standard by mid-1930s | H |
| modernSignal | 1935+, dispatch 1940+ | vertical 3-section; shipped layer gates signals at 1930 (estimated) — model extends earlier only if coordinator wants downtown semaphore/four-way eras | M |
| pedSignal | word WAIT 1945, DON'T WALK 1961, symbol ~1980, countdown 2004+ | 1961 MUTCD WAIT→DON'T WALK documented; symbol/countdown boundaries estimated; shipped gate 1950 | M/L |
| stopSign | white 1915, yellow octagon 1924–53, red 1954+ | first Detroit 1915; 1935 MUTCD yellow octagon; 1954 revision red/white (fade-resistant red). Canada assumed same timeline — unverified | H (US) / L (CA) |
| yieldSign | keystone 1950, yellow triangle 1954–70, red/white 1971+ | Riggs, Tulsa 1950; MUTCD 1954; 1971 red border/white centre | H |
| bladeSign | enamel dark <1950, US green / CA blue after | shipped renderer already uses green west / blue east; enamel-era colours estimated | L |
| speedSign | 1925+; CA km/h from Sep 1977 | Canada changed every speed sign mph→km/h Labour Day weekend 1977; Ontario legend MAXIMUM + km/h tab (Reg. 615, plate ≥60×75 cm) | H (metric) / M |
| oneWaySign | 1930+ | shipped layer gate | M |
| bench | cast-iron/wood, concrete 1950s, steel 1990s | generic municipal evolution, no local data | L |
| hydrant | 1870+ | cast-iron hydrant form stable for a century; finial/chains/bonnet changes are modelled, colour kept red both sides (Sarnia flow-coding unverified, `flowColor` opt-in) | L |
| mailbox US | post box 1858, freestanding 1894, dark green 1909, olive drab post-WWI–1954, red/white/blue 1955–70, dark blue 1971+ | USPS collection-box history | H |
| mailbox CA | red throughout freestanding era | Canadian boxes painted red (the 1894 US freestanding design copied Canada's); white band + CANADA POST text modern | M |
| trashCan | wire basket 1900s, steel drum 1950s, slatted 1990s | generic | L |
| bikeRack | grid 1950+, inverted-U/wave 1990+ | schoolyard grid racks mid-century; U-rack municipal standard later | L |
| newspaperBox | coin box 1950+, free rack 2000+ | coin-operated vending boxes postwar; generic NEWS label, no masthead logos | L |
| busStop | streetcar stop 1890–1929, pole sign 1930+, glass shelter 1970+ | Port Huron/Sarnia streetcar era then bus; shelter date generic | L |
| parkingMeter | manual dial 1935+, twin/coin 1960s, pay station era 2010+ | first meter Oklahoma City 16 Jul 1935 (Magee); kiosk is opt-in (`{kiosk}`), single/twin stays default | H / M |
| fireCallBox | 1875–1979 | Gamewell fire-alarm telegraph boxes (Boston system 1852, Gamewell from 1870s, pedestal + red box + locator globe); local install/removal years unknown — 1979 cutoff is an estimate, survivors exist elsewhere | M / L local |
| policeCallBox | 1885–1969 | Gamewell police telephone boxes, blue (Chicago patrol signal 1881; red fire / blue police split late 1880s) | M / L local |

Signal housing colour: Ontario yellow housings modelled for `side:'CA'`,
US black (yellow 1940–74) — common practice, not verified for Sarnia
specifically (M/L). Plain-text signs only, no logos/mastheads, per house
rule; newspaper label defaults to generic `NEWS`.

## Sources (consulted 2026-12-24)

- MUTCD evolution / stop & yield: https://www.road-signs.work/history-of-the-yield-sign ·
  https://pebblequirk.com/why-stop-signs-were-yellow/ ·
  https://onlinepubs.trb.org/onlinepubs/centennial/papers/AHB50-Final.pdf
- Street lighting: https://f.openpdfs.org/bLvgBm3kdDw.pdf (Pittsburgh LED
  study timeline: arc 1880s, MV 1948, cobra-head 1957, HPS 1970) ·
  https://blog.morlights.com/morlights-blog/city-of-light-the-history-of-lighting-in-los-angeles
- Signals: https://en.wikipedia.org/wiki/Traffic_signals ·
  https://traffictechacademy.com/history/
- Mailboxes: https://about.usps.com/who/profile/history/pdf/mail-collection-boxes.pdf ·
  https://en.wikipedia.org/wiki/Post_box
- Parking meter: https://www.hagley.org/research/news/hagley-vault/date-may-24-1938 ·
  https://americanhistory.si.edu/collections/object/nmah_763114
- Call boxes: https://en.wikipedia.org/wiki/Fire_alarm_call_box ·
  https://reclaimedradiance.net/archive/gamewell ·
  https://archive.blogs.harvard.edu/preserving/2015/03/22/the-early-use-of-police-and-fire-alarms/
- Canada metric / Ontario signs: https://en.wikipedia.org/wiki/Metrication_in_Canada ·
  https://www.ontario.ca/laws/regulation/900615/v17

## Verification

`node furniture-models-selftest.mjs` — **PASS**. 27 builders × 6 eras ×
2 sides build finite geometry within budget; eraFor boundary table;
dispatch absence; side differences (CA mailbox/speed/signal); parts
separation (solid/lens/glow/text); merged geometry; determinism.
Not verified: in-browser rendering / visual QA (coordinator integrates
and the maintainer judges), canvas text appearance, local install dates.
