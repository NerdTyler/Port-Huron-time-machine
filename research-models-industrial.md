# Industrial models — research (category 7/10, the maintainer ranked 2026-12-24)

Scope: `site/models-industrial.js` only. No index edit, no deploy. Generic
builders, **no company logos or names on any model** (names below are research
context only, never rendered). Original procedural geometry from written
notes; no imagery shipped or traced. Era gates 1880–2026.

Live baseline (v1.0.13, `site/data/structures.json`, counted 2026-12-24):
530 structures — 429 storage_tank (r 2.2–38 m, median 9; h 6–18, median 12;
260 Sarnia side / 169 Port Huron side), 29 chimney (all r2.5 h45 placeholder),
25 substation, 34 solar_farm + 1 solar_plant, 5 silo, 3 water_tower,
2 generator, 1 crane, 1 gasometer. Current render = instanced plain
cylinders/boxes. These builders are the detailed replacements / skyline
pieces an integrator can swap in per-structure (near) or per-cluster (far).

## Documented local industry timeline

Confidence: **H** = multiple/primary-ish sources agree; **M** = single
credible source or date varies by a year between sources; **L** = seeded
estimate / generic form, labelled as such in code.

| Year | Fact | Conf. |
|---|---|---|
| c.1827 | Lumbering starts on the Black River, Port Huron; logs floated from the Thumb; sawmills drive shipbuilding and later the Port Huron & Northwestern RR | M |
| 1858 | James Miller Williams strikes oil at Oil Springs, Lambton County — North America's first commercial oil well, a year before Drake (1859) | H |
| 1862 | Shaw gusher at Oil Springs (~3,000 bbl/day); by 1864–66 dozens of small refineries around Oil Springs/Petrolia | H |
| 1871 | Dominion/Bushnell refinery built on the St. Clair River at Sarnia | M |
| 1873 | Port Huron begins drawing drinking water from the St. Clair River | H |
| 1873 | Port Huron lumber production peaks (~56M board ft); Michigan peak moves north after | M |
| 1880 | Botsford grain elevator built Port Huron (burned 1881, rebuilt, completed 1 Jan 1882); by c.1890s four river grain elevators, >1M bu combined | M |
| 1888 | Sulphite/paper mill opens on Black River (later paper mills both banks persist to today) | M |
| 1889–c.1908 | Jenks Shipbuilding (renamed Port Huron Shipbuilding 1903) on north bank Black River; dry docks + floating dry dock on St. Clair River in same era | M |
| 1897/98 | Imperial Oil acquires/rebuilds the Sarnia refinery (1897 acquisition; head office/operations move 1898 — sources split, use 1897 gate); pipeline from Petrolia fields; output doubles by 1900 | H |
| 1902 | Chicory processing plant on Black River (McMorran) | M |
| 1903–early 1960s | Dominion/Sifto salt mining at Sarnia | M |
| 1917 | Mueller Metals brass forging plant opens Port Huron (17 Dec 1917), renamed Mueller Brass 1924/25 | H |
| 1923 | First field-erected spherical pressure vessel (Hortonsphere) and first successful floating-roof (pan) tank, both Chicago Bridge & Iron, Port Arthur TX — technology gates, not local dates | H |
| 1927/28 | Sarnia grain terminal opens on St. Clair River (1927 opening / 1928 operations in sources; ~154,000 t / 6M bu modern capacity, concrete silo row + workhouse + marine leg/conveyor) | H |
| 1942–43 | Polymer Corp. Crown synthetic-rubber plant built south of Sarnia refinery in ~18 months; first rubber Sep 1943; described 1957 as spheres, towers, overhead pipes, red-brick buildings, **200 ft (61 m) flare stack**, powerhouse with six chimneys | H |
| 1947–53 | Leduc Alberta oil (1947); pipeline to Sarnia 1953 catalyses Chemical Valley expansion; refineries/chemical plants built late-1940s–1970s; 1950s–60s = golden age | H |
| 1953–54 | St. Clair Power Plant units 1–4 online East China Twp (652 MW, then largest in Detroit Edison system); unit 6 1961, unit 7 1969; river cooling, coal by ship/barge | H |
| 1955 | Chemical-products department at Sarnia refinery (polyethylene etc. follows) | M |
| 1963–66 | Port Huron water filtration plant built in Pine Grove Park, operating 1966; two 36-in intakes ~0.5 mi south of Lake Huron mouth / Blue Water Bridge; low-lift building at river | H |
| 1960s–70s | Petrosar/NOVA Corunna olefins complex joins cluster (1970s); cluster = 3 refineries + 35+ interrelated chemical facilities | M |
| 2022 | St. Clair Power Plant retired (May 2022 shutdown); Belle River plant across M-29 continues; Blue Water Energy Center gas plant replaces capacity | H |

