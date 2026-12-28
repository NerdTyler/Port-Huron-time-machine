/* Port Huron Time Machine — era soundscape, 100% procedural WebAudio.
 * No samples, no fetches, no recordings: every sound is synthesised
 * from oscillators + a generated noise buffer, so the result is an
 * original work (CC0-equivalent; see ../research-soundscape.md).
 *
 * Kiosk-safe / no autoplay: loading this file and calling init()
 * create NO AudioContext. The context is created/resumed only inside
 * the Enable-sound button's click handler (a user gesture). Sound is
 * OFF by default on every load, including kiosk attract mode and
 * prefers-reduced-motion; only volume + mute persist.
 *
 * Integration (classic script, like the other PHTM modules):
 *   <script src="soundscape.js?v=X"></script>
 *   if (window.PHTMSoundscape) PHTMSoundscape.init({
 *     player: player,                 // {x, z, yaw} live object
 *     getEra: function(){ return eraYear; },
 *     getTOD: function(){ return todHour; },   // 0..24
 *     COARSE: COARSE,
 *     els: { sliders: document.getElementById('sliders') } });
 *   // in the frame loop:
 *   if (window.PHTMSoundscape) PHTMSoundscape.tick(dt);
 * Every ctx field is optional; missing pieces fall back to DOM
 * (#sliders, #era, #tod) or neutral defaults. init() is idempotent.
 */
