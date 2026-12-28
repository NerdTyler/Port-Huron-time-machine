# Yard life models — research + integration (category 6/10)

the maintainer ranked 2026-12-24. Module: `site/models-yard.js`
(`window.PHTMYard`), selftest `yard-selftest.mjs` — **ALL PASS**
2026-12-24. No index edit, no deploy in this lane.

## Hard rules honoured

- **No animal models** (category 8 owns them). The doghouse is empty,
  with at most an empty bowl. Per the maintainer's ruling there is **no golden
  retriever at 1515 Griswold** — nothing in this module can put one
  there or anywhere else.
- Original procedural geometry only; plain-text canvas signs
  ("VICTORY GARDEN"), no logos, no traced/shipped imagery. CC0/MIT
  asset intent.
- Convention matches `heroes-models.js`: `THREE.Group`, ground y=0,
  +Z front, real metres.

## Honesty tier

No per-yard survey exists for this corridor. `yardSet()` placement is
a **seeded estimate** from era-documented distributions, deliberately
using the same fence-succession draws as `homes-era.js fenceFor`
(same salt names: `fence-front-orig`, `chainlink`, `privacy-wood`…)
so a house and its yard agree. Same seed = same yard identity as the
era slider moves; items arrive when their era does. Only call
`yardSet` for houses that exist in the era shown (homes-era `exists`);
pass `opts.yearBuilt` when known, else the archetype's typical year
is used for fence/garage succession.

## API

```js
PHTMYard.builders = { fenceRun, hedge, flowerBed, vegetableGarden,
  clothesline, shed, garage, playset, trampoline, aboveGroundPool,
  patioDeck, grill, doghouse, birdbath, flagpole, basketballHoop,
  picnicTable, woodpile, outhouse, cisternPump, rv, boatTrailer }
PHTMYard.fenceRun(type, length, {year, seed, height, gate, color})
  // types: picket, vinyl-picket, iron, chain-link, privacy-wood,
  // vinyl-privacy, split-rail; runs along +X centred, gate centred+ajar
PHTMYard.plan(archetype, year, seed, opts)   // placements, no geometry
PHTMYard.yardSet(archetype, year, seed, opts) // Group, userData.manifest
  // house at origin facing +Z (street +Z)
  // opts {lotW, frontDepth, rearDepth, houseW, houseD, yearBuilt, side}
  // side 1 (Sarnia) swaps flagpole to Canadian colours
PHTMYard.ERA_GATES // [item, era note] for museum labels
```

