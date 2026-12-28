# Port Huron / Sarnia house archetypes (2026-12-23)

the maintainer: "arent a lot of houses 4 squaure houses" — yes, measurably.

## Data classification (buildings.json, 60,330 buildings)
Residential (house/detached/terrace): 36,727 (13,108 west / 23,619 east).
West year-known 11,998; east year unknown (no Canadian year source) — east archetypes
are shape/height-estimated only, tier-labeled.

American Foursquare signature: built 1895-1935, near-square footprint
(min-area-rect ratio <=1.4), area 60-200 m2, height >=5 m (LiDAR median height;
true 2.5-storey eaves read low in median-height data).
- West: 558 of 5,115 houses built 1895-1935 = 10.9% of era houses,
  4.3% of all west residential. At stricter height >=6 m: 359 (7.0%).
- East: 501 shape-only signature matches (no year), estimated tier.
- 1515 Griswold (1913, 10.0x12.4 m, h=7) is itself a Foursquare-form house.

So Foursquares are a major era archetype but not the majority: the 1900-1935
stock is mostly 1-1.5 storey bungalow/gable forms (median footprint ratio 1.73,
median area 122 m2, median height ~4.9 m).

## Archetype assignment (renderer, confidence tiers)
Derived tier = west year-known; estimated = east/unknown-year shape-only.
- pre-1880: gable-front vernacular (steep gable, narrow)
- 1880-1900: Queen Anne / gable-front (cross-gable, porch)
- 1895-1935 square+2st: American Foursquare (hip roof, dormer, full porch)
- 1905-1935 1st: Craftsman bungalow (low gable, porch, dormer)
- 1900-1935 other 2st: Colonial Revival (side gable, porch)
- 1935-1945: Cape Cod / minimal traditional (steep gable, dormers)
- 1945-1975 low+wide: ranch (low hip/gable); taller: split-level
- 1975+: modern (hip/gable mix)
Sarnia equivalents same forms (Ontario foursquare/bungalow/ranch stock similar);
east assignment estimated from shape/height only.

## Renderer treatment
Roof form replaces flat earclip cap for residential: hip (foursquare/ranch),
gable (gable-front/bungalow/cape/colonial), cross-gable (Queen Anne);
dormers on foursquare/cape; full/half porch slab+roof+columns on street-facing
side (nearest street segment); chimney; siding palette by era (brick share
pre-1940, pastel postwar); window rhythm as dark inset quads on front facade
at LOD range. Geometry merged into existing era/tile buckets — no new draw
calls. Hero houses (1515 Griswold) override their parcel.
