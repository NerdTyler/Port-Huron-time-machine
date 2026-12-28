# Deep-history models — research, confidence, consultation (2026-12-24)

Category 10/10 (the maintainer ranked 2026-12-24). Builder file:
`site/models-deep-history.js` → `window.PHTMDeepHistory =
{builders, placementNotes, eraGates}`. No index.html edit, no deploy
in this slice. Companion files: `research-deep-history-landscape.md`
(Indian Creek, burial-grounds acknowledgment, pre-1830 landscape,
1860s planting wave), `research-landmark-trees.md` (Court St oak
oral history, Pine Grove Park red oak documented).

## SENSITIVITY LAW (governs this whole category)

- **Burial grounds: acknowledgment only.** No geometry, no mound,
  grave, scaffold, marker, pinpoint, or spectacle is built or may be
  added. The only treatment in code is
  `placementNotes.burialGroundsAcknowledgment` (text). The selftest
  asserts no builder name matches burial/grave/mound/tomb/scaffold.
  Published basis (from research-deep-history-landscape.md): burial
  mound on Water St at the federal building site, destroyed 1870s
  for Customs House (526 Water St, 1873–77) construction; ≥25 burial
  mounds mapped within present city limits in the 19th century;
  beach-ridge burial mounds along the big sand ridge northward;
  Young Gull (Kioscance) resting place disputed between tradition
  and descendant historian David D. Plain (Aamjiwnaang) — present
  both, claim neither.
- **Ojibwe/Anishinaabe = living history.** Builders cover everyday
  life only: wiigiwaam forms, wiigwaasi-jiimaan (birchbark canoe),
  fish drying racks, sugar bush, garden mounds, storage platform.
  No sacred/ceremonial structures or items (no midewiwin lodge, no
  shaking tent), no copied family/maker designs (canoe hull is
  deliberately plain), no named-person likenesses.
- **Tribal consultation note.** Any detailed, named, site-specific,
  or language-bearing Indigenous treatment — and any placement of
  the village composite at a specific location — requires
  consultation first with **Aamjiwnaang First Nation** (Sarnia,
  across the river) and/or the **Saginaw Chippewa Indian Tribe**,
  following their guidance on what should be shown, named, or left
  alone. Until then: generic forms, "reconstruction / composite"
  labels attached, documented sources only. This is repeated in
  `placementNotes.consultation` and in the village builder's
  `userData.sensitivity` so it cannot be lost in integration.
- Context for that consultation: Aamjiwnaang ("at the spawning
  stream") territory in the mid-18th century covered both sides of
  the Huron–Erie waterway, some nine villages / ~15,000 people, the
  gathering place at the foot of Lake Huron used for millennia;
  Treaty of Detroit (1807) ceded the Michigan side (reserves at Swan
  Creek and the Black River mouth at Port Huron); Treaty 29 (1827)
  created the Sarnia reserve among others. The community is present
  and vibrant today — the diorama must never frame Anishinaabe
  people as vanished.

## Builders, sources, confidence

### fortGratiot — DOCUMENTED outline/dates, interior estimated
- Built 1814 under Capt. Charles Gratiot to guard the Lake Huron /
  St. Clair River junction; occupied to 1821/22, abandoned, stockade
  rotted to earth mounds; rebuilt 1828–30 "somewhat smaller,"
  earthworks levelled, thick-picket enclosure, log barracks later
  board-covered, timber-framed hospital + officers' quarters;
  intermittent use to abandonment in 1879, buildings auctioned
  (final shutdown 1895). Surviving hospital/officers' quarters were
  moved to Lighthouse Park 2000–02, restored 2012–24.
- Original form: all wood, logs at base, piled earth, upright-timber
  stockade; **~165 ft wide × 495 ft long (50.3 × 150.9 m)** from the
  Treaty of Ghent commissioners' map sketch (bastions at the north
  end, faces commanding the river); **likely a two-storey
  blockhouse** (singular in sources — the builder shows two corner
  blockhouses and flags the count as estimated). No War Office plan
  survives in the sources found; the National Register record is
  restricted, so exact interior positions are NOT documented.
- Rebuilt-phase building list is documented (marker photo caption):
  horseshoe of commanding officer's office, officers' quarters,
  company quarters, quartermaster's office, guard house, powder
  magazine, subsistence storehouse (+ hospital). Positions around
  the parade ground are estimated. 1828 footprint 42 × 118 m in code
  is an estimate of "somewhat smaller," not a measured figure.
- Phases in code: `original` 1814–21, `ruin` 1822–27 (earth mounds +
  one kept log building; missionary-school occupation noted in
  sources), `rebuilt` 1828–79; absent outside 1814–79.
  **Era-visible inside the current 1850-floor slider: 1850–1879.**
