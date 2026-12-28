/* Port Huron Time Machine — street furniture models, category 2/10
   (the maintainer ranked 2026-12-24). Model-quality upgrade module ONLY: the
   placement layer already shipped in index.html (signals 122 groups,
   lamps 9000, stops 1386, blades 2674, speeds 336 — research-
   street-furniture.md) is NOT rewritten here; the coordinator swaps
   the instanced box geometry for these builders / merged geometry.
   Original procedural geometry from written notes
   (research-models-furniture.md). No traced/shipped imagery; plain-
   text canvas signs only, no logos. CC0/MIT asset intent (the maintainer law).
   Conventions (heroes-models.js): THREE.Group at origin, ground y=0,
   real-world metres, +Z = principal front (sign faces, lenses,
   mailbox slot, bench sitter, shelter opening all face +Z).
   Exception matching the shipped lamp instancing: lamp arms and
   signal mast arms extend +X, so the existing yawForX(arm_dir_deg)
   placement math works unchanged for lamps; for a mast signal the
   head still faces +Z (arm perpendicular to travel, as built).
   opts: {year, side, lod, ...builder extras}. side: 'US'|'CA'
   (aliases 'west'/'W' = Port Huron, 'east'/'E' = Sarnia).
   lod: 1 standard (default), 0 instanced-mass (fewer segments, no
   chains/bolts — use for the 9000 lamps / 2674 blades).
   Specific-era builders (gasLamp, cobraHeadLamp, ...) always build
   their model; eraFor(name, year[, side]) says whether that model
   belongs in that year (variant key, or null = absent that year).
   Dispatch builders (streetLamp, signalHead) return an empty group
   with userData.absent=true before their first era. */
