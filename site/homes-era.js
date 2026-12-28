// Port Huron Time Machine — era-correct home appearance (Phase 1, lane C)
// the maintainer 2026-12-23: "i want people to be able to walk and see most of the
// homes looking as they would've in the respective time period"
//
// Pure functions, no imports. Browser: window.PHTMHomesEra.
// Node: module.exports (run `node homes-era.js` for the sample table).
// Research + integration notes: ../research-era-homes.md
//
// HONESTY: there is NO per-home measured facade dataset for this corridor
// (research-facade-audit.md: OSM facade tags ~0). Every color/material here
// is a deterministic draw from era-documented distributions, seeded per
// home so a house keeps its identity across eras. tierFor() labels this:
// year-known west houses = derived building / estimated appearance;
// unknown-year (all of Sarnia/Point Edward) = estimated outright.
// Only hand-surveyed heroes (opts.hero / measuredFacade) are measured.
//
// NEIGHBORHOOD PROFILE GUARDRAILS (the maintainer add-on 2026-12-23 23:49 EST):
// opts.neighborhoodProfile may carry CENSUS AGGREGATE tract/block data
// only (income index, owner-tenure share, median age, occupation mix —
// distilled by the caller to upkeep/remodelPropensity 0..1) to weight
// exterior upkeep and remodel/siding-upgrade timing. Voting data, if
// used at all, is aggregate precinct level only and must never become
// an individual inference, a household politics label, or shipped voter
// data — this module accepts no political field and ignores any passed.
// A profile never upgrades a tier: every home's appearance remains
// estimated-tier, profile or not.
//
// Model: each home gets a seeded life history — original siding, then
// re-siding waves (asbestos 1940s-60s, aluminum 1955-78, vinyl 1984+),
// repaint cycles for wood (8-12 yr, so colors lag fashion and stagger
// across a street), porch screening/enclosure, window replacement,
// fence and driveway succession. Same (yearBuilt, seed, archetype, side)
// always yields the same history; eraYear just reads it at a date.
(function (global) {
  'use strict';

  // ---------- deterministic seeding ----------
  function hash32(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }
  function mix(h) { // integer avalanche -> [0,1)
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // Independent stable draw per decision domain: rand(seed,'vinyl') never
  // shifts when another decision is added or re-weighted.
  function rand(seed, salt) {
    return mix(hash32(String(seed) + '|' + salt));
  }
  function randRange(seed, salt, lo, hi) { // inclusive integer year
    return lo + Math.floor(rand(seed, salt) * (hi - lo + 1));
  }
  function pick(seed, salt, table) { // table: [[value, weight], ...]
    var total = 0, i;
    for (i = 0; i < table.length; i++) total += table[i][1];
    var r = rand(seed, salt) * total;
    for (i = 0; i < table.length; i++) { r -= table[i][1]; if (r < 0) return table[i][0]; }
    return table[table.length - 1][0];
  }
  // Stable per-home seed from footprint centroid, matching the spirit of
  // the existing hash in index.html (sin-based) but collision-safer.
  function seedFromCoords(cx, cz) {
    return 'h' + Math.round(cx * 10) + ',' + Math.round(cz * 10);
  }

  // ---------- color helpers (vertex colors in index.html are [r,g,b]) ----------
  function rgb(hex) { return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]; }
  function hexOf(c) {
    return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
  }
  function shade(c, f) {
    return c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * f))); });
  }

  // ---------- argument normalization ----------
  var ARCH_TYPICAL_YEAR = {
    'gable-front': 1880, 'queen-anne': 1892, 'foursquare': 1915,
    'bungalow': 1922, 'colonial': 1928, 'cape': 1942, 'ranch': 1960,
    'split': 1966, 'modern': 1992, 'vernacular': 1925
  };
  function archetypeDefault(yearBuilt) {
    if (yearBuilt < 1880) return 'gable-front';
    if (yearBuilt < 1900) return 'queen-anne';
    if (yearBuilt <= 1935) return 'vernacular'; // coordinator passes real arch
    if (yearBuilt <= 1945) return 'cape';
    if (yearBuilt <= 1975) return 'ranch';
    return 'modern';
  }
  // Accepts (yearBuilt, eraYear, seed, opts) or a single object
  // {yearBuilt|year, eraYear, seed, archetype, side, kind, cx, cz, hero}.
  // side: 0/'west' = Port Huron, 1/'east' = Sarnia/Point Edward.
  function norm(a, b, c, d) {
    var o = (a && typeof a === 'object') ? a : null;
    var yearBuilt = o ? (o.yearBuilt != null ? o.yearBuilt : o.year) : a;
    var eraYear = o ? o.eraYear : b;
    var seed = o ? o.seed : c;
    var opts = o || d || {};
    if (seed == null && opts.cx != null && opts.cz != null) seed = seedFromCoords(opts.cx, opts.cz);
    var archetype = opts.archetype || null;
    var estimatedYear = false;
    if (!yearBuilt) { // unknown-year stock: infer from archetype, labeled
      yearBuilt = opts.estimatedYearBuilt ||
        (archetype && ARCH_TYPICAL_YEAR[archetype]) || 1950;
      estimatedYear = true;
    }
    if (!archetype) archetype = archetypeDefault(yearBuilt);
    if (seed == null) seed = yearBuilt + ':' + archetype; // warn: pass per-home seed
    var side = opts.side;
    side = (side === 1 || side === 'east' || side === 'E') ? 1 : 0;
    // Aggregate-only neighborhood weighting (see header guardrails).
    // Neutral 0.5/0.5 reproduces the unprofiled distributions exactly.
    var prof = opts.neighborhoodProfile || {};
    var clamp01 = function (v, dflt) {
      return v == null || isNaN(v) ? dflt : Math.max(0, Math.min(1, v));
    };
    var upkeep = clamp01(prof.upkeep != null ? prof.upkeep
      : prof.incomeIndex, 0.5);
    var remodel = clamp01(prof.remodelPropensity != null
      ? prof.remodelPropensity
      : prof.remodel != null ? prof.remodel
      : (prof.ownerShare != null || prof.incomeIndex != null)
        ? 0.5 * clamp01(prof.ownerShare, 0.5) +
          0.5 * clamp01(prof.incomeIndex, 0.5)
        : null, 0.5);
    return {
      yearBuilt: yearBuilt, eraYear: eraYear == null ? 2026 : eraYear,
      seed: seed, archetype: archetype, side: side, opts: opts,
      estimatedYear: estimatedYear,
      profile: { upkeep: upkeep, remodel: remodel,
                 remodelFactor: 0.65 + 0.7 * remodel }, // 0.65..1.35
      exists: estimatedYear || (eraYear == null ? 2026 : eraYear) >= yearBuilt
    };
  }

  // ---------- siding life history ----------
  // Original material. East (Ontario) brick share higher: buff/red brick
  // vernacular is characteristic of Sarnia's older stock; Port Huron was a
  // lumber town, frame-dominant. Shares are estimated distributions.
  function originalSiding(n) {
    var y = n.yearBuilt, east = n.side === 1;
    var brick = y < 1900 ? (east ? 34 : 16)
      : y <= 1935 ? (east ? 30 : 18)
      : y <= 1945 ? 24
      : y <= 1975 ? 30            // brick veneer ranch/split era
      : 26;                       // brick veneer persists in MI/ON suburbs
    var table;
    if (y < 1945) {
      table = [['brick', brick], ['wood-clapboard', 100 - brick - 8],
               ['wood-shingle', n.archetype === 'queen-anne' ? 14 : 5],
               ['stucco', y >= 1910 ? 5 : 1]];
    } else if (y <= 1960) {
      table = [['brick', brick], ['wood-clapboard', 34], ['asbestos-shingle', 22],
               ['aluminum', y >= 1955 ? 8 : 0], ['stucco', 3]];
    } else if (y <= 1975) {
      table = [['brick', brick], ['aluminum', 34], ['wood-clapboard', 16],
               ['vinyl', y >= 1970 ? 6 : 2], ['asbestos-shingle', 6], ['stucco', 4]];
    } else if (y <= 1995) {
      table = [['vinyl', 44], ['brick', brick], ['aluminum', 10],
               ['wood-clapboard', 12], ['stucco', 6]];
    } else {
      table = [['vinyl', 58], ['brick', 22], ['fiber-cement', 8],
               ['stucco', 6], ['wood-clapboard', 6]];
    }
    return pick(n.seed, 'orig-siding', table);
  }
  // Events: [{year, material, original}] ascending. Frame houses may be
  // re-sided in each industry wave; brick/stone essentially never is
  // (painted-brick is a 2000s+ minority fashion, modeled in palette).
  function sidingHistory(n) {
    var orig = originalSiding(n);
    var events = [{ year: n.yearBuilt, material: orig, original: true }];
    if (orig === 'brick') return events;
    var y = n.yearBuilt, cur = orig;
    function maybe(salt, p, lo, hi, material) {
      if (cur === material) return;
      if (rand(n.seed, salt) >= Math.min(0.95, p * n.profile.remodelFactor)) return;
      var yr = randRange(n.seed, salt + '-yr', Math.max(lo, y + 12), hi);
      if (yr > hi) return;
      events.push({ year: yr, material: material, original: false });
      cur = material;
    }
    // Asbestos-cement shingle/plank wave (popular 1920s-50s, peak re-side
    // 1940s-60s; production collapses 1970s).
    if (y < 1950) maybe('asbestos', 0.34, 1942, 1963, 'asbestos-shingle');
    // Aluminum wave (introduced late 1940s, dominant re-side 1955-78).
    if (y < 1975) maybe('aluminum', cur === 'asbestos-shingle' ? 0.35 : 0.42,
                        1954, 1978, 'aluminum');
    // Vinyl wave (late-1950s product, mass market mid-1980s+).
    maybe('vinyl', 0.72, 1984, 2024, 'vinyl');
    // Restoration minority: vinyl/alu stripped back to wood, 1995+.
    if (cur === 'vinyl' && y < 1940) maybe('restore-wood', 0.05, 1998, 2024, 'wood-clapboard');
    events.sort(function (p, q) { return p.year - q.year; });
    return events;
  }
  function sidingAt(n) {
    var hist = sidingHistory(n), cur = hist[0];
    for (var i = 0; i < hist.length; i++) if (hist[i].year <= n.eraYear) cur = hist[i];
    return cur;
  }
  var SIDING_PROFILE = {
    'wood-clapboard': 'lap 4-6in', 'wood-shingle': 'shingle courses',
    'brick': 'masonry', 'stucco': 'smooth render',
    'asbestos-shingle': '12x24in shingle / plank', 'aluminum': '8in lap',
    'vinyl': 'double-4/5 lap', 'fiber-cement': 'lap'
  };
  function sidingFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) return { exists: false, material: 'not-built' };
    var s = sidingAt(n);
    return {
      exists: true, material: s.material, profile: SIDING_PROFILE[s.material],
      since: s.year, original: s.original,
      estimatedYearBuilt: n.estimatedYear
    };
  }

  // ---------- paint palettes by repaint era ----------
  // [wall, trim, accent, weight]. Muted earth-pigment reality, not modern
  // saturated "painted lady" repaints (those arrive as 1970s+ restoration
  // fashion and are a minority even then).
  var SCHEMES = {
    victorian: [ // 1880-1909 polychrome, 3+ colors, dark sash
      [0x6b7048, 0xe8dcc0, 0x7a2e2a, 18], [0x8a6d3b, 0x4a3a28, 0x7a2e2a, 14],
      [0x5d6b73, 0xe3d9c2, 0x8c3b2e, 12], [0x7d4a3a, 0xd9c9a3, 0x3f4a3a, 12],
      [0x9a8a5e, 0x5a4632, 0x6e2f28, 10], [0xe6ddc8, 0x4f5a44, 0x7a2e2a, 16],
      [0x77685a, 0xe8dcc0, 0x35424a, 10], [0x4f5d50, 0xcbb98a, 0x8c3b2e, 8]],
    early: [ // 1900-1919: white/cream turn, Craftsman earth, Colonial light
      [0xf0e9d6, 0x44543e, 0x7a2e2a, 22], [0xf2efe4, 0xf8f6ee, 0x3c4a3a, 18],
      [0xe4d9bd, 0x5a4632, 0x44543e, 12], [0x9aa27e, 0xf0e9d6, 0x5a4632, 12],
      [0xb8b0a0, 0xf2efe4, 0x35424a, 10], [0x8a7a5c, 0xe4d9bd, 0x44543e, 10],
      [0xd9c98f, 0xf2efe4, 0x44543e, 8], [0x6e5a44, 0xd9c9a3, 0x3c4a3a, 8]],
    interwar: [ // 1920-39: white/cream dominant, dark shutters
      [0xf2efe4, 0xf8f6ee, 0x2e4034, 30], [0xf0e9d6, 0xf8f6ee, 0x35424a, 16],
      [0xd8d2c2, 0xf2efe4, 0x2e4034, 12], [0xcac0a8, 0xf2efe4, 0x5a3a2e, 10],
      [0xa8b09a, 0xf0e9d6, 0x44543e, 9], [0xd9c98f, 0xf2efe4, 0x44543e, 8],
      [0xb5c0c4, 0xf2efe4, 0x35424a, 8], [0x8a7a5c, 0xe4d9bd, 0x3c4a3a, 7]],
    postwar: [ // 1940-59: white/cream + pastel minority (pink/mint/yellow/blue)
      [0xf4f1e6, 0xfaf8f0, 0x2e4034, 28], [0xece4d0, 0xf8f6ee, 0x7a2e2a, 12],
      [0xd8d2c2, 0xf4f1e6, 0x35424a, 10], [0xcfe0d2, 0xf8f6ee, 0x44543e, 9],
      [0xe8d9a8, 0xf8f6ee, 0x5a4632, 8], [0xe3c8c0, 0xf8f6ee, 0x6e4a44, 7],
      [0xbcd0d8, 0xf8f6ee, 0x35424a, 7], [0xa8b8a0, 0xf4f1e6, 0x3c4a3a, 7],
      [0xc4b49a, 0xf4f1e6, 0x5a3a2e, 6], [0x9fb4ac, 0xf8f6ee, 0x146b74, 6]],
    sixties: [ // 1960-69: white/pale, avocado emerging late
      [0xf4f1e6, 0xfaf8f0, 0x2e4034, 26], [0xe2ddcc, 0xf8f6ee, 0x5a4632, 12],
      [0xc8d4c2, 0xf8f6ee, 0x44543e, 10], [0xdcd2ae, 0xf8f6ee, 0x6e5a2e, 9],
      [0xbcc8cc, 0xf8f6ee, 0x35424a, 9], [0xd8c8b8, 0xf4f1e6, 0x7a4a34, 8],
      [0xa9b39a, 0xf4f1e6, 0x3c4a3a, 8], [0x8a9464, 0xece4d0, 0x4a3a28, 6],
      [0xe3c8c0, 0xf8f6ee, 0x6e4a44, 6], [0xc4b49a, 0xf8f6ee, 0x146b74, 6]],
    seventies: [ // 1970-79 earth: avocado, harvest gold, rust, chocolate
      [0xd8cbb2, 0x5a4632, 0x7a4a24, 16], [0xcbb98a, 0x4a3a28, 0x8c5a24, 12],
      [0x9aa27e, 0xe4d9bd, 0x5a4632, 11], [0x7d8460, 0xd9c9a3, 0x4a3a28, 9],
      [0xb08a5e, 0x4a3428, 0x7a3a24, 9], [0xe4dcc8, 0x6e5a44, 0x8c5a24, 11],
      [0x8a6d4e, 0xd9c9a3, 0x3c2e24, 8], [0xc4a86e, 0x5a4632, 0x6e4a1e, 8],
      [0xa89a86, 0xf0e9d6, 0x44543e, 8], [0xf0ead8, 0x8a6d4e, 0x7a4a24, 8]],
    eighties: [ // 1980-89: vinyl neutrals, mauve/blue-grey accents, colonial
      [0xf2efe6, 0xfaf8f0, 0x44546a, 22], [0xe6ddcc, 0xf8f6ee, 0x6e4a5a, 12],
      [0xd2d6d8, 0xf8f6ee, 0x35424a, 12], [0xc8d2dc, 0xf8f6ee, 0x44546a, 9],
      [0xd8cbb8, 0xf4f1e6, 0x5a4632, 11], [0xb8c0ae, 0xf4f1e6, 0x3c4a3a, 9],
      [0xe0d2c8, 0xf8f6ee, 0x7a5a6a, 8], [0xcabfa8, 0xf8f6ee, 0x2e4034, 9],
      [0xaebfc6, 0xf8f6ee, 0x146b74, 8]],
    nineties: [ // 1990-99 beige/tan/grey, hunter-green/burgundy shutters
      [0xdccfb6, 0xf8f6ee, 0x2e4a3a, 18], [0xcbbfa6, 0xf4f1e6, 0x5a2e34, 12],
      [0xe8e2d2, 0xfaf8f0, 0x2e4034, 14], [0xb8b2a4, 0xf4f1e6, 0x35424a, 11],
      [0xc2c8b4, 0xf8f6ee, 0x3c4a3a, 10], [0xd2c2a8, 0xf8f6ee, 0x6e4a34, 11],
      [0xaeb8ba, 0xf8f6ee, 0x44546a, 9], [0xf0ead8, 0xffffff, 0x7a2e2a, 8],
      [0xc8b498, 0xf4f1e6, 0x4a3a28, 7]],
    modern: [ // 2000-26 listing-refined: white/grey/blue-grey dominant,
      // greige/beige/sage retained, white+black farmhouse after ~2015
      [0xf0eee8, 0xffffff, 0x2c2f33, 18], [0xd8dcde, 0xf8f6ee, 0x35424a, 15],
      [0xc9d2d8, 0xffffff, 0x2e3a4a, 12], [0xd6cbb6, 0xf8f6ee, 0x3a3f44, 11],
      [0xc4bcac, 0xf4f1e6, 0x35424a, 9], [0xb4bcb0, 0xf8f6ee, 0x3c4a3a, 8],
      [0xcfc2ae, 0xf8f6ee, 0x5a4632, 8], [0xaeb6ba, 0xf8f6ee, 0x2e3a4a, 7],
      [0xe2d8c8, 0xffffff, 0x44543e, 6], [0x9aa8a4, 0xf4f1e6, 0x35424a, 6]]
  };
  function schemeEra(year) {
    return year < 1900 ? 'victorian' : year < 1920 ? 'early'
      : year < 1940 ? 'interwar' : year < 1960 ? 'postwar'
      : year < 1970 ? 'sixties' : year < 1980 ? 'seventies'
      : year < 1990 ? 'eighties' : year < 2000 ? 'nineties' : 'modern';
  }
  // Factory-siding colors are constrained by what was sold that decade.
  var FACTORY = {
    'asbestos-shingle': [[0xe8e6dc, 30], [0xd8dcd2, 18], [0xdccfc4, 14],
                         [0xc4cec0, 14], [0xb8c0b4, 10], [0xd8c8a8, 8], [0xc0a898, 6]],
    'aluminum': [[0xf0eee4, 34], [0xe4e0d0, 16], [0xcfe0d2, 10], [0xe8d9a8, 9],
                 [0xbcd0d8, 9], [0xd8c8b8, 8], [0xa8b8a0, 7], [0xc4b49a, 7]],
    // Listing sample 2026-12-24: white, light grey, blue-grey and warm
    // beige lead; saturated colours are rare in this market.
    'vinyl': [[0xf2f0e8, 30], [0xd8dcde, 18], [0xc9d2d8, 13], [0xe6ddcc, 12],
              [0xd8cbb8, 9], [0xb8c0ae, 7], [0xcabfa8, 6], [0xaebfc6, 5]],
    'fiber-cement': [[0xd6cbb6, 22], [0xb4bcb0, 18], [0xaeb6ba, 18],
                     [0xe9e4d8, 18], [0x8a9aa4, 12], [0x6e7a72, 12]],
    'stucco': [[0xece2cc, 30], [0xdccfb6, 24], [0xcabfa8, 20],
               [0xb8b0a0, 14], [0xd8c8b8, 12]]
  };
  var BRICK = [[0x8a4a3a, 30], [0x7a3e32, 22], [0x9a5a44, 16],
               [0xc2a878, 14], [0xb08a62, 10], [0x6e3a30, 8]]; // incl. Ontario buff

  // Last repaint at or before eraYear. Wood: 8-12 yr cycle, seeded phase.
  // Factory siding: color fixed at install. Brick: fixed (unless painted).
  function paintYear(n, siding) {
    if (FACTORY[siding.material] || siding.material === 'brick') return siding.year;
    var cycle = Math.max(5, Math.round(
      (8 + Math.floor(rand(n.seed, 'paint-cycle') * 5)) *
      (1.25 - 0.5 * n.profile.upkeep))); // upkeep: fresher paint
    var start = Math.max(n.yearBuilt, siding.year);
    var k = Math.floor((n.eraYear - start) / cycle);
    return start + Math.max(0, k) * cycle;
  }

  // ---------- roof life history ----------
  function roofFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) return { exists: false, material: 'not-built' };
    var cycle = Math.max(14, Math.round(
      (19 + Math.floor(rand(n.seed, 'roof-cycle') * 9)) *
      (1.2 - 0.4 * n.profile.upkeep))); // 19-27 yr at neutral upkeep
    var installs = Math.max(0, Math.floor((n.eraYear - n.yearBuilt) / cycle));
    var installYear = n.yearBuilt + installs * cycle;
    var mat, color;
    var slateP = n.yearBuilt < 1930 ? 0.14 : 0.02;
    if (installs === 0 && rand(n.seed, 'slate') < slateP) {
      mat = 'slate'; color = pick(n.seed, 'slate-c', [[0x4a5058, 50], [0x3c4448, 30], [0x5a4a4a, 20]]);
    } else if (installYear < 1912) {
      mat = 'wood-shingle'; // weathered grey-brown; some stained
      color = pick(n.seed, 'roof-c' + installs, [[0x7a6a58, 44], [0x8a7a66, 26], [0x6e4a3e, 16], [0x55604e, 14]]);
    } else if (installYear < 1982) {
      mat = installYear < 1935 ? 'asphalt-shingle' : 'asphalt-3tab';
      color = pick(n.seed, 'roof-c' + installs,
        installYear < 1950 ? [[0x3a3634, 34], [0x4a3a32, 26], [0x5a4038, 18], [0x44504a, 12], [0x6e3a30, 10]]
        : installYear < 1970 ? [[0x3c3a3a, 30], [0x5a4a3e, 26], [0x6e6258, 20], [0x4a4038, 24]]
        : [[0x4a3a2c, 30], [0x3c3630, 26], [0x6e563e, 24], [0x5a4a3e, 20]]);
    } else {
      // Laminated/architectural shingles: 1970s intro, common 1980s-90s,
      // dominant 2000s+. Metal minority after 2005.
      var archP = installYear < 1995 ? 0.35 : installYear < 2008 ? 0.65 : 0.85;
      if (installYear >= 2005 && rand(n.seed, 'metal-roof' + installs) < 0.05) {
        mat = 'metal-standing-seam';
        color = pick(n.seed, 'roof-c' + installs, [[0x5a6066, 40], [0x3c4448, 30], [0x6e4a3a, 30]]);
      } else {
        mat = rand(n.seed, 'arch-shingle' + installs) < archP
          ? 'asphalt-architectural' : 'asphalt-3tab';
        color = pick(n.seed, 'roof-c' + installs,
          [[0x343638, 36], [0x45403c, 24], [0x5e564c, 20], [0x6e6258, 12], [0x2e2e30, 8]]);
      }
    }
    // Fade within a roof's life (granule loss lightens asphalt).
    var age = n.eraYear - installYear;
    var faded = shade(rgb(color), 1 + Math.min(age, cycle) * 0.0035);
    return {
      exists: true, material: mat, color: faded, colorHex: hexOf(faded),
      installed: installYear, ageYears: age
    };
  }

  // ---------- palette ----------
  function paletteFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) {
      return { exists: false, wall: null, trim: null, roof: null,
               accent: null, sash: null, door: null, siding: 'not-built' };
    }
    var siding = sidingAt(n);
    var py = paintYear(n, siding);
    var era = schemeEra(py);
    // Archetype pulls: Queen Anne stays polychrome into early repaints;
    // bungalow/Craftsman earth; colonial light. Applied by re-weighting
    // via era choice for the first paint only.
    if (py === n.yearBuilt) {
      if (n.archetype === 'queen-anne' && n.yearBuilt < 1912) era = 'victorian';
      if ((n.archetype === 'bungalow' || n.archetype === 'foursquare') &&
          n.yearBuilt >= 1905 && n.yearBuilt < 1920) era = 'early';
    }
    var scheme = pick(n.seed, 'scheme-' + py, SCHEMES[era].map(function (s) {
      return [s, s[3]];
    }));
    var wall, trim = rgb(scheme[1]), accent = rgb(scheme[2]);
    if (siding.material === 'brick') {
      wall = rgb(pick(n.seed, 'brick-c', BRICK));
      // Painted brick: rare before 2000, white/grey fashion after.
      if (n.eraYear >= 2005 && rand(n.seed, 'painted-brick') < 0.09) {
        wall = rgb(pick(n.seed, 'painted-brick-c', [[0xf0ece2, 55], [0xc4bcac, 45]]));
      }
      trim = rgb(pick(n.seed, 'brick-trim-' + py,
        n.eraYear >= 2015 ? [[0xf2efe4, 58], [0xe4d9bd, 18], [0x2c2f33, 16], [0x44543e, 8]]
                          : [[0xf2efe4, 55], [0xe4d9bd, 25], [0x44543e, 20]]));
    } else if (FACTORY[siding.material]) {
      wall = rgb(pick(n.seed, 'factory-c-' + siding.year, FACTORY[siding.material]));
      // Factory trim is usually white; black trim is a visible 2015+
      // listing minority (farmhouse/renovation wave), never the default.
      trim = rgb(n.eraYear >= 2015 && rand(n.seed, 'black-trim') < 0.18
        ? 0x2c2f33 : 0xf6f4ec);
      if (siding.material === 'stucco') trim = rgb(scheme[1]);
    } else {
      wall = rgb(scheme[0]);
    }
    // Sash: dark (black/dark-green/maroon) Victorian, white 1910s-2000s,
    // black minority in the 2015+ farmhouse wave.
    var sash = py < 1910 ? rgb(pick(n.seed, 'sash-' + py,
                  [[0x2c2c2c, 40], [0x2e4034, 35], [0x5a2e2a, 25]]))
      : (n.eraYear >= 2015 && rand(n.seed, 'black-sash') < 0.16)
        ? rgb(0x24282c) : rgb(0xf4f2ea);
    var roof = roofFor(n.yearBuilt, n.eraYear, n.seed,
                       { archetype: n.archetype, side: n.side,
                       neighborhoodProfile: n.profile });
    return {
      exists: true,
      wall: wall, trim: trim, roof: roof.color, accent: accent,
      sash: sash, door: accent,
      wallHex: hexOf(wall), trimHex: hexOf(trim), roofHex: roof.colorHex,
      accentHex: hexOf(accent),
      siding: siding.material, sidingSince: siding.year,
      roofMaterial: roof.material, paintYear: py, paletteEra: era,
      archetype: n.archetype, estimatedYearBuilt: n.estimatedYear,
      appearanceTier: 'estimated' // colors are never measured in bulk
    };
  }

  // ---------- porch ----------
  // Original porch by archetype; then screening (1920s-40s), glass
  // enclosure (1945-75, AC/TV/backyard era), removal, rare reopening.
  function porchState(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) return { exists: false, state: 'not-built' };
    var arch = n.archetype, y = n.yearBuilt;
    var orig = (arch === 'queen-anne' || arch === 'foursquare' ||
                arch === 'bungalow' || arch === 'colonial' ||
                arch === 'gable-front' || arch === 'vernacular')
      ? (rand(n.seed, 'porch-orig') < 0.88 ? 'open' : 'stoop')
      : arch === 'cape' ? (rand(n.seed, 'porch-orig') < 0.35 ? 'open' : 'stoop')
      : arch === 'ranch' || arch === 'split'
        ? (rand(n.seed, 'porch-orig') < 0.3 ? 'covered-entry' : 'stoop')
      : (rand(n.seed, 'porch-orig') < 0.45 ? 'covered-entry' : 'stoop'); // modern revival
    if (orig !== 'open') return { exists: true, state: orig, since: y, original: true };
    var events = [{ year: y, state: 'open' }];
    var cur = 'open';
    if (rand(n.seed, 'porch-screen') < 0.26) {
      var sy = randRange(n.seed, 'porch-screen-yr', Math.max(1922, y + 8), 1952);
      if (sy <= 1952) { events.push({ year: sy, state: 'screened' }); cur = 'screened'; }
    }
    if (rand(n.seed, 'porch-enclose') < Math.min(0.9, 0.42 * n.profile.remodelFactor)) {
      var ey = randRange(n.seed, 'porch-enclose-yr', 1946, 1976);
      events.push({ year: ey, state: 'enclosed' }); cur = 'enclosed';
    } else if (rand(n.seed, 'porch-remove') < 0.12 * (1.5 - n.profile.upkeep)) {
      var ry = randRange(n.seed, 'porch-remove-yr', 1962, 1992);
      events.push({ year: ry, state: 'removed' }); cur = 'removed';
    }
    if ((cur === 'enclosed' || cur === 'screened') &&
        rand(n.seed, 'porch-reopen') < 0.14 * (0.5 + n.profile.upkeep)) {
      events.push({ year: randRange(n.seed, 'porch-reopen-yr', 1994, 2024), state: 'open' });
    }
    events.sort(function (p, q) { return p.year - q.year; });
    var state = events[0];
    for (var i = 0; i < events.length; i++) if (events[i].year <= n.eraYear) state = events[i];
    return { exists: true, state: state.state, since: state.year,
             original: state.year === y };
  }

  // ---------- windows ----------
  function windowStyle(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) return { exists: false, style: 'not-built' };
    var y = n.yearBuilt, arch = n.archetype;
    var orig = y < 1880 ? 'double-hung-6over6'
      : y < 1900 ? 'double-hung-2over2'
      : y < 1920 ? (arch === 'colonial' ? 'double-hung-6over1' : 'double-hung-3over1')
      : y < 1945 ? (arch === 'colonial' || arch === 'cape'
                    ? 'double-hung-6over6' : 'double-hung-1over1')
      : y < 1965 ? (arch === 'ranch' || arch === 'split'
                    ? 'picture+double-hung' : 'double-hung-1over1')
      : y < 1985 ? 'aluminum-slider'
      : y < 2005 ? 'vinyl-double-hung' : 'vinyl-casement-mix';
    var style = orig, since = y, storm = 'none';
    // Storm windows: wood storms early, aluminum triple-track 1950s-80s.
    if (y < 1950 && n.eraYear >= 1910 && n.eraYear < 1985) {
      storm = n.eraYear < 1952 ? 'wood-storm' : 'aluminum-triple-track';
    }
    // Picture-window remodel on older houses, 1950s-60s minority.
    if (y < 1945 && rand(n.seed, 'picture-remodel') < 0.16) {
      var py2 = randRange(n.seed, 'picture-remodel-yr', 1950, 1968);
      if (n.eraYear >= py2) { style = 'picture+double-hung'; since = py2; }
    }
    // Replacement wave: aluminum inserts 1970s (small), vinyl 1988+ (large).
    if (y < 1985 && rand(n.seed, 'alu-windows') < 0.14) {
      var ay = randRange(n.seed, 'alu-windows-yr', 1972, 1988);
      if (n.eraYear >= ay && ay > since) { style = 'aluminum-slider'; since = ay; storm = 'none'; }
    }
    if (y < 2000 && rand(n.seed, 'vinyl-windows') < Math.min(0.95, 0.68 * n.profile.remodelFactor)) {
      var vy = randRange(n.seed, 'vinyl-windows-yr', 1988, 2024);
      if (n.eraYear >= vy && vy > since) {
        style = orig.indexOf('picture') === 0 ? 'picture+vinyl' : 'vinyl-double-hung';
        since = vy; storm = 'none';
      }
    }
    return { exists: true, style: style, since: since,
             original: since === y, storm: storm,
             picture: style.indexOf('picture') === 0 };
  }

  // ---------- fence ----------
  // Front picket/iron -> postwar open lawn + rear chain-link -> 1970s+
  // rear privacy wood -> 1990s+ vinyl privacy. Returns primary (most
  // visible from street) plus front/rear breakdown.
  function fenceFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) return { exists: false, type: 'not-built', front: 'none', rear: 'none' };
    var y = n.yearBuilt, e = n.eraYear;
    var front = 'none', rear = 'none';
    if (y < 1945) {
      var f0 = pick(n.seed, 'fence-front-orig',
        [['picket', 52], ['iron', 8], ['none', 40]]);
      front = f0;
      // Postwar removal of front fences (open-lawn suburb norm).
      if (f0 !== 'none' && rand(n.seed, 'fence-front-remove') < 0.72) {
        var ry = randRange(n.seed, 'fence-front-remove-yr', 1948, 1972);
        if (e >= ry) front = 'none';
      }
      if (front === 'none' && e >= 1995 && rand(n.seed, 'picket-revival') < 0.07) {
        front = 'vinyl-picket';
      }
    }
    // Rear/side: chain-link wave, then privacy succession.
    if (rand(n.seed, 'chainlink') < (y < 1945 ? 0.5 : 0.62)) {
      var cy = y >= 1945 ? y + randRange(n.seed, 'chainlink-lag', 0, 10)
                         : randRange(n.seed, 'chainlink-yr', 1948, 1972);
      if (e >= cy) rear = 'chain-link';
      if (rear === 'chain-link' && rand(n.seed, 'privacy-wood') < Math.min(0.9, 0.55 * n.profile.remodelFactor)) {
        var wy = randRange(n.seed, 'privacy-wood-yr', 1972, 2002);
        if (e >= wy) rear = 'privacy-wood';
        if (rear === 'privacy-wood' && rand(n.seed, 'privacy-vinyl') < 0.4) {
          var vy = randRange(n.seed, 'privacy-vinyl-yr', 1998, 2024);
          if (e >= vy) rear = 'vinyl-privacy';
        }
      }
    } else if (e >= 1975 && rand(n.seed, 'privacy-direct') < 0.3) {
      rear = e >= 2000 && rand(n.seed, 'privacy-direct-vinyl') < 0.45
        ? 'vinyl-privacy' : 'privacy-wood';
    }
    var primary = front !== 'none' ? front : rear;
    var heights = { 'picket': 1.0, 'vinyl-picket': 1.0, 'iron': 1.1,
                    'chain-link': 1.2, 'privacy-wood': 1.8, 'vinyl-privacy': 1.8,
                    'none': 0 };
    return { exists: true, type: primary, front: front, rear: rear,
             heightM: heights[primary] || 0,
             location: front !== 'none' ? 'front' : (rear !== 'none' ? 'rear' : 'none') };
  }

  // ---------- driveway / garage ----------
  // Dirt/carriage -> gravel -> ribbon concrete (1920s-40s) -> full
  // concrete slab (Michigan freeze-thaw keeps concrete dominant over
  // asphalt) -> widening. Aligns with existing streets ribbon gating
  // (gravel -> concrete 1945) in index.html.
  function drivewayFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) return { exists: false, surface: 'not-built', garage: 'none' };
    var y = n.yearBuilt, e = n.eraYear;
    // Garage succession is era-driven for older houses (barn -> detached
    // rear garage -> minority attached conversion), as-built for postwar.
    var garage;
    if (y >= 1965) garage = 'attached';
    else if (y >= 1945) garage = rand(n.seed, 'garage-attach') < 0.55
      ? 'attached' : 'detached-rear';
    else if (e < 1915) garage = 'carriage-barn';
    else garage = 'detached-rear';
    if (y < 1945 && rand(n.seed, 'garage-attach-later') < 0.18 &&
        e >= randRange(n.seed, 'garage-attach-later-yr', 1955, 1985)) {
      garage = 'attached';
    }
    var surface;
    if (e < 1910) surface = rand(n.seed, 'drive-early') < 0.6 ? 'dirt' : 'none';
    else if (e < 1922) surface = pick(n.seed, 'drive-1910s',
      [['gravel', 55], ['dirt', 30], ['none', 15]]);
    else if (e < 1946) surface = pick(n.seed, 'drive-ribbon',
      [['ribbon-concrete', 38], ['gravel', 42], ['concrete', 12], ['dirt', 8]]);
    else {
      // Postwar paving succession, staggered per home.
      var paveYear = y >= 1945 ? y
        : randRange(n.seed, 'pave-yr', 1946, 1975) +
          Math.round((0.5 - n.profile.remodel) * 12); // aggregate timing shift
      if (e < paveYear) {
        surface = pick(n.seed, 'drive-ribbon',
          [['ribbon-concrete', 38], ['gravel', 42], ['concrete', 12], ['dirt', 8]]);
      } else {
        surface = pick(n.seed, 'drive-paved',
          [['concrete', 68], ['asphalt', 24], ['gravel', 8]]);
      }
    }
    var width = (garage === 'attached' && e >= 1970) || y >= 1975 ? 'double'
      : surface === 'none' ? 'none' : 'single';
    return { exists: true, surface: surface, garage: garage, widthClass: width };
  }

  // ---------- additions / yard (context; footprint is present-day) ----------
  function additionFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    if (!n.exists) return { exists: false };
    var y = n.yearBuilt, e = n.eraYear;
    var rear = false, rearYear = null, dormer = false, dormerYear = null;
    if (y < 1975 && rand(n.seed, 'rear-addition') < 0.42) {
      rearYear = randRange(n.seed, 'rear-addition-yr',
                           Math.max(y + 15, 1945), 2015);
      rear = e >= rearYear;
    }
    if ((n.archetype === 'cape' || n.archetype === 'bungalow') &&
        rand(n.seed, 'dormer-add') < 0.4) {
      dormerYear = randRange(n.seed, 'dormer-add-yr', Math.max(y + 10, 1950), 2005);
      dormer = e >= dormerYear;
    }
    return { exists: true, rearAddition: rear, rearAdditionYear: rearYear,
             dormerAdded: dormer, dormerYear: dormerYear,
             note: 'present-day footprint already includes additions; ' +
                   'era massing rollback is not modeled' };
  }
  function yardFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    var e = n.eraYear;
    // Street-tree waves (existing eraLandscape gates counts; this names
    // the species story): elm planting 1880s-1930s, DED loss in Michigan
    // 1950s-70s, diverse replanting (maple/linden/honeylocust), ash loss
    // to emerald ash borer 2000s-10s.
    var streetTree = e < 1870 ? 'sparse-native'
      : e < 1955 ? 'american-elm-dominant'
      : e < 1985 ? 'elm-loss-replanting'
      : e < 2015 ? 'maple-linden-honeylocust' : 'diverse-replanting';
    return {
      exists: n.exists, streetTree: streetTree,
      lawn: e < 1900 ? 'mixed-yard-garden' : e < 1945 ? 'lawn+flowerbeds'
        : 'manicured-lawn',
      foundationShrubs: e >= 1950 && rand(n.seed, 'shrubs') < 0.7,
      vegetableGarden: e < 1946 && rand(n.seed, 'victory-garden') < (e >= 1942 ? 0.55 : 0.35)
    };
  }

  // ---------- tiers ----------
  // building: {yearBuilt|year, side, kind, archetype, hero,
  //            measuredFacade, roofColorMeasured}
  function tierFor(building) {
    var bld = building || {};
    var year = bld.yearBuilt != null ? bld.yearBuilt : bld.year;
    var kind = bld.kind || 'house';
    var residential = kind === 'house' || kind === 'detached' || kind === 'terrace';
    if (bld.hero || bld.measuredFacade) {
      return { tier: 'measured', appearanceTier: 'measured',
               reasons: ['hand-surveyed hero / measured facade source'] };
    }
    var reasons = [];
    var tier;
    if (residential && year) {
      tier = 'derived';
      reasons.push('year-built known (SEMCOG west); archetype from year+footprint');
    } else if (residential) {
      tier = 'estimated';
      reasons.push('no year-built in open data (east side / unknown); ' +
                   'archetype from shape/height only');
    } else {
      tier = 'estimated';
      reasons.push('non-residential kind; era appearance not modeled per-home');
    }
    reasons.push('wall color/material/porch/windows are era-distribution ' +
                 'estimates — no measured facade dataset exists in bulk');
    if (bld.neighborhoodProfile) {
      reasons.push('census-aggregate neighborhood profile weights upkeep/' +
                   'remodel timing only; it does not upgrade this tier ' +
                   'and carries no individual or political inference');
    }
    return {
      tier: tier, appearanceTier: 'estimated',
      roofColorTier: bld.roofColorMeasured ? 'measured' : 'estimated',
      reasons: reasons
    };
  }

  // ---------- combined snapshot ----------
  function detailFor(a, b, c, d) {
    var n = norm(a, b, c, d);
    var base = { exists: n.exists, yearBuilt: n.yearBuilt,
                 eraYear: n.eraYear, archetype: n.archetype,
                 side: n.side === 1 ? 'east' : 'west',
                 estimatedYearBuilt: n.estimatedYear };
    if (!n.exists) return base;
    var args = [n.yearBuilt, n.eraYear, n.seed,
                { archetype: n.archetype, side: n.side,
                  neighborhoodProfile: n.profile }];
    base.palette = paletteFor.apply(null, args);
    base.siding = sidingFor.apply(null, args);
    base.porch = porchState.apply(null, args);
    base.windows = windowStyle.apply(null, args);
    base.fence = fenceFor.apply(null, args);
    base.driveway = drivewayFor.apply(null, args);
    base.addition = additionFor.apply(null, args);
    base.yard = yardFor.apply(null, args);
    return base;
  }

  var LISTING_REFERENCE = {
    sampled: '2026-12-24', listingsReviewed: 42,
    scope: 'Port Huron + Sarnia public listing descriptions/photo summaries',
    basis: 'aggregate archetype patterns only; no address-level replication',
    confidence: 'estimated (listing sample is sale-biased, not a census)'
  };
  var api = {
    version: '1.1.0', LISTING_REFERENCE: LISTING_REFERENCE,
    paletteFor: paletteFor, sidingFor: sidingFor, porchState: porchState,
    windowStyle: windowStyle, fenceFor: fenceFor, drivewayFor: drivewayFor,
    roofFor: roofFor, additionFor: additionFor, yardFor: yardFor,
    detailFor: detailFor, tierFor: tierFor, seedFromCoords: seedFromCoords,
    _rand: rand // exposed for coordinator tests only
  };
  global.PHTMHomesEra = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------- node self-test / sample table ----------
  if (typeof process !== 'undefined' && process.argv &&
      /homes-era\.js$/.test(process.argv[1] || '')) {
    var samples = [
      { label: '1913 Foursquare (seed fs1913-18)', yearBuilt: 1913,
        seed: 'fs1913-18', archetype: 'foursquare', side: 0 },
      { label: '1955 Ranch (seed ranch1955-8)', yearBuilt: 1955,
        seed: 'ranch1955-8', archetype: 'ranch', side: 0 },
      { label: '1892 Queen Anne, Sarnia (seed qa1892-1)', yearBuilt: 1892,
        seed: 'qa1892-1', archetype: 'queen-anne', side: 1 }
    ];
    samples.forEach(function (s) {
      console.log('\n' + s.label);
      console.log('era   wall     trim     roof     siding             porch          windows                fence          driveway');
      [1900, 1930, 1960, 2026].forEach(function (era) {
        var d = detailFor(s.yearBuilt, era, s.seed,
                          { archetype: s.archetype, side: s.side });
        if (!d.exists) { console.log(era + '  — not built yet —'); return; }
        function pad(x, w) { x = String(x); while (x.length < w) x += ' '; return x; }
        console.log(
          era + '  ' + pad(d.palette.wallHex, 9) + pad(d.palette.trimHex, 9) +
          pad(d.palette.roofHex, 9) + pad(d.siding.material, 19) +
          pad(d.porch.state, 15) + pad(d.windows.style, 23) +
          pad(d.fence.type, 15) + d.driveway.surface + '/' + d.driveway.garage);
      });
    });
    console.log('\ntierFor west 1913 house:', JSON.stringify(tierFor({ yearBuilt: 1913, side: 0, kind: 'house' }).tier),
                '| east unknown-year:', JSON.stringify(tierFor({ yearBuilt: 0, side: 1, kind: 'house' }).tier),
                '| hero:', JSON.stringify(tierFor({ hero: true }).tier));
    // determinism check
    var p1 = JSON.stringify(paletteFor(1913, 1960, 'fs1913-18', { archetype: 'foursquare' }));
    var p2 = JSON.stringify(paletteFor(1913, 1960, 'fs1913-18', { archetype: 'foursquare' }));
    console.log('deterministic:', p1 === p2);
  }
})(typeof window !== 'undefined' ? window : globalThis);