## Era gates applied in code (1880–2026)

- **Storage tanks:** 1880 wooden stave / small riveted iron tanks in earthen
  berms (L form, H that pre-1900 tanks were wood/iron, small); riveted steel
  fixed cone roof 1900s–1920s; **floating roof only ≥1923** (H, tech gate),
  common post-1945; welded shell seams + foam chambers + spiral stair modern.
- **Sphere (Hortonsphere-type):** absent before **1923** (H); riveted plates
  to c.1941, welded after (H). Legs on concrete piers, equator stair.
- **Bullet (horizontal pressure vessel):** gate 1920 (M — shop-built pressure
  bullets spread with LPG in 1920s–30s; no local date found, labelled).
- **Refinery process unit:** 1880 = small batch still house + brick chimney +
  wood tanks (kerosene era, M); columns/pipe racks grow 1900s; tall
  fractionators + fired heater + flare from 1940s (H for Polymer complex
  form); modern = taller columns, platforms every ~8 m, air coolers.
- **Flare stack:** gate 1930 generic refinery flare (L), 1942+ tall guyed/
  derrick flare, 61 m documented at Polymer (H); flame = metadata only
  (`userData.flame` + `userData.dynamic`), integrator animates glow sprite /
  point light; pilot-only small flame option.
- **Chemical Valley skyline:** before 1942 renders as low early-refinery
  riverfront (tanks + brick chimneys, no spheres/flare forest); 1942–53
  rubber-plant massing (brick blocks, spheres, one flare, powerhouse
  chimneys); 1953+ full skyline (columns, spheres, bullets, tank farm,
  multiple flares, cooling towers late). Generic pieces only.
- **Chimney:** brick (tapered, corbelled cap, lightning rod) pre-1930;
  brick→concrete transition 1930–1960 (seeded); concrete slipform with
  aviation bands + beacon 1960+; steel stack option for small plant.
  Heights: mill 25–40 m, power/refinery 60–150 m (L ranges, opt-driven).
- **Substation:** absent before 1900 (L/M — municipal electric light 1880s–
  90s existed, but open-air substation form is 20th-c.); wood-pole dead-ends
  + small transformers 1900–1945; lattice steel, oil transformers with
  radiator fins + porcelain bushings, circuit breakers, buswork 1945+;
  modern adds SF6-style breaker tanks, control house, gravel pad, fence.
- **Grain elevator:** wood crib + cupola + marine leg 1880–1926 (M, Botsford
  form generic); concrete silo row + workhouse + enclosed conveyor gallery
  1927+ (H Sarnia terminal); steel bins added late 20th c. (L).
- **Cement silos:** gate 1910 (L generic; no specific local plant date
  verified — do not claim one); concrete silo bank + batch tower + conveyor.
- **Lumber mill (historic) / sawmill:** full complex 1880–1910 (log pond
  edge, mill shed, burner/conical sawdust burner, lumber stacks, tramway);
  declines 1910–1940 (fewer stacks, one shed); absent after 1955 (M —
  Port Huron lumber era ended early 20th c.; exact last mill unverified).
  Sawmill = smaller single-shed steam mill, same decline.
- **Shipyard crane:** timber sheer legs / stiff-leg derrick 1880–1910 (M);
  steel lattice gantry 1910–1970; modern mobile-harbour-crane form 1970+ (L).
- **Dock crane:** steam derrick on rail bogies pre-1930; portal/level-luffing
  electric crane 1930+; container-era form NOT used (no container terminal
  documented here — bulk/general cargo only).