(function () {
'use strict';
var T3 = null; /* THREE, set per call so builders take (THREE, opts) */
var MAT = {};
function mat(c, rough, metal) {
  var k = c + '|' + (rough || 0.85) + '|' + (metal || 0.08);
  if (!MAT[k]) MAT[k] = new T3.MeshStandardMaterial({
    color: c, roughness: rough || 0.85, metalness: metal || 0.08 });
  return MAT[k];
}
var GLASS = null;
function glassMat() {
  if (!GLASS) GLASS = new T3.MeshStandardMaterial({ color: 0x9fc4cc,
    roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.32,
    side: T3.DoubleSide });
  return GLASS;
}
function glowMat(c) {
  var k = 'glow|' + c;
  if (!MAT[k]) MAT[k] = new T3.MeshBasicMaterial({ color: c });
  return MAT[k];
}
var LOD = 1;
function seg(n) { return LOD === 0 ? Math.max(5, Math.round(n * 0.6)) : n; }
function detail() { return LOD > 0; }

function add(g, geo, material, x, y, z, ry, rx, rz, part) {
  var m = new T3.Mesh(geo, material);
  m.position.set(x || 0, y || 0, z || 0);
  if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
  m.castShadow = true; m.receiveShadow = true;
  m.userData.part = part || 'solid';
  g.add(m); return m;
}
function box(g, w, h, d, x, y, z, c, ry, rx, rz) {
  return add(g, new T3.BoxGeometry(w, h, d), mat(c), x, y, z, ry, rx, rz);
}
function cyl(g, rt, rb, h, s, x, y, z, c, ry, rx, rz) {
  return add(g, new T3.CylinderGeometry(rt, rb, h, seg(s)), mat(c), x, y, z, ry, rx, rz);
}
function cone(g, r, h, s, x, y, z, c, ry, rx, rz) {
  return add(g, new T3.ConeGeometry(r, h, seg(s)), mat(c), x, y, z, ry, rx, rz);
}
function sph(g, r, x, y, z, c, sy, part) {
  var m = add(g, new T3.SphereGeometry(r, seg(10), seg(7)),
    part === 'glow' ? glowMat(c) : mat(c, 0.6), x, y, z, 0, 0, 0, part);
  if (sy) m.scale.y = sy;
  return m;
}
function glowBall(g, r, x, y, z, c, sy) { return sph(g, r, x, y, z, c, sy, 'glow'); }
function torus(g, r, t, x, y, z, c, ry, rx) {
  return add(g, new T3.TorusGeometry(r, t, seg(5), seg(12)), mat(c), x, y, z, ry, rx);
}
/* tube between two points (arms, rails, rack bends) */
function tube(g, x0, y0, z0, x1, y1, z1, r, c) {
  var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  var len = Math.hypot(dx, dy, dz);
  var m = add(g, new T3.CylinderGeometry(r, r, len, seg(8), 1, true), mat(c),
    (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0),
    new T3.Vector3(dx / len, dy / len, dz / len));
  return m;
}
function tubePath(g, pts, r, c, joints) {
  for (var i = 0; i < pts.length - 1; i++)
    tube(g, pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], r, c);
  if (joints && detail()) for (var j = 1; j < pts.length - 1; j++)
    add(g, new T3.SphereGeometry(r * 1.02, 6, 5), mat(c), pts[j][0], pts[j][1], pts[j][2]);
}
/* flat sign plate from 2D outline, extruded, face toward +Z */
function plate(g, pts, depth, x, y, z, c, ry) {
  var sh = new T3.Shape();
  pts.forEach(function (p, i) { i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]); });
  sh.closePath();
  var geo = new T3.ExtrudeGeometry(sh, { depth: depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return add(g, geo, mat(c, 0.55), x, y, z, ry);
}
function octPts(r) {
  var p = [];
  for (var i = 0; i < 8; i++) {
    var a = Math.PI / 8 + i * Math.PI / 4;
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return p;
}
/* plain-text sign face. Canvas texture in browser; in node / merged
   instancing the mesh is tagged part='text' and excluded from solid
   geometry — partsGeometry() returns its record so the coordinator
   can keep the shipped canvas-atlas approach for text. */
function textPlane(g, text, w, h, x, y, z, ry, fg, bg) {
  var material = mat(typeof bg === 'number' ? bg : 0x222222, 0.6);
  if (typeof document !== 'undefined' && document.createElement) {
    var lines = String(text).split('\n');
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = Math.max(48, Math.round(512 * h / w));
    var cx = cv.getContext('2d');
    cx.fillStyle = typeof bg === 'string' ? bg : '#' + (bg || 0x222222).toString(16).padStart(6, '0');
    cx.fillRect(0, 0, cv.width, cv.height);
    cx.fillStyle = fg || '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    var fs = cv.height * 0.72 / lines.length;
    function setFont() { cx.font = 'bold ' + fs + 'px Arial, sans-serif'; }
    setFont();
    var widest = Math.max.apply(null, lines.map(function (l) { return cx.measureText(l).width; }));
    while (widest > cv.width * 0.92 && fs > 8) {
      fs *= 0.92; setFont();
      widest = Math.max.apply(null, lines.map(function (l) { return cx.measureText(l).width; }));
    }
    lines.forEach(function (l, i) {
      cx.fillText(l, cv.width / 2, cv.height * (i + 0.5) / lines.length);
    });
    var tex = new T3.CanvasTexture(cv);
    if ('colorSpace' in tex && T3.SRGBColorSpace) tex.colorSpace = T3.SRGBColorSpace;
    tex.anisotropy = 4;
    material = new T3.MeshStandardMaterial({ map: tex, roughness: 0.6 });
  }
  var m = add(g, new T3.PlaneGeometry(w, h), material, x, y, z, ry, 0, 0, 'text');
  m.castShadow = false;
  m.userData.text = { text: String(text), w: w, h: h, fg: fg || '#fff',
    bg: typeof bg === 'string' ? bg : '#' + (bg || 0x222222).toString(16).padStart(6, '0') };
  return m;
}
function signPost(g, h, c) {
  cyl(g, 0.035, 0.04, h, 8, 0, h / 2, -0.05, c || 0x6a7278);
  cyl(g, 0.09, 0.11, 0.12, 8, 0, 0.06, -0.05, 0x8a8d90); /* footing */
}
function yearOf(o, def) { return (o && typeof o.year === 'number') ? o.year : def; }
function sideOf(o) {
  var s = o && o.side;
  if (s === 'CA' || s === 'east' || s === 'E' || s === 'Sarnia') return 'CA';
  return 'US';
}
function grp(name, year, side, variant) {
  var g = new T3.Group();
  g.name = name;
  g.userData = { furniture: name, year: year, side: side, variant: variant };
  return g;
}
function absent(name, year, side) {
  var g = grp(name, year, side, null);
  g.userData.absent = true;
  return g;
}

/* ================= era table =================
   [fromYear, toYear, variant] inclusive; toYear 9999 = still extant.
   Dates are population-level (national standard / first install);
   Port Huron / Sarnia adoption lagged by unknown years — confidence
   and sources in research-models-furniture.md. eraFor returns the
   variant for that year or null (absent). For dispatch builders the
   variant is the builder to call. */
var ERAS = {
  streetLamp: [[1860, 1889, 'gasLamp'], [1890, 1909, 'arcLamp'],
    [1910, 1954, 'acornLamp'], [1955, 2011, 'cobraHeadLamp'], [2012, 9999, 'ledLamp']],
  gasLamp: [[1860, 1925, 'gas']],
  arcLamp: [[1882, 1920, 'arc']],
  acornLamp: [[1905, 1960, 'acorn-incandescent']],
  cobraHeadLamp: [[1955, 9999, 'cobra-head']],
  ledLamp: [[2009, 9999, 'led']],
  signalHead: [[1905, 1919, 'semaphoreSignal'], [1920, 1939, 'fourWaySignal'],
    [1940, 9999, 'modernSignal']],
  semaphoreSignal: [[1905, 1930, 'semaphore']],
  fourWaySignal: [[1920, 1950, 'four-way']],
  modernSignal: [[1935, 9999, 'vertical-3-section']],
  pedSignal: [[1945, 1960, 'word-wait'], [1961, 1979, 'word-dont-walk'],
    [1980, 2003, 'symbol'], [2004, 9999, 'symbol-countdown']],
  stopSign: [[1915, 1923, 'early-white'], [1924, 1953, 'yellow-octagon'],
    [1954, 9999, 'red-octagon']],
  yieldSign: [[1950, 1953, 'yellow-keystone'], [1954, 1970, 'yellow-triangle'],
    [1971, 9999, 'red-white-triangle']],
  bladeSign: [[1890, 1949, 'enamel-dark'], [1950, 9999, 'green-blue']],
  speedSign: [[1925, 9999, 'posted-limit']],
  oneWaySign: [[1930, 9999, 'one-way']],
  bench: [[1800, 1949, 'cast-iron-wood'], [1950, 1989, 'concrete-wood'],
    [1990, 9999, 'steel-slat']],
  hydrant: [[1870, 1929, 'early-cast'], [1930, 1969, 'mid-century'],
    [1970, 9999, 'modern']],
  mailbox: [[1858, 1893, 'post-box'], [1894, 1908, 'freestanding-red-green'],
    [1909, 1918, 'dark-green'], [1919, 1954, 'olive-drab'],
    [1955, 1970, 'red-white-blue'], [1971, 9999, 'usps-blue']],
  trashCan: [[1900, 1949, 'wire-basket'], [1950, 1989, 'steel-drum'],
    [1990, 9999, 'slatted']],
  bikeRack: [[1950, 1989, 'grid'], [1990, 9999, 'inverted-u']],
  newspaperBox: [[1950, 1999, 'coin-box'], [2000, 9999, 'free-rack']],
  busStop: [[1890, 1929, 'streetcar-stop'], [1930, 1969, 'pole-sign'],
    [1970, 9999, 'shelter-era']],
  busShelter: [[1970, 9999, 'glass-shelter']],
  parkingMeter: [[1935, 1959, 'manual-dial'], [1960, 2009, 'coin-twin-era'],
    [2010, 9999, 'pay-station-era']],
  fireCallBox: [[1875, 1979, 'fire-alarm-box']],
  policeCallBox: [[1885, 1969, 'police-telephone-box']]
};
function eraFor(name, year, side) {
  if (typeof year !== 'number') year = 2026;
  /* Canadian mailbox was red through the whole freestanding era */
  if (name === 'mailbox' && (side === 'CA' || side === 'east' || side === 'E')) {
    if (year < 1890) return null;
    return year < 1970 ? 'canada-red' : 'canada-post-red';
  }
  var rows = ERAS[name];
  if (!rows) return null;
  for (var i = 0; i < rows.length; i++)
    if (year >= rows[i][0] && year <= rows[i][1]) return rows[i][2];
  return null;
}

/* ================= lamps =================
   Arm +X (shipped instancing convention). Glow part = lit element;
   coordinator instances it with the dusk material, as now. */
function ornateBase(g, h, c) {
  cyl(g, 0.16, 0.26, 0.5, 10, 0, 0.25, 0, c);
  cyl(g, 0.10, 0.15, 0.35, 10, 0, 0.65, 0, c);
  torus(g, 0.115, 0.028, 0, 0.86, 0, c, 0, Math.PI / 2);
  cyl(g, 0.045, 0.075, h - 0.8, 10, 0, 0.8 + (h - 0.8) / 2, 0, c);
}
function gasLamp(o) {
  var yr = yearOf(o, 1880), g = grp('gasLamp', yr, sideOf(o), 'gas');
  var IRON = 0x2e3230;
  ornateBase(g, 2.9, IRON);
  tube(g, -0.34, 2.55, 0, 0.34, 2.55, 0, 0.018, IRON);        /* ladder bar */
  cyl(g, 0.09, 0.13, 0.14, 8, 0, 2.97, 0, IRON);               /* lantern fitter */
  /* tapered 4-sided glazed lantern, warm flame inside */
  add(g, new T3.CylinderGeometry(0.17, 0.23, 0.52, 4), glassMat(),
    0, 3.30, 0, Math.PI / 4, 0, 0, 'glass');
  glowBall(g, 0.075, 0, 3.26, 0, 0xffc37a, 1.5);
  for (var i = 0; i < 4; i++) {
    var a = Math.PI / 4 + i * Math.PI / 2;
    tube(g, Math.cos(a) * 0.23, 3.04, Math.sin(a) * 0.23,
      Math.cos(a) * 0.17, 3.56, Math.sin(a) * 0.17, 0.016, IRON);
  }
  cone(g, 0.30, 0.24, 4, 0, 3.68, 0, IRON, Math.PI / 4);       /* pyramid cap */
  cyl(g, 0.015, 0.015, 0.22, 6, 0, 3.88, 0, IRON);
  sph(g, 0.04, 0, 4.0, 0, IRON);
  g.userData.lightY = 3.26; g.userData.lightX = 0;
  return g;
}
function arcLamp(o) {
  var yr = yearOf(o, 1900), g = grp('arcLamp', yr, sideOf(o), 'arc');
  var POLE = 0x4a4238, IRON = 0x33383c;
  cyl(g, 0.11, 0.16, 6.4, 10, 0, 3.2, 0, POLE);                /* tall mast */
  cyl(g, 0.20, 0.26, 0.4, 10, 0, 0.2, 0, 0x6a625a);
  tubePath(g, [[0, 6.35, 0], [0.9, 6.55, 0], [1.7, 6.5, 0]], 0.04, IRON, true);
  tube(g, 0, 5.4, 0, 1.55, 6.48, 0, 0.016, IRON);              /* brace */
  tube(g, 1.7, 6.5, 0, 1.7, 6.05, 0, 0.02, IRON);              /* drop rod */
  cyl(g, 0.13, 0.17, 0.42, 10, 1.7, 5.82, 0, IRON);            /* arc housing */
  cone(g, 0.34, 0.18, 12, 1.7, 6.08, 0, IRON);                 /* reflector shade */
  glowBall(g, 0.16, 1.7, 5.55, 0, 0xeaf2ff, 0.9);              /* bluish arc globe */
  cyl(g, 0.05, 0.09, 0.16, 8, 1.7, 5.36, 0, IRON);
  if (detail()) {                                              /* counterweight + cable */
    tube(g, -0.05, 6.3, 0, -0.05, 4.6, 0, 0.012, IRON);
    cyl(g, 0.07, 0.07, 0.5, 8, -0.05, 4.35, 0, IRON);
  }
  g.userData.lightY = 5.55; g.userData.lightX = 1.7;
  return g;
}
function acornLamp(o) {
  var yr = yearOf(o, 1930), g = grp('acornLamp', yr, sideOf(o), 'acorn-incandescent');
  var IRON = yr < 1930 ? 0x2e3a34 : 0x39414a;
  if (o.crook) { /* bishop's crook: curved arm, pendant globe */
    ornateBase(g, 4.6, IRON);
    tubePath(g, [[0, 4.6, 0], [0.35, 5.05, 0], [0.95, 5.25, 0], [1.45, 5.1, 0]], 0.04, IRON, true);
    cyl(g, 0.07, 0.11, 0.18, 8, 1.45, 4.98, 0, IRON);
    glowBall(g, 0.24, 1.45, 4.68, 0, 0xffe2b0, 1.05);
    g.userData.lightY = 4.68; g.userData.lightX = 1.45;
    return g;
  }
  ornateBase(g, 3.9, IRON);
  cyl(g, 0.13, 0.08, 0.22, 10, 0, 4.0, 0, IRON);               /* fitter cup */
  glowBall(g, 0.27, 0, 4.38, 0, 0xffe2b0, 1.18);              /* acorn globe */
  cone(g, 0.10, 0.20, 10, 0, 4.78, 0, IRON);
  sph(g, 0.045, 0, 4.92, 0, IRON);
  g.userData.lightY = 4.38; g.userData.lightX = 0;
  return g;
}
function cobraPole(g, c) {
  cyl(g, 0.22, 0.30, 0.5, 10, 0, 0.25, 0, c);                  /* base cover */
  cyl(g, 0.075, 0.13, 7.5, 10, 0, 3.75, 0, c);                 /* tapered pole */
}
function cobraHeadLamp(o) {
  var yr = yearOf(o, 1980), g = grp('cobraHeadLamp', yr, sideOf(o), 'cobra-head');
  var POLE = 0x5a6168, HEAD = 0x707880;
  cobraPole(g, POLE);
  tubePath(g, [[0, 7.15, 0], [0.8, 7.55, 0], [1.8, 7.62, 0], [2.55, 7.5, 0]], 0.055, POLE, true);
  /* elongated head, fixture centre x=2.75 y=7.32 like shipped geo */
  box(g, 0.85, 0.20, 0.36, 2.75, 7.42, 0, HEAD);
  cyl(g, 0.10, 0.10, 0.36, 10, 3.17, 7.42, 0, HEAD, 0, Math.PI / 2);
  box(g, 0.62, 0.07, 0.26, 2.75, 7.29, 0, 0x8a8f7a);          /* refractor lens */
  var gl = box(g, 0.58, 0.03, 0.22, 2.75, 7.24, 0, 0xffb45e);
  gl.material = glowMat(yr < 1970 ? 0xd8ecff : 0xffb45e);      /* MV bluish, HPS amber */
  gl.userData.part = 'glow';
  if (detail()) cyl(g, 0.035, 0.045, 0.09, 8, 2.5, 7.57, 0, 0x2c3238); /* photocell */
  g.userData.lightY = 7.24; g.userData.lightX = 2.75;
  return g;
}
function ledLamp(o) {
  var yr = yearOf(o, 2020), g = grp('ledLamp', yr, sideOf(o), 'led');
  var POLE = 0x4c545c, HEAD = 0x39414a;
  cobraPole(g, POLE);
  tubePath(g, [[0, 7.3, 0], [1.2, 7.58, 0], [2.45, 7.58, 0]], 0.05, POLE, true);
  box(g, 0.72, 0.09, 0.30, 2.75, 7.52, 0, HEAD);               /* flat paddle */
  box(g, 0.30, 0.07, 0.22, 2.42, 7.60, 0, HEAD);               /* driver housing */
  var gl = box(g, 0.60, 0.025, 0.22, 2.78, 7.46, 0, 0xfff2d8);
  gl.material = glowMat(0xfff2d8); gl.userData.part = 'glow';
  if (detail()) cyl(g, 0.03, 0.04, 0.08, 8, 2.42, 7.68, 0, 0x22282e);
  g.userData.lightY = 7.46; g.userData.lightX = 2.78;
  return g;
}
function streetLamp(o) {
  var yr = yearOf(o, 2026), v = eraFor('streetLamp', yr);
  if (!v) return absent('streetLamp', yr, sideOf(o));
  return BUILDERS[v](o);
}

/* ================= signals ================= */
var LENS = { red: 0xff2a1e, amber: 0xffb400, green: 0x22dd55 };
function lensDisc(g, color, x, y, z, ry, r) {
  var m = add(g, new T3.CircleGeometry(r || 0.145, seg(16)),
    glowMat(LENS[color]), x, y, z, ry, 0, 0, 'lens-' + color);
  m.castShadow = false;
  return m;
}
function visor(g, x, y, z, ry, c, r) {
  /* hood: top plate + two cheeks, in a subgroup facing +Z then yawed */
  var s = new T3.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  r = r || 0.17;
  box(s, r * 2 + 0.04, 0.03, 0.30, 0, r + 0.01, 0.13, c, 0, 0.18);
  box(s, 0.03, r * 1.5, 0.28, -r - 0.01, r * 0.25, 0.12, c);
  box(s, 0.03, r * 1.5, 0.28, r + 0.01, r * 0.25, 0.12, c);
  return s;
}
function signalSection(g, color, x, y, z, ry, housing, r) {
  var s = new T3.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, 0.36, 0.36, 0.30, 0, 0, 0, housing);
  add(s, new T3.CylinderGeometry((r || 0.145) + 0.025, (r || 0.145) + 0.025, 0.05, seg(14), 1, true), mat(housing), 0, 0, 0.16, 0, Math.PI / 2);
  lensDisc(s, color, 0, 0, 0.19, 0, r);
  visor(s, 0, 0, 0.16, 0, housing, (r || 0.145) + 0.03);
  return s;
}
function semaphoreSignal(o) {
  var yr = yearOf(o, 1915), g = grp('semaphoreSignal', yr, sideOf(o), 'semaphore');
  var IRON = 0x2e3230;
  cyl(g, 0.16, 0.24, 0.45, 10, 0, 0.22, 0, IRON);
  cyl(g, 0.05, 0.08, 3.1, 10, 0, 1.95, 0, IRON);
  box(g, 0.30, 0.55, 0.30, 0, 3.55, 0, IRON);                  /* mechanism box */
  /* STOP blade facing +Z, GO blade facing +X (officer-turned arms) */
  var stop = o.state !== 'go';
  box(g, 1.15, 0.26, 0.04, 0, stop ? 3.95 : 3.30, 0.20, 0xb3231b);
  textPlane(g, 'STOP', 1.05, 0.22, 0, stop ? 3.95 : 3.30, 0.225, 0, '#fff', '#b3231b');
  box(g, 0.04, 0.26, 1.15, 0.20, stop ? 3.30 : 3.95, 0, 0x1e6b3a);
  textPlane(g, 'GO', 1.05, 0.22, 0.225, stop ? 3.30 : 3.95, 0, Math.PI / 2, '#fff', '#1e6b3a');
  lensDisc(g, 'red', 0, 3.68, 0.16, 0, 0.09);
  lensDisc(g, 'green', 0.16, 3.42, 0, Math.PI / 2, 0.09);
  cone(g, 0.26, 0.22, 10, 0, 3.95, 0, IRON);
  return g;
}
function fourWaySignal(o) {
  var yr = yearOf(o, 1930), g = grp('fourWaySignal', yr, sideOf(o), 'four-way');
  var HOUSING = 0x2c2c30;
  if (o.mount !== 'hang') {
    cyl(g, 0.18, 0.28, 0.5, 10, 0, 0.25, 0, HOUSING);
    cyl(g, 0.06, 0.09, 3.1, 10, 0, 1.95, 0, HOUSING);
  } else {
    cyl(g, 0.025, 0.025, 1.6, 6, 0, 5.6, 0, HOUSING);          /* span-wire drop */
  }
  var cy = o.mount === 'hang' ? 4.1 : 3.85;
  box(g, 0.52, 1.14, 0.52, 0, cy, 0, HOUSING);                 /* cluster body */
  cone(g, 0.44, 0.30, 4, 0, cy + 0.72, 0, HOUSING, Math.PI / 4);
  sph(g, 0.06, 0, cy + 0.92, 0, HOUSING);
  var cols = ['red', 'amber', 'green'];
  for (var f = 0; f < 4; f++) {
    var ry = f * Math.PI / 2, dx = Math.sin(ry), dz = Math.cos(ry);
    for (var i = 0; i < 3; i++) {
      var ly = cy + 0.38 - i * 0.38;
      add(g, new T3.CylinderGeometry(0.155, 0.155, 0.07, seg(12), 1, true), mat(HOUSING),
        dx * 0.28, ly, dz * 0.28, 0, dz !== 0 ? Math.PI / 2 : 0, dx !== 0 ? Math.PI / 2 : 0);
      lensDisc(g, cols[i], dx * 0.325, ly, dz * 0.325, ry, 0.125);
      if (detail()) visor(g, dx * 0.30, ly, dz * 0.30, ry, HOUSING, 0.15);
    }
  }
  g.userData.headY = cy;
  return g;
}
function modernSignal(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var g = grp('modernSignal', yr, side, 'vertical-3-section');
  /* Ontario housings commonly yellow; US black (mid-century US yellow) */
  var HOUSING = o.housing || (side === 'CA' ? 0xd8a018
    : (yr >= 1940 && yr < 1975 ? 0xd8a018 : 0x1d2126));
  var POLE = 0x39414a, headX = 0, headY = 4.55;
  if (o.mast) {
    var armLen = o.armLen || 5.0;
    cyl(g, 0.24, 0.34, 0.6, 12, 0, 0.3, 0, POLE);
    cyl(g, 0.11, 0.17, 6.1, 12, 0, 3.05, 0, POLE);
    tubePath(g, [[0, 5.95, 0], [armLen * 0.55, 6.25, 0], [armLen, 6.18, 0]], 0.075, POLE, true);
    headX = armLen - 0.4; headY = 5.35;
    tube(g, headX, 6.18, 0, headX, headY + 0.62, 0, 0.035, POLE);
  } else if (o.pole !== false) {
    cyl(g, 0.20, 0.30, 0.55, 12, 0, 0.27, 0, POLE);
    cyl(g, 0.09, 0.14, 5.5, 12, 0, 2.75, 0, POLE);
    box(g, 0.34, 0.62, 0.22, 0.30, 1.15, 0, 0x6a7278);        /* controller cabinet hint */
  }
  if (o.backplate !== false && yr >= 1990)
    box(g, 0.56, 1.28, 0.04, headX, headY, -0.19, 0x14181c);
  var cols = ['red', 'amber', 'green'];
  for (var i = 0; i < 3; i++)
    signalSection(g, cols[i], headX, headY + 0.38 - i * 0.38, 0, 0, HOUSING);
  g.userData.headX = headX; g.userData.headY = headY;
  return g;
}
function pedFigure(g, x, y, z, c, walking) {
  /* stick-figure symbol from boxes, part lens-green/lens-red via glow mat */
  var part = walking ? 'lens-green' : 'lens-red';
  function limb(w, h, lx, ly, rz) {
    var m = box(g, w, h, 0.02, x + lx, y + ly, z, c, 0, 0, rz);
    m.material = glowMat(c); m.userData.part = part; m.castShadow = false;
  }
  var head = sph(g, 0.045, x + (walking ? 0.03 : 0), y + 0.17, z, c, 1, 'glow');
  head.userData.part = part;
  if (walking) {
    limb(0.05, 0.20, 0, 0.02, -0.25);                          /* torso */
    limb(0.04, 0.17, 0.07, -0.14, 0.7);                        /* legs */
    limb(0.04, 0.17, -0.06, -0.14, -0.55);
    limb(0.035, 0.15, 0.08, 0.03, 0.8);                        /* arms */
    limb(0.035, 0.15, -0.07, 0.03, -0.7);
  } else {                                                     /* upraised hand */
    limb(0.11, 0.13, 0, -0.03, 0);
    for (var i = 0; i < 4; i++) limb(0.022, 0.09, -0.045 + i * 0.03, 0.08, 0);
    limb(0.025, 0.07, 0.075, -0.02, -0.6);
  }
}
function pedSignal(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var v = eraFor('pedSignal', yr) || 'symbol-countdown';
  var g = grp('pedSignal', yr, side, v);
  var HOUSING = side === 'CA' ? 0xd8a018 : 0x1d2126, POLE = 0x39414a;
  if (o.pole !== false) {
    cyl(g, 0.16, 0.24, 0.45, 10, 0, 0.22, 0, POLE);
    cyl(g, 0.06, 0.09, 3.2, 10, 0, 1.6, 0, POLE);
    if (yr >= 1990) {                                          /* pushbutton */
      box(g, 0.16, 0.24, 0.10, 0, 1.12, 0.13, 0x2c3238);
      cyl(g, 0.035, 0.035, 0.03, 10, 0, 1.12, 0.19, 0xc9a227, 0, Math.PI / 2);
      textPlane(g, 'PUSH\nBUTTON', 0.20, 0.16, 0, 1.42, 0.10, 0, '#111', '#e8e8e8');
    }
  }
  var hy = 3.05;
  box(g, 0.46, 0.46, 0.30, 0, hy, 0, HOUSING);
  box(g, 0.40, 0.40, 0.03, 0, hy, 0.16, 0x101214);
  if (v === 'word-wait' || v === 'word-dont-walk') {
    textPlane(g, 'WALK', 0.36, 0.16, 0, hy + 0.10, 0.18, 0, '#e8ffe8', '#101214');
    textPlane(g, v === 'word-wait' ? 'WAIT' : "DON'T\nWALK", 0.36, 0.18,
      0, hy - 0.11, 0.18, 0, '#ff9a3c', '#101214');
  } else {
    pedFigure(g, -0.10, hy, 0.185, 0xff7a2a, false);
    pedFigure(g, 0.11, hy, 0.185, 0xf2f2e8, true);
    if (v === 'symbol-countdown') {
      box(g, 0.34, 0.40, 0.28, 0.44, hy, 0, HOUSING);
      box(g, 0.28, 0.34, 0.03, 0.44, hy, 0.15, 0x101214);
      textPlane(g, String(o.count == null ? 12 : o.count), 0.24, 0.28,
        0.44, hy, 0.17, 0, '#ff9a3c', '#101214');
    }
  }
  g.userData.headY = hy;
  return g;
}
function signalHead(o) {
  var yr = yearOf(o, 2026), v = eraFor('signalHead', yr);
  if (!v) return absent('signalHead', yr, sideOf(o));
  return BUILDERS[v](o);
}

/* ================= signs ================= */
function stopSign(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var v = eraFor('stopSign', yr) || 'red-octagon';
  var g = grp('stopSign', yr, side, v);
  if (o.pole !== false) signPost(g, 3.2);
  var cy = 2.55; /* matches shipped sign centre */
  if (v === 'early-white') {
    box(g, 0.72, 0.72, 0.04, 0, cy, 0, 0xe8e4da);
    textPlane(g, 'STOP', 0.64, 0.30, 0, cy, 0.025, 0, '#111', '#e8e4da');
    return g;
  }
  var bg = v === 'yellow-octagon' ? 0xe8b81a : 0xb3231b;
  var fg = v === 'yellow-octagon' ? '#111' : '#fff';
  plate(g, octPts(0.46), 0.035, 0, cy, 0, bg);
  plate(g, octPts(0.415), 0.012, 0, cy, 0.022, v === 'yellow-octagon' ? 0x111111 : 0xffffff);
  plate(g, octPts(0.385), 0.012, 0, cy, 0.030, bg);
  textPlane(g, 'STOP', 0.66, 0.30, 0, cy, 0.04, 0, fg,
    '#' + bg.toString(16).padStart(6, '0'));
  return g;
}
function yieldSign(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var v = eraFor('yieldSign', yr) || 'red-white-triangle';
  var g = grp('yieldSign', yr, side, v);
  if (o.pole !== false) signPost(g, 3.2);
  var cy = 2.55;
  if (v === 'yellow-keystone') {
    plate(g, [[-0.42, 0.34], [0.42, 0.34], [0.30, -0.40], [-0.30, -0.40]],
      0.035, 0, cy, 0, 0xe8b81a);
    textPlane(g, 'YIELD\nRIGHT OF WAY', 0.72, 0.52, 0, cy, 0.025, 0, '#111', '#e8b81a');
    return g;
  }
  var tri = [[-0.48, 0.40], [0.48, 0.40], [0, -0.46]];
  if (v === 'yellow-triangle') {
    plate(g, tri, 0.035, 0, cy, 0, 0xe8b81a);
    textPlane(g, 'YIELD', 0.62, 0.20, 0, cy + 0.16, 0.025, 0, '#111', '#e8b81a');
  } else {
    plate(g, tri, 0.035, 0, cy, 0, 0xb3231b);
    plate(g, [[-0.34, 0.28], [0.34, 0.28], [0, -0.33]], 0.012, 0, cy, 0.022, 0xf4f4f4);
    textPlane(g, 'YIELD', 0.46, 0.15, 0, cy + 0.13, 0.035, 0, '#b3231b', '#f4f4f4');
  }
  return g;
}
function bladeSign(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var v = eraFor('bladeSign', yr) || 'green-blue';
  var g = grp('bladeSign', yr, side, v);
  var names = o.names || [o.name || 'HURON AVE'];
  if (o.pole !== false) signPost(g, 3.6, 0x39414a);
  var bg = v === 'enamel-dark' ? 0x1c2a4a : (side === 'CA' ? 0x1b4f9c : 0x14663c);
  var bgCss = '#' + bg.toString(16).padStart(6, '0');
  names.slice(0, 2).forEach(function (n, i) {
    var len = Math.max(1.3, Math.min(2.6, 0.32 + String(n).length * 0.115));
    var s = new T3.Group();
    s.position.set(0, 3.42 - i * 0.34, 0);       /* shipped blade heights */
    s.rotation.y = i * Math.PI / 2;
    g.add(s);
    box(s, len, 0.30, 0.035, 0, 0, 0, bg);
    textPlane(s, String(n).toUpperCase(), len * 0.96, 0.24, 0, 0, 0.022, 0, '#fff', bgCss);
    textPlane(s, String(n).toUpperCase(), len * 0.96, 0.24, 0, 0, -0.022, Math.PI, '#fff', bgCss);
  });
  return g;
}
function speedSign(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var g = grp('speedSign', yr, side, 'posted-limit');
  if (o.pole !== false) signPost(g, 3.2);
  var metric = side === 'CA' && yr >= 1977;
  var value = o.value == null ? (side === 'CA' ? (metric ? 50 : 30) : 25) : o.value;
  var early = yr < 1945;
  var w = early ? 0.46 : 0.61, h = early ? 0.58 : 0.76, cy = 2.5;
  box(g, w, h, 0.035, 0, cy, 0, 0xf4f4f0);
  box(g, w - 0.05, h - 0.05, 0.012, 0, cy, 0.02, 0x111111);
  box(g, w - 0.09, h - 0.09, 0.012, 0, cy, 0.028, 0xf4f4f0);
  var legend = side === 'CA'
    ? 'MAXIMUM\n' + value + (metric ? '\nkm/h' : '')
    : 'SPEED\nLIMIT\n' + value;
  textPlane(g, legend, w * 0.9, h * 0.9, 0, cy, 0.04, 0, '#111', '#f4f4f0');
  g.userData.value = value; g.userData.unit = metric ? 'km/h' : 'mph';
  return g;
}
function oneWaySign(o) {
  var yr = yearOf(o, 2026), g = grp('oneWaySign', yr, sideOf(o), 'one-way');
  if (o.pole !== false) signPost(g, 3.2);
  box(g, 1.15, 0.36, 0.035, 0, 2.7, 0, 0xf4f4f0);
  textPlane(g, o.dir === 'left' ? '< ONE WAY' : 'ONE WAY >',
    1.05, 0.26, 0, 2.7, 0.025, 0, '#111', '#f4f4f0');
  return g;
}

/* ================= street furniture proper ================= */
function bench(o) {
  var yr = yearOf(o, 2026), v = eraFor('bench', yr) || 'steel-slat';
  var g = grp('bench', yr, sideOf(o), v);
  var L = o.length || 1.8, wood = yr < 1990 ? 0x7a5c3e : 0x4c545c;
  var endC = v === 'concrete-wood' ? 0xb8b0a0 : 0x2e3a34;
  [-1, 1].forEach(function (s) {
    var x = s * (L / 2 - 0.08);
    if (v === 'concrete-wood') {
      box(g, 0.14, 0.45, 0.62, x, 0.22, 0, endC);
      box(g, 0.14, 0.55, 0.12, x, 0.62, -0.27, endC, 0, -0.18);
    } else {
      box(g, 0.07, 0.45, 0.09, x, 0.22, 0.26, endC);          /* front leg */
      box(g, 0.07, 0.88, 0.09, x, 0.44, -0.28, endC, 0, -0.12); /* back leg/post */
      tubePath(g, [[x, 0.62, -0.30], [x, 0.68, 0.05], [x, 0.60, 0.34]], 0.032, endC, true);
      box(g, 0.07, 0.06, 0.66, x, 0.05, 0, endC);              /* foot rail */
    }
  });
  for (var i = 0; i < 4; i++)
    box(g, L, 0.045, 0.11, 0, 0.46, -0.20 + i * 0.145, wood);
  for (var j = 0; j < 3; j++)
    box(g, L, 0.11, 0.04, 0, 0.66 + j * 0.17, -0.30 - j * 0.03, wood, 0, -0.15);
  return g;
}
function hydrant(o) {
  var yr = yearOf(o, 2026), v = eraFor('hydrant', yr) || 'modern';
  var g = grp('hydrant', yr, sideOf(o), v);
  var RED = o.color || 0xb3231b;
  var bonnet = o.bonnetColor || (v === 'modern' && o.flowColor ? 0xc8ccd0 : RED);
  cyl(g, 0.20, 0.24, 0.10, 12, 0, 0.05, 0, RED);              /* base flange */
  cyl(g, 0.145, 0.17, 0.42, 12, 0, 0.31, 0, RED);             /* barrel */
  torus(g, 0.155, 0.025, 0, 0.52, 0, RED, 0, Math.PI / 2);
  sph(g, 0.15, 0, 0.60, 0, bonnet, 0.85);                      /* bonnet dome */
  cyl(g, 0.05, 0.05, 0.09, 5, 0, 0.76, 0, 0x6a7278);          /* operating nut */
  /* steamer nozzle front (+Z, to street), hose nozzles sides */
  cyl(g, 0.085, 0.095, 0.16, 12, 0, 0.40, 0.17, RED, 0, Math.PI / 2);
  cyl(g, 0.10, 0.10, 0.05, 12, 0, 0.40, 0.26, bonnet, 0, Math.PI / 2);
  cyl(g, 0.045, 0.045, 0.05, 5, 0, 0.40, 0.31, 0x6a7278, 0, Math.PI / 2);
  [-1, 1].forEach(function (s) {
    cyl(g, 0.06, 0.07, 0.14, 10, s * 0.17, 0.44, 0, RED, 0, 0, Math.PI / 2);
    cyl(g, 0.075, 0.075, 0.045, 10, s * 0.25, 0.44, 0, bonnet, 0, 0, Math.PI / 2);
    if (detail() && v !== 'early-cast')
      tube(g, s * 0.25, 0.40, 0.03, s * 0.10, 0.24, 0.10, 0.012, 0x555c62); /* chain */
  });
  if (v === 'early-cast') cyl(g, 0.03, 0.05, 0.16, 8, 0, 0.82, 0, RED); /* finial */
  return g;
}
function mailbox(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var v = eraFor('mailbox', yr, side) || (side === 'CA' ? 'canada-post-red' : 'usps-blue');
  var g = grp('mailbox', yr, side, v);
  var body, label, fg = '#fff';
  if (side === 'CA') { body = 0xc0271e; label = yr < 1970 ? 'CANADA' : 'CANADA POST'; }
  else if (v === 'dark-green') { body = 0x24402e; label = 'U.S. MAIL'; }
  else if (v === 'olive-drab' || v === 'post-box') { body = 0x55603e; label = 'U.S. MAIL'; }
  else if (v === 'red-white-blue') { body = 0x24466e; label = 'U.S. MAIL'; }
  else if (v === 'freestanding-red-green') { body = 0x7a2e26; label = 'U.S. MAIL'; }
  else { body = 0x1d3a6e; label = 'U.S. MAIL'; }
  if (v === 'post-box') { /* small box on a post, pre-1894 */
    cyl(g, 0.05, 0.06, 1.0, 8, 0, 0.5, 0, 0x39414a);
    box(g, 0.42, 0.55, 0.34, 0, 1.28, 0, body);
    box(g, 0.34, 0.05, 0.03, 0, 1.42, 0.18, 0x22282e);
    textPlane(g, label, 0.36, 0.12, 0, 1.18, 0.175, 0, fg,
      '#' + body.toString(16).padStart(6, '0'));
    return g;
  }
  /* freestanding collection box: legs, body, rounded top */
  [[-0.24, -0.16], [0.24, -0.16], [-0.24, 0.16], [0.24, 0.16]].forEach(function (p) {
    box(g, 0.07, 0.28, 0.07, p[0], 0.14, p[1], body);
  });
  box(g, 0.58, 0.62, 0.44, 0, 0.59, 0, body);
  var top = cyl(g, 0.22, 0.22, 0.58, 14, 0, 0.90, 0, body, 0, 0, Math.PI / 2);
  top.scale.z = 1; /* half-round reads via body intersection */
  box(g, 0.58, 0.10, 0.46, 0, 0.86, 0, body);
  if (v === 'red-white-blue') box(g, 0.59, 0.16, 0.45, 0, 0.72, 0, 0xb3231b);
  if (side === 'CA' && yr >= 1970) box(g, 0.59, 0.09, 0.45, 0, 0.34, 0, 0xf4f4f4);
  box(g, 0.44, 0.16, 0.04, 0, 0.78, 0.23, body);              /* slot flap */
  box(g, 0.38, 0.035, 0.02, 0, 0.84, 0.255, 0x14181c);        /* slot */
  textPlane(g, label, 0.50, 0.14, 0, 0.52, 0.225, 0, fg,
    '#' + body.toString(16).padStart(6, '0'));
  if (detail()) textPlane(g, 'LETTERS', 0.34, 0.09, 0, 0.78, 0.255, 0, fg,
    '#' + body.toString(16).padStart(6, '0'));
  return g;
}
function trashCan(o) {
  var yr = yearOf(o, 2026), v = eraFor('trashCan', yr) || 'slatted';
  var g = grp('trashCan', yr, sideOf(o), v);
  if (v === 'wire-basket') {
    var W = 0x6a7278;
    torus(g, 0.30, 0.02, 0, 0.78, 0, W, 0, Math.PI / 2);
    torus(g, 0.24, 0.015, 0, 0.08, 0, W, 0, Math.PI / 2);
    var n = detail() ? 14 : 8;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2;
      tube(g, Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.24,
        Math.cos(a) * 0.30, 0.78, Math.sin(a) * 0.30, 0.008, W);
    }
    cyl(g, 0.24, 0.24, 0.04, 12, 0, 0.04, 0, W);
    return g;
  }
  if (v === 'steel-drum') {
    cyl(g, 0.30, 0.27, 0.85, 14, 0, 0.43, 0, 0x4c6b58);
    sph(g, 0.30, 0, 0.86, 0, 0x3e5949, 0.45);                 /* dome lid */
    box(g, 0.34, 0.16, 0.03, 0, 0.68, 0.29, 0x22282e);        /* slot */
    return g;
  }
  var S = 0x39414a;
  cyl(g, 0.34, 0.30, 0.08, 14, 0, 0.04, 0, S);
  var m = detail() ? 16 : 10;
  for (var j = 0; j < m; j++) {
    var b = j / m * Math.PI * 2;
    box(g, 0.055, 0.78, 0.03, Math.cos(b) * 0.315, 0.47, Math.sin(b) * 0.315, S, -b);
  }
  torus(g, 0.33, 0.028, 0, 0.88, 0, S, 0, Math.PI / 2);
  cyl(g, 0.29, 0.29, 0.05, 14, 0, 0.84, 0, 0x22282e);
  if (o.recycle) {
    box(g, 0.55, 0.80, 0.55, 0.72, 0.40, 0, 0x24466e);
    textPlane(g, 'RECYCLE', 0.46, 0.13, 0.72, 0.62, 0.28, 0, '#fff', '#24466e');
  }
  return g;
}
function bikeRack(o) {
  var yr = yearOf(o, 2026), v = eraFor('bikeRack', yr) || 'inverted-u';
  var g = grp('bikeRack', yr, sideOf(o), v);
  var S = 0x8a929a;
  if (v === 'grid' || o.style === 'grid') {
    tubePath(g, [[-0.9, 0.02, -0.3], [-0.9, 0.75, -0.3], [0.9, 0.75, -0.3], [0.9, 0.02, -0.3]], 0.028, S, true);
    tubePath(g, [[-0.9, 0.02, 0.3], [-0.9, 0.75, 0.3], [0.9, 0.75, 0.3], [0.9, 0.02, 0.3]], 0.028, S, true);
    for (var i = 0; i < 7; i++)
      tube(g, -0.75 + i * 0.25, 0.75, -0.3, -0.75 + i * 0.25, 0.75, 0.3, 0.02, S);
    return g;
  }
  if (o.style === 'wave') {
    var pts = [];
    for (var k = 0; k <= 24; k++) {
      var t = k / 24;
      pts.push([-1.1 + t * 2.2, 0.45 + Math.sin(t * Math.PI * 4) * 0.38, 0]);
    }
    tubePath(g, pts, 0.03, S, false);
    return g;
  }
  var count = o.count || 3;
  for (var u = 0; u < count; u++) {
    var x = (u - (count - 1) / 2) * 0.9;
    tubePath(g, [[x - 0.3, 0, 0], [x - 0.3, 0.72, 0], [x - 0.18, 0.85, 0],
      [x + 0.18, 0.85, 0], [x + 0.3, 0.72, 0], [x + 0.3, 0, 0]], 0.03, S, true);
    cyl(g, 0.09, 0.10, 0.04, 10, x - 0.3, 0.02, 0, S);
    cyl(g, 0.09, 0.10, 0.04, 10, x + 0.3, 0.02, 0, S);
  }
  return g;
}
function newspaperBox(o) {
  var yr = yearOf(o, 2026), v = eraFor('newspaperBox', yr) || 'free-rack';
  var g = grp('newspaperBox', yr, sideOf(o), v);
  var count = o.count || 1;
  var cols = [0x24466e, 0xb3231b, 0xe8b81a, 0x2e6b4c];
  for (var i = 0; i < count; i++) {
    var x = (i - (count - 1) / 2) * 0.60;
    var c = o.color || cols[i % cols.length];
    box(g, 0.07, 0.30, 0.07, x - 0.20, 0.15, 0.14, 0x39414a);
    box(g, 0.07, 0.30, 0.07, x + 0.20, 0.15, 0.14, 0x39414a);
    box(g, 0.55, 0.68, 0.48, x, 0.64, 0, c);
    box(g, 0.57, 0.06, 0.50, x, 1.01, 0, c);                  /* lid */
    add(g, new T3.PlaneGeometry(0.42, 0.34), glassMat(), x, 0.72, 0.245, 0, 0, 0, 'glass');
    box(g, 0.38, 0.30, 0.02, x, 0.72, 0.23, 0xf0ead8);        /* paper behind glass */
    textPlane(g, o.label || 'NEWS', 0.46, 0.13, x, 0.93, 0.245, 0, '#fff',
      '#' + c.toString(16).padStart(6, '0'));
    if (v === 'coin-box') {
      box(g, 0.16, 0.22, 0.06, x + 0.16, 0.44, 0.25, 0x8a929a); /* coin mech */
      cyl(g, 0.03, 0.03, 0.04, 10, x - 0.14, 0.44, 0.26, 0x22282e, 0, Math.PI / 2);
    } else {
      box(g, 0.30, 0.04, 0.04, x, 0.44, 0.26, 0x22282e);      /* pull handle */
    }
  }
  return g;
}
function busShelterBody(g, yr, side) {
  var FRAME = 0x2e4a42, L = 3.6, D = 1.5, H = 2.45;
  [[-L / 2 + 0.08, -D / 2 + 0.08], [L / 2 - 0.08, -D / 2 + 0.08],
   [-L / 2 + 0.08, D / 2 - 0.08], [L / 2 - 0.08, D / 2 - 0.08]].forEach(function (p) {
    box(g, 0.09, H, 0.09, p[0], H / 2, p[1], FRAME);
  });
  /* glass back + ends, open front (+Z) */
  add(g, new T3.PlaneGeometry(L - 0.2, 1.7), glassMat(), 0, 1.25, -D / 2 + 0.08, 0, 0, 0, 'glass');
  add(g, new T3.PlaneGeometry(D - 0.2, 1.7), glassMat(), -L / 2 + 0.08, 1.25, 0, Math.PI / 2, 0, 0, 'glass');
  add(g, new T3.PlaneGeometry(D - 0.2, 1.7), glassMat(), L / 2 - 0.08, 1.25, 0, Math.PI / 2, 0, 0, 'glass');
  box(g, L, 0.07, 0.07, 0, 2.12, -D / 2 + 0.08, FRAME);
  box(g, L, 0.07, 0.07, 0, 0.38, -D / 2 + 0.08, FRAME);
  if (yr >= 1990) { /* curved roof */
    var roof = add(g, new T3.CylinderGeometry(1.35, 1.35, L + 0.25, seg(14), 1, true,
      Math.PI * 0.23, Math.PI * 0.54), mat(FRAME, 0.6), 0, 1.25, 0, 0, 0, Math.PI / 2);
    roof.material = mat(FRAME, 0.6);
  } else {
    box(g, L + 0.25, 0.08, D + 0.3, 0, H + 0.04, 0, FRAME, 0, 0.05);
  }
  var b = bench({ year: yr, side: side, length: L - 0.7 });
  b.position.set(-0.25, 0, -0.28); g.add(b);
  /* ad / info panel, plain text */
  box(g, 0.72, 1.35, 0.08, L / 2 - 0.48, 1.15, -0.30, 0x22282e);
  textPlane(g, 'TRANSIT\nMAP', 0.62, 1.1, L / 2 - 0.48, 1.15, -0.25, 0, '#1c2a4a', '#e8e4da');
  textPlane(g, 'BUS STOP', 1.3, 0.26, 0, 2.28, D / 2 + 0.02, 0, '#fff', '#2e4a42');
}
function busStop(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var v = eraFor('busStop', yr) || 'shelter-era';
  var g = grp('busStop', yr, side, v);
  if (o.shelter && yr >= 1970) { busShelterBody(g, yr, side); return g; }
  signPost(g, 3.0, 0x39414a);
  var label = v === 'streetcar-stop' ? 'STREETCAR\nSTOP' : 'BUS\nSTOP';
  var bg = v === 'streetcar-stop' ? 0xe8e4da : 0x1b4f9c;
  box(g, 0.46, 0.62, 0.035, 0, 2.62, 0, bg);
  textPlane(g, label, 0.42, 0.54, 0, 2.62, 0.025, 0,
    v === 'streetcar-stop' ? '#111' : '#fff',
    '#' + bg.toString(16).padStart(6, '0'));
  if (o.bench) {
    var b = bench({ year: yr, side: side });
    b.position.set(0.4, 0, -0.75); g.add(b);
  }
  return g;
}
function busShelter(o) {
  var yr = yearOf(o, 2026), side = sideOf(o);
  var g = grp('busShelter', yr, side, 'glass-shelter');
  busShelterBody(g, Math.max(yr, 1970), side);
  return g;
}
function parkingMeter(o) {
  var yr = yearOf(o, 2026), v = eraFor('parkingMeter', yr) || 'coin-twin-era';
  var g = grp('parkingMeter', yr, sideOf(o), v);
  if (o.kiosk) { /* multi-space pay station */
    box(g, 0.52, 1.55, 0.38, 0, 0.78, 0, 0x39414a);
    box(g, 0.56, 0.08, 0.42, 0, 1.60, 0, 0x22282e);
    box(g, 0.40, 0.06, 0.34, 0, 1.72, 0, 0x1c2a4a, 0, -0.35); /* solar panel */
    add(g, new T3.PlaneGeometry(0.34, 0.26), glassMat(), 0, 1.28, 0.195, 0, 0, 0, 'glass');
    textPlane(g, 'PAY HERE', 0.40, 0.12, 0, 1.50, 0.195, 0, '#fff', '#39414a');
    box(g, 0.10, 0.16, 0.03, 0.14, 0.95, 0.20, 0x8a929a);     /* card reader */
    box(g, 0.22, 0.14, 0.03, -0.08, 0.95, 0.20, 0x22282e);    /* keypad */
    return g;
  }
  cyl(g, 0.035, 0.045, 1.05, 8, 0, 0.52, 0, 0x6a7278);
  var heads = o.twin ? [-0.17, 0.17] : [0];
  heads.forEach(function (x) {
    var HEAD = yr < 1960 ? 0x3a3f45 : 0x8a929a;
    box(g, 0.24, 0.42, 0.20, x, 1.28, 0, HEAD);
    sph(g, 0.12, x, 1.49, 0, HEAD, 0.7);                      /* domed top */
    add(g, new T3.PlaneGeometry(0.15, 0.20), glassMat(), x, 1.36, 0.105, 0, 0, 0, 'glass');
    box(g, 0.11, 0.05, 0.02, x, 1.30, 0.11, 0xb3231b);        /* expired flag */
    box(g, 0.02, 0.07, 0.02, x + 0.07, 1.47, 0.10, 0x22282e); /* coin slot */
    if (v === 'manual-dial')
      tube(g, x + 0.13, 1.28, 0, x + 0.22, 1.16, 0, 0.018, 0x22282e); /* wind handle */
    if (detail()) cyl(g, 0.035, 0.035, 0.03, 10, x, 1.08, 0.11, 0x22282e, 0, Math.PI / 2);
  });
  return g;
}
function callBox(o, kind) {
  var yr = yearOf(o, kind === 'fire' ? 1920 : 1910);
  var name = kind === 'fire' ? 'fireCallBox' : 'policeCallBox';
  var g = grp(name, yr, sideOf(o), eraFor(name, yr) || kind + '-heritage');
  var BODY = kind === 'fire' ? 0xb3231b : 0x24466e;
  var BASE = 0x39414a;
  cyl(g, 0.30, 0.38, 0.28, 12, 0, 0.14, 0, BASE);             /* pedestal */
  cyl(g, 0.13, 0.20, 0.85, 12, 0, 0.70, 0, BASE);
  torus(g, 0.16, 0.03, 0, 1.14, 0, BASE, 0, Math.PI / 2);
  box(g, 0.42, 0.58, 0.34, 0, 1.46, 0, BODY);                 /* box */
  cone(g, 0.34, 0.24, 4, 0, 1.87, 0, BODY, Math.PI / 4);      /* peaked cap */
  box(g, 0.34, 0.46, 0.03, 0, 1.46, 0.18, BODY);              /* door */
  cyl(g, 0.085, 0.085, 0.03, 14, 0, 1.58, 0.20, 0xe8e4da, 0, Math.PI / 2); /* round window */
  textPlane(g, kind === 'fire' ? 'FIRE' : 'POLICE', 0.36, 0.13, 0, 1.80, 0.16,
    0, '#fff', '#' + BODY.toString(16).padStart(6, '0'));
  if (o.number != null)
    textPlane(g, String(o.number), 0.20, 0.11, 0, 1.30, 0.20, 0, '#fff',
      '#' + BODY.toString(16).padStart(6, '0'));
  cyl(g, 0.035, 0.035, 0.05, 10, 0.12, 1.38, 0.20, 0xc9a227, 0, Math.PI / 2); /* knob */
  if (kind === 'police') box(g, 0.10, 0.30, 0.16, 0.27, 1.42, 0, BODY); /* phone bulge */
  if (o.lamp !== false && yr < 1945) {                        /* locator globe */
    cyl(g, 0.025, 0.035, 0.55, 8, 0, 2.22, 0, BASE);
    glowBall(g, 0.13, 0, 2.58, 0, kind === 'fire' ? 0xffd9c9 : 0xcfe0ff, 1);
    cone(g, 0.17, 0.12, 10, 0, 2.74, 0, BASE);
  }
  return g;
}
function fireCallBox(o) { return callBox(o, 'fire'); }
function policeCallBox(o) { return callBox(o, 'police'); }

