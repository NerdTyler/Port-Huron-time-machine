/* Port Huron Time Machine — address teleport search.
   the maintainer 2026-12-24: "make sure any address is teleportable, i want
   someone to be able to put in their own address and see it in the game"
   Tolerant parser (St/Street, directionals, unit/apt/lot, ZIP/postal,
   Sarnia formats), fuzzy/typo suggestions, intersections, coordinates,
   and labelled interpolation along a street's known address range when
   the exact number has no point. No owner data: addresses only.
   Pure logic, node-testable (address-search-selftest.mjs).
   Building lookup by name (2026-12-25): rich records from
   building-lookup.js search by label, alias, historical name,
   category and address number, era-annotated by the caller. */
(function (root) {
'use strict';
const SUFFIX = {st:'street',str:'street',street:'street',ave:'avenue',av:'avenue',avenue:'avenue',
 rd:'road',road:'road',dr:'drive',drive:'drive',ln:'lane',lane:'lane',ct:'court',court:'court',
 pl:'place',place:'place',blvd:'boulevard',boulevard:'boulevard',hwy:'highway',highway:'highway',
 pkwy:'parkway',parkway:'parkway',trl:'trail',trail:'trail',cir:'circle',circle:'circle',
 cres:'crescent',crescent:'crescent',ter:'terrace',terrace:'terrace',sq:'square',square:'square',
 row:'row',walk:'walk',way:'way',line:'line',sideroad:'sideroad',concession:'concession',
 fwy:'freeway',freeway:'freeway',expy:'expressway',expressway:'expressway'};
const DIR = {n:'north',north:'north',s:'south',south:'south',e:'east',east:'east',w:'west',west:'west',
 ne:'northeast',northeast:'northeast',nw:'northwest',northwest:'northwest',
 se:'southeast',southeast:'southeast',sw:'southwest',southwest:'southwest'};
const ORD = {first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,
 eleventh:11,twelfth:12,thirteenth:13,fourteenth:14,fifteenth:15,sixteenth:16,seventeenth:17,
 eighteenth:18,nineteenth:19,twentieth:20,twentyfirst:21,twentysecond:22,twentythird:23,
 twentyfourth:24,twentyfifth:25,twentysixth:26,twentyseventh:27,twentyeighth:28,twentyninth:29,
 thirtieth:30,thirtyfirst:31};
const CITIES = ['port huron','fort gratiot','sarnia','point edward','village of point edward',
 'marysville','kimball','port huron township','st clair','saint clair',
 'jeddo','wadhams','lakeport','north lakeport','clyde','burtchville','grant',
 'ruby','smiths creek','sparlingville','north street','atkins','abbottsford',
 'gardendale','keewahdin','south park','tappan','blaine','thornton','corunna',
 'fort gratiot township','kimball township','clyde township','burtchville township',
 'grant township','st clair township','saint clair township'];
/* Shoreline centreline side test (expansion 2026-12-25): replaces the
   straight x>2900 split, wrong at Marysville/Lakeport latitudes. */
const SHORELINE_AS=[[-33000,-5200],[-29800,-5000],[-26000,-4200],[-22000,-2400],[-19000,-600],[-14000,-1400],[-10000,-600],[-6000,600],[-3000,1500],[-1000,2150],[1000,2600],[2600,2900],[4500,2750],[6500,2500],[8500,1500],[10500,200],[12500,-500],[16000,-1100],[20000,-1750],[25000,-1900]];
function eastOfShoreAS(x,z){
  const s=SHORELINE_AS;
  if(z<=s[0][0])return x>s[0][1];
  for(let i=1;i<s.length;i++)if(z<=s[i][0]){
    const tt=(z-s[i-1][0])/(s[i][0]-s[i-1][0]);
    return x>s[i-1][1]+(s[i][1]-s[i-1][1])*tt;
  }
  return x>s[s.length-1][1];
}
function tokens(s) {
  s = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/['’]/g, '').replace(/&/g, ' and ')
    .replace(/(\d+)\s*(?:st|nd|rd|th)\b/g, '$1')
    .replace(/[^a-z0-9#]+/g, ' ').trim();
  if (!s) return [];
  const out = [];
  for (let t of s.split(/\s+/)) {
    if (ORD[t]) t = String(ORD[t]);
    if (t === 'saint') t = 'st';
    if (t === 'presbysterian') t = 'presbyterian'; // OSM typo in source
    if (t === 'hs') { out.push('high', 'school'); continue; }
    if (t === 'elem') t = 'elementary';
    if (t === 'jr') t = 'junior';
    if (t === 'sr') t = 'senior';
    if (t === 'ctr') t = 'center';
    if (t === 'centre') t = 'center';
    out.push(t);
  }
  return out;
}
/* Canonical street key: directionals + name + suffix class. "st" is
   street as suffix but saint as name prefix (St Clair) — position decides. */
function streetKey(toks) {
  const t = toks.slice();
  let suffix = '';
  if (t.length > 1 && SUFFIX[t[t.length - 1]]) suffix = SUFFIX[t.pop()];
  const parts = t.map((w, i) => {
    if (DIR[w] && (i === 0 || i === t.length - 1)) return DIR[w];
    return w;
  });
  return {key: parts.join(' ') + (suffix ? ' ' + suffix : ''), name: parts.join(' '), suffix};
}
function parseQuery(raw) {
  let s = String(raw || '').trim();
  // coordinates: "42.97, -82.45" or "42.97 -82.45"
  const cm = s.match(/^(-?\d{1,3}\.\d{3,})\s*[, ]\s*(-?\d{1,3}\.\d{3,})$/);
  if (cm) {
    const a = parseFloat(cm[1]), b = parseFloat(cm[2]);
    if (Math.abs(a) > 20 && Math.abs(a) < 60 && Math.abs(b) > 60 && Math.abs(b) < 130)
      return {type: 'coords', lat: a, lon: -Math.abs(b)};
    if (Math.abs(b) > 20 && Math.abs(b) < 60 && Math.abs(a) > 60 && Math.abs(a) < 130)
      return {type: 'coords', lat: b, lon: -Math.abs(a)};
  }
  // strip ZIP / postal code / province-state
  s = s.replace(/,?\s*\b\d{5}(-\d{4})?\s*$/g, ' ') /* trailing ZIP only: rural house numbers are 5 digits (13533 Hough Rd) */
       .replace(/\b[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d\b/g, ' ')
       /* state/province only trailing — "Michigan Rd" is a street here */
       .replace(/,?\s*\b(MI|Michigan|ON|Ontario|USA|Canada)\s*$/gi, ' ');
  // unit designator anywhere: Apt 4, Unit 137, Lot 30, Suite 200, #4, 1515A handled below
  let unit = null;
  const um = s.match(/\b(?:apt|apartment|unit|suite|ste|lot|trlr|trailer|rm|room|#)\s*\.?\s*([A-Za-z0-9-]+)/i);
  if (um) { unit = um[1].toLowerCase(); s = s.replace(um[0], ' '); }
  let toks = tokens(s);
  // city hint (suffix of query)
  let city = null;
  const joined = toks.join(' ');
  for (const c of CITIES) {
    if (joined === c || joined.endsWith(' ' + c)) {
      city = c; toks = toks.slice(0, toks.length - c.split(' ').length); break;
    }
  }
  if (city && !toks.length)
    return {type: 'text', toks: tokens(city), city: null, unit};
  // intersection: "7th and Court", "Huron & Military", "Court at 7th"
  const ai = toks.indexOf('and');
  const ati = toks.indexOf('at');
  const sep = ai > 0 ? ai : (ati > 0 ? ati : -1);
  if (sep > 0 && sep < toks.length - 1 &&
      (!/^\d+$/.test(toks[0]) || sep === 1)) { // "7th and Court" too
    return {type: 'intersection', a: toks.slice(0, sep), b: toks.slice(sep + 1), city};
  }
  // house number: leading digits, optional letter (1515A) or range (1515-17)
  let number = null, numberSuffix = '';
  if (toks.length && /^\d+[a-z]?$/.test(toks[0])) {
    const m = toks[0].match(/^(\d+)([a-z]?)$/);
    number = parseInt(m[1], 10); numberSuffix = m[2];
    toks = toks.slice(1);
    if (toks.length && /^\d+$/.test(toks[0]) && toks.length > 1 && SUFFIX[toks[1]]) {
      /* "1515 17 Griswold" range remnant — drop range end */
      toks = toks.slice(1);
    }
  }
  if (number != null && toks.length) {
    return {type: 'address', number, numberSuffix, unit, street: toks, city};
  }
  return {type: 'text', toks, city, unit};
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const dp = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]; dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return dp[b.length];
}
function tokenScore(q, cand) {
  /* 0 exact .. higher worse; Infinity = no match */
  if (q === cand) return 0;
  if (cand.startsWith(q) && q.length >= 3) return 1;
  if (q.startsWith(cand) && cand.length >= 3) return 2;
  const d = lev(q, cand);
  if (d === 1 && q.length >= 4) return 3;
  if (d === 2 && q.length >= 7) return 5;
  return Infinity;
}
function createSearch(index, landmarks, manifest) {
  const M = manifest || {};
  const originLat = M.origin_lat ?? 43.0, originLon = M.origin_lon ?? -82.45;
  const mLat = M.m_per_deg_lat ?? 111093, mLon = M.m_per_deg_lon ?? 81541;
  const addr = (index.addr || []).map(([label, x, z]) => {
    const p = parseQuery(label);
    const side = eastOfShoreAS(x, z) ? 'E' : 'W';
    return {label, x, z, side, number: p.number ?? null,
      unit: p.unit || null, numberSuffix: p.numberSuffix || '',
      street: p.street ? streetKey(p.street) : streetKey(tokens(label)),
      city: p.city || (side === 'E' ? 'sarnia' : 'port huron')};
  });
  const byStreet = new Map();
  for (const a of addr) {
    if (a.number == null) continue;
    const k = a.street.key;
    if (!byStreet.has(k)) byStreet.set(k, []);
    byStreet.get(k).push(a);
  }
  for (const list of byStreet.values()) list.sort((p, q) => p.number - q.number);
  const named = (index.named || []).map(([label, x, z]) =>
    ({label, x, z, kind: 'place', toks: tokens(label)}));
  /* Building lookup by name (the maintainer 2026-12-25): landmarks may be rich
     records from building-lookup.js (category/address/aliases/names/
     from/to), not just [label,x,z] chips. */
  const rich = r => Array.isArray(r)
    ? {label: r[0], x: r[1], z: r[2], kind: 'landmark', toks: tokens(r[0])}
    : Object.assign({}, r, {kind: r.kind || 'building',
        toks: tokens(r.label),
        aliasToks: (r.aliases || []).map(a => tokens(a)),
        addrToks: r.address ? tokens(r.address) : [],
        catToks: r.category ? tokens(r.category) : []});
  const streets = (index.streets || []).map(([label, x, z]) =>
    ({label, x, z, kind: 'street', toks: tokens(label.replace(/\(.*?\)/g, ''))}));
  const inters = (index.intersections || []).map(([names, x, z]) =>
    ({names, x, z, keys: names.map(n => streetKey(tokens(n)))}));
  const marks = (landmarks || []).map(rich);
  const citySide = c => !c ? null :
    (c.includes('sarnia') || c.includes('point edward')) ? 'E' : 'W';

  function streetMatchScore(qk, ck) {
    if (qk.key === ck.key) return 0;
    if (qk.name === ck.name && (!qk.suffix || !ck.suffix)) return 1;
    const qt = qk.name.split(' '), ct = ck.name.split(' ');
    if (qt.length !== ct.length) {
      // allow missing directional in query ("Huron" for "North Huron"? no:
      // only when candidate extra token is a directional)
      const extra = ct.filter(w => !qt.includes(w));
      if (extra.length && extra.every(w => Object.values(DIR).includes(w)) &&
          qt.every(w => ct.includes(w))) return 4;
      return Infinity;
    }
    let s = 0;
    for (let i = 0; i < qt.length; i++) {
      const ts = tokenScore(qt[i], ct[i]);
      if (!isFinite(ts)) return Infinity;
      s += ts;
    }
    if (qk.suffix && ck.suffix && qk.suffix !== ck.suffix) s += 6;
    return s + 2;
  }
  function interpolate(q, list) {
    /* list: same-street addresses sorted by number, one side preferred */
    const pts = list.filter(a => !a.unit);
    const src = pts.length >= 2 ? pts : list;
    if (src.length < 2) return null;
    let lo = null, hi = null;
    for (const a of src) {
      if (a.number < q.number && (!lo || a.number > lo.number)) lo = a;
      if (a.number > q.number && (!hi || a.number < hi.number)) hi = a;
    }
    if (lo && hi) {
      const t = (q.number - lo.number) / (hi.number - lo.number);
      return {x: lo.x + (hi.x - lo.x) * t, z: lo.z + (hi.z - lo.z) * t,
        between: [lo.label, hi.label]};
    }
    // short extrapolation beyond the known range, capped
    const a = lo || hi, b = lo ? src[src.indexOf(lo) - 1] : src[src.indexOf(hi) + 1];
    if (!a || !b || a.number === b.number) return null;
    const gap = Math.abs(q.number - a.number);
    const span = Math.abs(a.number - b.number) || 1;
    if (gap > Math.max(200, span * 2)) return null;
    const t = (q.number - b.number) / (a.number - b.number);
    const x = b.x + (a.x - b.x) * t, z = b.z + (a.z - b.z) * t;
    if (Math.hypot(x - a.x, z - a.z) > 600) return null;
    return {x, z, between: [b.label, a.label], extrapolated: true};
  }
  function searchAddress(q, limit) {
    const qk = streetKey(q.street);
    const side = citySide(q.city);
    const hits = [];
    const streetScores = new Map();
    for (const [key, list] of byStreet) {
      const s = streetMatchScore(qk, list[0].street);
      if (isFinite(s)) streetScores.set(key, s);
    }
    for (const [key, ss] of streetScores) {
      const list = byStreet.get(key);
      for (const a of list) {
        if (a.number !== q.number) continue;
        let score = ss * 10;
        if (side && a.side !== side) score += 25;
        if (q.unit) score += (a.unit === q.unit) ? -5 : (a.unit ? 8 : 3);
        else if (a.unit) score += 2;
        if (q.numberSuffix && a.numberSuffix !== q.numberSuffix) score += 4;
        hits.push({label: a.label, x: a.x, z: a.z, kind: 'address',
          tier: 'measured', score});
      }
      // no exact number on a well-matching street: interpolate, labelled
      if (!list.some(a => a.number === q.number) && ss <= 6) {
        const sides = side ? [side] : ['W', 'E'];
        for (const sd of sides) {
          const sub = list.filter(a => a.side === sd);
          const ip = interpolate(q, sub.length >= 2 ? sub : list);
          if (ip) hits.push({
            label: `${q.number} ${q.street.join(' ')} (estimated position)`,
            x: Math.round(ip.x), z: Math.round(ip.z), kind: 'address',
            tier: 'estimated', score: ss * 10 + 15 + (side && sd !== side ? 25 : 0),
            note: `interpolated between ${ip.between[0]} and ${ip.between[1]}`});
        }
      }
    }
    hits.sort((p, r) => p.score - r.score);
    // dedupe near-identical labels/positions
    const out = [], seen = new Set();
    for (const h of hits) {
      const k = h.label.toLowerCase() + '|' + Math.round(h.x / 30) + ',' + Math.round(h.z / 30);
      if (seen.has(k)) continue;
      seen.add(k); out.push(h);
      if (out.length >= (limit || 14)) break;
    }
    return out;
  }
  function searchIntersection(q, limit) {
    const ka = streetKey(q.a), kb = streetKey(q.b);
    const hits = [];
    for (const it of inters) {
      let best = Infinity;
      for (const k1 of it.keys) for (const k2 of it.keys) {
        if (k1 === k2) continue;
        const s = streetMatchScore(ka, k1) + streetMatchScore(kb, k2);
        if (s < best) best = s;
      }
      if (isFinite(best))
        hits.push({label: it.names.join(' & '), x: it.x, z: it.z,
          kind: 'intersection', tier: 'measured', score: best * 10});
    }
    hits.sort((p, r) => p.score - r.score);
    return hits.slice(0, limit || 14);
  }
  function searchText(q, limit) {
    const qt = q.toks.filter(t => t !== 'the');
    if (!qt.length) return [];
    const side = citySide(q.city);
    const hits = [];
    const pool = [...marks, ...named, ...streets];
    for (const e of pool) {
      const sets = [e.toks, ...(e.aliasToks || [])];
      let best = Infinity;
      for (const set of sets) {
        if (!set.length) continue;
        let sc = 0, ok = true;
        for (const t of qt) {
          let bs = Infinity;
          for (const c of set) bs = Math.min(bs, tokenScore(t, c));
          if (!isFinite(bs) && e.catToks)
            for (const c of e.catToks) bs = Math.min(bs, tokenScore(t, c));
          if (!isFinite(bs) && e.addrToks && /^\d+$/.test(t))
            for (const c of e.addrToks) bs = Math.min(bs, tokenScore(t, c));
          if (!isFinite(bs)) { ok = false; break; }
          sc += bs;
        }
        if (!ok) continue;
        // exact phrase / full-name match wins; extra candidate tokens
        // cost a little so "St Mary" prefers the church over the academy
        if (set.join(' ') === qt.join(' ')) sc -= 6;
        else if (qt.every(t => set.includes(t))) sc -= 3;
        sc += Math.max(0, set.length - qt.length) * 0.35;
        if (sc < best) best = sc;
      }
      if (!isFinite(best)) continue;
      // A bare generic word ("church", "school") lists that category;
      // a named building outranks a same-word street ("Northern").
      let score = best * 10;
      if (e.kind === 'building') score -= 4 + (5 - (e.priority ?? 5));
      else if (e.kind === 'landmark') score -= 3;
      else if (e.kind === 'street') score += 12;
      else score += 2;
      if (side) score += (eastOfShoreAS(e.x, e.z) ? 'E' : 'W') === side ? -3 : 9;
      hits.push({label: e.label, x: e.x, z: e.z, kind: e.kind,
        category: e.category || null, address: e.address || '',
        names: e.names || [], from: e.from ?? null, to: e.to ?? null,
        note: e.note || '', source: e.source || null,
        tier: 'measured', score});
    }
    hits.sort((p, r) => p.score - r.score || p.label.localeCompare(r.label));
    const out = [], seen = new Set();
    for (const h of hits) {
      // dedupe same place, keep separate branches of a chain
      const k = h.label.toLowerCase() + '|' +
        Math.round(h.x / 150) + ',' + Math.round(h.z / 150);
      if (seen.has(k)) continue;
      seen.add(k); out.push(h);
      if (out.length >= (limit || 14)) break;
    }
    return out;
  }
  function search(raw, limit) {
    const q = parseQuery(raw);
    if (q.type === 'coords') {
      const x = (q.lon - originLon) * mLon, z = (originLat - q.lat) * mLat;
      const inBox = x >= (M.x0 ?? -3000) - 500 && x <= (M.x1 ?? 12300) + 500 &&
                    z >= (M.z0 ?? -5000) - 500 && z <= (M.z1 ?? 7300) + 500;
      return [{label: `${q.lat.toFixed(5)}, ${q.lon.toFixed(5)}` +
        (inBox ? '' : ' (outside the map — clamped)'),
        x: Math.round(x), z: Math.round(z), kind: 'coordinates',
        tier: 'measured', score: 0}];
    }
    if (q.type === 'intersection') {
      const h = searchIntersection(q, limit);
      if (h.length) return h;
    }
    if (q.type === 'address') {
      const h = searchAddress(q, limit);
      if (h.length) return h;
      // fall through: maybe a named place with a number ("1702" style)
      return searchText({toks: [String(q.number), ...q.street]}, limit);
    }
    // reversed address "Griswold St 1515"
    const toks = q.toks;
    if (toks.length >= 2 && /^\d+$/.test(toks[toks.length - 1])) {
      const h = searchAddress({number: parseInt(toks[toks.length - 1], 10),
        street: toks.slice(0, -1), city: q.city, unit: q.unit}, limit);
      if (h.length) return h;
    }
    return searchText(q, limit);
  }
  return {search, parseQuery, counts: {addresses: addr.length,
    streets: byStreet.size, named: named.length, buildings: marks.length,
    intersections: inters.length}};
}

/* Arrival: stand on the street side, facing the building — not inside it.
   buildings: {b:[[h,kind,year,side,[x,z,...]],...]}; streetsData segments. */
function createArrival(buildings, streetsData) {
  const cell = 100, bGrid = new Map(), sGrid = new Map();
  const key = (x, z) => Math.floor(x / cell) + ',' + Math.floor(z / cell);
  const blist = ((buildings && buildings.b) || []).map(rec => {
    const flat = rec[4], pts = [];
    let cx = 0, cz = 0;
    for (let i = 0; i < flat.length; i += 2) { pts.push([flat[i], flat[i + 1]]); cx += flat[i]; cz += flat[i + 1]; }
    cx /= pts.length; cz /= pts.length;
    return {pts, cx, cz};
  });
  for (const b of blist) {
    const k = key(b.cx, b.cz);
    if (!bGrid.has(k)) bGrid.set(k, []);
    bGrid.get(k).push(b);
  }
  const segs = [];
  for (const s of ((streetsData && streetsData.segments) || [])) {
    if (['motorway', 'motorway_link', 'trunk'].includes(s.class)) continue;
    for (let i = 0; i + 1 < s.pts.length; i++)
      segs.push([s.pts[i][0], s.pts[i][1], s.pts[i + 1][0], s.pts[i + 1][1], s.width || 7]);
  }
  for (const sg of segs) {
    const mx = (sg[0] + sg[2]) / 2, mz = (sg[1] + sg[3]) / 2;
    const k = key(mx, mz);
    if (!sGrid.has(k)) sGrid.set(k, []);
    sGrid.get(k).push(sg);
  }
  function near(grid, x, z, r) {
    const out = [], c = Math.ceil(r / cell);
    const gx = Math.floor(x / cell), gz = Math.floor(z / cell);
    for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++)
      for (const v of grid.get((gx + i) + ',' + (gz + j)) || []) out.push(v);
    return out;
  }
  function inPoly(pts, x, z) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, zi] = pts[i], [xj, zj] = pts[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi)
        inside = !inside;
    }
    return inside;
  }
  function arrival(tx, tz) {
    // nearest building (centroid within 90 m, prefer containing target)
    let focus = [tx, tz], bestB = null, bestD = 1e9;
    for (const b of near(bGrid, tx, tz, 150)) {
      const d = Math.hypot(b.cx - tx, b.cz - tz);
      const contains = d < 80 && inPoly(b.pts, tx, tz);
      const score = contains ? d - 1000 : d;
      if (score < bestD) { bestD = score; bestB = b; }
    }
    if (bestB && Math.hypot(bestB.cx - tx, bestB.cz - tz) < 90)
      focus = [bestB.cx, bestB.cz];
    // nearest street point to the focus
    let S = null, sD = 1e9, sW = 7;
    for (const sg of near(sGrid, focus[0], focus[1], 200)) {
      const [x1, z1, x2, z2, w] = sg;
      const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz || 1;
      let t = ((focus[0] - x1) * dx + (focus[1] - z1) * dz) / L2;
      t = Math.max(0, Math.min(1, t));
      const px = x1 + dx * t, pz = z1 + dz * t;
      const d = Math.hypot(px - focus[0], pz - focus[1]);
      if (d < sD) { sD = d; S = [px, pz]; sW = w; }
    }
    let ax = tx, az = tz;
    if (S && sD < 160) {
      // stand at the street edge / sidewalk: from centreline toward the
      // building by half road width + 2 m, but stay outside the footprint
      const dx = focus[0] - S[0], dz = focus[1] - S[1];
      const d = Math.hypot(dx, dz) || 1;
      let off = Math.min(sW / 2 + 2.5, Math.max(4, d - 6));
      ax = S[0] + dx / d * off; az = S[1] + dz / d * off;
      let guard = 0;
      while (bestB && inPoly(bestB.pts, ax, az) && guard++ < 12) {
        off -= 2; ax = S[0] + dx / d * off; az = S[1] + dz / d * off;
      }
    } else if (bestB && inPoly(bestB.pts, ax, az)) {
      // no street nearby: step out from centroid to 18 m
      const dx = tx - focus[0], dz = tz - focus[1];
      const d = Math.hypot(dx, dz) || 1;
      ax = focus[0] + dx / d * 18; az = focus[1] + dz / d * 18;
    }
    const yaw = Math.atan2(-(focus[0] - ax), -(focus[1] - az));
    return {x: ax, z: az, yaw, focusX: focus[0], focusZ: focus[1],
      streetDist: S ? Math.round(sD) : null,
      insideBuilding: bestB ? inPoly(bestB.pts, ax, az) : false};
  }
  return {arrival, counts: {buildings: blist.length, streetSegs: segs.length}};
}
const api = {createSearch, createArrival, parseQuery, tokens, streetKey};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
root.PHTMAddressSearch = api;
})(typeof window !== 'undefined' ? window : globalThis);
