# Street View surroundings + interiors pass (2026-12-26)

Browser lane, look-notes only: Google Street View and review photos
viewed, written notes taken; no imagery scraped, traced, downloaded,
or shipped. Original geometry/textures recreated from notes; business
names plain text, no logos/trade dress copied, murals by color only.
the maintainer's orders (2026-12-26): famous/popular buildings first, the
surrounding stuff around them, insides and outsides like the pictures,
every visible building like Street View where possible, spreading
outward from the famous buildings. Method in replica-maps skill.
First pass notes: research-streetview-reference.md (v1.0.56).

## Priority places — surroundings + interiors

### Raven Cafe, 932 Military St (3,514 reviews)
- Context is industrial/warehouse, not a pretty cafe row: gravel lot,
  boat storage yard and fire-escape rear on 4th St, tan garage with
  green doors, warehouse masses nearby.
- Neighbor mural color bands teal/orange/blue (artwork not copied).
- Interior: exposed brick, Edison bulbs, bookshelves/book walls,
  dark wood, mezzanine (v1.0.56) — brick + bulbs added this pass.

### Cheap Charlie's, 4495 24th Ave (2,784 reviews)
- Suburban M-25 highway-strip setback: huge front parking lot, green
  pole sign, Birchwood Mall / big-box retail across 24th Ave,
  Chase bank and Moran auto nearby. No streetwall.
- Interior: wood and stone booths, stone fireplace, exposed beams,
  log/rock continuity inside-out.

### Lakeside Park / Beach (2,516 reviews)
- Thin parking strip between Gratiot Ave and the park; Lakeside
  Cemetery directly opposite; houses to the south.
- Splash pad with shade sails on blue poles.

### Casey's, 628 Huron Ave (2,247 reviews)
- Interior: blue walls, reclaimed-wood bar, pipe footrail,
  chalkboard menu, pendant lights.
- River behind the building; condos to the northeast; parking-front
  suburban form (v1.0.56).

### Fort Gratiot Lighthouse Park (2,196 reviews)
- Open lawn and beach around the tower; red-roof keeper buildings;
  residential Garfield St approach; Coast Guard station to the south.

### Ted's Coney Island, 618 24th St (2,057 reviews)
- Strip-commercial context: KFC, Dollar Tree, Taco Bell, Tim
  Hortons neighbors (plain-text signs only); houses to the east.
- Interior: lunch counter, red stools, tan booths — MEDIUM
  confidence, colors to verify.

### Vintage Tavern, 103 Michigan St (1,547 reviews)
- Fronts Michigan St and the river, NOT Huron Ave.
- Interior: long dark bar, brick, wine-bar character, rooftop
  terrace (v1.0.56).

### Lynch's Irish Tavern, 210 Huron Ave (1,477 reviews)
- Continuous Huron Ave streetwall row (no parking gap).
- Interior: wood pillars, booths, brick.

### Great Lakes Maritime Center, Vantage Point (1,326 reviews)
- Listing shows permanently closed. Verified dates (web check
  2026-12-26): opened 2006 at Vantage Point, closed 2023,
  demolished February 2025 (Boatnerd/WGRT/Times Herald reporting;
  also research-parks-history.md). Era decision implemented:
  building stands open 2006-2022, closed 2023-2024, vacant lot +
  Desmond Landing arch from 2025. Not guessed.
- Surroundings: vacant lot, Desmond Landing arch, River Walk.

### Mama Vicki's Coney Island, 408 Huron Ave (646 reviews)
- Facade gap filled: light-colored storefront, projecting sign.
- Interior still a gap (long counter/red booths from earlier
  research, not photo-verified this pass).

### Sperry's, 301 Huron Ave
- Address is 301 Huron Ave; the Maps pin that reads Holland is the
  sister location, wrong for Port Huron.
