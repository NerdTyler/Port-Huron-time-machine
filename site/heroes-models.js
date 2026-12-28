/* Port Huron Time Machine — hero landmark models, batch 1.
   Original procedural geometry from written facade notes
   (research-heroes-batch1.md). No traced/shipped imagery; plain-text
   canvas signs only, no logos. CC0/MIT asset intent (the maintainer law).
   Convention: THREE.Group at origin, ground y=0, +Z = principal front,
   real-world metres. opts: {year} era-gates documented additions/paint.
   Integrator: position at placement x/z, rotation.y = rotationYDeg*PI/180,
   suppress the generic OSM footprint under each hero. */
(function () {
'use strict';
var MAT = {};
function mat(c, rough) {
  var k = c + '|' + (rough || 0.92);
  if (!MAT[k]) MAT[k] = new THREE.MeshStandardMaterial({ color: c, roughness: rough || 0.92, metalness: 0.0 });
  return MAT[k];
}
var GLASS = null, GLASSW = null;
function glassMat(warm) {
  if (warm) { if (!GLASSW) GLASSW = new THREE.MeshStandardMaterial({ color: 0x8a6b3a, roughness: 0.35, metalness: 0.1, emissive: 0x332200 }); return GLASSW; }
  if (!GLASS) GLASS = new THREE.MeshStandardMaterial({ color: 0x2c3e46, roughness: 0.25, metalness: 0.15 });
  return GLASS;
}
function add(g, geo, material, x, y, z, ry, rx, rz) {
  var m = new THREE.Mesh(geo, material);
  m.position.set(x || 0, y || 0, z || 0);
  if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function box(g, w, h, d, x, y, z, c, ry, rx, rz) { return add(g, new THREE.BoxGeometry(w, h, d), mat(c), x, y, z, ry, rx, rz); }
function cyl(g, rt, rb, h, seg, x, y, z, c, ry, rx, rz) { return add(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat(c), x, y, z, ry, rx, rz); }
function cone(g, r, h, seg, x, y, z, c) { return add(g, new THREE.ConeGeometry(r, h, seg), mat(c), x, y, z); }
function sph(g, r, x, y, z, c, sy) { var m = add(g, new THREE.SphereGeometry(r, 10, 8), mat(c), x, y, z); if (sy) m.scale.y = sy; return m; }
/* gabled roof prism: ridge along X, width w (x), depth d (z), height h, base y */
function gable(g, w, h, d, x, y, z, c, ry) {
  var hw = w / 2, hd = d / 2;
  var v = [-hw,0,-hd, hw,0,-hd, hw,0,hd, -hw,0,hd, -hw,h,0, hw,h,0];
  var idx = [0,1,5, 0,5,4, 2,3,4, 2,4,5, 3,0,4, 1,2,5, 0,3,2, 0,2,1];
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return add(g, geo, mat(c), x, y, z, ry);
}
/* window with frame + mullions, facing +Z then rotated ry; centre x,y,z */
function win(g, w, h, x, y, z, ry, frameC, warm) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, w + 0.16, h + 0.16, 0.10, 0, 0, 0, frameC || 0xe8e2d4);
  add(s, new THREE.BoxGeometry(w, h, 0.12), glassMat(warm), 0, 0, 0.01);
  box(s, 0.05, h, 0.14, 0, 0, 0.02, frameC || 0xe8e2d4);
  box(s, w, 0.05, 0.14, 0, 0, 0.02, frameC || 0xe8e2d4);
  box(s, w + 0.28, 0.10, 0.22, 0, -h / 2 - 0.10, 0.04, frameC || 0xe8e2d4); /* sill */
  return s;
}
function archWin(g, w, h, x, y, z, ry, frameC, warm) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, w + 0.18, h, 0.10, 0, -w / 4, 0, frameC || 0xe8e2d4);
  cyl(s, w / 2 + 0.09, w / 2 + 0.09, 0.10, 12, 0, h / 2 - w / 4, 0, frameC || 0xe8e2d4, 0, Math.PI / 2);
  add(s, new THREE.BoxGeometry(w, h - 0.05, 0.12), glassMat(warm), 0, -w / 4, 0.01);
  cyl(s, w / 2, w / 2, 0.12, 12, 0, h / 2 - w / 4, 0.01, 0x2c3e46, 0, Math.PI / 2);
  box(s, 0.05, h, 0.14, 0, 0, 0.02, frameC || 0xe8e2d4);
  return s;
}
function door(g, w, h, x, y, z, ry, c) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, w + 0.2, h + 0.12, 0.12, 0, 0, 0, 0xe8e2d4);
  box(s, w, h, 0.14, 0, -0.02, 0.01, c || 0x3a2c20);
  add(s, new THREE.BoxGeometry(w * 0.62, h * 0.42, 0.16), glassMat(false), 0, h * 0.2, 0.01);
  sph(s, 0.045, w * 0.36, 0, 0.12, 0xc9a227);
  return s;
}
function sign(g, text, w, h, x, y, z, ry, fg, bg) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, w, h, 0.08, 0, 0, -0.02, bg || 0x222222);
  if (typeof document !== 'undefined' && document.createElement) {
    var cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.max(64, Math.round(1024 * h / w));
    var cx = cv.getContext('2d'); cx.fillStyle = bg || '#222'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.fillStyle = fg || '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    var fs = cv.height * 0.62; cx.font = 'bold ' + fs + 'px Georgia, serif';
    while (cx.measureText(text).width > cv.width * 0.94 && fs > 10) { fs *= 0.92; cx.font = 'bold ' + fs + 'px Georgia, serif'; }
    cx.fillText(text, cv.width / 2, cv.height / 2);
    var tex = new THREE.CanvasTexture(cv);
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, h * 0.94),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    m.position.z = 0.03; s.add(m);
  }
  return s;
}
function column(g, r, h, x, y, z, c) {
  cyl(g, r * 0.88, r, h, 10, x, y, z, c || 0xf0ead8);
  box(g, r * 2.6, r * 0.9, r * 2.6, x, y + h / 2 + r * 0.4, z, c || 0xf0ead8);
  box(g, r * 2.6, r * 0.9, r * 2.6, x, y - h / 2 - r * 0.4, z, c || 0xf0ead8);
}
function steps(g, w, n, x, y, z, ry, c) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  for (var i = 0; i < n; i++) box(s, w, 0.18, 0.42, 0, 0.09 + i * 0.18, (n - i) * 0.38, c || 0xb8b0a0);
  return s;
}
function awning(g, w, x, y, z, ry, c) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, w, 0.07, 1.25, 0, 0, 0.58, c || 0x2e5a4c, 0, 0.42);
  box(s, w, 0.34, 0.05, 0, -0.28, 1.12, c || 0x2e5a4c);
  return s;
}
function cornice(g, w, d, y, c, over) {
  box(g, w + (over || 0.5), 0.34, d + (over || 0.5), 0, y, 0, c);
  box(g, w + (over || 0.5) * 0.55, 0.26, d + (over || 0.5) * 0.55, 0, y - 0.3, 0, c);
}
function railRun(g, x0, z0, x1, z1, y, c) {
  var dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), n = Math.max(2, Math.round(len / 1.4));
  for (var i = 0; i <= n; i++) cyl(g, 0.035, 0.035, 0.95, 6, x0 + dx * i / n, y + 0.48, z0 + dz * i / n, c || 0x333333);
  var m = box(g, len, 0.06, 0.06, (x0 + x1) / 2, y + 0.98, (z0 + z1) / 2, c || 0x333333);
  m.rotation.y = -Math.atan2(dz, dx);
}
function yearOf(opts, def) { return (opts && typeof opts.year === 'number') ? opts.year : def; }
function grp(name, year) { var g = new THREE.Group(); g.name = name; g.userData = { hero: name, year: year }; return g; }

/* ================= 1. Fort Gratiot Light + station =================
   Tower 1829 (65 ft), raised 1861/62 to 82 ft focal / ~85 ft to vent ball;
   base dia 24 ft, parapet dia 14 ft [documented]. Duplex 1874, fog-signal
   brick bldg 1900/01 (22x40 ft, 25 ft chimney), single keeper + CG station
   1932, equipment bldg 1939. Layout offsets estimated from station plan
   descriptions; integrator may nudge to aerial. */