(function (global) {
'use strict';

/* ---------------- pure helpers (selftested in node) ---------------- */

function clamp01(v) {
  v = Number(v);
  if (!isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
/* Volume is always 0..1; non-finite input is silence, never NaN gain. */
function clampVolume(v) { return clamp01(v); }

function ramp(year, from, to) { /* 0 at `from`, 1 at `to`, linear between */
  if (to === from) return year >= to ? 1 : 0;
  return clamp01((year - from) / (to - from));
}
function fade(year, from, to) { return 1 - ramp(year, from, to); }

/* Era gating table. Pure: same year in, same table out, no state.
 * level 0..1 is relative prominence; present = level > 0.
 * Gates (see research-soundscape.md for sources / estimate labels):
 *  streetcar  horse cars 1867, electric Oct 1886, last cars Jan 1930
 *  rail       first Port Huron railroad 21 Nov 1859
 *  horses     dominant before c.1910, fading to gone by c.1940 [E]
 *  putter     early autos c.1905+, peak 1920s, absorbed into hum [E]
 *  trafficHum motor traffic bed ramping from c.1930 [E]
 *  factory    sawmill/industrial hum, peak late-1800s..1970s [E]
 *  freighter / drawbridge / church / birds / water / wind: all eras
 *  in the 1850..2026 slider range (timbre/level vary, presence does not).
 */
function soundsForEra(year) {
  var y = Number(year);
  if (!isFinite(y)) y = 2026;
  y = Math.max(1850, Math.min(2026, y));
  var t = {};
  function put(id, level) {
    level = clamp01(level);
    t[id] = { present: level > 0, level: level };
  }
  put('drawbridgeBell', 1);
  put('freighterHorn', y < 1900 ? 0.75 : 1); /* steam whistle -> horn */
  put('streetcar', y < 1867 || y > 1930 ? 0 : (y < 1886 ? 0.6 : 1));
  put('churchBells', y < 1960 ? 1 : 0.55 + 0.45 * fade(y, 1960, 2026));
  put('horseTraffic', y <= 1910 ? 1 : fade(y, 1910, 1940));
  put('autoPutter', ramp(y, 1905, 1922) * fade(y, 1938, 1962));
  put('trafficHum', 0.15 * ramp(y, 1920, 1945) + 0.85 * ramp(y, 1945, 1975));
  put('birds', 1 - 0.2 * ramp(y, 1950, 2026));
  put('waterLap', 1);
  put('factory', 0.35 + 0.65 * ramp(y, 1860, 1900) - 0.55 * ramp(y, 1975, 2010));
  put('rail', y < 1859 ? 0 : 0.55 + 0.45 * ramp(y, 1859, 1900) -
      0.4 * ramp(y, 1955, 2000));
  put('wind', 1);
  return t;
}

/* Spatial falloff: 1 at the source, 0.5 at refDist, strictly
 * decreasing with distance (map units are metres, 1:1). */
function gainForDistance(dist, refDist) {
  var d = Math.max(0, Number(dist) || 0);
  var r = Number(refDist) > 0 ? Number(refDist) : 300;
  return r / (r + d);
}

/* Stereo pan -1..1 from relative bearing. Forward/right follow the
 * host's movement maths: forward = (-sin yaw, -cos yaw),
 * right = (cos yaw, -sin yaw). Accepts panFor(player, source) with
 * {x,z,yaw}/{x,z} objects, or panFor(px, pz, yaw, sx, sz). */
function panFor(a, b, yaw, sx, sz) {
  var px, pz, tx, tz, yw;
  if (a && typeof a === 'object') {
    px = a.x || 0; pz = a.z || 0; yw = a.yaw || 0;
    tx = (b && b.x) || 0; tz = (b && b.z) || 0;
  } else {
    px = Number(a) || 0; pz = Number(b) || 0; yw = Number(yaw) || 0;
    tx = Number(sx) || 0; tz = Number(sz) || 0;
  }
  var dx = tx - px, dz = tz - pz;
  var len = Math.hypot(dx, dz);
  if (!len) return 0;
  var right = Math.cos(yw), rightZ = -Math.sin(yw);
  var pan = (dx / len) * right + (dz / len) * rightZ;
  return Math.max(-1, Math.min(1, pan)) * 0.85;
}

/* Season modifiers. Neutral when no seasons module is present. */
function seasonFactors(season) {
  var s = String(season || '').toLowerCase();
  if (s === 'winter') return { wind: 1.5, birds: 0.15, water: 0.7, windHz: 650 };
  if (s === 'spring') return { wind: 0.9, birds: 1.25, water: 1.1, windHz: 420 };
  if (s === 'summer') return { wind: 0.55, birds: 1.1, water: 1.15, windHz: 340 };
  if (s === 'autumn' || s === 'fall') return { wind: 1.15, birds: 0.6, water: 1, windHz: 520 };
  return { wind: 0.85, birds: 0.9, water: 1, windHz: 450 };
}

/* Time-of-day factors (hour 0..24). Birds are a dawn/day sound;
 * traffic thins at night; the horn carries a little more at night. */
function todFactors(hour) {
  var h = Number(hour);
  if (!isFinite(h)) h = 10;
  h = ((h % 24) + 24) % 24;
  var birds = h < 4.5 || h > 20.5 ? 0
    : h < 8 ? ramp(h, 4.5, 6.5) * 1.3          /* dawn chorus */
    : h < 17 ? 0.75
    : h < 19.5 ? 0.9 : fade(h, 19.5, 20.5) * 0.5;
  var traffic = h < 5 ? 0.25 : h < 7 ? 0.6 : h < 19 ? 1 : h < 22 ? 0.6 : 0.35;
  var horn = h < 6 || h > 21 ? 1.2 : 1;
  return { birds: birds, traffic: traffic, horn: horn, night: h < 5.5 || h > 21 };
}

/* Fixed map anchors (metres). Military draw + downtown are the
 * integrator-supplied / host landmark coords; the rest are labelled
 * estimates in the research note, not surveyed building positions. */
var SOURCES = {
  drawbridgeBell: { x: 2100, z: 2650, ref: 350, gain: 0.5, label: 'Military St draw' },
  freighterHorn:  { x: 2780, z: 2300, ref: 1600, gain: 0.65, label: 'St. Clair River channel (east)' },
  streetcar:      { x: 2020, z: 2600, ref: 300, gain: 0.45, label: 'Huron/Military downtown' },
  churchBells:    { x: 1780, z: 2520, ref: 700, gain: 0.5, label: 'downtown churches (anchor est.)' },
  horseTraffic:   { x: 2050, z: 2680, ref: 260, gain: 0.5, label: 'downtown Huron Ave' },
  autoPutter:     { x: 2050, z: 2680, ref: 300, gain: 0.45, label: 'downtown Huron Ave' },
  trafficHum:     { x: 2050, z: 2680, ref: 450, gain: 0.32, label: 'downtown Huron Ave' },
  birds:          { x: 0, z: 0, ref: 1, gain: 0.32, label: 'ambient (non-spatial)' },
  waterLap:       { x: 2400, z: 2350, ref: 500, gain: 0.5, label: 'river shore east of downtown' },
  factory:        { x: 1400, z: 3500, ref: 1200, gain: 0.4, label: 'south industrial shore (anchor est.)' },
  rail:           { x: 750, z: 2950, ref: 1400, gain: 0.55, label: 'rail corridor west' },
  wind:           { x: 0, z: 0, ref: 1, gain: 0.3, label: 'ambient (non-spatial)' }
};
var AMBIENT = { birds: true, wind: true };

/* ---------------- state ---------------- */

var LS_VOL = 'phtm-soundscape-volume';
var LS_MUTE = 'phtm-soundscape-muted';

var ctx = {};            /* integrator context, all fields optional */
var ac = null;           /* AudioContext, created ONLY on gesture */
var master = null, noiseBuf = null, beds = null;
var enabled = false;     /* this session only; never persisted */
var muted = false;
var volume = 0.7;
var ui = null;           /* injected DOM refs */
var elapsed = 0, bedTimer = 0, lastStamp = null, lastHour = null;
var seed = 0x5048544d;   /* 'PHTM' — seeded-ish scheduler jitter */
function rand() {        /* mulberry32 */
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function jitter(base) { return base * (0.6 + 0.8 * rand()); }

/* One-shot schedule: seconds between events at level 1. */
var INTERVALS = {
  drawbridgeBell: 110, freighterHorn: 145, streetcar: 55,
  churchBells: 180, horseTraffic: 40, autoPutter: 48,
  birds: 11, factory: 70, rail: 130
};
var timers = {};
Object.keys(INTERVALS).forEach(function (id) {
  timers[id] = 4 + rand() * INTERVALS[id] * 0.5; /* first sounds soon */
});

function store(key, val) {
  try { global.localStorage.setItem(key, val); } catch (e) { /* kiosk */ }
}
function readPrefs() {
  try {
    var v = parseFloat(global.localStorage.getItem(LS_VOL));
    if (isFinite(v)) volume = clampVolume(v);
    muted = global.localStorage.getItem(LS_MUTE) === '1';
  } catch (e) { /* storage unavailable: defaults, in-memory only */ }
}

/* ---- tolerant host probes ---- */
function eraYear() {
  try {
    if (typeof ctx.getEra === 'function') {
      var v = ctx.getEra();
      if (v && typeof v === 'object') v = v.year != null ? v.year : v.era;
      if (isFinite(Number(v))) return Number(v);
    }
    if (isFinite(Number(ctx.era))) return Number(ctx.era);
    if (typeof document !== 'undefined') {
      var el = document.getElementById('era');
      if (el && isFinite(Number(el.value))) return Number(el.value);
    }
  } catch (e) { /* fall through */ }
  return 2026;
}
function todHour() {
  try {
    if (typeof ctx.getTOD === 'function') {
      var v = ctx.getTOD();
      if (v && typeof v === 'object') v = v.hour != null ? v.hour : v.tod;
      if (isFinite(Number(v))) return Number(v);
    }
    if (isFinite(Number(ctx.tod))) return Number(ctx.tod);
    if (typeof document !== 'undefined') {
      var el = document.getElementById('tod');
      if (el && isFinite(Number(el.value))) return Number(el.value);
    }
  } catch (e) { /* fall through */ }
  return 10;
}
function seasonName() {
  try {
    if (typeof ctx.getSeason === 'function') {
      var v = ctx.getSeason();
      if (v) return typeof v === 'object' ? (v.season || v.name) : v;
    }
    var S = global.PHTMSeasons;   /* may not exist yet — probe only */
    if (!S) return null;
    var st = typeof S.getState === 'function' ? S.getState()
      : (S.state || S.current || null);
    if (st) return typeof st === 'object' ? (st.season || st.name) : st;
    if (typeof S.getSeason === 'function') return S.getSeason();
    if (S.season) return S.season;
  } catch (e) { /* neutral */ }
  return null;
}
function attracting() {
  try {
    if (typeof ctx.isAttracting === 'function') return !!ctx.isAttracting();
    var M = global.PHTMMuseum;
    if (M && typeof M.isAttracting === 'function') return !!M.isAttracting();
  } catch (e) { /* not attracting */ }
  return false;
}
function playerPos() {
  var p = ctx.player;
  if (p && isFinite(Number(p.x)) && isFinite(Number(p.z)))
    return { x: Number(p.x), z: Number(p.z), yaw: Number(p.yaw) || 0 };
  return { x: 2050, z: 2680, yaw: Math.PI }; /* downtown spawn */
}
function spatial(id) {
  var s = SOURCES[id];
  if (!s || AMBIENT[id]) return { gain: s ? s.gain : 0, pan: 0 };
  var p = playerPos();
  var d = Math.hypot(s.x - p.x, s.z - p.z);
  return { gain: s.gain * gainForDistance(d, s.ref), pan: panFor(p, s), dist: d };
}

/* ---------------- synthesis primitives ----------------
 * Everything below runs only after the user enabled sound. */

function out(gainVal, pan) {
  var g = ac.createGain(); g.gain.value = gainVal;
  if (ac.createStereoPanner && pan) {
    var p = ac.createStereoPanner(); p.pan.value = pan;
    g.connect(p); p.connect(master);
  } else g.connect(master);
  return g;
}
function tone(opts) {
  var t0 = ac.currentTime + (opts.at || 0);
  var osc = ac.createOscillator();
  osc.type = opts.type || 'sine';
  osc.frequency.setValueAtTime(opts.freq, t0);
  if (opts.glideTo)
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.glideTo), t0 + opts.dur);
  var g = ac.createGain();
  var peak = opts.gain || 0.1, atk = opts.attack || 0.01;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + atk);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
  var node = osc;
  if (opts.filterHz) {
    var f = ac.createBiquadFilter();
    f.type = opts.filterType || 'lowpass'; f.frequency.value = opts.filterHz;
    if (opts.q) f.Q.value = opts.q;
    osc.connect(f); node = f;
  }
  node.connect(g); g.connect(out(1, opts.pan || 0));
  osc.start(t0); osc.stop(t0 + opts.dur + 0.05);
}
function noise(opts) {
  var t0 = ac.currentTime + (opts.at || 0);
  var src = ac.createBufferSource();
  src.buffer = noiseBuf; src.loop = true;
  src.playbackRate.value = opts.rate || 1;
  var f = ac.createBiquadFilter();
  f.type = opts.filterType || 'lowpass';
  f.frequency.setValueAtTime(opts.filterHz || 800, t0);
  if (opts.filterTo)
    f.frequency.exponentialRampToValueAtTime(opts.filterTo, t0 + opts.dur);
  f.Q.value = opts.q || 0.7;
  var g = ac.createGain();
  var peak = opts.gain || 0.1, atk = opts.attack || 0.02;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + atk);
  g.gain.setValueAtTime(Math.max(0.0002, peak),
    t0 + Math.max(atk, opts.dur - (opts.release || opts.dur * 0.5)));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
  src.connect(f); f.connect(g); g.connect(out(1, opts.pan || 0));
  src.start(t0, rand() * 1.5); src.stop(t0 + opts.dur + 0.05);
}
/* Inharmonic bell partials — the classic struck-bell recipe. */
function bell(freq, dur, gainVal, pan, at) {
  var partials = [[1, 1], [2.02, 0.55], [2.74, 0.32], [3.76, 0.18], [5.4, 0.08]];
  partials.forEach(function (pr) {
    tone({ freq: freq * pr[0], dur: dur * (pr[0] === 1 ? 1 : 0.55),
      gain: gainVal * pr[1], pan: pan, at: at || 0, attack: 0.004 });
  });
}

/* ---------------- one-shot voices ---------------- */

var VOICES = {
  drawbridgeBell: function (sp, era) {
    var n = 6 + Math.floor(rand() * 5);
    var base = era.year < 1931 ? 1244 : 1568; /* older bell, lower [E] */
    for (var i = 0; i < n; i++)
      bell(base * (i % 2 ? 1.0 : 0.94), 0.55, sp.gain * 0.5, sp.pan, i * 0.46);
  },
  freighterHorn: function (sp, era) {
    /* Low two-tone: fundamental + perfect fifth, saw through a
     * lowpass so it reads as a horn across water, not a synth lead.
     * Steam era sits an octave up (whistle). Generic pitch — not a
     * claim about any specific vessel. */
    var f = era.year < 1920 ? 196 : 98;
    var dur = 2.2 + rand() * 1.3;
    [f, f * 1.5].forEach(function (hz) {
      tone({ freq: hz, type: 'sawtooth', dur: dur, gain: sp.gain * 0.34,
        pan: sp.pan, attack: 0.35, filterHz: 420 });
      tone({ freq: hz, type: 'sine', dur: dur, gain: sp.gain * 0.3,
        pan: sp.pan, attack: 0.35 });
    });
    if (rand() < 0.4) { /* answering short blast */
      var at = dur + 0.7;
      [f, f * 1.5].forEach(function (hz) {
        tone({ freq: hz, type: 'sawtooth', dur: 1.1, gain: sp.gain * 0.26,
          pan: sp.pan, attack: 0.25, filterHz: 420, at: at });
      });
    }
  },
  streetcar: function (sp, era) {
    bell(2093, 0.4, sp.gain * 0.4, sp.pan, 0);          /* ding-ding */
    bell(2093, 0.5, sp.gain * 0.4, sp.pan, 0.34);
    if (era.year < 1886) { VOICES.horseTraffic(sp, era); return; }
    for (var i = 0; i < 9; i++)                          /* rail clatter */
      noise({ dur: 0.09, gain: sp.gain * 0.22, pan: sp.pan,
        filterType: 'bandpass', filterHz: 850 + rand() * 300, q: 2,
        at: 0.5 + i * 0.42, attack: 0.005 });
    tone({ freq: 165, glideTo: 220, type: 'triangle', dur: 3.6,
      gain: sp.gain * 0.1, pan: sp.pan, attack: 0.4, at: 0.4,
      filterHz: 600 });                                  /* traction motor */
  },
  churchBells: function (sp, era, tolls) {
    var n = tolls || (3 + Math.floor(rand() * 4));
    var base = era.year < 1900 ? 330 : 392;
    for (var i = 0; i < n; i++)
      bell(i % 2 ? base * 0.89 : base, 4.2, sp.gain * 0.55, sp.pan, i * 1.45);
  },
  horseTraffic: function (sp) {
    for (var i = 0; i < 10; i++) {                       /* clip-clop pairs */
      var at = i * 0.48;
      noise({ dur: 0.07, gain: sp.gain * 0.4, pan: sp.pan, at: at,
        filterHz: 750, attack: 0.004 });
      noise({ dur: 0.07, gain: sp.gain * 0.3, pan: sp.pan, at: at + 0.17,
        filterHz: 650, attack: 0.004 });
    }
    noise({ dur: 4.6, gain: sp.gain * 0.16, pan: sp.pan,  /* wagon rumble */
      filterHz: 190, attack: 0.8, release: 1.4 });
    tone({ freq: 310, glideTo: 190, type: 'sawtooth', dur: 1.1,
      gain: sp.gain * 0.035, pan: sp.pan, at: 1.2, attack: 0.3,
      filterHz: 900 });                                  /* axle creak */
  },
  autoPutter: function (sp) {
    /* Early auto pass-by: low putter with amplitude chug + slight
     * pitch fall as it passes. */
    var t0 = ac.currentTime;
    var osc = ac.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(62, t0);
    osc.frequency.exponentialRampToValueAtTime(48, t0 + 3.4);
    var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    var g = ac.createGain(); g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(sp.gain * 0.5, t0 + 1.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.4);
    var lfo = ac.createOscillator(); lfo.frequency.value = 11;
    var lfoG = ac.createGain(); lfoG.gain.value = sp.gain * 0.22;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    osc.connect(f); f.connect(g); g.connect(out(1, sp.pan));
    osc.start(t0); osc.stop(t0 + 3.5); lfo.start(t0); lfo.stop(t0 + 3.5);
  },
  birds: function (sp) {
    var syllables = 2 + Math.floor(rand() * 3);
    var base = 2600 + rand() * 1400, pan = rand() * 1.4 - 0.7;
    for (var i = 0; i < syllables; i++)
      tone({ freq: base, glideTo: base * (1.15 + rand() * 0.25),
        dur: 0.14, gain: sp.gain * 0.35, pan: pan, at: i * 0.22,
        attack: 0.02 });
  },
  factory: function (sp) {
    if (rand() < 0.5) {                                  /* steam hiss */
      noise({ dur: 1.8, gain: sp.gain * 0.3, pan: sp.pan,
        filterType: 'bandpass', filterHz: 3200, filterTo: 1800, q: 0.8,
        attack: 0.25, release: 0.9 });
    } else {                                             /* distant clank */
      bell(740 + rand() * 240, 1.1, sp.gain * 0.3, sp.pan, 0);
      noise({ dur: 0.25, gain: sp.gain * 0.12, pan: sp.pan,
        filterHz: 500, attack: 0.01 });
    }
  },
  rail: function (sp, era) {
    if (rand() < 0.55) {                                 /* whistle / horn */
      var notes = era.year < 1955 ? [466, 587] : [277, 311, 370];
      var dur = 1.6 + rand() * 1.2;
      notes.forEach(function (hz) {
        tone({ freq: hz, type: 'triangle', dur: dur, gain: sp.gain * 0.2,
          pan: sp.pan, attack: 0.3, filterHz: 1400 });
      });
      noise({ dur: dur, gain: sp.gain * 0.05, pan: sp.pan,
        filterType: 'bandpass', filterHz: 1100, q: 1.2, attack: 0.35 });
    } else {                                             /* joint clatter */
      for (var i = 0; i < 8; i++) {
        noise({ dur: 0.08, gain: sp.gain * 0.25, pan: sp.pan,
          filterType: 'bandpass', filterHz: 700, q: 1.6,
          at: i * 0.62, attack: 0.005 });
        noise({ dur: 0.08, gain: sp.gain * 0.2, pan: sp.pan,
          filterType: 'bandpass', filterHz: 640, q: 1.6,
          at: i * 0.62 + 0.16, attack: 0.005 });
      }
    }
  }
};

/* ---------------- continuous beds ---------------- */

function makeBed(filterType, filterHz, q, lfoHz, lfoDepthHz) {
  var src = ac.createBufferSource();
  src.buffer = noiseBuf; src.loop = true;
  var f = ac.createBiquadFilter();
  f.type = filterType; f.frequency.value = filterHz; f.Q.value = q;
  var g = ac.createGain(); g.gain.value = 0.0001;
  src.connect(f); f.connect(g); g.connect(master);
  if (lfoHz) {
    var lfo = ac.createOscillator(); lfo.frequency.value = lfoHz;
    var lg = ac.createGain(); lg.gain.value = lfoDepthHz;
    lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  }
  src.start();
  return { gain: g, filter: f, src: src };
}
function makeToneBed(freq, type, filterHz) {
  var osc = ac.createOscillator(); osc.type = type; osc.frequency.value = freq;
  var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterHz;
  var g = ac.createGain(); g.gain.value = 0.0001;
  osc.connect(f); f.connect(g); g.connect(master); osc.start();
  return { gain: g, filter: f, src: osc };
}
function buildBeds() {
  beds = {
    water: makeBed('lowpass', 520, 0.5, 0.13, 190),   /* lap swell */
    wind: makeBed('bandpass', 450, 0.55, 0.07, 160),
    traffic: makeBed('lowpass', 240, 0.4, 0.05, 50),
    trafficTone: makeToneBed(55, 'sawtooth', 180),
    factory: makeBed('lowpass', 170, 0.4, 0, 0),
    factoryTone: makeToneBed(50, 'square', 140),
    putter: makeToneBed(34, 'sawtooth', 300)
  };
}
function setBed(bed, target) {
  if (!bed) return;
  bed.gain.gain.setTargetAtTime(Math.max(0.0001, target),
    ac.currentTime, 0.6);
}
function updateBeds() {
  if (!ac || !beds) return;
  var year = eraYear(), era = soundsForEra(year);
  var sf = seasonFactors(seasonName()), tf = todFactors(todHour());
  var silent = !enabled || muted || (attracting() && !enabled);
  if (silent) {
    Object.keys(beds).forEach(function (k) { setBed(beds[k], 0); });
    return;
  }
  setBed(beds.water, spatial('waterLap').gain * era.waterLap.level *
    sf.water * 0.55);
  setBed(beds.wind, SOURCES.wind.gain * era.wind.level * sf.wind * 0.4);
  beds.wind.filter.frequency.setTargetAtTime(sf.windHz, ac.currentTime, 1.2);
  var hum = spatial('trafficHum').gain * era.trafficHum.level * tf.traffic;
  setBed(beds.traffic, hum * 0.6);
  setBed(beds.trafficTone, hum * 0.14);
  var fac = spatial('factory').gain * era.factory.level;
  setBed(beds.factory, fac * 0.5);
  setBed(beds.factoryTone, fac * 0.1);
  setBed(beds.putter, spatial('autoPutter').gain * era.autoPutter.level *
    tf.traffic * 0.16);
}

/* ---------------- enable / disable (gesture only) ---------------- */

function applyMaster() {
  if (!master || !ac) return;
  var target = enabled && !muted ? volume * 0.9 : 0.0001;
  master.gain.setTargetAtTime(Math.max(0.0001, target), ac.currentTime, 0.25);
}
/* Called ONLY from the Enable button click (user gesture), or by an
 * integrator from its own gesture handler. Never call on load,
 * on a timer, or from attract mode. */
function enableSound() {
  var AC = global.AudioContext || global.webkitAudioContext;
  if (!AC) { setStatus('Sound is not available in this browser.'); return false; }
  if (!ac) {
    ac = new AC();
    var comp = ac.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 6;
    master = ac.createGain(); master.gain.value = 0.0001;
    master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    var data = noiseBuf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < data.length; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;      /* soften: pinkish */
      data[i] = (white * 0.55 + last * 2.2) * 0.6;
    }
    buildBeds();
  }
  if (ac.state === 'suspended' && ac.resume) ac.resume();
  enabled = true;
  applyMaster(); updateBeds(); refreshUI();
  return true;
}
function disableSound() {
  enabled = false;
  applyMaster(); updateBeds(); refreshUI();
  if (ac && ac.suspend) {
    /* Let the fade finish, then park the context (kiosk CPU). */
    setTimeout(function () {
      if (!enabled && ac && ac.state === 'running') ac.suspend();
    }, 600);
  }
}