- Placement: south of Fort Gratiot Light on the river hill, long
  axis NNW–SSE; suggested centre ~(2080,-400), rotation.y ~-0.1 —
  integrator must verify against marker/museum plan before shipping.

### wigwam (wiigiwaam) — documented form, generic example
- Dome form is the well-documented southern Ojibwe dwelling:
  bent-sapling (ash) arch frame, horizontal lashings, cattail/
  bulrush mat covering with birch/elm/hickory bark sheets over the
  top to shed rain, smoke hole at the crown, door flap. Conical
  form common farther north; long oval form also built. Typical
  family size ~10–20 ft diameter — code: dome ~6.0×6.7 m h~3.1,
  conical dia ~6.0 m h~4.6, long ~5.2×9.9 m h~3.1. Covering
  selectable bark/mat. No household is depicted or claimed.

### birchbarkCanoe (wiigwaasi-jiimaan) — documented form, generic
- Paper-birch bark over white-cedar frame, spruce-root sewing,
  pitch/gum sealing; Ojibwe/Anishinabek form uses inwale+outwale
  gunwale pair. Family canoes ~14–16 ft (code default 4.9 m, beam
  0.92 m, upswept ends); fur-trade canot du nord 24–28 ft available
  via `lengthM`. Hull deliberately plain — painted/etched designs
  belong to makers and families and are not copied.

### fishDryingRack — documented practice, generic
- A-frame pole racks with fish hung to dry/smoke; Great Lakes
  fisheries (whitefish etc.) are the documented context, incl.
  Aamjiwnaang as "place of the spawning stream." Rack form generic.

### sugarBush — documented practice, LIVING tradition
- Anishinaabe maple sugaring: families move to the sugar bush in
  late winter/early spring (Ziinzibaakwadoke Giizis, Sugar Moon);
  wooden/cedar spiles, birchbark makuk containers, boiling down
  (~35–40 gal sap → 1 gal syrup; traditionally maple sugar for
  storage/transport). Documented by Alexander Henry (1760s) and
  ethnographically (Univ. of Michigan Museum of Anthropology,
  Anishinaabe Plants; Historical Society of Michigan). Code: tapped
  maples with spile+makuk, tripod kettle, log trough, bark buckets.
  Era range runs to 2026 on purpose — present-day placement with
  modern context is legitimate; do not present as a relic.

### ojibweVillage — INTERPRETIVE COMPOSITE, consultation-gated
- Six wiigiwaaman (dome/long/conical), fish racks, stored canoes,
  garden mounds (corn/beans/squash planting documented regionally;
  crop detail generic), storage platform, fire, paths. Layout is
  estimated; it is **not** a reconstruction of any specific village
  and carries **no fixed placement coordinates**. See consultation
  note above. Era range 1600–1850 marks the reconstruction scene,
  not the people's existence.

### frenchRibbonFarm — documented pattern, truncated hint
- Ribbon farms: long narrow lots, 2–4 arpents wide (~117–235 m;
  1 arpent ≈ 58.5 m) × usually 40 arpents deep (~2.3 km), river
  frontage at one end; documented for Detroit/St. Clair corridor
  French settlement from 1701. A full lot cannot be a prop: code
  shows a truncated ~64×150 m frontage segment (log habitation with
  gallery, barn, orchard, crop strips, split-rail lot lines,
  landing + canoe) and carries true dimensions in `userData.dimsM`.
  No named family's farm is claimed; local lot-by-lot documentation
  was not found in open sources.

### furTradePost — documented anchors, generic forms
- Anchors: Fort St. Joseph (Fort Duluth) at the St. Clair River
  head 1686–88, burned and not rebuilt; Sarnia founded as a fur
  trading post; voyageurs/coureurs des bois on the river through
  the 18th century, beaver demand high to the 1830s. No plan of any
  local post survives in sources found, so the builder is a generic
  small palisaded post (storehouse, trader's house, bales, barrels,
  canoe landing) and **must never be labeled Fort St. Joseph**; a
  text label noting the documented 1686–88 post in the general area
  is the honest treatment.

### nipissingShoreline — documented ridge system, alignment estimated
- Nipissing stage: last pre-modern highstand of the upper Great
  Lakes, peak ~4,500 cal yr BP, Port Huron outlet water level
  ~183.3 m IGLD85, shoreline then ~1.5 km inland of the modern
  shore. Beach-ridge/swale landscape: biggest/oldest ridge through
  Lakeside Cemetery into Port Huron near the Blue Water Bridges,
  ~500 ft (152 m) wide, 10–15 ft (3–4.6 m) high; smaller ridges +
  muck swales through Fort Gratiot/Burtchville; much sand-mined/
  developed. Code: one 120 m ridge segment (crest ~3.9 m) + swale
  with standing water + cobble lag + dune grass + pines on sand.
