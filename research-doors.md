# Doors fidelity (the maintainer 2026-12-25 14:26 EST)
"doors clearly outlined based on street data. can you use google streetview for reference"

## Street View answer
Yes as reference under standing law: look, written notes, original
geometry; never bulk scrape, trace, automate extraction, or ship
imagery/textures. This generic lane cannot operate a live browser, so
Street View was NOT viewed in this slice; open data carried it.
Per-building Street View refinement (exact door bay, sidelights,
porch form) remains queued for a browser-capable lane / the maintainer photos.

## What shipped
- frontDir now projects onto street SEGMENTS (was vertices only, which
  skewed fronts diagonal on long blocks): door front derived from
  street data for every archetype house + generic entrance.
- House doors: trim frame outline proud of wall, panel in era door
  colour (recolors with era palette), transom on pre-1940/colonial,
  threshold step, concrete walkway toward the faced street.
  Door offset by archetype (Foursquare/Queen Anne/gable-front offset
  bay; others near-centre seeded) — estimated tier, labelled.
  Interior entry anchor moved to the exact visual door.
- Generic entrances where none existed: civic/school/office/
  apartments/condo/hotel/health/government/leisure/library/college/
  industrial/warehouse/etc on the street-facing footprint edge
  (outward normal vs street direction), double doors for public
  kinds, frame + step + path.
- Commercial entrances remain the storefront system (recessed,
  era life history); churches/schools/public/heroes/bars/hospitals
  bespoke modules already carry their own doors.

## Tiers (doors-audit.py, never blended)
- T1 measured: 18 OSM entrance nodes retained in full fidelity.
- T2 derived: street-segment front / street-facing edge placement.
- T3 estimated: archetype door offset, transom, walkway length.
Counts in audit output; run `python3 doors-audit.py`.
