# Downtown facade fidelity — research notes (2026-12-25)

the maintainer, 12:40 EST: "make sure the tdowntown uses streetview or
something to make the buildings look like they do in real life"

## Reference status (honest)

- This generic subagent cannot operate the live browser, so Google
  Street View was **not viewed** in this pass. Open heritage records,
  district descriptions, and public photo descriptions were used as
  look-notes only. No imagery was shipped, traced, or hotlinked.
- A browser-capable lane or the maintainer photos can still refine exact
  per-building awning colours, bay counts, sign lettering, painted
  brick, and mural placement. Current profiles are district/street
  character (bracketed) applied to individual buildings (estimated).

## Port Huron evidence used

- Military Road Historic District: bulk of the central business
  district along Military Street/Huron Avenue, Court to Bard; 74
  contributing buildings; styles include Late Victorian, Late 19th/
  20th Century Revivals, and Art Deco.
- Dowling Block, 106–108 Huron: flatiron form, oldest downtown brick
  structure (just before/1864), altered storefront, intact upper
  levels with equally spaced segmentally arched windows and brick
  hoods.
- Howard Block, 201–205 Huron: three-storey red-brick High Victorian
  Italianate, three Huron storefronts, diagonal corner bay, round-head
  upper windows with sculptural iron caps, wooden bracketed cornice.
- Ladies of the Maccabees, 901 Huron: limestone facade, columns and
  oversized windows are hero/public-building territory, not generic
  storefront stock; used only as evidence that downtown is not one
  uniform brick palette.
- Downtown mural evidence: Alpine Cycles "Postcards from Port Huron"
  on a red-brick facade, described as landmark postcards over water;
  butterfly mural near Huron/Quay. Implemented as abstract colour
  bands only, never copied artwork or lettering.

## Sarnia evidence used

- Christina/Lochiel Thom Block/JNAAG: 1893 Italianate red-brick
  Victorian facade, granite lintels, two street-facing facades,
  later set-back metal-clad upper addition. Downtown once had many
  Victorian brick commercial buildings; the 1953 tornado destroyed or
  irreparably damaged much of that stock, so surviving Victorian and
  plainer post-tornado rebuilding must coexist.
- City heritage inventory: Imperial Theatre/Capitol, 160–168
  Christina North, 1936 Art Deco/Moderne (hero-modeled elsewhere);
  Lawrence House and other Christina heritage properties show buff/
  red brick, stone lintels/sills, towers and bays in the wider
  downtown fabric.
- Public mural descriptions: Cromwell Grill, Port Sarnia harbour,
  Welcome to Downtown Sarnia/Waterfront District, Ups N' Downs, and
  Front/Exmouth RAAW wall. Implemented as abstract modern colour
  bands on a seeded minority, not reproduced art or brand logos.

## Implementation (`site/storefronts.js`)

- Five profiles: `ph-huron-military`, `ph-quay-water`,
  `ph-downtown-mixed`, `sarnia-christina-front`,
  `sarnia-downtown-mixed`.
- Profile controls upper masonry family (red/brown brick, buff
  Wawanosh-style brick, stone/painted minority), pier/frame colour,
  trim, awning colour, modern sign-band colour, arch survival, and
  cornice family.
- Detail-2 downtown geometry adds procedural brick coursing, tint
  patches, string courses, segmental arch heads/keystones where the
  profile supports them, bracketed or stepped cornices, raised centre
  parapets, and abstract mural bands in modern eras.
- Era law preserved: existing storefront life history still decides
  wood/plate/vitrolite/aluminum/mansard/modern; painted brick and
  murals are modern-only; real names remain modern-only plain text;
  past eras keep generic trades and ghost behaviour for unknown-year
  Sarnia buildings.
- Counts are exported in rebuild counts as `downtownRefined`,
  `downtownProfiles`, and `murals`.

## Honest cuts

- Not measured per building. Exact facade colour/bays/awnings/signs
  still need Street View look-notes, open per-building photos, or
  the maintainer's own photos.
- Front facade only; side/rear walls remain generic building colour.
- Mural placement is estimated except named Alpine Cycles anchor;
  artwork is abstract approximation by design.
- Screenshots remain the maintainer QA: Huron Avenue and Christina Street at
  eye level in 1911, 1955, and 2026.

## Sources consulted

- https://en.wikipedia.org/wiki/Military_Road_Historic_District
- https://en.wikipedia.org/wiki/Howard_Block_(Port_Huron,_Michigan)
- https://downtownph.com/postcards-from-port-huron-art-mural/
- https://sustainableheritagecasestudies.ca/2019/12/22/renewing-heritage-for-art/
- https://www.sarnia.ca/doing-business/cultural-heritage/
- https://www.jnaag.ca/news/posts/raaw-project-transforming-kwik-kopy-building-s-wall/