- `mode:'marker'` adds a modern interpretive sign (present-day prop,
  era-gate modern); `mode:'landscape'` omits it for deep time.
- **Geology only.** The ridge is also a documented burial landscape
  in published sources — no burial geometry or pinpointing, ever.

### oldGrowthPine / Oak / Maple — documented ranges, seeded forms
- Pre-settlement St. Clair County: white pine, white oak, beech,
  maple, elm, basswood; pine on sand, oak/hardwood on heavier
  soils, tamarack on organics, lakeplain oak openings patchy
  (1934 soil survey + county histories, via landscape research).
- Pine size: 1883 county history — full-grown 90–160 ft (27–49 m),
  avg ~125 ft, log diameter avg 30 in (sometimes 6 ft), branches on
  the top third. Code: 36–45 m, trunk dia 0.84–1.28 m, top-third
  branching. Oak: spreading crown, trunk dia up to ~2.0 m at
  scale ~1 (landmark class: Pine Grove red oak girth 20'6" =
  dia ~2.0 m; Court St oak is oral history — both keep their
  existing hero treatment/labels, these variants are scatter props).
- Scatter rule for integrator: pine on sand (ridge, Pine Grove/
  Fort Gratiot groves), oak/maple on clay; density thins with
  logging/settlement by era (integrator decision, labeled estimate).

## Era gates (slider floor 1850 today)
`eraGates` in code: fort slider-visible **1850–1879**; nipissing
segment + old-growth trees usable across the slider with density/
fade decisions; wigwam/canoe/rack/sugar-bush/village/ribbon-farm/
fur-post carry pre-1850 era data prepared for a slider extension
(1600s–1850 ranges) and build when called directly — the integrator
decides visibility. Extending the slider below 1850 still needs
(from landscape research): building ghost suppression pre-1850,
ferry/trail network, shoreline/vegetation states, canoe/horse-only
traffic. Living-history builders are not gated off in the present.

## Sources
- Fort Gratiot: https://en.wikipedia.org/wiki/Fort_Gratiot ;
  https://www.hmdb.org/m.asp?m=256983 (state marker text + horseshoe
  building list) ; https://thumbwind.com/2021/07/06/mysterious-fort-gratiot/
  (Ghent-sketch dimensions, 1828 rebuild account).
- Aamjiwnaang history: https://sarniahistoricalsociety.com/story/history-of-the-aamjiwnaang/ ;
  https://transcanadahighway.com/listing/aamjiwnaang/
- Wigwam form/materials: https://m.primitiveways.com/wigwam.html ;
  https://www.edgepedia.org/wigwam
- Birchbark canoe: https://www.edgepedia.org/birchbark-canoe ;
  https://inthelakes.ca/about/guide/ (plain-hull/no-copied-designs
  precedent)
- Sugar bush: https://museumcollab.anthro.lsa.umich.edu/s/Anishinaabe/page/Maple ;
  https://www.hsmichigan.org/sacred-sugar
- Ribbon farms: https://www.thefreelibrary.com/Detroit%27s+ribbon+farms%3A+%22their+way+of+Settlmt+is+much+more+plaisant+%26...-a0319975274
- Fort St. Joseph / fur trade: https://citizendium.org/wiki/Fort_St._Joseph_(Port_Huron) ;
  https://en.wikipedia.org/wiki/St._Clair_River
- Nipissing / beach ridge: https://thumbland.org/hamzavi-peltier-sanctuary ;
  https://thumbland.org/wp-content/uploads/2026/08/2003-12-December.pdf ;
  https://www.researchgate.net/publication/287243057_The_contemporary_elevation_of_the_peak_Nipissing_phase_at_outlets_of_the_upper_Great_Lakes
- Old-growth pine: https://ldsgenealogy.com/MI/books/History-of-the-St-Clair-County-Michigan-containing-an-account-of-its-settlement-growth-development-and-resources-part-70.htm
  (1883 county history, pine chapter)
- Local: research-deep-history-landscape.md,
  research-landmark-trees.md (father-in-law oral history labeled as
  such; burial acknowledgment basis; vegetation/soil rules).

## Open / owed
- Tribal consultation before village placement or any detailed
  Indigenous treatment (above). Nothing in this slice is placed.
- Fort interior plan + exact 1828 footprint: Port Huron Museum /
  marker plan / archaeology reports would refine; NR record
  restricted in open sources.
- Father-in-law's maps (pending) may refine Indian Creek, ridge
  alignment, and Court St oak; ProQuest/SCCL newspaper index for
  the oak (Library of Michigan eCard requested 2026-12-23).
- Integrator: era-gate on `eraGates`, attach labels, suppress
  generic footprints/trees under models in-era, verify fort
  placement, decide pre-1850 slider extension scope with the maintainer.
