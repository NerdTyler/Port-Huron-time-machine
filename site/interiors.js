/* Port Huron Time Machine — enterable era interiors (Phase 1, lane D).
 *
 * the maintainer 2026-12-23: "go inside the home and see how it looks like for each
 * era roughly (some people keep their style even as they age)" +
 * "basements included?" — yes: era basement included.
 *
 * HONEST LABEL: ROUGH / ESTIMATED. No per-home measured interiors exist in
 * the data. Every interior is a seeded archetype reconstruction: plan from
 * the house type, systems (heat/light/plumbing/appliances) from national
 * adoption timelines, decor from a seeded household style-persistence
 * model. See ../research-era-interiors.md. Never present as a specific
 * family's actual rooms.
 *
 * Usage (coordinator wires in index.html; this file edits nothing there):
 *   <script src="interiors.js"></script>   (after THREE)
 *   var g = window.PHTMInteriors.buildInterior({
 *     archetype: 'foursquare',   // index.html archetypeOf() names + aliases
 *     yearBuilt: 1913, eraYear: 1950, seed: 1515,
 *     footprint: { w: 10.0, d: 12.4 }, stories: 2 });
 *   // Origin = front-door threshold, floor y=0, +Z into the house,
 *   // x across the facade. Place g at the door's world position with
 *   // rotation.y facing INTO the house; spawn just inside (userData.spawn).
 *   scene.add(g); // ONE interior at a time; dispose on exit/era change.
 *   g.userData: { rooms, items, styleYear, systemsYear, profile, bounds,
 *                 spawn, doorAnchor, stairZones, triCount, label }
 *
 * Educated-guess inputs (the maintainer 2026-12-23): opts.neighborhoodProfile may
 * carry AGGREGATE census-style weights ONLY — {incomeTier, tenure,
 * householdSize, ageStructure, occupationMix} at tract/block/precinct
 * level. Whitelist-enforced below: names, addresses, voter-file fields and
 * any individual political data are never read, inferred, labeled, or
 * shipped. Voting data, if ever used, is aggregate precinct character
 * only and must not enter this API as a household trait. See research doc.
 * Helpers: effectiveStyleYear(seed, eraYear[, yearBuilt[, neighborhood]]),
 * householdProfile(seed), describeInterior(opts) (metadata, no THREE),
 * doorAnchor(optsOrGroup), createEnterState/enterInterior/exitInterior,
 * clampToInterior(group, pos), floorYAt(group, x, z, currentY),
 * disposeInterior(group).
 *
 * Perf: all geometry merged into one BufferGeometry per material color
 * (~20-30 meshes, well under 8k tris). No imports, no textures, no lights
 * (emissive window/screen/lamp insets read under the host's hemi+sun;
 * coordinator may add one PointLight inside at night — see research doc).
 * Original procedural geometry only. CC0/MIT asset intent (the maintainer law).
 */