/* ---------------- scheduler ---------------- */

function fire(id, era, tolls) {
  var level = era[id] ? era[id].level : 0;
  if (level <= 0 || !VOICES[id]) return;
  var sp = spatial(id);
  sp.gain *= level;
  if (id === 'freighterHorn') sp.gain *= todFactors(todHour()).horn;
  if (id === 'birds') {
    var f = todFactors(todHour()).birds *
      seasonFactors(seasonName()).birds;
    if (f <= 0) return;
    sp.gain *= Math.min(1.3, f);
  }
  if (sp.gain < 0.012) return;      /* too far to hear: save the nodes */
  VOICES[id](sp, { year: eraYear() }, tolls);
}

function tick(dt) {
  /* Tolerant dt: seconds normally; a huge value is treated as an
   * absolute timestamp (some host modules tick(simT)). */
  var step = Number(dt);
  if (!isFinite(step) || step < 0) step = 0;
  if (step > 2) {
    step = lastStamp == null ? 0.016 : Math.min(0.25, step - lastStamp);
    lastStamp = Number(dt);
    if (step < 0) step = 0;
  }
  step = Math.min(step, 0.25);
  if (!enabled || muted || !ac) return;   /* default off, attract silent */
  if (typeof document !== 'undefined' && document.hidden) return;
  elapsed += step;
  bedTimer -= step;
  if (bedTimer <= 0) { bedTimer = 0.25; updateBeds(); }

  var year = eraYear(), era = soundsForEra(year);

  /* Church bells, hour-ish: toll when the time-of-day crosses an
   * hour (capped at 6 tolls for museum sanity), plus the slow
   * fallback timer below so a static TOD still hears them. */
  var hour = Math.floor(((todHour() % 24) + 24) % 24);
  if (lastHour != null && hour !== lastHour && era.churchBells.present) {
    var tolls = Math.min(6, ((hour + 11) % 12) + 1);
    fire('churchBells', era, tolls);
    timers.churchBells = jitter(INTERVALS.churchBells);
  }
  lastHour = hour;

  Object.keys(INTERVALS).forEach(function (id) {
    if (!era[id] || !era[id].present) return;
    timers[id] -= step;
    if (timers[id] <= 0) {
      fire(id, era);
      /* Rarer when the era level is faint (horses fading out). */
      timers[id] = jitter(INTERVALS[id]) / Math.max(0.25, era[id].level);
    }
  });
}

