// Port Huron Time Machine — census-weighted fictional residents.
// the maintainer order 2026-12-24: "can you use census data to make the racial
// population of the city accurate for the part of city and year"
//
// METHOD (museum note, also in research-census-people.md):
// Pedestrians and lifecycle people are FICTIONAL sampled residents. Their
// appearance is drawn from aggregate published census composition for the
// district they are standing in and the era on the slider — U.S. decennial
// census / ACS for Port Huron, Statistics Canada census for Sarnia.
// No race or ethnicity is ever assigned to a real named person, house, or
// address; no surname/photo inference; no individual-level data is shipped.
// Categories are the categories each census recorded, harmonised into six
// sampling groups; category changes (Hispanic origin asked from 1970/1980,
// two-or-more-races only from 2000, Canadian visible-minority / Indigenous
// identity questions) and historical undercount (Indigenous, Black, and
// immigrant under-enumeration, esp. pre-1940) mean early-era shares are
// labelled estimated/bracketed, never exact. Skin tone is sampled from a
// range within every group: census group is a population weight, not a
// fixed colour, and mixed ancestry existed long before the census offered
// a box for it.
(function () {
  'use strict';
  // groups: white, black, hispanic/latin, asian (incl. South Asian),
  // indigenous, multi/other
  var GROUPS = ['white', 'black', 'hispanic', 'asian', 'indigenous', 'multi'];
  // Citywide anchors, percent, mutually exclusive harmonisation.
  // Port Huron: 1980/1990/2000/2010/2020 documented (see research file);
  // earlier anchors bracketed/estimated from documented anchors + history
  // (1859: 46% foreign-born or children, European/Canadian; 1900: 7,142 of
  // 19,158 foreign-born; Black migration from c.1917 Holmes Foundry/South
  // Park; Mexican/Polish/Italian/Greek 1st Ward + South Park early 1900s).
  var PH = [
    [1850, 97.4, 1.5, 0.1, 0.1, 0.8, 0.1],
    [1870, 97.7, 1.2, 0.1, 0.1, 0.8, 0.1],
    [1890, 98.1, 1.0, 0.2, 0.1, 0.5, 0.1],
    [1900, 98.0, 1.1, 0.3, 0.2, 0.3, 0.1],
    [1910, 97.5, 1.4, 0.5, 0.2, 0.3, 0.1],
    [1920, 96.6, 2.2, 0.6, 0.2, 0.3, 0.1],
    [1930, 95.9, 2.9, 0.7, 0.1, 0.3, 0.1],
    [1940, 95.0, 3.5, 0.9, 0.1, 0.4, 0.1],
    [1950, 93.8, 4.5, 1.2, 0.1, 0.3, 0.1],
    [1960, 92.4, 5.4, 1.7, 0.1, 0.3, 0.1],
    [1970, 90.9, 5.9, 2.4, 0.2, 0.5, 0.1],
    [1980, 88.6, 6.2, 3.0, 0.4, 0.6, 1.2],
    [1990, 88.7, 6.8, 3.0, 0.6, 0.7, 0.2],
    [2000, 84.5, 7.6, 4.3, 0.5, 0.7, 2.4],
    [2010, 81.1, 8.8, 5.4, 0.5, 0.6, 3.6],
    [2020, 77.5, 8.0, 5.8, 0.7, 0.6, 7.4],
    [2026, 78.0, 6.9, 6.2, 0.9, 0.6, 7.4]
  ];
  // South Park / south side (Dove Rd–Ravenswood, 16th–32nd): factory town
  // from 1901, one of the city's first Black neighbourhoods, Mexican and
  // European immigrant heritages; 2019 documented neighbourhood profile
  // (white 49.8, black 18.7, hispanic 15.3, asian 4.9, two-or-more 10.5).
  var SOUTH_PARK = [
    [1850, 96.5, 2.0, 0.2, 0.1, 1.0, 0.2],
    [1900, 92.0, 3.0, 4.0, 0.2, 0.4, 0.4],
    [1910, 88.0, 5.0, 6.0, 0.2, 0.3, 0.5],
    [1930, 79.0, 13.0, 7.0, 0.2, 0.3, 0.5],
    [1950, 71.0, 19.0, 9.0, 0.2, 0.3, 0.5],
    [1970, 61.0, 25.0, 12.5, 0.4, 0.4, 0.7],
    [1990, 54.0, 23.0, 17.0, 3.0, 0.5, 2.5],
    [2010, 50.0, 20.0, 16.0, 4.5, 0.5, 9.0],
    [2020, 49.8, 18.7, 15.3, 4.9, 0.5, 10.8],
    [2026, 50.5, 17.5, 15.5, 5.0, 0.5, 11.0]
  ];
  // Sarnia city: 2021 documented (white 86.2, visible minorities 8.3 —
  // South Asian 2.7, Black 1.6, Latin American 0.9, Chinese/Filipino/Arab/
  // SE+West Asian the rest — Indigenous 5.5 ethnic origin; 4.2 identity,
  // definitions differ). Earlier anchors estimated: British/Irish/Scottish
  // majority, small Black community, Aamjiwnaang Anishinaabe presence,
  // Chemical Valley era immigration largely European.
  var SARNIA = [
    [1850, 91.0, 1.5, 0.1, 0.1, 7.0, 0.3],
    [1870, 93.5, 1.5, 0.1, 0.1, 4.5, 0.3],
    [1900, 95.3, 1.2, 0.1, 0.2, 3.0, 0.2],
    [1920, 96.0, 1.0, 0.2, 0.2, 2.4, 0.2],
    [1940, 96.4, 0.9, 0.2, 0.2, 2.1, 0.2],
    [1960, 95.8, 0.8, 0.3, 0.5, 2.4, 0.2],
    [1980, 94.2, 0.9, 0.4, 1.1, 3.1, 0.3],
    [2000, 91.3, 1.2, 0.6, 2.3, 4.0, 0.6],
    [2011, 88.4, 1.4, 0.8, 3.7, 4.9, 0.8],
    [2021, 86.2, 1.6, 0.9, 4.6, 5.5, 1.2],
    [2026, 85.0, 1.8, 1.1, 5.4, 5.5, 1.2]
  ];
  // Aamjiwnaang First Nation (Sarnia 45): 2021 Indigenous identity 93.1%.
  var AAMJIWNAANG = [
    [1850, 2.0, 0.3, 0.0, 0.0, 97.5, 0.2],
    [1900, 4.0, 0.3, 0.0, 0.1, 95.2, 0.4],
    [1950, 5.0, 0.3, 0.1, 0.1, 94.0, 0.5],
    [2000, 5.5, 0.3, 0.1, 0.2, 93.3, 0.6],
    [2021, 5.4, 0.3, 0.2, 0.2, 93.1, 0.8],
    [2026, 5.4, 0.3, 0.2, 0.2, 93.1, 0.8]
  ];
  // District factor vectors applied to the city table where no district
  // table exists (estimated from documented neighbourhood pattern; the
  // south side carries the city's largest Black and Hispanic shares, the
  // north end and Fort Gratiot the smallest). Segregation strength is
  // weaker before the factory-town era and is blended in by era.
  var FACTORS = {
    'ph-north':        [1.06, 0.35, 0.50, 0.70, 0.80, 0.70],
    'fort-gratiot':    [1.07, 0.25, 0.40, 0.60, 0.70, 0.60],
    'ph-west':         [1.03, 0.60, 0.70, 0.80, 0.90, 0.85],
    'ph-downtown':     [0.97, 1.30, 1.40, 1.20, 1.10, 1.10],
    'ph-general':      [1.00, 1.00, 1.00, 1.00, 1.00, 1.00],
    'point-edward':    [1.05, 0.50, 0.50, 0.80, 0.60, 0.70],
    'sarnia-north':    [1.03, 0.70, 0.70, 0.90, 0.70, 0.85],
    'sarnia-central':  [0.99, 1.10, 1.10, 1.15, 1.00, 1.05],
    'sarnia-south':    [0.96, 1.00, 1.00, 1.00, 1.80, 1.00],
    'sarnia-general':  [1.00, 1.00, 1.00, 1.00, 1.00, 1.00]
  };
  // World coords: x east metres from lon -82.45, z south metres from
  // lat 43.0 (manifest origin). River centre ~x 2900-3400.
  function districtAt(x, z) {
    if (x < 2950) { // Port Huron side
      if (z > 3300 && x > -1900 && x < 1100) return 'south-park';
      if (z < -900) return 'fort-gratiot';
      if (z < 1500) return 'ph-north';
      if (x > 1100 && z >= 1500 && z <= 3500) return 'ph-downtown';
      if (x < -600) return 'ph-west';
      return 'ph-general';
    }
    // Sarnia side
    if (z > 5200 && x < 6800) return 'aamjiwnaang';
    if (z < 200 && x < 5600) return 'point-edward';
    if (z < 600) return 'sarnia-north';
    if (z > 3600) return 'sarnia-south';
    if (x < 7200) return 'sarnia-central';
    return 'sarnia-general';
  }
  function interp(table, year) {
    if (year <= table[0][0]) return table[0].slice(1);
    for (var i = 1; i < table.length; i++) {
      if (year <= table[i][0]) {
        var a = table[i - 1], b = table[i], t = (year - a[0]) / (b[0] - a[0]);
        var out = [];
        for (var j = 1; j < a.length; j++) out.push(a[j] + (b[j] - a[j]) * t);
        return out;
      }
    }
    return table[table.length - 1].slice(1);
  }
  // weightsAt(x,z,era) -> {district, weights[6] (fractions), confidence,
  // basis}. Confidence: documented at/near a published census anchor for
  // that geography, bracketed between documented anchors, estimated where
  // the table itself is a historical estimate.
  function weightsAt(x, z, era) {
    var d = districtAt(x, z), w, conf, basis;
    if (d === 'south-park') {
      w = interp(SOUTH_PARK, era);
      conf = era >= 2015 ? 'documented' : (era >= 1901 ? 'bracketed' : 'estimated');
      basis = 'South Park neighbourhood profile (2019, City-Data via local reporting) + documented factory-town / Shiloh Baptist / 1st Ward history; earlier shares bracketed';
    } else if (d === 'aamjiwnaang') {
      w = interp(AAMJIWNAANG, era);
      conf = era >= 2015 ? 'documented' : 'bracketed';
      basis = 'Statistics Canada 2021, Sarnia 45 Indigenous identity 93.1%; Aamjiwnaang First Nation history (Treaty 29, 1827)';
    } else if (x < 2950) {
      w = interp(PH, era);
      conf = era >= 1980 ? 'documented' : (era >= 1900 ? 'bracketed' : 'estimated');
      basis = 'U.S. decennial census / ACS, Port Huron city (1980-2020 published tables); district factor estimated';
      var f = FACTORS[d] || FACTORS['ph-general'];
      var strength = era < 1900 ? 0.45 : (era < 1930 ? 0.45 + (era - 1900) / 30 * 0.55 : 1);
      w = w.map(function (v, i) { return v * (1 + (f[i] - 1) * strength); });
    } else {
      w = interp(SARNIA, era);
      conf = era >= 2021 ? 'documented' : (era >= 1980 ? 'bracketed' : 'estimated');
      basis = 'Statistics Canada census, Sarnia city (2021 published profile); district factor estimated';
      var f2 = FACTORS[d] || FACTORS['sarnia-general'];
      w = w.map(function (v, i) { return v * f2[i]; });
    }
    var sum = w.reduce(function (a, b) { return a + b; }, 0) || 1;
    return {
      district: d,
      weights: w.map(function (v) { return v / sum; }),
      confidence: conf,
      basis: basis
    };
  }
  // Skin-tone ranges per sampling group (hex). A range within every group,
  // overlapping between groups: appearance is sampled, never a uniform.
  var SKIN = {
    white:      [0xf6d7b8, 0xf0c8a0, 0xe8b98d, 0xdfa878, 0xd29a68, 0xc98f63],
    black:      [0x96613a, 0x8d5524, 0x7a4416, 0x6b3a1a, 0x5c3317, 0x4a2a14],
    hispanic:   [0xeec39f, 0xe0aa7e, 0xd29a68, 0xc68642, 0xa9713f, 0x8d5524],
    asian:      [0xf1c27d, 0xe8b88a, 0xdcae7a, 0xc9995c, 0xb07a45, 0x9c6644],
    indigenous: [0xd29a68, 0xc68642, 0xb07a45, 0x9c6644, 0x8d5524, 0x7a4a28],
    multi:      [0xf0c8a0, 0xe0aa7e, 0xc68642, 0xa9713f, 0x8d5524, 0x6b3a1a]
  };
  function jitter(hex, rnd) {
    var f = 0.94 + rnd() * 0.12;
    var r = Math.min(255, Math.round(((hex >> 16) & 255) * f));
    var g = Math.min(255, Math.round(((hex >> 8) & 255) * f));
    var b = Math.min(255, Math.round((hex & 255) * f));
    return (r << 16) | (g << 8) | b;
  }
  // sample(x,z,era,rnd) -> {group, skin, district, confidence}
  // rnd: function returning [0,1). Fictional resident only.
  function sample(x, z, era, rnd) {
    rnd = rnd || Math.random;
    var info = weightsAt(x, z, era), r = rnd(), acc = 0, gi = 0;
    for (var i = 0; i < info.weights.length; i++) {
      acc += info.weights[i];
      if (r <= acc) { gi = i; break; }
      gi = i;
    }
    var group = GROUPS[gi], pal = SKIN[group];
    var skin = jitter(pal[Math.floor(rnd() * pal.length)], rnd);
    return { group: group, skin: skin, district: info.district, confidence: info.confidence };
  }
  var METHOD = 'The people walking these streets are fictional residents, ' +
    'sampled from aggregate published census composition for this part of ' +
    'the city and this year — U.S. decennial census and ACS for Port ' +
    'Huron, Statistics Canada for Sarnia. South Park, the factory-town ' +
    'south side, has carried the city\u2019s largest Black and Hispanic ' +
    'shares since the Holmes Foundry migration of c.1917; Aamjiwnaang ' +
    'First Nation, across the river, is an Anishinaabe community whose ' +
    'history long predates both cities. No identity is assigned to any ' +
    'real person, house, or address. Census categories changed over time ' +
    '(Hispanic origin from 1970, two or more races from 2000, Canadian ' +
    'visible-minority and Indigenous-identity questions), and early ' +
    'censuses undercounted Indigenous, Black, and immigrant residents, ' +
    'so early-era shares are labelled estimated or bracketed, not exact.';
  window.__censusPeople = {
    sample: sample, weightsAt: weightsAt, districtAt: districtAt,
    GROUPS: GROUPS, METHOD: METHOD
  };
})();
