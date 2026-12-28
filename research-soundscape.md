# Soundscape research — procedural era audio (`site/soundscape.js`)

Status: standalone module, **not integrated** (integrator wires it into
`index.html`). Selftest: `soundscape-selftest.mjs` (node, no browser).

## Licensing / provenance

100% procedural WebAudio synthesis. No samples, no recordings, no
fetches, no third-party audio of any kind. Every voice is built at
runtime from oscillators and one generated noise buffer, so the
soundscape is an original work and is **CC0-equivalent** — it can be
shipped, copied, and reused with no attribution or licence tracking.
Pitches and patterns are generic period synthesis (see below), not
imitations of a specific vessel, bell, or recording, and nothing here
is presented as a recording of actual Port Huron sound.

## Kiosk / autoplay policy (hard rules)

- Loading the script and calling `init()` create **no** `AudioContext`.
- The context is created/resumed only inside the **Enable sound**
  button's click handler (a user gesture). `enable()` exists for an
  integrator's own gesture handler and must never be called on load,
  on a timer, or from attract mode.
- Sound is **off by default on every load** — including kiosk attract
  mode and `prefers-reduced-motion`. Attract loop is silent unless a
  visitor explicitly enabled sound this session.
- Only volume and mute persist (`phtm-soundscape-volume`,
  `phtm-soundscape-muted` in localStorage, guarded for kiosk storage
  that throws). *Enabled* never persists, so a kiosk reboot or a new
  visitor always starts silent.
- UI is injected into `#sliders`: Enable/Disable button, Mute button,
  volume slider — all ≥44px targets, inline SVG icon, no emoji.
- `document.hidden` suspends the context; disabling fades out then
  parks it (kiosk CPU). A `DynamicsCompressor` guards the master bus.

## Era gates (`soundsForEra(year)`, pure function)

Slider range 1850–2026. `level` 0–1 is relative prominence and also
stretches the scheduler interval as a sound fades.

| Sound | Gate | Basis |
|---|---|---|
| Drawbridge bell | all eras | Movable Black River draws throughout; older/lower bell pre-1931 **[E]** timbre |
| Freighter horn | all eras ≥1850 | Steam whistle (octave up) pre-1920 → low two-tone horn **[E]** pitch |
| Streetcar bell+clatter | 1867–1930 | Horse cars 1866/67, electric Oct 1886 (first in Michigan), last city cars 28 Jan 1930, interurban 13 Jan 1930 — `research-historical-sources.md`, `research-street-surfaces.md`, `research-rail.md`. Horsecar level 0.6 (bell + hooves, no motor/clatter) |
| Church bells | all eras, fading after 1960 **[E]** | Hour-ish: tolls on time-of-day hour crossings (capped 6) + slow fallback timer |
| Horse hooves/wagon | dominant ≤1910, gone by 1940 **[E]** | Generic motorisation curve, labelled estimate |
| Auto putter | 1905–1962, peak 1920s **[E]** | Early-auto pass-by; absorbed into traffic hum |
| Traffic hum | ramps 1920→1975 **[E]** | Continuous bed, thins at night |
| Birds / water lap / wind | all eras | Season + time-of-day modulated (below) |
| Factory/industrial | 0.35 in 1850, peak 1900–1975, 0.45 by 2026 **[E]** | Sawmill→industrial→decline curve, estimate |
| Rail distant | from 1859 | First Port Huron railroad 21 Nov 1859 (`research-rail.md`); steam whistle pre-1955, diesel chord after **[E]** |

**[E]** = estimated/generic, not documented for a specific Port Huron
source. The streetcar and rail dates are the documented anchors;
everything else is an honest period curve, consistent with the app's
estimate labelling.

## Synthesis recipes (all original)

- **Bells** (drawbridge, streetcar ding-ding, church, factory clank):
  inharmonic partials 1 / 2.02 / 2.74 / 3.76 / 5.4 with faster decay
  on upper partials — the standard struck-bell recipe.
- **Freighter horn**: low two-tone, fundamental + perfect fifth
  (98 Hz modern, 196 Hz steam era), sawtooth through a 420 Hz lowpass
  plus sine body, slow attack; occasional answering short blast.
  Generic pitch — not a specific ship's horn.
- **Streetcar**: ding-ding bell, band-passed noise rail-joint clatter,
  triangle traction-motor glide. Pre-1886: bell + hooves instead.
