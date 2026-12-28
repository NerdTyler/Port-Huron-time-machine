# Era-correct homes — Port Huron / Sarnia (Phase 1, lane C)

the maintainer add-on 2026-12-23 23:46 EST: *"i want people to be able to walk and
see most of the homes looking as they would've in the respective time
period"*. Add-on 23:49 EST: census/voting educated-guess guardrails (§7).

Deliverable module: `site/homes-era.js` (`window.PHTMHomesEra`, pure
functions, no imports). This file is the research + integration notes.
`site/index.html` was **not** edited; coordinator integrates (§8).

## 0. Honest basis — read this first

**Per-home measured facade data does not exist for this corridor.**
`research-facade-audit.md` (2026-12-23) measured it: OSM facade tags are
effectively zero on both sides, no open street-imagery layer covers the
residential grid, SEMCOG/City of Sarnia carry no color/material fields.
So every home's era appearance here is an **educated guess**: a
deterministic draw from era-documented distributions (this file), seeded
per home so a house keeps one plausible life history across eras instead
of re-rolling at every slider position.

Tier basis, stated per home via `tierFor(building)`:

| tier | who | basis |
|---|---|---|
| `measured` | hand-surveyed heroes only (e.g. 1515 Griswold, photo-referenced) | human survey |
| `derived` | west houses with SEMCOG year-built (11,998 residential) | measured year + footprint → archetype; **appearance still estimated** |
| `estimated` | unknown-year houses (24,729 residential, incl. **all** of Sarnia/Point Edward) | shape/height archetype only, typical-year inferred |

`appearanceTier` is `estimated` for every non-hero home, always. Roof
*color* is the one bulk-measurable surface (aerial sampling 96–99%
usable, facade audit §6) — if that layer ships, it overrides
`paletteFor().roof` at present day and `roofColorTier` becomes
`measured`; historical roof colors remain estimated.

Other honest cuts:

- **Massing does not roll back.** Footprints are present-day; additions,
  dormers and garage conversions are already baked in. Era appearance =
  surface, color, porch state, windows, fence, driveway — not subtraction
  of a 1970s rear addition in 1930. `additionFor()` reports the seeded
  addition history for labeling, it cannot un-build geometry.
- **Survival bias.** The stock is houses that survived to the data
  vintage; demolished houses are absent (already stated in the era note
  in `setEra`). A 1900 street will look sparser and newer-built than the
  real 1900 street.
- **Distributions, not addresses.** "58% of 1913 Foursquares wear vinyl
  in 2026" (model output, §6) is a claim about the street, never about
  the house in front of you. The UI/era note should say so.
- Probabilities below are **estimated** unless marked documented. They
  are tuned to be street-plausible against the sources, not fitted to a
  local survey — none exists. A future the maintainer photo drive (Panoramax,
  facade audit §4) is the only route to fitting them locally.

## 1. Paint color by decade

Confidence: **high** for the direction of each shift (multiple
preservation/industry sources agree), **medium** for exact shares.

