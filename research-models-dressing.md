# Storefront dressing — research notes (2026-12-24)

Model program category 5/10 (the maintainer ranked 2026-12-24): STOREFRONT
DRESSING. Built `site/models-storefront-dressing.js` only — no
index.html / storefronts.js edit, no deploy. Companion to the
storefronts lane (`research-storefronts.md`): that file's bay/door
geometry and era style waves are the sizing/timeline contract here.

## Sources (open, reference look only; no imagery shipped/traced)

- NPS Preservation Brief 11, *Rehabilitating Historic Storefronts* —
  storefront evolution, display windows, awnings, signs over sidewalk:
  https://www.nps.gov/orgs/1739/upload/preservation-brief-11-storefronts.pdf
- NPS Preservation Brief 44, *The Use of Awnings on Historic
  Buildings* — canvas awnings on posts/crossbar 19th c., front-bar
  valance, later striped/ornate valances and painted lettering,
  awnings common until mid-20th c., revival with rehabilitation:
  https://www.nps.gov/orgs/1739/upload/preservation-brief-44-awnings.pdf
- Window displays history (Encyclopedia.com) — plate-glass display
  windows, department-store room-setting displays with mannequins from
  the 1850s, window dressing professionalised late 19th c. (Baum's
  *The Show Window*, 1897):
  https://www.encyclopedia.com/fashion/encyclopedias-almanacs-transcripts-and-maps/window-displays
- Mannequin history summary — papier-mâché/wax figures mid-19th c.,
  lifelike wax heads/hands, plaster composite supplanting wax in the
  1920s, stylised/abstract Deco forms 1925+, celebrity-like plaster
  figures 1930s: https://cavac.at/cavacopedia/mannequins and
  https://blog.mannequinmadness.com/2010/04/the-politics-of-mannequins-part-i/
- Neon Museum, evolution of neon signs — Claude 1910/1912 Paris,
  first US signs 1923 (Los Angeles), spread through the 1920s, peak
  mid-1930s–1950s, decline by the 1960s vs cheaper illuminated signs:
  https://neonmuseum.org/news/the-evolution-of-neon-signs-from-vintage-to-modern/
- Sandwich board (Britannica) — 19th-c. carried placards, faded
  early 20th c., Depression revival, still used by local merchants;
  the freestanding hinged A-frame is the later sidewalk form:
  https://www.britannica.com/topic/sandwich-board
- Local character/timeline inherited from `research-storefronts.md`
  (Military Road Historic District, Sarnia Christina St, NPS waves).

Generic period knowledge applied and labelled estimated in code:
pharmacy show globes as the drugstore window signal; apothecary jars;
jeweller's velvet busts/ring trays/pocket watches; grocer's barrels,
crates, hanging scale; hardware nail kegs → paint cans → power-tool
cases; newspaper coin boxes mid-20th c. → free-paper boxes; holiday
evergreen/bow before electric strings, warm incandescent early,
coloured bulbs + tinsel mid-century, LED mix modern. No per-shop
dressing dataset exists for the corridor — all dressing is seeded
generic period dressing, never a claimed tenant's actual goods.

## Model (`site/models-storefront-dressing.js`)

API: `window.PHTMDressing = {builders, forTrade(trade, year, opts),
TRADE_SETS, eraBand, rng, rand, hash32, dispose}` (also
`module.exports` for node). 16 builders, each `(opts) -> THREE.Group`
with `opts {year=2026, seed, width, text, color, variant, ...}` and
`userData {kind, year, eraBand, anchor, seed, triCount, ...}`:

- Window sets: `windowGeneral` (barrels/crates/sacks/bolts/jars/
  lantern), `windowClothing` (era mannequins: dress form + hat stand
  pre-1900, wax figure, streamlined plaster, fiberglass full skirt,
  chrome headless 1970s, matte torso form modern; garment rail 1960+),
  `windowHardware` (leaning tools, saw/hammers, kegs→paint cans,
  ladder, chain coil), `windowGrocery` (produce crate bank, barrels,
  flour sacks, hanging scale, can pyramid), `windowPharmacy` (show
  globes, apothecary shelf), `windowJewelry` (velvet busts, ring
  trays in glass case, pocket→wrist watches), `windowFurniture`
  (room vignette: sofa/chairs/lamp/dresser/picture, era forms).