function fortGratiotLight(opts) {
  var yr = yearOf(opts, 2026), g = grp('fortGratiotLight', yr);
  if (yr < 1825) { g.userData.absent = true; return g; }
  var short = yr < 1829, mid = yr >= 1829 && yr < 1862;
  var towerH = short ? 9.8 : mid ? 19.8 : 23.6;         /* to gallery */
  var rB = short ? 2.75 : 3.66, rT = short ? 1.45 : 2.13;
  cyl(g, rB + 0.55, rB + 0.85, 0.9, 20, 0, 0.45, 0, 0x9a9284);            /* stone base */
  cyl(g, rT, rB, towerH, 24, 0, towerH / 2 + 0.6, 0, 0xf4f1e8);           /* white tower */
  cyl(g, rT + 0.16, rT + 0.30, 0.5, 24, 0, towerH + 0.75, 0, 0xe6e0d0);   /* parapet */
  var i, wy;
  for (i = 0; i < 5; i++) {                                               /* stair windows, south */
    wy = 3.2 + i * (towerH - 5) / 4;
    var rr = rB + (rT - rB) * (wy / towerH);
    win(g, 0.62, 1.05, 0, wy, rr - 0.04, 0, 0x4a4238, yr >= 1933);
  }
  /* gallery + railing + lantern (10-sided, glazed 5'9.5" documented) */
  cyl(g, rT + 0.85, rT + 0.85, 0.22, 24, 0, towerH + 1.05, 0, 0x3c3c40);
  for (i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2;
    cyl(g, 0.03, 0.03, 0.95, 5, Math.cos(a) * (rT + 0.78), towerH + 1.62, Math.sin(a) * (rT + 0.78), 0x2c2c30); }
  add(g, new THREE.TorusGeometry(rT + 0.78, 0.035, 6, 28), mat(0x2c2c30), 0, towerH + 2.1, 0, 0, Math.PI / 2);
  cyl(g, 1.52, 1.52, 0.35, 10, 0, towerH + 1.32, 0, 0x2c2c30);
  add(g, new THREE.CylinderGeometry(1.42, 1.42, 1.76, 10), glassMat(true), 0, towerH + 2.38, 0);
  for (i = 0; i < 10; i++) { var a2 = i / 10 * Math.PI * 2 + 0.31;
    box(g, 0.09, 1.8, 0.09, Math.cos(a2) * 1.44, towerH + 2.38, Math.sin(a2) * 1.44, 0x2c2c30); }
  cyl(g, 0.55, 0.85, 1.1, 10, 0, towerH + 2.3, 0, 0xd8c98a);               /* lens hint */
  cone(g, 1.85, 1.25, 10, 0, towerH + 3.88, 0, 0x8c2f26);                 /* red lantern roof */
  cyl(g, 0.05, 0.05, 0.8, 6, 0, towerH + 4.8, 0, 0x2c2c30);
  sph(g, 0.17, 0, towerH + 5.05, 0, 0x8c2f26);                            /* ventilator ball */
  /* attached workroom/storeroom at base (1862 storeroom) */
  if (!short) {
    box(g, 4.6, 3.1, 3.6, 0, 1.55, rB + 1.2, 0xf0eadc);
    gable(g, 5.0, 1.3, 4.0, 0, 3.1, rB + 1.2, 0x4c4c50);
    door(g, 1.0, 2.2, 0, 1.12, rB + 3.02, 0, 0x33413a);
    win(g, 0.8, 1.1, -1.5, 1.8, rB + 3.02, 0); win(g, 0.8, 1.1, 1.5, 1.8, rB + 3.02, 0);
  }
  /* keeper's duplex 1874 (brick, 2-storey centre) — west of tower [est. offset] */
  if (yr >= 1874) {
    var d = new THREE.Group(); d.position.set(-17, 0, 2); d.rotation.y = 0.06; g.add(d);
    box(d, 15.5, 6.4, 8.6, 0, 3.2, 0, 0x8a4636);
    box(d, 15.9, 0.5, 9.0, 0, 0.25, 0, 0x9a9284);
    gable(d, 16.3, 2.7, 9.4, 0, 6.4, 0, 0x3f3a38);
    box(d, 0.8, 2.0, 0.8, -4.5, 8.6, 0, 0x7c3e30); box(d, 0.8, 2.0, 0.8, 4.5, 8.6, 0, 0x7c3e30);
    for (i = 0; i < 6; i++) { var wx = -6.25 + i * 2.5;
      win(d, 0.95, 1.6, wx, 4.9, 4.32, 0); if (i !== 1 && i !== 4) win(d, 0.95, 1.6, wx, 1.95, 4.32, 0);
      win(d, 0.95, 1.6, wx, 4.9, -4.32, Math.PI); win(d, 0.95, 1.6, wx, 1.95, -4.32, Math.PI); }
    door(d, 1.05, 2.25, -3.75, 1.15, 4.34, 0); door(d, 1.05, 2.25, 3.75, 1.15, 4.34, 0);
    box(d, 13.5, 0.18, 1.9, 0, 2.95, 5.25, 0x5a4a3c);                     /* porch roof */
    for (i = 0; i < 6; i++) cyl(d, 0.07, 0.07, 2.85, 7, -6.2 + i * 2.48, 1.45, 6.05, 0xf0ead8);
    box(d, 13.5, 0.22, 2.0, 0, 0.11, 5.25, 0xb8b0a0);
  }
  /* fog-signal building 1900/01: 40x22 ft documented, chimney 25 ft */
  if (yr >= 1900) {
    var f = new THREE.Group(); f.position.set(-7, 0, 17); f.rotation.y = -0.05; g.add(f);
    box(f, 12.2, 4.3, 6.7, 0, 2.15, 0, 0x8a4636);
    gable(f, 12.8, 1.9, 7.3, 0, 4.3, 0, 0x6a6e72);                        /* tin roof */
    box(f, 0.95, 7.6, 0.95, 4.2, 3.8, 0, 0x7c3e30);
    box(f, 1.25, 0.4, 1.25, 4.2, 7.75, 0, 0x9a9284);
    for (i = 0; i < 4; i++) archWin(f, 1.05, 2.3, -4.6 + i * 2.6, 2.2, 3.37, 0);
    door(f, 1.5, 2.7, 4.9, 1.37, 3.37, 0, 0x33413a);
    archWin(f, 1.05, 2.3, -6.12, 2.2, 0, -Math.PI / 2); archWin(f, 1.05, 2.3, 6.12, 2.2, 0, Math.PI / 2);
    if (yr >= 2012) sign(f, 'FORT GRATIOT LIGHT STATION', 6.4, 0.62, -1.2, 3.85, 3.42, 0, '#f4ecd8', '#33413a');
  }
  /* single keeper dwelling 1932/33 + equipment bldg 1939 [est. offsets] */
  if (yr >= 1932) {
    var s2 = new THREE.Group(); s2.position.set(14.5, 0, 9); s2.rotation.y = -0.1; g.add(s2);
    box(s2, 8.6, 3.4, 7.2, 0, 1.7, 0, 0xf0eadc);
    gable(s2, 9.2, 2.2, 7.8, 0, 3.4, 0, 0x4c4238);
    for (i = 0; i < 3; i++) { win(s2, 0.9, 1.4, -2.7 + i * 2.7, 1.9, 3.62, 0); win(s2, 0.9, 1.4, -2.7 + i * 2.7, 1.9, -3.62, Math.PI); }
    door(s2, 1.0, 2.2, 0, 1.12, 3.64, 0);
  }
  if (yr >= 1939) {
    box(g, 9.5, 3.6, 6.0, 13, 1.8, 20, 0xe4ddcc);
    gable(g, 10.1, 1.6, 6.6, 13, 3.6, 20, 0x55504a);
    door(g, 2.4, 2.7, 11, 1.37, 23.02, 0, 0x5a5e62); win(g, 1.1, 1.2, 15.5, 2.0, 23.02, 0);
  }
  /* oil house (1890, circular iron, 7 ft dia documented) + flagpole + paths */
  if (yr >= 1890) { cyl(g, 1.07, 1.07, 2.3, 14, -9.5, 1.15, -6.5, 0xd8d2c2); cone(g, 1.3, 0.8, 14, -9.5, 2.7, -6.5, 0x8c2f26); }
  cyl(g, 0.05, 0.07, 11, 7, 7.5, 5.5, 6, 0xd8d8d8);
  box(g, 1.9, 1.0, 0.04, 8.48, 10.35, 6, 0x33415e);
  box(g, 2.0, 0.08, 15, 0, 0.04, 11, 0xcac2b0);
  box(g, 16, 0.08, 2.0, -8, 0.04, 8.5, 0xcac2b0);
  railRun(g, -24, 13, -24, -9, 0, 0x4a4a4a); railRun(g, -24, -9, 20, -9, 0, 0x4a4a4a);
  return g;
}

/* ================= 2. McMorran Place (1960, Alden B. Dow) =================
   Red/orangish brick + limestone [documented]; east (Huron Ave) limestone
   memorial wall, 22 ft gold sunburst clock + Night/Day fountain (Fredericks)
   — abstract original figures, not a copy of the sculpture. Octagonal
   tower 150 ft, 188 steps (1965 per SAH; junior arena/pavilion 1964).
   Footprint ~70x66 m from corridor OSM. Local +Z = east front. */
