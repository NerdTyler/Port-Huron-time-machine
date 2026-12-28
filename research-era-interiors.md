# Era interiors, basements, and the educated-guess model (Phase 1, lane D)

the maintainer, 2026-12-23 23:47 EST: *"and maybe even go inside the home and see how
it looks like for each era roughly (some people keep their style even as
they age)"* — then *"basements included?"* (yes), then 23:49: *"we obviously
cannot know how each person kept their house, but we can guess and estimate
(maybe even using voting records and census to give an educated guess)"*.

**Honest label, up front: ROUGH / ESTIMATED.** No per-home measured
interiors exist in our data, and none are claimed. Every interior is a
seeded archetype reconstruction: plan from house type, systems
(heat/light/plumbing/appliances) from national adoption timelines, decor
from a seeded household style-persistence model, optionally weighted by
**aggregate** neighborhood census-style inputs. The exhibit label
(`userData.basis`) says exactly that, every time.

Deliverable: `site/interiors.js` (`window.PHTMInteriors`), proof:
`interiors-selftest.mjs`. `site/index.html` untouched — coordinator
integrates (notes in §8).

---

## 1. Guardrails: census aggregate yes, individual inference never

This boundary is a refusal boundary, not a preference:

- **Census AGGREGATE only.** Neighborhood weights come from tract/block
  aggregates (NHGIS historical tracts, ACS block groups, published census
  volumes): household size, occupation mix, income, tenure, age structure.
  These weight *probabilities* (furnishing level, remodel propensity,
  adoption timing) for a seeded guess. They describe a neighborhood, never
  a household. Beware the ecological fallacy: an aggregate weight must
  never be read back as a trait of the family at one address.
- **Pre-1950 census manuscripts are public** (72-year rule; 1950 schedules
  released 2022). If used at all, they are used the same way: street-level
  patterns **aggregated** (e.g. mean household size, tenure share,
  occupation mix on a block) before anything ships. No named households, no
  living-person data, no microdata in the site payload. Small cells
  (a handful of households) get suppressed/merged into the surrounding
  block, same as published-table practice.
- **Voting: aggregate precinct-level only, if used at all** — and the
  recommendation is *not to use it for interiors*. Precinct returns can
  describe neighborhood character in a political-map context; they say
  nothing defensible about how a house was furnished. **Never** individual
  political inference, **never** label a household's politics, **never**
  ship voter-file data (names, party, turnout, scores) in any form.
- **Enforced in code, not just promised:** `neighborhoodProfile` is
  whitelist-sanitized in `interiors.js` — only `incomeTier`, `tenure`
  (+`ownerShare`), `householdSize`, `ageStructure` (+`medianAge`),
  `occupationMix` are read. Name/address/voter/political fields on the
  input object are ignored by construction; the self-test asserts they
  never reach the label/basis strings.
- Same logic extends to race, religion, ethnicity, health: aggregate
  context for a neighborhood exhibit panel is a curatorial decision for
  the maintainer; none of it ever becomes a per-household interior trait.

## 2. Floor plans by archetype

Archetype names match `archetypeOf()` in `index.html`; local stock counts
are in `research-house-archetypes.md` (Foursquare signature: 558 of 5,115
west houses built 1895–1935; 1515 Griswold, 1913, is one).

| Archetype | Plan used in `interiors.js` | Basis |
|---|---|---|
| **American Foursquare** (1895–1930s) | Four roughly equal rooms per floor. Down: parlor/living + dining one side, entry/stair hall + kitchen the other. Up: bedrooms + bath **above the kitchen** (plumbing stacks). Basement: central gravity furnace. | Documented typical plan [1] |
| **Craftsman bungalow** (1905–1930) | No entry hall: door straight into living room around fireplace, wide cased opening to dining behind, kitchen rear, bedrooms along a side hall with bath between. | Documented [2][3] |
| **Colonial Revival** | Center hall + stair, living one side, dining the other, kitchen rear, bedrooms up around landing. | Typical [3] |
| **Cape Cod** (revival 1930s–50s) | Compact: living + kitchen/dining + bedroom + bath down; dormer bedroom under roof up (1.5 stories). | Typical [3] |
| **Ranch** (1945–1975) | One floor, long/low: living/dining one end, kitchen center, bedroom wing + bath down a hall. Open living/kitchen only when style year is late (open-concept as no-walls is a 1970s+ phenomenon; earlier "open" meant wide openings, kitchen last to merge). | Typical [3][4] |
| Queen Anne / gable-front | Foursquare-like quadrant plan, parlor + fireplace, stair hall. Estimated. | Estimated |
| Split-level / modern | Ranch-like main floor / two-story quadrant. Estimated. | Estimated |

