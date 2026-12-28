# Church reference pass (2026-12-26)

the maintainer orders: churches have interiors if possible close to real life;
exteriors modelled from Street View or other photographs; tree
positions from pictures reflected on the map; canopy percentage
where no pictures exist; main traffic streets first, then spread.

Method honesty: browser look-notes from PHOTOS (Maps/review/church
photos) — mobile view would not open Street View pano, so Tier 1
(main-street) facades still need pano verification later. No imagery
scraped/traced/shipped; original geometry; plain-text names.
Interior GAP = no public interior photo found; interior rendered as
denomination archetype and labelled estimated, never claimed theirs.
Trees: picture positions placed exactly as noted (side/belt/gap);
where no picture, existing aerial canopy-% system stands, estimated.

## Identity corrections
- Holy Trinity Parish, Port Huron = St Mary + St Joseph + St Stephen
  parish; NO separate Holy Trinity building in PH.
- Holy Trinity Ukrainian Orthodox, Sarnia (Exmouth) is separate and
  permanently closed — era state: stands, closed signage modern.
- No St John the Evangelist in Port Huron proper: Allenton (ring)
  has one; Pine St church is St John's UCC.
- Dunlop Central United, 757 Rosedale, Sarnia. Central United
  (George/Brock) no photos this pass; amalgamation with Dunlop to
  verify — both kept, Central United exterior GAP/canopy estimated.

## Tier 1 — main traffic streets first
- Colonial Woods Missionary (Pine Grove): red brick, white cupola;
  tree belt west + north. Interior: stone chancel wall, wood cross,
  vaulted ceiling.
- St John's UCC (Pine): red brick, white tower, green spire; trees
  both sides, centre clear. Interior GAP.
- Our Lady of Mercy (Christina): buff stone, green copper spire;
  small evergreen + red maple. Interior: star vault, dark pews.
- St Andrew's Presbyterian (Christina): buff Gothic, clock tower,
  red doors, blue/red/gold glass; oak tree left only. Interior nave
  GAP.
- Holy Trinity Ukrainian (Exmouth): cream, 3 copper onion domes,
  permanently closed. Interior: pale-green dome, iconostasis.
- St Demetrios Greek Orthodox (Murphy): low brick, NO dome (do not
  add one); blue spruce centre front. Interior: iconostasis, red
  aisle.
- LDS meetinghouse (Murphy): tan, low; oak left. Interior GAP; spire
  carries no cross.
- Dunlop Central United (Rosedale): exterior GAP (canopy estimated);
  interior A-frame, brick chancel, red platform.
- St George Ukrainian Catholic (Rosedale): yellow brick, teal round
  glass, red doors. Interior: iconostasis.

## Tier 2 — spreading out
- First Presbyterian (Wall): red Gothic, dark spire, pale tracery;
  tree front-right. Interior: blue carpet, oak pews.
- Grace Episcopal: stone, crenellated tower, red awning; maple at
  entry. Interior: hammerbeam ceiling, red aisle, organ.
- St Joseph PH: twin octagonal towers, red caps, rose window.
  Interior: coffered barrel vault, apse.
- Trinity Lutheran: red brick, parapet tower; evergreen left.
  Interior: blue triple lancet, white altar.
- Central United Sarnia: GAP (see identity note).
- River City Vineyard: charcoal warehouse form. Interior: stage +
  chairs (auditorium, not pews).

## Tier 3 — ring
- St Mary PH (Ballentine): low tan, NO spire, window-slot grid,
  statue garden; spruce left. Interior GAP.
- St Stephen PH: slender spire, A-frame. Interior: stone sanctuary.
  Position estimated (325 32nd St; not in address index this pass).
- St John the Evangelist, Allenton: white stucco. Interior GAP.
  Position estimated (ring town, west).

## Implementation (v1.0.58)
site/churches-reference.js: bespoke exterior/accent + picture tree
placement per church above, era/closed states; generic seeded church
suppressed where full bespoke replaces it; hero churches (Grace,
St Joseph, Our Lady, St Andrew's, Central United) get accent+trees
over existing hero/public models, no duplicate nave.
Interiors enterable via building-interiors church variants with
per-church label + confidence (photo-noted vs GAP archetype).
