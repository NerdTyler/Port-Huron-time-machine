/* Port Huron Time Machine — old downtown + Port Huron-Sarnia ferry.
   the maintainer 2026-12-24: "get the old downtown with the ferry and stuff that
   used to take people across to canada". Research: research-ferry-
   downtown.md (documented / bracketed / estimated per item). Original
   procedural geometry, plain-text signs only, no logos, no traced
   imagery. Convention (heroes-models.js): THREE.Group, ground/water
   y=0, metres, +Z principal front, opts {year} era-gates. Boats float
   at y=0 waterline, bow +X. Terminals face the river via rotationY in
   PLACEMENT. Integrator: position groups at PLACEMENT x/z, suppress
   generic footprints under streetwall segments, re-aim traffic.js
   ferry path at PLACEMENT docks. Absent-era builders return an empty
   group with userData.absent=true (never render a guessed ferry). */
(function (global) {
'use strict';
var MAT = {};
function mat(c) {
  if (!MAT[c]) MAT[c] = new THREE.MeshStandardMaterial(
    { color: c, roughness: 0.92, metalness: 0.0 });
  return MAT[c];
}
function add(g, geo, material, x, y, z, ry, rx, rz) {
  var m = new THREE.Mesh(geo, material);
  m.position.set(x || 0, y || 0, z || 0);
  if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx;
  if (rz) m.rotation.z = rz;
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function box(g, w, h, d, x, y, z, c, ry, rx, rz) {
  return add(g, new THREE.BoxGeometry(w, h, d), mat(c), x, y, z, ry, rx, rz);
}
function cyl(g, rt, rb, h, seg, x, y, z, c, ry, rx, rz) {
  return add(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat(c),
    x, y, z, ry, rx, rz);
}
function gable(g, w, h, d, x, y, z, c, ry) {
  var hw = w / 2, hd = d / 2;
  var v = [-hw,0,-hd, hw,0,-hd, hw,0,hd, -hw,0,hd, -hw,h,0, hw,h,0];
  var idx = [0,1,5, 0,5,4, 2,3,4, 2,4,5, 3,0,4, 1,2,5, 0,3,2, 0,2,1];
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position',
    new THREE.BufferAttribute(new Float32Array(v), 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return add(g, geo, mat(c), x, y, z, ry);
}
/* plain-text sign board; canvas in browser, colour board + userData
   text under Node/selftest. No logos, ever. */
function sign(g, text, w, h, x, y, z, ry, bg, fg) {
  var s = new THREE.Group(); s.position.set(x, y, z);
  s.rotation.y = ry || 0; s.userData.signText = text; g.add(s);
  box(s, w, h, 0.12, 0, 0, 0, bg || 0x22282c);
  if (typeof document !== 'undefined' && document.createElement) {
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = Math.max(48, Math.round(512 * h / w));
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#' + (bg || 0x22282c).toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = fg || '#f2ead8'; ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var fs = Math.min(cv.height * 0.62, 512 / (text.length * 0.62));
    ctx.font = 'bold ' + fs + 'px Georgia, serif';
    ctx.fillText(text, cv.width / 2, cv.height / 2);
    var tex = new THREE.CanvasTexture(cv);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    var face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.15, h - 0.15),
      new THREE.MeshBasicMaterial({ map: tex }));
    face.position.z = 0.08; s.add(face);
  }
  return s;
}
function tag(g, name, era, confidence, note) {
  g.userData = { name: name, era: era, confidence: confidence,
    note: note || '' };
  return g;
}
function absent(name, era, why) {
  var g = new THREE.Group();
  g.userData = { name: name, era: era, absent: true, note: why };
  return g;
}
/* deterministic seed for streetwall variety */
function rnd(seed, salt) {
  var h = 0x811c9dc5, s = seed + '|' + salt;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/* ---------- era logic (research §9) ---------- */
function ferryEra(year) {
  if (year < 1836) return 'none';
  if (year < 1850) return 'sail-horse';
  if (year < 1921) return 'steam';
  if (year <= 1938) return 'auto';
  if (year < 1946) return 'bridge-gap';
  if (year <= 1957) return 'passenger-revival';
  return 'none';
}

/* ---------- boats ---------- */
/* Sidewheel / wooden steam ferry, Grace Dormer (~21 m) to Omar D.
   Conger class. White upperworks, black stack: "small white ferries
   ... in a cloud of black smoke" [documented]. Paddle boxes both
   sides; double-ended river-ferry form [estimated detail]. */
function sidewheelSteamer(opts) {
  var year = (opts && opts.year) || 1900;
  if (year < 1850 || year > 1923)
    return absent('sidewheelSteamer', year,
      'steam ferry era 1850-1923; sail/horse before, auto ferry after');
  var g = new THREE.Group(), L = 26, B = 7.5;
  box(g, L, 1.6, B - 1.6, 0, 0.8, 0, 0x2e3438);            /* hull */
  box(g, 4, 1.4, B - 3.4, L / 2 + 1.2, 0.9, 0, 0x2e3438, 0, 0, 0.0);
  box(g, 4, 1.4, B - 3.4, -L / 2 - 1.2, 0.9, 0, 0x2e3438);
  box(g, L - 2, 0.35, B, 0, 1.75, 0, 0x8a7a62);            /* deck */
  [-1, 1].forEach(function (s) {                           /* paddle boxes */
    box(g, 6.5, 3.4, 1.1, 0, 2.4, s * (B / 2 + 0.35), 0xe8e4da);
    cyl(g, 2.3, 2.3, 0.5, 14, 0, 1.5, s * (B / 2 + 0.35),
      0x5a4632, 0, Math.PI / 2);
  });
  box(g, L - 7, 2.9, B - 2.2, 0, 3.4, 0, 0xf0ece0);        /* cabin */
  for (var i = -4; i <= 4; i++) [-1, 1].forEach(function (s) {
    box(g, 1.1, 1.3, 0.1, i * 2.1, 3.6, s * (B / 2 - 1.05), 0x2c3e46);
  });
  box(g, L - 9, 0.3, B - 1.4, 0, 5.0, 0, 0xd8d2c2);        /* cabin roof */
  box(g, 4.5, 2.2, 3.6, L / 2 - 5.5, 6.2, 0, 0xf0ece0);    /* pilothouse */
  box(g, 4.7, 0.25, 3.9, L / 2 - 5.5, 7.45, 0, 0x3a3f44);
  cyl(g, 0.55, 0.7, 6.5, 10, -2.5, 8.2, 0, 0x1c1c1e);      /* stack */
  cyl(g, 0.85, 0.6, 0.7, 10, -2.5, 11.6, 0, 0x1c1c1e);
  cyl(g, 0.06, 0.09, 7, 6, L / 2 - 2.2, 6.5, 0, 0x6a5a44); /* mast */
  sign(g, year >= 1882 && year <= 1922 ? 'OMAR D. CONGER' : 'FERRY',
    9, 0.9, 0, 2.5, B / 2 + 0.95, 0, 0xf0ece0, '#22282c');
  return tag(g, 'sidewheelSteamer', year, 'bracketed',
    'Grace Dormer/Conger class; name board era-gated, form estimated');
}
/* Auto car ferry, City of Sarnia (I) scale: 107 ft x 29 ft =
   32.6 x 8.8 m, 42 autos + 1000 passengers [documented dims].
   Open car deck with period cars, upper passenger deck, twin stacks
   [estimated arrangement]. Deck load era-gated 1921-1938. */
function carFerry(opts) {
  var year = (opts && opts.year) || 1930;
  if (year < 1921 || year > 1938)
    return absent('carFerry', year, 'auto ferry era 1921-1938 only');
  var g = new THREE.Group(), L = 32.6, B = 8.8;
  box(g, L, 2.0, B - 1.2, 0, 1.0, 0, 0x22282c);            /* steel hull */
  box(g, 5, 1.8, B - 3.6, L / 2 + 1.4, 1.1, 0, 0x22282c);
  box(g, 5, 1.8, B - 3.6, -L / 2 - 1.4, 1.1, 0, 0x22282c);
  box(g, L + 4, 0.35, B, 0, 2.15, 0, 0x4a4f52);            /* car deck */
  [-1, 1].forEach(function (s) {                           /* bulwark */
    box(g, L + 4, 1.0, 0.18, 0, 2.8, s * (B / 2 - 0.1), 0xe8e4da);
  });
  var carCols = [0x1c1c1e, 0x2c3438, 0x3a2a2a, 0x24382c, 0x2a3a5c];
  for (var lane = -1; lane <= 1; lane += 2)
    for (var i = 0; i < 5; i++) {
      var cx = -11 + i * 5.4, cz = lane * 2.1;
      var c = carCols[(i + (lane > 0 ? 2 : 0)) % carCols.length];
      box(g, 4.2, 0.85, 1.7, cx, 2.85, cz, c);             /* period auto */
      box(g, 2.2, 0.8, 1.55, cx - 0.2, 3.65, cz, c);
      box(g, 2.0, 0.55, 1.6, cx - 0.2, 3.62, cz, 0x2c3e46);
    }
  box(g, 13, 2.6, B - 2.4, 0, 5.6, 0, 0xf0ece0);           /* passenger deck */
  for (var j = -3; j <= 3; j++) [-1, 1].forEach(function (s) {
    box(g, 1.2, 1.2, 0.1, j * 1.8, 5.8, s * (B / 2 - 1.15), 0x2c3e46);
  });
  box(g, 13.6, 0.3, B - 1.6, 0, 7.05, 0, 0xd8d2c2);
  box(g, 3.6, 2.0, 3.2, L / 2 - 6.5, 8.2, 0, 0xf0ece0);    /* pilothouse */
  [-3.2, 3.2].forEach(function (x) {
    cyl(g, 0.5, 0.62, 5.5, 10, x, 9.6, 0, 0x1c1c1e);
  });
  sign(g, 'CITY OF SARNIA', 11, 1.0, 0, 4.35, B / 2 + 0.05, 0,
    0xf0ece0, '#22282c');
  return tag(g, 'carFerry', year, 'documented',
    'City of Sarnia dims/capacity documented; arrangement estimated');
}
/* 1946-1957 passenger-only ferry: converted landing barge/craft
   [documented type], small white boat, no cars [documented]. */
function passengerFerry1946(opts) {
  var year = (opts && opts.year) || 1950;
  if (year < 1946 || year > 1957)
    return absent('passengerFerry1946', year,
      'Blue Water Ferry Co. passenger revival 1946-1957 only');
  var g = new THREE.Group(), L = 22, B = 6.5;
  box(g, L, 1.5, B, 0, 0.75, 0, 0x3a4a52);                 /* barge hull */
  box(g, 3.5, 1.3, B - 2, L / 2 + 1, 1.0, 0, 0x3a4a52, 0, 0, -0.18);
  box(g, L - 1, 0.3, B - 0.4, 0, 1.65, 0, 0x8a7a62);
  box(g, L - 6, 2.5, B - 1.8, -0.5, 3.05, 0, 0xf0ece0);    /* cabin */
  for (var i = -3; i <= 3; i++) [-1, 1].forEach(function (s) {
    box(g, 1.3, 1.0, 0.1, -0.5 + i * 2.2, 3.3, s * (B / 2 - 0.85),
      0x2c3e46);
  });
  box(g, L - 5, 0.25, B - 1.2, -0.5, 4.45, 0, 0xd8d2c2);
  box(g, 2.8, 1.9, 2.6, L / 2 - 4.2, 5.5, 0, 0xf0ece0);
  cyl(g, 0.32, 0.4, 3.6, 8, -6, 6.2, 0, 0x22262a);
  sign(g, 'CITY OF PORT HURON', 10, 0.85, -0.5, 2.15, B / 2 + 0.05, 0,
    0xf0ece0, '#22282c');
  return tag(g, 'passengerFerry1946', year, 'bracketed',
    'converted landing craft documented; exact form estimated');
}

/* ---------- dock furniture ---------- */
function customsBooths(opts) {
  var year = (opts && opts.year) || 1930, n = (opts && opts.count) || 3;
  var g = new THREE.Group();
  for (var i = 0; i < n; i++) {
    var x = (i - (n - 1) / 2) * 4.2;
    box(g, 2.2, 2.7, 2.2, x, 1.35, 0, year < 1946 ? 0xe8e0cc : 0xd8d2c2);
    gable(g, 2.7, 0.8, 2.7, x, 2.7, 0, 0x3a3f44);
    box(g, 1.5, 1.0, 0.1, x, 1.7, 1.12, 0x2c3e46);
    box(g, 1.5, 1.0, 0.1, x, 1.7, -1.12, 0x2c3e46);
  }
  sign(g, 'CUSTOMS', 5.5, 0.8, 0, 3.9, 0, 0, 0x22282c);
  return tag(g, 'customsBooths', year, 'estimated',
    'dockside customs inspection documented 1884/1920-24; booth form estimated');
}
/* Queue lanes: painted lanes, posts + rope/rail, period cars waiting.
   Sarnia holiday queue Cromwell->Front->London Rd [documented]. */
function queueLanes(opts) {
  var year = (opts && opts.year) || 1930;
  if (year < 1921 || year > 1938)
    return absent('queueLanes', year, 'auto queue 1921-1938 only');
  var g = new THREE.Group(), lanes = 3, len = 46;
  box(g, len, 0.12, lanes * 3.4 + 1, 0, 0.06, 0, 0x5a5a56); /* apron */
  for (var l = 0; l < lanes; l++) {
    var z = (l - (lanes - 1) / 2) * 3.4;
    box(g, len - 2, 0.05, 0.18, 0, 0.15, z - 1.6, 0xe8e4da);
    for (var i = 0; i < 4; i++) {
      var cx = -len / 2 + 6 + i * 10.5 + (l % 2) * 3;
      var c = [0x1c1c1e, 0x2c3438, 0x3a2a2a][(i + l) % 3];
      box(g, 4.2, 0.85, 1.7, cx, 0.75, z, c);
      box(g, 2.2, 0.8, 1.55, cx - 0.2, 1.55, z, c);
    }
  }
  for (var p = 0; p <= 8; p++) {
    cyl(g, 0.07, 0.07, 1.0, 6, -len / 2 + p * (len / 8), 0.5,
      lanes * 1.7 + 0.4, 0x3a3f44);
    cyl(g, 0.07, 0.07, 1.0, 6, -len / 2 + p * (len / 8), 0.5,
      -lanes * 1.7 - 0.4, 0x3a3f44);
  }
  return tag(g, 'queueLanes', year, 'bracketed',
    'documented Cromwell/Front St queues; lane layout estimated');
}
function streetcarStop(opts) {
  var year = (opts && opts.year) || 1910;
  var side = (opts && opts.side) || 'portHuron';
  var end = side === 'sarnia' ? 1931 : 1930;
  if (year < 1866 || year > end)
    return absent('streetcarStop', year,
      side + ' streetcars ended ' + end + ' [documented]');
  var g = new THREE.Group(), horse = year < (side === 'sarnia' ? 1901 : 1886);
  box(g, 30, 0.1, 3.2, 0, 0.05, 0, 0x6a655c);              /* track bed */
  [-0.72, 0.72].forEach(function (z) {
    box(g, 30, 0.14, 0.09, 0, 0.16, z, 0x8a9096);          /* rails */
  });
  for (var i = -7; i <= 7; i++)
    box(g, 0.35, 0.08, 2.2, i * 2, 0.1, 0, 0x5a4632);      /* ties */
  var car = new THREE.Group(); car.position.set(-3, 0, 0); g.add(car);
  box(car, 8.5, 2.5, 2.4, 0, 1.85, 0, horse ? 0x7a3a2a : 0x2e5a4c);
  box(car, 8.9, 0.3, 2.7, 0, 3.25, 0, 0xd8d2c2);
  box(car, 6.5, 0.7, 2.0, 0, 3.7, 0, 0xd8d2c2);            /* clerestory */
  for (var j = -3; j <= 3; j++) [-1, 1].forEach(function (s) {
    box(car, 0.85, 1.1, 0.08, j * 1.15, 2.25, s * 1.22, 0xf2ead8);
  });
  if (!horse) {
    var pole = cyl(car, 0.04, 0.04, 4.6, 6, -1.5, 5.6, 0, 0x22262a);
    pole.rotation.z = 0.7;
    box(g, 30, 0.05, 0.05, 0, 6.9, 0, 0x22262a);           /* trolley wire */
    [-13, 13].forEach(function (x) {
      cyl(g, 0.09, 0.11, 7, 6, x, 3.5, 2.2, 0x4a3a2a);
    });
  } else {
    box(car, 1.6, 1.1, 0.7, 5.6, 1.15, 0, 0x4a3626);       /* horse, stylised */
    box(car, 0.8, 0.55, 0.45, 6.7, 1.75, 0, 0x4a3626);
  }
  cyl(g, 0.06, 0.06, 3.4, 6, 6, 1.7, 2.6, 0x3a3f44);      /* stop pole */
  sign(g, side === 'sarnia' ? 'FERRY DOCK' : 'FERRY', 2.6, 0.6,
    6, 3.3, 2.6, 0, 0x22282c);
  return tag(g, 'streetcarStop', year, 'bracketed',
    (side === 'sarnia'
      ? 'Sarnia Street Railway Front St, horse 1875-1901, electric to 1931'
      : 'Port Huron Huron Ave line, horse 1866, electric 1886-1930') +
    ' [documented]; car form estimated');
}

/* ---------- terminals, both sides, era variants ---------- */
/* side: 'portHuron' | 'sarnia'. Front (+Z) faces land/queue; slip and
   apron reach -Z toward the river. Rotate in PLACEMENT per shore. */
function ferryTerminal(opts) {
  var year = (opts && opts.year) || 1930;
  var side = (opts && opts.side) || 'sarnia';
  var era = ferryEra(year);
  if (era === 'none' || era === 'bridge-gap')
    return absent('ferryTerminal:' + side, year,
      era === 'none' ? 'no ferry service this year'
                     : 'bridge open, ferry ceased <1yr after Oct 1938');
  var g = new THREE.Group();
  var dest = side === 'sarnia' ? 'FERRY TO PORT HURON' : 'FERRY TO SARNIA';
  /* slip: timber piles + fenders into the river (-Z) */
  for (var i = 0; i < 5; i++) [-7, 7].forEach(function (x) {
    cyl(g, 0.22, 0.22, 3.2, 7, x, 0.6, -6 - i * 5, 0x4a3a2a);
  });
  box(g, 16, 0.5, 4, 0, 1.0, -8, 0x8a7a62);                /* landing stage */
  box(g, 34, 0.35, 20, 0, 0.85, 4, 0x7a7264);              /* apron/wharf */
  for (var p = 0; p < 7; p++)
    cyl(g, 0.2, 0.2, 2.6, 7, -16 + p * 5.3, 0.4, -5.5, 0x4a3a2a);
  if (era === 'sail-horse') {
    box(g, 10, 3.2, 6, -6, 2.6, 10, 0x8a6a4a);             /* small shed */
    gable(g, 11, 1.8, 7, -6, 4.2, 10, 0x5a4632);
    sign(g, 'FERRY', 6, 1.0, -6, 3.6, 13.1, 0, 0x3a2a1c);
  } else if (era === 'steam') {
    box(g, 22, 4.6, 9, 0, 3.3, 12, 0x9a7a5a);              /* waiting shed */
    gable(g, 23, 2.6, 10, 0, 5.6, 12, 0x4a4f52);
    box(g, 23, 0.25, 3.2, 0, 4.4, 6.2, 0x3a3f44);          /* canopy */
    for (var c = -4; c <= 4; c++)
      box(g, 1.4, 2.2, 0.12, c * 2.4, 3.2, 7.45, 0x2c3e46);
    sign(g, dest, 15, 1.4, 0, 6.4, 16.6, 0, 0x22282c);
    var cb = customsBooths({ year: year, count: 2 });
    cb.position.set(13, 1.0, 4); g.add(cb);
  } else if (era === 'auto') {
    box(g, 26, 5.2, 10, -4, 3.6, 14, 0xb09a7a);            /* terminal bldg */
    box(g, 27, 0.5, 11, -4, 6.45, 14, 0x3a3f44);
    box(g, 8, 7.5, 10, 12.5, 4.75, 14, 0x9a6a50);          /* ticket tower */
    gable(g, 9, 2.2, 11, 12.5, 8.5, 14, 0x3a3f44);
    for (var w = -4; w <= 3; w++)
      box(g, 1.7, 2.4, 0.12, -4 + w * 2.9, 3.6, 8.95, 0x2c3e46);
    sign(g, dest, 17, 1.6, -4, 7.3, 19.1, 0, 0x22282c);
    sign(g, 'AUTOMOBILES', 9, 1.0, 12.5, 6.2, 19.1, 0, 0x24382c);
    var q = queueLanes({ year: year });
    q.position.set(0, 1.0, 30); q.rotation.y = Math.PI / 2; g.add(q);
    var cb2 = customsBooths({ year: year, count: 3 });
    cb2.position.set(0, 1.0, -1); g.add(cb2);
    /* lamp posts along apron */
    [-15, -5, 5, 15].forEach(function (x) {
      cyl(g, 0.07, 0.09, 5.2, 6, x, 3.6, -4, 0x22262a);
      add(g, new THREE.SphereGeometry(0.32, 8, 6), mat(0xf2e4b8),
        x, 6.35, -4);
    });
  } else { /* passenger-revival 1946-1957: no cars, small terminal */
    box(g, 16, 4.0, 8, 0, 3.0, 12, 0xd8d2c2);
    box(g, 17, 0.4, 9, 0, 5.2, 12, 0x5a6a72);
    for (var v = -3; v <= 3; v++)
      box(g, 1.5, 1.8, 0.12, v * 2.2, 3.2, 7.95, 0x2c3e46);
    sign(g, dest, 13, 1.3, 0, 5.9, 16.1, 0, 0x2a4a6a);
    sign(g, 'PASSENGERS ONLY', 10, 0.9, 0, 1.9, 16.1, 0, 0x22282c);
    var cb3 = customsBooths({ year: year, count: 2 });
    cb3.position.set(11, 1.0, 3); g.add(cb3);
  }
  return tag(g, 'ferryTerminal:' + side, year,
    side === 'sarnia' ? 'bracketed' : 'bracketed',
    side === 'sarnia'
      ? 'foot of Cromwell St / Ferry Dock Hill [documented]; form estimated'
      : 'Black River dock, 1930s St. Clair north of Black River ' +
        '[documented sequence]; form estimated');
}

/* ---------- old downtown streetwall segments ---------- */
var SEGMENTS = {
  'huron-200': { side: 'portHuron', label: 'Huron Ave 200 block',
    built: 1874, gone: 1973, conf: 'bracketed',
    note: 'Howard Block 1874 anchor; west-side renewal losses 1970s' },
  'military-200': { side: 'portHuron', label: 'Military St 200 block',
    built: 1880, gone: 1972, conf: 'estimated',
    note: "People's Bank 6-storey block, demolished early 1970s after fire" },
  'water-500': { side: 'portHuron', label: 'Water St 500 block',
    built: 1880, gone: 1972, conf: 'bracketed',
    note: 'shops beside extant 1877 Federal Building, 526 Water St' },
  'grand-river-500': { side: 'portHuron', label: 'Grand River Ave 500 block',
    built: 1906, gone: 1959, conf: 'documented',
    note: 'Majestic Theatre opened 1906, demolished 1958-59, Majestic Lot' },
  'front-cromwell': { side: 'sarnia', label: 'Front St at Cromwell',
    built: 1892, gone: 1979, conf: 'bracketed',
    note: 'Vendome Hotel 1892-1970s (1970 vs 1979 conflict), Front St wall' },
  'christina-downtown': { side: 'sarnia', label: 'Christina St downtown',
    built: 1880, gone: 1982, conf: 'bracketed',
    note: 'tornado 1953 + Bayside clearance late-1970s-1982' }
};
var TRADES = ['DRY GOODS', 'GROCER', 'DRUGS', 'HARDWARE', 'CAFE',
  'BAKERY', 'CLOTHING', 'FURNITURE', 'JEWELER', 'BARBER', 'BOOKS',
  'SHOES', 'MEATS', 'HOTEL', 'BANK', 'THEATRE', 'RESTAURANT'];
var BRICK = [0x8a4f3a, 0x9a5a42, 0x7a4634, 0xb09a7a, 0xa8765a, 0x8a5a44];
/* One streetwall segment: continuous 2-4 storey brick commercial wall,
   storefronts + awnings + plain-text trade signs, cornice line.
   Generic trades only except documented segment anchors. Era-gated:
   absent before built / after gone (renewal/tornado gap is honest). */
function downtownStreetwall(opts) {
  var year = (opts && opts.year) || 1930;
  var segId = (opts && opts.segment) || 'huron-200';
  var seg = SEGMENTS[segId];
  if (!seg) return absent('streetwall:' + segId, year, 'unknown segment');
  if (year < seg.built || year >= seg.gone)
    return absent('streetwall:' + segId, year,
      seg.label + ' wall ' + seg.built + '-' + (seg.gone - 1) +
      '; gap outside that range is documented loss, not a model bug');
  var g = new THREE.Group(), x = -42;
  var anchorDone = false;
  while (x < 40) {
    var w = 8 + rnd(segId + x, 'w') * 7;
    var storeys = 2 + Math.floor(rnd(segId + x, 's') * 3);
    if (segId === 'military-200' && !anchorDone) storeys = 6;
    if (segId === 'front-cromwell' && !anchorDone) { storeys = 4; w = 28.6; }
    var h = storeys * 3.4 + 0.8, d = 14 + rnd(segId + x, 'd') * 8;
    var c = BRICK[Math.floor(rnd(segId + x, 'c') * BRICK.length)];
    box(g, w, h, d, x + w / 2, h / 2, -d / 2, c);
    box(g, w + 0.4, 0.55, d + 0.4, x + w / 2, h + 0.2, -d / 2, 0xe8e0cc);
    /* storefront: bulkhead, plate glass, door, awning, sign band */
    box(g, w - 1, 0.7, 0.3, x + w / 2, 0.35, 0.15, 0x3f4a44);
    box(g, w - 2.4, 2.3, 0.15, x + w / 2 - 0.5, 1.9, 0.12, 0x24383e);
    box(g, 1.1, 2.6, 0.18, x + w - 1.1, 1.3, 0.12, 0x2e2620);
    var awn = box(g, w - 1.4, 0.12, 1.9, x + w / 2, 3.25, 0.95,
      [0x2e5a4c, 0x7a2e2a, 0x2a3a5c][Math.floor(rnd(segId + x, 'a') * 3)]);
    awn.rotation.x = 0.32;
    var trade = TRADES[Math.floor(rnd(segId + x, 't') * TRADES.length)];
    if (!anchorDone && segId === 'military-200') trade = "PEOPLE'S BANK";
    if (!anchorDone && segId === 'front-cromwell') trade = 'VENDOME HOTEL';
    if (!anchorDone && segId === 'grand-river-500') trade = 'MAJESTIC THEATRE';
    sign(g, trade, Math.min(w - 1, 11), 0.95, x + w / 2, 4.05, 0.18, 0,
      0x22282c);
    /* upper windows */
    var bays = Math.max(2, Math.floor(w / 2.6));
    for (var f = 1; f < storeys; f++)
      for (var b = 0; b < bays; b++)
        box(g, 1.05, 1.7, 0.12,
          x + (b + 0.5) * (w / bays), 3.4 * f + 1.9, 0.06, 0x2c3e46);
    anchorDone = true;
    x += w + 0.15;
  }
  /* sidewalk + curb lamps */
  box(g, 88, 0.18, 3.4, 0, 0.09, 1.9, 0x9a958a);
  [-36, -12, 12, 36].forEach(function (lx) {
    cyl(g, 0.06, 0.08, 4.6, 6, lx, 2.3, 3.2, 0x22262a);
    add(g, new THREE.SphereGeometry(0.28, 8, 6), mat(0xf2e4b8),
      lx, 4.8, 3.2);
  });
  return tag(g, 'streetwall:' + segId, year, seg.conf, seg.note +
    '; generic trades, seeded form [estimated]');
}

/* ---------- placement (corridor metres, research §4) ---------- */
var PLACEMENT = {
  sarniaDock: { x: 3340, z: 3140, rotationYDeg: -90,
    anchor: '1 Ferry Dock Hill [3337,3182], 104 Cromwell [3334,3081]',
    confidence: 'bracketed' },
  portHuronBlackRiverDock: { x: 2380, z: 2620, rotationYDeg: 90,
    anchor: 'Black River mouth, Military St Bridge [2092,2708], ' +
      '112 Grand River Ave [2381,2520]', confidence: 'bracketed' },
  portHuron1930sDock: { x: 2420, z: 2480, rotationYDeg: 90,
    anchor: 'St. Clair shore north of Black River [documented move, ' +
      'exact slip estimated]', confidence: 'estimated' },
  streetcarPortHuron: { x: 2085, z: 2540, rotationYDeg: 0,
    anchor: '231-233 Huron Ave [2085,2540] at Grand River',
    confidence: 'bracketed' },
  streetcarSarnia: { x: 3399, z: 3196, rotationYDeg: 0,
    anchor: '112 Front Street North [3399,3196] at Cromwell',
    confidence: 'bracketed' },
  ferryRoute: { from: [2380, 2620], to: [3340, 3140],
    note: 're-aim traffic.js ferry path here; 1930s from [2420,2480]' }
};
function portHuronDockFor(year) {
  return year >= 1930 ? PLACEMENT.portHuron1930sDock
                      : PLACEMENT.portHuronBlackRiverDock;
}
/* Assembled scene at corridor coords for integrator convenience. */
function buildFerryDowntown(opts) {
  var year = (opts && opts.year) || 1930;
  var g = new THREE.Group();
  function place(child, p) {
    child.position.set(p.x, 0, p.z);
    child.rotation.y = (p.rotationYDeg || 0) * Math.PI / 180;
    g.add(child); return child;
  }
  place(ferryTerminal({ year: year, side: 'sarnia' }),
    PLACEMENT.sarniaDock);
  place(ferryTerminal({ year: year, side: 'portHuron' }),
    portHuronDockFor(year));
  place(streetcarStop({ year: year, side: 'portHuron' }),
    PLACEMENT.streetcarPortHuron);
  place(streetcarStop({ year: year, side: 'sarnia' }),
    PLACEMENT.streetcarSarnia);
  var era = ferryEra(year);
  var boat = era === 'auto' ? carFerry({ year: year })
    : era === 'steam' || era === 'sail-horse'
      ? sidewheelSteamer({ year: Math.max(1850, year) })
    : era === 'passenger-revival' ? passengerFerry1946({ year: year })
    : null;
  if (boat && !boat.userData.absent) {
    var a = portHuronDockFor(year), b = PLACEMENT.sarniaDock;
    boat.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
    boat.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    g.add(boat);
  }
  return tag(g, 'buildFerryDowntown', year, 'bracketed',
    'assembled docks+streetcar stops+mid-river boat; streetwall ' +
    'segments placed separately by integrator (suppress footprints)');
}

var api = {
  ferryEra: ferryEra, ferryTerminal: ferryTerminal,
  sidewheelSteamer: sidewheelSteamer, carFerry: carFerry,
  passengerFerry1946: passengerFerry1946, queueLanes: queueLanes,
  customsBooths: customsBooths, streetcarStop: streetcarStop,
  downtownStreetwall: downtownStreetwall,
  buildFerryDowntown: buildFerryDowntown,
  PLACEMENT: PLACEMENT, SEGMENTS: SEGMENTS,
  portHuronDockFor: portHuronDockFor
};
global.PHTMFerryDowntown = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
