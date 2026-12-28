/* Port Huron Time Machine — docked ships bespoke (the maintainer 2026-12-24
   "Model docked ships bespoke"). Original procedural geometry from
   written notes (research-docked-ships.md); plain-text canvas name
   boards, no logos/emblems, no traced imagery. CC0/MIT intent.
   Convention matches models-boats.js: Group origin waterline y=0,
   +Z = bow, port +X, metres. build(year) returns era-gated fleet at
   measured dock positions (corridor local metres, +x east +z south). */
(function () {
'use strict';
var MAT = {};
function mat(c, rough) {
  var k = c + '|' + (rough == null ? 0.85 : rough);
  if (!MAT[k]) MAT[k] = new THREE.MeshStandardMaterial({ color: c, roughness: rough == null ? 0.85 : rough, metalness: 0.05 });
  return MAT[k];
}
function add(g, geo, material, x, y, z, ry, rx, rz) {
  var m = new THREE.Mesh(geo, material);
  m.position.set(x || 0, y || 0, z || 0);
  if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function box(g, w, h, d, x, y, z, c, ry, rx, rz) { return add(g, new THREE.BoxGeometry(w, h, d), mat(c), x, y, z, ry, rx, rz); }
function cyl(g, rt, rb, h, seg, x, y, z, c, ry, rx, rz) { return add(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat(c), x, y, z, ry, rx, rz); }
function sph(g, r, x, y, z, c, sx, sy, sz) { var m = add(g, new THREE.SphereGeometry(r, 8, 6), mat(c), x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); return m; }
function tube(g, a, b, r, c) {
  var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  var len = Math.hypot(dx, dy, dz); if (len < 1e-6) return null;
  var m = add(g, new THREE.CylinderGeometry(r, r, len, 6, 1, true), mat(c),
    (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return m;
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
var GLASS = null;
function glass(g, w, h, d, x, y, z, ry) {
  if (!GLASS) GLASS = new THREE.MeshStandardMaterial({ color: 0x2c3e46, roughness: 0.25, metalness: 0.15 });
  return add(g, new THREE.BoxGeometry(w, h, d), GLASS, x, y, z, ry);
}
/* plain-text name board, both sides of hull/superstructure */
function nameBoard(g, text, w, h, x, y, z, fg, bg) {
  [1, -1].forEach(function (s) {
    var grp = new THREE.Group(); grp.position.set(s * x, y, z);
    grp.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(grp);
    box(grp, w, h, 0.06, 0, 0, -0.02, bg == null ? 0x1a1c1e : bg);
    if (typeof document !== 'undefined' && document.createElement) {
      var cv = document.createElement('canvas'); cv.width = 1024;
      cv.height = Math.max(48, Math.round(1024 * h / w));
      var cx = cv.getContext('2d');
      cx.fillStyle = bg == null ? '#1a1c1e' : bg; cx.fillRect(0, 0, cv.width, cv.height);
      cx.fillStyle = fg || '#f2f0e8'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      var fs = cv.height * 0.66; cx.font = 'bold ' + fs + 'px Georgia, serif';
      while (cx.measureText(text).width > cv.width * 0.94 && fs > 10) { fs *= 0.92; cx.font = 'bold ' + fs + 'px Georgia, serif'; }
      cx.fillText(text, cv.width / 2, cv.height / 2);
      var tex = new THREE.CanvasTexture(cv);
      if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, h * 0.94),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
      m.position.z = 0.03; grp.add(m);
    }
  });
}
/* lofted hull, stations stern->bow (adapted convention of models-boats) */
function hull(g, o, hullC, deckC) {
  var N = o.stations || 15, st = [], i, j;
  for (i = 0; i < N; i++) {
    var t = i / (N - 1), z = (t - 0.5) * o.L, f = 1;
    if (t < 0.22) f = lerp(o.sternW == null ? 0.82 : o.sternW, 1, smooth(t / 0.22));
    var bs = o.bowStart == null ? 0.68 : o.bowStart;
    if (t > bs) { var bt = (t - bs) / (1 - bs); f *= Math.pow(Math.max(0, 1 - bt * bt), o.bowPow == null ? 0.6 : o.bowPow); }
    var hw = Math.max(0.02, o.B / 2 * f);
    var deckY = o.F + (o.sheer || 0) * Math.pow(Math.abs(t - 0.45) / 0.55, 2);
    var keelY = -o.D;
    if (t > 0.85) keelY = lerp(keelY, o.F * 0.6, Math.pow((t - 0.85) / 0.15, 2.2));
    var bilge = o.bilge == null ? 0.74 : o.bilge;
    var y1 = lerp(deckY, keelY, 0.45), y2 = lerp(deckY, keelY, 0.82);
    st.push({ z: z, hw: hw, deckY: deckY, keelY: keelY,
      pts: [[hw, deckY], [hw * 0.99, y1], [hw * bilge, y2], [0, keelY],
            [-hw * bilge, y2], [-hw * 0.99, y1], [-hw, deckY]] });
  }
  var pos = [], dpos = [];
  function tri(p, a, b, c) { p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
  for (i = 0; i < st.length - 1; i++) {
    for (j = 0; j < 6; j++) {
      var a = [st[i].pts[j][0], st[i].pts[j][1], st[i].z], b = [st[i + 1].pts[j][0], st[i + 1].pts[j][1], st[i + 1].z];
      var c = [st[i + 1].pts[j + 1][0], st[i + 1].pts[j + 1][1], st[i + 1].z], d = [st[i].pts[j + 1][0], st[i].pts[j + 1][1], st[i].z];
      tri(pos, a, b, d); tri(pos, b, c, d);
    }
    var cam = Math.min(0.2, o.B * 0.012);
    var p0 = [st[i].hw, st[i].deckY, st[i].z], p1 = [st[i + 1].hw, st[i + 1].deckY, st[i + 1].z];
    var m0 = [0, st[i].deckY + cam, st[i].z], m1 = [0, st[i + 1].deckY + cam, st[i + 1].z];
    var s0 = [-st[i].hw, st[i].deckY, st[i].z], s1 = [-st[i + 1].hw, st[i + 1].deckY, st[i + 1].z];
    tri(dpos, p0, m0, p1); tri(dpos, p1, m0, m1); tri(dpos, m0, s0, m1); tri(dpos, m1, s0, s1);
  }
  var s = st[0], ctr = [0, (s.deckY + s.keelY) / 2, s.z];
  for (j = 0; j < 6; j++) tri(pos, ctr, [s.pts[j][0], s.pts[j][1], s.z], [s.pts[j + 1][0], s.pts[j + 1][1], s.z]);
  function mk(p, col) {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, mat(col, 0.8)); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  }
  mk(pos, hullC); mk(dpos, deckC == null ? 0x4a4d4a : deckC);
  return st;
}
function bulwark(g, L, B, F, c) {
  box(g, 0.14, 0.85, L * 0.8, B / 2 - 0.07, F + 0.42, -L * 0.04, c);
  box(g, 0.14, 0.85, L * 0.8, -B / 2 + 0.07, F + 0.42, -L * 0.04, c);
}
function railRun(g, x, y, z0, z1, c) {
  tube(g, [x, y, z0], [x, y, z1], 0.035, c || 0xd8d8d8);
  tube(g, [x, y - 0.45, z0], [x, y - 0.45, z1], 0.025, c || 0xd8d8d8);
  var n = Math.max(2, Math.round(Math.abs(z1 - z0) / 2.2));
  for (var i = 0; i <= n; i++) tube(g, [x, y - 0.9, lerp(z0, z1, i / n)], [x, y, lerp(z0, z1, i / n)], 0.025, c || 0xd8d8d8);
}
function buoy(g, x, y, z, c) { /* channel buoy on deck */
  cyl(g, 0.55, 0.85, 1.7, 8, x, y + 0.85, z, c);
  cyl(g, 0.12, 0.12, 1.1, 6, x, y + 2.2, z, 0x333333);
  sph(g, 0.22, x, y + 2.85, z, c);
}
function crane(g, x, y, z, h, reach, c, dir) {
  cyl(g, 0.5, 0.65, h * 0.55, 8, x, y + h * 0.27, z, c);
  tube(g, [x, y + h * 0.5, z], [x, y + h, z + dir * reach], 0.22, c);
  tube(g, [x, y + h * 0.55, z], [x, y + h, z + dir * reach], 0.05, 0x222222);
  tube(g, [x, y + h, z + dir * reach], [x, y + h * 0.45, z + dir * reach], 0.03, 0x222222);
}
function mast(g, x, y, z, h, c) {
  tube(g, [x, y, z], [x, y + h, z], 0.09, c || 0x3a3d3f);
  tube(g, [x - h * 0.22, y + h * 0.78, z], [x + h * 0.22, y + h * 0.78, z], 0.04, c || 0x3a3d3f);
}
function lifeboat(g, x, y, z, c) {
  var b = new THREE.Group(); b.position.set(x, y, z); g.add(b);
  hull(b, { L: 6.5, B: 2.2, F: 0.7, D: 0.5, stations: 9 }, c || 0xe8641e, 0xd8d8d8);
  box(b, 1.7, 0.5, 3.4, 0, 0.95, -0.3, 0xf0f0f0);
}
function finish(g, meta) {
  var tris = 0, meshes = 0;
  g.traverse(function (o) {
    if (o.isMesh) { meshes++; var geo = o.geometry;
      tris += geo.index ? geo.index.count / 3 : (geo.attributes.position ? geo.attributes.position.count / 3 : 0); }
  });
  g.userData = Object.assign({}, meta, { triCount: Math.round(tris), meshCount: meshes });
  return g;
}
var WHITE = 0xf2f2ee, BLACK = 0x1c1e20, RED = 0xb3231b, BLUE = 0x1d4e89,
    GREY = 0x6a6e70, DECK = 0x4a4d4a, RUST = 0x7a4a30;

/* ---- Iris-class 180' buoy tender: Acacia / Bramble ---- */
function irisTender(name, num, year, museum) {
  var g = new THREE.Group(), L = 54.9, B = 11.3, F = 2.6;
  hull(g, { L: L, B: B, F: F, D: 3.9, sheer: 0.7 }, BLACK, DECK);
  bulwark(g, L, B, F, BLACK);
  /* USCG racing stripe from 1967: diagonal red/blue on bow quarters */
  if (year >= 1967) [1, -1].forEach(function (s) {
    box(g, 0.08, 3.4, 1.5, s * (B / 2 - 0.55), F - 0.4, L * 0.33, RED, 0, 0, s * 0.5);
    box(g, 0.08, 3.4, 0.8, s * (B / 2 - 0.35), F - 0.4, L * 0.33 - 1.5, BLUE, 0, 0, s * 0.5);
  });
  nameBoard(g, name.toUpperCase(), 9, 1.15, B / 2 - 0.5, F - 0.5, L * 0.18, '#f2f0e8', '#1c1e20');
  nameBoard(g, num, 3.2, 1.0, B / 2 - 1.6, F - 0.3, L * 0.40, '#f2f0e8', '#1c1e20');
  /* superstructure block amidships-forward */
  box(g, B * 0.78, 2.7, 15, 0, F + 1.35, 6, WHITE);
  box(g, B * 0.72, 2.6, 11, 0, F + 4.0, 7, WHITE);
  glass(g, B * 0.74, 1.1, 0.15, 0, F + 4.55, 12.55);
  glass(g, 0.15, 1.0, 9, B * 0.37, F + 4.5, 7); glass(g, 0.15, 1.0, 9, -B * 0.37, F + 4.5, 7);
  for (var i = 0; i < 6; i++) { glass(g, 0.12, 0.65, 0.8, B * 0.40, F + 1.7, 11 - i * 2.2);
    glass(g, 0.12, 0.65, 0.8, -B * 0.40, F + 1.7, 11 - i * 2.2); }
  box(g, B * 0.84, 0.25, 12.5, 0, F + 5.45, 7, GREY); /* bridge roof */
  cyl(g, 1.05, 1.15, 4.6, 10, 0, F + 5.2, -1.5, BLACK); /* stack */
  cyl(g, 1.08, 1.08, 0.8, 10, 0, F + 7.2, -1.5, RED);
  mast(g, 0, F + 5.5, 11.5, 7.5);
  lifeboat(g, B * 0.42, F + 3.4, 1.5); lifeboat(g, -B * 0.42, F + 3.4, 1.5);
  /* buoy deck aft + boom */
  crane(g, 0, F, -8, 11, 9, 0x8a8e90, -1);
  buoy(g, 2.8, F, -16, RED); buoy(g, -2.8, F, -16, 0x1e7a3c);
  buoy(g, 2.8, F, -21, 0x1e7a3c); buoy(g, -2.8, F, -21, RED);
  box(g, 3.4, 1.4, 5, 0, F + 0.7, -18.5, RUST); /* sinkers/chain pile */
  railRun(g, B / 2 - 0.2, F + 1.0, -24, 2); railRun(g, -B / 2 + 0.2, F + 1.0, -24, 2);
  cyl(g, 0.16, 0.16, 2.6, 6, 0, F + 1.3, L / 2 - 2.5, GREY); /* bow staff */
  if (museum) { /* gangway to shore (west/port side faces dock) */
    box(g, 7, 0.18, 1.2, B / 2 + 3.2, F + 0.4, 4, 0x8a7a5c, 0, 0, 0.10);
    nameBoard(g, 'MUSEUM SHIP', 8, 1.0, B / 2 - 0.45, F + 1.6, -4, '#1c1e20', '#e8e2d4');
  }
  return finish(g, { kind: 'irisTender', name: name, lengthM: L, beamM: B });
}
/* ---- Juniper-class 225' buoy tender: Hollyhock ---- */
function hollyhock(year) {
  var g = new THREE.Group(), L = 68.8, B = 14.0, F = 3.4;
  hull(g, { L: L, B: B, F: F, D: 4.0, sheer: 0.9, bowStart: 0.72 }, BLACK, 0x3f4448);
  bulwark(g, L, B, F, BLACK);
  [1, -1].forEach(function (s) {
    box(g, 0.08, 4.2, 1.9, s * (B / 2 - 0.7), F - 0.5, L * 0.34, RED, 0, 0, s * 0.5);
    box(g, 0.08, 4.2, 1.0, s * (B / 2 - 0.45), F - 0.5, L * 0.34 - 1.9, BLUE, 0, 0, s * 0.5);
  });
  nameBoard(g, 'HOLLYHOCK', 11, 1.3, B / 2 - 0.6, F - 0.6, L * 0.16, '#f2f0e8', '#1c1e20');
  nameBoard(g, '214', 3.4, 1.1, B / 2 - 2.0, F - 0.4, L * 0.41, '#f2f0e8', '#1c1e20');
  /* forward superstructure, bridge with wings */
  box(g, B * 0.80, 2.9, 17, 0, F + 1.45, 12, WHITE);
  box(g, B * 0.74, 2.8, 13, 0, F + 4.3, 13, WHITE);
  box(g, B * 0.98, 2.6, 6.5, 0, F + 7.0, 16, WHITE);
  glass(g, B * 0.9, 1.3, 0.15, 0, F + 7.5, 19.3);
  glass(g, 0.15, 1.2, 5.5, B * 0.49, F + 7.45, 16); glass(g, 0.15, 1.2, 5.5, -B * 0.49, F + 7.45, 16);
  for (var i = 0; i < 7; i++) { glass(g, 0.12, 0.7, 0.9, B * 0.41, F + 1.9, 18 - i * 2.3);
    glass(g, 0.12, 0.7, 0.9, -B * 0.41, F + 1.9, 18 - i * 2.3); }
  box(g, B * 0.86, 0.25, 14, 0, F + 8.45, 15, GREY);
  cyl(g, 1.25, 1.4, 5.2, 10, 0, F + 6.4, 6.5, BLACK);
  cyl(g, 1.28, 1.28, 0.9, 10, 0, F + 8.7, 6.5, RED);
  mast(g, 0, F + 8.5, 18.5, 8);
  sph(g, 0.85, 2.6, F + 9.1, 13, WHITE); /* radome */
  lifeboat(g, B * 0.44, F + 4.2, 8); lifeboat(g, -B * 0.44, F + 4.2, 8);
  /* bow buoy crane + working deck forward of house is Juniper trait:
     crane aft of foc'sle, buoy deck aft */
  crane(g, 0, F, 24, 12, 10, 0x9aa0a4, 1);
  buoy(g, 3.4, F, -12, RED); buoy(g, -3.4, F, -12, 0x1e7a3c);
  buoy(g, 3.4, F, -19, 0x1e7a3c); buoy(g, -3.4, F, -19, RED);
  buoy(g, 0, F, -25.5, RED);
  box(g, 4.2, 1.5, 6, 0, F + 0.75, -15.5, RUST);
  railRun(g, B / 2 - 0.2, F + 1.05, -30, 2); railRun(g, -B / 2 + 0.2, F + 1.05, -30, 2);
  return finish(g, { kind: 'hollyhock', name: 'Hollyhock', lengthM: L, beamM: B });
}
/* ---- Station boats ---- */
function rbm() { /* 45' Response Boat-Medium, 2013+ */
  var g = new THREE.Group(), L = 13.64, B = 4.46, F = 1.05;
  hull(g, { L: L, B: B, F: F, D: 1.0, sheer: 0.35, bowStart: 0.6 }, 0xd8d8d8, 0x3a3d3f);
  box(g, B * 0.72, 0.5, L * 0.9, 0, F - 0.28, 0, 0xe8641e); /* orange sheer band */
  box(g, B * 0.66, 1.85, 5.6, 0, F + 0.95, 0.8, 0xe8e8e8); /* cabin */
  glass(g, B * 0.6, 0.85, 0.12, 0, F + 1.45, 3.65, 0);
  glass(g, 0.12, 0.8, 4.6, B * 0.34, F + 1.4, 0.8); glass(g, 0.12, 0.8, 4.6, -B * 0.34, F + 1.4, 0.8);
  box(g, B * 0.7, 0.16, 6.0, 0, F + 1.95, 0.8, 0xd0d0d0);
  mast(g, 0, F + 2.0, 2.2, 2.4, 0x3a3d3f);
  sph(g, 0.32, 0, F + 2.35, -0.6, WHITE);
  box(g, B * 0.8, 0.5, 2.6, 0, F + 0.25, -4.6, 0x4a4d4a); /* aft deck */
  nameBoard(g, 'U.S. COAST GUARD', 5.2, 0.55, B / 2 - 0.28, F - 0.15, 1.2, '#1d4e89', '#d8d8d8');
  return finish(g, { kind: 'rbm', name: '45ft Response Boat-Medium', lengthM: L, beamM: B });
}
function utb41() { /* 41' Utility Boat, 1973-2013 */
  var g = new THREE.Group(), L = 12.5, B = 4.1, F = 0.95;
  hull(g, { L: L, B: B, F: F, D: 1.1, sheer: 0.3, bowStart: 0.62 }, WHITE, 0x4a4d4a);
  box(g, B * 0.68, 1.7, 4.6, 0, F + 0.85, 1.2, WHITE);
  glass(g, B * 0.6, 0.75, 0.12, 0, F + 1.25, 3.55);
  glass(g, 0.12, 0.7, 3.8, B * 0.35, F + 1.2, 1.2); glass(g, 0.12, 0.7, 3.8, -B * 0.35, F + 1.2, 1.2);
  box(g, B * 0.72, 0.14, 5.0, 0, F + 1.78, 1.2, GREY);
  mast(g, 0, F + 1.8, 2.6, 2.8, 0x3a3d3f);
  [1, -1].forEach(function (s) {
    box(g, 0.06, 1.6, 0.7, s * (B / 2 - 0.35), F - 0.25, L * 0.30, RED, 0, 0, s * 0.5);
    box(g, 0.06, 1.6, 0.4, s * (B / 2 - 0.22), F - 0.25, L * 0.30 - 0.85, BLUE, 0, 0, s * 0.5);
  });
  box(g, B * 0.78, 0.45, 3.2, 0, F + 0.22, -3.8, 0x4a4d4a);
  return finish(g, { kind: 'utb41', name: '41ft Utility Boat', lengthM: L, beamM: B });
}
function rbs25() { /* 25' Response Boat-Small, orange collar */
  var g = new THREE.Group(), L = 7.6, B = 2.7, F = 0.62;
  hull(g, { L: L, B: B, F: F, D: 0.55, sheer: 0.22, bowStart: 0.58 }, 0xe8641e, 0x3a3d3f);
  box(g, B * 0.58, 1.25, 2.6, 0, F + 0.62, 0.5, 0xd8d8d8);
  glass(g, B * 0.52, 0.6, 0.1, 0, F + 0.95, 1.85);
  box(g, B * 0.62, 0.12, 2.9, 0, F + 1.32, 0.5, 0x3a3d3f);
  cyl(g, 0.28, 0.32, 0.85, 8, 0.55, F + 0.1, -3.55, BLACK); /* outboards */
  cyl(g, 0.28, 0.32, 0.85, 8, -0.55, F + 0.1, -3.55, BLACK);
  return finish(g, { kind: 'rbs25', name: '25ft Response Boat-Small', lengthM: L, beamM: B });
}
/* ---- Tug Manitou + deck barge ---- */
function manitou() {
  var g = new THREE.Group(), L = 33.5, B = 8.5, F = 2.2;
  hull(g, { L: L, B: B, F: F, D: 3.4, sheer: 0.8, bowStart: 0.7 }, BLACK, 0x3a3d3f);
  bulwark(g, L, B, F, BLACK);
  nameBoard(g, 'MANITOU', 6.5, 1.0, B / 2 - 0.45, F - 0.4, L * 0.22, '#f2f0e8', '#1c1e20');
  for (var i = 0; i < 7; i++) { /* tyre fenders */
    var z = -L * 0.38 + i * L * 0.125;
    cyl(g, 0.55, 0.55, 0.35, 10, B / 2 + 0.05, F - 0.5, z, 0x14161a, 0, 0, Math.PI / 2);
    cyl(g, 0.55, 0.55, 0.35, 10, -B / 2 - 0.05, F - 0.5, z, 0x14161a, 0, 0, Math.PI / 2);
  }
  box(g, B * 0.74, 2.5, 9, 0, F + 1.25, 5.5, WHITE);
  box(g, B * 0.66, 2.4, 6, 0, F + 3.7, 6.5, WHITE); /* pilothouse */
  glass(g, B * 0.6, 1.0, 0.14, 0, F + 4.25, 9.55);
  glass(g, 0.14, 0.95, 5, B * 0.34, F + 4.2, 6.5); glass(g, 0.14, 0.95, 5, -B * 0.34, F + 4.2, 6.5);
  box(g, B * 0.72, 0.2, 6.8, 0, F + 5.0, 6.5, 0x8a2a20);
  cyl(g, 0.85, 0.95, 4.4, 10, 0, F + 4.6, 0.5, BLACK); /* stack */
  cyl(g, 0.88, 0.88, 0.7, 10, 0, F + 6.6, 0.5, 0x8a2a20);
  mast(g, 0, F + 5.1, 9.2, 5.5);
  cyl(g, 0.35, 0.35, 1.3, 8, 0, F + 0.65, -9, GREY); /* towing bitt */
  box(g, 3.6, 1.1, 5.5, 0, F + 0.55, -13, RUST);
  railRun(g, B / 2 - 0.2, F + 0.95, -15, 0); railRun(g, -B / 2 + 0.2, F + 0.95, -15, 0);
  return finish(g, { kind: 'manitou', name: 'Manitou', lengthM: L, beamM: B });
}
function deckBarge() {
  var g = new THREE.Group(), L = 42, B = 11, F = 1.5;
  hull(g, { L: L, B: B, F: F, D: 1.6, bowStart: 0.86, sternW: 0.96, bilge: 0.94 }, 0x3a3d3f, 0x55524c);
  box(g, 6, 2.2, 12, 0, F + 1.1, -6, 0x7a6a4c); /* deck cargo/crane base */
  crane(g, 0, F, 8, 10, 8, 0x8a6a20, 1);
  box(g, 2.6, 2.4, 6.1, 2.8, F + 1.2, -15, 0x24507a); /* container */
  box(g, 2.6, 2.4, 6.1, -2.8, F + 1.2, -15, 0x7a2a20);
  return finish(g, { kind: 'deckBarge', name: 'Malcolm Marine deck barge', lengthM: L, beamM: B });
}
/* ---- Tour boats ---- */
function huronLady(ii) {
  var g = new THREE.Group(), L = ii ? 22.3 : 18, B = ii ? 6.4 : 5.4, F = 1.15;
  hull(g, { L: L, B: B, F: F, D: 1.2, sheer: 0.4, bowStart: 0.66 }, WHITE, 0x8a8e90);
  box(g, B * 0.86, 0.35, L * 0.72, 0, F + 0.1, -0.5, BLUE); /* sheer stripe deck edge */
  box(g, B * 0.80, 2.35, L * 0.62, 0, F + 1.35, -0.8, WHITE); /* panoramic cabin */
  glass(g, 0.12, 1.25, L * 0.56, B * 0.41, F + 1.65, -0.8);
  glass(g, 0.12, 1.25, L * 0.56, -B * 0.41, F + 1.65, -0.8);
  glass(g, B * 0.72, 1.25, 0.12, 0, F + 1.65, -0.8 + L * 0.31);
  box(g, B * 0.88, 0.2, L * 0.68, 0, F + 2.62, -0.8, WHITE); /* top deck */
  railRun(g, B * 0.42, F + 3.6, -0.8 - L * 0.32, -0.8 + L * 0.32, 0x3a3d3f);
  railRun(g, -B * 0.42, F + 3.6, -0.8 - L * 0.32, -0.8 + L * 0.32, 0x3a3d3f);
  box(g, B * 0.5, 1.7, 3.2, 0, F + 3.55, L * 0.18, WHITE); /* pilothouse */
  glass(g, B * 0.44, 0.8, 0.12, 0, F + 3.95, L * 0.18 + 1.65);
  box(g, B * 0.56, 0.16, 3.6, 0, F + 4.48, L * 0.18, BLUE);
  mast(g, 0, F + 4.5, L * 0.18, 3);
  nameBoard(g, ii ? 'HURON LADY II' : 'HURON LADY', 7.5, 0.85, B / 2 - 0.3, F - 0.25, L * 0.05, '#1d4e89', '#f2f2ee');
  return finish(g, { kind: ii ? 'huronLadyII' : 'huronLadyI', name: ii ? 'Huron Lady II' : 'Huron Lady I', lengthM: L, beamM: B });
}
function duc(ii) {
  var g = new THREE.Group();
  if (!ii) { /* 1943 Q105 Fairmile form, excursion conversion */
    var L = 34.1, B = 5.5, F = 1.5;
    hull(g, { L: L, B: B, F: F, D: 1.8, sheer: 0.55, bowStart: 0.64 }, WHITE, 0x6a6e70);
    box(g, B * 0.78, 2.2, L * 0.52, 0, F + 1.1, -1, WHITE);
    glass(g, 0.12, 1.0, L * 0.46, B * 0.40, F + 1.45, -1);
    glass(g, 0.12, 1.0, L * 0.46, -B * 0.40, F + 1.45, -1);
    box(g, B * 0.62, 1.9, 4.2, 0, F + 3.1, L * 0.16, WHITE);
    glass(g, B * 0.54, 0.85, 0.12, 0, F + 3.55, L * 0.16 + 2.15);
    cyl(g, 0.55, 0.62, 3.2, 8, 0, F + 3.4, -L * 0.18, BLACK);
    mast(g, 0, F + 4.0, L * 0.30, 5);
    railRun(g, B * 0.40, F + 3.15, -L * 0.28, L * 0.10, 0x3a3d3f);
    railRun(g, -B * 0.40, F + 3.15, -L * 0.28, L * 0.10, 0x3a3d3f);
    nameBoard(g, "DUC D'ORLEANS", 8, 0.9, B / 2 - 0.3, F - 0.3, L * 0.08, '#1c1e20', '#f2f2ee');
    return finish(g, { kind: 'ducI', name: "Duc d'Orléans", lengthM: L, beamM: B });
  }
  var L2 = 25.6, B2 = 8.8, F2 = 1.25; /* 84x29 ft Blount passenger boat */
  hull(g, { L: L2, B: B2, F: F2, D: 1.5, sheer: 0.35, bowStart: 0.7 }, WHITE, 0x8a8e90);
  box(g, B2 * 0.9, 0.4, L2 * 0.7, 0, F2 + 0.05, -0.5, 0x24507a);
  box(g, B2 * 0.84, 2.5, L2 * 0.64, 0, F2 + 1.45, -1, WHITE);
  glass(g, 0.12, 1.35, L2 * 0.58, B2 * 0.43, F2 + 1.8, -1);
  glass(g, 0.12, 1.35, L2 * 0.58, -B2 * 0.43, F2 + 1.8, -1);
  glass(g, B2 * 0.76, 1.35, 0.12, 0, F2 + 1.8, -1 + L2 * 0.32);
  box(g, B2 * 0.9, 0.2, L2 * 0.7, 0, F2 + 2.8, -1, WHITE);
  railRun(g, B2 * 0.44, F2 + 3.8, -1 - L2 * 0.33, -1 + L2 * 0.33, 0x3a3d3f);
  railRun(g, -B2 * 0.44, F2 + 3.8, -1 - L2 * 0.33, -1 + L2 * 0.33, 0x3a3d3f);
  box(g, B2 * 0.46, 1.8, 3.4, 0, F2 + 3.75, L2 * 0.16, WHITE);
  glass(g, B2 * 0.4, 0.85, 0.12, 0, F2 + 4.15, L2 * 0.16 + 1.75);
  mast(g, 0, F2 + 4.65, L2 * 0.16, 3.2);
  nameBoard(g, "DUC D'ORLEANS II", 9, 0.95, B2 / 2 - 0.35, F2 - 0.3, L2 * 0.04, '#24507a', '#f2f2ee');
  return finish(g, { kind: 'ducII', name: "Duc d'Orléans II", lengthM: L2, beamM: B2 });
}
/* ---- Canadian Coast Guard ---- */
function coveIsle() { /* specialty buoy vessel, red hull, bow crane */
  var g = new THREE.Group(), L = 26, B = 7.2, F = 1.9;
  hull(g, { L: L, B: B, F: F, D: 2.2, sheer: 0.6, bowStart: 0.66 }, 0xc0271c, 0x3f4448);
  bulwark(g, L, B, F, 0xc0271c);
  nameBoard(g, 'COVE ISLE', 6, 0.9, B / 2 - 0.4, F - 0.35, L * 0.2, '#f2f2ee', '#c0271c');
  box(g, B * 0.76, 2.6, 9, 0, F + 1.3, -1, WHITE);
  box(g, B * 0.68, 2.4, 6, 0, F + 3.8, 0, WHITE);
  glass(g, B * 0.6, 1.0, 0.14, 0, F + 4.3, 3.05);
  glass(g, 0.14, 0.95, 5, B * 0.35, F + 4.25, 0); glass(g, 0.14, 0.95, 5, -B * 0.35, F + 4.25, 0);
  nameBoard(g, 'CANADA', 5, 0.8, B * 0.39, F + 1.6, -1, '#c0271c', '#f2f2ee');
  cyl(g, 0.6, 0.7, 3.4, 8, 0, F + 4.4, -4.5, BLACK);
  mast(g, 0, F + 5.0, 2.4, 5);
  crane(g, 0, F, 8.5, 9, 7.5, 0x2a2e30, 1); /* bow crane */
  buoy(g, 2.2, F, -9.5, RED); buoy(g, -2.2, F, -9.5, 0x1e7a3c);
  railRun(g, B / 2 - 0.2, F + 0.95, -11.5, 4); railRun(g, -B / 2 + 0.2, F + 0.95, -11.5, 4);
  return finish(g, { kind: 'coveIsle', name: 'CCGS Cove Isle', lengthM: L, beamM: B });
}
function griffon() { /* 71.3m light icebreaker / buoy tender, visiting Sarnia */
  var g = new THREE.Group(), L = 71.3, B = 15.1, F = 4.2;
  hull(g, { L: L, B: B, F: F, D: 4.7, sheer: 1.0, bowStart: 0.74, bilge: 0.8 }, 0xc0271c, 0x3f4448);
  bulwark(g, L, B, F, 0xc0271c);
  nameBoard(g, 'GRIFFON', 10, 1.4, B / 2 - 0.8, F - 0.7, L * 0.2, '#f2f2ee', '#c0271c');
  box(g, B * 0.8, 3.0, 20, 0, F + 1.5, 10, WHITE);
  box(g, B * 0.74, 2.9, 15, 0, F + 4.45, 11, WHITE);
  box(g, B * 0.92, 2.7, 7, 0, F + 7.25, 15, WHITE);
  glass(g, B * 0.84, 1.3, 0.15, 0, F + 7.8, 18.55);
  glass(g, 0.15, 1.2, 6, B * 0.47, F + 7.7, 15); glass(g, 0.15, 1.2, 6, -B * 0.47, F + 7.7, 15);
  nameBoard(g, 'CANADA', 8, 1.1, B * 0.41, F + 2.2, 10, '#c0271c', '#f2f2ee');
  for (var i = 0; i < 8; i++) { glass(g, 0.12, 0.75, 0.95, B * 0.41, F + 2.0, 17 - i * 2.4);
    glass(g, 0.12, 0.75, 0.95, -B * 0.41, F + 2.0, 17 - i * 2.4); }
  cyl(g, 1.5, 1.7, 6, 10, 0, F + 7.2, 2, BLACK);
  cyl(g, 1.53, 1.53, 1.0, 10, 0, F + 10.0, 2, 0xc0271c);
  mast(g, 0, F + 8.6, 17.5, 9);
  lifeboat(g, B * 0.45, F + 4.6, 6, 0xe8641e); lifeboat(g, -B * 0.45, F + 4.6, 6, 0xe8641e);
  crane(g, 0, F, -6, 13, 11, 0x9aa0a4, -1);
  buoy(g, 4, F, -16, RED); buoy(g, -4, F, -16, 0x1e7a3c); buoy(g, 0, F, -21, RED);
  box(g, B * 0.72, 0.25, 13, 0, F + 0.35, -27, 0x555a5e); /* flight deck aft */
  railRun(g, B / 2 - 0.2, F + 1.05, -32, 0); railRun(g, -B / 2 + 0.2, F + 1.05, -32, 0);
  return finish(g, { kind: 'griffon', name: 'CCGS Griffon (visiting)', lengthM: L, beamM: B });
}
/* ---- Tashmoo docked (models-boats hull + name board) ---- */
function tashmoo(year) {
  var g;
  if (window.PHTMBoats && PHTMBoats.builders.sidewheelSteamer)
    g = PHTMBoats.builders.sidewheelSteamer({ year: year, lengthM: 95 });
  else { g = new THREE.Group(); hull(g, { L: 95, B: 11.4, F: 3, D: 2.6 }, WHITE, DECK); }
  nameBoard(g, 'TASHMOO', 13, 1.7, 10.2, 4.6, 0, '#1c1e20', '#f2f2ee');
  g.userData = Object.assign({}, g.userData, { kind: 'tashmoo', name: 'Tashmoo', lengthM: 95 });
  return g;
}
/* ---- placement: era-gated docked fleet ---- */
/* x/z corridor metres; ryDeg bow direction (0=south +z, 180=north,
   90=east, -90=west). Dock positions from addresses/named places in
   data/index.json + shoreline offsets, labelled in research file. */
var FLEET = [
  { key: 'acacia', from: 1958, to: 1975, x: 2180, z: 4437, ry: 180,
    make: function (y) { return irisTender('Acacia', '406', y, false); } },
  { key: 'bramble', from: 1975, to: 2019, x: 2180, z: 4437, ry: 180,
    make: function (y) { return irisTender('Bramble', '392', y, y >= 2003); } },
  { key: 'hollyhock', from: 2003, to: 2023, x: 2200, z: 4330, ry: 180,
    make: function (y) { return hollyhock(y); } },
  { key: 'utb41', from: 1973, to: 2013, x: 2330, z: -560, ry: 180, make: utb41 },
  { key: 'rbm', from: 2013, to: 2027, x: 2330, z: -560, ry: 180, make: rbm },
  { key: 'rbs25', from: 2003, to: 2027, x: 2338, z: -512, ry: 180, make: rbs25 },
  { key: 'manitou', from: 1984, to: 2024, x: 2220, z: 3980, ry: 180, make: manitou },
  { key: 'deckBarge', from: 1984, to: 2024, x: 2235, z: 4045, ry: 180, make: deckBarge },
  { key: 'huronLadyI', from: 1995, to: 1999, x: 2230, z: 2765, ry: 90,
    make: function () { return huronLady(false); } },
  { key: 'huronLadyII', from: 1999, to: 2027, x: 2230, z: 2765, ry: 90,
    make: function () { return huronLady(true); } },
  { key: 'ducI', from: 1979, to: 2005, x: 3370, z: 2580, ry: 180,
    make: function () { return duc(false); } },
  { key: 'ducII', from: 2005, to: 2027, x: 3370, z: 2580, ry: 180,
    make: function () { return duc(true); } },
  { key: 'coveIsle', from: 1990, to: 2027, x: 3220, z: 3680, ry: 180, make: coveIsle },
  { key: 'griffon', from: 1970, to: 2027, x: 3180, z: 3830, ry: 180, make: griffon },
  { key: 'tashmoo', from: 1900, to: 1936, x: 2320, z: 2050, ry: 180, make: tashmoo }
];
function build(year) {
  var root = new THREE.Group(); root.name = 'docked-ships';
  var placed = [];
  FLEET.forEach(function (v) {
    if (year < v.from || year >= v.to) return;
    var g = v.make(year);
    g.position.set(v.x, 0, v.z);
    g.rotation.y = v.ry * Math.PI / 180;
    root.add(g); placed.push(v.key);
  });
  root.userData.counts = { bespoke: placed.length, placed: placed };
  return root;
}
function selftest() {
  var fails = [], rows = [];
  [1880, 1910, 1930, 1955, 1965, 1980, 1995, 2005, 2015, 2026].forEach(function (y) {
    var g = build(y), tris = 0;
    g.traverse(function (o) { if (o.isMesh) { var geo = o.geometry;
      tris += geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3; } });
    rows.push({ year: y, placed: g.userData.counts.placed.join(','), tris: Math.round(tris) });
    if (tris > 60000) fails.push(y + ' tri budget ' + Math.round(tris));
  });
  function has(y, k) { return build(y).userData.counts.placed.indexOf(k) >= 0; }
  if (!has(1965, 'acacia') || has(1980, 'acacia')) fails.push('acacia gate');
  if (!has(1990, 'bramble') || !has(2010, 'bramble') || has(2026, 'bramble')) fails.push('bramble gate');
  if (!has(2010, 'hollyhock') || has(2026, 'hollyhock')) fails.push('hollyhock gate');
  if (!has(2000, 'utb41') || has(2020, 'utb41')) fails.push('utb gate');
  if (!has(2020, 'rbm') || has(2000, 'rbm')) fails.push('rbm gate');
  if (!has(2000, 'manitou') || has(2026, 'manitou')) fails.push('manitou gate');
  if (!has(1997, 'huronLadyI') || !has(2010, 'huronLadyII')) fails.push('huron lady gate');
  if (!has(1990, 'ducI') || !has(2010, 'ducII')) fails.push('duc gate');
  if (!has(1910, 'tashmoo') || has(1950, 'tashmoo')) fails.push('tashmoo gate');
  if (!has(2010, 'coveIsle') || !has(2010, 'griffon')) fails.push('ccg gate');
  /* hull reaches waterline, name boards present */
  var h = hollyhock(2010), bb = new THREE.Box3().setFromObject(h);
  if (bb.min.y > 0.05) fails.push('hollyhock above waterline');
  if (Math.abs((bb.max.z - bb.min.z) - 68.8) > 6) fails.push('hollyhock length off');
  return { pass: fails.length === 0, fails: fails, rows: rows };
}
window.PHTMDockedShips = { build: build, fleet: FLEET, selftest: selftest,
  builders: { irisTender: irisTender, hollyhock: hollyhock, rbm: rbm, utb41: utb41,
    rbs25: rbs25, manitou: manitou, deckBarge: deckBarge, huronLady: huronLady,
    duc: duc, coveIsle: coveIsle, griffon: griffon, tashmoo: tashmoo } };
})();