/* ---------------- UI (injected into #sliders) ---------------- */

function setStatus(text) { if (ui && ui.status) ui.status.textContent = text; }
function refreshUI() {
  if (!ui) return;
  ui.enableBtn.textContent = enabled ? 'Sound: on — tap to turn off'
    : 'Enable sound';
  ui.enableBtn.setAttribute('aria-pressed', String(enabled));
  ui.muteBtn.textContent = muted ? 'Muted' : 'Mute';
  ui.muteBtn.setAttribute('aria-pressed', String(muted));
  ui.vol.value = String(Math.round(volume * 100));
  ui.volVal.textContent = Math.round(volume * 100) + '%';
  setStatus(!enabled
    ? 'Off. Procedural era soundscape — no recordings, no autoplay.'
    : muted ? 'On but muted.'
    : 'On. Sounds follow the era, time of day and where you stand.');
}

function buildUI(host) {
  if (!host || typeof document === 'undefined') return;
  if (ui && ui.root && ui.root.parentNode === host) { refreshUI(); return; }
  var root = document.createElement('div');
  root.id = 'phtm-soundscape';
  root.setAttribute('aria-label', 'Soundscape controls');
  root.style.cssText = 'margin-top:10px;border-top:1px solid ' +
    'rgba(127,127,127,.45);padding-top:8px';

  var label = document.createElement('label');
  label.style.cssText = 'display:flex;justify-content:space-between;' +
    'align-items:center;gap:8px';
  var name = document.createElement('span');
  name.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" ' +
    'style="width:18px;height:18px;vertical-align:middle;fill:none;' +
    'stroke:currentColor;stroke-width:2"><path d="M4 9v6h4l5 4V5L8 9H4z"/>' +
    '<path d="M16 9c1.2 1.6 1.2 4.4 0 6M18.5 6.5c2.4 3.2 2.4 7.8 0 11"/></svg> ' +
    'Soundscape (era)';
  var volVal = document.createElement('b');
  label.appendChild(name); label.appendChild(volVal);

  var row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:8px;margin-top:6px';
  var enableBtn = document.createElement('button');
  enableBtn.type = 'button';
  enableBtn.style.cssText = 'flex:1;min-height:44px;min-width:44px;' +
    'cursor:pointer;font:inherit';
  enableBtn.addEventListener('click', function () {
    if (enabled) disableSound(); else enableSound();
  });
  var muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.style.cssText = 'min-height:44px;min-width:64px;cursor:pointer;font:inherit';
  muteBtn.addEventListener('click', function () { setMuted(!muted); });
  row.appendChild(enableBtn); row.appendChild(muteBtn);

  var vol = document.createElement('input');
  vol.type = 'range'; vol.min = '0'; vol.max = '100'; vol.step = '1';
  vol.setAttribute('aria-label', 'Soundscape volume');
  vol.style.cssText = 'width:100%;min-height:44px;margin:0';
  vol.addEventListener('input', function () {
    setVolume(Number(vol.value) / 100);
  });

  var status = document.createElement('div');
  status.style.cssText = 'opacity:.8';
  status.setAttribute('role', 'status');

  root.appendChild(label); root.appendChild(row);
  root.appendChild(vol); root.appendChild(status);
  host.appendChild(root);
  ui = { root: root, enableBtn: enableBtn, muteBtn: muteBtn,
    vol: vol, volVal: volVal, status: status };
  refreshUI();
}