- **Conveyor:** open timber trestle belt pre-1920; enclosed steel gallery
  1920+; ship-loading spout variant for grain/coal.
- **Water intake:** brick pumphouse + intake crib in river 1873+ (H start);
  1966+ low-lift building + modern filtration blocks + basins (H). Intake
  crib sits at y<0 option (`waterY`) so integrator can sink it.
- **Power plant:** small municipal steam plant (brick, one chimney) 1890–
  1952 (L generic); big coal plant 1953+ (boiler house, turbine hall, coal
  pile + conveyor + ship unloader, tall stacks, precipitator boxes);
  scrubber/precipitator bulk 1970s+; **retired state ≥2023** (no plume
  metadata, stacks remain — matches St. Clair 2022 retirement, H).

## Form notes (what reads at diorama distance)

- Tank farm identity = white/light-grey cylinders + berm rectangle + spiral
  stair shadow line + floating-roof rim + roof drain/foam chambers.
- Refinery identity = vertical columns with platform rings + horizontal pipe
  rack spine + fired-heater box + flare. Silver/grey, rust accents sparingly.
- Chemical Valley from Port Huron side = layered silhouettes: tank rows in
  front, spheres/bullets mid, columns + flares + chimneys behind, beacons.
- Substation identity = gravel rectangle, transformer boxes with fin banks,
  insulator stacks (disc piles), bus tubes on posts, dead-end lattice.
- Grain elevator identity = tall workhouse + silo row + gallery to water.
- All builders: origin ground centre, +Z principal front / water side where
  relevant, metres, `opts:{year,seed,detail:'near'|'far',...}`.
  `detail:'far'` cuts segments/counts for cluster/skyline use.
  Absent-era returns empty Group with `userData.absent=true` + reason —
  integrator must check, never silently shows future plant in 1880.

## Sources

- Chemical Valley / Polymer / Imperial:
  https://www.thefreelibrary.com/Petrochemical+heartland-a0498381802
  https://www.aiche.org/sites/default/files/cep/20191057.pdf
  https://cdn.prod.website-files.com/66f8b03f4594ca1c1f9c9a98/68d41f1d7cc11da8412534bf_Petrochemical%2Band%2BRefining%2BComplex%2B-%2BAG-compressed.pdf
  https://archive.org/download/sim_canadian-geographic_1957-11_55_5/sim_canadian-geographic_1957-11_55_5.pdf
- Oil Springs 1858: https://en.wikipedia.org/wiki/Oil_Springs,_Ontario
  https://www.oilmuseum.ca/media/kw2b3mvt/first-commercial-oil-field-oil-springs-on.pdf
- Port Huron industry/lumber/elevators/shipyard:
  https://en.wikipedia.org/wiki/Port_Huron,_MI
  http://ia600800.us.archive.org/24/items/3250628.0001.007.umich.edu/3250628.0001.007.umich.edu.pdf
  https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/64500273.pdf
- Sarnia grain terminal 1927/28:
  https://www.sarnialambton.on.ca/news-events/slepnews-cargill-site-might-be-sarnias-best-kept-secret
  https://www.cargill.com/story/cargill-waterways-in-action-global-food-security
- St. Clair Power Plant 1953–2022: https://en.wikipedia.org/wiki/St._Clair_Power_Plant
- Water plant 1873 / 1966:
  https://www.porthuron.org/government/departments/public_works/divisions/water_filtration_wastewater_treatment.php
  https://bwhlarchives.com/public_html/port-huron-to-spend-153k-to-upgrade-water-filtration-plant/
- Mueller 1917 (context): https://muellerbrass.com/about/
- Sphere/floating-roof 1923: https://aoghs.org/transportation/hortonspheres/
  https://www.pearsonhighered.com/assets/samplechapter/0/1/3/4/013480824X.pdf

Gaps (do not invent): exact last Port Huron sawmill year; local cement plant
identity/date; per-plant Chemical Valley construction sequence beyond
Imperial 1897 / Polymer 1942 / pipeline 1953; substation first-build dates.
Those gates are labelled L in code.