- Sidewalk/facade: `aFrameSign` (painted wood → plastic → chalkboard),
  `planter` (barrel/box/pot/concrete), `bench` (cast-iron scroll ends
  + optional generic painted backrest ad pre-1940), `awningValance`
  (scallop/pointed/striped canvas, aluminum slat, straight modern),
  `hangingBasket` (wall bracket + chains + trailing foliage),
  `newspaperRack` (wood newsstand → coin box → free box, generic
  "THE DAILY" masthead), `saleTable` (table + goods piles or garment
  rack, SALE card), `holidayDressing` (garland swags + wreaths + lit
  tree, era bulbs), `neonSign` (bent-tube letterforms A–Z/0–9 as real
  tube geometry with glow halo, window or blade mount; absent before
  1925 with `userData.absent`, red/orange early, argon colours 1930s+).
- `forTrade(trade, year, opts)` maps all 25 storefronts.js TRADES
  strings (plus lowercase keys) to a window set; food trades reuse
  grocery, small-goods trades reuse general. `{full:true}` adds
  seeded, era-gated sidewalk companions in bay-local coordinates;
  `{holiday:true}` adds Christmas dressing. Caller decides season.
- Seeded variation: `rng(seed)` helper (range/int/pick/chance/sign)
  on the same FNV hash family as storefronts.js; same seed + year =
  identical geometry (selftest position-hash checked).

## Integration contract (for the lane that wires this in)

- Local frame: x across bay, y up from sidewalk, +Z out to street,
  facade plane z=0. Window/holiday/neon/valance groups anchor at
  facade bay centre ground; A-frame/bench/planter/sale table/news
  rack anchor at their own ground centre; hanging basket anchors at
  its wall mount point (place ~2.9–3.4 m up a pier).
- Sized against storefronts.js: bays ~4.2 m wood / 5.2 m plate+
  (default set width 4.4 m, pass `width`), bulkhead top 0.35–0.72 m
  (display platform default y=0.55), awning projection 1.45 m canvas
  / 1.05 m modern (valance defaults match; pass `topY`/`projection`
  from the bay's actual awning), blade neon matches the downtown
  blade-sign position style.
- **Opaque-glass caveat:** storefronts.js glass is a solid panel at
  d=0.10, so window sets default to a shallow diorama just
  street-side of the glass (backdrop z=+0.14, goods to z≈0.8, under
  the awning) with a display apron over the bulkhead. If the
  integrator cuts/transparentises display glass, pass
  `{behindGlass:true}` to shift sets behind the facade plane.
- Perf: merged geometry per colour bucket, no dynamic lights.
  1955 tri counts: window sets 1.5k–5.0k, holiday 6.7k, neon ~3.4k
  (text-length dependent), sidewalk pieces 0.05k–1.9k; every builder
  <8k tris at all tested eras. Dressing every one of ~1,550
  storefronts at full detail would be far too much — intended use is
  downtown/priority bays near the player, seeded sparse elsewhere,
  disposed on era change (`dispose()` provided).

## Selftest

`node models-storefront-dressing-selftest.mjs` — ALL PASS (real
vendor three, stub canvas): all 16 builders × eras
1880/1911/1938/1955/1975/1995/2026 sane (tri budget, bounds, no NaN),
seed determinism/variation, neon era gate + blade + width fit,
valance/planter/newsrack/holiday variants, behindGlass shift, all 25
storefront trades resolve, full composite deterministic.

## Honest cuts / next

- Not wired into index.html and not deployed (per task); no
  screenshots — headless WebGL is blocked in this environment (same
  as storefronts lane). the maintainer eye-level QA owed once integrated:
  mannequin proportions, neon letterforms, holiday density, and
  whether the proud-of-glass diorama reads as a display window or
  needs the glass cut instead.
- Dressing probabilities/goods are estimated distributions, not
  documented per-shop fact; sign text is generic plain text only
  (SALE/OPEN/DRUGS/THE DAILY…), no logos/brands/real mastheads.
- Seasonal logic (Christmas vs summer baskets/bunting) is the
  caller's; only Christmas dressing is modelled.