| era | typical wall | trim / sash / accent | notes |
|---|---|---|---|
| 1850s–70s | white, cream, ochre, stone grey | white trim, dark sash | earth pigments only: ochres, siennas, umbers, Prussian blue; white lead base (NPS Brief 28) |
| 1880–1909 | **Victorian polychrome**: olive, mustard/ochre, slate blue-grey, burgundy-brown, sage — 3–4 colors, darkest at base | contrasting cream/dark-green trim, black or dark-red sash | Italianate/Queen Anne multi-color schemes documented in preservation guidance; muted earth tones, **not** modern saturated "painted lady" repaints (that saturation is largely a 1970s+ restoration fashion) |
| 1900–1919 | turn to **white/cream**; Craftsman earth (olive, brown, tan); Colonial Revival light grey/yellow/tan | white/cream trim **or** dark-green trim (Foursquare classic); sash dark→white | early-1900s taste turned away from exuberant color (NPS Brief 28); Colonial light + white trim, Craftsman warm earth + ivory trim (Ashland brief) |
| 1920s–40s | white/cream dominant, pale grey, tan, sage, colonial yellow | white trim, dark-green/black shutters and sash accents | Williamsburg colors marketed 1930s+; repaint cycles mean Victorian houses mostly read white/cream by the 1930s |
| 1950s | white/cream majority; **pastel minority**: pink ("Mamie pink"), mint, pale yellow, pale blue, turquoise accents | white trim | pastels documented strongly for interiors/appliances (Sherwin-Williams decade palettes); exteriors more conservative — model keeps pastels a minority, which is the honest read |
| 1960s | white/pale grey-green/yellow; avocado emerging late | white trim | appliance colors date the shift: Coppertone 1964, Avocado 1966, Harvest Gold 1968 (GE) |
| 1970s | **earth**: avocado, harvest gold/mustard, rust, chocolate brown, beige/tan | dark brown trim common | "Earth tones dominate… first Earth Day 1970" (Sherwin-Williams) |
| 1980s | vinyl neutrals: white, cream, pale grey/blue; mauve accents | white trim | factory siding colors constrain the palette (§2) |
| 1990s | beige/tan/grey, sage | hunter-green/burgundy shutters | |
| 2000s–26 | beige→greige/taupe, sage, warm white; **white + black trim** farmhouse wave ~2015+; painted brick (white/grey) minority | white or black | |

Key modeling point: **repaint lag**. Wood houses repaint every ~8–12
years, so at any slider year a street is a mix of the last two fashion
epochs, staggered per house. The module computes each home's last
repaint year (seeded cycle) and draws the scheme from *that* year's
palette — a 1913 Foursquare in 1930 wears a 1920s scheme, in 1913 an
`early` scheme. Factory siding (asbestos/aluminum/vinyl) locks color at
install year instead.

## 2. Siding materials

Confidence: **high** on introduction/peak windows (ASHI, Cumberland MD
preservation appendix, NPS Brief 8 history), **medium** on local shares.

- **Wood clapboard / shingle**: default frame cladding through the
  1940s. Queen Anne signature locally: clapboard first story, patterned
  shingle above (1229 7th St, 1896; Wilbur F. Davidson House, 1707
  Military, 1890 — both Port Huron, §5).
- **Brick**: never re-sided, essentially never painted before the 2000s.
  Higher share east of the river (Ontario buff/red brick vernacular;
  Sarnia heritage stock is heavily brick — Lawrence House 1892, Loughead
  House triple-brick, Vidal/Brock district). Brick-veneer ranch/split
  keeps brick a major postwar material in MI/ON. Model: brick houses
  stay brick in every era — the single strongest identity anchor on a
  street.
- **Asbestos-cement shingle/plank**: product from 1907, shingles popular
  1920s–50s, wood-grained plank from the 1940s; colors white, grey-pink,
  grey-green early, browns/green/coral in the 1950s; popular through the
  1970s, then steep decline (Cumberland appendix). As a *re-siding* wave
  on older frame houses the model peaks it 1942–63.
- **Aluminum**: introduced late 1940s (Reynolds seeking postwar markets),
  dominant re-siding 1955–78, homes built 1950–80 most likely to wear it
  (ASHI). Factory colors white/pastel; white coil-stock trim.
- **Vinyl**: late-1950s product, early versions brittle/fading, mass
  market from the mid-1980s, largest cladding share by late 1900s.
  Colors: white/cream/grey/tan/sage/blue-grey neutrals.
- **Fiber-cement**: mid-1980s US entry, share from mid-1990s; minority.
- Stucco minority 1910s–30s and again 1980s+; asphalt/insulbrick siding
  (1920s–50s, brick-pattern) existed and is **not** modeled — noted cut.

Model re-siding probabilities (frame house, neutral neighborhood):
asbestos wave 34% (1942–63), then aluminum 42% of the remainder
(35% over asbestos), then vinyl 72% of what's left (1984–2024),
restoration-to-wood 5% of pre-1940 vinyl houses after 1998. Resulting
street shares in §6.

## 3. Porch, windows

