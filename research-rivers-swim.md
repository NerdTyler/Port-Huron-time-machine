# Rivers + swimming (the maintainer 2026-12-25 12:30 EST)

Order, verbatim: "make sure the rivers actually look like rivers with
the player swimming in it"

## What was wrong
Water was a flat Phong sheet + flat surveyed polygons: no flow, no
depth colour, no foam, no waves. The player walked on the water
surface (walkSurface clamps ground at 0), so the river was a floor.

## Water rendering (site/rivers-swim.js)
- One procedural shader replaces the base sheet (now segmented for
  vertex waves) and every surveyed OSM water polygon surface.
  Bank/dock walls from index.html are untouched — shoreline geometry
  remains surveyed, only the surface dressing is new.
- Flow is geographic: St. Clair River streaks/ripples advect south
  (out of Lake Huron), Black River east to its mouth, lake drift
  south-west. Speeds in-shader match the swim current model.
- Depth colour from a 256x256 DEM-derived depth texture over the
  manifest bounds: shallow turquoise at banks/beaches, deep channel
  blue mid-river. Foam gathers where depth shoals (banks, dock
  walls) with animated breakup.
- Fresnel sky reflection + sun glint by time of day; wave crests in
  the vertex shader on the base sheet, fragment ripple everywhere.
- Era clarity (estimated prior, labelled): pre-1880 tannin
  green-brown, 1880-1972 sawmill/industrial murk, modern clear blue.
- Seasons tie: ice fraction from seasons-weather.js freezes floe
  dressing, damps waves/foam/glint; Black River freezes first via
  the existing seasons ice strips.

## Current model (estimated, labelled in HUD)
- St. Clair channel ~1.9 m/s mid-channel, ~0.7 near banks (depth-
  scaled). Real river is famously fast; upstream swimming barely
  gains, downstream you ride it. Numbers are dressing estimates,
  not gauged data.
- Black River ~0.45 m/s eastward, bending south-east at the mouth.
- Lake Huron shore drift ~0.44 m/s southward.

## Swimming
- Enter by walking off bank/dock/beach into >0.55 m depth (bridge
  decks over water never trigger it — feet height gate). Head above
  surface by default (eye +0.58 m over the 0.24 m surface), stroke
  bob/roll, splash rings, visible body/arms/legs looking down.
- WASD / joystick / Deck stick swim (1.35 m/s, Shift sprint 2.1);
  current added in full. Space/touch-up surfaces, C/touch-down
  dives to eye -1.9 m with underwater tint. No death, no cold
  damage, any era; ice slows strokes only.
- Exit: shallow water wades out automatically; near a low bank or
  dock edge a 52 px "Climb out" button appears (tap / gamepad A).
  Shore collision slides along banks/dock walls, never through.
- Boats (traffic.js pool) push the swimmer clear of their path with
  a warning status — never run down.
- Fly/board/enter-interior cleanly leaves the swim state.

## Honest cuts
- Current speeds/directions are estimated dressing, not ADCP data.
- No planar reflections (fresnel sky + glint only, perf).
- Polygon water surfaces are sparsely triangulated, so vertex waves
  show mainly on the base sheet; fragment ripple carries polygons.
- Dock ladders are not individually modelled; climb targets are
  low bank/dock edges sampled from DEM + walk surface.
- Screenshot proof headless-limited; the maintainer QA: swim the Black River
  mouth, ride the St. Clair under the bridge, dive, climb out at a
  dock, January ice.