Rooms are rectangles fitted to the measured footprint (`footprint:{w,d}`),
so a real 10.0×12.4 m Foursquare gets real-scale rooms; partitions and
door positions inside are archetype-typical, **not surveyed**. Door gaps
are wide cased openings (museum walk-through, nothing to animate).

## 3. Systems timeline (what the era slider actually changes)

National adoption, urban Michigan assumed slightly ahead of national rural
figures; per-home adoption years are seeded inside these windows and
shifted by aggregate income/tenure (§6). All windows labeled estimated.

**Heating.** Wood/coal parlor stove + kitchen range heating the house
(pre-1900, lingering in small/older homes) → basement coal gravity
furnace ("octopus" ducts) or boiler + cast-iron radiators, standard in new
Foursquare/Colonial construction by the 1910s [1] → oil/gas conversion
burners 1940s–60s (coal bin empties, stays as remnant) → forced-air
furnace + registers 1955–80s. In 1940 half of US households still heated
with coal and a quarter with wood [5] — a 1950 coal furnace is normal,
not a bug.

**Lighting.** Kerosene/oil lamp → manufactured gas fixtures (1890s–1910s,
urban, seeded subset) → electric. Electricity: 34.7% of US dwellings wired
in 1920, 67.9% in 1930 (84.8% urban); ~90% by 1950 [6][7]. Seeded
electric year 1906–1931 for pre-1930 houses (Port Huron is a city, so the
early end is defensible; still an estimate per home).

**Plumbing.** Privy + washstand + kitchen pump → indoor bath. Complete
plumbing (hot/cold piped water, tub/shower, flush toilet): no national
count before the 1940 housing census, when ~55% of homes had it; ~2/3 in
1950, ~83% in 1960 [8]. Urban ran ahead: ~71% of urban homes had indoor
bathrooms by 1929 [6]. Model: houses built ≥1935 always have a bath;
1905–34 archetype houses 60% built with one (catalog Foursquares often
drew the upstairs bath [1]); the rest retrofit seeded 1918–1950. No bath
⇒ washstand + pitcher in the bedroom and an explicit "privy outside"
note — the privy itself is not modeled inside.

**Kitchen.** Wood/coal cook range (also room heat, kettle for hot water)
→ gas range (seeded 1915–40) → electric range joins post-1960. Icebox
with iceman delivery → electric refrigerator: domestic mechanical
refrigeration rare before GE's 1927 Monitor Top, ~85% of homes by 1944,
~90% of urban families by 1950 [9][10]. Seeded fridge year 1928–48.
Freestanding work table + Hoosier cabinet (pre-1935 style) → built-in
cabinets/counters; dishwasher 1975+, microwave 1985+.

**Radio / TV.** Radio: 40.3% of households in the 1930 census, ~91–95% by
1950 [11]. Seeded radio year 1923–36 (console cabinet pre-1946, table
radio after); phonograph before radio. TV: 9% of households in 1950,
44.7% in 1953, 64.5% in 1955, 87.1% in 1960 [11][12]. Seeded TV year
1950–62; B&W console with rabbit ears → color console 1970s → flat-screen
2008+. Telephone: rotary in hall 1930–2010.

## 4. Basements (the maintainer add-on)

Era-gated, style persistence applies, all estimated:

- **Pre-1880: partial root cellar** under the kitchen — stored food,
  preserves, low ceiling, cellar stair.