var BUILDERS = {
  streetLamp: streetLamp, gasLamp: gasLamp, arcLamp: arcLamp,
  acornLamp: acornLamp, cobraHeadLamp: cobraHeadLamp, ledLamp: ledLamp,
  signalHead: signalHead, semaphoreSignal: semaphoreSignal,
  fourWaySignal: fourWaySignal, modernSignal: modernSignal, pedSignal: pedSignal,
  stopSign: stopSign, yieldSign: yieldSign, bladeSign: bladeSign,
  speedSign: speedSign, oneWaySign: oneWaySign,
  bench: bench, hydrant: hydrant, mailbox: mailbox, trashCan: trashCan,
  bikeRack: bikeRack, newspaperBox: newspaperBox,
  busStop: busStop, busShelter: busShelter, parkingMeter: parkingMeter,
  fireCallBox: fireCallBox, policeCallBox: policeCallBox
};

/* ================= merged / instanced geometry =================
   The shipped renderer instances vertex-coloured merged geometry
   (boxGeo + MeshLambertMaterial{vertexColors:true}). partsGeometry
   returns the same shape per part so one InstancedMesh per part
   replaces the current pole/head/lens/glow meshes:
     solid      -> Lambert vertexColors (the workhorse)
     lens-red/amber/green, glow -> MeshBasicMaterial vertexColors,
                   scale/opacity by phase or dusk, as now
     glass      -> transparent material, vertexColors
     textPlanes -> records {text,w,h,fg,bg,position,rotationY} in
                   model space; keep the shipped canvas atlas for
                   these (blades/stop/speed text stays crisp, and
                   2674 blades share one atlas draw).
   Geometry is non-indexed position+normal+color, transforms baked,
   model at origin — instance matrices carry placement, exactly like
   the current lampGeo/mastGeo. Text/glow/glass/lens meshes are
   excluded from 'solid'. Budget: lod:0 cobra lamp 126 solid tris, LED 92;
   9000 lamps ≈ 0.8-1.1M tris solid + 12-tri glow panels — instance glow at
   lower segment count or fade by distance, as the pool already is. */
