# Census-weighted fictional residents — research

the maintainer order 2026-12-24 09:12 EST: "can you use census data to make the
racial population of the city accurate for the part of city and year"

Implementation: `site/census-people.js` (`window.__censusPeople.sample(x,z,era,rnd)`),
consumed by `site/traffic.js` pedestrian spawn + lifecycle hero people.
Self-test: `census-people-selftest.mjs`.

## Boundaries (strict, held)

- Aggregate published census/ACS/NHGIS-style tables and Statistics Canada
  only, by district/neighbourhood and era. No individual-level data shipped.
- Fictional sampled residents ONLY. No race/ethnicity assigned to real
  named people, houses, or addresses. No surname/photo inference.
- Categories as recorded that census year, harmonised into six sampling
  groups (white / black / hispanic-latin / asian incl. South Asian /
  indigenous / multi-other). Category changes and historical undercount
  labelled in code, exhibit credits, and here.
- Skin tone sampled from a range within every group, ranges overlapping:
  census group is a population weight, not a fixed colour. Mixed ancestry
  existed long before the census offered a box for it (two-or-more-races
  only from 2000 in the U.S.; earlier multi share in the table is a small
  harmonisation residual, not a claim people were single-race).

## Port Huron — documented anchors (city)

- 1859: 4,031 residents, 1,855 (46%) foreign-born or their children —
  European (Irish/German/English/Scottish) and Canadian immigration drawn
  by shipbuilding/lumber. Ojibwe reservation at the Black River mouth was
  ceded/removed 1836; Indigenous presence continued, undercounted.
- 1900: 19,158 residents, 7,142 foreign-born (37%) — still overwhelmingly
  European/Canadian; immigration inspection station at Port Huron.
- Early 1900s: 1st Ward among Michigan's most integrated neighbourhoods —
  Mexican, Italian, Polish, Irish, Greek families (Times Herald history).
- South Park: planned factory town 1901 (Dove Rd / 16th / 32nd /
  Ravenswood), Port Huron Engine & Thresher, Hardy Motor Works, steel
  works. From c.1917 Black families migrated from Tennessee, North
  Carolina, Alabama for Holmes Foundry jobs; Shiloh Missionary Baptist
  founded 1918, first Black-owned church, "Mother Church" of South Park.
  Largest concentration of the city's African American population;
  Hispanic heritage documented alongside German-Irish.
- 1980 (city table): pop 33,981 — White 30,940 (91.0% incl. Hispanic
  white), Black 2,127 (6.3%), American Indian/Eskimo/Aleut 207 (0.6%),
  Asian & Pacific Islander 129 (0.4%), Other 578 (1.7%), Hispanic origin
  1,007 (3.0%).
- 1990: pop 33,694 — White non-Hispanic 88.7%, Black 6.8%, Hispanic 3.0%,
  Asian 0.6% (city table: White 30,342, Black 2,296, AIAN 286, API 198,
  Hispanic 1,175).
- 2000: pop 32,338 — White NH 84.5% (27,326), Black 7.6% (2,451),
  Hispanic 4.3% (1,383), Asian 0.5% (170); White alone 86.7%, Black alone
  7.7%, two-or-more appears as a category.
- 2010: pop 30,184 — White NH 81.1%, Black 8.8%, Hispanic 5.4%, Asian
  0.5%, two-or-more 4.5% (QuickFacts alone-or-combination basis differs;
  harmonised table uses mutually exclusive shares).
- 2020: pop 28,983 — White NH 77.5% (22,473), Black 8.0% (2,305),
  Hispanic 5.8% (1,689), Asian 0.7% (191), AIAN 0.6% (179), two-or-more
  7.0% (2,016). QuickFacts (alone basis): White alone 81.5%, Black alone
  6.6%, AIAN alone 0.4%, Asian alone 1.1%, two-or-more 8.9%, Hispanic 6.3%.
- 2024 ACS: White NH ~79%, Black ~6.4%, Hispanic ~6.3%, Asian ~0.9%,
  multiracial ~6.7% — 2026 anchor follows ACS trend, labelled estimate.
- South Park 2019 neighbourhood profile (City-Data via Blue Water Healthy
  Living / Southside study reporting): pop ~3,300; white 49.8%, Black
  18.7%, Latino/Hispanic 15.3%, two-or-more 10.5%, Asian 4.9% — vs city
  81.8 / 7.6 / 8.1 / 7.9 / <1. Ancestry: German 17.2%, Mexican 8.4%,
  English 7.5%, Irish 7.2%, Polish 5.7% (NeighbourhoodScout/ACS).