function mcMorran(opts) {
  var yr = yearOf(opts, 2026), g = grp('mcMorran', yr);
  if (yr < 1960) { g.userData.absent = true; return g; }
  var BR = 0x9a5a42, LS = 0xd9cfb8, DK = 0x4a4038;
  box(g, 64, 13.5, 46, 0, 6.75, -8, BR);                                  /* arena block */
  box(g, 64.6, 0.7, 46.6, 0, 13.7, -8, LS);                               /* parapet cap */
  box(g, 58, 1.6, 40, 0, 14.6, -8, 0x6a625a);                             /* roof field */
  box(g, 8, 2.2, 10, -14, 15.6, -14, 0x8a8e92); box(g, 6, 1.8, 8, 12, 15.4, -4, 0x8a8e92);
  var i;
  for (i = 0; i < 13; i++) {                                              /* brick pilasters, sides */
    box(g, 0.9, 13.5, 0.5, -30 + i * 5, 6.75, 15.1, 0x8a4e38);
    box(g, 0.5, 13.5, 0.9, -32.1, 6.75, -28 + i * 3.6, 0x8a4e38);
    box(g, 0.5, 13.5, 0.9, 32.1, 6.75, -28 + i * 3.6, 0x8a4e38);
  }
  for (i = 0; i < 11; i++) {                                              /* slit windows high */
    win(g, 1.1, 3.4, -27.5 + i * 5.5, 10.6, 15.05, 0, LS);
    win(g, 1.1, 3.4, -32.05, 10.6, -24 + i * 4.2, -Math.PI / 2, LS);
    win(g, 1.1, 3.4, 32.05, 10.6, -24 + i * 4.2, Math.PI / 2, LS);
  }
  /* theatre block (south end, local -X) with fly tower */
  box(g, 22, 15.5, 30, -21, 7.75, 8, BR);
  box(g, 14, 19, 16, -23, 9.5, -2, 0x8a4e38);
  box(g, 22.6, 0.6, 30.6, -21, 15.75, 8, LS);
  for (i = 0; i < 4; i++) win(g, 1.4, 5.5, -28.5 + i * 5, 8.5, 23.05, 0, LS);
  /* Street View 2026-12-25: auditorium blank red-brown brick, white
     band green serif AUDITORIUM, glass ground floor */
  box(g, 22, 15.5, 0.35, -21, 7.75, 23.1, 0x8a4e38);
  box(g, 20, 1.7, 0.3, -21, 12.6, 23.32, 0xf2efe6);
  sign(g, 'AUDITORIUM', 15, 1.35, -21, 12.6, 23.5, 0, '#2e5a3c', '#f2efe6');
  add(g, new THREE.BoxGeometry(19, 3.6, 0.3), glassMat(true), -21, 1.9, 23.32);
  for (i = 0; i < 8; i++) box(g, 0.16, 3.6, 0.36, -29.5 + i * 2.45, 1.9, 23.34, DK);
  /* pavilion / junior arena 1964 (north end) */
  if (yr >= 1964) {
    box(g, 24, 9, 34, 20, 4.5, 6, BR);
    box(g, 24.6, 0.6, 34.6, 20, 9.25, 6, LS);
    for (i = 0; i < 5; i++) win(g, 2.6, 4.6, 11 + i * 4.6, 4.4, 23.05, 0, LS);
  }
  /* limestone memorial wall + sunburst clock (22 ft dia documented) */
  box(g, 26, 12.5, 1.2, 0, 6.25, 15.6, LS);
  for (i = 0; i < 6; i++) box(g, 0.18, 12.5, 0.15, -10.8 + i * 4.32, 6.25, 16.25, 0xbcae94);
  var clock = new THREE.Group(); clock.position.set(0, 8.6, 16.35); g.add(clock);
  cyl(clock, 3.35, 3.35, 0.28, 28, 0, 0, 0, 0xc9a227, 0, Math.PI / 2);
  cyl(clock, 2.9, 2.9, 0.34, 28, 0, 0, 0, 0xe8dcc0, 0, Math.PI / 2);
  for (i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2, long = i % 2 === 0;
    var ray = box(clock, 0.16, long ? 1.5 : 0.85, 0.14, Math.cos(a) * 3.85, Math.sin(a) * 3.85, -0.05, 0xc9a227);
    ray.rotation.z = a - Math.PI / 2; }
  var hh = box(clock, 0.22, 1.7, 0.12, 0.35, 0.55, 0.22, DK); hh.rotation.z = -0.6;
  var mh = box(clock, 0.16, 2.5, 0.12, -0.55, 0.8, 0.22, DK); mh.rotation.z = 0.75;
  sph(clock, 0.3, 0, 0, 0.24, 0xc9a227);
  /* entrance glass + canopy + sign under clock wall */
  add(g, new THREE.BoxGeometry(20, 4.6, 0.3), glassMat(true), 0, 2.3, 16.3);
  for (i = 0; i < 9; i++) box(g, 0.14, 4.6, 0.36, -9 + i * 2.25, 2.3, 16.32, DK);
  box(g, 23, 0.35, 3.4, 0, 5.0, 17.6, LS);
  sign(g, 'McMORRAN PLACE', 13, 1.05, 0, 5.85, 16.35, 0, '#f4ecd8', '#5a3a2c');
  /* fountain pool + two abstract figures (original, evoking Night/Day) */
  cyl(g, 6.2, 6.6, 0.75, 24, 0, 0.38, 24.5, LS);
  cyl(g, 5.7, 5.7, 0.2, 24, 0, 0.72, 24.5, 0x3a6a7a);
  cyl(g, 0.55, 0.8, 2.6, 10, -1.7, 1.9, 24.5, 0x7a6a52); sph(g, 0.42, -1.7, 3.55, 24.5, 0x7a6a52);
  cyl(g, 0.5, 0.75, 2.3, 10, 1.7, 1.75, 24.5, 0x5e6a72); sph(g, 0.4, 1.7, 3.25, 24.5, 0x5e6a72);
  cyl(g, 0.09, 0.16, 1.5, 8, 0, 1.4, 24.5, 0x9ac4d4);
  /* octagonal observation tower 150 ft (1965) at front-north corner */
  if (yr >= 1965) {
    var t = new THREE.Group(); t.position.set(26, 0, 19); g.add(t);
    cyl(t, 3.0, 3.6, 42, 8, 0, 21, 0, BR);
    cyl(t, 3.25, 3.25, 1.0, 8, 0, 42.4, 0, LS);
    for (i = 0; i < 8; i++) { var a2 = i / 8 * Math.PI * 2 + 0.39;
      add(t, new THREE.BoxGeometry(1.5, 2.6, 0.16), glassMat(true),
        Math.cos(a2) * 3.05, 40.6, Math.sin(a2) * 3.05, -a2 + Math.PI / 2); }
    cyl(t, 2.4, 3.1, 2.6, 8, 0, 44.2, 0, LS);
    cone(t, 2.7, 1.8, 8, 0, 46.4, 0, 0x5a4a3c);
    for (i = 0; i < 7; i++) win(t, 0.55, 1.5, 0, 5 + i * 5.4, 3.28 - i * 0.07, 0, LS);
    box(t, 5.5, 4.2, 5.5, 0, 2.1, 1.2, BR);
    door(t, 1.6, 2.6, 0, 1.32, 3.98, 0, DK);
  }
  box(g, 70, 0.1, 16, 0, 0.05, 24, 0xcac2b0);                             /* plaza slab */
  return g;
}

/* ================= 3. St. Clair County Courthouse (1953-54) =================
   Moderne; 3 storeys today, faces south [documented]; buff brick +
   limestone front, projecting entrance bay with long vertical windows,
   flat roof. Third storey + E/W wings added 1980-82; renovated 2002.
   1872 courthouse bell on front lawn. Footprint 77x47 m OSM. */
function courthouse(opts) {
  var yr = yearOf(opts, 2026), g = grp('courthouse', yr);
  if (yr < 1954) { g.userData.absent = true; return g; }
  var modern = yr >= 1982, floors = modern ? 3 : 2, H = modern ? 13.2 : 9.4;
  var BUFF = 0xc4a87e, LS = 0xdcd2bc;
  box(g, 44, H, 30, 0, H / 2, 0, BUFF);
  if (modern) { box(g, 15, H, 26, -29, H / 2, -1, BUFF); box(g, 15, H, 26, 29, H / 2, -1, BUFF); }
  box(g, modern ? 74.6 : 44.6, 0.55, 30.6, 0, H + 0.25, 0, LS);
  box(g, modern ? 70 : 40, 1.3, 26, 0, H + 1.1, -1, 0x7a7264);
  box(g, 46, H - 0.6, 0.7, 0, H / 2, 15.15, LS);                          /* limestone front */
  if (modern) { box(g, 15.4, H - 0.6, 0.7, -29, H / 2, 12.15, LS); box(g, 15.4, H - 0.6, 0.7, 29, H / 2, 12.15, LS); }
  var i, fl, wx;
  for (fl = 0; fl < floors; fl++) for (i = 0; i < 11; i++) {
    wx = -20 + i * 4;
    if (Math.abs(wx) > 4.5) win(g, 1.7, 2.5, wx, 2.4 + fl * 4.1, 15.55, 0, LS);
    win(g, 1.7, 2.5, wx, 2.4 + fl * 4.1, -15.05, Math.PI, LS);
  }
  if (modern) for (fl = 0; fl < 3; fl++) for (i = 0; i < 3; i++) {
    win(g, 1.7, 2.5, -33.5 + i * 4.5, 2.4 + fl * 4.1, 12.55, 0, LS);
    win(g, 1.7, 2.5, 24.5 + i * 4.5, 2.4 + fl * 4.1, 12.55, 0, LS);
    win(g, 1.7, 2.5, -36.55, 2.4 + fl * 4.1, -8 + i * 7, -Math.PI / 2, LS);
    win(g, 1.7, 2.5, 36.55, 2.4 + fl * 4.1, -8 + i * 7, Math.PI / 2, LS);
  }
  /* projecting entrance bay, long vertical windows [documented] */
  box(g, 9.5, H + 0.8, 2.6, 0, (H + 0.8) / 2, 16.2, LS);
  add(g, new THREE.BoxGeometry(2.2, H - 2.2, 0.24), glassMat(false), -2.9, H / 2 + 0.6, 17.55);
  add(g, new THREE.BoxGeometry(2.2, H - 2.2, 0.24), glassMat(false), 2.9, H / 2 + 0.6, 17.55);
  add(g, new THREE.BoxGeometry(2.6, 3.4, 0.24), glassMat(true), 0, H - 1.9, 17.55);
  for (i = 0; i < 5; i++) box(g, 9.5, 0.16, 0.2, 0, 2.6 + i * 2.5, 17.58, 0xa89a80);
  door(g, 1.15, 2.7, -0.75, 1.37, 17.56, 0, 0x2c3438); door(g, 1.15, 2.7, 0.75, 1.37, 17.56, 0, 0x2c3438);
  box(g, 11, 0.32, 3.6, 0, 3.35, 17.8, LS);
  sign(g, 'COUNTY BUILDING', 8.6, 0.72, 0, H - 0.35, 17.58, 0, '#4a4234', '#dcd2bc');
  sign(g, '201', 1.5, 0.72, -6.4, 3.4, 15.58, 0, '#4a4234', '#dcd2bc');
  steps(g, 10, 4, 0, 0, 18.2, 0, LS);
  box(g, 4.4, 0.12, 13, 0, 0.06, 25, 0xcac2b0);
  /* 1872 bell monument, front lawn [documented presence; form estimated] */
  var b = new THREE.Group(); b.position.set(-13, 0, 23); g.add(b);
  box(b, 2.6, 0.5, 2.6, 0, 0.25, 0, 0x9a9284);
  box(b, 0.55, 2.5, 0.55, -0.85, 1.7, 0, 0x8a4636); box(b, 0.55, 2.5, 0.55, 0.85, 1.7, 0, 0x8a4636);
  gable(b, 2.9, 0.85, 2.2, 0, 2.95, 0, 0x3c3c40);
  cyl(b, 0.28, 0.62, 0.95, 12, 0, 2.25, 0, 0x6a5a34); sph(b, 0.3, 0, 2.78, 0, 0x6a5a34, 0.8);
  cyl(g, 0.05, 0.07, 12, 7, 12, 6, 23, 0xd8d8d8);
  box(g, 2.2, 1.15, 0.04, 13.12, 11.3, 23, 0x33415e);
  return g;
}

