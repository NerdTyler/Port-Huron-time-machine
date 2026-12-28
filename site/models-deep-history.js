/* Port Huron Time Machine — deep-history models (category 10/10).
   the maintainer ranked 2026-12-24. Original procedural geometry from written
   research notes (research-models-deep-history.md +
   research-deep-history-landscape.md + research-landmark-trees.md).
   No traced/shipped imagery; plain-text canvas signs only, no logos.
   CC0/MIT asset intent (the maintainer law).

   SENSITIVITY LAW (binding on every builder here):
   - Indigenous burial grounds: acknowledgment text ONLY (see
     placementNotes.burialGroundsAcknowledgment). There is deliberately
     NO builder, geometry, marker, mound, grave, scaffold or pinpoint
     for any burial place in this file, and none may be added.
   - Ojibwe/Anishinaabe material is LIVING history, not a vanished
     past: generic, respectful, everyday-life reconstructions only
     (dwelling form, canoe, fish racks, sugar bush). No sacred or
     ceremonial items, no midewiwin/shaking-tent structures, no copied
     family/maker designs, no named-person likenesses.
   - Any detailed or site-specific Indigenous treatment requires
     tribal consultation first (Aamjiwnaang First Nation and/or
     Saginaw Chippewa Indian Tribe) — see placementNotes.consultation.
     The village builder is an interpretive composite, NOT a claim
     about a specific archaeological site, and carries no fixed
     placement coordinates for that reason.

   Convention (same as heroes-models.js): THREE.Group at origin,
   ground y=0, real-world metres, +Z = principal front / south,
   +X = east (toward the river at Port Huron), -Z = north.
   opts: {year, seed, variant, scale, interpretiveSigns}.
   Era gates: slider floor is currently 1850, so inside the slider
   only Fort Gratiot (1850-1879) is era-visible; every other builder
   carries pre-1850 era data in userData + ERA_GATES, prepared for a
   future slider extension, and still builds when called directly
   (integrator decides visibility; builders do not hide living
   history by year, except the fort, whose documented life is
   1814-1879 and which returns absent outside it).
   Integrator: position at placement x/z, rotation.y as noted,
   suppress generic footprints/trees under each model in-era. */
