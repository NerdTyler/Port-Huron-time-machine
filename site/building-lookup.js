/* Port Huron Time Machine — building lookup by name.
   the maintainer 2026-12-25: "alow building look ups by name, like st mary
   church or port huron northern".

   The address index only carried 676 generic named places; the town's
   curated inventories (churches, schools, public buildings, hospitals,
   bars, gas stations, heroes, demolished landmarks, parks, statues,
   bespoke placements, flag sites, docked ships) lived in their model
   modules and were invisible to search. This collector harvests those
   inventories at runtime — one shared source, no forked name table —
   and hands address-search.js rich records: category, address,
   aliases, historical names with era years, from/to life years.
   Records for the same place from several modules merge (richest
   source wins the pin); separate branches of a chain stay separate.
   No owner/personal data: public place names and addresses only. */
(function (root) {
'use strict';

function norm(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/['’]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/\bsaint\b/g, 'st').replace(/\bpresbysterian\b/g, 'presbyterian');
}
/* Canonical merge key: punctuation/qualifier-insensitive, so
   "St. Joseph Catholic Church, Port Huron" (heroes) merges with
   "St. Joseph Catholic Church" (public buildings). City qualifiers
   only strip at the end, where they disambiguate nothing locally. */
function canon(label) {
  return norm(label)
    .replace(/\b(port huron|sarnia|point edward|fort gratiot)\s*$/, '')
    .replace(/\s+/g, ' ').trim();
}
function inferCategory(label) {
  const n = ' ' + norm(label) + ' ';
  if (/\b(church|chapel|parish|cathedral|mosque|synagogue|temple|kingdom hall)\b/.test(n)) return 'church';
  if (/\b(school|collegiate|academy|high school|elementary|hs)\b/.test(n)) return 'school';
  if (/\b(college|university|sc4)\b/.test(n)) return 'college';
  if (/\b(hospital|medical center|medical centre|clinic)\b/.test(n)) return 'hospital';
  if (/\b(mall|plaza|marketplace)\b/.test(n)) return 'mall';
  if (/\b(park|beach|cemetery|golf|trail|marina|playground)\b/.test(n)) return 'park';
  if (/\b(museum|library|gallery|theatre|theater|arena|stadium|fieldhouse)\b/.test(n)) return 'landmark';
  if (/\b(hotel|inn|suites|motel)\b/.test(n)) return 'hotel';
  if (/\b(bar|tavern|pub|lounge|brewery)\b/.test(n)) return 'bar';
  if (/\b(fire|police|courthouse|city hall|post office|municipal|county)\b/.test(n)) return 'public building';
  if (/\b(restaurant|cafe|coffee|pizza|burger|grill|diner|bakery|coney)\b/.test(n)) return 'restaurant';
  if (/\b(bank|credit union)\b/.test(n)) return 'bank';
  if (/\b(pharmacy|drug)\b/.test(n)) return 'pharmacy';
  return 'place';
}
/* Curated spoken aliases: what people actually type. Keyed by canon(). */
const ALIASES = {
  'port huron northern hs': ['Port Huron Northern', 'Northern High School', 'PHN', 'Northern'],
  'port huron high school': ['PHHS', 'Port Huron High'],
  'st mary catholic church': ['St Mary Church', 'St Marys', 'Saint Mary'],
  'st mary mccormick catholic academy': ['St Mary School', 'McCormick Academy'],
  'first presbyterian church': ['First Presbyterian'],
  'trinity lutheran church': ['Trinity Lutheran'],
  'mclaren port huron': ['McLaren Hospital', 'Port Huron Hospital', 'the hospital'],
  'lake huron medical center': ['St Joseph Mercy', 'Lake Huron Medical'],
  'bluewater health': ['Sarnia hospital', 'St Josephs Hospital Sarnia'],
  'sarnia general hospital demolished': ['Sarnia General', 'Mitton Street hospital'],
  'sc4 campus erie st': ['SC4', 'St Clair County Community College', 'the college'],
  'sc4 fieldhouse': ['Fieldhouse'],
  'carnegie center port huron museum': ['Port Huron Museum', 'Carnegie Library', 'Carnegie Center'],
  'carnegie library port huron museum': ['Port Huron Museum', 'Carnegie Library'],
  'st clair county courthouse': ['the courthouse', 'county courthouse'],
  'sarnia city hall': ['city hall sarnia'],
  'municipal office center': ['MOC', 'city hall port huron'],
  'st clair county main library': ['main library', 'county library'],
  'sarnia library': ['Sarnia Public Library'],
  'fort gratiot light station': ['Fort Gratiot Light', 'the lighthouse'],
  'huron lightship lv 103': ['Huron Lightship', 'the lightship'],
  'thomas edison depot museum': ['Edison Depot', 'Depot Museum'],
  'sperrys building': ['Sperrys', 'Sperry building', 'Moviehouse'],
  'imperial theatre': ['Capitol Theatre', 'Imperial Theatre Sarnia'],
  'progressive auto sales arena': ['PASA', 'RBC Centre', 'Sarnia arena'],
  'northern collegiate': ['Northern Collegiate Sarnia', 'NCI'],
  'great lakes secondary': ['Great Lakes Secondary School', 'St Clair Secondary'],
  'lambton college': ['Lambton College Sarnia'],
  'birchwood mall': ['the mall fort gratiot'],
  'lambton mall': ['the mall sarnia'],
  'ymca old': ['old YMCA', 'YMCA Fort Street'],
  'u s post office old': ['old post office', '1300 Military post office'],
  'powers diner nicky ds burgerz': ['Powers Diner', 'Nicky Ds', 'Powers'],
  'brass rail bar': ['Brass Rail'],
  'roche bar': ['Roche'],
  'lynchs irish tavern': ['Lynchs'],
  'standard oil red crown': ['Red Crown gas station', '1522 Military gas station'],
  'blue water bridge': ['the bridge'],
  'black river draws': ['drawbridges', 'Military Street Bridge'],
};
function generatedAliases(label) {
  const out = [];
  const clean = String(label || '').replace(/\s+/g, ' ').trim();
  // slash names: each side searchable ("Carnegie Library / Museum")
  for (const part of clean.split('/')) {
    const p = part.trim();
    if (p && p !== clean) out.push(p);
  }
  // parenthetical dropped ("Sarnia General Hospital (demolished)")
  const noParen = clean.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  if (noParen && noParen !== clean) out.push(noParen);
  // comma qualifier dropped ("Imperial Theatre, Sarnia")
  const noComma = clean.replace(/,\s*(Sarnia|Port Huron|Point Edward|Fort Gratiot)\s*$/i, '').trim();
  if (noComma && noComma !== clean) out.push(noComma);
  // HS <-> High School, St <-> Saint handled in tokenisation
  if (/\bHS\b/.test(clean)) out.push(clean.replace(/\bHS\b/, 'High School'));
  if (/High School/.test(clean)) out.push(clean.replace(/High School/, 'HS'));
  return out;
}

function collect(rootObj, ctx) {
  const R = rootObj || {};
  const C = ctx || {};
  const raw = [];
  const add = (label, x, z, meta) => {
    if (!label || !isFinite(x) || !isFinite(z)) return;
    raw.push(Object.assign({label: String(label).trim(), x, z,
      kind: 'building', category: inferCategory(label), aliases: [],
      names: [], from: null, to: null, address: '', priority: 5,
      source: 'named'}, meta || {}));
  };
  const years = names => (names || []).map(n => [n[0], String(n[1])]);

  // --- curated model inventories (richest first) ---
  const pub = R.PHTMPublicBuildings;
  if (pub) for (const b of pub.buildings || []) {
    const from = b.phases && b.phases.length
      ? Math.min(...b.phases.map(p => p[0])) : null;
    const tos = (b.phases || []).map(p => p[1]).filter(Boolean);
    add(b.name, b.x, b.z, {category: inferCategory(b.name) === 'place'
        ? 'public building' : inferCategory(b.name),
      address: b.addr || '', names: years(b.names), from,
      to: tos.length && tos.length === (b.phases || []).length
        ? Math.max(...tos) : null,
      priority: 1, source: 'public-buildings'});
  }
  const hr = R.PHTMHighrise;
  if (hr) for (const t of hr.towers || [])
    add(t.name, t.x, t.z, {category: 'highrise', address: t.addr || '',
      names: years(t.signs), from: t.year || null,
      priority: 1, source: 'highrise-textures'});
  const hosp = R.PHTMHospitals;
  if (hosp) for (const c of hosp.campuses || [])
    add(c.name, c.x, c.z, {category: 'hospital', address: c.addr || '',
      names: years(c.names), from: c.from || null, to: c.to || null,
      priority: 1, source: 'hospitals'});
  const gc = R.PHTMGasChurches;
  if (gc) {
    for (const r of gc.churches || [])
      add(r[0], r[1], r[2], {category: 'church',
        from: r[6] || null, priority: 2, source: 'churches'});
    for (const r of gc.schools || [])
      add(r[0], r[1], r[2], {category: 'school',
        from: r[6] || null, priority: 2, source: 'schools'});
    for (const r of (gc.fuel || []).concat(gc.heroGas || []))
      add(r[0], r[1], r[2], {category: 'gas station',
        from: r[6] || null, priority: 3, source: 'gas-stations',
        aliases: ['gas station']});
    for (const r of gc.districts || [])
      add(r[0].toLowerCase().replace(/\b\w/g, c => c.toUpperCase()),
        r[1], r[2], {category: 'historic district', priority: 3,
        source: 'historic-districts'});
  }
  const vic = R.PHTMVictorian;
  if (vic) for (const r of vic.houses || [])
    add(r.name, r.x, r.z, {category: 'historic house',
      address: r.addr || '', from: r.from || null,
      priority: r.hero ? 2 : 3, source: 'victorian-homes',
      aliases: r.key === 'castle' ? ['Castle House', 'Thomson House'] :
        r.key === 'jenkinson' ? ['Jenkinson House'] :
        r.key === 'davidson' ? ['Davidson House'] : []});
  const koa = R.PHTMKoa;
  if (koa) add(koa.site.name, koa.site.x, koa.site.z,
    {category: 'campground', address: koa.site.addr,
     from: koa.site.from, priority: 2, source: 'koa-cabins',
     aliases: ['KOA', 'KOA cabins', 'Port Huron KOA']});
  const tun = R.PHTMTunnels;
  if (tun) {
    add(tun.car.name, tun.car.x, tun.car.z, {category: 'tunnel',
      address: 'Pine Grove Avenue under Blue Water Bridge plaza',
      from: tun.car.from, priority: 1, source: 'tunnels',
      aliases: ['Blue Water Bridge tunnel', 'tunnel under the bridge',
        'Pine Grove tunnel', 'car tunnel']});
    add('St. Clair Tunnel', tun.rail.x, tun.rail.z, {category: 'rail tunnel',
      address: 'Port Huron portal, east of 16th Street',
      names: [[1891, 'St. Clair Tunnel'],
        [2004, 'Paul M. Tellier Tunnel']],
      from: tun.rail.from, priority: 1, source: 'tunnels',
      aliases: ['rail tunnel', 'train tunnel', 'tunnel under the river',
        'Paul M. Tellier Tunnel', 'Tellier Tunnel']});
  }
  const ms = R.PHTMMemorialStadium;
  if (ms) add(ms.site.name, ms.site.x, ms.site.z,
    {category: 'stadium', address: ms.site.addr,
     from: ms.site.from, priority: 1, source: 'memorial-stadium',
     aliases: ['Memorial Recreation Park', 'Memorial Park stadium',
      'Port Huron stadium']});
  const lc = R.PHTMLexStClairCapac;
  if (lc) for (const s of lc.sites || [])
    add(s.name, s.x, s.z, {category: 'landmark', address: s.addr || '',
      from: s.from || null, priority: 1, source: 'lexington-stclair-capac'});
  const ch = R.PHTMCityHall;
  if (ch) for (const s of ch.sites || [])
    add(s.name, s.x, s.z, {category: 'city hall', address: s.addr || '',
      from: s.from || null, to: s.to || null, priority: 1,
      source: 'city-hall',
      aliases: s.key === 'ph-moc' ? ['city hall', 'Municipal Office Center', 'MOC'] :
        s.key === 'ph-old' ? ['old city hall', 'county courthouse 1873'] :
        s.key === 'sarnia' ? ['Sarnia city hall'] : ['Sarnia town hall']});
  const ff = R.PHTMFastFood;
  if (ff) for (const s of ff.sites || [])
    add(s[0], s[1], s[2], {category: 'fast food', address: '',
      from: ff.chains[s[0]] ? ff.chains[s[0]].from : null,
      priority: 3, source: 'fast-food'});
  const bars = R.PHTMBars;
  if (bars) for (const b of bars.bars || [])
    add(b.name, b.x, b.z, {category: 'bar', address: b.addr || '',
      names: years(b.names),
      from: b.names && b.names.length ? b.names[0][0] : null,
      priority: 2, source: 'bars'});
  const demo = R.PHTMDemolished;
  if (demo) for (const r of demo.RECORDS || [])
    add(r.name, r.x, r.z, {category: 'demolished landmark',
      address: r.addr || '', from: r.built || null,
      to: r.demolished || null, priority: 2, source: 'demolished',
      note: r.demolished ? 'demolished ' + r.demolished : ''});
  for (const h of C.heroPlacements || [])
    add(h.name, h.x, h.z, {category: inferCategory(h.name) === 'place'
        ? 'landmark' : inferCategory(h.name),
      priority: 1, source: 'heroes',
      from: parseInt(h.yearBuilt, 10) || null,
      to: h.yearGone || null});
  const bespoke = R.PHTMBespoke;
  if (bespoke) for (const p of bespoke.placement || [])
    add(p.name, p.x, p.z, {category: 'landmark', from: p.yearFrom || null,
      to: p.yearTo || null, priority: 3, source: 'bespoke'});
  const statues = R.PHTMStatues;
  if (statues) for (const p of statues.placement || [])
    add(p.name, p.x, p.z, {category: 'statue', from: p.yearFrom || null,
      priority: 3, source: 'statues'});
  const landmarks = R.PHTMLandmarks;
  if (landmarks) for (const p of landmarks.placement || [])
    add(p.name, p.x, p.z, {category: 'landmark', from: p.yearFrom || null,
      to: p.yearTo || null, priority: 2, source: 'landmarks',
      aliases: /Beards Hills/.test(p.name) ? ['Beards Hills',
        'Port Huron State Game Area', 'Beard Hills'] : []});
  const rests = R.PHTMRestaurants;
  if (rests) for (const r of rests.restaurants || [])
    add(r.name, r.x, r.z, {category: 'restaurant', address: r.addr || '',
      names: years(r.names), from: r.names[0][0],
      to: r.to || null, priority: 2, source: 'restaurants',
      aliases: /Coney/.test(r.name) ? ['coney island'] :
        /Cheap Charlie/.test(r.name) ? ['Cheap Charlies'] : []});
  const flags = R.PHTMFlags;
  if (flags) for (const s of flags.sites || [])
    add(s.name, s.x, s.z, {from: s.yearFrom || null,
      to: s.yearTo || null, priority: 4, source: 'flag-sites'});
  const ships = R.PHTMDockedShips;
  if (ships) {
    const shipNames = {acacia: 'USCGC Acacia', bramble: 'USCGC Bramble',
      hollyhock: 'USCGC Hollyhock', utb41: 'Coast Guard 41-foot utility boat',
      rbm: 'Coast Guard 45-foot response boat',
      rbs25: 'Coast Guard 25-foot response boat',
      manitou: 'Manitou icebreaking tug', deckBarge: 'Malcolm Marine deck barge',
      huronLadyI: 'Huron Lady I', huronLadyII: 'Huron Lady II',
      ducI: "Duc d'Orleans I", ducII: "Duc d'Orleans II",
      coveIsle: 'CCGS Cove Isle', griffon: 'CCGS Griffon',
      tashmoo: 'Steamer Tashmoo'};
    for (const v of ships.fleet || [])
      if (shipNames[v.key])
        add(shipNames[v.key], v.x, v.z, {category: 'docked ship',
          from: v.from || null, to: v.to >= 2027 ? null : v.to,
          priority: 3, source: 'docked-ships'});
  }

  // --- data layers passed by the integrator ---
  const parks = C.parksData || {};
  for (const p of parks.parks || []) {
    if (!p.name || !p.pts || p.pts.length < 2) continue;
    let cx = 0, cz = 0;
    for (let i = 0; i + 1 < p.pts.length; i += 2) { cx += p.pts[i]; cz += p.pts[i + 1]; }
    const n = p.pts.length / 2;
    add(p.name, cx / n, cz / n, {category: p.kind === 'beach' ? 'beach'
        : p.kind === 'cemetery' ? 'cemetery' : 'park',
      from: p.era || null, priority: 3, source: 'parks'});
  }
  for (const f of parks.facilities || [])
    if (f.name) add(f.name, f.x, f.z, {category: 'park facility',
      from: f.era || null, priority: 4, source: 'park-facilities'});
  const poiCat = {place_of_worship: 'church', school: 'school',
    prep_school: 'school', fuel: 'gas station', restaurant: 'restaurant',
    fast_food: 'restaurant', cafe: 'cafe', pharmacy: 'pharmacy',
    bank: 'bank', hotel: 'hotel', pub: 'bar', bar: 'bar',
    museum: 'museum', theatre: 'theatre', police: 'public building',
    fire_station: 'public building', post_office: 'public building',
    courthouse: 'public building', clinic: 'clinic',
    community_centre: 'community centre', events_venue: 'venue',
    marketplace: 'market', apartment: 'apartments'};
  for (const p of parks.pois || [])
    add(p[0], p[1], p[2], {category: poiCat[p[3]] || 'place',
      priority: 4, source: 'pois'});
  for (const a of (C.index && C.index.named) || [])
    add(a[0], a[1], a[2], {priority: 5, source: 'named-places'});
  for (const a of C.landmarks || [])
    add(a[0], a[1], a[2], {category: inferCategory(a[0]),
      priority: 4, source: 'landmarks'});

  // --- aliases, then merge same place across sources ---
  for (const r of raw) {
    const extra = generatedAliases(r.label)
      .concat(ALIASES[canon(r.label)] || [])
      .concat((r.names || []).map(n => n[1]));
    r.aliases = [...new Set((r.aliases || []).concat(extra))]
      .filter(a => norm(a) !== norm(r.label));
  }
  raw.sort((a, b) => a.priority - b.priority);
  const merged = [];
  const byCanon = new Map();
  for (const r of raw) {
    const key = canon(r.label);
    const sibs = byCanon.get(key) || [];
    // Same place: same canonical name within 600 m (module pins for one
    // campus/hero disagree by up to a few hundred metres). Branches of
    // a chain further apart stay distinct; nearer branches merge only
    // when one record is a curated inventory pinning the same site.
    let hit = sibs.find(s => Math.hypot(s.x - r.x, s.z - r.z) < 600 &&
      (Math.hypot(s.x - r.x, s.z - r.z) < 120 ||
       s.priority <= 2 || r.priority <= 2));
    if (!hit) {
      // "SC4 campus" (flag site) vs "SC4 campus, Erie St" (hero):
      // subset name, same category, same ground = same place.
      const rt = key.split(' ');
      hit = merged.find(s => s.category === r.category &&
        Math.hypot(s.x - r.x, s.z - r.z) < 75 &&
        (canon(s.label).split(' ').every(t => rt.includes(t)) ||
         rt.every(t => canon(s.label).split(' ').includes(t))) &&
        Math.min(rt.length, canon(s.label).split(' ').length) >= 2);
    }
    if (!hit) {
      merged.push(r); sibs.push(r); byCanon.set(key, sibs);
      continue;
    }
    // merge metadata into the richer (earlier-sorted) record
    hit.aliases = [...new Set(hit.aliases.concat(r.aliases, [r.label]))]
      .filter(a => norm(a) !== norm(hit.label));
    if (!hit.address && r.address) hit.address = r.address;
    if (!hit.names.length && r.names.length) hit.names = r.names;
    if (hit.from == null && r.from != null) hit.from = r.from;
    if (hit.to == null && r.to != null) hit.to = r.to;
    if (hit.category === 'place' && r.category !== 'place')
      hit.category = r.category;
    hit.sources = [...new Set((hit.sources || [hit.source]).concat(r.source))];
  }
  const counts = {total: merged.length, raw: raw.length, byCategory: {},
    bySource: {}};
  for (const r of merged) {
    counts.byCategory[r.category] = (counts.byCategory[r.category] || 0) + 1;
    counts.bySource[r.source] = (counts.bySource[r.source] || 0) + 1;
  }
  return {records: merged, counts};
}

const api = {collect, norm, canon, inferCategory};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
root.PHTMBuildingLookup = api;
})(typeof window !== 'undefined' ? window : globalThis);