- **Horses/wagon**: clip-clop noise pairs, low wagon rumble, quiet
  axle-creak glide.
- **Auto putter**: low sawtooth with 11 Hz amplitude chug, pass-by
  gain envelope and pitch fall.
- **Birds**: sine chirps with upward glide, 2–4 syllables, random pan.
- **Rail**: steam whistle (466+587 Hz + breath noise) or diesel chord
  (277/311/370 Hz), or joint-clatter noise pairs.
- **Factory**: steam hiss (band-pass sweep) or distant metallic clank.
- **Beds** (continuous, crossfaded by era): water lap (low-passed
  noise, slow LFO swell), wind (band-passed noise), traffic hum
  (noise + 55 Hz), factory hum (noise + 50 Hz), putter idle (34 Hz).
  Noise buffer is generated and softened toward pink at enable time.

## Spatial model

Fixed map anchors (metres, 1:1 map). Gain = `ref/(ref+distance)`
(strictly monotonic, 0.5 at `ref`); stereo pan from relative bearing
using the host's forward/right vectors. One-shots below an audibility
floor are skipped to save nodes.

| Source | Anchor | Note |
|---|---|---|
| Military St draw | 2100, 2650 | integrator-supplied |
| Freighter | 2780, 2300 | St. Clair River channel, east **[E]** |
| Streetcar / horses / putter / traffic | ~2020–2050, 2600–2680 | downtown Huron/Military |
| Churches | 1780, 2520 | downtown-west anchor **[E]**, not a surveyed tower |
| Water lap | 2400, 2350 | river shore east of downtown **[E]** |
| Factory | 1400, 3500 | south industrial shore **[E]** |
| Rail | 750, 2950 | rail corridor west **[E]** |
| Birds / wind | — | ambient, non-spatial |

## Season + time of day

- `window.PHTMSeasons` does not exist yet; the module probes it
  tolerantly (`getState()` / `state` / `current` / `getSeason()` /
  `season`, string or `{season}`) and is neutral when absent.
  Winter: wind ×1.5 and brighter, birds ×0.15. Spring: dawn birds up.
  Summer: wind down, water up. Autumn: wind up, birds down.
- Time of day via `getTOD()` (0–24): birds silent at night, dawn
  chorus peak; traffic thins overnight; horn carries slightly more
  at night; church tolls on hour crossings.

## Scheduler

`tick(dt)` (seconds; a huge value is treated as an absolute timestamp
for hosts that tick with sim time). Seeded mulberry32 jitter
(seed `0x5048544d`) so intervals are irregular but reproducible.
Base intervals 11 s (birds) to 180 s (church fallback), stretched as
era level fades. Beds re-evaluate at 4 Hz (era/season/TOD/position
crossfades). No-op while disabled, muted, or tab hidden.

## Integration snippet (for the integrator)

```html
<script src="soundscape.js?v=X"></script>
```
```js
if (window.PHTMSoundscape) PHTMSoundscape.init({
  player: player,                              // live {x, z, yaw}
  getEra: () => eraYear,
  getTOD: () => todHour,                       // 0..24
  COARSE: COARSE,
  els: { sliders: document.getElementById('sliders') } });
// frame loop:
if (window.PHTMSoundscape) PHTMSoundscape.tick(dt);
```

All ctx fields optional; DOM fallbacks (`#sliders`, `#era`, `#tod`)
cover a bare `init()`. API: `init, tick, destroy, enable`
(gesture only), `disable, setVolume, setMuted, getState,
soundsForEra, gainForDistance, clampVolume, panFor, seasonFactors,
todFactors, SOURCES, INTERVALS, version`.

## QA owed / limitations

- **Listen test owed** (the maintainer's ears): levels are conservative guesses;
  horn/bell balance, bed loudness, and mobile speaker audibility are
  unproven until heard on phone + desktop + kiosk speakers.
- Anchors marked **[E]** are plausible map positions, not surveyed
  sound sources; church/factory anchors especially may want moving
  once specific buildings are chosen.
- No drawbridge synchronisation with the actual animated bascule
  openings — the bell runs on its own scheduler. Wiring it to the
  traffic module's draw state would be a follow-up.
- Era curves for horses/putter/hum/factory are generic period
  estimates, not Port Huron traffic counts.