(function () {
'use strict';
var MAT = {};
function mat(c, rough) {
  var k = c + '|' + (rough || 0.95);
  if (!MAT[k]) MAT[k] = new THREE.MeshStandardMaterial(
    { color: c, roughness: rough || 0.95, metalness: 0.0 });
  return MAT[k];
}
function matDS(c, rough) { /* double-sided (canoe hull, wigwam shell) */
  var k = c + '|ds|' + (rough || 0.95);
  if (!MAT[k]) MAT[k] = new THREE.MeshStandardMaterial(
    { color: c, roughness: rough || 0.95, metalness: 0.0,
      side: THREE.DoubleSide });
  return MAT[k];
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
function cone(g, r, h, seg, x, y, z, c, ry, rx, rz) {
  return add(g, new THREE.ConeGeometry(r, h, seg), mat(c), x, y, z, ry, rx, rz);
}
function sph(g, r, x, y, z, c, sx, sy, sz) {
  var m = add(g, new THREE.SphereGeometry(r, 10, 8), mat(c), x, y, z);
  m.scale.set(sx || 1, sy || 1, sz || 1); return m;
}
/* deterministic seeding (same family as storefronts.js) */
function hash32(str) { var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0; }
function rng(seed) { var s = hash32(String(seed == null ? 'dh' : seed)) || 1;
  return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function yearOf(opts, def) {
  return (opts && typeof opts.year === 'number') ? opts.year : def; }
function grp(name, label, confidence, era, reconstruction) {
  var g = new THREE.Group(); g.name = name;
  g.userData = { deepHistory: name, label: label, confidence: confidence,
    era: era, reconstruction: !!reconstruction };
  return g;
}
/* gabled roof prism: ridge along X, width w (x), depth d (z), height h */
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
/* tapered limb/pole between two points */
function limb(g, x1, y1, z1, x2, y2, z2, r, c) {
  var dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
  var len = Math.hypot(dx, dy, dz) || 0.01;
  var m = add(g, new THREE.CylinderGeometry(r * 0.55, r, len, 7), mat(c),
    (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return m;
}
function sign(g, text, w, h, x, y, z, ry, fg, bg) {
  var s = new THREE.Group(); s.position.set(x, y, z);
  s.rotation.y = ry || 0; g.add(s);
  box(s, w, h, 0.08, 0, 0, -0.02, bg || 0x2e2a24);
  if (typeof document !== 'undefined' && document.createElement) {
    var cv = document.createElement('canvas');
    cv.width = 1024; cv.height = Math.max(64, Math.round(1024 * h / w));
    var cx = cv.getContext('2d');
    cx.fillStyle = bg || '#2e2a24'; cx.fillRect(0, 0, cv.width, cv.height);
    cx.fillStyle = fg || '#f0ead8'; cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    var fs = cv.height * 0.5; cx.font = 'bold ' + fs + 'px Georgia, serif';
    while (cx.measureText(text).width > cv.width * 0.94 && fs > 10) {
      fs *= 0.92; cx.font = 'bold ' + fs + 'px Georgia, serif'; }
    cx.fillText(text, cv.width / 2, cv.height / 2);
    var tex = new THREE.CanvasTexture(cv);
    if ('colorSpace' in tex && THREE.SRGBColorSpace)
      tex.colorSpace = THREE.SRGBColorSpace;
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, h * 0.94),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    m.position.z = 0.03; s.add(m);
  }
  return s;
}
/* palette */
var C = { log: 0x7a5c3e, logDark: 0x5f4630, logPale: 0x9a7c58,
  board: 0xa8906c, boardWhite: 0xe8e2d2, roofShake: 0x6a5a48,
  roofDark: 0x4c4034, stone: 0x8d867a, earth: 0x7d6a4e,
  earthDark: 0x5f5138, sand: 0xd8c49a, sandWet: 0xb39d72,
  bark: 0xc9b28c, barkDark: 0x8a6f4d, mat: 0xbfae7e };
C.cedar = 0xa87e56; C.pitch = 0x2c241c; C.dark = 0x241c14;
C.glass = 0x2c3e46; C.iron = 0x3a3a3e; C.brick = 0x8a5040;
C.pine = 0x33513a; C.pineLight = 0x46684a; C.oak = 0x4d6b35;
C.oakLight = 0x63824a; C.maple = 0x55763c; C.trunk = 0x5a4632;
C.trunkPine = 0x6e5138; C.grass = 0x7d8f52; C.crop = 0x8a9a4a;
C.soil = 0x4e3d2a; C.fish = 0xb8c4c8; C.canvas = 0xd9d0b8;
C.bale = 0x9a8a6e; C.water = 0x3e5e66;

/* ---------- shared small builders ---------- */
/* log / board building: w(x) d(z) wallH, gable ridge along X.
   opts: {board:boolean whitewash, roofC, chimney, windows, doorSide} */
function logBuilding(g, w, d, wallH, x, z, ry, o) {
  o = o || {};
  var s = new THREE.Group(); s.position.set(x, 0, z);
  s.rotation.y = ry || 0; g.add(s);
  var wallC = o.board ? C.boardWhite : C.log;
  box(s, w, wallH, d, 0, wallH / 2, 0, wallC);
  if (!o.board) { /* horizontal log courses, front/back/sides */
    var rows = Math.max(3, Math.round(wallH / 0.32)), i, y;
    for (i = 0; i < rows; i++) {
      y = 0.18 + i * (wallH - 0.3) / Math.max(1, rows - 1);
      var lc = i % 2 ? C.log : C.logPale;
      cyl(s, 0.15, 0.15, w + 0.24, 7, 0, y, d / 2, lc, 0, 0, Math.PI / 2);
      cyl(s, 0.15, 0.15, w + 0.24, 7, 0, y, -d / 2, lc, 0, 0, Math.PI / 2);
      cyl(s, 0.15, 0.15, d + 0.24, 7, w / 2, y, 0, lc, 0, Math.PI / 2);
      cyl(s, 0.15, 0.15, d + 0.24, 7, -w / 2, y, 0, lc, 0, Math.PI / 2);
    }
  } else { /* board siding seams */
    for (var bx = -w / 2 + 0.45; bx < w / 2; bx += 0.9)
      box(s, 0.05, wallH, 0.05, bx, wallH / 2, d / 2 + 0.02, 0xcfc6ae);
  }
  var roofH = o.roofH || Math.min(3.2, d * 0.42);
  gable(s, w + 0.7, roofH, d + 0.9, 0, wallH, 0, o.roofC || C.roofShake);
  box(s, w + 0.76, 0.12, 0.3, 0, wallH + roofH + 0.02, 0, C.roofDark);
  if (o.chimney !== false)
    box(s, 0.7, wallH + roofH + 0.7, 0.7, w * 0.3,
      (wallH + roofH + 0.7) / 2, 0, C.stone);
  /* door + windows on +Z front */
  box(s, 0.98, 2.06, 0.1, o.doorX || 0, 1.03, d / 2 + 0.14, C.dark);
  box(s, 1.16, 0.14, 0.14, o.doorX || 0, 2.13, d / 2 + 0.14, C.logDark);
  var nw = o.windows == null ? Math.max(1, Math.floor(w / 3.4)) : o.windows;
  for (var wi = 0; wi < nw; wi++) {
    var wx = nw === 1 ? w * 0.3
      : -w / 2 + (wi + 0.5) * w / nw;
    if (Math.abs(wx - (o.doorX || 0)) < 1.1) continue;
    box(s, 0.78, 1.05, 0.08, wx, wallH * 0.58, d / 2 + 0.15, C.glass);
    box(s, 0.92, 0.1, 0.1, wx, wallH * 0.58 + 0.57, d / 2 + 0.15, C.logDark);
    box(s, 0.92, 0.1, 0.1, wx, wallH * 0.58 - 0.57, d / 2 + 0.15, C.logDark);
  }
  box(s, w + 0.4, 0.34, d + 0.4, 0, 0.17, 0, C.stone); /* footing */
  return s;
}
function woodPile(g, x, z, ry, seed) {
  var s = new THREE.Group(); s.position.set(x, 0, z);
  s.rotation.y = ry || 0; g.add(s);
  var r = rng(seed || 'wood');
  for (var row = 0; row < 3; row++)
    for (var i = 0; i < 6 - row; i++)
      cyl(s, 0.13, 0.13, 1.5, 7, -0.75 + i * 0.3 + row * 0.15,
        0.15 + row * 0.26, (r() - 0.5) * 0.08,
        row % 2 ? C.logPale : C.log, 0, Math.PI / 2);
  return s;
}
function firePit(g, x, z, seed) {
  var s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
  var r = rng(seed || 'fire');
  cyl(s, 0.62, 0.72, 0.1, 12, 0, 0.05, 0, 0x3a3128);
  for (var i = 0; i < 9; i++) {
    var a = i / 9 * Math.PI * 2;
    sph(s, 0.17 + r() * 0.07, Math.cos(a) * 0.66, 0.12,
      Math.sin(a) * 0.66, C.stone, 1, 0.7, 1);
  }
  for (var j = 0; j < 4; j++)
    cyl(s, 0.05, 0.06, 0.85, 6, (r() - 0.5) * 0.3, 0.14,
      (r() - 0.5) * 0.3, C.dark, r() * 3, Math.PI / 2.3);
  sph(s, 0.2, 0, 0.16, 0, 0x8a4a28, 1, 0.55, 1); /* embers, no flame show */
  return s;
}

/* ================= Fort Gratiot (1814-1879) =================
   Documented: built 1814 under Capt. Charles Gratiot to guard the
   Lake Huron / St. Clair River junction; original all-wood fort,
   log base + piled earth + upright-timber stockade, about
   165 ft wide x 495 ft long (50.3 x 150.9 m), likely a two-storey
   blockhouse; occupied to 1821/22, abandoned and rotted to earth
   mounds; rebuilt 1828-30 somewhat smaller, earthworks levelled,
   thick-picket enclosure, log barracks later board-covered,
   timber-framed hospital + officers' quarters; horseshoe layout
   (CO office, officers' quarters, company quarters, quartermaster,
   guard house, powder magazine, subsistence storehouse);
   abandoned 1879, buildings auctioned. Exact building positions
   and the 1828 footprint are NOT in the open sources found, so
   placement inside the walls is a labeled estimate. No War Office
   plan survives in the sources found; the 165x495 figure comes
   from the Treaty of Ghent commissioners' map sketch. */
function stockadeRun(g, x1, z1, x2, z2, h, r) {
  /* instanced pointed pickets along one run; gap handled by caller
     splitting the run */
  var len = Math.hypot(x2 - x1, z2 - z1);
  var n = Math.max(2, Math.round(len / 0.34));
  var geo = new THREE.CylinderGeometry(0.02, 0.13, h, 6);
  var inst = new THREE.InstancedMesh(geo, mat(C.logDark), n);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3();
  for (var i = 0; i < n; i++) {
    var t = n === 1 ? 0 : i / (n - 1);
    var hh = h * (0.96 + r() * 0.07);
    sc.set(1, hh / h, 1);
    m4.compose(new THREE.Vector3(x1 + (x2 - x1) * t, hh / 2,
      z1 + (z2 - z1) * t), q, sc);
    inst.setMatrixAt(i, m4);
  }
  inst.castShadow = true; inst.receiveShadow = true; g.add(inst);
  /* horizontal girts inside */
  [0.42, 0.78].forEach(function (f) {
    limb(g, x1, h * f, z1, x2, h * f, z2, 0.07, C.log);
  });
  return inst;
}
function blockhouse(g, x, z, ry) {
  var s = new THREE.Group(); s.position.set(x, 0, z);
  s.rotation.y = ry || 0; g.add(s);
  /* two-storey, upper floor overhangs (documented form for the
     type; this fort's blockhouse is "likely", count estimated) */
  box(s, 6.4, 2.9, 6.4, 0, 1.45, 0, C.logDark);
  box(s, 7.6, 2.7, 7.6, 0, 4.25, 0, C.log);
  for (var i = 0; i < 8; i++) {
    var y = 0.35 + i * 0.34, lc = i % 2 ? C.log : C.logPale;
    cyl(s, 0.16, 0.16, 6.7, 7, 0, y, 3.2, lc, 0, 0, Math.PI / 2);
    cyl(s, 0.16, 0.16, 6.7, 7, 0, y, -3.2, lc, 0, 0, Math.PI / 2);
  }
  cone(s, 6.1, 2.6, 4, 0, 6.9, 0, C.roofShake, Math.PI / 4);
  /* loopholes, all faces, upper storey */
  [[0, 3.83, 0], [0, -3.83, Math.PI], [3.83, 0, Math.PI / 2],
   [-3.83, 0, -Math.PI / 2]].forEach(function (f) {
    for (var k = -1; k <= 1; k++) {
      var lx = f[2] === 0 || f[2] === Math.PI ? k * 2.1 : f[0];
      var lz = f[2] === 0 || f[2] === Math.PI ? f[1] : k * 2.1;
      box(s, 0.16, 0.62, 0.1, lx, 4.6, lz, C.dark, f[2]);
    }
  });
  box(s, 1.0, 2.05, 0.12, 0, 1.03, 3.26, C.dark);
  return s;
}
function fortGratiot(opts) {
  var yr = yearOf(opts, 1860);
  var g = grp('fortGratiot',
    'Fort Gratiot (1814-1879) — documented outline, estimated interior',
    'documented outline/dates; interior layout estimated',
    [1814, 1879], true);
  g.userData.year = yr;
  if (yr < 1814 || yr > 1879) { g.userData.absent = true; return g; }
  var r = rng('fort' + yr);
  var phase = yr <= 1821 ? 'original' : yr <= 1827 ? 'ruin' : 'rebuilt';
  g.userData.phase = phase;
  var W = phase === 'rebuilt' ? 42 : 50.3;   /* 165 ft documented */
  var L = phase === 'rebuilt' ? 118 : 150.9; /* 495 ft documented;
     1828 "somewhat smaller" — exact size estimated */
  var hw = W / 2, hl = L / 2;
  /* parade ground: worn earth rectangle, centre */
  box(g, W - 14, 0.08, L - 34, 0, 0.04, 0,
    phase === 'ruin' ? 0x8a7c5c : 0x9a8a68);
  box(g, W - 20, 0.1, 3.2, 0, 0.05, 0, 0xa8946e); /* cross path */
  if (phase === 'ruin') {
    /* 1822-27: stockade rotted to earth mounds; mission-school
       occupation noted in sources — one small log building kept.
       These are fort earthworks, nothing else. */
    [[0, -hl], [0, hl]].forEach(function (p) {
      sph(g, 1, p[0], 0, p[1], C.earth, hw, 1.1, 2.2); });
    [[-hw, 0], [hw, 0]].forEach(function (p) {
      sph(g, 1, p[0], 0, p[1], C.earth, 2.2, 1.1, hl); });
    logBuilding(g, 9, 6, 2.9, -8, -18, 0.06, { windows: 2 });
    logBuilding(g, 12, 6.5, 3.0, 9, 22, -0.04,
      { windows: 3 }); /* roofless hint below */
    g.children[g.children.length - 1].children.forEach(function (m) {
      if (m.position.y > 3.4) m.visible = false; });
    return g;
  }
  var picketH = phase === 'original' ? 3.7 : 3.1;
  if (phase === 'original') {
    /* piled-earth embankment inside the stockade (documented) */
    box(g, W - 2, 1.5, 3.4, 0, 0.75, -hl + 2.2, C.earth);
    box(g, W - 2, 1.5, 3.4, 0, 0.75, hl - 2.2, C.earth);
    box(g, 3.4, 1.5, L - 2, -hw + 2.2, 0.75, 0, C.earth);
    box(g, 3.4, 1.5, L - 2, hw - 2.2, 0.75, 0, C.earth);
    /* angled bastion faces at the river (east) corners — the
       Ghent sketch shows bastions commanding the river approach */
    box(g, 13, 1.7, 3.6, hw - 6.2, 0.85, -hl + 4.5, C.earthDark, 0.62);
    box(g, 13, 1.7, 3.6, hw - 6.2, 0.85, hl - 4.5, C.earthDark, -0.62);
  }
  /* stockade / picket enclosure, gate gap on the west (land) side */
  stockadeRun(g, -hw, -hl, hw, -hl, picketH, r);
  stockadeRun(g, hw, -hl, hw, hl, picketH, r);
  stockadeRun(g, hw, hl, -hw, hl, picketH, r);
  stockadeRun(g, -hw, hl, -hw, 3.4, picketH, r);
  stockadeRun(g, -hw, -3.4, -hw, -hl, picketH, r);
  /* gate: paired timber doors, one ajar */
  box(g, 0.14, 3.0, 3.3, -hw, 1.5, 1.72, C.logDark);
  var gate2 = box(g, 0.14, 3.0, 3.3, -hw + 0.9, 1.5, -3.1, C.logDark);
  gate2.rotation.y = 0.55;
  cyl(g, 0.22, 0.26, picketH + 0.5, 8, -hw, (picketH + 0.5) / 2, 3.4,
    C.logDark);
  cyl(g, 0.22, 0.26, picketH + 0.5, 8, -hw, (picketH + 0.5) / 2, -3.4,
    C.logDark);
  box(g, 0.3, 0.3, 7.6, -hw, picketH + 0.42, 0, C.logDark);
  if (phase === 'original') {
    blockhouse(g, hw - 7.5, -hl + 8.5, 0);      /* NE, river side */
    blockhouse(g, -hw + 7.5, hl - 8.5, Math.PI); /* SW; count estimated
       — sources say "likely a two-story blockhouse" (singular) */
    logBuilding(g, 26, 7.5, 3.4, -hw + 8.5, -16, Math.PI / 2,
      { windows: 5 });                          /* barracks, west */
    logBuilding(g, 20, 7, 3.3, -hw + 8.5, 24, Math.PI / 2,
      { windows: 4 });
    logBuilding(g, 13, 7, 3.2, 6, -hl + 11, 0, { windows: 3 });
    logBuilding(g, 10, 6.5, 3.1, 4, hl - 11, Math.PI, { windows: 2 });
    logBuilding(g, 8, 6, 2.9, hw - 8, 14, -Math.PI / 2, { windows: 2 });
  } else {
    /* 1828-79 horseshoe (documented building list; positions
       estimated around the parade, openings toward it) */
    logBuilding(g, 30, 8, 3.8, hw - 8, -8, -Math.PI / 2,
      { board: yr >= 1850, windows: 6 });       /* company quarters E */
    logBuilding(g, 22, 7.5, 3.6, -hw + 8, -20, Math.PI / 2,
      { board: true, windows: 5 });             /* officers' quarters W */
    logBuilding(g, 16, 7.5, 3.6, -hw + 8, 14, Math.PI / 2,
      { board: true, windows: 4 });             /* hospital W */
    logBuilding(g, 12, 7, 3.4, 0, -hl + 10, 0,
      { board: true, windows: 3 });             /* CO office N */
    logBuilding(g, 11, 6.5, 3.2, -9, hl - 9.5, Math.PI,
      { windows: 2 });                          /* guard house S */
    logBuilding(g, 12, 7, 3.3, 9, hl - 9.5, Math.PI,
      { windows: 2 });                          /* QM / subsistence S */
    /* powder magazine: low, thick-walled, earth-bermed */
    var mag = new THREE.Group(); mag.position.set(hw - 8, 0, 34);
    g.add(mag);
    box(mag, 6.5, 2.7, 5, 0, 1.35, 0, C.brick);
    gable(mag, 7.2, 1.5, 5.7, 0, 2.7, 0, C.roofDark);
    sph(mag, 1, 0, 0, 3.4, C.earth, 4.2, 1.5, 1.6);
    sph(mag, 1, 0, 0, -3.4, C.earth, 4.2, 1.5, 1.6);
    box(mag, 0.95, 1.95, 0.12, 0, 0.98, -2.56, C.iron);
    /* stables / sheds along the south-west wall */
    logBuilding(g, 18, 6, 3.0, -hw + 7.5, 42, Math.PI / 2,
      { windows: 0, chimney: false });
  }
  /* flagpole on the parade (no cloth: star count changed across
     the fort's life and an inaccurate ensign is worse than none) */
  cyl(g, 0.09, 0.14, 13.5, 8, 0, 6.75, -6, C.logPale);
  sph(g, 0.17, 0, 13.6, -6, C.logDark);
  /* cannon hint on the river side (documented intent: guns to
     command the river; piece itself generic) */
  [-hl * 0.45, hl * 0.45].forEach(function (z) {
    var cg = new THREE.Group(); cg.position.set(hw - 4.6, 0, z);
    cg.rotation.y = -Math.PI / 2; g.add(cg);
    cyl(cg, 0.14, 0.2, 2.3, 10, 0, 0.95, 0.4, C.iron, 0, Math.PI / 2.12);
    box(cg, 0.9, 0.5, 1.5, 0, 0.55, -0.3, C.logDark);
    cyl(cg, 0.52, 0.52, 0.12, 12, -0.55, 0.52, 0.1, C.log, 0, 0,
      Math.PI / 2);
    cyl(cg, 0.52, 0.52, 0.12, 12, 0.55, 0.52, 0.1, C.log, 0, 0,
      Math.PI / 2);
  });
  woodPile(g, -hw + 5, -2, 0.2, 'fortwood');
  if (opts && opts.interpretiveSigns)
    sign(g, 'FORT GRATIOT · 1814–1879', 4.6, 0.85, -hw - 2.2, 1.5, 6,
      -Math.PI / 2);
  return g;
}

/* ================= Ojibwe / Anishinaabe everyday life =================
   Generic respectful reconstructions of documented Great Lakes
   forms. NOT a specific village, family, or site. No sacred or
   ceremonial structures or items. Consultation note in
   placementNotes governs any site-specific use. */
function wigwam(opts) {
  opts = opts || {};
  var variant = opts.variant || 'dome'; /* dome | conical | long */
  var g = grp('wigwam',
    'Wiigiwaam (wigwam) — generic reconstruction, ' + variant + ' form',
    'documented form/materials; generic example, no specific household',
    [1600, 1900], true);
  var sc = opts.scale || 1;
  var covering = opts.covering || (variant === 'dome' ? 'mat' : 'bark');
  var shellC = covering === 'bark' ? C.bark : C.mat;
  var R = (variant === 'long' ? 2.6 : 3.0) * sc;
  var H = (variant === 'conical' ? 4.6 : 3.1) * sc;
  if (variant === 'conical') {
    var coneM = add(g, new THREE.ConeGeometry(R, H, 16, 1, true),
      matDS(shellC), 0, H / 2, 0);
    coneM.castShadow = true;
    for (var i = 0; i < 5; i++) { /* bark sheet seams */
      var a = i / 5 * Math.PI * 2;
      limb(g, Math.cos(a) * R * 0.98, 0.05, Math.sin(a) * R * 0.98,
        Math.cos(a) * 0.18, H - 0.25, Math.sin(a) * 0.18, 0.03,
        C.barkDark);
    }
    /* pole tips above the apex */
    for (var p = 0; p < 7; p++) {
      var pa = p / 7 * Math.PI * 2;
      limb(g, Math.cos(pa) * 0.32, H - 0.7, Math.sin(pa) * 0.32,
        Math.cos(pa) * 0.55, H + 0.55, Math.sin(pa) * 0.55, 0.035,
        C.cedar);
    }
  } else {
    /* dome / long oval: bent-sapling frame under mat or bark.
       Southern Great Lakes form: cattail/bulrush mats with bark
       sheets over the top (documented). */
    var shell = add(g,
      new THREE.SphereGeometry(R, 20, 12, 0, Math.PI * 2, 0,
        Math.PI / 2), matDS(shellC), 0, 0, 0);
    shell.scale.set(1, H / R, variant === 'long' ? 1.9 : 1.12);
    shell.castShadow = true;
    /* horizontal lashing rings showing the frame rhythm */
    [0.28, 0.52, 0.74].forEach(function (f) {
      var rr = R * Math.sqrt(Math.max(0.05, 1 - f * f));
      var ring = add(g, new THREE.TorusGeometry(rr, 0.028, 6, 28),
        mat(C.barkDark), 0, H * f, 0, 0, Math.PI / 2);
      ring.scale.set(1, variant === 'long' ? 1.9 : 1.12, 1);
    });
    if (covering === 'mat') {
      /* bark cap sheets over the crown (documented rain shed) */
      var cap = add(g,
        new THREE.SphereGeometry(R * 1.015, 20, 8, 0, Math.PI * 2, 0,
          Math.PI / 4.4), matDS(C.bark), 0, 0.02, 0);
      cap.scale.set(1, H / R, variant === 'long' ? 1.9 : 1.12);
    }
    /* bent pole ends visible at the smoke hole */
    for (var q = 0; q < 8; q++) {
      var qa = q / 8 * Math.PI * 2;
      limb(g, Math.cos(qa) * R * 0.34, H * 0.9,
        Math.sin(qa) * R * 0.34 * (variant === 'long' ? 1.9 : 1.12),
        Math.cos(qa) * R * 0.2, H + 0.34,
        Math.sin(qa) * R * 0.2 * (variant === 'long' ? 1.9 : 1.12),
        0.032, C.cedar);
    }
  }
  /* smoke hole */
  cyl(g, 0.42 * sc, 0.42 * sc, 0.07, 12, 0, H + 0.02, 0, C.dark);
  /* door: dark opening + hanging mat/bark flap, +Z front.
     Long form door at the south end. */
  var dz = variant === 'long' ? R * 1.9 - 0.32 : R * 1.06;
  if (variant === 'conical') dz = R * 0.9;
  box(g, 0.86 * sc, 1.5 * sc, 0.09, 0, 0.78 * sc, dz, C.dark, 0, -0.1);
  var flap = box(g, 0.8 * sc, 1.34 * sc, 0.05, 0.34 * sc, 0.86 * sc,
    dz + 0.1, covering === 'bark' ? C.barkDark : C.mat, 0.5, -0.08);
  flap.castShadow = true;
  /* ground mat / worn earth at the door, woodpile beside */
  cyl(g, 1.05 * sc, 1.15 * sc, 0.05, 14, 0, 0.03, dz + 0.75,
    0x9a8a68);
  woodPile(g, R + 0.9, dz * 0.35, 0.4, 'wigwood' + variant);
  g.userData.dimsM = variant === 'long'
    ? 'oval ~5.2 x 9.9 m, h~3.1' : variant === 'conical'
    ? 'dia ~6.0 m, h~4.6' : 'dia ~6.0 x 6.7 m, h~3.1';
  return g;
}
function birchbarkCanoe(opts) {
  opts = opts || {};
  var g = grp('birchbarkCanoe',
    'Wiigwaasi-jiimaan (birchbark canoe) — generic reconstruction, ' +
    'plain hull, no maker/family designs copied',
    'documented materials/form; generic example',
    [1600, 1950], true);
  var L = opts.lengthM || 4.9;       /* ~16 ft family canoe */
  var B = opts.beamM || 0.92, D = 0.36;
  var NX = 22, NA = 12, pos = [], idx = [], i, j;
  for (i = 0; i <= NX; i++) {
    var t = i / NX, x = (t - 0.5) * L, u = Math.abs(2 * t - 1);
    var half = (B / 2) * Math.pow(Math.max(0.02,
      Math.sin(Math.PI * (0.06 + 0.88 * t))), 0.62);
    var sheer = D + 0.34 * Math.pow(u, 4);       /* upswept ends */
    var keel = 0.05 + 0.3 * Math.pow(u, 3.2);
    for (j = 0; j <= NA; j++) {
      var a = j / NA * 2 - 1;
      pos.push(x, keel + (sheer - keel) * Math.pow(Math.abs(a), 1.8),
        a * half);
    }
  }
  for (i = 0; i < NX; i++) for (j = 0; j < NA; j++) {
    var a0 = i * (NA + 1) + j, b0 = a0 + NA + 1;
    idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position',
    new THREE.BufferAttribute(new Float32Array(pos), 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  var hull = add(g, geo, matDS(opts.hullC || 0xb99a72), 0, 0, 0);
  hull.castShadow = true;
  /* gunwales (inwale/outwale pair is the Ojibwe/Anishinabek form
     in the sources) as tubes along the sheer line */
  [-1, 1].forEach(function (side) {
    var pts = [];
    for (var k = 0; k <= 16; k++) {
      var t2 = k / 16, u2 = Math.abs(2 * t2 - 1);
      var half2 = (B / 2) * Math.pow(Math.max(0.02,
        Math.sin(Math.PI * (0.06 + 0.88 * t2))), 0.62);
      pts.push(new THREE.Vector3((t2 - 0.5) * L,
        D + 0.34 * Math.pow(u2, 4) + 0.015, side * half2));
    }
    var tube = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts), 32, 0.032, 6);
    add(g, tube, mat(C.cedar), 0, 0, 0);
  });
  /* thwarts + cedar rib hints + pitch seams */
  [-0.32, 0, 0.32].forEach(function (f) {
    var wAt = B * Math.pow(Math.sin(Math.PI * (0.5 + f * 0.88)), 0.62);
    box(g, 0.09, 0.045, wAt * 0.94, f * L, D - 0.03, 0, C.cedar);
  });
  for (var rb = -4; rb <= 4; rb++) {
    var t3 = 0.5 + rb * 0.09;
    var half3 = (B / 2) * Math.pow(Math.sin(
      Math.PI * (0.06 + 0.88 * t3)), 0.62);
    var rib = add(g, new THREE.TorusGeometry(half3 * 0.96, 0.02, 5, 14,
      Math.PI), mat(C.cedar), (t3 - 0.5) * L, D - 0.02, 0,
      Math.PI / 2, 0, Math.PI);
    rib.scale.set(1, 1, 1);
  }
  [-0.28, 0.28].forEach(function (f) { /* pitch seam lines */
    box(g, 0.05, 0.3, B * 0.8, f * L, D * 0.55, 0, C.pitch);
  });
  /* paddles resting inside (plain, undecorated) */
  [-0.9, 0.9].forEach(function (px, n) {
    var pg = new THREE.Group(); pg.position.set(px, D - 0.06, 0.08);
    pg.rotation.y = n ? 0.16 : -0.12; pg.rotation.z = 0.06; g.add(pg);
    cyl(pg, 0.024, 0.024, 1.25, 7, 0, 0, 0, C.cedar, 0, 0,
      Math.PI / 2);
    sph(pg, 0.5, 0.82, 0, 0, C.cedar, 0.62, 0.07, 0.24);
  });
  g.userData.dimsM = 'L ' + L.toFixed(1) + ' m, beam ' + B.toFixed(2) +
    ' m, depth ~0.36 m + upswept ends';
  return g;
}
function fishDryingRack(opts) {
  opts = opts || {};
  var g = grp('fishDryingRack',
    'Fish drying rack — generic reconstruction',
    'documented practice (Great Lakes fisheries); generic example',
    [1600, 1950], true);
  var r = rng(opts.seed || 'fishrack');
  var len = opts.lengthM || 4.2;
  [-len / 2, len / 2].forEach(function (x) { /* A-frame ends */
    limb(g, x, 0, -0.85, x, 1.85, 0, 0.055, C.cedar);
    limb(g, x, 0, 0.85, x, 1.85, 0, 0.055, C.cedar);
    limb(g, x, 0.75, -0.5, x, 0.75, 0.5, 0.04, C.cedar);
  });
  [1.82, 1.38].forEach(function (y, row) {
    cyl(g, 0.04, 0.04, len + 0.5, 7, 0, y, row ? 0.34 : 0, C.cedar,
      0, 0, Math.PI / 2);
    var n = Math.floor(len / 0.42);
    for (var i = 0; i < n; i++) {
      if (r() < 0.14) continue; /* gaps: a working rack, not a wall */
      var fx = -len / 2 + 0.25 + i * 0.42 + (r() - 0.5) * 0.06;
      var fz = row ? 0.34 : 0, fl = 0.5 + r() * 0.22;
      var fish = sph(g, 0.5, fx, y - fl / 2 - 0.04, fz,
        i % 3 ? C.fish : 0x9fb2b8, 0.16, fl, 0.07);
      fish.rotation.y = (r() - 0.5) * 0.5;
      cone(g, 0.09, 0.16, 6, fx, y - fl - 0.1, fz, 0x8fa4ac, 0,
        Math.PI); /* tail */
    }
  });
  /* low smoking fire hint at one end (embers only) */
  firePit(g, len / 2 + 1.15, 0.5, 'fishfire');
  return g;
}
function sugarBush(opts) {
  opts = opts || {};
  var g = grp('sugarBush',
    'Sugar bush (maple sugaring camp) — generic reconstruction, ' +
    'seasonal: late winter / early spring',
    'documented Anishinaabe practice; generic example, living tradition',
    [1600, 2026], true);
  var r = rng(opts.seed || 'sugar');
  var spots = [[-4.5, -3], [0.5, -4.6], [4.8, -2.6], [-3.4, 2.8],
    [3.6, 3.4], [0, 5.2], [-6.2, 0.4], [6.4, 0.8]];
  spots.forEach(function (p, i) {
    var tree = oldGrowthTree({ species: 'maple', seed: 'sugarmaple' + i,
      scale: 0.72 + r() * 0.25 });
    tree.position.set(p[0], 0, p[1]); g.add(tree);
    /* wooden spile + birchbark makuk container at the trunk base
       (documented: cedar spuds, birchbark containers) */
    var ang = Math.atan2(-p[1], -p[0]);
    var tx = p[0] + Math.cos(ang) * 0.42, tz = p[1] + Math.sin(ang) * 0.42;
    cyl(g, 0.035, 0.045, 0.34, 6, tx, 1.18, tz, C.cedar, 0,
      Math.cos(ang) * 1.15, Math.sin(ang) * 1.15);
    cyl(g, 0.21, 0.16, 0.34, 10, tx + Math.cos(ang) * 0.14, 0.17,
      tz + Math.sin(ang) * 0.14, C.bark);
    cyl(g, 0.22, 0.22, 0.045, 10, tx + Math.cos(ang) * 0.14, 0.35,
      tz + Math.sin(ang) * 0.14, C.barkDark);
  });
  /* boiling fire: kettle on a tripod + log trough + bark buckets */
  firePit(g, 0, 0, 'sugarfire');
  [[-0.85, -0.5], [0.85, -0.5], [0, 0.95]].forEach(function (p) {
    limb(g, p[0], 0, p[1], 0, 1.75, 0, 0.045, C.cedar);
  });
  sph(g, 0.42, 0, 0.92, 0, C.iron, 1, 0.82, 1);
  cyl(g, 0.34, 0.34, 0.07, 14, 0, 1.22, 0, 0x6a4a26); /* sap surface */
  var trough = cyl(g, 0.34, 0.34, 2.4, 10, 2.1, 0.3, 1.2, C.log, 0.5,
    0, Math.PI / 2);
  trough.scale.y = 1;
  box(g, 2.3, 0.1, 0.5, 2.1, 0.52, 1.2, 0x7a5a30, 0.5);
  [[-1.7, 1.3], [-2.15, 0.8], [1.6, -1.5]].forEach(function (p) {
    cyl(g, 0.3, 0.24, 0.5, 11, p[0], 0.25, p[1], C.bark);
    cyl(g, 0.31, 0.31, 0.05, 11, p[0], 0.5, p[1], C.barkDark);
  });
  woodPile(g, -2.6, -1.6, 0.7, 'sugarwood');
  return g;
}
function ojibweVillage(opts) {
  opts = opts || {};
  var g = grp('ojibweVillage',
    'Ojibwe/Anishinaabe village — INTERPRETIVE COMPOSITE ' +
    'reconstruction, not a specific site; tribal consultation ' +
    'required before site-specific placement (see placementNotes)',
    'documented forms/practices; composite layout estimated',
    [1600, 1850], true);
  var r = rng(opts.seed || 'village');
  /* clearing: worn earth + paths */
  cyl(g, 17, 18, 0.06, 24, 0, 0.03, 0, 0x8f7f5e);
  box(g, 2.0, 0.07, 30, 0, 0.045, 2, 0x9c8a66);
  box(g, 26, 0.07, 1.8, 0, 0.045, -3, 0x9c8a66, 0.24);
  var homes = [
    { v: 'dome', x: -8.5, z: -6, ry: 0.7, s: 1.0 },
    { v: 'dome', x: 7.5, z: -7.5, ry: -0.6, s: 0.92 },
    { v: 'long', x: -9.5, z: 5.5, ry: 1.25, s: 0.95 },
    { v: 'dome', x: 9, z: 4.5, ry: -1.15, s: 1.06 },
    { v: 'conical', x: 1.5, z: -12.5, ry: 0.15, s: 0.9 },
    { v: 'dome', x: -2.5, z: 11.5, ry: 2.9, s: 0.85 }
  ];
  homes.forEach(function (h, i) {
    var w = wigwam({ variant: h.v, scale: h.s,
      covering: i % 2 ? 'bark' : 'mat' });
    w.position.set(h.x, 0, h.z); w.rotation.y = h.ry; g.add(w);
  });
  /* everyday work areas: fish racks, canoes on a rack + shore,
     garden mounds, fire, wood, storage platform */
  var rack = fishDryingRack({ seed: 'vfish' });
  rack.position.set(13.5, 0, -1); rack.rotation.y = 1.35; g.add(rack);
  var rack2 = fishDryingRack({ seed: 'vfish2', lengthM: 3.2 });
  rack2.position.set(-13.8, 0, -2.5); rack2.rotation.y = -1.2;
  g.add(rack2);
  [[5.5, 13.5, 0.35], [11.5, 11, 0.9]].forEach(function (p) {
    var canoe = birchbarkCanoe({});
    canoe.position.set(p[0], 0.42, p[1]); canoe.rotation.y = p[2];
    canoe.rotation.z = Math.PI; /* stored hull-up on supports */
    g.add(canoe);
    box(g, 0.18, 0.45, 1.3, p[0] - 1.4, 0.22, p[1], C.cedar, p[2]);
    box(g, 0.18, 0.45, 1.3, p[0] + 1.4, 0.22, p[1], C.cedar, p[2]);
  });
  /* garden: low mounds in rows with green tops (corn/beans/squash
     planting is documented regionally; crop detail generic) */
  for (var row = 0; row < 4; row++)
    for (var i2 = 0; i2 < 7; i2++) {
      var gx = -15.5 + i2 * 1.35, gz = 9.5 + row * 1.5;
      sph(g, 0.55, gx, 0, gz, C.soil, 1, 0.32, 1);
      cone(g, 0.34, 0.85 + r() * 0.4, 7, gx, 0.55, gz,
        row % 2 ? C.crop : C.grass);
    }
  firePit(g, 0.5, 1.5, 'villagefire');
  woodPile(g, 3.4, 2.6, 0.3, 'vwood');
  /* raised storage platform (everyday food storage, generic) */
  var plat = new THREE.Group(); plat.position.set(-5.5, 0, -11.5);
  plat.rotation.y = 0.4; g.add(plat);
  [[-1, -0.7], [1, -0.7], [-1, 0.7], [1, 0.7]].forEach(function (p) {
    cyl(plat, 0.07, 0.09, 1.9, 7, p[0], 0.95, p[1], C.cedar);
  });
  box(plat, 2.5, 0.12, 1.9, 0, 1.92, 0, C.cedar);
  cyl(plat, 0.34, 0.27, 0.55, 11, -0.6, 2.26, 0.2, C.bark);
  cyl(plat, 0.3, 0.24, 0.48, 11, 0.35, 2.22, -0.3, C.bark);
  box(plat, 0.85, 0.4, 0.6, 0.75, 2.18, 0.42, C.bale);
  g.userData.sensitivity =
    'Living history. Composite only; no sacred/ceremonial content; ' +
    'consult Aamjiwnaang / Saginaw Chippewa before detailed or ' +
    'site-specific treatment.';
  return g;
}

/* ================= French ribbon farm (hint) =================
   Documented pattern (Detroit/St. Clair corridor): long narrow
   lots, 2-4 arpents wide (~117-235 m; 1 arpent ~58.5 m) by
   usually 40 arpents deep (~2.3 km), river frontage at one end.
   A full lot cannot be a prop, so this is a TRUNCATED frontage
   hint (~64 x 150 m shown) with fence/crop lines running back;
   userData carries the true dimensions. Local Port Huron lots
   are not individually documented in the sources found — label
   stays "pattern hint", never a named family's farm. */
function frenchRibbonFarm(opts) {
  opts = opts || {};
  var g = grp('frenchRibbonFarm',
    'French ribbon farm — truncated frontage hint of the ' +
    'documented long-lot pattern (true lot far deeper)',
    'documented regional pattern; this example generic/truncated',
    [1700, 1850], true);
  var W = 64, D = 150; /* shown segment only */
  /* crop strips running back from the river frontage (+Z = river) */
  var strips = [0x8a9a4a, 0xa89a58, 0x7d8f52, 0x9a8a5c, 0x86985e,
    0xb0a068];
  strips.forEach(function (c, i) {
    box(g, W / strips.length - 0.7, 0.09, D - 26,
      -W / 2 + (i + 0.5) * W / strips.length, 0.045, -12, c);
  });
  /* split-rail fence lines marking the narrow lot boundaries */
  [-W / 2, -W / 6, W / 6, W / 2].forEach(function (x) {
    for (var z = D / 2 - 4; z > -D / 2 + 2; z -= 6.4) {
      box(g, 0.16, 1.05, 0.16, x, 0.52, z, C.logDark);
      box(g, 0.09, 0.13, 6.5, x, 0.88, z - 3.2, C.log, 0, 0.03);
      box(g, 0.09, 0.13, 6.5, x, 0.5, z - 3.2, C.logPale, 0, -0.03);
    }
  });
  /* habitation near the frontage: horizontal-log house, steep
     roof, gallery hint; barn behind; orchard rows */
  var house = logBuilding(g, 11, 7.5, 3.1, -9, D / 2 - 17, 0,
    { windows: 3, roofH: 3.6, roofC: C.roofDark });
  box(house, 11.4, 0.14, 2.0, 0, 2.62, 4.55, C.roofShake, 0, 0.24);
  [[-4.8], [0], [4.8]].forEach(function (p) {
    cyl(house, 0.08, 0.08, 2.5, 7, p[0], 1.25, 5.35, C.logDark);
  });
  logBuilding(g, 13, 8.5, 4.0, 13, D / 2 - 30, 0.06,
    { windows: 1, chimney: false, roofH: 3.4 });
  var r = rng(opts.seed || 'ribbon');
  for (var i2 = 0; i2 < 14; i2++) {
    var t = oldGrowthTree({ species: 'maple', seed: 'orchard' + i2,
      scale: 0.42 + r() * 0.1 });
    t.position.set(16 + (i2 % 2) * 7.5, 0, D / 2 - 46 - Math.floor(i2 / 2) * 8);
    g.add(t);
  }
  /* river frontage: landing path, small dock, canoe */
  box(g, 2.4, 0.08, 16, -9, 0.04, D / 2 - 5, 0x9c8a66);
  box(g, 2.0, 0.22, 7, -9, 0.32, D / 2 + 2.5, C.board);
  [[-9.8, D / 2 + 5], [-8.2, D / 2 + 5]].forEach(function (p) {
    cyl(g, 0.11, 0.11, 1.1, 7, p[0], 0.1, p[1], C.logDark);
  });
  var canoe = birchbarkCanoe({ lengthM: 5.6 });
  canoe.position.set(-5.6, 0.18, D / 2 + 1.5);
  canoe.rotation.y = 1.35; g.add(canoe);
  woodPile(g, -16.5, D / 2 - 13, 0.2, 'ribbonwood');
  g.userData.dimsM = 'shown ~64 x 150 m truncated; documented lots ' +
    '2-4 arpents (~117-235 m) wide x ~40 arpents (~2.3 km) deep';
  return g;
}

/* ================= Fur trade post (generic) =================
   Documented anchors: Fort St. Joseph (Fort Duluth) stood near
   the St. Clair River head 1686-88 and was burned, not rebuilt;
   Sarnia began as a fur trading post; voyageurs/coureurs des bois
   worked the river through the 18th century, beaver demand high
   to the 1830s. No plan of any local post survives in the sources
   found, so this is a generic small post (palisade, storehouse,
   trader's house, bales, canoe landing) — it must never be
   labeled as a reconstruction of Fort St. Joseph itself. */
function furTradePost(opts) {
  opts = opts || {};
  var g = grp('furTradePost',
    'Fur trade post — generic reconstruction (not Fort St. Joseph, ' +
    'whose form is undocumented in sources found)',
    'documented activity/anchors; building forms generic',
    [1686, 1840], true);
  var r = rng(opts.seed || 'furpost');
  var W = 34, D = 30, hw = W / 2, hd = D / 2;
  cyl(g, 21, 22, 0.06, 22, 0, 0.03, 0, 0x8f7f5e);
  /* palisade with river-side gate (+Z) */
  stockadeRun(g, -hw, -hd, hw, -hd, 3.3, r);
  stockadeRun(g, hw, -hd, hw, hd, 3.3, r);
  stockadeRun(g, hw, hd, 2.6, hd, 3.3, r);
  stockadeRun(g, -2.6, hd, -hw, hd, 3.3, r);
  stockadeRun(g, -hw, hd, -hw, -hd, 3.3, r);
  box(g, 0.14, 2.9, 5.0, -2.55, 1.45, hd, C.logDark, Math.PI / 2);
  /* storehouse (long, few windows), trader's house, shed */
  logBuilding(g, 17, 7.5, 3.6, 0, -hd + 6.2, 0,
    { windows: 2, roofH: 3.0 });
  logBuilding(g, 10.5, 7, 3.1, -hw + 7.5, 2, Math.PI / 2,
    { windows: 3, roofH: 3.3 });
  logBuilding(g, 11, 6, 2.9, hw - 7, 4.5, -Math.PI / 2,
    { windows: 1, chimney: false });
  /* trade bales + barrels by the storehouse door */
  [[-4.5, -hd + 11.5], [-3.2, -hd + 11.8], [-3.9, -hd + 11.6],
   [4.8, -hd + 11.4]].forEach(function (p, i) {
    box(g, 1.05, 0.62, 0.72, p[0], i === 2 ? 0.95 : 0.32, p[1],
      C.bale, r() * 0.5);
    box(g, 1.09, 0.1, 0.76, p[0], i === 2 ? 0.95 : 0.32, p[1],
      C.logDark, r() * 0.5);
  });
  [[6.4, -hd + 11.2], [7.3, -hd + 11.7], [6.8, -hd + 10.4]]
    .forEach(function (p) {
      cyl(g, 0.34, 0.34, 0.92, 12, p[0], 0.46, p[1], C.log);
      cyl(g, 0.36, 0.36, 0.08, 12, p[0], 0.72, p[1], C.iron);
      cyl(g, 0.36, 0.36, 0.08, 12, p[0], 0.2, p[1], C.iron);
    });
  firePit(g, 2.5, 3.5, 'furfire');
  woodPile(g, -hw + 4.5, 9.5, 0.9, 'furwood');
  /* landing outside the gate: dock + canoes (trade was by water) */
  box(g, 2.6, 0.22, 8.5, 0, 0.34, hd + 4.6, C.board);
  [[-1, hd + 8], [1, hd + 8], [-1, hd + 3], [1, hd + 3]]
    .forEach(function (p) {
      cyl(g, 0.12, 0.12, 1.2, 7, p[0], 0.1, p[1], C.logDark);
    });
  [[-4.6, hd + 4.2, 1.5, 6.4], [4.8, hd + 3.4, 1.62, 4.9]]
    .forEach(function (p) {
      var canoe = birchbarkCanoe({ lengthM: p[3] });
      canoe.position.set(p[0], 0.16, p[1]); canoe.rotation.y = p[2];
      g.add(canoe);
    });
  if (opts.interpretiveSigns)
    sign(g, 'FUR TRADE POST · RECONSTRUCTION', 4.8, 0.85, 4.6, 1.5,
      hd + 1.6, 0);
  return g;
}

/* ================= Nipissing shoreline / beach ridge =================
   Documented: Nipissing stage highstand peaked ~4,500 cal yr BP,
   Port Huron outlet water level ~183.3 m IGLD85, shoreline then
   ~1.5 km inland of the modern shore; the big sand ridge runs
   through Lakeside Cemetery into Port Huron near the Blue Water
   Bridges, ~500 ft (152 m) wide, 10-15 ft (3-4.6 m) high, with
   smaller ridges + muck swales toward Fort Gratiot/Burtchville.
   This builder is one ridge SEGMENT (120 m) + swale + cobbles +
   grass, plus an optional modern interpretive marker.
   SENSITIVITY: the ridge is also a documented burial landscape
   in published sources — this builder renders the GEOLOGY only:
   no mounds, no graves, no markers of burial places, ever. */
function nipissingShoreline(opts) {
  opts = opts || {};
  var mode = opts.mode || 'marker'; /* marker | landscape */
  var g = grp('nipissingShoreline',
    'Ancient Nipissing shoreline / beach ridge segment ' +
    '(c. 4,500 BP) — geology only, estimated alignment',
    'documented ridge system/dimensions; segment alignment estimated',
    [-4500, 2026], true);
  var r = rng(opts.seed || 'nipissing');
  var LEN = 120, WID = 34, NX = 48, NZ = 14, pos = [], idx = [];
  for (var i = 0; i <= NX; i++)
    for (var j = 0; j <= NZ; j++) {
      var x = (i / NX - 0.5) * LEN, z = (j / NZ - 0.5) * WID;
      var ridge = 3.9 * Math.exp(-Math.pow((z + 4) / 8.5, 2));
      var lip = 0.7 * Math.exp(-Math.pow((z - 6.5) / 2.6, 2));
      var y = ridge + lip + (r() - 0.5) * 0.16 +
        Math.sin(x * 0.11) * 0.22 * Math.exp(-Math.abs(z) / 12);
      pos.push(x, Math.max(0.02, y), z);
    }
  for (var a = 0; a < NX; a++) for (var b = 0; b < NZ; b++) {
    var p0 = a * (NZ + 1) + b, q0 = p0 + NZ + 1;
    idx.push(p0, p0 + 1, q0, q0, p0 + 1, q0 + 1);
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position',
    new THREE.BufferAttribute(new Float32Array(pos), 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  var ridgeMesh = add(g, geo, mat(C.sand), 0, 0, 0);
  ridgeMesh.receiveShadow = true;
  /* swale: wet muck strip on the landward (-Z) side */
  box(g, LEN, 0.14, 9, 0, 0.07, -WID / 2 - 3.5, 0x4c4632);
  box(g, LEN * 0.92, 0.1, 4.6, 0, 0.13, -WID / 2 - 3.2, C.water);
  /* cobble lag along the old waterline (+Z toe) */
  var cob = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.22, 7, 6), mat(C.stone), 130);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
    e = new THREE.Euler();
  for (var ci = 0; ci < 130; ci++) {
    var cx = (r() - 0.5) * LEN, cz = 8.5 + r() * 6;
    var cy = 3.9 * Math.exp(-Math.pow((cz + 4) / 8.5, 2)) + 0.1;
    e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e);
    var s = 0.5 + r() * 1.3;
    m4.compose(new THREE.Vector3(cx, cy, cz), q,
      new THREE.Vector3(s, s * 0.62, s));
    cob.setMatrixAt(ci, m4);
  }
  cob.castShadow = true; cob.receiveShadow = true; g.add(cob);
  /* dune grass tufts on the crest */
  var grass = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.34, 0.85, 6), mat(C.grass), 170);
  for (var gi = 0; gi < 170; gi++) {
    var gx = (r() - 0.5) * LEN, gz = -9 + r() * 15;
    var gy = 3.9 * Math.exp(-Math.pow((gz + 4) / 8.5, 2)) + 0.34;
    e.set((r() - 0.5) * 0.35, r() * 3, (r() - 0.5) * 0.35);
    q.setFromEuler(e);
    var gs = 0.7 + r() * 0.9;
    m4.compose(new THREE.Vector3(gx, gy, gz), q,
      new THREE.Vector3(gs, gs, gs));
    grass.setMatrixAt(gi, m4);
  }
  grass.castShadow = true; g.add(grass);
  /* pines root in sand (documented: white pine on sandy ridges) */
  [[-38, -5], [-14, -6.5], [18, -4.5], [42, -6]].forEach(
    function (p, i2) {
      var pine = oldGrowthTree({ species: 'pine',
        seed: 'ridgepine' + i2, scale: 0.62 + r() * 0.2 });
      pine.position.set(p[0], 3.55, p[1]); g.add(pine);
    });
  if (mode === 'marker') {
    /* modern interpretive marker — a present-day prop, era-gate
       it to modern years; landscape mode omits it for deep time */
    var mk = new THREE.Group(); mk.position.set(0, 3.95, -3.2);
    mk.rotation.y = 0.12; g.add(mk);
    cyl(mk, 0.07, 0.09, 1.15, 8, -1.15, 0.55, 0, C.logDark);
    cyl(mk, 0.07, 0.09, 1.15, 8, 1.15, 0.55, 0, C.logDark);
    sign(mk, 'ANCIENT SHORELINE · c. 4,500 YEARS AGO', 3.4, 0.62,
      0, 1.32, 0, 0);
    sign(mk, 'Nipissing stage beach ridge — estimated alignment',
      3.4, 0.44, 0, 0.78, 0, 0, '#d8d0ba', '#3a352c');
  }
  g.userData.sensitivity =
    'Geology only. No burial geometry or pinpointing of any kind.';
  return g;
}

/* ================= Old-growth trees =================
   Documented context: pre-settlement St. Clair County heavy
   timber — white pine / oak / beech / maple / elm / basswood;
   pine on sand, oak/hardwood on heavier soils; 1883 county
   history: full-grown pine 90-160 ft (27-49 m), avg ~125 ft,
   log diameter avg 30 in, branches on the top third. Landmark
   oaks: Pine Grove Park northern red oak girth 20\'6" (6.25 m,
   dia ~2.0 m), age est. ~317 yr; Court St oak oral history
   (400 yr claim, uncorroborated) — see research-landmark-trees.
   Variants are scatter/hero props, seeded, not specific trees
   unless the integrator labels them so. */
function oldGrowthTree(opts) {
  opts = opts || {};
  var species = opts.species || 'pine'; /* pine | oak | maple */
  var g = grp('oldGrowth' + species[0].toUpperCase() + species.slice(1),
    'Old-growth ' + species + ' — seeded variant',
    'documented species/size ranges; individual form seeded',
    [1600, 2026], true);
  var r = rng(opts.seed || ('tree' + species));
  var sc = opts.scale || 1;
  var i, a;
  if (species === 'pine') {
    var H = (36 + r() * 9) * sc;             /* 118-148 ft */
    var trunkR = (0.42 + r() * 0.22) * sc;   /* dia 0.84-1.28 m */
    cyl(g, trunkR * 0.34, trunkR, H * 0.94, 10, 0, H * 0.47, 0,
      C.trunkPine);
    sph(g, trunkR * 1.5, 0, 0.22, 0, C.trunkPine, 1, 0.42, 1);
    /* branches only on the top third (1883 description) */
    var tiers = 6;
    for (i = 0; i < tiers; i++) {
      var f = i / (tiers - 1);
      var y = H * (0.64 + f * 0.3);
      var spread = (4.6 - f * 3.1) * sc * (0.85 + r() * 0.3);
      var nb = 4 + Math.floor(r() * 3);
      for (var b = 0; b < nb; b++) {
        a = b / nb * Math.PI * 2 + r() * 0.7 + i * 0.8;
        var ex = Math.cos(a) * spread, ez = Math.sin(a) * spread;
        limb(g, 0, y, 0, ex, y + spread * 0.16, ez,
          0.09 * sc, C.trunkPine);
        sph(g, spread * 0.52, ex * 0.92, y + spread * 0.24, ez * 0.92,
          i % 2 ? C.pine : C.pineLight, 1, 0.42, 1);
      }
    }
    sph(g, 1.5 * sc, 0, H + 0.4 * sc, 0, C.pineLight, 1, 0.72, 1);
    g.userData.dimsM = 'h ~' + H.toFixed(0) + ' m, trunk dia ~' +
      (trunkR * 2).toFixed(2) + ' m';
  } else {
    var isOak = species === 'oak';
    var H2 = (isOak ? 21 + r() * 6 : 19 + r() * 5) * sc;
    var tr2 = (isOak ? 0.62 + r() * 0.38 : 0.4 + r() * 0.2) * sc;
    var lean = (r() - 0.5) * 0.05;
    var trunk = cyl(g, tr2 * 0.55, tr2, H2 * 0.52, 11, 0,
      H2 * 0.26, 0, C.trunk);
    trunk.rotation.z = lean;
    sph(g, tr2 * 1.55, 0, 0.3, 0, C.trunk, 1, 0.4, 1);
    var crownC = isOak ? C.oak : C.maple;
    var crownL = isOak ? C.oakLight : 0x6b8c4e;
    var limbs = isOak ? 6 : 5;
    for (i = 0; i < limbs; i++) {
      a = i / limbs * Math.PI * 2 + r() * 0.8;
      var reach = (isOak ? 6.4 : 4.6) * sc * (0.8 + r() * 0.45);
      var sy = H2 * (0.42 + r() * 0.14);
      var ey = H2 * (0.78 + r() * 0.2);
      var mx = Math.cos(a) * reach * 0.55, mz = Math.sin(a) * reach * 0.55;
      limb(g, 0, sy, 0, mx, (sy + ey) / 2, mz, tr2 * 0.42, C.trunk);
      limb(g, mx, (sy + ey) / 2, mz, Math.cos(a) * reach, ey,
        Math.sin(a) * reach, tr2 * 0.2, C.trunk);
      sph(g, reach * 0.52, Math.cos(a) * reach * 0.94, ey + reach * 0.14,
        Math.sin(a) * reach * 0.94, i % 2 ? crownC : crownL,
        1, 0.74, 1);
      sph(g, reach * 0.36, mx, (sy + ey) / 2 + reach * 0.3, mz,
        crownL, 1, 0.7, 1);
    }
    sph(g, (isOak ? 4.6 : 3.6) * sc, 0, H2 * 1.02, 0, crownC,
      1, 0.78, 1);
    g.userData.dimsM = 'h ~' + H2.toFixed(0) + ' m, trunk dia ~' +
      (tr2 * 2).toFixed(2) + ' m' +
      (isOak ? ' (landmark-oak class at scale ~1.4)' : '');
  }
  return g;
}
function oldGrowthPine(opts) {
  opts = opts || {}; opts.species = 'pine'; return oldGrowthTree(opts);
}
function oldGrowthOak(opts) {
  opts = opts || {}; opts.species = 'oak'; return oldGrowthTree(opts);
}
function oldGrowthMaple(opts) {
  opts = opts || {}; opts.species = 'maple'; return oldGrowthTree(opts);
}

/* ================= era gates + placement notes =================
   Slider floor is 1850 today. `slider` = years visible inside the
   current slider if the integrator era-gates on this table;
   `era` = the builder's full documented/prepared range for a
   future pre-1850 extension. Living-history builders are NOT
   gated off in the present by this table — their era range marks
   the reconstruction scene, not the people's existence. */
var ERA_GATES = {
  fortGratiot:      { era: [1814, 1879], slider: [1850, 1879],
    confidence: 'documented outline/dates; interior estimated' },
  wigwam:           { era: [1600, 1900], slider: null,
    confidence: 'documented form; generic example' },
  birchbarkCanoe:   { era: [1600, 1950], slider: null,
    confidence: 'documented form; generic example' },
  fishDryingRack:   { era: [1600, 1950], slider: null,
    confidence: 'documented practice; generic example' },
  sugarBush:        { era: [1600, 2026], slider: null,
    confidence: 'documented practice; living tradition, seasonal' },
  ojibweVillage:    { era: [1600, 1850], slider: null,
    confidence: 'composite; consultation before site placement' },
  frenchRibbonFarm: { era: [1700, 1850], slider: null,
    confidence: 'documented pattern; truncated generic hint' },
  furTradePost:     { era: [1686, 1840], slider: null,
    confidence: 'documented anchors; generic forms' },
  nipissingShoreline: { era: [-4500, 2026], slider: [1850, 2026],
    confidence: 'documented ridge system; alignment estimated; ' +
      'marker mode is a modern prop — landscape mode for deep time' },
  oldGrowthPine:    { era: [1600, 2026], slider: [1850, 2026],
    confidence: 'documented size ranges; thinning with logging/' +
      'settlement is an integrator density decision' },
  oldGrowthOak:     { era: [1600, 2026], slider: [1850, 2026],
    confidence: 'documented size ranges; landmark oaks separate' },
  oldGrowthMaple:   { era: [1600, 2026], slider: [1850, 2026],
    confidence: 'documented species mix; seeded form' }
};
var PLACEMENT_NOTES = {
  convention: 'Group at origin, ground y=0, metres, +Z south/front, ' +
    '+X east. Local map coords below are integrator estimates to ' +
    'verify against aerial/marker before shipping; suppress generic ' +
    'footprints and trees under each model in-era.',
  fortGratiot: 'South of Fort Gratiot Light (teleport 2180,-640) on ' +
    'the river hill, long axis roughly NNW-SSE along the shore: ' +
    'suggested centre ~(2080,-400), rotation.y ~ -0.1, VERIFY ' +
    'against the state marker / museum plan — the National ' +
    'Register boundary record is restricted in open sources. ' +
    'Era-visible inside the current slider 1850-1879 (rebuilt ' +
    'phase); absent 1880+ (auctioned) and pre-1814. The surviving ' +
    'hospital/officers-quarters buildings now at Lighthouse Park ' +
    'are a separate modern placement, not part of this builder.',
  ojibweVillage: 'NO fixed coordinates, by design. Interpretive ' +
    'composite only. Do not place it on or near any known burial ' +
    'area or claimed archaeological site. Site-specific placement, ' +
    'naming, language text, or added detail requires tribal ' +
    'consultation first (see consultation). If the maintainer wants a ' +
    'scene before consultation, keep it clearly labeled ' +
    '"reconstruction — composite" in a generic shoreline clearing ' +
    'away from sensitive areas, and keep the label attached.',
  wigwamCanoeRackSugarBush: 'Everyday-life props for the village ' +
    'composite or standalone interpretive scenes; same labeling ' +
    'and consultation rules. Sugar bush is seasonal (late ' +
    'winter/early spring) and a living tradition — present-day ' +
    'placement is legitimate with modern context, not as a relic.',
  frenchRibbonFarm: 'Generic river-frontage hint: place with +Z ' +
    'toward the water along the St. Clair River south of Port ' +
    'Huron or on the Sarnia shore, lot lines running inland. ' +
    'Shown segment is truncated; do not label with a family name.',
  furTradePost: 'Generic small post near a river landing. Do NOT ' +
    'label it Fort St. Joseph (1686-88): that fort\'s form and ' +
    'exact footprint are undocumented in sources found. A text ' +
    'label noting the documented 1686-88 post in the general ' +
    'area is the honest treatment.',
  nipissingShoreline: 'Ridge segment along the documented big-ridge ' +
    'alignment (Lakeside Cemetery into Port Huron near the Blue ' +
    'Water Bridges; existing teleport "Ancient beach ridge" ' +
    '1880,-1600), crest roughly N-S, swale on the landward side: ' +
    'rotation.y ~ Math.PI/2 with swale west. Alignment estimated; ' +
    'much of the ridge was sand-mined/developed, so fade or break ' +
    'segments in modern eras. Marker mode modern only.',
  oldGrowthTrees: 'Scatter by documented soil rule: pine on sand ' +
    '(ridge, Pine Grove/Fort Gratiot groves), oak/maple/beech on ' +
    'heavier soils, thinning as settlement/logging advance ' +
    '(integrator density by era). Landmark oaks (Court St oral ' +
    'history, Pine Grove documented) keep their existing hero ' +
    'treatment and labels — these variants are not substitutes.',
  burialGroundsAcknowledgment: 'ACKNOWLEDGMENT ONLY — text, no ' +
    'geometry, no pinpoint, no spectacle. Published accounts ' +
    'record Indigenous burial grounds in the general Water ' +
    'Street / federal building area and along the ancient beach ' +
    'ridge north of Port Huron; a mound there was destroyed in ' +
    'the 1870s for Customs House construction. Nineteenth-century ' +
    'mapping found at least 25 burial mounds within the present ' +
    'city limits. Tradition and descendant-historian accounts ' +
    'differ on the resting place of Young Gull (Kioscance); ' +
    'present both, claim neither. Ojibwe/Anishinaabe people — ' +
    'including Aamjiwnaang First Nation across the river — are ' +
    'living communities, not a vanished past. This acknowledgment ' +
    'is the whole treatment until tribal consultation says ' +
    'otherwise.',
  consultation: 'Before any detailed, named, site-specific, or ' +
    'language-bearing Indigenous treatment — and before placing ' +
    'the village composite at a specific location — consult ' +
    'Aamjiwnaang First Nation (Sarnia) and/or the Saginaw ' +
    'Chippewa Indian Tribe, and follow their guidance on what ' +
    'should be shown, named, or left alone. Until then: generic ' +
    'forms, honest "reconstruction/composite" labels, documented ' +
    'sources only, no sacred or ceremonial content, burial ' +
    'grounds acknowledgment-only.'
};

window.PHTMDeepHistory = {
  builders: {
    fortGratiot: fortGratiot,
    wigwam: wigwam,
    birchbarkCanoe: birchbarkCanoe,
    fishDryingRack: fishDryingRack,
    sugarBush: sugarBush,
    ojibweVillage: ojibweVillage,
    frenchRibbonFarm: frenchRibbonFarm,
    furTradePost: furTradePost,
    nipissingShoreline: nipissingShoreline,
    oldGrowthPine: oldGrowthPine,
    oldGrowthOak: oldGrowthOak,
    oldGrowthMaple: oldGrowthMaple
  },
  placementNotes: PLACEMENT_NOTES,
  eraGates: ERA_GATES
};
})();
