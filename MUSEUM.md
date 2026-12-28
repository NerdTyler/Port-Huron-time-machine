# Port Huron Time Machine — museum / kiosk mode

the maintainer order 2026-12-23: "lets make models for the time machine too, make it
look as good as we can, i want people to be able to use it at a museum for
example."

Phase 1 lane A deliverables (this lane does **not** edit `site/index.html`;
the coordinator integrates):

| File | What it is |
|---|---|
| `site/museum.js` | Self-contained museum UX module, no build step, no external requests. Exposes `window.PHTMMuseum.init(api, options)`. |
| `site/data/tours.json` | 2 guided tours: "Port Huron Through Time" (10 stops), "Working River" (6 stops). |
| `site/data/labels.json` | 14 exhibit labels for hero sites. |
| `MUSEUM.md` | This file. |

## Integration (coordinator, in `site/index.html`)

`teleport`, `player`, `eraYear`, `todHour` are module-scoped in index.html,
so the init call must live **inside** the module script. Two edits:

1. Load the module (classic script, anywhere before the module script, e.g.
   right before the importmap):

   ```html
   <script src="museum.js"></script>
   ```

2. Initialise at the end of the module script, after the existing initial
   `setEra(...)` / `setTOD(...)` calls (search for `setEra(parseInt($('era').value))`):

   ```js
   window.PHTMMuseum.init({
     teleportTo: ({x, z, label}) => teleport(x, z, label),
     setYear: y => { $('era').value = y; $('era').dispatchEvent(new Event('input')); },
     setTimeOfDay: h => { $('tod').value = h; $('tod').dispatchEvent(new Event('input')); },
     getState: () => ({x: player.x, z: player.z, year: eraYear, timeOfDay: todHour})
   });
   ```

### Wiring points in index.html (search anchors, line numbers drift)

- `function teleport(x,z,label)` — landmark/search teleport; sets
  `player.x/z/y`, loads chunk textures, writes `#near`. This is
  `teleportTo`. Note it keeps the visitor's current walk/fly mode and
  heading; if museum stops should arrive flying at a viewpoint height, the
  coordinator can set `player.fly`/`player.yaw` inside the `teleportTo`
  wrapper using `dest.stop` (full stop object is passed through).
- Era slider: `<input id="era" min="1850" max="2026">`, listener
  `$('era').addEventListener('input', e => setEra(...))`, state var
  `eraYear`, display `#eraval`. Dispatching `input` after setting `.value`
  (as above) keeps slider, label and scene in sync. All tour/label years
  are within 1850–2026.
- Time slider: `<input id="tod" min="0" max="24" step="0.1">`, listener
  calls `setTOD(...)`, state var `todHour`, display `#todval`. Same
  dispatch pattern. Tour `timeOfDay` values are fractional hours.
- `getState` feeds the labels panel's nearest-first sort; any subset of
  `{x, z, year, timeOfDay}` may be returned.
- Optional `onAttractChange(attracting)` hook: e.g. pause the day cycle or
  thin traffic while attracting. Not required.

`init` returns a controller: `{ready, startAttract, stopAttract,
isAttracting, startTour(idOrIndex), exitTour, openLabels, openCredits,
destroy}`. `ready` resolves once tours/labels JSON has loaded.

Options (second argument, all optional): `toursUrl`, `labelsUrl`
(default `data/tours.json`, `data/labels.json`, same-origin relative),
`tours` / `labels` (inject parsed JSON to skip fetch), `kiosk`, `lock`
(default from URL), `idleMs` (90000), `attractMs` (14000),
`tourAutoMs` (25000), `home` (`{x, z, year, timeOfDay, label}`, default
downtown Huron Ave 2050/2560, 2026, 10:00).

## Kiosk URL parameters

- `?kiosk=1` — attract loop on load (cycles "Port Huron Through Time"
  stops, 14 s each, "Touch to explore" card), any pointer/touch/key input
  exits attract (the exiting gesture is swallowed so it does not also drag
  the camera), 90 s without input resets to home view + attract, and all
  museum buttons grow to touch-first size (64 px targets).
- `?kiosk=1&lock=1` — additionally adds `body.phtm-locked`, whose CSS in
  museum.js hides host dev/HUD extras: `#hud` (search, chips, download),
  `#bar` / `#barshow` (controls + attribution box), `#where` (compass,
  coords, perf), `#sliders` / `#slidertoggle` (era/time sliders). The
  touch joystick (`#touchui`) deliberately stays so visitors can walk/fly.
  Attribution then lives in the museum "About and sources" overlay, which
  carries the data credits — keep it that way if the lock list changes.
- Combine freely with the existing view params (`x`, `z`, `era`, `tod`, …)
  for a non-kiosk deep link; in kiosk mode attract takes over on load.

Non-kiosk visitors still get the launcher (Guided tours / Exhibit labels /
Large text / Reduced motion / About and sources), bottom centre.

## Accessibility behaviour

- Large-text toggle (scales museum UI type ~125%), persisted in
  localStorage where available.