/* ================= 4. Sperry's building (1922-23) =================
   Block-long 3-storey department store, 301 Huron Ave [documented];
   opened 1923, closed 2000, Moviehouse 2016. Exterior from Huron matches
   1955 remodel incl. neon marquee + Art Deco soffit [documented].
   Footprint 67x30 m OSM: local +Z = Huron (east) front, depth west. */
function sperrys(opts) {
  var yr = yearOf(opts, 2026), g = grp('sperrys', yr);
  if (yr < 1923) { g.userData.absent = true; return g; }
  var BR = 0x7e4634, ST = 0xd8cbb2, W = 30, D = 60, H = 13.6;
  box(g, W, H, D, 0, H / 2, -D / 2 + 2, BR);
  box(g, W + 0.4, 1.1, D + 0.4, 0, 0.55, -D / 2 + 2, 0x5e4a3e);           /* base */
  corniceAt(g, W, D, H - 0.2, -D / 2 + 2, ST);
  box(g, W - 3, 1.0, D - 6, 0, H + 0.7, -D / 2 + 2, 0x6a625a);            /* roof plant */
  box(g, 5, 2.0, 7, -6, H + 1.6, -30, 0x8a8e92);
  function corniceAt(gg, w, d, y, zc, c) {
    box(gg, w + 0.7, 0.42, d + 0.7, 0, y, zc, c);
    box(gg, w + 0.45, 0.34, d + 0.45, 0, y - 0.42, zc, c);
  }
  var i, fl;
  /* Huron front: storefront glass + doors + awning/marquee */
  for (i = 0; i < 5; i++) {
    add(g, new THREE.BoxGeometry(4.4, 3.6, 0.24), glassMat(true), -11.2 + i * 5.6, 2.15, 2.06);
    box(g, 0.5, 4.4, 0.4, -13.9 + i * 5.6, 2.2, 2.05, ST);
  }
  box(g, 0.5, 4.4, 0.4, 14.1, 2.2, 2.05, ST);
  door(g, 1.3, 2.8, -1.5, 1.42, 2.1, 0, 0x2c3438); door(g, 1.3, 2.8, 1.5, 1.42, 2.1, 0, 0x2c3438);
  for (fl = 0; fl < 2; fl++) for (i = 0; i < 6; i++)
    win(g, 2.5, 2.9, -12.5 + i * 5, 6.9 + fl * 4.1, 2.05, 0, ST);
  box(g, W, 0.5, 0.3, 0, 4.65, 2.06, ST);                                 /* sign band */
  if (yr >= 2016) {
    /* Street View 2026-12-25: massive brown vertically-ribbed upper
       block, sloped parapet, cream stone base, white dimensional
       lettering, poster cases, mint canopy; NOT marquee-bulb */
    box(g, W + 0.3, 8.6, 0.5, 0, 9.3, 2.1, 0x6e4a38);
    for (i = 0; i < 26; i++) box(g, 0.34, 8.6, 0.34, -14.4 + i * 1.15, 9.3, 2.42, 0x5e3d2e);
    var parapet = box(g, W + 0.6, 0.5, 3.2, 0, H + 0.55, 1.2, 0x6e4a38);
    parapet.rotation.x = -0.42;
    box(g, W + 0.35, 4.9, 0.45, 0, 2.45, 2.12, 0xece2cc);          /* cream stone base */
    for (i = 0; i < 5; i++)
      add(g, new THREE.BoxGeometry(4.4, 3.6, 0.24), glassMat(true), -11.2 + i * 5.6, 2.15, 2.4);
    door(g, 1.3, 2.8, -1.5, 1.42, 2.45, 0, 0x2c3438); door(g, 1.3, 2.8, 1.5, 1.42, 2.45, 0, 0x2c3438);
    sign(g, "SPERRY'S", 17, 2.0, 0, 11.6, 2.68, 0, '#ffffff', '#6e4a38');
    box(g, 16, 0.3, 3.0, 0, 4.75, 3.6, 0x9fd4c0);                  /* mint canopy */
    box(g, 16, 0.55, 0.2, 0, 4.45, 5.05, 0x7fb8a4);
    for (i = 0; i < 4; i++) {                                      /* poster cases */
      box(g, 1.5, 2.3, 0.18, -13.2 + (i % 2) * 26.4, 2.1, 2.45, 0x333333);
      box(g, 1.25, 2.05, 0.2, -13.2 + (i % 2) * 26.4, 2.1, 2.47, i < 2 ? 0xa84a3a : 0x3a5a7a);
    }
    /* side limestone, SPERRY engraved (plain text) */
    box(g, 0.45, 8.6, D, -W / 2 - 0.1, 9.3, -D / 2 + 2, 0xd8cbb2);
    sign(g, 'SPERRY', 20, 1.9, -W / 2 - 0.42, 11.8, -28, -Math.PI / 2, '#8a7a5e', '#d8cbb2');
  } else if (yr >= 1955) {
    var mq = new THREE.Group(); mq.position.set(0, 4.9, 2.1); g.add(mq);  /* marquee */
    box(mq, 15, 0.28, 3.4, 0, 1.15, 1.7, 0x2e5a4c);
    box(mq, 15, 1.5, 0.24, 0, 0.35, 3.35, 0x24443a);
    box(mq, 0.24, 1.5, 3.4, -7.5, 0.35, 1.7, 0x24443a); box(mq, 0.24, 1.5, 3.4, 7.5, 0.35, 1.7, 0x24443a);
    sign(mq, "SPERRY'S", 13.5, 1.25, 0, 0.35, 3.52, 0, '#ffd98a', '#24443a');
    for (i = 0; i < 16; i++) sph(mq, 0.09, -7.1 + i * 0.95, -0.48, 3.42, 0xffd98a);
    cyl(mq, 0.04, 0.04, 3.6, 6, -6.8, 2.6, 3.1, 0x333333, 0, 0.7);
    cyl(mq, 0.04, 0.04, 3.6, 6, 6.8, 2.6, 3.1, 0x333333, 0, 0.7);
  } else {
    awning(g, 27, 0, 4.35, 2.1, 0, 0x2e5a4c);
    sign(g, "SPERRY'S DEPARTMENT STORE", 20, 1.15, 0, 5.6, 2.12, 0, '#f4ecd8', '#4a2e22');
  }
  /* long Grand River (south, local -X) + north facades */
  var side;
  for (side = -1; side <= 1; side += 2) {
    for (i = 0; i < 10; i++) {
      var zz = -3 - i * 5.9;
      add(g, new THREE.BoxGeometry(0.24, 3.4, 4.2), glassMat(true), side * (W / 2 + 0.06), 2.05, zz);
      for (fl = 0; fl < 2; fl++) win(g, 2.3, 2.9, side * (W / 2 + 0.05), 6.9 + fl * 4.1, zz, side * Math.PI / 2, ST);
    }
    if (side < 0) { awning(g, 52, -W / 2 - 0.1, 4.3, -29.5, -Math.PI / 2, 0x2e5a4c);
      sign(g, "SPERRY'S", 16, 1.3, -W / 2 - 0.12, 12.2, -28, -Math.PI / 2, '#f4ecd8', '#4a2e22'); }
  }
  door(g, 1.3, 2.8, -W / 2 - 0.08, 1.42, -8, -Math.PI / 2, 0x2c3438);
  return g;
}


