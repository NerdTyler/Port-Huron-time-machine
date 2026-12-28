# Then-and-now photo spots — research (2026-12-24)

Module: `site/photo-spots.js` (`window.PHTMPhotoSpots`), images in
`site/data/photos/`, selftest `photo-spots-selftest.mjs`.
**Not wired into `site/index.html` and not deployed** — integration snippet
at the bottom for the coordinator.

## Photographs and rights

All eight are Detroit Publishing Co. glass negatives, Library of Congress
Prints & Photographs Division, catalogued c.1900–1907, staged in
`historical/loc-photos/` (see its `NOTES.md`). Rights basis for shipping:

- The one item JSON downloaded locally, 2016815112 (Huron St. and ferry
  landing), states verbatim: *"No known restrictions on publication."*
  (`access_restricted: false`).
- The other seven are the same Detroit Publishing Co. collection and era
  (US-published >95 years ago = public domain; LOC states many items in
  this collection are public domain / no known restrictions, per
  `historical/loc-photos/NOTES.md`). Their per-item JSON was **not**
  downloaded, so per-item rights wording is inferred from collection +
  date, not individually verified. Coordinator: a one-pass LOC item-page
  check of the seven IDs before public deploy would close that gap; the
  module already credits "Detroit Publishing Co., Library of Congress
  Prints & Photographs Division", states "Public domain / no known
  restrictions on publication", and links each item page per spot.
- Deliberately **not** shipped: the staged JSON-only items with unclear
  or different rights (2005679667 Imperial Oil 1945 — rights not
  evaluated; Carol Highsmith 2019 items noted in NOTES.md).

Shipped copies are byte-identical to the staged downloads (sha256 checked
in the selftest), 1024px JPEGs, ~1.6 MB total for eight.

## Spots and coordinate grounding

Map metres, x east / z south. Host yaw convention: `camera.rotation.y`,
0 = north (−z), π = south, −π/2 = east. Subject coordinates are grounded
in existing data; **viewpoints are estimated** from each photograph's
content (direction, corner vs front elevation, elevation) offset from the
subject, and labelled with a confidence in the module. I read all eight
photographs (contact sheet) to set direction — e.g. the ferry-landing
shot is elevated just south of the Black River draw looking north up
Huron Avenue, steamer and drawbridge in the foreground, City Hall tower
in the distance; the Black River shot looks east downriver past a
steamer; the panorama is an elevated rooftop view with the river on the
horizon.

| id | Photo (LOC item) | Year label / era set | Stand here (x, z) | Yaw | Subject grounding | Confidence |
|---|---|---|---|---|---|---|
| huron-ferry-landing | Huron St. and ferry landing (2016815112) | c.1900 / 1900 | 2120, 2760 | 0.11 (N) | Military Street Bridge [2092,2708] (index.json named; tours.json); Huron/Military intersection [2099,2687] | bracketed |
| military-street | Military Street (2016815113) | c.1900 / 1900 | 2080, 2980 | −0.04 (N) | Military St line x≈2075–2099 (intersections in index.json); looking north to the draw | estimated |
| harrington-hotel | Harrington Hotel (2016800244) | c.1901 / 1901 | 2035, 3085 | −0.90 (NE) | Front centre [2127,3019] heroes-placement.json; 1026 Military St [2090,3032] index.json | bracketed |
| post-office | Post Office (2016805315) | c.1905 / 1905 | 2045, 2845 | 0.75 (NW) | 526 Water St [1970,2764] index.json; labels.json federal-building | bracketed |
| black-river | Black River (2016805318) | c.1905 / 1905 | 2060, 2725 | −1.25 (E) | Military Street draw [2092,2708]; downriver toward the mouth | estimated |
| city-hall | City Hall (2016800151) | c.1907 / 1907 | 2130, 2430 | 0.00 (N) | demolished.js ph-city-hall-courthouse [2130,2355], burned 12 Feb 1949, McMorran successor | bracketed |
| high-school | High School (2016815111) | c.1908–1910 / 1910 | 1830, 2430 | 0.79 (NW) | Erie St school ground [1760,2360] demolished.js ph-high-school-1874 | estimated |
| panorama | [Panorama, Port Huron] (2016810632) | c.1900 / 1900 | 2050, 2560 | −1.00 (NE) | Downtown Huron Ave landmark chip [2050,2560] index.html | estimated |