function collectParts(root) {
  root.updateMatrixWorld(true);
  var parts = {}, textPlanes = [], meshes = 0, tris = 0;
  root.traverse(function (m) {
    if (!m.isMesh) return;
    meshes++;
    var part = m.userData.part || 'solid';
    var geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(m.matrixWorld);
    var pos = geo.attributes.position;
    tris += pos.count / 3;
    if (part === 'text') {
      var p = new T3.Vector3(), q = new T3.Quaternion(), s = new T3.Vector3();
      m.matrixWorld.decompose(p, q, s);
      var e = new T3.Euler().setFromQuaternion(q, 'YXZ');
      textPlanes.push({ text: m.userData.text.text, w: m.userData.text.w,
        h: m.userData.text.h, fg: m.userData.text.fg, bg: m.userData.text.bg,
        position: [p.x, p.y, p.z], rotationY: e.y });
      return;
    }
    var col = (m.material && m.material.color) ? m.material.color : { r: 1, g: 1, b: 1 };
    var bucket = parts[part] || (parts[part] = { P: [], N: [], C: [] });
    var nor = geo.attributes.normal;
    for (var i = 0; i < pos.count; i++) {
      bucket.P.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      bucket.N.push(nor ? nor.getX(i) : 0, nor ? nor.getY(i) : 1, nor ? nor.getZ(i) : 0);
      bucket.C.push(col.r, col.g, col.b);
    }
  });
  var out = { textPlanes: textPlanes, meshes: meshes, tris: tris };
  Object.keys(parts).forEach(function (k) {
    var b = parts[k], geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(b.P, 3));
    geo.setAttribute('normal', new T3.Float32BufferAttribute(b.N, 3));
    geo.setAttribute('color', new T3.Float32BufferAttribute(b.C, 3));
    out[k] = geo;
  });
  return out;
}
function resolveGroup(THREE_, nameOrGroup, opts) {
  T3 = THREE_;
  LOD = (opts && opts.lod === 0) ? 0 : 1;
  if (typeof nameOrGroup === 'string') {
    if (!BUILDERS[nameOrGroup]) throw new Error('unknown furniture builder: ' + nameOrGroup);
    return BUILDERS[nameOrGroup](opts || {});
  }
  return nameOrGroup;
}
function partsGeometry(THREE_, nameOrGroup, opts) {
  return collectParts(resolveGroup(THREE_, nameOrGroup, opts));
}
function mergedGeometry(THREE_, nameOrGroup, opts) {
  var parts = partsGeometry(THREE_, nameOrGroup, opts);
  var include = (opts && opts.include) || ['solid'];
  if (include.length === 1) return parts[include[0]] || null;
  /* merge several part buckets (still vertex-coloured) */
  var P = [], N = [], C = [];
  include.forEach(function (k) {
    var geo = parts[k];
    if (!geo) return;
    var p = geo.attributes.position, n = geo.attributes.normal, c = geo.attributes.color;
    for (var i = 0; i < p.count; i++) {
      P.push(p.getX(i), p.getY(i), p.getZ(i));
      N.push(n.getX(i), n.getY(i), n.getZ(i));
      C.push(c.getX(i), c.getY(i), c.getZ(i));
    }
  });
  if (!P.length) return null;
  var geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new T3.Float32BufferAttribute(N, 3));
  geo.setAttribute('color', new T3.Float32BufferAttribute(C, 3));
  return geo;
}
function stats(THREE_, name, opts) {
  var g = resolveGroup(THREE_, name, opts);
  var parts = collectParts(g);
  var bb = new T3.Box3().setFromObject(g);
  var partTris = {};
  Object.keys(parts).forEach(function (k) {
    if (parts[k] && parts[k].isBufferGeometry)
      partTris[k] = parts[k].attributes.position.count / 3;
  });
  return { name: name, variant: g.userData.variant, absent: !!g.userData.absent,
    meshes: parts.meshes, tris: parts.tris, partTris: partTris,
    textPlanes: parts.textPlanes.length,
    size: [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z]
      .map(function (v) { return Math.round(v * 100) / 100; }) };
}

