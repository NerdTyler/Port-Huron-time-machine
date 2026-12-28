# Animals — research notes (model program 8/10, the maintainer ranked 2026-12-24)

Module: `site/models-animals.js` → `window.PHTMAnimals = {builders, eraPresence(year, habitat), meta, exclusions, animateIdle}`.
Original procedural low-poly geometry, realistic proportions (metres, ground y=0,
facing +Z), flat-shaded. No imagery traced/shipped. CC0/MIT asset intent.

## ABSOLUTE EXCLUSION (the maintainer ruling)
**No golden retriever at 1515 Griswold St** (house/yard only; checkpoint
2026-12-23). Enforced three ways: (1) there is NO golden-retriever builder and
no golden coat in any dog palette; (2) `PHTMAnimals.exclusions` carries the
parcel rule for the integrator; (3) `placementAllowed(address, builderKey)`
returns false for any dog builder at that address, so a generic dog can never
be recolored/placed there by accident.

## Proportions used (adult, shoulder/withers height × body length, m)
Dog medium .55×.75, large .65×.90, small .30×.45, hound .60×.85,
shepherd .62×.90, terrier .32×.45 · cat .25×.45 (+tail) · draft horse
1.65×2.4, riding horse 1.60×2.3 · cow 1.45×2.3 · pig .90×1.5 ·
chicken .40, rooster .50 · white-tailed deer 1.05×1.7 · raccoon .30×.60 ·
squirrel .15×.25 (+.22 tail) · Canada goose head .85, body .80 ·
mallard .55 · herring gull .55 (wingspan ~1.4 in flight pose) ·
great blue heron 1.15 standing · bald eagle .80 standing (span ~2.0) ·
songbird .18–.25 · fish .25–.45 each · beaver .35×.80 (+.30 paddle tail).
These are ordinary field-guide adult sizes, not caricatures; legs reach y=0.

## Era presence — rationale (weights are placement priors 0..1, NOT censuses)
`eraPresence(year, habitat)` = era curve (anchor-interpolated) × habitat
multiplier. Habitats: downtown, street, residential, suburban, park, rural,
farm, woods, field, river, waterfront (+aliases yard/forest/lake/wetland…).

- **Horses** common working animals pre-1920 (street/rural/farm ~1.0 in
  1850–1900), collapsing 1920s–40s with motor transport; modern = rural
  recreation / rare draft demonstration only. Draft harness (collar, hames,
  traces, blinkers) is the pre-1920 default; riding horse gets saddle/bridle.
- **Farm animals** (cow/pig/chicken): town lots kept cows/pigs/chickens in
  1850–1900, so urban weights start moderate and fall to ~0 by 1950;
  rural/farm stays high all eras. Backyard chickens get a small modern
  residential revival weight.
- **White-tailed deer**: present in woods/rural 1850, crash to near-zero
  c.1900 (Michigan herd possibly ~50,000 statewide by 1900 after market
  hunting/logging), recovery through the 1900s, modern suburban/edge
  abundance highest. Hence deer are a *modern suburb* animal in town,
  scarce in 1900 street scenes.
- **Beaver**: strong pre-1850 river presence, fur-trade extirpation
  (Detroit River watershed extirpated 1877; Michigan closed season 1920,
  recovery from the 1930s), modern river/wetland return. Historic-weighted
  with a modern comeback, near-zero c.1900.
- **Bald eagle**: evenly distributed in Michigan early 1900s, 52 breeding
  pairs statewide in 1961 (DDT/PCB + persecution), DDT banned 1972,
  >650 pairs by 2012 and ~900 recently, incl. St. Clair County/Harsens
  Island. Curve: moderate 1850, trough 1950–75, strong modern waterfront.
- **Canada goose**: migratory waterfront bird historically; resident
  park/lawn flocks are a late-20th-century phenomenon → park weight rises
  steeply after 1970. Ducks/gulls/herons: river & lakefront in all eras
  (heron/eagle mid-century contaminant dip for heron is mild).
- **Raccoon/squirrel/songbirds**: all-era; raccoon/squirrel urban weights
  rise in the modern era (bird feeders, trash, mature street trees).
- **Dogs/cats**: all-era residential; free-roaming street dogs weighted
  higher pre-1950, park/residential higher modern.
- **Fish school**: St. Clair River / Black River / lakefront in all eras;
  origin at water surface, bodies below it (placement hint, not ground).

## Idle animation metadata
Every builder names its pivots (`head`, `tail`, `wingL`, `wingR`, `legFL`…)
and sets `group.userData.idle = {type, pivots, suggested:{…Hz, …Rad}}`.
`animateIdle(group, tSeconds, phase)` applies a gentle loop (head bob/turn,
tail wag/sway, wing flap in flight pose, breathing) around stored rest
rotations; integrator may ignore it and drive pivots itself. Birds accept
`opts.pose:'stand'|'fly'|'swim'` (goose/duck/gull), fish tails sway.

## Sources consulted 2026-12-24
- Michigan deer history (c.1900 low, recovery): https://www.thefreelibrary.com/A+comparison+of+presettlement+and+present-day+forests+in+two+northern...-a018365935
- Bald eagle Michigan (52 pairs 1961 → >650 by 2012): https://www.michigan.gov/-/media/Project/Websites/egle/Documents/Programs/WRD/GLWARM/Toxics/eagles-mercury-trend.pdf?rev=9267c15019a24899bb41dc6e541edbd3
- Eagles in St. Clair County today: https://news.jrn.msu.edu/2023/09/eagles-once-rare-now-thriving-across-state/
- Beaver extirpation/return (Detroit R. 1877 → 2008): https://mdpi-res.com/d_attachment/resources/resources-12-00117/article_deploy/resources-12-00117-v2.pdf?version=1697075211
- Beaver Michigan closed season 1920 / 1930s recovery: https://faculty.bemidjistate.edu/ahafs/wp-content/uploads/sites/2/2024/05/2018.-Johnson-Brice-S.M.-K.M.-Renik-S.K.-Windels-and-A.W.-Hafs.-A-review-of-beaver–salmonid-relationships.pdf
- 1515 Griswold ruling: CHECKPOINT-sarnia.md (2026-12-23 hero house entry).

Honesty: era weights are seeded placement priors from the documented
trajectories above, not per-parcel animal records — no such dataset exists.