/* simple era figure for hotel activity (original, stylised) */
function figure(g,x,z,coat,hat,ry){
  var f=new THREE.Group(); f.position.set(x,0,z); f.rotation.y=ry||0; g.add(f);
  cyl(f,0.16,0.22,0.85,8,0,0.75,0,coat); cyl(f,0.13,0.16,0.45,8,0,1.35,0,coat);
  sph(f,0.14,0,1.72,0,0xc9a186);
  if(hat){cyl(f,0.23,0.23,0.04,10,0,1.84,0,hat);cyl(f,0.14,0.15,0.18,10,0,1.94,0,hat);}
  box(f,0.11,0.5,0.11,-0.1,0.25,0,0x2c2c30);box(f,0.11,0.5,0.11,0.1,0.25,0,0x2c2c30);
  return f;
}
function carriage(g,x,z,ry){
  var c=new THREE.Group();c.position.set(x,0,z);c.rotation.y=ry||0;g.add(c);
  box(c,2.6,0.9,1.35,0,1.05,0,0x1e2a24);box(c,2.2,0.7,1.25,-0.1,1.75,0,0x24352c);
  [[-0.95,0.72],[0.95,0.72],[-0.95,-0.72],[0.95,-0.72]].forEach(function(w){var t=add(c,new THREE.TorusGeometry(w[0]<0?0.42:0.55,0.05,6,14),mat(0x3a2c1c),w[0],w[0]<0?0.42:0.55,w[1]);});
  box(c,1.4,0.08,0.08,1.9,0.75,0.35,0x3a2c1c);box(c,1.4,0.08,0.08,1.9,0.75,-0.35,0x3a2c1c);
  /* horse */
  var h=new THREE.Group();h.position.set(3.1,0,0);c.add(h);
  box(h,1.7,0.62,0.5,0,1.25,0,0x4a3423);box(h,0.65,0.35,0.3,1.05,1.62,0,0x4a3423,0,0,-0.5);
  [[-0.65,0.18],[0.65,0.18],[-0.65,-0.18],[0.65,-0.18]].forEach(function(l){box(h,0.11,1.0,0.11,l[0],0.5,l[1],0x3d2b1d);});
  return c;
}
function earlyCar(g,x,z,ry,yr){
  var c=new THREE.Group();c.position.set(x,0,z);c.rotation.y=ry||0;g.add(c);
  var body=yr<1930?0x1c1c20:(yr<1946?0x2e3a44:0x5a2e2e);
  box(c,4.2,0.75,1.7,0,0.72,0,body);box(c,2.2,0.85,1.55,-0.2,1.45,0,body);
  box(c,2.0,0.55,1.58,-0.2,1.5,0,0x9db4bc);
  [[-1.45,0.85],[1.45,0.85],[-1.45,-0.85],[1.45,-0.85]].forEach(function(w){cyl(c,0.38,0.38,0.22,12,w[0],0.38,w[1],0x181818,0,Math.PI/2);cyl(c,0.18,0.18,0.24,10,w[0],0.38,w[1],0xd8d2c2,0,Math.PI/2);});
  sph(c,0.14,2.15,0.95,0.6,0xf2e2a0);sph(c,0.14,2.15,0.95,-0.6,0xf2e2a0);
  return c;
}

/* ================= 5. Harrington Inn / Hotel (1896) =================
   Five-storey red brick, Richardsonian Romanesque + Classical Revival
   [documented, NRHP]: tri-part facade, round-arched base windows (Military),
   grouped triples (Wall St/south), double-hung 2nd-3rd, 4th arched
   door+window balcony openings, 5th paired small arches, panel frieze +
   metal cornice, rounded SW corner, 3-storey bays on south, two-tier
   Ionic porch west (Military), 1930 coffee-shop addition, rear 2.5-storey
   kitchen wing, U-plan light well. Local +Z = Military (west) front. */