(function () {
  'use strict';

  /* ---------------- seeded randomness ---------------- */
  function hashSeed(seed) {
    if (typeof seed === 'number' && isFinite(seed)) return (seed >>> 0) || 1;
    var s = String(seed == null ? 'port-huron' : seed), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) || 1;
  }
  function rand(seed, salt) { /* deterministic 0..1 per (seed, salt) */
    var h = hashSeed(seed) ^ hashSeed(salt);
    h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13;
    h = Math.imul(h, 3266489917); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------------- style-persistence model (estimated) ----------------
   * the maintainer: "some people keep their style even as they age."
   * Each home is seeded into a household type with a remodel interval.
   * Decor/furniture/wallpaper are dated to the last remodel <= eraYear;
   * systems/appliances lag less (people keep the sofa, still buy a TV).
   * Distribution is an ESTIMATE, not measured data:
   *   keeper  18%  remodel every 38-55 yr (style can lag decades)
   *   gradual 52%  remodel every 16-24 yr
   *   updater 30%  remodel every  8-13 yr                          */
  /* Aggregate-only neighborhood weights. WHITELIST: only the five fields
   * below are read; anything else on the object (names, voter/political
   * fields, addresses) is ignored by construction. Defaults are neutral
   * so behavior without aggregate data is unchanged. */
  function neighborhoodWeights(np) {
    var w = { supplied: !!np, income: 0, owner: 0, householdSize: 3.2,
      older: 0, manual: 0, professional: 0, summary: 'default neighborhood profile' };
    if (!np || typeof np !== 'object') return w;
    var inc = np.incomeTier;
    w.income = inc === 'low' || inc === 1 ? -1 : inc === 'high' || inc === 3 ? 1 : 0;
    var ten = np.tenure;
    w.owner = ten === 'owner' ? 1 : ten === 'renter' ? -1 :
      (typeof ten === 'number' ? clamp((ten - 0.5) * 2, -1, 1) :
      (typeof np.ownerShare === 'number' ? clamp((np.ownerShare - 0.5) * 2, -1, 1) : 0));
    if (typeof np.householdSize === 'number')
      w.householdSize = clamp(np.householdSize, 1, 8);
    var age = np.ageStructure;
    w.older = age === 'older' ? 1 : age === 'young' ? -1 :
      (typeof age === 'number' ? clamp((age - 38) / 14, -1, 1) :
      (typeof np.medianAge === 'number' ? clamp((np.medianAge - 38) / 14, -1, 1) : 0));
    var occ = np.occupationMix;
    if (typeof occ === 'string') {
      w.manual = /manual|industrial|factory|trade/i.test(occ) ? 1 : 0;
      w.professional = /professional|clerical|office/i.test(occ) ? 1 : 0;
    } else if (occ && typeof occ === 'object') {
      w.manual = clamp(occ.manual || occ.industrial || 0, 0, 1);
      w.professional = clamp(occ.professional || occ.clerical || 0, 0, 1);
    }
    w.summary = 'neighborhood aggregate (income ' +
      (w.income < 0 ? 'lower' : w.income > 0 ? 'higher' : 'middle') + ', ' +
      (w.owner > 0.25 ? 'mostly owner-occupied' : w.owner < -0.25 ?
        'mostly renter-occupied' : 'mixed tenure') + ', household ~' +
      w.householdSize.toFixed(1) + ', ' +
      (w.older > 0.25 ? 'older age structure' : w.older < -0.25 ?
        'younger age structure' : 'mixed age structure') +
      (w.manual > 0.4 ? ', manual/industrial occupation mix' :
       w.professional > 0.4 ? ', professional/clerical occupation mix' : '') +
      '; aggregate census-style inputs, no household records)';
    return w;
  }
  function householdProfile(seed, neighborhoodProfile) {
    var w = neighborhoodWeights(neighborhoodProfile);
    /* Older / lower-income / renter neighborhoods: more style-keepers.
     * Higher-income / younger / owner: faster remodel cycles. Estimated. */
    var keeperP = clamp(0.18 + 0.10 * Math.max(0, w.older) +
      0.08 * Math.max(0, -w.income) + 0.05 * Math.max(0, -w.owner) +
      0.03 * w.manual - 0.08 * Math.max(0, w.income) -
      0.06 * Math.max(0, -w.older) - 0.04 * w.professional, 0.03, 0.45);
    var updaterP = clamp(0.30 + 0.10 * Math.max(0, w.income) +
      0.06 * Math.max(0, -w.older) + 0.04 * w.professional -
      0.06 * Math.max(0, -w.income) - 0.05 * Math.max(0, w.older), 0.08, 0.55);
    var r = rand(seed, 'profile-type'), type, interval;
    if (r < keeperP) { type = 'keeper'; interval = 38 + Math.floor(rand(seed, 'interval') * 18); }
    else if (r > 1 - updaterP) { type = 'updater'; interval = 8 + Math.floor(rand(seed, 'interval') * 6); }
    else { type = 'gradual'; interval = 16 + Math.floor(rand(seed, 'interval') * 9); }
    var mult = (1 - 0.20 * w.income) * (1 + 0.22 * Math.max(0, w.older) -
      0.13 * Math.max(0, -w.older)) * (1 - 0.08 * w.owner);
    interval = Math.max(6, Math.round(interval * mult));
    return { type: type, remodelIntervalYears: interval, estimated: true,
      keeperProbability: Math.round(keeperP * 100) / 100 };
  }
  function effectiveStyleYear(seed, eraYear, yearBuilt, neighborhoodProfile) {
    var era = clamp(Math.round(eraYear || 2026), 1850, 2026);
    var built = yearBuilt ? clamp(Math.round(yearBuilt), 1750, 2026) : 1850;
    if (era <= built) return era;
    var p = householdProfile(seed, neighborhoodProfile), style = built;
    for (var k = 1; k < 40; k++) {
      var jitter = Math.round((rand(seed, 'remodel-' + k) - 0.5) * 6);
      var remodel = built + k * p.remodelIntervalYears + jitter;
      if (remodel > era) break;
      style = Math.max(style, remodel);
    }
    return Math.min(style, era);
  }
  function systemsYear(seed, eraYear, yearBuilt, neighborhoodProfile) {
    var era = clamp(Math.round(eraYear || 2026), 1850, 2026);
    var lag = era - effectiveStyleYear(seed, era, yearBuilt, neighborhoodProfile);
    return era - Math.min(15, Math.round(lag * 0.35));
  }

  /* ---------------- archetypes ---------------- */
  var ARCH = {
    'foursquare':   { w: 9.6,  d: 10.4, stories: 2, doorFrac: 0.72 },
    'bungalow':     { w: 8.6,  d: 11.0, stories: 1, doorFrac: 0.50 },
    'craftsman':    { alias: 'bungalow' },
    'colonial':     { w: 10.4, d: 8.6,  stories: 2, doorFrac: 0.50 },
    'cape':         { w: 9.2,  d: 7.6,  stories: 1.5, doorFrac: 0.50 },
    'cape-cod':     { alias: 'cape' },
    'ranch':        { w: 13.4, d: 8.8,  stories: 1, doorFrac: 0.50 },
    'split':        { w: 11.0, d: 9.0,  stories: 2, doorFrac: 0.35 },
    'split-level':  { alias: 'split' },
    'queen-anne':   { w: 9.4,  d: 12.0, stories: 2, doorFrac: 0.72 },
    'gable-front':  { w: 7.4,  d: 11.4, stories: 2, doorFrac: 0.72 },
    'modern':       { w: 12.0, d: 10.0, stories: 2, doorFrac: 0.50 }
  };
  function normArch(a) {
    a = String(a || 'foursquare').toLowerCase().replace(/[\s_]+/g, '-');
    if (ARCH[a] && ARCH[a].alias) a = ARCH[a].alias;
    return ARCH[a] ? a : 'foursquare';
  }
  function normalize(opts) {
    opts = opts || {};
    var arch = normArch(opts.archetype), A = ARCH[arch];
    var era = clamp(Math.round(opts.eraYear == null ? 2026 : opts.eraYear), 1850, 2026);
    var built = opts.yearBuilt ? clamp(Math.round(opts.yearBuilt), 1750, 2026) : null;
    var fp = opts.footprint || {};
    var w = clamp(fp.w || A.w, 6, 17), d = clamp(fp.d || A.d, 6.5, 18);
    var stories = opts.stories == null ? A.stories : clamp(opts.stories, 1, 4);
    var seed = opts.seed == null ? (arch + '-' + (built || era)) : opts.seed;
    var neigh = neighborhoodWeights(opts.neighborhoodProfile);
    var style = effectiveStyleYear(seed, era, built, opts.neighborhoodProfile);
    return {
      archetype: arch, eraYear: era, yearBuilt: built, seed: seed,
      w: w, d: d, stories: stories, doorHx: w * A.doorFrac,
      styleYear: style,
      systemsYear: systemsYear(seed, era, built, opts.neighborhoodProfile),
      profile: householdProfile(seed, opts.neighborhoodProfile),
      depthRooms: opts.depthRooms || null,
      neighborhood: neigh,
      furnishingLevel: neigh.income < 0 ? 'sparse' :
        neigh.income > 0 ? 'comfortable' : 'standard',
      crowded: neigh.householdSize >= 5,
      notYetBuilt: built != null && era < built
    };
  }

  /* Era adoption thresholds (seeded per home; national timelines in doc). */
  function decisions(o) {
    var s = o.seed, built = o.yearBuilt, era = o.eraYear;
    /* Aggregate income/tenure shifts adoption timing (estimated):
       higher-income/owner areas adopt earlier; lower-income/renter later. */
    var adoptShift = Math.round(-6 * o.neighborhood.income -
      3 * o.neighborhood.owner);
    function yr(salt, a, b) {
      return Math.round(lerp(a, b, rand(s, salt))) + adoptShift;
    }
    var bathYear = built && built >= 1935 ? built
      : (built && built >= 1905 && rand(s, 'bath-built') < 0.60) ? built
      : Math.max(built || 0, yr('bath', 1918, 1950));
    var electricYear = built && built >= 1930 ? built : Math.max(built || 0, yr('electric', 1906, 1931));
    var centralYear = built && built >= 1900 &&
      (o.archetype === 'foursquare' || o.archetype === 'colonial') ? built
      : yr('central-heat', 1900, 1936);
    var basementKind = built && built < 1880 ? 'root-cellar'
      : ((o.archetype === 'ranch' || o.archetype === 'modern') &&
         built && built > 1950 && rand(s, 'crawl') < 0.20) ? 'crawlspace' : 'full';
    return {
      bathYear: bathYear, hasBath: era >= bathYear,
      electricYear: electricYear, hasElectric: era >= electricYear,
      gasLight: era >= 1890 && era < electricYear && rand(s, 'gaslight') < 0.55,
      centralYear: centralYear, hasCentralHeat: era >= centralYear && basementKind === 'full',
      furnaceFuel: era < yr('oil-convert', 1942, 1962) ? 'coal'
        : (rand(s, 'gas-vs-oil') < 0.6 ? 'gas' : 'oil'),
      forcedAirYear: yr('forced-air', 1955, 1982),
      rangeFuel: era < yr('gas-range', 1915, 1940) ? (era < 1900 ? 'wood' : 'coal')
        : (era > 1960 && rand(s, 'electric-range') < 0.45 ? 'electric' : 'gas'),
      fridgeYear: yr('fridge', 1928, 1948),
      radioYear: yr('radio', 1923, 1936),
      tvYear: yr('tv', 1950, 1962),
      basementKind: basementKind,
      basementCeil: basementKind !== 'full' ? 1.15
        : (built && built < 1930 ? 1.98 : built && built < 1960 ? 2.16 : 2.36),
      basementWall: built && built < 1920 ? 'stone/rubble (Michigan basement)'
        : built && built < 1960 ? 'concrete block' : 'poured concrete',
      recRoom: basementKind === 'full' && era >= 1962 && rand(s, 'rec-room') <
        (era >= 2020 ? 0.68 : era >= 1990 ? 0.64 : 0.55), /* listing-refined: finished lower levels are the norm in modern sale stock (sale-biased) */
      freezer: basementKind === 'full' && era >= 1952 && rand(s, 'freezer') < 0.60,
      workbench: basementKind === 'full' && era >= 1930 && rand(s, 'workbench') < 0.70,
      canning: basementKind !== 'crawlspace' && era >= 1900 &&
        (era <= 1970 || o.styleYear <= 1965),
      cistern: basementKind !== 'crawlspace' && era < 1935 &&
        (!built || built < 1925),
      coalBin: basementKind === 'full' && era >= centralYear &&
        (era < 1965 || o.styleYear < 1960)
    };
  }

  /* Decade decor palette, keyed to STYLE year (persistence shows here). */
  function palette(styleYear, seed) {
    var v = Math.floor(rand(seed, 'palette') * 4), P;
    if (styleYear < 1900) P = [{ wall: 0x5d6b52, accent: 0x6e3b3b, sofa: 0x6e3b3b, curtain: 0x8a6d3b },
                               { wall: 0x74604a, accent: 0x44586b, sofa: 0x44586b, curtain: 0x6e3b3b }];
    else if (styleYear < 1920) P = [{ wall: 0xb9bfa4, accent: 0x8a9a7b, sofa: 0x7a5c42, curtain: 0xe4dcc4 },
                                    { wall: 0xd8cdb4, accent: 0xa88f6a, sofa: 0x5d6b52, curtain: 0xcabfa4 }];
    else if (styleYear < 1940) P = [{ wall: 0xdcc9b8, accent: 0xb08a7a, sofa: 0x8a6a72, curtain: 0xe8dcc8 },
                                    { wall: 0xc4cdb4, accent: 0x7a8a6a, sofa: 0x6a5a4a, curtain: 0xdcc9a8 }];
    else if (styleYear < 1955) P = [{ wall: 0xe6d9a8, accent: 0x9ab8c4, sofa: 0x7a8a9a, curtain: 0xf0e6cc },
                                    { wall: 0xd4e2dc, accent: 0xe0b8a8, sofa: 0xa87a6a, curtain: 0xece2c8 }];
    else if (styleYear < 1968) P = [{ wall: 0xe8c8c4, accent: 0x8fc4c0, sofa: 0x6aa8a4, curtain: 0xf2e4d8 },
                                    { wall: 0xd8d8d2, accent: 0xc46a5a, sofa: 0x9a9a92, curtain: 0xe8d8b8 }];
    else if (styleYear < 1982) P = [{ wall: 0xc8b078, accent: 0x8a9a4a, sofa: 0xb87838, curtain: 0xe0c898 },
                                    { wall: 0xa88a68, accent: 0x6a7a3a, sofa: 0x7a8a3a, curtain: 0xd8b878 }];
    else if (styleYear < 1996) P = [{ wall: 0xd8c4cc, accent: 0x8aa4b8, sofa: 0xb89aa8, curtain: 0xece2e4 },
                                    { wall: 0xe2ddd2, accent: 0x4a6a52, sofa: 0x7a8a7a, curtain: 0xdcc9b8 }];
    else if (styleYear < 2010) P = [{ wall: 0xe0d4bc, accent: 0xa8b09a, sofa: 0xa89880, curtain: 0xefe8da },
                                    { wall: 0xdcd2c2, accent: 0x9a7a5c, sofa: 0x8a7a68, curtain: 0xe8e0d0 }];
    else P = [{ wall: 0xe8eaea, accent: 0x9aa4a8, sofa: 0x7e868c, curtain: 0xf2f2ee },
              { wall: 0xefe9e0, accent: 0xb8a88e, sofa: 0xa49a8c, curtain: 0xf6f2ea },
              { wall: 0xdfe6ea, accent: 0x7e97a8, sofa: 0x8a9296, curtain: 0xf4f6f6 },
              { wall: 0xe6e8dc, accent: 0x8a9a7b, sofa: 0x9a9488, curtain: 0xf6f2ea }];
    var p = P[v % P.length];
    return { wall: p.wall, accent: p.accent, sofa: p.sofa, curtain: p.curtain,
      trim: styleYear < 1940 ? 0x6a4e34 : 0xece8de,
      wood: styleYear < 1940 ? 0x8a6a48 : 0xa8825c,
      woodDark: 0x5c4430, kitchenWall: styleYear < 1955 ? 0xe8e2cc :
        styleYear < 1982 ? 0xd8c078 : 0xece8e0,
      bathTile: styleYear < 1940 ? 0xe8ece8 : styleYear < 1982 ? 0xa8c8c4 : 0xdfe4e2 };
  }

  /* Floorplan archetype variants — the maintainer 2026-12-24 12:19 EST:
   * "Gather floor plans from the realtor photos too to use for similar
   * types of buildjngs with some variations". Harvested AGGREGATE from
   * listing photo/descriptions (42-listing sample + exterior sample):
   * recurring layout types per build type, anonymized and detached
   * from addresses. NO address-linked plan is stored or assigned.
   * Variations seeded per home; gaps filled by build-type logic. */
  var PLAN_VARIANTS = {
    'foursquare': ['four-room-classic', 'four-room-mirrored', 'open-kitchen-modern'],
    'bungalow': ['side-hall-bedrooms', 'mirrored', 'open-living-dining'],
    'colonial': ['center-hall', 'mirrored', 'family-room-rear'],
    'cape': ['dormer-bedroom', 'mirrored', 'kitchen-dining-open'],
    'ranch': ['bedrooms-wing', 'mirrored', 'primary-ensuite-modern', 'open-great-room'],
    'split': ['levels-classic', 'mirrored', 'family-lower'],
    'queen-anne': ['parlor-suite', 'mirrored', 'converted-duplex-era'],
    'gable-front': ['front-parlor', 'mirrored', 'rear-kitchen-addition'],
    'modern': ['open-great-room', 'mirrored', 'primary-suite-wing']
  };
  function planVariant(o) {
    var list = PLAN_VARIANTS[o.archetype] || PLAN_VARIANTS.foursquare;
    /* modern-only variants need a modern style year */
    var pool = list.filter(function (v) {
      return !/modern|ensuite|great-room/.test(v) || o.styleYear >= 1990;
    });
    if (!pool.length) pool = [list[0]];
    return pool[Math.floor(rand(o.seed, 'plan-variant') * pool.length)];
  }

  /* ---------------- floor plans (house coords: hx 0..w, hz 0..d) ------- */
  var CEIL = 2.62, UPPER_Y = 2.78;
  function room(id, label, level, x0, z0, x1, z1, y, ceil) {
    return { id: id, label: label, level: level, x0: x0, z0: z0, x1: x1, z1: z1,
             floorY: y, ceilH: ceil || CEIL, items: [] };
  }
  function planRooms(o, dec) {
    var w = o.w, d = o.d, rooms = [], two = o.stories >= 1.75,
        partialUpper = o.stories >= 1.25 && o.stories < 1.75,
        third = o.stories >= 2.75, partialThird = o.stories >= 2.25 && o.stories < 2.75;
    var parlor = o.eraYear < 1920 ? 'Parlor' : 'Living room';
    var mx = w * 0.52, mz = d * 0.50;
    if (o.archetype === 'bungalow') {
      rooms.push(room('living', parlor, 0, 0, 0, w * 0.58, d * 0.46, 0));
      rooms.push(room('dining', 'Dining room', 0, 0, d * 0.46, w * 0.58, d * 0.74, 0));
      rooms.push(room('kitchen', 'Kitchen', 0, 0, d * 0.74, w * 0.58, d, 0));
      rooms.push(room('bedroom', 'Bedroom', 0, w * 0.58, 0, w, d * 0.42, 0));
      if (dec.hasBath) rooms.push(room('bath', 'Bathroom', 0, w * 0.58, d * 0.42, w, d * 0.66, 0));
      rooms.push(room('bedroom2', dec.hasBath ? 'Bedroom 2' : 'Bedroom 2 (washstand, privy outside)',
        0, w * 0.58, dec.hasBath ? d * 0.66 : d * 0.42, w, d, 0));
    } else if (o.archetype === 'ranch' || o.archetype === 'modern' && !two) {
      var open = o.archetype === 'modern' || o.styleYear >= 1990;
      rooms.push(room('living', open ? 'Living room (open plan)' : parlor, 0, 0, 0, w * 0.42, d * 0.62, 0));
      rooms.push(room('dining', 'Dining room', 0, 0, d * 0.62, w * 0.42, d, 0));
      rooms.push(room('kitchen', 'Kitchen', 0, w * 0.42, d * 0.40, w * 0.68, d, 0));
      rooms.push(room('hall', 'Hall', 0, w * 0.42, 0, w * 0.68, d * 0.40, 0));
      rooms.push(room('bedroom', 'Bedroom', 0, w * 0.68, 0, w, d * 0.52, 0));
      if (dec.hasBath) rooms.push(room('bath', 'Bathroom', 0, w * 0.68, d * 0.52, w, d * 0.76, 0));
      rooms.push(room('bedroom2', 'Bedroom 2', 0, w * 0.68, dec.hasBath ? d * 0.76 : d * 0.52, w, d, 0));
    } else if (o.archetype === 'cape') {
      rooms.push(room('living', parlor, 0, 0, 0, w * 0.54, d * 0.56, 0));
      rooms.push(room('kitchen', 'Kitchen / dining', 0, w * 0.54, 0, w, d * 0.56, 0));
      rooms.push(room('bedroom', 'Bedroom', 0, 0, d * 0.56, w * 0.54, d, 0));
      if (dec.hasBath) rooms.push(room('bath', 'Bathroom', 0, w * 0.54, d * 0.56, w, d * 0.80, 0));
      rooms.push(room('dining', 'Dining nook', 0, w * 0.54, dec.hasBath ? d * 0.80 : d * 0.56, w, d, 0));
      if (o.stories >= 1.25) rooms.push(room('bedroom2', 'Bedroom 2 (under roof, dormer)',
        1, w * 0.16, d * 0.14, w * 0.84, d * 0.86, UPPER_Y, 2.25));
    } else { /* foursquare / colonial / queen-anne / gable-front / split / modern 2st */
      if (o.archetype === 'colonial') {
        rooms.push(room('living', parlor, 0, 0, 0, w * 0.40, mz, 0));
        rooms.push(room('dining', 'Dining room', 0, w * 0.60, 0, w, mz, 0));
        rooms.push(room('hall', 'Center hall & stair', 0, w * 0.40, 0, w * 0.60, d, 0));
        rooms.push(room('bedroom', 'Den / bedroom', 0, 0, mz, w * 0.40, d, 0));
        rooms.push(room('kitchen', 'Kitchen', 0, w * 0.60, mz, w, d, 0));
      } else { /* four-room square plan: entry/stair, parlor, dining, kitchen */
        rooms.push(room('living', parlor, 0, 0, 0, mx, mz, 0));
        rooms.push(room('hall', 'Entry hall & stair', 0, mx, 0, w, mz, 0));
        rooms.push(room('dining', 'Dining room', 0, 0, mz, mx, d, 0));
        rooms.push(room('kitchen', 'Kitchen', 0, mx, mz, w, d, 0));
      }
      if (two) {
        rooms.push(room('bedroom', 'Bedroom', 1, 0, 0, mx, mz, UPPER_Y));
        rooms.push(room('landing', 'Landing & stair', 1, mx, 0, w, mz, UPPER_Y));
        rooms.push(room('bedroom2', 'Bedroom 2', 1, 0, mz, mx, d, UPPER_Y));
        if (dec.hasBath) rooms.push(room('bath', 'Bathroom (above kitchen)', 1, mx, mz, w, d, UPPER_Y));
        else rooms.push(room('bedroom3', 'Bedroom 3 (washstand, privy outside)', 1, mx, mz, w, d, UPPER_Y));
      } else {
        rooms.push(room('bedroom', 'Bedroom', 0, 0, mz, mx, d, 0));
      }
      if (partialUpper && o.archetype !== 'cape') {
        rooms.push(room('bedroom2', 'Bedroom 2 (partial upper storey, under roof)',
          1, w * 0.14, d * 0.12, w * 0.86, d * 0.88, UPPER_Y, 2.25));
        if (dec.hasBath) rooms.push(room('bath', 'Bathroom (partial upper storey)',
          1, w * 0.62, d * 0.60, w * 0.86, d * 0.88, UPPER_Y, 2.25));
      }
      if (two && (third || partialThird)) {
        var ty = UPPER_Y + 2.78, tlabel = third ? 'third storey' : 'partial third storey, under roof';
        rooms.push(room('bedroom3', 'Bedroom 3 (' + tlabel + ')',
          2, w * 0.10, d * 0.10, w * 0.58, d * 0.62, ty, 2.4));
        rooms.push(room('landing2', 'Landing (' + tlabel + ')',
          2, w * 0.58, d * 0.10, w * 0.90, d * 0.62, ty, 2.4));
        if (dec.hasBath) rooms.push(room('bath2', 'Bathroom 2 (' + tlabel + ')',
          2, w * 0.10, d * 0.62, w * 0.58, d * 0.90, ty, 2.4));
      }
    }
    /* plan variant transforms (anonymized archetype variations) */
    o.planVariant = planVariant(o);
    if (o.planVariant === 'mirrored' || /mirrored/.test(o.planVariant)) {
      rooms.forEach(function (r) {
        var x0 = w - r.x1, x1 = w - r.x0; r.x0 = x0; r.x1 = x1;
      });
    }
    if (/open/.test(o.planVariant)) {
      rooms.forEach(function (r) {
        if (r.id === 'dining') r.label = 'Dining (open to kitchen/living, modern variant)';
        if (r.id === 'living' && o.styleYear >= 1990) r.label = 'Great room (open plan variant)';
      });
    }
    if (/ensuite|primary-suite/.test(o.planVariant) && dec.hasBath) {
      rooms.forEach(function (r) {
        if (r.id === 'bath') r.label = 'Primary ensuite bath (modern variant)';
      });
    }
    if (/family/.test(o.planVariant)) {
      rooms.forEach(function (r) {
        if (r.id === 'dining') r.label = 'Family / dining room (variant)';
      });
    }
    if (partialUpper && (o.archetype === 'bungalow' || o.archetype === 'ranch' ||
        o.archetype === 'modern')) {
      rooms.push(room('bedroom3', 'Bedroom 3 (partial upper storey, under roof)',
        1, w * 0.18, d * 0.14, w * 0.82, d * 0.86, UPPER_Y, 2.25));
    }
    if ((third || partialThird) && !two) {
      rooms.push(room('bedroom3', 'Bedroom 3 (upper storeys)',
        1, w * 0.14, d * 0.12, w * 0.86, d * 0.88, UPPER_Y, 2.4));
    }
    /* Basement (the maintainer add-on). Full / root cellar / crawlspace. */
    var by = -dec.basementCeil - 0.18;
    if (dec.basementKind === 'root-cellar') {
      rooms.push(room('basement', 'Root cellar (partial, under kitchen)', -1,
        w * 0.34, d * 0.34, w, d, by, dec.basementCeil));
    } else if (dec.basementKind === 'crawlspace') {
      rooms.push(room('basement', 'Crawlspace (no full basement, estimated)', -1,
        0, 0, w, d, by, dec.basementCeil));
    } else if (dec.recRoom) {
      rooms.push(room('recroom', 'Basement rec room (finished, estimated)', -1,
        0, 0, w * 0.54, d, by, dec.basementCeil));
      rooms.push(room('basement', 'Basement (furnace / laundry / storage)', -1,
        w * 0.54, 0, w, d, by, dec.basementCeil));
    } else {
      rooms.push(room('basement', 'Basement (' + dec.basementWall + ')', -1,
        0, 0, w, d, by, dec.basementCeil));
    }
    return rooms;
  }

  /* ---------------- merged geometry batch ---------------- */
  function rotMat(rx, ry, rz) {
    var cx = Math.cos(rx || 0), sx = Math.sin(rx || 0), cy = Math.cos(ry || 0),
        sy = Math.sin(ry || 0), cz = Math.cos(rz || 0), sz = Math.sin(rz || 0);
    return [cy * cz, -cy * sz, sy,
            cx * sz + sx * sy * cz, cx * cz - sx * sy * sz, -sx * cy,
            sx * sz - cx * sy * cz, sx * cz + cx * sy * sz, cx * cy];
  }
  function Batch(doorHx) { this.doorHx = doorHx; this.mats = {}; }
  Batch.prototype.bucket = function (color, emissive) {
    var k = color + '|' + (emissive || 0);
    if (!this.mats[k]) this.mats[k] = { color: color, emissive: emissive || 0,
      pos: [], norm: [], idx: [] };
    return this.mats[k];
  };
  Batch.prototype.quad = function (b, pts, n, m, c) {
    var base = b.pos.length / 3, i, p;
    for (i = 0; i < 4; i++) {
      p = pts[i];
      b.pos.push(c[0] + m[0] * p[0] + m[1] * p[1] + m[2] * p[2] - this.doorHx,
                 c[1] + m[3] * p[0] + m[4] * p[1] + m[5] * p[2],
                 c[2] + m[6] * p[0] + m[7] * p[1] + m[8] * p[2]);
      b.norm.push(m[0] * n[0] + m[1] * n[1] + m[2] * n[2],
                  m[3] * n[0] + m[4] * n[1] + m[5] * n[2],
                  m[6] * n[0] + m[7] * n[1] + m[8] * n[2]);
    }
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  Batch.prototype.tri = function (b, pts, n, m, c) {
    var base = b.pos.length / 3, i, p;
    for (i = 0; i < 3; i++) {
      p = pts[i];
      b.pos.push(c[0] + m[0] * p[0] + m[1] * p[1] + m[2] * p[2] - this.doorHx,
                 c[1] + m[3] * p[0] + m[4] * p[1] + m[5] * p[2],
                 c[2] + m[6] * p[0] + m[7] * p[1] + m[8] * p[2]);
      b.norm.push(m[0] * n[0] + m[1] * n[1] + m[2] * n[2],
                  m[3] * n[0] + m[4] * n[1] + m[5] * n[2],
                  m[6] * n[0] + m[7] * n[1] + m[8] * n[2]);
    }
    b.idx.push(base, base + 1, base + 2);
  };
  /* box centred hx,y,hz (house coords), size w,h,d, euler ry,rx,rz */
  Batch.prototype.box = function (color, hx, y, hz, w, h, d, ry, rx, rz, emissive) {
    var b = this.bucket(color, emissive), m = rotMat(rx, ry, rz), c = [hx, y, hz];
    var x = w / 2, yy = h / 2, z = d / 2;
    this.quad(b, [[-x,-yy,z],[x,-yy,z],[x,yy,z],[-x,yy,z]], [0,0,1], m, c);
    this.quad(b, [[x,-yy,-z],[-x,-yy,-z],[-x,yy,-z],[x,yy,-z]], [0,0,-1], m, c);
    this.quad(b, [[x,-yy,z],[x,-yy,-z],[x,yy,-z],[x,yy,z]], [1,0,0], m, c);
    this.quad(b, [[-x,-yy,-z],[-x,-yy,z],[-x,yy,z],[-x,yy,-z]], [-1,0,0], m, c);
    this.quad(b, [[-x,yy,z],[x,yy,z],[x,yy,-z],[-x,yy,-z]], [0,1,0], m, c);
    this.quad(b, [[-x,-yy,-z],[x,-yy,-z],[x,-yy,z],[-x,-yy,z]], [0,-1,0], m, c);
  };
  Batch.prototype.cyl = function (color, hx, y, hz, rTop, rBot, h, seg, ry, rx, rz, emissive) {
    seg = seg || 8;
    var b = this.bucket(color, emissive), m = rotMat(rx, ry, rz), c = [hx, y, hz];
    for (var i = 0; i < seg; i++) {
      var a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
      var am = (a0 + a1) / 2, n = [Math.cos(am), 0, Math.sin(am)];
      this.quad(b, [[Math.cos(a0)*rBot,-h/2,Math.sin(a0)*rBot],
                    [Math.cos(a1)*rBot,-h/2,Math.sin(a1)*rBot],
                    [Math.cos(a1)*rTop, h/2,Math.sin(a1)*rTop],
                    [Math.cos(a0)*rTop, h/2,Math.sin(a0)*rTop]], n, m, c);
    }
    for (var j = 0; j < seg; j++) {
      var b0 = j / seg * Math.PI * 2, b1 = (j + 1) / seg * Math.PI * 2;
      this.tri(b, [[0,h/2,0],[Math.cos(b0)*rTop,h/2,Math.sin(b0)*rTop],
                    [Math.cos(b1)*rTop,h/2,Math.sin(b1)*rTop]], [0,1,0], m, c);
      this.tri(b, [[0,-h/2,0],[Math.cos(b1)*rBot,-h/2,Math.sin(b1)*rBot],
                    [Math.cos(b0)*rBot,-h/2,Math.sin(b0)*rBot]], [0,-1,0], m, c);
    }
  };

  /* ---------------- build ---------------- */
  function buildPlan(opts) {
    var o = normalize(opts), dec = decisions(o), pal = palette(o.styleYear, o.seed);
    var rooms = planRooms(o, dec);
    var lag = o.eraYear - o.styleYear;
    var label = (o.notYetBuilt ? 'Not yet built in ' + o.eraYear + ' (built ' + o.yearBuilt + ') — '
      : '') + o.archetype + ' interior, ' + o.stories + ' storey' +
      (o.stories === 1 ? '' : 's') + ' + basement, c. ' + o.eraYear +
      (lag >= 12 ? ', style kept from c. ' + o.styleYear + ' (' + o.profile.type +
        ' household, estimated)' : ', style c. ' + o.styleYear) +
      ' — rough reconstruction, estimated';
    var basis = 'Basis: ' + o.archetype + ' archetype plan (' +
      (o.planVariant || 'classic') + ' variant, anonymized listing-' +
      'harvested layout type, detached from any address) + c. ' + o.eraYear +
      ' systems timeline + ' + o.neighborhood.summary +
      ' + seeded household guess (' + o.profile.type + ', style c. ' +
      o.styleYear + ', furnishing ' + o.furnishingLevel +
      (o.crowded ? ', larger household' : '') +
      (o.eraYear >= 2000 ? ' + aggregate listing-reference patterns ' +
        '(42 Port Huron/Sarnia listings sampled 2026-12-24; archetype-level ' +
        'only, no address-level replication)' : '') +
      '). Gaps filled by build-type logic: what makes sense for a ' +
      o.archetype + ' of this era. Confidence: estimated — as close ' +
      'as archetype evidence allows, not this ' +
      "family's actual interior.";
    return { o: o, dec: dec, pal: pal, rooms: rooms, label: label, basis: basis };
  }
  function describeInterior(opts) {
    var p = buildPlan(opts), g = buildGeometry(p, false);
    return { label: p.label, archetype: p.o.archetype, eraYear: p.o.eraYear,
      yearBuilt: p.o.yearBuilt, styleYear: p.o.styleYear,
      systemsYear: p.o.systemsYear, profile: p.o.profile, decisions: p.dec,
      rooms: g.rooms, items: g.items, basis: p.basis, triCount: g.triCount,
      materialCount: g.materialCount, estimated: true };
  }

  function buildGeometry(p, makeMeshes) {
    var o = p.o, dec = p.dec, pal = p.pal, rooms = p.rooms;
    var B = new Batch(o.doorHx), items = [], stairZones = [];
    var byId = {}; rooms.forEach(function (r) { byId[r.id] = r; r.items = []; });
    function item(id, label, roomId, note) {
      var it = { id: id, label: label, room: roomId, note: note || 'estimated' };
      items.push(it); if (byId[roomId]) byId[roomId].items.push(label);
      return it;
    }
    var era = o.eraYear, style = o.styleYear;
    var DARK = 0x2e2a26, BLACK = 0x1c1c1e, WHITE = 0xf2efe6, METAL = 0x8a8d90,
        CHROME = 0xc8ccd0, GLASS = 0xbdd2dc, WARM = 0xffd9a0;

    /* ---- floors, ceilings, wall liners with door/window gaps ---- */
    function floorColor(r) {
      if (r.level < 0) return dec.basementKind === 'crawlspace' ? 0x6a5c4a
        : (o.yearBuilt && o.yearBuilt < 1920 ? 0x8a8478 : 0x9a9a96);
      if (r.id === 'kitchen') return style < 1920 ? pal.wood
        : style < 1975 ? 0xc9b458 : style < 2005 ? 0xb8a888
        : (rand(o.seed, 'modern-kitchen-floor') < 0.62 ? 0x9a7a5c : 0xc9cfcc);
      if (r.id === 'bath') return style < 1940 ? 0xd8dcd4 : style < 1982 ? 0x9fc0ba : 0xc9cfcc;
      if ((r.id === 'living' || r.id.indexOf('bedroom') === 0) &&
          style >= 1955 && style < 2008) return style < 1982 ? 0x9a7a4a : 0xb0a294;
      /* Listing-refined modern: hardwood/wood-look main floors lead;
         bedrooms split wood vs grey/beige carpet. */
      if (r.id.indexOf('bedroom') === 0 && style >= 2010 &&
          rand(o.seed, 'modern-bedroom-carpet') < 0.42) return 0xb8b4ac;
      return pal.wood;
    }
    function wallColor(r) {
      if (r.level < 0) return r.id === 'recroom' ? (style < 1982 ? 0x9a7a58 : 0xd8d2c4)
        : (o.yearBuilt && o.yearBuilt < 1920 ? 0x7d7668 : 0xa9a9a2);
      if (r.id === 'kitchen') return pal.kitchenWall;
      if (r.id === 'bath') return pal.bathTile;
      if (r.id === 'living') return pal.accent;
      return pal.wall;
    }
    /* door gaps on shared boundaries: generous cased openings, no doors
       to animate (museum walk-through); front door gap at doorHx. */
    function gapsFor(r, side) {
      var gaps = [], i, q;
      if (side === 'front' && r.level === 0 && o.doorHx >= r.x0 && o.doorHx <= r.x1)
        gaps.push({ c: o.doorHx, w: 1.0, h: 2.12, sill: 0 });
      for (i = 0; i < rooms.length; i++) {
        q = rooms[i]; if (q === r || q.level !== r.level) continue;
        if (side === 'right' && Math.abs(q.x0 - r.x1) < 0.01) {
          var a = Math.max(r.z0, q.z0), b2 = Math.min(r.z1, q.z1);
          if (b2 - a > 1.2) gaps.push({ c: (a + b2) / 2, w: Math.min(1.5, (b2 - a) * 0.45), h: 2.1, sill: 0 });
        }
        if (side === 'back' && Math.abs(q.z0 - r.z1) < 0.01) {
          var a2 = Math.max(r.x0, q.x0), b3 = Math.min(r.x1, q.x1);
          if (b3 - a2 > 1.2) gaps.push({ c: (a2 + b3) / 2, w: Math.min(1.5, (b3 - a2) * 0.45), h: 2.1, sill: 0 });
        }
      }
      /* windows on exterior sides */
      function win(c) { gaps.push({ c: c, w: 1.05, h: 1.45, sill: 0.85, window: true }); }
      if (r.level >= 0) {
        if (side === 'front' && r.z0 < 0.01) win((r.x0 + r.x1) / 2 + (Math.abs((r.x0 + r.x1) / 2 - o.doorHx) < 1.1 ? 1.5 : 0));
        if (side === 'back' && Math.abs(r.z1 - o.d) < 0.01) win((r.x0 + r.x1) / 2);
        if (side === 'left' && r.x0 < 0.01) win((r.z0 + r.z1) / 2);
        if (side === 'right' && Math.abs(r.x1 - o.w) < 0.01) win((r.z0 + r.z1) / 2);
      } else if (dec.basementKind === 'full' && era >= 1900) {
        if (side === 'front' && r.z0 < 0.01)
          gaps.push({ c: (r.x0 + r.x1) / 2, w: 0.8, h: 0.45, sill: dec.basementCeil - 0.55, window: true });
      }
      return gaps;
    }
    function wallRun(r, side) {
      var horiz = (side === 'front' || side === 'back');
      var from = horiz ? r.x0 : r.z0, to = horiz ? r.x1 : r.z1;
      var at = side === 'front' ? r.z0 : side === 'back' ? r.z1 :
               side === 'left' ? r.x0 : r.x1;
      var inset = 0.055, col = wallColor(r);
      var gaps = gapsFor(r, side).sort(function (a, b) { return a.c - b.c; });
      var segs = [], cur = from;
      gaps.forEach(function (g) {
        var g0 = Math.max(from, g.c - g.w / 2), g1 = Math.min(to, g.c + g.w / 2);
        if (g0 > cur) segs.push([cur, g0, 0, r.ceilH]);
        if (g.sill > 0) segs.push([g0, g1, 0, g.sill]);
        if (g.sill + g.h < r.ceilH) segs.push([g0, g1, g.sill + g.h, r.ceilH]);
        if (g.window) { /* glowing inset + frame + curtains (above grade) */
          var wy = r.floorY + g.sill + g.h / 2;
          if (horiz) {
            B.box(GLASS, g.c, wy, at + (side === 'front' ? -0.03 : 0.03), g.w, g.h, 0.05, 0, 0, 0, 0x33424c);
            B.box(pal.trim, g.c, wy, at + (side === 'front' ? inset : -inset), 0.06, g.h, 0.06);
            if (r.level >= 0 && r.id !== 'bath' && r.id !== 'kitchen' && r.id !== 'landing') { B.box(pal.curtain, g.c - g.w / 2 - 0.12, wy, at + (side === 'front' ? 0.14 : -0.14), 0.22, g.h + 0.25, 0.07);
                                B.box(pal.curtain, g.c + g.w / 2 + 0.12, wy, at + (side === 'front' ? 0.14 : -0.14), 0.22, g.h + 0.25, 0.07); }
          } else {
            B.box(GLASS, at + (side === 'left' ? -0.03 : 0.03), wy, g.c, 0.05, g.h, g.w, 0, 0, 0, 0x33424c);
            B.box(pal.trim, at + (side === 'left' ? inset : -inset), wy, g.c, 0.06, g.h, 0.06);
            if (r.level >= 0 && r.id !== 'bath' && r.id !== 'kitchen' && r.id !== 'landing') { B.box(pal.curtain, at + (side === 'left' ? 0.14 : -0.14), wy, g.c - g.w / 2 - 0.12, 0.07, g.h + 0.25, 0.22);
                                B.box(pal.curtain, at + (side === 'left' ? 0.14 : -0.14), wy, g.c + g.w / 2 + 0.12, 0.07, g.h + 0.25, 0.22); }
          }
        }
        cur = Math.max(cur, g1);
      });
      if (cur < to) segs.push([cur, to, 0, r.ceilH]);
      segs.forEach(function (sg) {
        var len = sg[1] - sg[0], hgt = sg[3] - sg[2];
        if (len < 0.02 || hgt < 0.02) return;
        var mid = (sg[0] + sg[1]) / 2, y = r.floorY + sg[2] + hgt / 2;
        /* two-tone: wainscot band below 0.95 m in pre-1940 style */
        if (r.level >= 0 && style < 1940 && sg[2] < 0.95 && sg[3] > 0.95 &&
            (r.id === 'living' || r.id === 'dining' || r.id === 'hall')) {
          var lo = 0.95 - sg[2];
          if (horiz) { B.box(pal.trim, mid, r.floorY + sg[2] + lo / 2, at + (side === 'front' ? inset : -inset), len, lo, 0.09);
                       B.box(col, mid, r.floorY + 0.95 + (hgt - lo) / 2, at + (side === 'front' ? inset : -inset), len, hgt - lo, 0.09); }
          else { B.box(pal.trim, at + (side === 'left' ? inset : -inset), r.floorY + sg[2] + lo / 2, mid, 0.09, lo, len);
                 B.box(col, at + (side === 'left' ? inset : -inset), r.floorY + 0.95 + (hgt - lo) / 2, mid, 0.09, hgt - lo, len); }
        } else if (horiz) B.box(col, mid, y, at + (side === 'front' ? inset : -inset), len, hgt, 0.09);
        else B.box(col, at + (side === 'left' ? inset : -inset), y, mid, 0.09, hgt, len);
      });
      /* wallpaper stripes on living/bedroom front wall, pre-1970 style */
      if (r.level >= 0 && side === 'front' && style < 1970 &&
          r.id === 'living') {
        for (var sx = r.x0 + 0.5; sx < r.x1 - 0.2; sx += 0.88)
          B.box(pal.accent, sx, r.floorY + r.ceilH / 2, r.z0 + 0.115, 0.10, r.ceilH - 0.1, 0.02);
      }
      /* basement stone courses */
      if (r.level < 0 && o.yearBuilt && o.yearBuilt < 1920 && horiz) {
        for (var sy = 0.35; sy < r.ceilH - 0.15; sy += 0.38)
          B.box(0x6d665a, (r.x0 + r.x1) / 2, r.floorY + sy,
            at + (side === 'front' ? 0.115 : -0.115), r.x1 - r.x0 - 0.2, 0.045, 0.02);
      }
    }
    rooms.forEach(function (r) {
      var cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
      B.box(floorColor(r), cx, r.floorY - 0.06, cz, r.x1 - r.x0, 0.12, r.z1 - r.z0);
      /* floor detail: plank strips / linoleum checker border / rug */
      if (r.level >= 0 && r.id === 'kitchen' && style >= 1920 && style < 1975) {
        for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++)
          if ((i + j) % 2 === 0)
            B.box(0x3a3a3a, r.x0 + (i + 0.5) * (r.x1 - r.x0) / 5, r.floorY + 0.006,
              r.z0 + (j + 0.5) * (r.z1 - r.z0) / 5,
              (r.x1 - r.x0) / 5 - 0.02, 0.012, (r.z1 - r.z0) / 5 - 0.02);
      } else if (r.level >= 0 && floorColor(r) === pal.wood) {
        for (var px = r.x0 + 0.8; px < r.x1 - 0.2; px += 0.8)
          B.box(pal.woodDark, px, r.floorY + 0.004, cz, 0.035, 0.008, r.z1 - r.z0 - 0.15);
      }
      if ((r.id === 'living' || r.id === 'dining') && style < 1955)
        B.box(pal.accent, cx, r.floorY + 0.015, cz,
          Math.min(3.0, (r.x1 - r.x0) * 0.62), 0.03, Math.min(2.2, (r.z1 - r.z0) * 0.58));
      var topmost = r.level >= 1 || (r.level === 0 && o.stories < 1.25) ||
        r.id === 'hall' || r.id === 'landing';
      if (topmost && r.id !== 'hall' && r.id !== 'landing')
        B.box(0xece8dc, cx, r.floorY + r.ceilH + 0.05, cz, r.x1 - r.x0, 0.10, r.z1 - r.z0);
      ['front', 'back', 'left', 'right'].forEach(function (sd) { wallRun(r, sd); });
    });

    /* ---- furniture primitives ---- */
    function sofa(r, hx, hz, ry, col, len) {
      len = len || 1.95; var y = r.floorY;
      var c = Math.cos(ry), s = Math.sin(ry);
      function L(dx, dz) { return [hx + dx * c - dz * s, hz + dx * s + dz * c]; }
      var p;
      p = L(0, 0); B.box(col, p[0], y + 0.42, p[1], len, 0.42, 0.88, ry);
      p = L(0, -0.36); B.box(col, p[0], y + (style < 1955 ? 0.78 : 0.68), p[1], len, style < 1955 ? 0.85 : 0.62, 0.24, ry);
      p = L(-len / 2 + 0.13, 0); B.box(col, p[0], y + 0.62, p[1], 0.26, 0.55, 0.88, ry);
      p = L(len / 2 - 0.13, 0); B.box(col, p[0], y + 0.62, p[1], 0.26, 0.55, 0.88, ry);
      p = L(-len / 4, 0.06); B.box(pal.accent, p[0], y + 0.66, p[1], len / 2 - 0.18, 0.10, 0.62, ry);
      p = L(len / 4, 0.06); B.box(pal.accent, p[0], y + 0.66, p[1], len / 2 - 0.18, 0.10, 0.62, ry);
    }
    function chair(r, hx, hz, ry, col) {
      var y = r.floorY, c = Math.cos(ry), s = Math.sin(ry);
      B.box(col || pal.woodDark, hx, y + 0.46, hz, 0.44, 0.06, 0.42, ry);
      var bx = hx - Math.sin(ry) * -0.19, bz = hz - Math.cos(ry) * -0.19;
      /* back on -Z local side, rotated: offset (0,-0.19) by ry */
      bx = hx + (0 * c - (-0.19) * s); bz = hz + (0 * s + (-0.19) * c);
      B.box(col || pal.woodDark, bx, y + 0.78, bz, 0.44, 0.62, 0.06, ry);
      [-0.18, 0.18].forEach(function (dx) {
        B.box(col || pal.woodDark, hx + dx * c, y + 0.23, hz + dx * s,
          0.05, 0.46, 0.38, ry);
      });
    }
    function table(r, hx, hz, w, d, col, hgt) {
      var y = r.floorY; hgt = hgt || 0.74;
      B.box(col || pal.wood, hx, y + hgt, hz, w, 0.06, d);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function (q) {
        B.box(pal.woodDark, hx + q[0] * (w / 2 - 0.08), y + hgt / 2,
          hz + q[1] * (d / 2 - 0.08), 0.07, hgt, 0.07);
      });
    }
    function lamp(r, hx, hz, kind) {
      var y = r.floorY;
      if (kind === 'oil') {
        B.cyl(0x8a6d3b, hx, y + 0.80, hz, 0.07, 0.10, 0.16, 8);
        B.cyl(WARM, hx, y + 0.98, hz, 0.035, 0.06, 0.20, 8, 0, 0, 0, 0x664411);
        return 'kerosene/oil lamp';
      }
      if (kind === 'gas') {
        B.cyl(0x8a6d3b, hx, y + 1.55, hz, 0.025, 0.025, 0.9, 6);
        B.cyl(WARM, hx, y + 2.05, hz, 0.14, 0.09, 0.18, 8, 0, 0, 0, 0x664411);
        return 'gas light fixture';
      }
      if (era < 1925) {
        B.cyl(0x8a6d3b, hx, y + 0.86, hz, 0.05, 0.09, 0.34, 8);
        B.cyl(WARM, hx, y + 1.10, hz, 0.13, 0.19, 0.20, 8, 0, 0, 0, 0x554411);
        return 'early electric table lamp';
      }
      B.cyl(DARK, hx, y + 0.75, hz, 0.03, 0.16, 1.5, 8);
      B.cyl(style < 1968 ? 0xf0e2c4 : pal.curtain, hx, y + 1.58, hz, 0.16, 0.24, 0.30, 8, 0, 0, 0, 0x443311);
      return 'electric floor lamp';
    }
    function ceilingLight(r) {
      var cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, y = r.floorY + r.ceilH;
      if (!dec.hasElectric && !dec.gasLight) return;
      B.cyl(DARK, cx, y - 0.16, cz, 0.02, 0.02, 0.32, 5);
      B.cyl(WARM, cx, y - 0.40, cz, dec.gasLight ? 0.16 : 0.24,
        dec.gasLight ? 0.10 : 0.30, 0.20, 10, 0, 0, 0, 0x554411);
    }
    function radio(r, hx, hz, ry) {
      var y = r.floorY;
      if (era < 1946) { /* console / cathedral cabinet */
        B.box(pal.woodDark, hx, y + 0.52, hz, 0.62, 1.04, 0.34, ry);
        B.box(0xc9a86a, hx + Math.sin(ry) * 0.18, y + 0.72, hz + Math.cos(ry) * 0.18, 0.42, 0.42, 0.03, ry);
        B.box(WARM, hx + Math.sin(ry) * 0.19, y + 0.30, hz + Math.cos(ry) * 0.19, 0.30, 0.09, 0.03, ry, 0, 0, 0x664411);
        return 'console radio (wood cabinet)';
      }
      table(r, hx, hz, 0.7, 0.45, pal.wood, 0.55);
      B.box(style < 1970 ? 0xe8dcc0 : DARK, hx, y + 0.72, hz, 0.44, 0.26, 0.20, ry);
      B.box(WARM, hx + Math.sin(ry) * 0.11, y + 0.76, hz + Math.cos(ry) * 0.11, 0.30, 0.08, 0.02, ry, 0, 0, 0x664411);
      return 'table radio';
    }
    function tv(r, hx, hz, ry) {
      var y = r.floorY, fx = Math.sin(ry), fz = Math.cos(ry);
      if (era >= 2008 && o.systemsYear >= 2006) {
        B.box(pal.woodDark, hx, y + 0.28, hz, 1.5, 0.5, 0.42, ry);
        B.box(BLACK, hx, y + 1.05, hz, 1.32, 0.78, 0.06, ry);
        B.box(0x3a5a72, hx + fx * 0.04, y + 1.05, hz + fz * 0.04, 1.22, 0.68, 0.02, ry, 0, 0, 0x1c3444);
        return 'flat-screen TV';
      }
      if (era >= 1972) {
        B.box(pal.wood, hx, y + 0.42, hz, 0.95, 0.72, 0.52, ry);
        B.box(0x4a6a7a, hx + fx * 0.27, y + 0.46, hz + fz * 0.27, 0.68, 0.50, 0.03, ry, 0, 0, 0x223a44);
        return 'color console TV';
      }
      B.box(pal.woodDark, hx, y + 0.55, hz, 0.72, 0.86, 0.48, ry);
      B.box(0x9ab0b4, hx + fx * 0.25, y + 0.66, hz + fz * 0.25, 0.48, 0.40, 0.03, ry, 0, 0, 0x33444a);
      B.cyl(METAL, hx - 0.2, y + 1.25, hz, 0.012, 0.012, 0.7, 5, 0, 0, 0.5);
      B.cyl(METAL, hx + 0.2, y + 1.25, hz, 0.012, 0.012, 0.7, 5, 0, 0, -0.5);
      return 'black-and-white TV (rabbit ears)';
    }
    function radiator(r, hx, hz, ry) {
      var y = r.floorY;
      for (var i = 0; i < 5; i++) {
        var dx = (i - 2) * 0.17;
        B.box(0xb8b4aa, hx + dx * Math.cos(ry), y + 0.36, hz + dx * Math.sin(ry),
          0.12, 0.62, 0.20, ry);
      }
      B.cyl(METAL, hx - 0.5 * Math.cos(ry), y + 0.10, hz - 0.5 * Math.sin(ry), 0.035, 0.035, 0.2, 6);
    }

    /* ---- room furnishing ---- */
    rooms.forEach(function (r) {
      var cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, y = r.floorY;
      var rw = r.x1 - r.x0, rd = r.z1 - r.z0;
      if (r.level >= 0) ceilingLight(r);
      /* depth room sets wired by coordinator replace this room's
         furnishing (the maintainer 2026-12-26: room-set wiring was deferred) */
      if (o.depthRooms && o.depthRooms.indexOf(r.id) >= 0) {
        item('depth-set', 'era room set (interior-depth, estimated)', r.id);
        return;
      }
      if (r.id === 'living' || r.id === 'recroom') {
        sofa(r, cx, r.z0 + 0.75, 0, r.id === 'recroom' ?
          (style < 1982 ? 0x8a6a3a : pal.sofa) : pal.sofa,
          Math.min(2.1, rw - 1.2));
        item('sofa', (style < 1910 ? 'settee / sofa' : style < 1955 ?
          'overstuffed sofa' : style < 1982 ? 'low mid-century sofa' :
          style >= 2010 ? 'grey sectional sofa (listing-typical)' : 'sofa'), r.id);
        if (o.furnishingLevel !== 'sparse') {
          chair(r, r.x0 + 0.75, cz + 0.4, Math.PI / 2, pal.sofa);
          item('armchair', 'armchair', r.id);
        }
        if (o.furnishingLevel === 'comfortable' && r.id === 'living') {
          B.box(pal.woodDark, r.x0 + 0.42, y + 0.95, r.z1 - 0.55, 0.5, 1.9, 0.85);
          item('bookcase', 'filled bookcase (comfortable furnishing, aggregate-weighted)', r.id);
        }
        table(r, cx, cz + 0.25, 1.05, 0.55, pal.wood, 0.42);
        item('coffee-table', 'coffee / center table', r.id);
        var lightKind = dec.hasElectric ? 'electric' : dec.gasLight ? 'gas' : 'oil';
        var ll = lamp(r, r.x1 - 0.65, r.z0 + 0.7, lightKind === 'oil' ? 'oil' : 'electric');
        if (lightKind === 'oil' || era < 1925) table(r, r.x1 - 0.65, r.z0 + 0.7, 0.55, 0.55, pal.wood, 0.68);
        item('lighting', ll + (dec.hasElectric ? '' :
          dec.gasLight ? ' + gas fixtures' : ' (no electric yet, est. ' + dec.electricYear + ')'), r.id);
        if (era >= dec.tvYear) item('tv', tv(r, cx, r.z1 - 0.55, Math.PI), r.id,
          'TV adopted c. ' + dec.tvYear + ' (seeded, estimated)');
        else if (era >= dec.radioYear) item('radio', radio(r, r.x1 - 0.7, r.z1 - 0.55, Math.PI), r.id,
          'radio adopted c. ' + dec.radioYear + ' (seeded, estimated)');
        else if (era >= 1900) {
          B.box(pal.woodDark, r.x1 - 0.65, y + 0.62, r.z1 - 0.5, 0.55, 1.05, 0.42);
          B.cyl(0xc9a86a, r.x1 - 0.65, y + 1.32, r.z1 - 0.5, 0.30, 0.06, 0.38, 8);
          item('phonograph', 'wind-up phonograph', r.id);
        } else {
          B.box(pal.woodDark, r.x1 - 0.65, y + 0.55, r.z1 - 0.45, 0.5, 1.1, 0.4);
          item('bookcase', 'bookcase / parlor organ niche', r.id);
        }
        if (!dec.hasCentralHeat && era < 1940) {
          B.cyl(BLACK, r.x0 + 0.72, y + 0.55, r.z0 + 0.72, 0.30, 0.36, 0.95, 8);
          B.cyl(BLACK, r.x0 + 0.72, y + 1.85, r.z0 + 0.72, 0.09, 0.09, 1.7, 8);
          B.box(0xff8a3a, r.x0 + 0.72, y + 0.48, r.z0 + 1.06, 0.24, 0.28, 0.04, 0, 0, 0, 0x773311);
          item('parlor-stove', (era < 1890 ? 'wood' : 'coal') + ' parlor stove', r.id);
        } else if (dec.hasCentralHeat && era < dec.forcedAirYear) {
          radiator(r, r.x0 + 0.45, cz, Math.PI / 2);
          item('radiator', 'cast-iron radiator (central heat c. ' + dec.centralYear + ')', r.id);
        } else if (dec.hasCentralHeat) {
          B.box(METAL, r.x0 + 0.16, y + 0.28, cz, 0.06, 0.34, 0.7);
          item('register', 'forced-air register', r.id);
        }
        if (o.archetype === 'bungalow' || o.archetype === 'queen-anne' || o.archetype === 'gable-front') {
          B.box(0x8a7a6a, cx, y + 0.65, r.z1 - 0.28, 1.25, 1.3, 0.42);
          B.box(BLACK, cx, y + 0.45, r.z1 - 0.05, 0.72, 0.66, 0.06);
          B.box(0xff8a3a, cx, y + 0.36, r.z1 - 0.02, 0.5, 0.3, 0.04, 0, 0, 0, 0x773311);
          item('fireplace', 'fireplace with mantel', r.id);
        }
      }
      if (r.id === 'dining') {
        table(r, cx, cz, Math.min(1.7, rw - 1.4), 1.0,
          style >= 1955 && style < 1982 ? 0xd8d2c4 : pal.wood);
        item('dining-table', style >= 1955 && style < 1982 ?
          'Formica dinette table' : 'dining table', r.id);
        chair(r, cx - 0.55, cz - 0.85, 0); chair(r, cx + 0.55, cz - 0.85, 0);
        chair(r, cx - 0.55, cz + 0.85, Math.PI); chair(r, cx + 0.55, cz + 0.85, Math.PI);
        item('dining-chairs', 'dining chairs x4', r.id);
        if (o.furnishingLevel !== 'sparse') {
          B.box(pal.woodDark, r.x0 + 0.32, y + 0.62, cz, 0.5, 1.24, 1.5);
          item('sideboard', style < 1955 ? 'sideboard / china cabinet' : 'hutch', r.id);
        }
        if (o.crowded) {
          chair(r, cx - 1.05, cz, Math.PI / 2); chair(r, cx + 1.05, cz, -Math.PI / 2);
          item('extra-chairs', 'extra dining chairs (larger household, aggregate-weighted)', r.id);
        }
      }
      if (r.id === 'kitchen') {
        var kx = r.x1 - 0.55, kz = cz;
        if (dec.rangeFuel === 'wood' || dec.rangeFuel === 'coal') {
          B.box(BLACK, kx, y + 0.45, kz - 0.7, 0.78, 0.9, 0.85);
          B.box(METAL, kx, y + 0.93, kz - 0.7, 0.82, 0.06, 0.88);
          [-0.18, 0.18].forEach(function (dx) { [-0.2, 0.2].forEach(function (dz) {
            B.cyl(DARK, kx + dx, y + 0.98, kz - 0.7 + dz, 0.11, 0.11, 0.03, 8); }); });
          B.cyl(BLACK, kx + 0.22, y + 1.75, kz - 0.95, 0.08, 0.08, 1.7, 8);
          B.box(0xff8a3a, kx - 0.40, y + 0.42, kz - 0.7, 0.04, 0.34, 0.4, 0, 0, 0, 0x773311);
          item('range', dec.rangeFuel + ' cook range (also heats room)', r.id);
        } else {
          var rangeCol = style < 1968 ? WHITE : style < 1996 ? 0xd8c9a8 :
            style < 2010 ? WHITE : 0xb8bcc0;
          B.box(rangeCol, kx, y + 0.45, kz - 0.7, 0.76, 0.9, 0.72);
          B.box(BLACK, kx - 0.39, y + 0.42, kz - 0.7, 0.03, 0.5, 0.55);
          [-0.17, 0.17].forEach(function (dx) { [-0.17, 0.17].forEach(function (dz) {
            B.cyl(BLACK, kx + dx, y + 0.92, kz - 0.7 + dz, 0.10, 0.10, 0.025, 8); }); });
          item('range', dec.rangeFuel + ' range', r.id);
        }
        if (era < dec.fridgeYear) {
          B.box(pal.wood, kx, y + 0.68, kz + 0.75, 0.72, 1.36, 0.62);
          B.box(pal.woodDark, kx - 0.37, y + 1.02, kz + 0.75, 0.03, 0.55, 0.5);
          B.box(pal.woodDark, kx - 0.37, y + 0.40, kz + 0.75, 0.03, 0.6, 0.5);
          B.box(CHROME, kx - 0.40, y + 0.78, kz + 0.55, 0.04, 0.16, 0.04);
          item('icebox', 'wooden icebox (iceman delivery)', r.id,
            'electric fridge adopted c. ' + dec.fridgeYear + ' (seeded, estimated)');
        } else {
          var frCol = style < 1968 ? WHITE : style < 1982 ? 0xc9b458 :
            style < 1996 ? 0xd8c9a8 : style < 2010 ? WHITE : 0xb8bcc0;
          var frH = era < 1950 ? 1.45 : 1.72;
          B.box(frCol, kx, y + frH / 2, kz + 0.75, 0.78, frH, 0.70);
          if (era < 1938) B.cyl(DARK, kx, y + frH + 0.16, kz + 0.75, 0.20, 0.20, 0.28, 8);
          B.box(CHROME, kx - 0.41, y + frH * 0.62, kz + 0.48, 0.04, 0.42, 0.04);
          item('fridge', era < 1938 ? 'early electric refrigerator (monitor-top style)'
            : 'electric refrigerator', r.id);
        }
        if (style < 1935) {
          table(r, cx - 0.3, cz, 1.25, 0.85, pal.wood);
          chair(r, cx - 0.3, cz - 0.72, 0); chair(r, cx - 0.3, cz + 0.72, Math.PI);
          item('kitchen-table', 'kitchen work table + chairs (few built-ins)', r.id);
          B.box(pal.wood, r.x0 + 0.34, y + 0.85, cz, 0.55, 1.7, 1.05);
          B.box(WHITE, r.x0 + 0.34, y + 0.92, cz, 0.58, 0.05, 0.9);
          item('hoosier', 'Hoosier-style cabinet', r.id);
        } else {
          /* Listing-refined modern kitchens: white shaker leads, dark
             wood and grey follow; light stone-look counters common. */
          var cabCol = style < 1982 ? 0xd8c9a8 : style < 2010 ? pal.wood
            : [0xf0eee8, 0xf0eee8, 0x5c4430, 0x8a9296][Math.floor(rand(o.seed, 'modern-cabinets') * 4)];
          var counterCol = style < 1982 ? 0xe8e0cc : style < 2010 ? 0x8a7a68
            : (rand(o.seed, 'modern-counter') < 0.68 ? 0xe4e2dc : 0x4a4a4c);
          B.box(cabCol, r.x0 + 0.34, y + 0.46, cz, 0.62, 0.92, Math.min(2.6, rd - 0.6));
          B.box(counterCol, r.x0 + 0.34, y + 0.95, cz, 0.68, 0.06, Math.min(2.7, rd - 0.5));
          B.box(cabCol, r.x0 + 0.28, y + 1.95, cz, 0.4, 0.85, Math.min(2.2, rd - 1.0));
          item('cabinets', style >= 2010 ?
            'built-in kitchen cabinets + light counter (listing-typical)' :
            'built-in kitchen cabinets + counter', r.id);
        }
        /* sink: pump / single tap / modern */
        B.box(WHITE, kx, y + 0.52, r.z1 - 0.55, 0.72, 0.72, 0.6);
        B.box(METAL, kx, y + 0.90, r.z1 - 0.55, 0.6, 0.05, 0.48);
        B.cyl(CHROME, kx + 0.24, y + 1.05, r.z1 - 0.55, 0.025, 0.025, 0.3, 6);
        item('sink', dec.hasBath ? 'kitchen sink with running water'
          : 'kitchen sink / hand pump (limited plumbing)', r.id);
        if (era >= 1975) {
          B.box(WHITE, r.x0 + 0.34, y + 0.43, r.z0 + 0.55, 0.6, 0.86, 0.62);
          item('dishwasher', 'dishwasher', r.id);
        }
        if (era >= 1985) {
          B.box(BLACK, kx, y + 1.62, kz - 0.7, 0.7, 0.4, 0.42);
          item('microwave', 'microwave', r.id);
        }
      }
      if (r.id.indexOf('bedroom') === 0) {
        var bw = era < 1960 ? 1.35 : 1.55;
        B.box(pal.woodDark, cx - rw / 4, y + 0.32, cz, bw, 0.42, 2.05);
        B.box(WHITE, cx - rw / 4, y + 0.58, cz + 0.08, bw - 0.08, 0.16, 1.9);
        B.box(pal.accent, cx - rw / 4, y + 0.64, cz + 0.38, bw - 0.04, 0.09, 1.25);
        B.box(WHITE, cx - rw / 4, y + 0.70, cz - 0.78, bw - 0.3, 0.13, 0.42);
        B.box(pal.woodDark, cx - rw / 4, y + 0.72, cz - 1.06, bw, 1.05, 0.09);
        item('bed', era < 1950 ? 'iron/wood bedstead' : 'bed', r.id);
        if (o.crowded && r.id === 'bedroom2') {
          B.box(pal.woodDark, cx + rw / 4, y + 0.32, cz, 0.95, 0.42, 1.9);
          B.box(WHITE, cx + rw / 4, y + 0.58, cz, 0.88, 0.16, 1.78);
          item('extra-bed', 'second bed (larger household, aggregate-weighted)', r.id);
        }
        B.box(pal.wood, r.x1 - 0.45, y + 0.62, cz - 0.5, 0.55, 1.24, 1.15);
        item('dresser', 'dresser / chest of drawers', r.id);
        if (!dec.hasBath) {
          table(r, r.x1 - 0.55, r.z1 - 0.55, 0.6, 0.5, pal.wood, 0.78);
          B.cyl(WHITE, r.x1 - 0.55, y + 0.90, r.z1 - 0.55, 0.20, 0.14, 0.16, 8);
          B.cyl(WHITE, r.x1 - 0.30, y + 0.94, r.z1 - 0.38, 0.06, 0.09, 0.24, 8);
          item('washstand', 'washstand with basin & pitcher (no indoor bath yet)', r.id,
            'bath added c. ' + dec.bathYear + ' (seeded, estimated); privy outside');
        }
        if (era >= dec.tvYear + 25 && r.id === 'bedroom') {
          B.box(DARK, r.x1 - 0.45, y + 1.05, cz + 0.75, 0.75, 0.5, 0.08, -Math.PI / 2);
          item('bedroom-tv', 'bedroom TV', r.id);
        }
      }
      if (r.id === 'bath') {
        var fix = style < 1940 ? WHITE : style < 1982 ? 0xa8c8c4 : WHITE;
        B.box(fix, r.x0 + 0.48, y + 0.30, cz, 0.78, 0.60, Math.min(1.7, rd - 0.5));
        B.box(0x9fc4d4, r.x0 + 0.48, y + 0.58, cz, 0.62, 0.05, Math.min(1.5, rd - 0.7));
        item('tub', era < 1940 ? 'clawfoot / built-in tub' : 'bathtub', r.id);
        B.cyl(fix, r.x1 - 0.45, y + 0.42, r.z0 + 0.55, 0.24, 0.17, 0.42, 8);
        B.box(fix, r.x1 - 0.45, y + 0.78, r.z0 + 0.30, 0.48, 0.42, 0.16);
        item('toilet', era < 1930 ? 'flush toilet (high/low tank)' : 'flush toilet', r.id);
        B.cyl(fix, r.x1 - 0.45, y + 0.82, r.z1 - 0.55, 0.26, 0.18, 0.14, 8);
        B.cyl(CHROME, r.x1 - 0.45, y + 0.42, r.z1 - 0.55, 0.04, 0.04, 0.8, 6);
        item('bath-sink', 'pedestal / vanity sink', r.id);
        item('plumbing', 'indoor plumbing (bath c. ' + dec.bathYear + ', estimated)', r.id);
      }
      if (r.id === 'landing') {
        B.box(pal.wood, r.x0 + 0.35, y + 0.85, r.z0 + 0.6, 0.55, 1.7, 0.4);
        item('linen-press', 'linen press / closet', r.id);
      }
      if (r.id === 'hall') {
        B.box(pal.woodDark, r.x0 + 0.35, y + 0.45, r.z0 + 0.6, 0.5, 0.9, 0.35);
        item('hall-stand', era < 1950 ? 'hall stand / coat hooks' : 'entry console', r.id);
        if (era >= 1930 && era < 2010) {
          B.box(BLACK, r.x0 + 0.35, y + 0.98, r.z0 + 0.6, 0.24, 0.16, 0.20);
          item('telephone', era < 1970 ? 'rotary telephone' : 'telephone', r.id);
        }
      }
    });

    /* ---- stairs: up (hall) and down to basement (kitchen/hall) ---- */
    function stairs(hx, hz, dirZ, y0, y1, label, roomId) {
      var steps = 11, run = 2.9;
      for (var i = 0; i < steps; i++) {
        var t = i / (steps - 1);
        B.box(pal.wood, hx, lerp(y0, y1, t) - 0.05, hz + dirZ * t * run,
          0.92, 0.10, run / steps + 0.06);
      }
      B.box(pal.woodDark, hx - 0.52, (y0 + y1) / 2 + 0.85, hz + dirZ * run / 2,
        0.06, 0.08, run + 0.3, 0, dirZ * Math.atan2(y1 - y0, run), 0);
      stairZones.push({ x0: hx - 0.55 - o.doorHx, x1: hx + 0.55 - o.doorHx,
        z0: Math.min(hz, hz + dirZ * run), z1: Math.max(hz, hz + dirZ * run),
        y0: y0, y1: y1, hz0: hz, dirZ: dirZ, run: run });
      item('stairs', label, roomId);
    }
    var hall = byId.hall || byId.living;
    if (o.stories >= 1.25 && hall)
      stairs(Math.min(o.w - 0.75, hall.x1 - 0.75), hall.z0 + 0.65, 1, 0, UPPER_Y,
        o.stories >= 1.75 ? 'stair to bedrooms' : 'stair to partial upper storey', hall.id);
    if (o.stories >= 2.25 && (byId.landing || hall))
      stairs(Math.min(o.w - 0.75, (byId.landing || hall).x1 - 0.75),
        (byId.landing || hall).z0 + 0.65, 1, UPPER_Y, UPPER_Y + 2.78,
        'stair to ' + (o.stories >= 2.75 ? 'third storey' : 'partial third storey'),
        (byId.landing || hall).id);
    var kitchen = byId.kitchen;
    if (dec.basementKind === 'full' && kitchen)
      stairs(kitchen.x0 + 0.72, kitchen.z1 - 0.55, -1, 0,
        byId.basement ? byId.basement.floorY : (byId.recroom ? byId.recroom.floorY : -2.2),
        'basement stair (from kitchen)', 'kitchen');
    else if (dec.basementKind === 'root-cellar' && kitchen)
      stairs(kitchen.x0 + 0.72, kitchen.z1 - 0.55, -1, 0,
        byId.basement.floorY, 'cellar stair / trap stair', 'kitchen');

    /* ---- basement furnishing ---- */
    var base = byId.basement, rec = byId.recroom;
    if (base) {
      var bx = (base.x0 + base.x1) / 2, bz = (base.z0 + base.z1) / 2, by = base.floorY;
      /* support posts + beams */
      for (var pi = 1; pi <= 2; pi++) {
        B.cyl(0x6a5a48, base.x0 + (base.x1 - base.x0) * pi / 3, by + dec.basementCeil / 2,
          bz, 0.07, 0.07, dec.basementCeil, 8);
      }
      B.box(0x6a5a48, bx, by + dec.basementCeil - 0.09, bz, base.x1 - base.x0 - 0.3, 0.18, 0.16);
      item('structure', dec.basementWall + ' walls, low ceiling ' +
        dec.basementCeil.toFixed(2) + ' m, support posts', 'basement');
      if (dec.basementKind === 'crawlspace') {
        B.cyl(METAL, bx, by + 0.55, bz, 0.16, 0.16, 2.2, 8, 0, 0, Math.PI / 2);
        item('duct', 'duct / pipe run in crawlspace', 'basement');
      } else {
        /* furnace evolution */
        if (dec.hasCentralHeat) {
          if (era < dec.forcedAirYear) {
            B.cyl(0x4a423c, bx, by + 0.62, bz, 0.52, 0.62, 1.24, 8);
            B.cyl(0x5c524a, bx, by + 1.38, bz, 0.34, 0.52, 0.34, 8);
            for (var di = 0; di < 6; di++) {
              var ang = di / 6 * Math.PI * 2;
              B.cyl(0x8a8478, bx + Math.cos(ang) * 0.85, by + dec.basementCeil - 0.32,
                bz + Math.sin(ang) * 0.85, 0.11, 0.11, 1.15, 8,
                -ang, Math.PI / 2.6, 0);
            }
            B.box(0xff8a3a, bx, by + 0.42, bz + 0.60, 0.34, 0.36, 0.05, 0, 0, 0, 0x773311);
            item('furnace', dec.furnaceFuel + ' gravity furnace ("octopus" ducts)', 'basement',
              'central heat c. ' + dec.centralYear + ', estimated');
          } else {
            B.box(0x9aa0a4, bx, by + 0.62, bz, 0.85, 1.24, 0.95);
            B.box(METAL, bx, by + dec.basementCeil - 0.24, bz, 0.55, 0.42, 2.6);
            B.box(0x7a8288, bx, by + 0.85, bz + 0.49, 0.6, 0.5, 0.03);
            item('furnace', dec.furnaceFuel + ' forced-air furnace', 'basement',
              'forced air c. ' + dec.forcedAirYear + ', estimated');
          }
          if (era >= 1920) {
            B.cyl(era < 1960 ? 0x8a8d90 : 0xd8d8d2, bx + 1.25, by + 0.68, bz - 0.6,
              0.30, 0.30, 1.36, 8);
            item('water-heater', 'water heater', 'basement');
          }
        } else {
          B.box(0x6a5c4a, bx - 0.8, by + 0.35, bz, 1.4, 0.7, 1.0);
          item('storage', 'stored food / root vegetables (no central furnace yet)', 'basement');
        }
        if (dec.coalBin) {
          var cbx = base.x1 - 1.05, cbz = base.z0 + 0.95;
          B.box(0x7a6a54, cbx - 0.95, by + 0.55, cbz, 0.08, 1.1, 1.8);
          B.box(0x7a6a54, cbx, by + 0.55, cbz + 0.92, 1.95, 1.1, 0.08);
          if (dec.furnaceFuel === 'coal') {
            B.box(BLACK, cbx, by + 0.42, cbz, 1.75, 0.84, 1.65);
            B.cyl(BLACK, cbx, by + 0.95, cbz, 0.25, 0.85, 0.45, 8);
          }
          B.box(METAL, cbx + 0.55, by + dec.basementCeil - 0.28, base.z0 + 0.28,
            0.55, 0.08, 1.15, 0, -0.62, 0);
          item('coal-bin', dec.furnaceFuel === 'coal' ?
            'coal bin + delivery chute' : 'empty coal bin (remnant) + chute', 'basement');
        }
        if (dec.cistern) {
          B.cyl(0x7d7668, base.x0 + 0.95, by + 0.72, base.z1 - 0.95, 0.72, 0.78, 1.44, 8);
          B.cyl(0x4a6a72, base.x0 + 0.95, by + 1.42, base.z1 - 0.95, 0.64, 0.64, 0.05, 8);
          item('cistern', 'rainwater cistern', 'basement');
        }
        /* laundry evolution */
        var lx = base.x0 + 1.15, lz = base.z0 + 0.75;
        if (era < 1945) {
          B.box(0xb8b0a0, lx - 0.42, by + 0.42, lz, 0.78, 0.84, 0.72);
          B.box(0xb8b0a0, lx + 0.42, by + 0.42, lz, 0.78, 0.84, 0.72);
          B.box(0x7a9aa8, lx - 0.42, by + 0.80, lz, 0.66, 0.05, 0.6);
          B.cyl(0xc9b458, lx, by + 1.06, lz, 0.07, 0.07, 0.62, 8, 0, 0, Math.PI / 2);
          B.cyl(0xc9b458, lx, by + 1.20, lz, 0.07, 0.07, 0.62, 8, 0, 0, Math.PI / 2);
          item('laundry', 'laundry tubs + hand wringer', 'basement');
        } else if (era < 1965) {
          B.box(WHITE, lx, by + 0.52, lz, 0.72, 1.04, 0.72);
          B.cyl(DARK, lx, by + 1.06, lz, 0.26, 0.26, 0.05, 8);
          B.box(0xb8b0a0, lx + 0.85, by + 0.42, lz, 0.78, 0.84, 0.72);
          item('laundry', 'wringer / early automatic washer + tub', 'basement');
        } else {
          B.box(WHITE, lx - 0.42, by + 0.52, lz, 0.72, 1.04, 0.72);
          B.box(WHITE, lx + 0.42, by + 0.52, lz, 0.72, 1.04, 0.72);
          B.cyl(DARK, lx - 0.42, by + 1.06, lz, 0.26, 0.26, 0.05, 8);
          B.cyl(DARK, lx + 0.42, by + 0.58, lz + 0.37, 0.27, 0.27, 0.04, 12, 0, Math.PI / 2, 0);
          item('laundry', 'washer + dryer', 'basement');
        }
        if (dec.canning) {
          var shx = base.x1 - 0.42, shz = bz + 0.6;
          for (var lv = 0; lv < 3; lv++) {
            B.box(pal.wood, shx, by + 0.45 + lv * 0.48, shz, 0.42, 0.05, 2.0);
            for (var ji = 0; ji < 4; ji++)
              B.cyl(ji % 2 ? 0xb85a3a : 0x7a9a4a, shx,
                by + 0.60 + lv * 0.48, shz - 0.72 + ji * 0.48, 0.075, 0.075, 0.24, 6);
          }
          item('canning', 'canning shelves (jars of preserves)', 'basement');
        }
        if (dec.workbench) {
          table(base, bx - 1.5, base.z1 - 0.55, 1.9, 0.72, pal.wood, 0.88);
          B.box(0x8a4a3a, bx - 1.9, by + 1.02, base.z1 - 0.55, 0.5, 0.22, 0.3);
          B.box(pal.woodDark, bx - 1.5, by + 1.45, base.z1 - 0.14, 1.9, 0.85, 0.05);
          item('workbench', 'workbench + pegboard', 'basement');
        }
        if (dec.freezer) {
          B.box(WHITE, base.x0 + 0.75, by + 0.45, base.z1 - 0.62, 1.25, 0.9, 0.72);
          B.box(CHROME, base.x0 + 0.75, by + 0.92, base.z1 - 0.30, 0.5, 0.05, 0.05);
          item('freezer', 'chest freezer', 'basement');
        }
        if (dec.basementKind === 'root-cellar') {
          B.box(0x6a5c4a, bx + 0.9, by + 0.30, bz + 0.8, 1.5, 0.6, 1.0);
          item('root-cellar', 'root cellar storage (potatoes, apples, preserves)', 'basement');
        }
      }
    }
    if (rec) {
      item('rec-room-note', 'paneled rec room (finished basement, estimated)', 'recroom');
      if (era >= dec.tvYear) item('rec-tv', tv(rec, (rec.x0 + rec.x1) / 2, rec.z1 - 0.55, Math.PI), 'recroom');
    }
    if (!dec.hasBath)
      item('privy-note', 'no indoor bath yet — privy outside (not modeled inside)',
        byId.bedroom ? 'bedroom' : 'living',
        'bath added c. ' + dec.bathYear + ' (seeded, estimated)');

    /* ---- assemble meshes ---- */
    var triCount = 0, materialCount = 0, group = null;
    Object.keys(B.mats).forEach(function (k) {
      triCount += B.mats[k].idx.length / 3; materialCount++;
    });
    if (makeMeshes) {
      if (typeof THREE === 'undefined')
        throw new Error('PHTMInteriors: THREE global required for buildInterior');
      group = new THREE.Group();
      Object.keys(B.mats).forEach(function (k) {
        var b = B.mats[k], geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.norm, 3));
        geo.setIndex(b.idx);
        var mat = new THREE.MeshLambertMaterial({ color: b.color,
          emissive: b.emissive || 0x000000, side: THREE.DoubleSide });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.name = 'interior-' + k; mesh.frustumCulled = false;
        group.add(mesh);
      });
    }
    var publicRooms = rooms.map(function (r) {
      return { id: r.id, label: r.label, level: r.level, floorY: r.floorY,
        bounds: { x0: r.x0 - o.doorHx, x1: r.x1 - o.doorHx, z0: r.z0, z1: r.z1 },
        items: r.items.slice() };
    });
    return { group: group, rooms: publicRooms, items: items,
      triCount: Math.round(triCount), materialCount: materialCount,
      stairZones: stairZones };
  }

  function buildInterior(opts) {
    var p = buildPlan(opts), g = buildGeometry(p, true), o = p.o;
    g.group.name = 'phtm-interior-' + o.archetype + '-' + o.eraYear;
    g.group.userData = {
      label: p.label, archetype: o.archetype, eraYear: o.eraYear,
      yearBuilt: o.yearBuilt, seed: o.seed, stories: o.stories, styleYear: o.styleYear,
      systemsYear: o.systemsYear, profile: o.profile, decisions: p.dec,
      rooms: g.rooms, items: g.items, basis: p.basis, triCount: g.triCount,
      materialCount: g.materialCount, estimated: true,
      bounds: { x0: -o.doorHx, x1: o.w - o.doorHx, z0: 0, z1: o.d,
                yMin: -p.dec.basementCeil - 0.18,
                yMax: (o.stories >= 2.25 ? UPPER_Y + 2.78 + CEIL : UPPER_Y + CEIL) },
      spawn: { x: 0, y: 0, z: 1.05, yaw: 0 }, /* yaw 0 = facing +Z */
      doorAnchor: doorAnchor(o),
      stairZones: g.stairZones
    };
    return g.group;
  }

  /* ---------------- coordinator helpers ---------------- */
  function doorAnchor(optsOrGroup) {
    if (optsOrGroup && optsOrGroup.userData && optsOrGroup.userData.doorAnchor)
      return optsOrGroup.userData.doorAnchor;
    var o = (optsOrGroup && optsOrGroup.doorHx != null) ? optsOrGroup : normalize(optsOrGroup);
    return { local: { x: 0, y: 0, z: 0 }, facing: { x: 0, z: 1 },
      promptRadius: 2.4, label: 'Enter home (rough ' + o.eraYear +
        ' interior, estimated)', key: 'E' };
  }
  /* Enter/exit state machine: pure data, coordinator owns camera + fade.
   * Suggested wiring: fade 250 ms to black, teleport to spawn (transformed
   * by group matrix), hide exterior shell/roof for that house if it would
   * block the view, show label; E near door or Esc exits to returnPose. */
  function createEnterState() {
    return { inside: false, house: null, returnPose: null, group: null };
  }
  function enterInterior(state, house, group, returnPose) {
    state.inside = true; state.house = house; state.group = group;
    state.returnPose = returnPose || null;
    return { action: 'teleport', fadeMs: 250,
      toLocal: group && group.userData ? group.userData.spawn : { x: 0, y: 0, z: 1.05, yaw: 0 },
      label: group && group.userData ? group.userData.label : 'Interior (estimated)' };
  }
  function exitInterior(state) {
    var pose = state.returnPose;
    state.inside = false; state.house = null; state.group = null; state.returnPose = null;
    return { action: 'teleport', fadeMs: 250, to: pose };
  }
  function floorYAt(group, x, z, currentY) {
    var u = group && group.userData; if (!u) return currentY || 0;
    var i, zn;
    for (i = 0; i < u.stairZones.length; i++) {
      zn = u.stairZones[i];
      if (x >= zn.x0 && x <= zn.x1 && z >= zn.z0 && z <= zn.z1) {
        var t = clamp((z - zn.hz0) / (zn.dirZ * zn.run), 0, 1);
        return lerp(zn.y0, zn.y1, t);
      }
    }
    var best = null, bestD = 1e9;
    u.rooms.forEach(function (r) {
      if (x >= r.bounds.x0 && x <= r.bounds.x1 && z >= r.bounds.z0 && z <= r.bounds.z1) {
        var dd = Math.abs(r.floorY - (currentY || 0));
        if (dd < bestD) { bestD = dd; best = r.floorY; }
      }
    });
    return best == null ? (currentY || 0) : best;
  }
  /* Collision simplification: clamp to footprint bounds (inset by radius),
   * snap eye/floor height via floorYAt. Partitions are visual; door gaps
   * are wide cased openings. Coordinator may add per-wall segment tests
   * later — room bounds in userData.rooms are the hook. */
  function clampToInterior(group, pos, radius) {
    var u = group && group.userData; if (!u) return pos;
    var r = radius == null ? 0.35 : radius;
    var out = { x: clamp(pos.x, u.bounds.x0 + r, u.bounds.x1 - r),
                y: pos.y || 0,
                z: clamp(pos.z, u.bounds.z0 + r, u.bounds.z1 - r) };
    out.y = floorYAt(group, out.x, out.z, pos.y || 0);
    return out;
  }
  function disposeInterior(group) {
    if (!group) return;
    if (group.parent) group.parent.remove(group);
    group.traverse(function (m) {
      if (m.geometry && m.geometry.dispose) m.geometry.dispose();
      if (m.material && m.material.dispose) m.material.dispose();
    });
  }

  var api = {
    buildInterior: buildInterior, describeInterior: describeInterior,
    effectiveStyleYear: effectiveStyleYear, systemsYear: systemsYear,
    householdProfile: householdProfile, doorAnchor: doorAnchor,
    createEnterState: createEnterState, enterInterior: enterInterior,
    exitInterior: exitInterior, clampToInterior: clampToInterior,
    floorYAt: floorYAt, disposeInterior: disposeInterior,
    ARCHETYPES: Object.keys(ARCH).filter(function (k) { return !ARCH[k].alias; }),
    PLAN_VARIANTS: PLAN_VARIANTS, planVariant: planVariant
  };
  if (typeof window !== 'undefined') window.PHTMInteriors = api;
  if (typeof globalThis !== 'undefined') globalThis.PHTMInteriors = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