- **Michigan basement** (pre-1920 build): stone/rubble walls with visible
  courses, low 1.98 m ceiling, support posts + beam, small high window.
  1920–60: concrete block, 2.16 m. Post-1960: poured concrete, 2.36 m.
  A minority of post-1950 ranch/modern homes seed as **crawlspace**
  (labeled as such; still enterable geometry, duct run only).
- **Furnace evolution** as §3, drawn recognizably: octopus gravity furnace
  with six angled ducts and fire door → boxy forced-air unit + trunk duct.
  Water heater joins 1920+.
- **Coal bin + delivery chute** under a front window; full of coal while
  coal-fired, empty remnant after conversion, gone after a later remodel
  style year.
- **Cistern** (rainwater, pre-1925 build, shown until 1935).
- **Laundry:** paired tubs + hand wringer (pre-1945) → wringer/early
  automatic washer + tub (1945–65) → washer + dryer (1965+).
- **Canning shelves** with preserve jars, strong 1900–70 and persisting in
  keeper households (style year ≤1965) — a persistence tell.
- **Workbench + pegboard** (1930+, seeded), **chest freezer** (1952+,
  seeded), **finished rec room** (1962+, seeded ~55%: paneled half, sofa,
  second TV) partitioning the basement.
- Stair down from the kitchen (trap/cellar stair for root cellars);
  `floorYAt` interpolates the flight so the visitor walks down.

## 5. Decor by decade (style year, not era year)

Palette/form keyed to **style year** (§6), so a keeper home in 1960 still
wears 1913. Summary of the palette table in code (secondary sources
[13][14], treated as estimated):

- **Pre-1900:** deep green/burgundy/gold walls, dark wood, settee, area
  rugs on wood, wainscot.
- **1900s–10s:** sage/cream, oak, overstuffed sofa arriving, wallpaper
  stripes, wood floors + rugs, linoleum appearing in kitchens.
- **1920s–30s:** cream/rose or muted green, floral overstuffed, Hoosier
  cabinet giving way to built-ins, checker linoleum.
- **1940s:** pastel yellow/blue, two-tone cabinets, white sanitaryware.
- **1950s:** pink/aqua/gray coordinated color families (Sears Harmony
  House sold paint/wallpaper/fixtures by named family [13]), Formica
  dinette, pastel bath suite, wall-to-wall carpet arriving, knotty pine.
- **1960s–70s:** avocado/harvest gold/orange, shag carpet, wood paneling
  (rec room especially), vinyl over linoleum.
- **1980s–90s:** mauve/blue-gray then beige/hunter, wall-to-wall carpet.
- **2000s:** tan/sage, wood/laminate returning. **2010s+:** gray/white,
  gray sofa, flat-screen focal point.

Floors: wood + rug → wall-to-wall carpet (style 1955–2008) → wood/
laminate; kitchen linoleum checker (1920–75) → vinyl → tile/laminate;
bath tile/linoleum. Wallpaper stripes on the living-room wall pre-1970
style; wainscot band pre-1940 style in public rooms.

## 6. Household style-persistence + educated-guess model