function harrington(opts) {
  var yr = yearOf(opts, 2026), g = grp('harrington', yr);
  if (yr < 1896) { g.userData.absent = true; return g; }
  var BR = 0x84402e, ST = 0xd8cbb2, W = 33, H = 20.5;
  var heyday = yr >= 1896 && yr < 1950, decline = yr >= 1950 && yr < 1986,
      assist = yr >= 1986 && yr < 2017, shuttered = yr >= 2017;
  g.userData.harringtonEra = heyday ? 'heyday' : decline ? 'decline' : assist ? 'assisted-living' : 'shuttered';
  if (shuttered) BR = 0x74402f;
  box(g, W, H, 24, 0, H / 2, -12, BR);                                    /* main block */
  box(g, 11, H, 15, -11, H / 2, -31, BR); box(g, 11, H, 15, 11, H / 2, -31, BR); /* U wings */
  box(g, W + 0.5, 1.2, 24.5, 0, 0.6, -12, 0x6a5548);
  cyl(g, 4.1, 4.3, H, 16, -W / 2 + 0.6, H / 2, -0.4, BR);                 /* rounded corner tower */
  cone(g, 4.7, 2.6, 16, -W / 2 + 0.6, H + 1.5, -0.4, 0x3f4a44);
  cornice(g, W, 24, H - 0.1, ST, 0.8);
  g.children[g.children.length - 1].position.z = -12;
  g.children[g.children.length - 2].position.z = -12;
  box(g, W - 4, 0.9, 20, 0, H + 0.65, -12, 0x554e46);
  box(g, W, 0.55, 0.35, 0, 16.9, 0.1, ST);                                /* frieze bands */
  box(g, W, 0.4, 0.3, 0, 12.6, 0.08, 0x9a5a42);
  var i, fl, bx;
  var bays = [-13.2, -8.8, -4.4, 4.4, 8.8, 13.2];
  for (i = 0; i < bays.length; i++) { bx = bays[i];
    archWin(g, 2.0, 3.4, bx, 2.3, 0.06, 0, ST, true);                     /* base arches */
    for (fl = 0; fl < 2; fl++) win(g, 1.35, 2.5, bx, 6.6 + fl * 4.0, 0.06, 0, ST, heyday ? ((i+fl)%3!==0) : (decline && (i+fl)%4===0));
    archWin(g, 2.1, 3.3, bx, 14.6, 0.06, 0, ST);                          /* 4th balcony arches */
    box(g, 2.7, 0.18, 0.95, bx, 12.95, 0.5, ST);
    railRun(g, bx - 1.3, 0.92, bx + 1.3, 0.92, 13.05, 0x2c2c30);
    archWin(g, 0.72, 1.5, bx - 0.55, 18.6, 0.06, 0, ST);                  /* 5th paired arches */
    archWin(g, 0.72, 1.5, bx + 0.55, 18.6, 0.06, 0, ST);
  }
  /* south (Wall St, local -X) facade: grouped triples + 3-storey bays */
  for (i = 0; i < 4; i++) { var zz = -4 - i * 5.4;
    for (var t = -1; t <= 1; t++) archWin(g, 0.85, 2.6, -W / 2 - 0.06, 2.2, zz + t * 1.15, -Math.PI / 2, ST, true);
    for (fl = 0; fl < 3; fl++) win(g, 1.3, 2.4, -W / 2 - 0.06, 6.6 + fl * 4.0, zz, -Math.PI / 2, ST);
    archWin(g, 0.72, 1.5, -W / 2 - 0.06, 18.6, zz, -Math.PI / 2, ST);
  }
  for (i = 0; i < 3; i++) { var bz = -6.5 - i * 7;                        /* bay windows 2nd-4th */
    box(g, 1.1, 11.5, 3.4, -W / 2 - 0.55, 10.4, bz, BR);
    for (fl = 0; fl < 3; fl++) win(g, 2.2, 2.4, -W / 2 - 1.12, 6.6 + fl * 4.0, bz, -Math.PI / 2, ST);
    box(g, 1.5, 0.3, 3.9, -W / 2 - 0.55, 16.35, bz, ST);
  }
  for (i = 0; i < 5; i++) for (fl = 0; fl < 4; fl++)                      /* north side */
    win(g, 1.3, 2.4, W / 2 + 0.06, 2.6 + fl * 4.0, -4 - i * 5, Math.PI / 2, ST);
  /* two-tier Ionic porch, Military front [documented] */
  var p = new THREE.Group(); p.position.set(0, 0, 0.2); g.add(p);
  box(p, 13, 0.35, 4.6, 0, 0.18, 2.2, ST);
  for (i = 0; i < 6; i++) column(p, 0.26, 4.3, -5.6 + i * 2.24, 2.65, 4.1, 0xf2ecdc);
  box(p, 13.4, 0.65, 5.0, 0, 5.15, 2.2, 0xf2ecdc);
  for (i = 0; i < 6; i++) column(p, 0.22, 3.5, -5.6 + i * 2.24, 7.25, 4.1, 0xf2ecdc);
  box(p, 13.4, 0.6, 5.0, 0, 9.3, 2.2, 0xf2ecdc);
  railRun(p, -6.2, 4.35, 6.2, 4.35, 5.5, 0xf2ecdc);
  door(g, 1.7, 3.1, 0, 1.85, 0.1, 0, 0x2e2018);
  archWin(g, 1.6, 2.8, 0, 7.0, 0.06, 0, ST, true);
  sign(g, heyday||decline ? 'HARRINGTON HOTEL' : 'HARRINGTON INN', 11, 0.95, 0, 10.35, 0.35, 0, shuttered?'#b8ab90':'#f4ecd8', '#3a2418');

  /* ---- heyday activity: popping hotel [the maintainer 2026-12-25] ----
     Documented: opened amid fanfare 1896, hub of social/political life,
     Edison/Ford reception 1914, Truman honeymoon 1919, Young Tom Edison
     premiere guests 1940; decline 1950s-60s, weekly/monthly by early
     1980s, assisted living 1986, closed 2017 (NRHP/Wikipedia/marker).
     Guests/doorman/vehicles are era dressing, estimated placement. */
  if (heyday) {
    /* roof balustrade originally capped cornice [documented NRHP] */
    railRun(g,-W/2+0.4,-23.4,W/2-0.4,-23.4,H+0.35,ST);
    railRun(g,-W/2+0.4,-0.6,W/2-0.4,-0.6,H+0.35,ST);
    /* striped awnings over base arches + porch */
    for (i=0;i<bays.length;i++) awning(g,2.5,bays[i],4.35,0.15,0,i%2?0x7a2e2e:0x2e5a4c);
    awning(g,12.6,0,5.75,4.35,0,0x7a2e2e);
    /* flags on porch + roof */
    [[-6.4,9.6,4.3],[6.4,9.6,4.3],[0,H+0.4,-1]].forEach(function(fp){
      cyl(g,0.035,0.045,3.4,6,fp[0],fp[1]+1.7,fp[2],0xe8e2d4);
      box(g,1.7,0.95,0.04,fp[0]+0.88,fp[1]+2.85,fp[2],0x8a2f35);
      box(g,0.7,0.5,0.05,fp[0]+0.38,fp[1]+3.08,fp[2],0x2e3a5c);
    });
    /* porch lamps + planters */
    [-6,-3,0,3,6].forEach(function(lx){sph(g,0.17,lx,4.55,4.25,0xffe6a8);});
    [-7.5,7.5].forEach(function(px){cyl(g,0.45,0.35,0.7,10,px,0.35,4.8,0x6a4a34);sph(g,0.55,px,1.05,4.8,0x3d6038,0.8);});
    /* doorman, bellhop with luggage cart, arriving guests */
    figure(g,1.6,5.1,0x6e2430,0x6e2430,0.4);
    figure(g,-2.4,5.4,0x6e2430,0x6e2430,-0.5);
    box(g,0.9,0.12,0.6,-3.3,0.35,5.6,0xc9a227);box(g,0.75,0.55,0.45,-3.3,0.7,5.6,0x6a4a2e);box(g,0.6,0.4,0.4,-3.3,1.15,5.6,0x4a3a5c);
    cyl(g,0.03,0.03,1.5,6,-3.75,1.0,5.35,0xc9a227);cyl(g,0.03,0.03,1.5,6,-2.85,1.0,5.35,0xc9a227);
    var coats=[0x2c3444,0x4a2e3a,0x24352c,0x5c4632,0x333333,0x6e2430,0x2e4a5c,0x7a6248];
    for(i=0;i<8;i++) figure(g,-5.5+i*1.55+(i%2)*0.4,6.3+(i%3)*0.9,coats[i],yr<1940?0x222222:null,(i%2? -0.6:0.7));
    figure(g,-4,3.2,0x4a2e3a,0x8a6a4a,0.2);figure(g,4.2,3.4,0x2c3444,0x222222,-0.3);
    /* transport at curb: carriage -> early motor car */
    if (yr<1915) carriage(g,-9,9.5,0); else earlyCar(g,-9,9.2,0,yr);
    if (yr>=1925) earlyCar(g,8.5,9.2,0,yr);
    if (yr<1915) carriage(g,9,10.5,0.15);
  }
  if (decline) {
    figure(g,1.6,5.1,0x444444,null,0.4);figure(g,-3,6.2,0x5c5248,null,-0.5);
    earlyCar(g,-9,9.2,0,yr);
    sign(g,'ROOMS BY WEEK',5.5,0.65,-10.5,3.4,0.3,0,'#e8dcc0','#4a3a2c');
  }
  if (assist) {
    sign(g,'ASSISTED LIVING',7,0.7,0,3.6,4.65,0,'#f4ecd8','#3a4a44');
    figure(g,-2,5.6,0x6a7a8a,null,0.3);figure(g,2.5,6.4,0x8a7a6a,null,-0.4);
    earlyCar(g,8.5,9.2,0,yr);
  }
  if (shuttered) {
    /* boarded door/windows, faded, honest present */
    box(g,2.2,3.3,0.18,0,1.7,0.35,0x8a7a5e);
    for(i=0;i<bays.length;i+=2) box(g,2.1,3.2,0.14,bays[i],2.3,0.22,0x7d6c52);
    sign(g,'CLOSED',3.4,0.8,0,4.6,4.65,0,'#cbbfa2','#3a342c');
  }
  /* 1930 coffee-shop addition + rear kitchen wing [documented] */
  if (yr >= 1930) {
    box(g, 12, 3.6, 5.5, 10.5, 1.8, 2.9, BR);
    box(g, 12.5, 0.35, 6.0, 10.5, 3.8, 2.9, ST);
    for (i = 0; i < 4; i++) add(g, new THREE.BoxGeometry(2.3, 2.2, 0.2), glassMat(true), 6.6 + i * 2.9, 1.9, 5.72);
    sign(g, 'COFFEE SHOP', 6.5, 0.7, 10.5, 3.25, 5.78, 0, '#f4ecd8', '#3a2418');
  }
  box(g, 14, 8.5, 9, 0, 4.25, -36, BR);
  gable(g, 14.6, 2.4, 9.6, 0, 8.5, -36, 0x3f3a38, Math.PI / 2);
  for (i = 0; i < 4; i++) win(g, 1.1, 1.7, -4.8 + i * 3.2, 3.2, -40.55, Math.PI, ST);
  return g;
}

/* ================= 6. Carnegie Center / Port Huron Museum (1903-04) =======
   Two-storey Beaux-Arts Indiana limestone [documented, SAH]; projecting
   pedimented entrance pavilion, monumental stair; library to 1967,
   museum from 1968. Footprint 28x33 m OSM. Local +Z = Sixth St front. */
function carnegie(opts) {
  var yr = yearOf(opts, 2026), g = grp('carnegie', yr);
  if (yr < 1904) { g.userData.absent = true; return g; }
  var LS = 0xd6c9a8, LS2 = 0xc9b992, W = 32, D = 23, H = 10.8;
  box(g, W, 1.6, D, 0, 0.8, 0, 0xb2a284);                                 /* rusticated base */
  box(g, W, H, D, 0, H / 2 + 0.6, 0, LS);
  for (var r = 0; r < 5; r++) box(g, W + 0.12, 0.14, D + 0.12, 0, 2.2 + r * 1.9, 0, LS2);
  cornice(g, W, D, H + 0.75, LS, 0.9);
  var hip = cone(g, 1, 3.0, 4, 0, H + 2.6, 0, 0x4e5a58);                  /* low hip roof */
  hip.scale.set(W * 0.72, 1, D * 0.72); hip.rotation.y = Math.PI / 4;
  cyl(g, 2.6, 3.0, 1.1, 12, 0, H + 4.2, 0, LS2);                          /* skylight drum [est.] */
  cone(g, 3.1, 1.5, 12, 0, H + 5.5, 0, 0x4e5a58);
  var i, fl;
  for (fl = 0; fl < 2; fl++) for (i = 0; i < 7; i++) {
    var wx = -13.5 + i * 4.5;
    if (Math.abs(wx) > 5) archWin(g, 1.9, 3.4, wx, 3.6 + fl * 4.6, D / 2 + 0.06, 0, 0xefe6d0, fl === 0);
    archWin(g, 1.9, 3.4, wx, 3.6 + fl * 4.6, -D / 2 - 0.06, Math.PI, 0xefe6d0);
  }
  for (fl = 0; fl < 2; fl++) for (i = 0; i < 4; i++) {
    archWin(g, 1.9, 3.4, -W / 2 - 0.06, 3.6 + fl * 4.6, -7.5 + i * 5, -Math.PI / 2, 0xefe6d0);
    archWin(g, 1.9, 3.4, W / 2 + 0.06, 3.6 + fl * 4.6, -7.5 + i * 5, Math.PI / 2, 0xefe6d0);
  }
  /* pedimented entrance pavilion + monumental stair [documented] */
  var p = new THREE.Group(); p.position.set(0, 0, D / 2); g.add(p);
  box(p, 11, H + 0.4, 2.2, 0, (H + 0.4) / 2 + 0.4, 0.6, LS);
  for (i = 0; i < 4; i++) column(p, 0.42, 7.6, -4.2 + i * 2.8, 5.6, 2.6, 0xefe6d0);
  box(p, 11.6, 0.9, 3.6, 0, 9.95, 1.5, LS);
  gable(p, 3.6, 2.3, 11.6, 0, 10.4, 1.5, LS, Math.PI / 2); /* pediment faces +Z */
  sph(p, 0.55, 0, 11.15, 3.15, LS2, 0.75);                                 /* tympanum medallion */
  door(p, 1.9, 3.6, 0, 3.4, 1.75, 0, 0x33261a);
  archWin(p, 1.5, 3.0, -3.4, 3.8, 1.75, 0, 0xefe6d0, true);
  archWin(p, 1.5, 3.0, 3.4, 3.8, 1.75, 0, 0xefe6d0, true);
  sign(p, yr >= 1968 ? 'PORT HURON MUSEUM' : 'PUBLIC LIBRARY', 9.6, 0.8, 0, 8.9, 1.78, 0, '#4a4234', '#d6c9a8');
  steps(p, 10.5, 8, 0, 0, 3.2, 0, 0xb8ac92);
  box(p, 1.1, 1.5, 6.5, -5.6, 0.75, 5.2, LS2); box(p, 1.1, 1.5, 6.5, 5.6, 0.75, 5.2, LS2);
  sph(p, 0.42, -5.6, 1.85, 8.1, LS2); sph(p, 0.42, 5.6, 1.85, 8.1, LS2);
  return g;
}

