// facade-overrides.js — exterior listing-reference facade overrides.
// the maintainer 2026-12-24 12:18 EST: "I want you to get the realtor pictures
// for the outsides of the house at least then if street view isnt
// available"
//
// Reference-only law: public listing exterior photos/descriptions were
// LOOKED at (search-result photo summaries + structured exterior
// fields); written notes only below. No photo is shipped, traced, or
// hotlinked. No bulk scraping. Exterior = street-visible public
// facade. NO interior/floorplan address replication (boundary stands).
//
// Data structure: one record per building with listing evidence.
//   address   normalized street address (key; coords are the match
//             fallback against homeRec centroids, radiusM)
//   x,z       map coords from data/index.json address point
//   side      'W' Port Huron / 'E' Sarnia
//   archetype listing style where stated
//   materials exterior finish from listing structured fields
//   roof      roof type where stated
//   porch     'covered' | 'porch' | null
//   fence/garage/landscaping  street-visible notes
//   wall/roofHex  ONLY where material implies a tone (brick/stone/
//             steel); vinyl colour was not stated in text summaries
//             and is NOT invented — era palette keeps the colour.
//   source    listing host (reference), observed date
//   confidence 'bracketed' = listing structured fields;
//              colour/material tone mapping is estimated.
//   validFrom modern snapshot: overrides apply era >= 2020 only.
//             Earlier eras keep the era-distribution model — a 2026
//             listing says nothing honest about 1950 paint.
(function (global) {
  'use strict';
  var VALID_FROM = 2020;
  var OVERRIDES = [
    { address: '2424 Woodstock Dr', x: -60, z: 228, side: 'W',
      archetype: 'split-level', yearBuilt: 1960,
      materials: ['brick', 'vinyl'], porch: 'porch', fence: 'fenced-yard',
      wall: [138, 90, 72], source: 'Homes.com listing', observed: '2026-12-24',
      confidence: 'bracketed' },
    { address: '1307 Water St', x: 896, z: 1841, side: 'W',
      archetype: 'bungalow', yearBuilt: 1913,
      materials: ['brick', 'vinyl'], roof: 'energystar-shingles',
      porch: 'covered', fence: 'fenced-yard',
      wall: [138, 90, 72], roofHex: [58, 56, 54],
      source: 'brokerage listing (MiRealSource)', observed: '2026-12-24',
      confidence: 'bracketed' },
    { address: '3864 Jack Pine Ln', x: 269, z: -2465, side: 'W',
      archetype: 'ranch', materials: ['brick-front', 'vinyl'],
      porch: 'covered', garage: 'attached-2car',
      wall: [142, 94, 74], source: 'Movoto/brokerage listing',
      observed: '2026-12-24', confidence: 'bracketed' },
    { address: '923 Champlain Road, Sarnia', x: 5943, z: 64, side: 'E',
      archetype: 'bungalow', yearBuilt: 1962,
      materials: ['brick', 'aluminum-vinyl'], roof: 'steel-2025',
      garage: 'detached', driveway: 'paved-single',
      wall: [140, 92, 72], roofHex: [96, 100, 104],
      source: 'REALTOR.ca listing', observed: '2026-12-24',
      confidence: 'bracketed' },
    { address: '1013 Germain Street, Sarnia', x: 6411, z: 2795, side: 'E',
      archetype: 'bungalow', yearBuilt: 1955, materials: ['brick'],
      fence: 'fenced-yard', garage: 'detached-1.5car',
      driveway: 'concrete-double', wall: [136, 88, 70],
      source: 'REALTOR.ca listing', observed: '2026-12-24',
      confidence: 'bracketed' },
    { address: '997 Hollands Avenue, Sarnia', x: 6407, z: 900, side: 'E',
      archetype: 'bungalow', materials: ['brick', 'vinyl'],
      porch: 'covered', landscaping: 'landscaped-yard',
      garage: 'detached-1.5car', driveway: 'concrete',
      wall: [140, 92, 72], source: 'REALTOR.ca listing',
      observed: '2026-12-24', confidence: 'bracketed' },
    { address: '880 Champlain Road, Sarnia', x: 5892, z: 223, side: 'E',
      archetype: 'bungalow', yearBuilt: 1966,
      materials: ['brick', 'aluminum-vinyl'], roof: 'updated-shingles',
      landscaping: 'landscaped-corner-lot', driveway: 'concrete-double',
      wall: [140, 92, 72], roofHex: [62, 60, 58],
      source: 'REALTOR.ca listing', observed: '2026-12-24',
      confidence: 'bracketed' },
    { address: '878 Michigan Avenue, Sarnia', x: 5879, z: 309, side: 'E',
      archetype: 'bungalow', yearBuilt: 1964, materials: ['brick'],
      garage: 'detached', driveway: 'concrete',
      wall: [136, 88, 70], source: 'REALTOR.ca listing',
      observed: '2026-12-24', confidence: 'bracketed' },
    { address: '855 Magnolia Lane, Sarnia', x: 7676, z: 997, side: 'E',
      archetype: 'bungalow', yearBuilt: 2021, materials: ['brick', 'stone'],
      porch: 'covered', wall: [146, 108, 88],
      source: 'REALTOR.ca listing', observed: '2026-12-24',
      confidence: 'bracketed' },
    { address: '165 Alex Cameron Court, Sarnia', x: 8818, z: 4117, side: 'E',
      archetype: 'bungalow', yearBuilt: 1999, materials: ['brick'],
      fence: 'fenced-yard', landscaping: 'landscaped',
      garage: 'attached', driveway: 'concrete-double',
      wall: [138, 90, 72], source: 'REALTOR.ca listing',
      observed: '2026-12-24', confidence: 'bracketed' },
    { address: '332 Graham Coughtry Court, Sarnia', x: 9014, z: 4159, side: 'E',
      archetype: 'bungalow', yearBuilt: 2013, materials: ['brick'],
      fence: 'fenced-yard', landscaping: 'manicured',
      garage: 'attached-double', driveway: 'concrete-double',
      wall: [140, 92, 72], source: 'REALTOR.ca listing',
      observed: '2026-12-24', confidence: 'bracketed' }
  ];
  var RADIUS_M = 28; // address point -> building centroid tolerance

  function normAddr(s) {
    return String(s || '').toLowerCase()
      .replace(/,?\s*(sarnia|port huron).*$/, '')
      .replace(/\b(street|st)\b/g, 'st').replace(/\b(avenue|ave)\b/g, 'ave')
      .replace(/\b(road|rd)\b/g, 'rd').replace(/\b(drive|dr)\b/g, 'dr')
      .replace(/\b(lane|ln)\b/g, 'ln').replace(/\b(court|ct)\b/g, 'ct')
      .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var byAddr = {};
  OVERRIDES.forEach(function (o) { byAddr[normAddr(o.address)] = o; });

  // lookup by address string, or by map coords (nearest within radius)
  function facadeOverride(addressOrX, z) {
    if (typeof addressOrX === 'string') {
      return byAddr[normAddr(addressOrX)] || null;
    }
    var best = null, bd = RADIUS_M;
    for (var i = 0; i < OVERRIDES.length; i++) {
      var o = OVERRIDES[i];
      var d = Math.hypot(o.x - addressOrX, o.z - z);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  // Apply to an era palette {wall,roof,trim,door}. Modern snapshot
  // only; returns palette unchanged before VALID_FROM. Material tones
  // replace wall/roof colour; unstated vinyl colour is never invented.
  function applyToPalette(pal, override, eraYear) {
    if (!pal || !override || eraYear < VALID_FROM) return pal;
    var out = { wall: pal.wall, roof: pal.roof, trim: pal.trim, door: pal.door };
    if (override.wall) out.wall = override.wall;
    if (override.roofHex) out.roof = override.roofHex;
    out.facadeOverride = override.address;
    out.facadeConfidence = override.confidence;
    return out;
  }

  var api = {
    version: '1.0.0', VALID_FROM: VALID_FROM, RADIUS_M: RADIUS_M,
    OVERRIDES: OVERRIDES, facadeOverride: facadeOverride,
    applyToPalette: applyToPalette, normAddr: normAddr,
    coverage: {
      sampledListings: 14, matchedToMap: OVERRIDES.length,
      unmatched: ['3219 Stonybrook Lane (outside index)',
                  '2901 26th Street (new build, not in index)',
                  '5763 Telfer Road (outside index)'],
      basis: 'listing exterior structured fields + photo summaries; ' +
             'reference only, no imagery shipped/traced',
      confidence: 'bracketed (materials/porch/roof type); ' +
                  'tone mapping estimated; vinyl colour not stated, not invented'
    }
  };
  global.PHTMFacadeOverrides = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