Archetypes are the `homes-era.js` set (gable-front, queen-anne,
foursquare, bungalow, colonial, cape, ranch, split, modern,
vernacular) with default lot/front/rear/house dimensions per type.
Explicit builder calls always build what was asked (a chain-link run
in 1885 is the caller's choice); *auto* variants are era-clamped
inside builders (kettle never before 1952, trampoline gated pre-1955,
pool becomes a washtub pre-1947, hoop gated pre-1892, RV pre-1930).
`garage {kind:'attached-hint'}` is a shallow stub with
`userData.hint=true` — the integrator replaces it with the real
attached garage from the house model; it is never a full building.

## Era gates (what the research supports)

| Item | Gate used | Basis |
|---|---|---|
| Picket / iron front fence | norm pre-1945; removal wave 1948–72; vinyl-picket revival 1995+ | homes-era succession (postwar open-lawn norm) |
| Chain-link rear fence | install wave 1948–72 (older stock) | woven wire 1844 (Barnard, Norwich); US manufacture from late 1890s (Anchor Post); residential-safe fabric patented 1930 (Mafera); postwar suburb boom made it the default backyard enclosure [1][2] |
| Wood privacy fence | 1972+ succession | six-foot privacy fence spreads with postwar suburb privacy demand, overtaking chain-link from the 1970s [3] |
| Vinyl privacy / vinyl picket | 1998+ / 1995+ | late-20th-c. vinyl-coated/vinyl fencing era [1] |
| Vegetable garden | always; **victory** 1917–18 + 1942–45 (bigger, corn row, scarecrow, sign) | ~20M US victory gardens by 1943–44, ~40% of fresh vegetables; WWI war-garden precedent 1917 [4][5] |
| Raised beds | 2002+ minority | modern gardening fashion (estimate) |
| Clothesline | T-post pre-1950; umbrella/rotary postwar; probability fades 1965+ as dryers win; retractable 1995+ | rotary clothesline postwar (Hills Hoist 1945 AU; US umbrella lines postwar); dryer adoption curve (estimate) |
| Carriage house → garage | carriage pre-1925 (survivors to ~1960); detached 1915+; attached hint 1955+ ranch/split/modern | homes-era driveway/garage succession |
| Shed | wood pre-1958; metal 1958–98; resin 1998+ | mass-market metal sheds postwar; resin sheds 2000s (estimate) |
| Steel swing set | 1950s–80s | tubular-metal A-frame sets in suburban yards by the 1950s (Sears/JCPenney catalog era), dominant through the 1970s–80s [6][7] |
| Wood fort playset | late-1980s+ (transition to ~1996) | wooden fort structures replace metal sets late-80s/1990s [6][7] |
| Trampoline | rare 1965+; common 1995+; safety net 2004+ | Nissen's 1930s rig, postwar school/jump-centre spread; affordable round backyard trampolines mid-1990s–2000s [6][8] |
| Above-ground pool | 1947+; 52-in walls late-1980s; inflatable ring 2005+ | Doughboy Plastics enters outdoor market 1947 (inflatable splasher pools first); steel/aluminum-frame pools 1940s–60s; 52-inch wall height late-80s [9][10] |
| Grill | brazier/brick BBQ pre-1952; kettle 1952+; gas 1970s+; pellet 2005+ | Weber kettle 1952 (George Stephen, buoy halves); gas kettle 1971 [11][12] |
| Patio / deck | concrete patio + umbrella set 1948+; wood deck 1972+; composite 2005+ | postwar backyard-as-living-space shift [13]; deck boom 1970s–80s (estimate) |
| Outhouse / cistern pump | norm pre-1920, fading 1920–45, gone after | indoor plumbing/sewer-water spread (estimate; no Port Huron-specific hookup dates claimed) |
| Basketball hoop | driveway pole postwar; portable base 1995+ | game 1891; driveway hoop is a postwar-suburb fixture (estimate) |
| RV / boat on trailer | travel trailer 1930s+; motorhome 1968+; side-yard storage 1970+; boat weighted up (river town) | Airstream-era trailers 1930s; Winnebago motorhomes from 1966 (estimate) |
| Flagpole flag | US 45–48 stars pre-1959, 49 in 1959, 50 from 1960; Canada red-ensign field pre-1965, maple leaf 1965+ | documented flag history |
| Hedge / flower bed / birdbath / doghouse / woodpile / picnic table | all eras, materials drift (brick→stone→plastic edging; concrete birdbath; tarp on woodpile 1975+) | privet hedges Victorian onward; concrete garden ornaments early-1900s (estimate) |

Probabilities in `plan()` are judgement calls on these gates, not
measured frequencies — e.g. victory-garden probability 0.78 in
1942–45 against Gallup's ~53–60% of adults gardening 1943–45 [5]
(households with yards skew higher; labelled estimate either way).

## Selftest evidence (2026-12-24)

`node yard-selftest.mjs` → **SELFTEST ALL PASS**: all 36 builder
cases + 7 fence types return Groups at ground y=0 with sane bounds;
fence run width honours requested length incl. gate; hard gates
(kettle/trampoline/flag stars/attached-hint/no animal builders);
era surveys over 60 seeded lots (1885: outhouse 48/60, cistern 34,
zero pool/trampoline/chain-link/privacy/RV/hoop; 1943: gardens
49/60; 1958: chain-link + steel swings, zero wood forts; 2026:
zero outhouses, privacy/vinyl + trampoline/RV/boat present);
`yardSet` deterministic, manifest matches children, minY ≥ −0.03,
**5.6k–13.5k tris per composed yard**, 4–19 ms build.

## Integration notes / open

- Tri budget: ~10k tris/yard is fine near-field, too much for
  thousands of lots. Use `plan()` for distance culling (manifest
  kinds) or build yards only within a radius of the camera; fences
  and flower beds are the expensive items. A merged-vertex-colour
  tile path like storefronts would be the far-field answer.
- Chain-link mesh and flags/signs use procedural canvas textures
  (alpha diamond mesh, drawn flags) — no image assets shipped.
- Placement zones assume a detached house on a rectangular lot;
  corner lots, alleys, and the real driveway side are the
  integrator's to override via opts/manifest edits.
- Not done (other categories / integrator): animals (cat. 8),
  trees (parks/landmark lanes), driveway surface itself
  (homes-era/streets), seasonal state (snow, leaf-off), night
  lighting. No index.html edit, no deploy — per lane scope.

## Sources

1. https://en.wikipedia.org/wiki/Chain-link_fencing
2. https://fenceall.com/the-surprising-history-of-chain-link-fencing/
3. https://organizertone.com/en/the-evolution-of-the-american-fence-from-colonial-boundaries-to-modern-backyards-4975831/?hl=en&placement&s1=6aecd89c0e5eeffc2fe11ca6&utm_content=120243971969690448&utm_source=facebook&adtitle=Fence+Designs+Through+History+Explore+the+surprising+story+behind+America%27s+most+com
4. https://blog.newspapers.com/victory-gardens/
5. https://news.gallup.com/vault/311003/gallup-vault-victory-gardens-took-off-wwii
6. https://travelandtannins.com/why-every-american-backyard-had-a-swing-set-in-1985-and-the-specific-reasons-theyve-almost-completely-disappeared/
7. https://clickamericana.com/topics/activities-fun/metal-swing-sets
8. https://grantland.com/features/how-did-trampoline-everyone-favorite-childhood-backyard-contraption-become-olympic-event/
9. https://www.poolspanews.com/business/the-history-of-aboveground-pools-playing-for-keeps_o
10. https://doughboypools.com:443/about-us
11. https://www.weber.com/TH/en/blog/behind-the-grill/weber-kettle-born-from-a-buoy/weber-30962.html
12. https://www.smithsonianmag.com/innovation/story-weber-grill-begins-buoy-180960335/
13. https://www.si.edu/stories/invention-american-backyard