**Persistence (the maintainer's "some people keep their style").** Each home seeds
into a household type with a remodel interval; decor/furniture/wallpaper
date to the last remodel ≤ era year (`effectiveStyleYear(seed, eraYear,
yearBuilt[, neighborhoodProfile])`, exported). Systems lag less
(`systemsYear`: lag × 0.35, capped 15 yr) and appliance adoption uses era
year against seeded thresholds — people keep the sofa and still buy a TV.
That contrast is the exhibit: keeper home in 1960 = 1913 wallpaper,
overstuffed sofa, Hoosier cabinet, canning shelves, empty coal bin —
plus a B&W TV, fridge, and chest freezer.

Distribution is an **estimate**, not measured data:

| Type | Share | Remodel interval |
|---|---|---|
| Keeper | 18% | 38–55 yr (style can lag decades) |
| Gradual | 52% | 16–24 yr |
| Updater | 30% | 8–13 yr |

**Aggregate weighting** (`neighborhoodProfile`, optional; neutral default
when absent): older age structure / lower income / renter tenure raise
keeper probability and stretch intervals; higher income / younger /
owner-occupied compress them. Income/tenure shift adoption years
(fridge/TV/bath/electric) by up to ~±9 yr. Income sets furnishing level
(sparse: no armchair/sideboard; comfortable: filled bookcase);
household size ≥5 adds dining chairs and a second bed. Occupation mix
nudges keeper/updater odds slightly. Every weight is a probability
adjustment to a seeded guess — the aggregate never determines the house.

**Basis label.** Every interior carries `userData.basis`, e.g.:
*"Basis: foursquare archetype plan + c. 1950 systems timeline +
neighborhood aggregate (income lower, mostly renter-occupied, household
~5.6, older age structure, manual/industrial occupation mix; aggregate
census-style inputs, no household records) + seeded household guess
(updater, style c. 1949, furnishing sparse, larger household).
Confidence: estimated — rough reconstruction, not this family's actual
interior."* Show it on entry; it is the museum label.

## 7. What is NOT claimed (honest cuts)

- No specific family's rooms, furniture, or taste. Seed = address-stable
  guess, nothing more.
- Partitions/door/window positions are archetype-typical inside a measured
  footprint; window rhythm will not match the exterior shell exactly.
- One bath maximum; no ensuite, no additions/porch enclosures, no attic
  finish, no garage interior. Split-level/modern plans are roughest.
- Furniture is simple-but-recognizable original geometry (silhouette +
  color + one or two identifying details), not modeled antiques.
- Adoption windows are national/urban timelines; Port Huron / Sarnia
  local utility dates (gas, water, sewer by street) would sharpen this
  and are future research, as are Sanborn/directory-derived aggregate
  block profiles. Canadian side: same archetypes, aggregate inputs from
  Canadian census geography if ever supplied; default profile otherwise.

## 8. Integration notes for the coordinator

`index.html` was not edited. Suggested wiring:

1. **Load:** `<script src="interiors.js"></script>` after THREE (same
   pattern as `museum.js` / `heroes-models.js`). No imports, no fetches.
2. **House registry:** interiors need per-house `{archetype, yearBuilt,
   footprint:{w,d}, stories, seed, doorWorld:{x,z}, intoDir:{x,z},
   neighborhoodProfile?}`. The building loop already computes archetype,
   min-area rect, and `frontDir(cx,cz)`; retain those for houses (or
   recompute on demand from the footprint). Seed: stable hash of address
   or centroid so the same house keeps the same household across visits.
   Stories: derive from height/archetype (foursquare/colonial 2, cape 1.5,
   bungalow/ranch 1).
3. **Nearest-home prompt:** each frame (or 10 Hz), find nearest door
   within `doorAnchor().promptRadius` (2.4 m) of the player; show
   "E — Enter home (rough {eraYear} interior, estimated)". Only for
   houses that exist in the current era (`yearBuilt <= eraYear`).
4. **Enter (E):** build one interior, place group at door world position
   with `rotation.y = Math.atan2(intoDir.x, intoDir.z)` (local +Z into
   the house; intoDir = −frontDir), ground y = house base. Fade ~250 ms,
   teleport player to `userData.spawn` transformed by the group matrix,
   facing +Z local. Show `userData.label` + `userData.basis`. The merged
   exterior shell stays: interior liner walls sit inset and cover it;
   glowing window insets cover shell openings. If the roof reads through
   the ceiling at some angle, raise ceiling opacity handling then — test
   on 1515 Griswold first.
5. **Inside movement:** transform player world→local (`group.worldToLocal`),
   run `clampToInterior(group, localPos)` (footprint clamp + `floorYAt`
   stair interpolation), transform back; eye = floorY + 1.62. Partitions
   are visual with wide cased openings — bounds clamp is the collision
   simplification; `userData.rooms[].bounds` is the hook if per-wall
   tests are ever wanted. E near the door (local z < 0.6) or Esc exits
   via `exitInterior(state)` to the saved return pose, fade, dispose.
6. **Era slider while inside:** debounce ~150 ms, dispose and rebuild at
   the new `eraYear`, keep player local pose (clamp again). This is the
   money interaction: same house, 1913 → 1950 → 2026, style lag visible.
   If slider goes before `yearBuilt`, exit with a "not yet built" note.
7. **Perf:** one interior at a time. Geometry merged per material color:
   ~32–39 meshes, 4.8–6.2k tris for the proof Foursquare, worst 7,072
   tris in an archetype/era sweep (budget 8k). `disposeInterior(group)`
   frees geometries/materials. No interior lights: emissive insets read
   under host hemi+sun; at night consider one warm PointLight at the
   living-room lamp position, intensity by era lighting type.
8. **Museum tour stop suggestion:** "Inside a Foursquare" at 1515
   Griswold (1913, 10.0×12.4 m): enter at 1913 (parlor, coal range,
   icebox, octopus furnace, coal bin, canning shelves), slider to 1950
   (radio, fridge, wringer washer), then 2026 (flat-screen, forced air,
   washer/dryer) — then a keeper-seeded neighbor at 1960 for the
   style-persistence story. Basis label on screen throughout.

## Sources

1. American Foursquare — plan, bath above kitchen, basement furnace:
   https://en.wikipedia.org/wiki/American_Foursquare
2. Craftsman bungalow plan (living room heart, dining behind, bedrooms +
   bath side hall): https://textbookofarchitecture.com/style/craftsman
3. Style layouts (Craftsman/ranch/colonial/cape):
   https://drawplans.net/learn/architecture-styles
4. Open-plan history (kitchen merges last; no-walls open concept 1970s+):
   https://www.oldhouseguy.com/wp-content/uploads/2014/03/case-for-the-open-floor-plan.pdf
5. Housing systems history (1940 coal/wood shares, plumbing, electric):
   https://www.aceee.org/files/proceedings/2004/data/papers/SS04_Panel1_Paper17.pdf
6. Electricity/plumbing 1920–30 (34.7%→67.9% wired; 71% urban baths 1929):
   Gale, "The Impact of Technology on Daily Life" (go.gale.com,
   GALE|CX3468300890)
7. HUD housing-systems history (half wired late 1920s; ~90% by 1950):
   https://www.huduser.gov/portal/pdredge/pdr-edge-housingat250-article-031926.html
8. Complete-plumbing census timeline 1940–90 (secondary summary of Census
   housing data): https://www.aumentaplumbing.com/blog/when-did-indoor-plumbing-become-common
9. Icebox → refrigerator (1913 domestic unit, 1927 Monitor Top, 90% urban
   by 1950): History Colorado ice-card record,
   https://5008.sydneyplus.com/HistoryColorado_ArgusNet_Final/Portal/Portal.aspx?component=AAFG&record=feaa47e3-73b8-4be0-abe5-bfc9dd5a94dd
10. 1920s icebox/coal context (85% fridge by 1944):
    https://itsblossom.com/uncategorized/what-everyday-life-was-like-for-american-families-in-the-1920s-told-through-8-familiar-items/
11. Census radio/TV ownership (1930 radio 40.3%; TV 9% 1950 → 65% 1960):
    https://www.census.gov/about/history/stories/monthly/2023/september-2023.html
12. Census HS-42 communications media table (TV 9.0/44.7/64.5/87.1%):
    https://www2.census.gov/library/publications/2004/compendia/statab/123ed/hist/hs-42.pdf
13. 1950s coordinated color families, linoleum→vinyl, knotty pine:
    https://www.homestratosphere.com/1950s/colors/
14. Interior trends by decade (secondary):
    https://gable-design.net/home-trends-throughout-the-decades/
15. Local stock/archetype counts: `research-house-archetypes.md` (this repo).

Aggregate-data sources for future weighting (not yet ingested): NHGIS
historical census tracts, ACS block groups, published decennial volumes;
pre-1950 manuscripts only as pre-aggregated street/block patterns per §1.