- Bella Bolla (309 Huron) sits inside the Sperry's building complex.
- "Permanently closed" listing resolved by web check 2026-12-26:
  Sperry's Moviehouse closed Nov 2025 and reopened Nov 2025 as
  SC4 Cinema at Sperry's (BigScreen/Cinema Treasures/Times Herald).
  Era labels updated: Moviehouse 2016-2025, SC4 Cinema at Sperry's
  2025+. Building never vacant in this transition.

### McMorran Place
- Civic campus: lawns and surface lots around arena/auditorium,
  discontinuous downtown fabric.
- Interior: arena bowl and theatre (existing builders).

### Sarnia
- Canatara Park (3,325): large wooded park, inland lake (Lake
  Chipican), animal farm, beach.
- Centennial Park (2,015): riverwalk frontage; Maxwell St utility /
  rail approach behind.
- Germain Park (754): fenced sports fields, tall light poles.
- Stones 'N Bones (586): hidden behind the Christina St row;
  pub neighbor, mural color bands pink/teal/yellow, alley access.
  Interior: taxidermy, display cases, black railings.
- Imperial Theatre: continuous Christina St row; auditorium with
  balcony (colors MEDIUM confidence).

### Gaps filled / street frontages
- Water St, Port Huron: civic buildings and lots, not a retail row.
- Kate's Downtown, 231 Huron: Art Deco limestone, red door,
  pocket park beside.
- Port Huron High School: tan/red brick, front lawn, bus loop,
  houses around.
- Sarnia Elm school frontage: tan brick, ribbon windows, Germain
  Park behind.

## Street character, spreading outward from famous buildings

- Huron Ave: continuous brick/limestone streetwall, awnings, blade
  signs, street trees, banner lamps.
- Michigan St: open river side, tavern/riverfront, no streetwall.
- Military St / 4th St / Pine Grove: warehouse, gravel lots, boat
  storage, industrial edges.
- Wall St / Court St: low offices, surface lots.
- 24th Ave: highway strip, pole signs, deep setbacks, no streetwall.
- Gratiot Ave: houses, cemetery, park frontage.
- Christina St / Lochiel St, Sarnia: painted brick row, mature
  trees, yellow signal heads, string lights.
- Front St, Sarnia: park and apartment towers, river vista
  (2020 imagery outdated — caution).
- Residential streets: houses with porches, garages, utility poles.

## Implemented this pass (v1.0.57)

- site/streetview-surroundings.js: 21 priority-place context sets
  (surroundings props: lots, yards, fences, sails, arches, signs,
  neighbor masses) + 14 street-character segments (lamps, trees,
  banners, blade/pole signs, string lights) era-gated.
- Interiors: Raven brick/Edison bulbs, Cheap Charlie's fireplace/
  beams/booths, Casey's blue/reclaimed/pipe/chalkboard/pendants,
  Ted's counter/red stools/tan booths (medium), Vintage long bar,
  Lynch's pillars/booths/brick, Stones 'N Bones cases/railings,
  Imperial balcony note.
- Mama Vicki's light storefront + projecting sign; Kate's Art Deco
  limestone/red door/pocket park; Maritime Center era states
  2006-2022 open / 2023-24 closed / 2025+ vacant + arch; Sperry's
  SC4 Cinema era label 2025+.
- Wiring fix found this pass: landmarks.js and restaurants.js were
  not loaded by index.html at all (module files served but never
  executed) — script tags added, so the 60 landmark placements and
  34 bespoke restaurants actually render now.

## Honest gaps

- Interiors unverified/photo-thin: Mama Vicki's, Bella Bolla,
  Lakeside bathhouse, Fort Gratiot keeper house, Canatara animal
  farm barns, Germain arena (closed 2015), Imperial auditorium
  colors (medium), Ted's booth colors (medium).
- Surroundings props are context masses at estimated offsets, not
  surveyed per-parcel; neighbor businesses plain-text signs only.
- Every-visible-building Street View matching is a spreading
  program, not complete: famous first, then street character,
  then block-by-block. 88k buildings cannot all be photo-matched
  in one pass; tiers stay labeled.
- Front St Sarnia imagery 2020 outdated; PH water tower lettering
  still unverified (blank retained).