- Reduced-motion toggle, initialised from `prefers-reduced-motion`:
  attract shows one still card with no camera moves and no auto-advance;
  tour auto-play is disabled; pulse/transition animations stop.
- Keyboard: `T` tours, `L` labels, arrow keys prev/next stop, `Escape`
  closes panel or ends tour, Tab is trapped inside an open panel, visible
  focus outlines, narration card is an `aria-live` region, progress is a
  real `progressbar`. Shortcuts ignore typing in inputs and modifier keys.
  Note `T`/`L` are not used by the host controls (WASD, F, H, E, Space, C).
- Confidence badges on every stop and label: documented / bracketed /
  estimated / oral-history, with sources listed. Oral-history items credit
  the maintainer's father-in-law by role, per research-landmark-trees.md and
  research-deep-history-landscape.md.
- Indigenous burial grounds: general acknowledgment in the About overlay
  and in both JSON files only. No pinpoint stop, no coordinates, per the
  sensitivity rule in research-deep-history-landscape.md.

## Offline / museum floor operation

- No external requests from museum.js; the only fetches are the two
  same-origin JSON files. The whole `site/` folder (including `data/`,
  `vendor/`, `museum.js`) is the exhibit. Serve it from a local static
  server on the kiosk PC or the museum LAN — `file://` will not work,
  because the host page already uses ES modules and `fetch` for map data.
  Example: `python3 -m http.server 8000 --directory site`, then point the
  kiosk browser at the local address with `?kiosk=1&lock=1`.
- Run the browser in its kiosk/fullscreen mode with a fresh profile,
  disable sleep/screensaver and OS update prompts during open hours, and
  set the page as the startup page so a power cycle self-recovers into
  attract mode. A nightly reboot is a cheap cure for GPU/driver drift.
- Cache: data files are versioned by the host manifest mechanism;
  tours.json/labels.json are fetched plain, so replacing them on the kiosk
  and reloading is enough to update text. Keep a printed copy of this file
  and the JSON with the exhibit for staff.

## Museum hardware performance tiers (recommendation)

The scene is heavy: 60,330 buildings, 43,655 trees, aerial chunk textures,
animated traffic/boats/draws (counts from `data/manifest.json`). It runs
today on the maintainer's machines and phones, but a museum kiosk runs 8+ hours
unattended, so buy headroom and thermals, not peak specs:

- **Tier 1 (recommended, main gallery):** mini-PC or small desktop with a
  discrete GPU or strong integrated graphics (e.g. AMD Ryzen 7 / Intel
  Core i7 class with current-gen iGPU, or any RTX 4060-class card), 16 GB
  RAM, NVMe SSD, wired ethernet, 1080p–1440p touch display. Expect full
  draw distance and traffic. This is the tier to demo on.
- **Tier 2 (acceptable, secondary station):** recent integrated graphics
  (Ryzen 5 / Core i5 class, 16 GB RAM), 1080p touch display. Coordinator
  should verify frame rate downtown at midday with traffic at 100%; if it
  dips, ship a `?kiosk=1` preset that caps pixel ratio and traffic density
  rather than letting it stutter.
- **Tier 3 (avoid for the 3D exhibit):** fanless sticks, old office PCs,
  Raspberry Pi-class boards, and 4K displays driven by weak iGPUs. Fine
  for a labels-only companion screen, not for the replica.
- Touch: a real capacitive touch overlay rated for public use; the UI is
  touch-first but the 3D view still benefits from drag-look. Keep a
  keyboard/mouse in a locked drawer for staff (arrow keys + Escape drive
  tours without touch).
- Power/heat: the GPU will be busy all day in attract mode. Prefer a
  ventilated enclosure; if the kiosk must be sealed, Tier 1 discrete GPU
  with a capped frame rate beats a throttling iGPU.

Coordinator follow-ups worth doing before a museum install (not in this
lane): frame-rate cap / pixel-ratio cap for kiosk params, a `?perf=`
preset wired to the tiers above, and playtesting attract dwell time with
real visitors.

## Data honesty notes

- Coordinates: copied from `data/index.json` named places/addresses or the
  `LANDMARKS` viewpoint chips in index.html; each stop/label carries a
  `coordNote` saying which. No hand-converted lon/lat. Viewpoints sit off
  the feature so visitors look at it instead of standing in the river.
- Years/times are exhibit choices (e.g. Military Street draw shown in
  1914 on the through-time tour, 2026 on Working River), each inside the
  host era range 1850–2026.
- Bracketed items (Sperry's dates, Carnegie Center dates, courthouse
  present-building dates, 1515 Griswold's 1913 start, Lakeside acquisition)
  say so in their text and name the confirmation still needed. Do not
  promote them to documented without that check.

## Building interiors (2026-12-24)
`site/building-interiors.js`: 19 enterable landmark/archetype interiors,
accurate per year from photo reference (open first, Google gap-fill,
notes only — research-building-interiors.md, reference-index.md).
Walk to a landmark door, press I / tap Enter; era slider rebuilds the
interior in place (Sperry's store→Moviehouse, Federal lobby
present→removed→restored, Birchwood anchors churn, lightship
coal→diesel). Confidence per room in the exhibit label.