Pre-1980 city shares in the table are bracketed/estimated interpolations
between the documented anchors above and the documented history (Black
share rising after c.1917 foundry migration; Hispanic share present from
early-1900s Mexican settlement, growing post-1940; Asian share very small
until late 1900s). They are NOT published census race tables for those
years — NHGIS place-level race tables 1850–1970 would replace them with
documented values (registration-gated; queued).

## Sarnia — documented anchors

- Aamjiwnaang First Nation (Anishinaabe/Ojibwe): territory both sides of
  the St. Clair; nine villages, ~15,000 people pre-contact era; 1827
  enumerated 440 on the Ontario side, 275 in Michigan; Treaty 29 (1827)
  set aside ~10,280 acres at Sarnia, reduced by later cessions/sales to
  ~3,100 acres, now surrounded by Chemical Valley. Today ~2,300–2,500
  members, ~850–900 on reserve.
- 2021 Statistics Canada, Sarnia city: pop 72,047 — White 86.2%, visible
  minorities 8.3% (South Asian 2.7%, Black 1.6%, Latin American 0.9%,
  Chinese/Filipino/Arab/Southeast+West Asian the remainder), Indigenous
  5.5% by ethnic/cultural origin; Indigenous identity 4.2% (3,000 of
  70,930 answering) — definitions differ, both recorded here.
- 2021 Sarnia 45 (Aamjiwnaang reserve): Indigenous identity 93.1%.
- Earlier Sarnia anchors estimated: British/Irish/Scottish majority,
  small Black community (border/Underground Railroad era onward),
  Chemical Valley immigration from the 1940s largely European (Dutch,
  Italian, etc., counted white), South Asian and other visible-minority
  growth late 1900s–2000s. Statistics Canada historical census profiles
  (visible minority asked from 1996; ethnic origin earlier) would firm
  1981–2016; queued.

## District model

World coords: x east of lon −82.45, z south of lat 43.0.
West: south-park (own table), ph-downtown, ph-north, ph-west,
fort-gratiot, ph-general (factor vectors on city table, segregation
strength blended weaker pre-1900). East: aamjiwnaang (own table),
point-edward, sarnia-north/central/south/general (factors; sarnia-south
Indigenous factor 1.8 toward the reserve/Chemical Valley).

Confidence: documented at published anchors (PH ≥1980 city, South Park
≥2015, Sarnia 2021, Aamjiwnaang ≥2015), bracketed between documented
anchors, estimated for early eras. Shown via `weightsAt().confidence`
and the museum method note; never blended silently.

## Category-change / undercount honesty

- U.S.: "colored/black/Negro" terminology and enumerator-assigned race
  pre-1960; Hispanic origin first asked 1970 (full 1980); Asian/Pacific
  Islander groupings changed repeatedly; two-or-more-races from 2000 —
  the jump in multi share 2000→2020 is partly the new box, partly real.
- Canada: ethnic origin → visible minority (1996) → Indigenous identity
  questions; reserve enumeration historically incomplete.
- Indigenous, Black, and immigrant under-enumeration is documented in
  census methodology literature, worst pre-1940; early shares here are
  floors, labelled estimated.

## Sources

- U.S. Census Bureau QuickFacts, Port Huron city (2020 census; ACS
  2020–2024) — census.gov/quickfacts.
- 2020 Census PL / redistricting summaries via CensusEasy, ChinaCensus
  republication of Census Bureau counts.
- City of Port Huron Southside Strategic Plan 2000–2005, census exhibit
  (1980/1990 city race tables).
- CensusEasy Port Huron 1990/2000/2010/2020 (Census Bureau data).
- Blue Water Healthy Living, "Study: South Park residents…" (2019
  City-Data neighbourhood profile); The Keel, Southside Initiative and
  Shiloh Missionary Baptist Church histories; Times Herald "Histories of
  Old Towns" (South Park, 1st Ward) via RootsWeb.
- Encyclopædia Britannica 1911, Port Huron (1900 foreign-born 7,142).
- Statistics Canada 2021 Census profile, Sarnia city and Sarnia 45,
  via Wikipedia/community-profile republication.
- Aamjiwnaang First Nation / Sarnia Historical Society history; Chief
  Christopher Plain Senate brief 2024; Wiebe, Everyday Exposure (UBC
  Press 2016) excerpt.

## Queued refinement

- NHGIS place + tract race tables 1850–1970 (free registration) to
  replace bracketed PH anchors with documented values.
- ACS tract-level 2009–2024 for finer district factors (south side
  tracts vs north end) — aggregate only.
- Statistics Canada historical profiles 1981–2016 for Sarnia.
- Age/sex/household composition weights (already era clothing; age mix
  by district/era is a later slice).