/* ================= 7. Edison Depot (1858 Grand Trunk) =================
   Single-storey seven-bay Italian Villa depot [documented, NRHP]: wood
   siding, low gabled roof on carved brackets, ocular vents. Museum 2001,
   restored baggage car on spur. Length ~24 m [est. from footprint diag].
   Local +X = long axis, +Z = platform/river front. */
function edisonDepot(opts) {
  var yr = yearOf(opts, 2026), g = grp('edisonDepot', yr);
  if (yr < 1858) { g.userData.absent = true; return g; }
  var SID = 0xe3d3a8, TRIM = 0x4a3a28, L = 24, W = 8.6, H = 4.3;
  box(g, L, H, W, 0, H / 2 + 0.35, 0, SID);
  box(g, L + 0.3, 0.7, W + 0.3, 0, 0.35, 0, 0x8a7a62);
  for (var r = 0; r < 7; r++) box(g, L + 0.08, 0.09, W + 0.08, 0, 1.0 + r * 0.52, 0, 0xd4c294);
  gable(g, L + 2.6, 2.5, W + 2.8, 0, H + 0.35, 0, 0x5a4a3c);              /* wide-eave roof */
  box(g, L + 2.7, 0.22, 0.3, 0, H + 2.88, 0, TRIM);
  var i;
  for (i = 0; i < 11; i++) {                                              /* eave brackets */
    var bx = -L / 2 + 1 + i * (L - 2) / 10;
    box(g, 0.16, 0.95, 0.16, bx, H - 0.15, W / 2 + 0.55, TRIM, 0, 0.6);
    box(g, 0.16, 0.95, 0.16, bx, H - 0.15, -W / 2 - 0.55, TRIM, 0, -0.6);
  }
  for (i = 0; i < 7; i++) {                                               /* seven bays */
    var wx = -10.2 + i * 3.4;
    if (i === 3) { door(g, 1.25, 2.6, wx, 1.65, W / 2 + 0.06, 0, TRIM); }
    else win(g, 1.25, 2.2, wx, 2.5, W / 2 + 0.06, 0, 0xf2ecdc, true);
    win(g, 1.25, 2.2, wx, 2.5, -W / 2 - 0.06, Math.PI, 0xf2ecdc);
  }
  door(g, 1.15, 2.5, -6.8, 1.6, W / 2 + 0.06, 0, TRIM);
  door(g, 1.15, 2.5, 6.8, 1.6, W / 2 + 0.06, 0, TRIM);
  win(g, 1.2, 2.0, -L / 2 - 0.06, 2.5, 0, -Math.PI / 2, 0xf2ecdc);
  win(g, 1.2, 2.0, L / 2 + 0.06, 2.5, 0, Math.PI / 2, 0xf2ecdc);
  cyl(g, 0.52, 0.52, 0.18, 14, -L / 2 - 0.35, 5.5, 0, TRIM, 0, 0, Math.PI / 2);  /* ocular vents */
  cyl(g, 0.52, 0.52, 0.18, 14, L / 2 + 0.35, 5.5, 0, TRIM, 0, 0, Math.PI / 2);
  cyl(g, 0.38, 0.38, 0.2, 14, -L / 2 - 0.36, 5.5, 0, 0x2c3e46, 0, 0, Math.PI / 2);
  cyl(g, 0.38, 0.38, 0.2, 14, L / 2 + 0.36, 5.5, 0, 0x2c3e46, 0, 0, Math.PI / 2);
  box(g, 0.8, 2.2, 0.8, 7.5, H + 2.2, 0, 0x8a4636);                       /* chimney */
  box(g, L + 3, 0.28, 3.2, 0, 0.55, W / 2 + 1.7, 0x7a6248);               /* platform */
  for (i = 0; i < 9; i++) box(g, 0.22, 0.55, 0.22, -L / 2 + i * 3, 0.28, W / 2 + 3.1, TRIM);
  sign(g, yr >= 2001 ? 'THOMAS EDISON DEPOT' : 'GRAND TRUNK RAILWAY', 10.5, 0.85,
    0, 4.05, W / 2 + 0.14, 0, '#f4ecd8', '#33413a');
  /* baggage car on spur (museum era) */
  if (yr >= 2001) {
    var c = new THREE.Group(); c.position.set(2, 0, W / 2 + 7.5); g.add(c);
    box(c, 13.5, 3.0, 3.0, 0, 2.35, 0, 0x5e4630);
    var cr = cyl(c, 1.65, 1.65, 13.5, 12, 0, 3.85, 0, 0x3c3c40, 0, 0, Math.PI / 2); cr.scale.x = 0.42; /* flattened clerestory roof */
    for (i = 0; i < 6; i++) win(c, 0.85, 1.05, -5 + i * 1.9, 2.75, 1.52, 0, 0xd8cbb2, true);
    door(c, 1.7, 2.5, 5.6, 2.1, 1.52, 0, 0x4a3826);
    sign(c, 'BAGGAGE', 3.4, 0.6, -1, 3.6, 1.54, 0, '#f4ecd8', '#5e4630');
    var wx2 = [-4.8, -3.6, 3.6, 4.8];
    for (i = 0; i < 4; i++) { cyl(c, 0.46, 0.46, 0.18, 14, wx2[i], 0.46, 0.75, 0x2c2c30, Math.PI / 2);
      cyl(c, 0.46, 0.46, 0.18, 14, wx2[i], 0.46, -0.75, 0x2c2c30, Math.PI / 2); }
    box(c, 20, 0.14, 0.12, 0, 0.2, 0.75, 0x8a8e92); box(c, 20, 0.14, 0.12, 0, 0.2, -0.75, 0x8a8e92);
    for (i = 0; i < 22; i++) box(c, 0.28, 0.1, 2.3, -9.5 + i * 0.9, 0.06, 0, 0x4a3826);
  }
  return g;
}

/* ================= 8. Huron Lightship LV-103 (1920) =================
   96.5 ft x 24 ft, draft 9.5 ft, steel hull [documented]. RELIEF red
   1920-35; Corsica Shoals 1935-70, black hull (only black US lightship;
   transitional split paint c.1935-45 simplified to black + red boot-top);
   decommissioned 1970, dry-berthed Pine Grove Park 1972. Lantern mast
   ~42'9" / main mast ~52'8" above waterline. Bow +X, keel bottom y=0. */