**Porch** (NPS Preservation Brief 45, confidence high): open full/half
porch is the pre-1945 default for Queen Anne/Foursquare/bungalow/
colonial. Decline drivers documented: automobile, telephone, postwar
styles omitting porches for backyard patios, then mid-century AC + TV
ending the porch era. Alteration path modeled: screening 1922–52 (26%),
glass **enclosure 1946–76** (42% — the classic "enclosed porch" room),
removal 1962–92 (12% of the unenclosed), reopening/restoration 1994+
(14% of enclosed/screened). Ranch/split: stoop or covered entry from
birth; modern: covered-entry revival. Winter storm-panel enclosures
(New England tradition in Brief 45) are seasonal and not modeled.

**Windows** (confidence high on types, medium on replacement shares):
double-hung 6/6 → 2/2 (Victorian) → 3/1 Craftsman/Foursquare, 6/1 and
6/6 Colonial/Cape → 1/1 postwar → **picture window** + double-hung on
1950s ranch (large fixed pane is the mid-century ranch signature;
float glass 1959 made big panes ordinary) → aluminum sliders 1965–85
original equipment → vinyl replacement wave 1988+ (68% of pre-2000
houses by 2026 in model). Wood storm windows 1910s–40s, aluminum
triple-track storms 1950s–80s. Picture-window *remodels* on older
houses: 16%, 1950–68. Sash color: dark Victorian, white 1910s–2000s,
black minority 2015+.

## 4. Roof, fence, driveway, yard