Reference points given in the brief and cross-checked, not used as spots:
player start [2050,2680], Pine Grove Park oak [1862,1148], Court St oak
[1872,3126], 1515 Griswold [695,3678] — no staged photograph matches
those subjects, so no spot was invented for them.

### Date discrepancy worth knowing: High School

LOC catalogues 2016815111 as c.1900, but the building in the photograph
(brick, columned centre bay) matches the **1908 successor** on the Erie
Street ground — the 1874 Port Huron High School burned in 1906
(`research-demolished.md`, `site/demolished.js`). Setting the era to 1900
would show the wrong (1874) building against the photo, so the spot is
labelled c.1908–1910 and sets era 1910, with the discrepancy stated in
its note. If a firmer photo date surfaces, adjust `yearLabel`/`eraYear`
only.

### Honest limits

- No viewpoint is surveyed; all are estimated offsets. the maintainer stand-here
  QA (does the fade line up?) is the real test, especially panorama
  (unknown original vantage, elevated) and military-street (exact block
  unknown). Ground-level teleport approximates the elevated ferry and
  panorama shots; the panorama note tells the visitor to fly up (F).
- Era years are the LOC catalogue years (c.1900 etc. from
  `loc-photos-port-huron-search.json`), not exact exposure dates.

## UI behaviour (module)

- `init(ctx)` injects a "Then-and-now photo spots" list into `#sliders`
  (fallback: `ctx.els.sliders`, else body). Each entry is a ≥44px button,
  keyboard/Deck focusable with a visible focus ring.
- Click: `setYear(eraYear)`, `teleport(x, z, label)`, then applies
  `player.yaw/pitch`; opens a bottom-sheet panel (max-height 62vh on
  mobile, docked right on ≥900px) so the scene stays visible above it.
- Panel: photo, Then↔Now opacity slider (44px), Then-year / Now-2026 era
  buttons, viewpoint note + confidence, credit + rights + LOC item link,
  44px close button, Esc closes and returns focus.
- Optional stand-here markers: if `ctx.THREE` and `ctx.scene` are passed,
  a gold ring + blue pin per spot (height via optional `ctx.groundY`).
- No emojis (inline SVG camera icon), no external requests beyond the
  same-origin `data/photos/*.jpg`.

## Integration snippet (coordinator; index.html untouched by this lane)

```html
<script src="photo-spots.js?v=1.0.31"></script>
```
```js
// alongside the PHTMMuseum.init(...) call, after teleport/player exist:
if (window.PHTMPhotoSpots) PHTMPhotoSpots.init({
  teleport: (x, z, label) => teleport(x, z, label),
  setYear: y => { const el = $('era'); el.value = y; el.dispatchEvent(new Event('input')); },
  player,
  els: { sliders: $('sliders') },
  THREE: window.THREE, scene, groundY
});
```

Note: plain `teleport(x,z,label)` (no `arrival` opt) does not reset yaw,
so the module's yaw/pitch application after teleport holds. The download
package manifest will need `photo-spots.js` + `data/photos/` added by
whoever packages the next release.

## Verification

`node photo-spots-selftest.mjs` — spots ≥ 6 (8), unique ids, finite
coords/yaw/pitch in host range, era years in slider range, PD rights +
credit + LOC URL per spot, shipped images exist (>10 KB) and are
sha256-identical to the staged LOC files, UI invariants (bottom sheet,
Esc, 44px, focus-visible, fade slider, markers, safe-area). Result in
the lane report.