function huronLightship(opts) {
  var yr = yearOf(opts, 2026), g = grp('huronLightship', yr);
  if (yr < 1920) { g.userData.absent = true; return g; }
  var hullC = yr < 1935 ? 0xa83226 : 0x1e1e22;
  var name = yr < 1935 ? 'RELIEF' : 'HURON';
  /* lofted hull: stations x, half-beam, keel rise */
  var st = [[-14.7,0.9,1.9],[-13.5,2.6,0.9],[-11,3.45,0.25],[-7,3.66,0],[0,3.66,0],
            [7,3.66,0],[11,3.4,0.3],[13.5,2.35,1.0],[14.7,0.55,2.3]];
  var deckY = 4.55, pos = [], idx = [], i, j;
  for (i = 0; i < st.length; i++) {
    var x = st[i][0], hb = st[i][1], kr = st[i][2];
    var ring = [[x,deckY,hb],[x,2.6,hb*0.99],[x,1.15+kr,hb*0.78],[x,kr,0],
                [x,1.15+kr,-hb*0.78],[x,2.6,-hb*0.99],[x,deckY,-hb]];
    for (j = 0; j < ring.length; j++) pos.push(ring[j][0], ring[j][1], ring[j][2]);
  }
  for (i = 0; i < st.length - 1; i++) for (j = 0; j < 6; j++) {
    var a0 = i * 7 + j, b0 = a0 + 7;
    idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
  }
  var hg = new THREE.BufferGeometry();
  hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  hg.setIndex(idx); hg.computeVertexNormals();
  var hull = add(g, hg, new THREE.MeshStandardMaterial({ color: hullC, roughness: 0.62, metalness: 0.25, side: THREE.DoubleSide }), 0, 0, 0);
  hull.castShadow = true;
  box(g, 26.5, 0.22, 6.9, -0.4, deckY + 0.05, 0, 0x8a7a62);               /* deck */
  box(g, 24, 0.75, 0.14, -0.6, deckY + 0.5, 3.52, hullC);                 /* bulwarks */
  box(g, 24, 0.75, 0.14, -0.6, deckY + 0.5, -3.52, hullC);
  if (yr >= 1935 && yr < 1946) {                                          /* transitional red boot-top */
    box(g, 21, 0.5, 7.42, 0, 1.35, 0, 0xa83226);
  }
  sign(g, name, 9.5, 1.55, -0.5, 3.35, 3.72, 0, '#ffffff', yr < 1935 ? '#a83226' : '#1e1e22');
  sign(g, name, 9.5, 1.55, -0.5, 3.35, -3.72, Math.PI, '#ffffff', yr < 1935 ? '#a83226' : '#1e1e22');
  for (i = 0; i < 8; i++) {                                               /* portholes */
    cyl(g, 0.21, 0.21, 0.1, 10, -9.5 + i * 2.7, 2.55, 3.62, 0xd8c98a, 0, Math.PI / 2);
    cyl(g, 0.21, 0.21, 0.1, 10, -9.5 + i * 2.7, 2.55, -3.62, 0xd8c98a, 0, Math.PI / 2);
  }
  /* deckhouse + funnel + ventilators */
  box(g, 11.5, 2.5, 5.2, -1.5, deckY + 1.35, 0, 0xf0eadc);
  box(g, 12.1, 0.28, 5.8, -1.5, deckY + 2.75, 0, 0x4a4a4e);
  for (i = 0; i < 5; i++) { win(g, 0.95, 1.15, -5.6 + i * 2.1, deckY + 1.6, 2.62, 0, 0x4a4238, true);
    win(g, 0.95, 1.15, -5.6 + i * 2.1, deckY + 1.6, -2.62, Math.PI, 0x4a4238, true); }
  door(g, 0.95, 2.0, 3.6, deckY + 1.1, 2.62, 0, 0x33413a);
  cyl(g, 0.78, 0.92, 4.6, 14, -6.8, deckY + 3.4, 0, 0x2c2c30);            /* funnel */
  cyl(g, 0.82, 0.82, 0.7, 14, -6.8, deckY + 5.5, 0, 0xa83226);
  for (i = 0; i < 3; i++) { cyl(g, 0.17, 0.17, 1.7, 8, -3.5 + i * 3.4, deckY + 3.4, 1.7, 0xd8d2c2);
    sph(g, 0.42, -3.5 + i * 3.4, deckY + 4.35, 1.7, 0xd8d2c2, 0.75); }
  /* masts: fore lantern mast + main mast, lantern cage, rigging */
  function mast(x, topY, lantern) {
    cyl(g, 0.13, 0.24, topY - deckY, 10, x, (topY + deckY) / 2, 0, 0x5a4632);
    cyl(g, 0.05, 0.05, 3.6, 6, x, topY - 3.4, 0, 0x5a4632, 0, 0, Math.PI / 2);
    if (lantern) {
      cyl(g, 1.05, 1.05, 0.16, 12, x, topY - 1.75, 0, 0x2c2c30);
      add(g, new THREE.CylinderGeometry(0.72, 0.72, 1.35, 10), glassMat(true), x, topY - 0.95, 0);
      for (var k = 0; k < 6; k++) { var aa = k / 6 * Math.PI * 2;
        cyl(g, 0.035, 0.035, 1.5, 5, x + Math.cos(aa) * 0.95, topY - 0.95, Math.sin(aa) * 0.95, 0x2c2c30); }
      cone(g, 1.05, 0.8, 10, x, topY + 0.05, 0, 0x2c2c30);
    }
    return [x, topY];
  }
  var m1 = mast(8.6, deckY + 8.6, true);                                  /* lantern mast ~13 m a.w.l. */
  var m2 = mast(-10.5, deckY + 11.6, false);                              /* main mast ~16 m a.w.l. */
  var rig = [];
  function line(x0, y0, z0, x1, y1, z1) { rig.push(x0, y0, z0, x1, y1, z1); }
  line(m1[0], m1[1], 0, 14.4, deckY + 0.8, 0); line(m1[0], m1[1], 0, m2[0], m2[1], 0);
  line(m2[0], m2[1], 0, -14.4, deckY + 0.8, 0);
  line(m1[0], m1[1] - 1, 0, 8.6, deckY, 3.4); line(m1[0], m1[1] - 1, 0, 8.6, deckY, -3.4);
  line(m2[0], m2[1] - 1, 0, -10.5, deckY, 3.4); line(m2[0], m2[1] - 1, 0, -10.5, deckY, -3.4);
  var rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rig), 3));
  g.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x222222 })));
  /* lifeboat on davits, windlass, mushroom anchor hint, railings */
  var boat = new THREE.Group(); boat.position.set(-1.5, deckY + 3.6, 3.1); g.add(boat);
  box(boat, 5.2, 0.85, 1.7, 0, 0, 0, 0xf0eadc);
  cone(boat, 0.85, 1.3, 8, 3.1, 0, 0, 0xf0eadc).rotation.z = -Math.PI / 2;
  box(boat, 4.6, 0.16, 1.35, 0, 0.48, 0, 0x8a7a62);
  cyl(g, 0.55, 0.65, 0.9, 12, 11.8, deckY + 0.55, 0, 0x3c3c40);           /* windlass */
  cyl(g, 0.09, 0.09, 2.6, 8, 13.4, deckY - 0.6, 1.9, 0x2c2c30, 0, 0.5);
  sph(g, 0.55, 13.9, deckY - 1.85, 1.9, 0x2c2c30, 0.55);                  /* mushroom anchor */
  railRun(g, -13.8, 3.3, -13.8, -3.3, deckY + 0.15, 0x3c3c40);
  railRun(g, 13.2, 2.2, 13.2, -2.2, deckY + 0.15, 0x3c3c40);
  if (yr >= 1972) {                                                       /* dry berth cradle */
    for (i = 0; i < 6; i++) { box(g, 1.4, 1.5, 5.6, -11 + i * 4.4, -0.55, 0, 0x9a9284); }
    box(g, 31, 0.5, 10.5, 0, -1.5, 0, 0xb8b0a0);
    g.userData.berth = 'dry; origin keel, slab top y=-1.25';
  }
  return g;
}

var META = {
  fortGratiotLight: { name: 'Fort Gratiot Light Station', yearBuilt: 1829, yearGone: null,
    dimsM: 'tower h~28.8 to vent ball, base dia 7.3; duplex ~15.5x8.6; fog bldg 12.2x6.7',
    era: '1825 short tower; 1829 tower; 1862 raised; duplex 1874; fog 1900; keeper/CG 1932' },
  mcMorran: { name: 'McMorran Place', yearBuilt: 1960, yearGone: null,
    dimsM: 'complex ~64x70, arena h13.5, tower h~47 (150 ft documented)',
    era: '1960 arena/theatre; pavilion 1964; tower 1965; absent before 1960' },
  courthouse: { name: 'St. Clair County Courthouse', yearBuilt: 1954, yearGone: null,
    dimsM: '~74x30 with wings, h13.2 (OSM footprint 77x47 incl. steps/lawn edges)',
    era: '1954 two-storey core; wings+3rd floor 1982' },
  sperrys: { name: "Sperry's building", yearBuilt: 1923, yearGone: null,
    dimsM: '30 front x 60 deep, h13.6, 3 storeys (OSM footprint 67x30)',
    era: '1923 store; 1955 marquee; closed 2000; Moviehouse sign 2016' },
  harrington: { name: 'Harrington Inn', yearBuilt: 1896, yearGone: null,
    dimsM: '33 front x ~41 deep incl. wings, h20.5, 5 storeys (OSM 41x33, h22.6)',
    era: '1896 opening/heyday to 1949; decline 1950-85; assisted living 1986-2016; shuttered 2017+, extant' },
  carnegie: { name: 'Carnegie Center / Port Huron Museum', yearBuilt: 1904, yearGone: null,
    dimsM: '32x23 + pavilion/stair, h~16.5 to skylight (OSM 28x33)',
    era: '1904 library; museum sign 1968' },
  edisonDepot: { name: 'Thomas Edison Depot Museum', yearBuilt: 1858, yearGone: null,
    dimsM: 'depot 24x8.6, h~7.2 to ridge; baggage car 13.5 (museum era)',
    era: '1858 depot; museum + baggage car 2001' },
  huronLightship: { name: 'Huron Lightship LV-103', yearBuilt: 1920, yearGone: null,
    dimsM: '29.4 x 7.3, draft 2.9, main mast ~16 m above waterline',
    era: '1920 RELIEF red afloat; 1935 Corsica Shoals black; 1970 retired; 1972 dry berth Pine Grove' }
};

window.PHTMHeroes = {
  builders: {
    fortGratiotLight: fortGratiotLight, mcMorran: mcMorran, courthouse: courthouse,
    sperrys: sperrys, harrington: harrington, carnegie: carnegie,
    edisonDepot: edisonDepot, huronLightship: huronLightship
  },
  meta: META
};
})();