/* ---------------- public API ---------------- */

function setVolume(v) {
  volume = clampVolume(v);
  store(LS_VOL, String(volume));
  applyMaster(); refreshUI();
  return volume;
}
function setMuted(m) {
  muted = !!m;
  store(LS_MUTE, muted ? '1' : '0');
  applyMaster(); updateBeds(); refreshUI();
  return muted;
}
function getState() {
  return {
    enabled: enabled, muted: muted, volume: volume,
    contextState: ac ? ac.state : 'none',
    era: eraYear(), tod: todHour(), season: seasonName(),
    attracting: attracting(),
    sounds: soundsForEra(eraYear())
  };
}
function init(context) {
  if (context && typeof context === 'object') {
    Object.keys(context).forEach(function (k) { ctx[k] = context[k]; });
  }
  readPrefs();
  var host = null;
  try {
    if (ctx.els && ctx.els.sliders) host = ctx.els.sliders;
    else if (ctx.sliders) host = ctx.sliders;
    else if (typeof document !== 'undefined')
      host = document.getElementById('sliders');
  } catch (e) { host = null; }
  if (host) buildUI(host);
  if (typeof document !== 'undefined' && !init._visBound) {
    init._visBound = true;
    document.addEventListener('visibilitychange', function () {
      if (!ac || !enabled) return;
      if (document.hidden && ac.suspend) ac.suspend();
      else if (!document.hidden && ac.resume) ac.resume();
    });
  }
  /* Deliberately no audio here: init is not a user gesture. */
  return api;
}
function destroy() {
  disableSound();
  if (ui && ui.root && ui.root.parentNode)
    ui.root.parentNode.removeChild(ui.root);
  ui = null;
  if (ac && ac.close) ac.close();
  ac = null; master = null; beds = null; noiseBuf = null;
}

var api = {
  version: '1.0.0',
  init: init, tick: tick, destroy: destroy,
  /* enable() must be called from a user-gesture handler only. */
  enable: enableSound, disable: disableSound,
  setVolume: setVolume, setMuted: setMuted, getState: getState,
  soundsForEra: soundsForEra, gainForDistance: gainForDistance,
  clampVolume: clampVolume, panFor: panFor,
  seasonFactors: seasonFactors, todFactors: todFactors,
  SOURCES: SOURCES, INTERVALS: INTERVALS
};
global.PHTMSoundscape = api;
})(typeof window !== 'undefined' ? window : globalThis);