**Roof** (confidence high): wood shingle default pre-1912 (weathered
grey-brown; stained red/green minority), slate minority on high-end
pre-1930 houses. Asphalt shingle is a Michigan invention (Henry
Reynolds, Grand Rapids; first used 1903, general use by 1911, 11M
squares by 1939; fire-underwriters' campaign against wood shingles
drove 1920s adoption). Three-tab standard from 1935, 12×36in by the
1950s. Laminated/**architectural** shingles introduced 1970s, common
1980s–90s, dominant 2000s+ (GAF/IKO histories). Replacement cycle
19–27 years seeded per home, color fading within a roof's life.
Standing-seam metal: 5% of post-2005 re-roofs.

**Fence** (confidence medium — sources are trade/popular histories, but
the succession is consistent): front **picket** (52% of pre-1945 houses,
iron 8%) → postwar front-fence removal/open lawn (72% removed
1948–72) → rear/side **chain-link** wave 1948–72 (galvanized, Cyclone
Fence era) → **6ft privacy wood** (dog-ear, pressure-treated) 1972–2002
→ **vinyl privacy** 1998+. Vinyl picket revival minority 1995+.

**Driveway/garage** (confidence medium-high): dirt/carriage drive →
gravel 1910s → **ribbon concrete** (two strips, grass center; 1920s–40s,
Depression-economy) → full **concrete slab** postwar, staggered paving
1946–75 for older houses. Michigan freeze-thaw keeps concrete dominant
over asphalt in the model (68/24/8 concrete/asphalt/gravel) — asphalt
driveways read more southern/subdivision-cheap. Garage: carriage barn →
detached rear (1915–45) → attached (postwar, ~55% of 1945–65, standard
after). This aligns with the existing streets layer, which already
era-gates driveway ribbons gravel→concrete at 1945 (`index.html`
driveways loop) — §8 hook 6.

**Yard / street trees** (confidence high on elm story): planting waves
from the 1860s (already gated in `eraLandscape`: 12% pre-1860 → peak
1920–50 → 82% 1950–90 elm-loss dip → recovery). American elm was *the*
street tree; Dutch elm disease reached the US 1930, Michigan shortly
after, first Detroit case 1950, Michigan lost ~80% of shade elms,
removals peaking 1960s–70s (MSU Beal Garden; U-M Heritage; Detroit
News history). Replanting: maple/linden/honeylocust, then diversity
after emerald ash borer (SE Michigan, 2000s–10s ash loss). Foundation
shrubs postwar; vegetable/victory gardens pre-1946. `yardFor()` names
the species era; tree *counts* stay with `eraLandscape`.

**Additions/remodels**: rear additions (42% of pre-1975 houses,
1945–2015), Cape/bungalow dormer additions (40%), garage conversions,
porch enclosures (§3), picture windows (§3) — the visible remodel
vocabulary. Massing cut stated in §0.

## 5. Port Huron / Sarnia specifics

- **Olde Town / Military St (west)**: many Queen Anne houses (1229 7th
  St "Victorian Inn" 1896, clapboard + shingle + wraparound porch; 816
  Court St; Wilbur F. Davidson House 1707 Military 1890, clapboard +
  scalloped shingles). Second Empire and Italianate stock heavily lost
  to fire/demolition — survival bias is local fact, not just theory
  (Blue Water Heritage archives). Lumber-town frame construction →
  lower original brick share west (model 16–18% pre-1935).
- **Foursquare share measured**: 558/5,115 west houses built 1895–1935
  (10.9%) match the signature; 1515 Griswold (1913) is one
  (`research-house-archetypes.md`). Most 1900–35 stock is 1–1.5 storey
  bungalow/gable — era appearance must not make every old street read
  Foursquare.
- **Sarnia (east)**: brick-heavier heritage stock (Lawrence House, 127
  Christina S, 1892 Queen Anne; Cook/Misener house 286 Vidal N, 1894
  clapboard Queen Anne with verandah; Loughead House 115 Christina S,
  triple-brick; Vidal–Brock "old stately homes on large landscaped
  lots"). Ontario **buff brick** included in the brick palette. East
  year-built does not exist in open data → all east appearance is
  estimated tier, ghost treatment in past eras already handled by
  `setEra`.
- **1515 Griswold hero** stays hand-built; module must not recolor it.
  Its present white siding + teal porch-ceiling accent is surveyed
  fact; a 1913 view of it via the module would be estimated — the
  existing `eraGriswold` (visible ≥1913, modern details ≥2000) is the
  right pattern for heroes.
- Climate: lake-effect freeze-thaw → concrete driveways, enclosed
  porches as winter rooms, storm windows — all weighted accordingly.

## 6. Module API + model output

`site/homes-era.js`, UMD-ish: `window.PHTMHomesEra` in browser,
`module.exports` in node, no imports. All functions pure and
deterministic in `(yearBuilt, eraYear, seed, opts)`; `opts` =
`{archetype, side, neighborhoodProfile}` (side 0/`'west'`, 1/`'east'`;
archetype names match `archetypeOf` in index.html). Single-object
argument form also accepted. `seedFromCoords(cx, cz)` gives the stable
per-home seed. Unknown year (`yearBuilt` 0/null) infers a typical year
from archetype and flags `estimatedYearBuilt: true`. `eraYear <
yearBuilt` (known year) returns `exists: false` — not built yet.

| function | returns |
|---|---|
| `paletteFor(yb, era, seed, opts)` | `{exists, wall, trim, roof, accent, sash, door}` as `[r,g,b]` (index.html vertex-color format) + `*Hex`, `siding`, `roofMaterial`, `paintYear`, `paletteEra`, `appearanceTier` |
| `sidingFor(...)` | `{material, profile, since, original}` — wood-clapboard/wood-shingle/brick/stucco/asbestos-shingle/aluminum/vinyl/fiber-cement |
| `porchState(...)` | `{state, since, original}` — open/screened/enclosed/removed/stoop/covered-entry |
| `windowStyle(...)` | `{style, since, original, storm, picture}` |
| `fenceFor(...)` | `{type, front, rear, heightM, location}` |
| `drivewayFor(...)` | `{surface, garage, widthClass}` |
| `roofFor / additionFor / yardFor(...)` | roof material+color+install year; addition history; street-tree/lawn era |
| `detailFor(...)` | all of the above in one snapshot |
| `tierFor(building)` | `{tier, appearanceTier, roofColorTier, reasons[]}` (§0) |

Sample table (`node site/homes-era.js`, verified 2026-12-23; seeds
chosen so the illustrative homes show the canonical transitions —
distributions below are the claim, samples are the illustration):

```
1913 Foursquare (seed fs1913-18)   [1913: wood-clapboard #f0e9d6 cream,
                                    trim #44543e green, open porch]
era   wall     trim     roof     siding             porch     windows             fence         driveway
1900  — not built yet —
1930  #f2efe4  #f8f6ee  #4e3d35  wood-clapboard     open      double-hung-3over1  picket        concrete/detached-rear
1960  #e8e6dc  #f6f4ec  #5b4b3f  asbestos-shingle   enclosed  double-hung-3over1  picket        concrete/detached-rear
2026  #f2f0e8  #f6f4ec  #5f574d  vinyl              enclosed  double-hung-3over1  privacy-wood  concrete/attached

1955 Ranch (seed ranch1955-8)
1900/1930 — not built yet —
1960  #d8d2c2  #f4f1e6  #3d3b3b  wood-clapboard     covered-entry picture+double-hung chain-link concrete/attached
2026  #d2d6d8  #f6f4ec  #635a50  vinyl              covered-entry picture+vinyl       vinyl-privacy concrete/attached

1892 Queen Anne, Sarnia (seed qa1892-1)  [buff brick, stays brick]
1900  #c2a878  #f2efe4  #7d6d5a  brick              open      double-hung-2over2  none          dirt/carriage-barn
1960  #c2a878  #f2efe4  #4e3d34  brick              screened  double-hung-2over2  chain-link    ribbon-concrete/detached-rear
2026  #c2a878  #f2efe4  #786b60  brick              enclosed  vinyl-double-hung   privacy-wood  concrete/detached-rear
```

Street distributions (2,000 seeds each, model output — sanity, not
survey): 1913 Foursquares — 1913: wood 73% / brick 18%, porch open 87%;
1960: wood 46%, asbestos 21%, brick 18%, aluminum 9%, porch open 52% /
screened 18% / enclosed 18%; 2026: vinyl 58%, brick 18%, wood 10%,
aluminum 8%, asbestos 5%, porch enclosed 32% / open 40%. 1955 ranches —
1955: wood 34%, brick 31%, asbestos 24%; 2026: vinyl 50%, brick 31%.
1892 Sarnia Queen Annes — brick 32% in every era (identity anchor),
vinyl 48% by 2026.

## 7. Census / voting educated-guess guardrails

the maintainer add-on 2026-12-23 23:49 EST, implemented as
`opts.neighborhoodProfile`:

- **Census aggregate only**: tract/block-level income index, owner-
  tenure share, median age, occupation mix may weight exterior upkeep
  and remodel/siding-upgrade timing. The caller distills aggregates to
  `upkeep` and/or `remodelPropensity` (0..1; or passes `incomeIndex` /
  `ownerShare` and the module blends them). Effects: re-siding wave
  probabilities ×0.65–1.35, paint/roof cycle length, porch
  enclosure/removal/reopening odds, vinyl-window and privacy-fence
  odds, driveway paving year ±6. Neutral 0.5/0.5 reproduces the
  unprofiled distributions exactly (verified). Measured effect: 1913
  Foursquares wearing vinyl in 2026 — 73% at high aggregate profile vs
  41% at low.
- **Voting: aggregate precinct only, if at all. Never individual
  inference, never household politics labels, never ship voter data.**
  The module accepts no political field and ignores any passed; there
  is deliberately no code path from politics to a house's appearance.
  If a future lane wants precinct aggregates as one more upkeep
  covariate, it must arrive pre-aggregated and pre-distilled to the
  same neutral `upkeep`/`remodelPropensity` scalars, with the source
  stated in that lane's research — the renderer never sees it.
- **Tier never upgrades.** A profiled home is still estimated
  appearance; `tierFor` says so in `reasons` when a profile is present.
  Every home's basis is §0, profile or not.
- Canadian side: Statistics Canada dissemination-area aggregates are
  the equivalent source; same rules.

## 8. Integration notes (coordinator; index.html not edited here)

Current state read 2026-12-23 (v1.0.11, line numbers will drift):
buildings bake **vertex colors at build time** into merged buckets
keyed `bucketOf(year,side)|tx|tz` (decade-built × 2000 m tile, ~359
buckets, ~5.6M verts estimated from buildings.json, ~4.65M on houses).
`setEra` (L2342) only toggles bucket visibility/opacity — colors never
change with era. Archetype palette is two static tables (L364–370:
pre-1940 browns / postwar pastels, chosen by `hash`), roof color a
4-color table (L371), trim fixed `[238,236,228]`, windows fixed dark
(L417, L433–440), porch always open (L418–425).

### Hook points

1. **Load**: `<script src="homes-era.js">` before the module script, or
   import the file as-is (it sets `window.PHTMHomesEra`; no imports of
   its own). Same pattern as `earclip.js`/`traffic.js` siblings.
2. **Bucket build** (building loop, L328–446): for `arch` houses,
   replace the L364–371 palette/hash color choice with
   `paletteFor(year, 2026, seedFromCoords(cx,cz), {archetype:arch, side})`
   → `wall`/`roof`; `trim` replaces the fixed trim (L417), `sash`
   replaces window `dark`, `accent` the door color (L440). Keep the
   existing `hash` for chimney side etc. Non-arch buildings unchanged.
3. **Recolor on era change** — the core problem: buckets are keyed by
   year-*built*, colors baked per-vertex. Cheapest correct approach
   below.
4. **Porch enclosure geometry** (L418–425): enclosure/screen panels are
   geometry, not color — build panel quads (glass color) into separate
   era-window buckets keyed by enclosure decade, visible
   `eraFrom <= eraYear < eraTo` (parks buckets already support
   `eraTo`, L575/L629 pattern). Same for picture-window quad (wider
   dark quad over the front bay, era-window from remodel year) and
   porch-removal (hard: open porch geometry is in the main bucket —
   skip removal, or move porch geometry wholesale into era buckets;
   recommend skip, removal is 5% by 2026).
5. **Fence geometry**: no per-home fences exist yet (340 mapped fence
   props ship in streets). New merged era-window buckets along lot
   lines would need lot geometry the building loop doesn't have —
   phase B, needs a lot-line source; `fenceFor` is ready when it lands.
6. **Driveway**: streets layer already era-gates ribbon surface
   (gravel→concrete 1945, L1963–68). `drivewayFor` per-home surface
   only matters if per-home driveway geometry is built; until then the
   streets gating is the era-correct-enough layer. Don't double-build.
7. **Era note copy** (`setEra`, L2370s): add one honest sentence —
   "House colors/materials are era-typical estimates seeded per home,
   not surveyed facades" — and the unknown-year ghost sentence already
   covers the east.
8. **Heroes**: Griswold and any hand-built hero bypass the module
   (`tierFor({hero:true})` = measured). Do not recolor heroes.

### Recoloring strategy + perf (measured on this VM, node)

Options considered:

- **A. CPU recolor, decade-snapped, lazy per visible bucket
  (recommended).** At build, add one packed `Float32` attribute per
  house vertex: `aEraInfo = homeIndex*8 + role` (role 0 wall, 1 trim,
  2 roof, 3 accent/door, 4 sash, 5 fixed). Retain a compact
  `eraHomes[]` record per arch house (year, seed coords, arch, side —
  36,727 records). On `setEra`, snap eraYear to 5-year steps for color
  purposes; mark buckets dirty; recolor a bucket's color attribute
  only when it is (or becomes) visible under the existing tile culling
  (`cullTiles`, radius 4200 m). Measured: `paletteFor` ×36,727 = 111 ms
  (all houses, worst case, cache per snapped era); raw vertex rewrite
  4.6M verts = 58 ms. Visible subset is roughly a tenth of that —
  **~5–15 ms per era step**, no hitch on slider release; debounce
  `input` 100–150 ms or recolor on `change` + decade crossings.
  Memory: +4 bytes/house-vertex (~19 MB GPU) + records. No shader
  changes, Lambert/ghost-opacity behavior untouched.
- **B. Shader uniform + palette texture.** Precompute per-home colors
  for era snapshots (e.g. every decade 1860–2020 × 4 roles) into a
  DataTexture (~36,727×68 RGBA ≈ 10 MB), `onBeforeCompile` Lambert to
  sample by `aEraInfo` + `uEraSnap`. Zero CPU per era change, smooth
  slider. Costs: GLSL duplication of color selection, snapshot
  precompute at load (36,727×17 `paletteFor` ≈ 1.9 s at measured rate —
  needs build-time precompute into a binary, or accept load cost),
  fragility across three.js upgrades. Phase C if slider smoothness
  becomes a the maintainer complaint.
- **C. Rebuild buckets per era.** Rejected: geometry rebuild + GC churn
  on every slider move, minutes-scale in aggregate, no benefit over A.

Phase order: **A1** recolor only (wall/trim/roof/door/sash) — biggest
walk-level win, no geometry risk. **A2** porch enclosure/screen panels
+ picture-window quads as era-window buckets. **B** only if needed.
Fences/driveways per-home wait on lot/driveway geometry sources.

Unknown-year east houses: recolor with inferred typical year (module
flags it); ghost opacity in past eras already communicates estimated
status. Their colors at 2026 are as estimated as west houses' — same
distribution, weaker year basis, tier-labeled.

## 9. Sources

Preservation / industry (high confidence):
NPS Preservation Brief 45, *Preserving Historic Wood Porches*
(home.nps.gov/orgs/1739/upload/preservation-brief-45-wood-porches.pdf);
NPS Preservation Brief 28, *Painting Historic Interiors* (pigments,
early-1900s color turn) (nps.gov/orgs/1739/upload/preservation-brief-28-painting-interiors.pdf);
NPS Preservation Briefs index (Brief 8 aluminum/vinyl siding, rescinded
2023) (nps.gov/orgs/1739/preservation-briefs.htm);
Ashland OR Historic Building Brief 3, *Exterior Materials* (Queen Anne
polychrome, Colonial/Craftsman schemes)
(or-ashland.civicplus.com/DocumentCenter/View/189/Historic-Building-Brief-3---Exterior-Materials-PDF);
Cumberland MD Preservation Guidelines App. B, *20th Century Building
Materials* (asbestos-cement + asphalt roofing history)
(cumberlandmd.gov/DocumentCenter/View/1200/DesignGuidelines_Appendix-B-20th-Century-Materials);
ASHI, *Siding ABCs* (aluminum/asbestos/vinyl/fiber-cement windows)
(homeinspector.org/reporter-articles/the-word-siding-abcs/);
Asphalt shingle history (Reynolds, Grand Rapids MI, 1903; fire
underwriters) (en.wikipedia.org/wiki/Asphalt_shingle);
architectural shingle introduction 1970s–80s (GAF/IKO via
patriotroof.net/when-did-architectural-shingles-come-out/).

Color decades (medium): Sherwin-Williams decade palettes via Apartment
Therapy, *House Colors by Decade* (apartmenttherapy.com/house-colors-by-decade-36801915);
GE appliance color dates (Coppertone 1964/Avocado 1966/Harvest Gold
1968) via midcenturyform.com/original-mid-century-paint-colours/.

Trees (high): MSU Beal Botanical Garden, American Elm / DED in Michigan
(bealbotanicalgarden.msu.edu/campus-arboretum/tree-tour/american-elm);
U-M Heritage Project, Professor White's Diag elms
(heritage.umich.edu/stories/professor-whites-diag/); Detroit elm loss
history (growingfruit.org mirror of Detroit News/CityLab piece).

Local (high for named houses): Olde Town Port Huron, Queen Anne +
1229 7th St (oldetownporthuron.com/architecture/queen_anne.htm,
oldetownporthuron.com/houses/7th%201229.htm); Wilbur F. Davidson House
(en.wikipedia.org/wiki/Wilbur_F._Davidson_House); Blue Water Heritage
archives, Port Huron style losses
(bwhlarchives.com/why-the-style-of-your-home-is-not-victorian-and-why-it-matters/);
City of Sarnia heritage properties (sarnia.ca/doing-business/cultural-heritage/);
Sarnia Historical Society, Fleming house
(sarniahistoricalsociety.com/story/former-mayors-home-came-with-a-ballroom/).

Fence/driveway/windows succession (medium, trade/popular histories,
consistent across sources): organizertone.com fence and driveway
histories; arcticwindows.ca window history by decade;
ironcrestremodel.com / kconlinewindows.com ranch window stock.

Local data (measured): `research-house-archetypes.md` (Foursquare
558/5,115), `research-facade-audit.md` (no facade dataset; roof color
96–99% aerial-usable), buildings.json counts (60,330 buildings;
36,727 residential; 11,998 west year-known residential).
