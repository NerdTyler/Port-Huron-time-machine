# Listing-reference modern homes — aggregate patterns

the maintainer, 2026-12-24 12:13 EST: "Can you use realtor sites and stuff to get
inside pictures and outside pictures for how houses should look today"
+ 12:14 EST: "But we will make the insides look as similar as possible"

## Method and boundaries

- Sampled 2026-12-24: **42 unique public listings** across Port Huron
  and Sarnia (Realtor.com, REALTOR.ca, Zillow, Homes.com, Movoto and
  local brokerages), read as listing descriptions, structured fields
  (style/materials/year) and photo-tour summaries. No bulk scraping,
  no photo downloads, nothing traced or shipped.
- **Aggregate only.** Patterns below are archetype/era distributions.
  No address-level interior or exterior replication of a private home
  enters the public diorama. Hero/public buildings keep their existing
  established treatment.
- **Sale bias, stated plainly:** listed homes skew renovated,
  decluttered, staged and photographed in daylight. "Updated kitchen",
  "finished basement" and fresh paint are over-represented versus the
  whole housing stock. Distributions were therefore damped toward the
  prior era model, never copied at listing frequency. Confidence:
  **estimated** everywhere.

## Exterior patterns observed

- Materials: vinyl siding dominant on frame stock; **brick + vinyl**
  the recurring combination on ranch/bungalow stock both banks
  (brick front/lower, vinyl sides/upper); Sarnia bungalows repeatedly
  "solid brick and vinyl". Asphalt shingle roofs near-universal.
- Colors: white first, then light grey / blue-grey, warm beige/greige,
  sage minority. Saturated colors rare. Trim white; black trim a
  visible renovation minority (white house, black accents).
- Doors/windows: vinyl replacement windows standard in descriptions;
  covered porches retained on bungalows/Foursquares; fenced yards,
  detached garages on older lots, attached on postwar.
- Landscaping: mowed lawn, trimmed foundation shrubs, mature street
  trees; decks/patios and above-ground pools in rear yards (pools are
  separately evidence-gated — no pool is seeded from listings).

## Interior patterns observed

- Floors: hardwood (original, often refinished) or wood-look laminate/
  vinyl plank main floors lead; carpet survives in bedrooms and
  finished basements; tile/vinyl in baths and kitchens.
- Kitchens: white cabinets most common in renovated stock, dark wood
  second, grey emerging; light stone-look counters; stainless
  appliances; islands only in larger/open plans. Original oak
  woodwork/cabinets retained in a real minority of older homes.
- Living rooms: grey sectional sofa is the staging default; fireplace
  (brick/gas) common in ranch/bungalow; flat-screen focal point;
  light grey / warm white / blue-grey walls.
- Basements: finished rec room + second bath + laundry is the modal
  modern listing state; unfinished utility basements persist in older/
  cheaper stock. Wet bars and pool tables appear as rec-room dressing.
- Remodel states coexist on one street: full gut renovation, kitchen/
  bath-only update, original-condition keeper, and vacant/fixer-upper
  are all present in the sample. Style persistence stays.

## What changed in code

- `site/homes-era.js`: modern palette re-weighted white/grey/blue-grey
  first; vinyl factory colors likewise; black trim 18% on 2015+
  factory-siding homes and 16% on brick; charcoal roof weight up.
  `LISTING_REFERENCE` metadata exported (sample, scope, confidence).
- `site/interiors.js`: four modern decor palettes (grey/white, warm
  white/wood, blue-grey, sage); grey sectional label; modern kitchen
  cabinets white/dark-wood/grey with light counters; wood-look vs tile
  kitchen floors; bedroom carpet minority; finished-basement (rec
  room) probability 0.55 → 0.64 (1990+) → 0.68 (2020+), damped for
  sale bias. Basis label for era ≥2000 cites the aggregate listing
  sample and the no-address-replication boundary.
- Archetype plans unchanged: listing floor plans are address-level
  private data; similarity is pursued through finishes, furniture,
  remodel state and room dressing, not copied layouts.

## Honest limits

- 42 listings is a pattern sample, not a survey; percentages in code
  are judgment-weighted, not fitted frequencies.
- Photo interiors show staged/empty rooms; lived-in clutter, religious/
  personal decor and household-specific taste are not modeled.
- Sarnia sample skews north-end bungalow/ranch; Port Huron sample skews
  affordable older stock. District-level fitting needs a larger,
  stratified sample or the maintainer photo drive.