/* builder wrapper: (THREE, opts) per spec, (opts) with global THREE
   also accepted, matching heroes-models.js call style */
function wrap(fn) {
  return function (a, b) {
    if (a && a.Group) { T3 = a; LOD = (b && b.lod === 0) ? 0 : 1; return fn(b || {}); }
    T3 = (typeof THREE !== 'undefined') ? THREE : null;
    if (!T3) throw new Error('PHTMFurniture: pass THREE as first argument');
    LOD = (a && a.lod === 0) ? 0 : 1;
    return fn(a || {});
  };
}
var wrapped = {};
Object.keys(BUILDERS).forEach(function (k) { wrapped[k] = wrap(BUILDERS[k]); });

var META = {
  streetLamp: { dimsM: 'dispatch; see variants', era: 'gas<1890 arc 1890s acorn 1910s cobra 1955+ LED 2012+' },
  gasLamp: { dimsM: 'h4.0 lantern centre 3.3', era: '1860-1925 survivors' },
  arcLamp: { dimsM: 'h6.6 globe 5.55 arm x1.7', era: '1882-1920' },
  acornLamp: { dimsM: 'h4.9 globe 4.38; crook arm x1.45', era: '1905-1960' },
  cobraHeadLamp: { dimsM: 'pole 7.5 fixture x2.75 y7.32 (shipped geo match)', era: '1955+' },
  ledLamp: { dimsM: 'pole 7.5 paddle x2.78 y7.46', era: '2009+, dispatch 2012+' },
  signalHead: { dimsM: 'dispatch; see variants', era: 'semaphore 1905 four-way 1920 modern 1940+' },
  semaphoreSignal: { dimsM: 'h4.1 blades 1.15', era: '1905-1930 busy corners only' },
  fourWaySignal: { dimsM: 'cluster 0.52x1.14 centre y3.85 pole / 4.1 hang', era: '1920-1950' },
  modernSignal: { dimsM: 'head 0.36x1.14 centre y4.55 pole / 5.35 mast', era: '1935+; CA yellow housing' },
  pedSignal: { dimsM: 'head 0.46 sq y3.05; countdown module +x', era: '1945 word, 1980 symbol, 2004 countdown' },
  stopSign: { dimsM: 'octagon r0.46 centre y2.55 (shipped match)', era: 'yellow 1924-53 red 1954+' },
  yieldSign: { dimsM: 'triangle 0.96 wide centre y2.55', era: '1950 keystone, yellow tri 1954, red/white 1971' },
  bladeSign: { dimsM: 'blade h0.30 len 1.3-2.6 y3.42/3.08 (shipped match)', era: 'enamel dark pre-1950; US green CA blue' },
  speedSign: { dimsM: 'plate 0.61x0.76 centre y2.5', era: 'CA MAXIMUM, km/h from Sep 1977' },
  oneWaySign: { dimsM: 'plate 1.15x0.36 y2.7', era: '1930+' },
  bench: { dimsM: 'L1.8 seat y0.46', era: 'cast-iron/wood, concrete, steel' },
  hydrant: { dimsM: 'h0.80 steamer cap +Z', era: '1870+ shape evolution subtle' },
  mailbox: { dimsM: '0.58x1.12x0.44 collection box', era: 'US green/olive/RWB/blue; CA red' },
  trashCan: { dimsM: 'dia 0.66 h0.90', era: 'wire, drum, slatted+recycle' },
  bikeRack: { dimsM: 'U h0.85 x3 default; grid/wave styles', era: 'grid 1950+, inverted-U 1990+' },
  newspaperBox: { dimsM: '0.55x1.04x0.48 per box', era: 'coin 1950+, free rack 2000+' },
  busStop: { dimsM: 'pole sign y2.62; shelter 3.6x1.5 h2.45', era: 'streetcar, pole sign, shelter 1970+' },
  busShelter: { dimsM: '3.6x1.5 h2.45 glass back/ends', era: '1970+' },
  parkingMeter: { dimsM: 'head y1.28; kiosk h1.72', era: '1935 manual, twin, pay station' },
  fireCallBox: { dimsM: 'pedestal box top y1.99, globe 2.58 early', era: '1875-1979 est. local removal' },
  policeCallBox: { dimsM: 'as fire, blue', era: '1885-1969 est. local removal' }
};

var root = (typeof window !== 'undefined') ? window : globalThis;
root.PHTMFurniture = {
  builders: wrapped,
  eraFor: eraFor,
  eras: ERAS,
  meta: META,
  partsGeometry: partsGeometry,
  mergedGeometry: mergedGeometry,
  stats: stats
};
})();
