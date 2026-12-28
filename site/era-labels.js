/* Era labels (the maintainer 2026-12-25 "are the labels changing for the era").
 * Floating place labels, landmark chips and search results resolve the
 * name a place wore in the slider year. Curated timelines below are
 * documented in the research files cited per entry; places without a
 * timeline are gated by nearest building year (west) or class floor
 * (east, no year data) in index.html -- never shown before they could
 * exist, never renamed by guess. Plain-text names only, no logos. */
(function (root) {
  'use strict';
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[’']/g, "'")
      .replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  /* spans: [fromYear, toYearExclusive, eraName, state]
   * state: '' normal | 'construction' | 'ghost' (demolished, site label)
   *        | 'closed' | 'site' (predecessor/successor on same ground) */
  var T = [
    { match: ['csx railroad bridge', 'pere marquette railroad bridge',
              'pere marquette bascule bridge'],
      spans: [[1898, 1931, 'Pere Marquette swing bridge', 'site'],
              [1931, 1975, 'Pere Marquette Abt bascule bridge', ''],
              [1975, 2023, 'CSX Railroad Bridge (locked raised)', 'closed'],
              [2023, 2100, 'CSX Railroad Bridge site (demolished 2023)', 'ghost']],
      src: 'research-csx-railroad-bridge.md; locked 1975 vs 1980 labelled' },
    { match: ['blue water bridge', 'bridge ca landing'],
      spans: [[1850, 1938, 'Ferry to Canada', 'site'],
              [1938, 1997, 'Blue Water Bridge (1938 span)', ''],
              [1997, 2100, 'Blue Water Bridge', '']],
      src: 'research-bluewater-bridge.md; ferry 1836-1938, revival 1946-57' },
    { match: ['mcmorran', 'mcmorran place', 'mcmorran terrace'],
      spans: [[1873, 1949, 'City Hall / County Courthouse', 'site'],
              [1949, 1958, 'City Hall site (burned 1949)', 'ghost'],
              [1958, 1960, 'McMorran Place (under construction)', 'construction'],
              [1960, 2100, 'McMorran Place', '']],
      src: 'research-fire-losses.md; construction.js SAH groundbreaking 1958' },
    { match: ['birchwood mall'],
      spans: [[1990, 1991, 'Birchwood Mall (under construction)', 'construction'],
              [1991, 2100, 'Birchwood Mall', '']],
      src: 'opening 1990 vs 1991 conflict flagged in construction research' },
    { match: ['lambton mall', 'lambton mall food court'],
      spans: [[1970, 1971, 'Lambton Mall (under construction)', 'construction'],
              [1971, 2100, 'Lambton Mall', '']],
      src: 'construction.js documented start 1970' },
    { match: ['imperial theatre', 'capitol theatre'],
      spans: [[1936, 1988, 'Capitol Theatre', ''],
              [1988, 1997, 'Capitol Theatre (dark)', 'closed'],
              [1997, 2100, 'Imperial Theatre', '']],
      src: 'research-building-interiors.md; reopened 31 Dec 1996 as Imperial' },
    { match: ["veteran's park", 'veterans park', 'victoria park', 'market square'],
      spans: [[1853, 1891, 'Market Square', ''],
              [1891, 1998, 'Victoria Park', ''],
              [1998, 2100, "Veterans Park", '']],
      src: 'research-parks-history.md: bought 1853, renamed 1891, Oct 1998' },
    { match: ['progressive auto sales arena', 'rbc centre',
              'sarnia sports and entertainment centre', 'pasa'],
      spans: [[1998, 2009, 'Sarnia Sports and Entertainment Centre', ''],
              [2009, 2015, 'RBC Centre', ''],
              [2015, 2016, 'Sarnia Sports and Entertainment Centre', ''],
              [2016, 2100, 'Progressive Auto Sales Arena', '']],
      src: 'research-public-buildings-sarnia.md naming-rights eras' },
    { match: ['powers diner', "nicky d's", 'nicky ds burgerz', "j&j's"],
      spans: [[1939, 1975, "Powers Hamburger Stand", ''],
              [1975, 2003, "J&J's", ''],
              [2003, 2011, 'Powers Diner', ''],
              [2011, 2015, 'Powers Diner (closed)', 'closed'],
              [2015, 2021, 'Powers Diner', ''],
              [2021, 2100, "Nicky D's Burgerz", '']],
      src: 'demolished.js Powers timeline; chrome diner 2003' },
    { match: ['old post office', '1300 military'],
      spans: [[1959, 2010, 'U.S. Post Office', ''],
              [2010, 2024, 'Old Post Office (vacant)', 'closed'],
              [2024, 2100, 'Old Post Office site', 'ghost']],
      src: 'demolished.js; razed 2023-24' },
    { match: ['port huron museum', 'carnegie center', 'carnegie centre'],
      spans: [[1904, 1968, 'Carnegie Library', ''],
              [1968, 2100, 'Port Huron Museum, Carnegie Center', '']],
      src: 'public-buildings.js; museum from 3 May 1968' },
    { match: ['st clair county main library', 'st. clair county library'],
      spans: [[1967, 2100, 'St. Clair County Library', '']],
      src: 'public-buildings.js opened Nov 1967' },
    { match: ['lambton county library sarnia', 'sarnia public library'],
      spans: [[1903, 1961, 'Carnegie Library (Victoria Park)', 'site'],
              [1961, 2100, 'Sarnia Public Library', '']],
      src: 'research-public-buildings-sarnia.md; Carnegie demolished 1960/61' },
    { match: ['sarnia city hall'],
      spans: [[1965, 2100, 'Sarnia City Hall', '']],
      src: 'opened 7 May 1965; earlier hall demolished 1954 (demolished layer)' },
    { match: ['st. clair county courthouse', 'st clair county courthouse'],
      spans: [[1873, 1949, 'City Hall / County Courthouse', 'site'],
              [1954, 2100, 'St. Clair County Courthouse', '']],
      src: 'public-buildings.js courthouse 1954 on McMorran ground before' },
    { match: ["sc4 sperry's", 'sc4 cinema at sperry s', "sperry's"],
      spans: [[1893, 1923, "J.B. Sperry store", ''],
              [1923, 2000, "Sperry's", ''],
              [2000, 2016, "Sperry's (closed)", 'closed'],
              [2016, 2025, "Sperry's Moviehouse", ''],
              [2025, 2100, "SC4 Cinema at Sperry's", '']],
      src: 'store 1893, block 1923, Moviehouse 2016, SC4 Cinema Nov 2025 (web check 2026-12-26)' },
    { match: ['great lakes maritime center','maritime center'],
      spans: [[2006, 2023, 'Great Lakes Maritime Center', ''],
              [2023, 2025, 'Great Lakes Maritime Center (closed)', 'closed'],
              [2025, 2100, 'Maritime Center site (demolished 2025)', 'ghost']],
      src: 'opened 2006, closed 2023, demolished Feb 2025 (Boatnerd/WGRT)' },
    { match: ['huron lightship'],
      spans: [[1920, 1972, 'Huron Lightship (on station)', ''],
              [1972, 2100, 'Huron Lightship (museum berth)', '']],
      src: 'docked-ships research; dry berth from 1972' },
    { match: ['fort gratiot light'],
      spans: [[1829, 2100, 'Fort Gratiot Light', '']],
      src: 'labels.json documented 1829 tower' },
    { match: ['1515 griswold st'],
      spans: [[1913, 2100, '1515 Griswold St', '']],
      src: 'built 1913, father-in-law photos' },
    { match: ['court st oak oral history'],
      spans: [[1850, 2100, 'Court St oak (oral history)', '']],
      src: 'oral history, removal year unknown -- label carries the caveat' },
    { match: ['indian creek historic'],
      spans: [[1850, 1900, 'Indian Creek', ''],
              [1900, 1950, 'Indian Creek (filling)', ''],
              [1950, 2100, 'Indian Creek (historic)', 'ghost']],
      src: 'research-deep-history-landscape.md anchors, fill date estimated' },
    { match: ['mclaren port huron', 'port huron hospital'],
      spans: [[1882, 1905, 'Port Huron Hospital and Home (White Park)', 'site'],
              [1905, 1919, 'Port Huron Hospital', ''],
              [1919, 2014, 'Port Huron Hospital', ''],
              [2014, 2100, 'McLaren Port Huron', '']],
      src: 'research-hospitals.md phase timeline' },
    { match: ['lake huron medical center', 'st. joseph mercy hospital'],
      spans: [[1954, 2015, 'St. Joseph Mercy Hospital', ''],
              [2015, 2100, 'Lake Huron Medical Center', '']],
      src: 'research-hospitals.md' },
    { match: ['bluewater health', "st. joseph's hospital sarnia"],
      spans: [[1946, 1990, "St. Joseph's Hospital", ''],
              [1990, 2003, "St. Joseph's Health Centre", ''],
              [2003, 2100, 'Bluewater Health', '']],
      src: 'research-hospitals.md' },
    { match: ['sarnia general hospital'],
      spans: [[1896, 2003, 'Sarnia General Hospital', ''],
              [2003, 2011, 'Bluewater Health — Mitton Site', ''],
              [2011, 2018, 'Sarnia General (vacant)', 'closed'],
              [2018, 2100, 'Sarnia General site', 'ghost']],
      src: 'research-hospitals.md; demolished 2017-18' },
    { match: ['germain arena'],
      spans: [[1974, 2015, 'Germain Arena', ''],
              [2015, 2100, 'Germain Arena (closed 2015)', 'closed']],
      src: 'research-parks-history.md built 1973/74 conflict, closed June 2015' },
    { match: ['clearwater arena library', 'clearwater arena'],
      spans: [[1975, 2100, 'Clearwater Arena', '']],
      src: 'pads 1975 and 1978, research-parks-history.md' },
    { match: ['ymca sarnia', 'ymca'],
      spans: [[2000, 2100, 'YMCA', '']],
      src: 'modern facility; floor estimated, no earlier claim' },
    { match: ['downtown huron ave', 'christina st sarnia',
              'point edward waterfront', 'lakeside beach',
              'black river draws', 'pine grove park oak',
              'ancient beach ridge', 'indigenous burial grounds acknowledgment'],
      spans: [[1850, 2100, null, '']],
      src: 'geographic labels, era-neutral by design' },
    /* surrounding-area communities: settlement labels, era-neutral names;
       existence gating handled by born years in index.html */
    { match: ['fort gratiot twp', 'jeddo', 'wadhams', 'lakeport',
              'marysville', 'kimball', 'smiths creek', 'ruby',
              'north street', 'sparlingville', 'keewahdin beach',
              'port huron twp', 'marysville riverfront',
              'wadhams bridge black river', 'mill creek trestle trail',
              'lakeport state park'],
      spans: [[1850, 2100, null, '']],
      src: 'community names; state park/trail modern names gated in index' }
  ];
  var byName = {};
  T.forEach(function (t) {
    t.match.forEach(function (m) { byName[norm(m)] = t; });
  });
  /* resolve(name, year) -> {name,state,conf:'documented'} | null (absent)
   * | undefined (no curated timeline -- caller applies generic gating).
   * span name null = keep the caller's modern label (era-neutral). */
  function resolve(name, year) {
    var t = byName[norm(name)];
    if (!t) return undefined;
    for (var i = 0; i < t.spans.length; i++) {
      var s = t.spans[i];
      if (year >= s[0] && year < s[1])
        return { name: s[2] || name, state: s[3], conf: 'documented', src: t.src };
    }
    return null;
  }
  /* Class floors for named places with no timeline and no building year
   * (east side): the earliest year the modern name could plausibly stand.
   * Estimated tier -- a floor, not a founding claim. */
  function classFloor(name) {
    var n = norm(name);
    if (/\b(mall|plaza|centre|center)\b/.test(n) && /mall/.test(n)) return 1960;
    if (/\b(arena|stadium|fieldhouse)\b/.test(n)) return 1950;
    if (/\b(hotel|inn|suites)\b/.test(n)) return 1950;
    if (/\b(school|collegiate|college|university)\b/.test(n)) return 1900;
    if (/\b(church|chapel|parish|mosque|synagogue)\b/.test(n)) return 1880;
    if (/\b(library|museum|gallery)\b/.test(n)) return 1900;
    if (/\b(hospital|clinic|medical)\b/.test(n)) return 1900;
    if (/\b(park|beach|cemetery|golf|trail|marina)\b/.test(n)) return 1900;
    if (/\b(fire|police|city hall|courthouse|post office)\b/.test(n)) return 1900;
    if (/^(mcdonald|wendy|tim hortons|kroger|walmart|best buy|dollar|subway|pizza|burger|taco|starbucks|canadian tire|home depot|lowes)/.test(n)) return 1960;
    return 1945; /* generic modern business: postwar floor, estimated */
  }
  /* Historical aliases for search: old names find the place, result is
   * annotated with the era name. Coordinates filled by caller matching
   * the modern label where present; x/z here are fallbacks. */
  var ALIASES = [
    ['Capitol Theatre', 'Imperial Theatre'], ['Market Square', "Veteran's Park"],
    ['Victoria Park', "Veteran's Park"], ['RBC Centre', 'Progressive Auto Sales Arena'],
    ['Sarnia Sports and Entertainment Centre', 'Progressive Auto Sales Arena'],
    ["J&J's", 'Powers Diner'], ["Nicky D's", 'Powers Diner'],
    ['St. Joseph Mercy Hospital', 'Lake Huron Medical Center'],
    ["St. Joseph's Hospital", 'Bluewater Health'],
    ['Port Huron Hospital', 'McLaren Port Huron'],
    ['Carnegie Library', 'Port Huron Museum'],
    ['City Hall 1873', 'McMorran'], ['Ferry to Canada', 'Blue Water Bridge']
  ];
  var api = { resolve: resolve, classFloor: classFloor, norm: norm,
              timelines: T, aliases: ALIASES,
              counts: { timelines: T.length,
                        spans: T.reduce(function (a, t) { return a + t.spans.length; }, 0) } };
  root.PHTMEraLabels = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
