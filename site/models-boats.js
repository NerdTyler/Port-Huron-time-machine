/* Port Huron Time Machine — boat models, category 3/10 (the maintainer ranked 2026-12-24).
   Original procedural geometry; no logos, no vessel names, no traced imagery.
   Research/era gates: research-models-boats.md. CC0/MIT asset intent (the maintainer law).

   CONVENTION (differs from traffic.js's current +X-bow silhouettes):
     THREE.Group origin at the WATERLINE (y=0), centreline x=0, midships z=0.
     +Z = BOW, -Z = stern, metres. Right-handed coords => port = +X (red),
     starboard = -X (green). Heading: group.rotation.y = Math.atan2(tx, tz)
     for a unit heading (tx,tz). Draft extends below y=0; place group at the
     water surface height. opts: {year, seed, lengthM, hullColor, sailsUp,
     cargo, wakeMesh}. Builders always build the requested form; eraFleet()
     carries the era gating, and each group stamps userData.eraValid.
   Metadata per group (userData): kind, label, lengthM, beamM, draftM,
     freeboardM, era{from,to,note}, eraValid, navLights{port,starboard,
     stern,masthead} as [x,y,z], wake{sternAnchor,bowAnchor,beamM,
     suggestedLengthM,halfAngleDeg,propWashWidthM}, triCount, meshCount.
     Nav-light meshes live in group.userData.nav (visible=false; integrator
     shows at dark, same contract as traffic.js). opts.wakeMesh adds a faint
     wake plane behind the stern as userData.wakeMesh. */
(function () {
'use strict';

/* ---------- materials / primitives ---------- */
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
/* cylinder strut between two points (masts, booms, rails, stays-as-solid) */
function tube(g, a, b, r, c) {
  var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  var len = Math.hypot(dx, dy, dz); if (len < 1e-6) return null;
  var m = add(g, new THREE.CylinderGeometry(r, r, len, 6, 1, true), mat(c),
    (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return m;
}
/* rigging: array of [a,b] point pairs -> one LineSegments */
function rig(g, pairs, c) {
  var pos = [];
  pairs.forEach(function (p) { pos.push(p[0][0], p[0][1], p[0][2], p[1][0], p[1][1], p[1][2]); });
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  var l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: c || 0x2a2e30, transparent: true, opacity: 0.85 }));
  g.add(l); return l;
}
function rng(seed) { var s = (seed == null ? 7 : seed) >>> 0 || 7; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function pick(r, arr) { return arr[Math.floor(r() * arr.length) % arr.length]; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

/* ---------- lofted hull (not a box) ----------
   Stations stern(t=0) -> bow(t=1). Section: port deck edge (+X) down around
   the keel to starboard deck edge. o: L,B,freeboard F,draft D, sternW
   (transom width factor; ~0 = double-ender), bowStart/bowPow (bow taper),
   bilge (section fullness low down), sheerBow/sheerStern (deck rise),
   sternKeelRise (0..1, canoe/cruiser stern), flat (barge sections),
   open (no deck cap: canoe/rowboat), stations. */
function hullStations(o) {
  var N = o.stations || 15, out = [];
  for (var i = 0; i < N; i++) {
    var t = i / (N - 1), z = (t - 0.5) * o.L;
    var f = 1;
    if (t < 0.22) f = lerp(o.sternW == null ? 0.8 : o.sternW, 1, smooth(t / 0.22));
    var bs = o.bowStart == null ? 0.66 : o.bowStart;
    if (t > bs) { var bt = (t - bs) / (1 - bs); f *= Math.pow(Math.max(0, 1 - bt * bt), o.bowPow == null ? 0.62 : o.bowPow); }
    var hw = Math.max(0.015, o.B / 2 * f);
    var deckY = o.F + (o.sheerStern || 0) * Math.pow(1 - t, 3) + (o.sheerBow || 0) * Math.pow(Math.max(0, (t - 0.62) / 0.38), 2);
    var keelY = -o.D;
    if (t > 0.84) keelY = lerp(keelY, o.F * 0.62, Math.pow((t - 0.84) / 0.16, 2.2)); /* raked stem */
    if (o.sternKeelRise && t < 0.2) keelY = lerp(lerp(-o.D, o.F * 0.5, o.sternKeelRise), keelY, smooth(t / 0.2));
    var bilge = o.bilge == null ? 0.72 : o.bilge;
    var y1 = lerp(deckY, keelY, o.flat ? 0.72 : 0.45), y2 = lerp(deckY, keelY, o.flat ? 0.94 : 0.82);
    var pts = [[hw, deckY], [hw * (o.flat ? 1 : 0.99), y1], [hw * bilge, y2], [0, keelY],
               [-hw * bilge, y2], [-hw * (o.flat ? 1 : 0.99), y1], [-hw, deckY]];
    out.push({ t: t, z: z, hw: hw, deckY: deckY, keelY: keelY, pts: pts });
  }
  return out;
}
function triPush(pos, a, b, c) { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
function hullMesh(g, o, hullC, deckC) {
  var st = hullStations(o), pos = [], dpos = [], i, j;
  for (i = 0; i < st.length - 1; i++) {
    for (j = 0; j < 6; j++) {
      var a = [st[i].pts[j][0], st[i].pts[j][1], st[i].z], b = [st[i + 1].pts[j][0], st[i + 1].pts[j][1], st[i + 1].z];
      var c = [st[i + 1].pts[j + 1][0], st[i + 1].pts[j + 1][1], st[i + 1].z], d = [st[i].pts[j + 1][0], st[i].pts[j + 1][1], st[i].z];
      triPush(pos, a, b, d); triPush(pos, b, c, d);
    }
    if (!o.open) { /* deck with slight camber, port -> centre -> starboard */
      var cam = Math.min(0.22, o.B * 0.012);
      var p0 = [st[i].hw, st[i].deckY, st[i].z], p1 = [st[i + 1].hw, st[i + 1].deckY, st[i + 1].z];
      var m0 = [0, st[i].deckY + cam, st[i].z], m1 = [0, st[i + 1].deckY + cam, st[i + 1].z];
      var s0 = [-st[i].hw, st[i].deckY, st[i].z], s1 = [-st[i + 1].hw, st[i + 1].deckY, st[i + 1].z];
      triPush(dpos, p0, m0, p1); triPush(dpos, p1, m0, m1);
      triPush(dpos, m0, s0, m1); triPush(dpos, m1, s0, s1);
    }
  }
  if ((o.sternW == null ? 0.8 : o.sternW) > 0.14) { /* transom cap, outward -Z */
    var s = st[0], ctr = [0, (s.deckY + s.keelY) / 2, s.z];
    for (j = 0; j < 6; j++) triPush(pos, ctr,
      [s.pts[j][0], s.pts[j][1], s.z], [s.pts[j + 1][0], s.pts[j + 1][1], s.z]);
  }
  function mk(p, col) {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, mat(col, 0.8)); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  }
  var hull = mk(pos, hullC);
  if (dpos.length) mk(dpos, deckC == null ? 0x6b6257 : deckC);
  /* boot-top stripe: thin lofted band at the waterline, both sides */
  if (o.bootTop) {
    var bp = [];
    for (i = 0; i < st.length - 1; i++) [1, -1].forEach(function (sgn) {
      var a = [sgn * (st[i].hw + 0.03), 0.32, st[i].z], b = [sgn * (st[i + 1].hw + 0.03), 0.32, st[i + 1].z];
      var c = [sgn * (st[i + 1].hw + 0.03), -0.55, st[i + 1].z], d = [sgn * (st[i].hw + 0.03), -0.55, st[i].z];
      if (sgn > 0) { triPush(bp, a, b, d); triPush(bp, b, c, d); } else { triPush(bp, a, d, b); triPush(bp, b, d, c); }
    });
    mk(bp, o.bootTop);
  }
  return { hull: hull, stations: st };
}
/* bulwark strip following the sheer, both sides */
function bulwark(g, st, h, c) {
  var pos = [];
  for (var i = 0; i < st.length - 1; i++) [1, -1].forEach(function (sgn) {
    var a = [sgn * st[i].hw, st[i].deckY - 0.05, st[i].z], b = [sgn * st[i + 1].hw, st[i + 1].deckY - 0.05, st[i + 1].z];
    var cc = [sgn * st[i + 1].hw, st[i + 1].deckY + h, st[i + 1].z], d = [sgn * st[i].hw, st[i].deckY + h, st[i].z];
    if (sgn > 0) { triPush(pos, a, b, d); triPush(pos, b, cc, d); } else { triPush(pos, a, d, b); triPush(pos, b, d, cc); }
  });
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide }));
  m.castShadow = true; g.add(m); return m;
}
/* rail: stanchions + top tube along a straight run */
function rail(g, x, y0, z0, z1, h, c) {
  tube(g, [x, y0 + h, z0], [x, y0 + h, z1], 0.035, c || 0xd8d4c8);
  var n = Math.max(2, Math.round(Math.abs(z1 - z0) / 3));
  for (var i = 0; i <= n; i++) tube(g, [x, y0, z0 + (z1 - z0) * i / n], [x, y0 + h, z0 + (z1 - z0) * i / n], 0.03, c || 0xd8d4c8);
}
function winBand(g, w, h, d, x, y, z, c) { return box(g, w, h, d, x, y, z, c || 0x22303a); }
function stack(g, r, h, x, y, z, c, bandC, rake) {
  var s = cyl(g, r * 0.92, r, h, 12, x, y + h / 2, z, c, 0, rake || 0);
  cyl(g, r * 0.98, r * 0.98, h * 0.16, 12, x, y + h * 0.93, z - Math.sin(rake || 0) * h * 0.43, bandC || 0x1c1e20, 0, rake || 0);
  return s;
}
function lifeboat(g, x, y, z, ry) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  hullMesh(s, { L: 7.5, B: 2.4, F: 0.75, D: 0.55, sternW: 0.45, bowStart: 0.6, sheerBow: 0.3, sheerStern: 0.25, stations: 9 }, 0xe8e2d4, 0xc8bfa8);
  box(s, 2.0, 0.18, 5.6, 0, 0.95, 0, 0xb8a888);
  return s;
}
function hatchRow(g, z0, z1, y, w, n, c) {
  for (var i = 0; i < n; i++) {
    var z = lerp(z0, z1, n === 1 ? 0.5 : i / (n - 1)), d = (z1 - z0) / n * 0.82;
    box(g, w, 1.5, d, 0, y + 0.75, z, c);                 /* coaming */
    box(g, w * 0.96, 0.55, d * 0.94, 0, y + 1.75, z, 0x7d7468); /* hatch cover */
  }
}
function castle(g, w, floors, d, z, y0, c, winC) { /* stacked deckhouse with window bands */
  var fh = 2.7;
  for (var i = 0; i < floors; i++) {
    var ww = w * (1 - i * 0.06), dd = d * (1 - i * 0.08);
    box(g, ww, fh, dd, 0, y0 + fh * (i + 0.5), z, c);
    winBand(g, ww + 0.06, 0.85, dd * 0.9, 0, y0 + fh * (i + 0.68), z, winC);
  }
  box(g, w * 1.02, 0.28, d * 1.02, 0, y0 + fh * floors + 0.14, z, 0x4a4d4a);
  return y0 + fh * floors + 0.28;
}

/* ---------- finish: metadata, nav lights, wake anchor ---------- */
function finish(g, o, meta) {
  var L = meta.lengthM, B = meta.beamM;
  var nav = {
    port: meta.navPort || [B / 2, meta.freeboardM + 1.2, L * 0.32],
    starboard: meta.navStbd || [-B / 2, meta.freeboardM + 1.2, L * 0.32],
    stern: [0, meta.freeboardM + 1.0, -L / 2 + 0.3],
    masthead: meta.navMast || [0, meta.freeboardM + 6, L * 0.3]
  };
  var nl = new THREE.Group(); nl.name = 'navLights'; nl.visible = false;
  [[nav.port, 0xff2a22], [nav.starboard, 0x22dd55], [nav.stern, 0xfff2cc], [nav.masthead, 0xfff2cc]].forEach(function (e) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.09, L * 0.004), 8, 6),
      new THREE.MeshBasicMaterial({ color: e[1] }));
    m.position.set(e[0][0], e[0][1], e[0][2]); nl.add(m);
  });
  g.add(nl);
  var wake = {
    sternAnchor: [0, 0.06, -L / 2], bowAnchor: [0, 0.06, L / 2], beamM: B,
    suggestedLengthM: Math.round(clamp(L * 1.9, 9, 340)), halfAngleDeg: 19.5,
    propWashWidthM: Math.round(B * 0.55 * 10) / 10
  };
  if (o && o.wakeMesh) {
    var wm = new THREE.Mesh(new THREE.PlaneGeometry(B * 1.15, wake.suggestedLengthM),
      new THREE.MeshBasicMaterial({ color: 0xdff2f8, transparent: true, opacity: 0.22, depthWrite: false }));
    wm.rotation.x = -Math.PI / 2; wm.position.set(0, 0.07, -L / 2 - wake.suggestedLengthM / 2);
    wm.name = 'wake'; g.add(wm); g.userData.wakeMesh = wm;
  }
  var tris = 0, meshes = 0;
  g.traverse(function (m) {
    if (m.isMesh && m.geometry) {
      meshes++;
      var p = m.geometry.attributes && m.geometry.attributes.position;
      tris += m.geometry.index ? m.geometry.index.count / 3 : (p ? p.count / 3 : 0);
    }
  });
  var year = o && o.year;
  g.userData.kind = meta.kind; g.userData.label = meta.label;
  g.userData.lengthM = L; g.userData.beamM = B;
  g.userData.draftM = meta.draftM; g.userData.freeboardM = meta.freeboardM;
  g.userData.era = meta.era;
  g.userData.eraValid = year == null ? true : (year >= meta.era.from && year <= meta.era.to);
  g.userData.navLights = nav; g.userData.nav = nl;
  g.userData.wake = wake;
  g.userData.triCount = Math.round(tris); g.userData.meshCount = meshes;
  g.name = meta.kind;
  return g;
}
function opts(o) { o = o || {}; return { year: o.year == null ? 2026 : o.year, seed: o.seed, raw: o }; }

/* ---------- Great Lakes freighter: classic straight-decker ---------- */
function freighterStraightDecker(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var L = clamp(o && o.lengthM || (year < 1880 ? 82 : year < 1910 ? 150 : year < 1940 ? 190 : 214), 70, 260);
  var B = Math.round(L * 0.115 * 10) / 10, F = 5.2 + L * 0.008, D = 6.2 + L * 0.008;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || (year < 1880 ? 0x5a4230 : pick(r, [0x6e3a30, 0x74382c, 0x2e3236, 0x5e3430]));
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.72, bowStart: 0.72, bowPow: 0.7, bilge: 0.86, sheerBow: 1.6, sheerStern: 0.7, bootTop: 0x1e2124 }, hullC, 0x6b6257);
  bulwark(g, h.stations, 1.15, hullC);
  hatchRow(g, -L * 0.30, L * 0.30, F + 0.25, B * 0.72, Math.round(L / 13), 0x8a4a3a);
  /* classic laker: pilothouse forward, engines + stack aft, hatches between */
  var bowTop = castle(g, B * 0.8, 3, L * 0.085, L * 0.40, F + 0.4, 0xe8e2d4);
  box(g, B * 0.92, 2.6, L * 0.05, 0, bowTop + 1.3, L * 0.405, 0xf0eadc);       /* pilothouse, bridge wings */
  winBand(g, B * 0.94, 1.0, L * 0.052, 0, bowTop + 1.85, L * 0.405);
  var aftTop = castle(g, B * 0.82, 3, L * 0.09, -L * 0.415, F + 0.4, 0xe2dccb);
  stack(g, B * 0.11, L * 0.075, 0, aftTop - 2.5, -L * 0.445, pick(r, [0x22262a, 0x8a3a2c, 0x2c4a5e]), 0x14161a);
  tube(g, [0, bowTop + 2.6, L * 0.42], [0, bowTop + (year < 1900 ? 17 : 12), L * 0.42], 0.16, 0x3a3e42); /* fore mast */
  tube(g, [0, aftTop, -L * 0.39], [0, aftTop + 10, -L * 0.39], 0.15, 0x3a3e42);
  rig(g, [[[0, bowTop + 12, L * 0.42], [0, F + 2.2, L * 0.495]],
          [[0, bowTop + 12, L * 0.42], [B * 0.4, F + 1.4, L * 0.33]],
          [[0, bowTop + 12, L * 0.42], [-B * 0.4, F + 1.4, L * 0.33]],
          [[0, aftTop + 10, -L * 0.39], [0, F + 1.6, -L * 0.49]]]);
  if (year < 1890) { /* auxiliary sail-era spars on early bulk carriers */
    tube(g, [0, F + 2, 0], [0, F + 24, 0], 0.2, 0x5a4632);
    tube(g, [-B * 0.55, F + 19, 0], [B * 0.55, F + 19, 0], 0.09, 0x5a4632);
  }
  lifeboat(g, B * 0.34, aftTop + 0.4, -L * 0.40); lifeboat(g, -B * 0.34, aftTop + 0.4, -L * 0.40);
  box(g, B * 0.5, 1.4, 3.2, 0, F + 1.6, L * 0.465, 0x3c4044);                 /* windlass */
  cyl(g, 0.5, 0.5, 2.4, 8, B * 0.3, F + 1.2, L * 0.475, 0x2c2f33); cyl(g, 0.5, 0.5, 2.4, 8, -B * 0.3, F + 1.2, L * 0.475, 0x2c2f33);
  return finish(g, o, { kind: 'freighterStraightDecker', label: 'Great Lakes straight-deck freighter',
    lengthM: L, beamM: B, draftM: D, freeboardM: F,
    era: { from: 1869, to: 2026, note: 'pilothouse-forward laker from 1869; common to ~1980s, survivors after' },
    navMast: [0, bowTop + 12.4, L * 0.42] });
}

/* ---------- Great Lakes freighter: self-unloader (boom) ---------- */
function freighterSelfUnloader(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var L = clamp(o && o.lengthM || (year < 1950 ? 185 : year < 1972 ? 225 : 262), 150, 305);
  var B = Math.min(32, Math.round(L * 0.122 * 10) / 10), F = 6.4 + L * 0.006, D = 7.6 + L * 0.006;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || pick(r, [0x74382c, 0x6e3a30, 0x33383c, 0x274b63]);
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.78, bowStart: 0.74, bowPow: 0.72, bilge: 0.88, sheerBow: 1.8, sheerStern: 0.6, bootTop: 0x1e2124 }, hullC, 0x5f5a52);
  bulwark(g, h.stations, 1.2, hullC);
  sph(g, B * 0.16, 0, -D * 0.72, L * 0.485, hullC, 0.8, 0.9, 2.4);           /* bulbous bow */
  hatchRow(g, -L * 0.28, L * 0.34, F + 0.25, B * 0.74, Math.round(L / 14), 0x7d6a58);
  var modern = year >= 1970; /* post-1974: all accommodation aft */
  var houseZ = modern ? -L * 0.42 : L * 0.40;
  var top = castle(g, B * 0.84, modern ? 5 : 3, L * 0.075, houseZ, F + 0.4, 0xe9e5da);
  box(g, B * 0.94, 2.7, L * 0.042, 0, top + 1.35, houseZ + (modern ? L * 0.012 : 0), 0xf2eee2);
  winBand(g, B * 0.96, 1.05, L * 0.044, 0, top + 1.9, houseZ + (modern ? L * 0.012 : 0));
  if (!modern) castle(g, B * 0.8, 2, L * 0.07, -L * 0.42, F + 0.4, 0xe2dccb);
  stack(g, B * 0.10, L * 0.055, 0, top - 3, houseZ - L * 0.045, pick(r, [0x22262a, 0x8a3a2c]), 0x14161a);
  tube(g, [0, top + 2.7, houseZ], [0, top + 11, houseZ], 0.15, 0x3a3e42);
  box(g, 2.6, 0.35, 0.5, 0, top + 9.4, houseZ, 0xd8d4c8);                     /* radar bar */
  /* unloading boom, stowed raised over the deck, A-frame + falls */
  var boomBase = [0, F + 3.2, modern ? -L * 0.34 : -L * 0.30];
  var boomTip = [B * 0.10, F + L * 0.075, L * 0.30];
  tube(g, boomBase, boomTip, Math.max(0.55, B * 0.035), 0x9a8f7c);
  tube(g, [B * 0.30, F + 0.6, boomBase[2]], [0, F + 13, boomBase[2] - 2], 0.28, 0x6b6257);
  tube(g, [-B * 0.30, F + 0.6, boomBase[2]], [0, F + 13, boomBase[2] - 2], 0.28, 0x6b6257);
  rig(g, [[[0, F + 13, boomBase[2] - 2], boomTip],
          [[0, F + 13, boomBase[2] - 2], [0, F + 4, boomBase[2] - L * 0.08]],
          [[0, top + 11, houseZ], [0, F + 2.4, L * 0.49]]]);
  lifeboat(g, B * 0.36, top - 2.2, houseZ); lifeboat(g, -B * 0.36, top - 2.2, houseZ);
  box(g, B * 0.5, 1.5, 3.4, 0, F + 1.7, L * 0.462, 0x3c4044);
  return finish(g, o, { kind: 'freighterSelfUnloader', label: 'Great Lakes self-unloading freighter',
    lengthM: L, beamM: B, draftM: D, freeboardM: F,
    era: { from: 1902, to: 2026, note: 'first self-unloader conversion 1902; dominant after ~1970; 1000-footers from 1972 (lengthM up to 305)' },
    navMast: [0, top + 11.4, houseZ] });
}

/* ---------- sidewheel / paddle excursion steamer ---------- */
function sidewheelSteamer(o) {
  var q = opts(o), r = rng(q.seed);
  var L = clamp(o && o.lengthM || 92, 45, 100), B = L * 0.125, F = 2.6, D = 2.6;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || pick(r, [0x23282c, 0x2c3438, 0x3a2e28]);
  hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.42, bowStart: 0.62, bowPow: 0.55, bilge: 0.6, sheerBow: 1.1, sheerStern: 0.9, sternKeelRise: 0.45 }, hullC, 0x8a7a62);
  var guardW = B * 1.85; /* beam over guards — the paddle boxes define the silhouette */
  box(g, guardW, 0.5, L * 0.78, 0, F + 0.25, -L * 0.02, 0xe6e0d0);            /* guard deck */
  [1, -1].forEach(function (sgn) {                                            /* paddle wheels + housings */
    var wx = sgn * (guardW / 2 - 1.5), wz = -L * 0.04;
    var wheel = new THREE.Group(); wheel.position.set(wx, 1.5, wz); g.add(wheel);
    cyl(wheel, 3.5, 3.5, 0.35, 18, 0, 0, 0, 0x4a3a2c, 0, 0, Math.PI / 2);
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * Math.PI * 2;
      box(wheel, 2.4, 0.14, 1.1, 0, Math.sin(a) * 3.45, Math.cos(a) * 3.45, 0x6b543c, 0, -a, 0);
    }
    var house = cyl(g, 4.3, 4.3, 3.0, 16, wx, 2.6, wz, 0xf0eadc, 0, 0, Math.PI / 2);
    house.scale.set(1, 1, 1); box(g, 3.0, 3.4, 8.6, wx, 4.4, wz, 0xf0eadc);
    winBand(g, 3.06, 0.9, 6.4, wx, 5.2, wz, 0x8a6b3a);
  });
  var deckW = B * 1.45;
  box(g, deckW, 3.1, L * 0.72, 0, F + 2.0, -L * 0.03, 0xf4f0e4);              /* main saloon, glass band */
  winBand(g, deckW + 0.08, 1.5, L * 0.70, 0, F + 2.5, -L * 0.03, 0x7d6238);
  box(g, deckW * 0.94, 2.9, L * 0.62, 0, F + 5.0, -L * 0.05, 0xf4f0e4);       /* promenade deck */
  winBand(g, deckW * 0.94 + 0.08, 1.1, L * 0.60, 0, F + 5.5, -L * 0.05, 0x54626a);
  box(g, deckW * 0.8, 0.4, L * 0.56, 0, F + 6.65, -L * 0.05, 0xd9d2be);       /* hurricane deck */
  box(g, deckW * 0.42, 2.5, L * 0.10, 0, F + 8.0, L * 0.24, 0xf4f0e4);        /* pilothouse */
  winBand(g, deckW * 0.44, 0.95, L * 0.102, 0, F + 8.55, L * 0.24);
  stack(g, 1.15, 10.5, 0, F + 6.4, L * 0.10, 0x1c1e20, 0x8a3a2c, -0.05);
  stack(g, 1.15, 10.5, 0, F + 6.4, -L * 0.16, 0x1c1e20, 0x8a3a2c, -0.05);
  tube(g, [0, F + 6.8, L * 0.33], [0, F + 16.5, L * 0.33], 0.11, 0x5a4632);   /* fore mast */
  tube(g, [0, F + 6.8, -L * 0.32], [0, F + 14.5, -L * 0.32], 0.11, 0x5a4632);
  rig(g, [[[0, F + 16.5, L * 0.33], [0, F + 2.4, L * 0.495]],
          [[0, F + 16.5, L * 0.33], [guardW / 2, F + 3.4, L * 0.10]],
          [[0, F + 16.5, L * 0.33], [-guardW / 2, F + 3.4, L * 0.10]],
          [[0, F + 14.5, -L * 0.32], [0, F + 2.2, -L * 0.49]]]);
  rail(g, guardW / 2 - 0.15, F + 0.5, -L * 0.40, L * 0.36, 1.0);
  rail(g, -guardW / 2 + 0.15, F + 0.5, -L * 0.40, L * 0.36, 1.0);
  lifeboat(g, deckW * 0.30, F + 7.3, -L * 0.18); lifeboat(g, -deckW * 0.30, F + 7.3, -L * 0.18);
  return finish(g, o, { kind: 'sidewheelSteamer', label: 'Sidewheel excursion steamer',
    lengthM: L, beamM: Math.round(guardW * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1850, to: 1948, note: 'St. Clair River excursion era; the big Detroit–Port Huron sidewheeler ran 1900–1936' },
    navPort: [guardW / 2, F + 3.6, L * 0.30], navStbd: [-guardW / 2, F + 3.6, L * 0.30],
    navMast: [0, F + 16.8, L * 0.33] });
}

/* ---------- cross-river car/passenger ferry (pre-1938 form) ---------- */
function ferry(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var g = new THREE.Group();
  if (year >= 1946 && year <= 1957) { /* passenger-only converted landing craft */
    var L0 = 30, B0 = 8.5, F0 = 1.7, D0 = 1.4;
    var h0 = hullMesh(g, { L: L0, B: B0, F: F0, D: D0, sternW: 0.92, bowStart: 0.86, bowPow: 0.9, bilge: 0.92, flat: true }, 0x4a5258, 0x6b6257);
    bulwark(g, h0.stations, 0.9, 0x4a5258);
    box(g, B0 * 0.72, 2.5, L0 * 0.5, 0, F0 + 1.6, -L0 * 0.08, 0xe8e2d4);
    winBand(g, B0 * 0.74, 0.9, L0 * 0.48, 0, F0 + 2.1, -L0 * 0.08);
    box(g, B0 * 0.5, 2.2, 4.5, 0, F0 + 3.9, L0 * 0.10, 0xe8e2d4);
    winBand(g, B0 * 0.52, 0.8, 4.6, 0, F0 + 4.4, L0 * 0.10);
    stack(g, 0.55, 4.5, 0, F0 + 2.8, -L0 * 0.30, 0x22262a);
    return finish(g, o, { kind: 'ferry', label: 'Passenger ferry (converted landing craft)',
      lengthM: L0, beamM: B0, draftM: D0, freeboardM: F0,
      era: { from: 1946, to: 1957, note: 'post-bridge passenger-only revival, converted landing barges' },
      navMast: [0, F0 + 6.4, L0 * 0.10] });
  }
  var L = clamp(o && o.lengthM || 38, 24, 55), B = L * 0.30, F = 1.9, D = 2.2;
  var hullC = (o && o.hullColor) || pick(r, [0x2e4a5e, 0x23282c, 0x37474f]);
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.55, bowStart: 0.70, bowPow: 0.6, bilge: 0.78, sheerBow: 0.7, sheerStern: 0.7, sternKeelRise: 0.3 }, hullC, 0x7a6c58);
  bulwark(g, h.stations, 1.0, 0xe8e2d4);
  box(g, B * 0.86, 2.7, L * 0.58, 0, F + 3.6, -L * 0.04, 0xf2eee2);           /* passenger saloon over vehicle deck */
  winBand(g, B * 0.88, 1.15, L * 0.56, 0, F + 4.1, -L * 0.04, 0x54626a);
  box(g, B * 0.9, 0.35, L * 0.62, 0, F + 5.1, -L * 0.04, 0xd9d2be);
  box(g, B * 0.52, 2.4, L * 0.14, 0, F + 6.4, L * 0.16, 0xf2eee2);            /* pilothouse */
  winBand(g, B * 0.54, 0.9, L * 0.142, 0, F + 6.95, L * 0.16);
  stack(g, 0.85, 7.5, 0, F + 5.0, -L * 0.20, 0x1c1e20, 0x8a3a2c, -0.06);
  tube(g, [0, F + 5.2, L * 0.30], [0, F + 11.5, L * 0.30], 0.09, 0x5a4632);
  rig(g, [[[0, F + 11.5, L * 0.30], [0, F + 2.2, L * 0.49]],
          [[0, F + 11.5, L * 0.30], [B * 0.42, F + 5.2, L * 0.05]],
          [[0, F + 11.5, L * 0.30], [-B * 0.42, F + 5.2, L * 0.05]]]);
  if (year >= 1921) { /* vehicle deck: plain period car silhouettes, no badges */
    var carC = [0x1c1e20, 0x2c3438, 0x4a2e2e, 0x2e4038, 0x3a3a4a];
    for (var i = 0; i < 5; i++) {
      var cx = (i % 2 ? 1 : -1) * B * 0.24, cz = L * 0.30 - Math.floor(i / 2) * 5.4 - (i === 4 ? 5.4 : 0);
      if (cz < -L * 0.34) continue;
      var cc = pick(r, carC);
      box(g, 1.7, 0.75, 4.3, cx, F + 0.85, cz, cc);
      box(g, 1.55, 0.8, 2.3, cx, F + 1.6, cz - 0.2, cc);
      winBand(g, 1.6, 0.5, 2.0, cx, F + 1.72, cz - 0.2);
      [[0.8, 1.45], [-0.8, 1.45], [0.8, -1.45], [-0.8, -1.45]].forEach(function (w) {
        cyl(g, 0.36, 0.36, 0.22, 10, cx + w[0], F + 0.36, cz + w[1], 0x14161a, 0, 0, Math.PI / 2);
      });
    }
  } else { /* pre-auto ferry: benches, crates, a dray wagon silhouette */
    for (var bI = 0; bI < 4; bI++) box(g, B * 0.6, 0.5, 0.6, 0, F + 0.55, L * 0.26 - bI * 2.2, 0x8a7a62);
    box(g, 1.6, 0.9, 3.2, B * 0.22, F + 1.0, -L * 0.30, 0x6b543c);
    cyl(g, 0.62, 0.62, 0.16, 12, B * 0.22 + 0.85, F + 0.62, -L * 0.30 - 0.9, 0x4a3a2c, 0, 0, Math.PI / 2);
    cyl(g, 0.62, 0.62, 0.16, 12, B * 0.22 - 0.85, F + 0.62, -L * 0.30 - 0.9, 0x4a3a2c, 0, 0, Math.PI / 2);
    box(g, 1.1, 1.1, 1.1, -B * 0.26, F + 0.8, -L * 0.28, 0x9a8a6e);
    box(g, 0.9, 0.9, 0.9, -B * 0.26, F + 1.8, -L * 0.28, 0x8a7a62);
  }
  lifeboat(g, B * 0.30, F + 5.9, -L * 0.22); lifeboat(g, -B * 0.30, F + 5.9, -L * 0.22);
  return finish(g, o, { kind: 'ferry', label: 'Cross-river ferry',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1850, to: 1939, note: 'sail/pony/steam ferry from 1836; autos from 1921; bridge opened Oct 1938, ferries ended within a year' },
    navMast: [0, F + 11.8, L * 0.30] });
}

/* ---------- harbour / river tug ---------- */
function tug(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var L = clamp(o && o.lengthM || 24, 14, 34), B = L * 0.30, F = 1.7, D = 2.6;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || pick(r, [0x1e2124, 0x2c3438, 0x5e2e28]);
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.62, bowStart: 0.68, bowPow: 0.55, bilge: 0.62, sheerBow: 0.9, sheerStern: 0.35, bootTop: 0x8a3a2c }, hullC, 0x4c4a44);
  bulwark(g, h.stations, 0.95, hullC);
  box(g, B * 0.72, 2.3, L * 0.34, 0, F + 1.35, L * 0.08, 0xe8e2d4);           /* deckhouse */
  winBand(g, B * 0.74, 0.7, L * 0.30, 0, F + 1.8, L * 0.08);
  box(g, B * 0.62, 2.2, L * 0.20, 0, F + 3.6, L * 0.14, 0xf0eadc);            /* wheelhouse */
  winBand(g, B * 0.64, 0.85, L * 0.202, 0, F + 4.15, L * 0.14);
  if (year < 1945) stack(g, 0.62, 7.5, 0, F + 2.4, -L * 0.10, 0x1c1e20, 0xd8d4c8, -0.04); /* tall steam stack */
  else { stack(g, 0.55, 4.2, 0, F + 2.4, -L * 0.10, 0x22262a, 0x8a3a2c); cyl(g, 0.16, 0.16, 3.4, 8, B * 0.22, F + 4.2, -L * 0.06, 0x3c4044); }
  tube(g, [0, F + 4.7, L * 0.20], [0, F + 9.5, L * 0.20], 0.08, 0x3a3e42);
  rig(g, [[[0, F + 9.5, L * 0.20], [0, F + 2.4, L * 0.48]]]);
  box(g, 1.5, 0.8, 0.5, 0, F + 0.65, -L * 0.34, 0x2c2f33);                    /* towing bitt */
  cyl(g, 0.14, 0.14, 0.9, 8, 0.4, F + 0.9, -L * 0.34, 0x2c2f33);
  cyl(g, 0.14, 0.14, 0.9, 8, -0.4, F + 0.9, -L * 0.34, 0x2c2f33);
  for (var i = 0; i < 4; i++) [1, -1].forEach(function (sgn) {                /* tyre fenders */
    cyl(g, 0.52, 0.52, 0.3, 12, sgn * (B / 2 + 0.08), F - 0.15, L * 0.30 - i * L * 0.19, 0x17191c, 0, 0, Math.PI / 2);
  });
  return finish(g, o, { kind: 'tug', label: 'Harbour tug',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1850, to: 2026, note: 'steam tug to ~1940s (tall stack), diesel after' },
    navMast: [0, F + 9.8, L * 0.20] });
}

/* ---------- Great Lakes fishing tug (enclosed house) ---------- */
function fishingTug(o) {
  var q = opts(o), r = rng(q.seed);
  var L = clamp(o && o.lengthM || 15, 10, 22), B = L * 0.32, F = 1.15, D = 1.7;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || pick(r, [0x2e4a44, 0x37474f, 0x5e3a30, 0x2c3e50]);
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.78, bowStart: 0.66, bowPow: 0.58, bilge: 0.66, sheerBow: 0.55, sheerStern: 0.2 }, hullC, 0x6b6257);
  bulwark(g, h.stations, 0.7, hullC);
  box(g, B * 0.78, 2.0, L * 0.52, 0, F + 1.15, -L * 0.10, 0xdcd6c4);          /* the enclosed working house */
  winBand(g, B * 0.80, 0.62, L * 0.48, 0, F + 1.62, -L * 0.10);
  box(g, B * 0.84, 0.28, L * 0.56, 0, F + 2.3, -L * 0.10, 0x4a4d4a);
  stack(g, 0.30, 2.6, 0, F + 2.3, -L * 0.28, 0x22262a);
  tube(g, [0, F + 0.4, L * 0.30], [0, F + 5.6, L * 0.30], 0.07, 0x5a4632);    /* net-lifter mast + boom */
  tube(g, [0, F + 5.2, L * 0.30], [B * 0.42, F + 1.2, L * 0.44], 0.055, 0x5a4632);
  rig(g, [[[0, F + 5.6, L * 0.30], [0, F + 1.5, L * 0.49]],
          [[0, F + 5.6, L * 0.30], [0, F + 2.5, -L * 0.36]]]);
  for (var i = 0; i < 3; i++) box(g, 0.95, 0.42, 0.7, B * 0.24, F + 0.45 + i * 0.44, -L * 0.42, 0x9a8a6e); /* fish boxes */
  cyl(g, 0.55, 0.55, 0.35, 12, -B * 0.26, F + 0.35, -L * 0.40, 0x3e4a3a);    /* net coil */
  sph(g, 0.34, B * 0.30, F + 0.5, L * 0.40, 0xc8552e); sph(g, 0.34, -B * 0.30, F + 0.5, L * 0.40, 0xc8552e); /* floats */
  return finish(g, o, { kind: 'fishingTug', label: 'Great Lakes fishing tug',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1880, to: 2026, note: 'enclosed-house gillnet tug; commonest 1900–1970' },
    navMast: [0, F + 5.9, L * 0.30] });
}

/* ---------- sailboat (gaff era -> Bermuda sloop) ---------- */
function sailGeo(g, a, b, c, belly, col) {
  var mid = [(a[0] + b[0] + c[0]) / 3 + belly, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
  var pos = []; triPush(pos, a, b, mid); triPush(pos, b, c, mid); triPush(pos, c, a, mid);
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, side: THREE.DoubleSide }));
  m.castShadow = true; g.add(m); return m;
}
function sailboat(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var gaff = year < 1935;
  var L = clamp(o && o.lengthM || (gaff ? 13 : 10.5), 6, 20), B = L * 0.30, F = 0.95, D = gaff ? 1.5 : 1.8;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || (gaff ? pick(r, [0x3a2e28, 0xe6e0d0, 0x2e4038]) : pick(r, [0xf2f0ea, 0xe8ecee, 0x274b63, 0x8a3a2c]));
  hullMesh(g, { L: L, B: B, F: F, D: D * 0.55, sternW: gaff ? 0.55 : 0.72, bowStart: 0.64, bowPow: 0.55, bilge: 0.5, sheerBow: 0.35, sheerStern: 0.22, sternKeelRise: 0.35 }, hullC, 0xcabfa4);
  if (!gaff) { box(g, 0.16, D * 0.85, L * 0.16, 0, -D * 0.62, L * 0.02, 0x3c4044); /* fin keel */
    box(g, 0.12, D * 0.7, L * 0.09, 0, -D * 0.5, -L * 0.44, 0x3c4044); }       /* rudder */
  box(g, B * 0.62, 0.62, L * 0.42, 0, F + 0.28, -L * 0.02, gaff ? 0x6b543c : 0xf6f4ee); /* cabin trunk */
  winBand(g, B * 0.64, 0.3, L * 0.36, 0, F + 0.38, -L * 0.02);
  var mastZ = L * 0.16, mastTop = F + L * (gaff ? 1.05 : 1.28);
  tube(g, [0, F, mastZ], [0, mastTop, mastZ - (gaff ? L * 0.04 : 0)], 0.06, gaff ? 0x5a4632 : 0x9aa2a8);
  var sailsUp = !(o && o.sailsUp === false);
  var sailC = gaff ? 0xe4d8bc : 0xf6f4ec;
  if (sailsUp && gaff) {
    var gaffTop = [0, mastTop - L * 0.10, mastZ - L * 0.34];
    tube(g, [0, mastTop - L * 0.34, mastZ], gaffTop, 0.045, 0x5a4632);
    tube(g, [0, F + 1.1, mastZ], [0, F + 1.5, -L * 0.46], 0.05, 0x5a4632);   /* boom */
    sailGeo(g, [0, F + 1.25, mastZ - 0.1], [0, mastTop - L * 0.36, mastZ - 0.1], gaffTop, 0.35, sailC);
    sailGeo(g, [0, F + 1.25, mastZ - 0.1], gaffTop, [0, F + 1.55, -L * 0.45], 0.35, sailC);
    sailGeo(g, [0, F + 1.0, mastZ + 0.1], [0, mastTop - L * 0.30, mastZ], [0, F + 0.9, L * 0.485], 0.22, sailC); /* jib */
    tube(g, [0, F + 0.8, L * 0.42], [0, F + 1.5, L * 0.58], 0.05, 0x5a4632); /* bowsprit */
  } else if (sailsUp) {
    tube(g, [0, F + 1.15, mastZ], [0, F + 1.35, -L * 0.44], 0.045, 0x9aa2a8);
    sailGeo(g, [0, F + 1.3, mastZ - 0.08], [0, mastTop - 0.15, mastZ], [0, F + 1.45, -L * 0.43], 0.30, sailC);
    sailGeo(g, [0, F + 1.0, mastZ + 0.08], [0, mastTop - L * 0.18, mastZ], [0, F + 0.85, L * 0.485], 0.20, sailC);
  } else { /* moored: furled sail under a cover */
    tube(g, [0, F + 1.15, mastZ], [0, F + 1.35, -L * 0.44], 0.045, 0x9aa2a8);
    var cov = cyl(g, 0.17, 0.17, L * 0.56, 8, 0, F + 1.32, mastZ - L * 0.30, pick(r, [0x274b63, 0x8a3a2c, 0x2e5a4a]), 0, Math.PI / 2 - 0.03);
    cov.scale.x = 1;
  }
  rig(g, [[[0, mastTop, mastZ], [0, F + 0.9, L * 0.49]],
          [[0, mastTop, mastZ], [0, F + 0.9, -L * 0.48]],
          [[0, mastTop - L * 0.12, mastZ], [B * 0.46, F + 0.25, mastZ - L * 0.06]],
          [[0, mastTop - L * 0.12, mastZ], [-B * 0.46, F + 0.25, mastZ - L * 0.06]]]);
  if (o && o.heelDeg) g.rotation.z = o.heelDeg * Math.PI / 180;
  return finish(g, o, { kind: 'sailboat', label: gaff ? 'Gaff-rigged sailing boat' : 'Bermuda-rigged sloop',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1850, to: 2026, note: 'gaff/working sail to ~1930s, Bermuda pleasure sloop after; opts.sailsUp=false for moored' },
    navMast: [0, mastTop + 0.15, mastZ] });
}

/* ---------- pleasure cruiser, by era ---------- */
function pleasureCruiser(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var g = new THREE.Group();
  if (year < 1930) { /* long narrow motor/steam launch with canopy */
    var L0 = clamp(o && o.lengthM || 12, 8, 16), B0 = L0 * 0.22, F0 = 0.8, D0 = 0.9;
    hullMesh(g, { L: L0, B: B0, F: F0, D: D0, sternW: 0.4, bowStart: 0.64, bowPow: 0.55, bilge: 0.55, sheerBow: 0.4, sheerStern: 0.3, sternKeelRise: 0.4 },
      (o && o.hullColor) || 0xe6e0d0, 0x8a7a62);
    box(g, B0 * 0.8, 0.5, L0 * 0.5, 0, F0 + 0.25, -L0 * 0.06, 0x6b543c);      /* cockpit coaming */
    [0.22, -0.34].forEach(function (fz) { [1, -1].forEach(function (sgn) {
      tube(g, [sgn * B0 * 0.38, F0 + 0.4, L0 * fz], [sgn * B0 * 0.38, F0 + 2.1, L0 * fz], 0.04, 0x5a4632); }); });
    box(g, B0 * 0.92, 0.14, L0 * 0.62, 0, F0 + 2.18, -L0 * 0.06, 0xd9d2be);   /* canopy */
    stack(g, 0.20, 2.2, 0, F0 + 0.4, L0 * 0.30, 0x8a6b3a, 0x1c1e20);
    return finish(g, o, { kind: 'pleasureCruiser', label: 'Motor launch',
      lengthM: L0, beamM: Math.round(B0 * 10) / 10, draftM: D0, freeboardM: F0,
      era: { from: 1895, to: 1935, note: 'steam/motor launch era' }, navMast: [0, F0 + 2.6, L0 * 0.30] });
  }
  var modern = year >= 1962;
  var L = clamp(o && o.lengthM || (modern ? 10.5 : 12.5), 7, 17), B = L * (modern ? 0.34 : 0.28);
  var F = modern ? 1.05 : 1.15, D = 0.95;
  var hullC = (o && o.hullColor) || (modern ? pick(r, [0xf2f0ea, 0xe8ecee, 0xdfe6ea]) : pick(r, [0x5a3d28, 0xe6e0d0, 0x2e4038]));
  hullMesh(g, { L: L, B: B, F: F, D: D, sternW: modern ? 0.9 : 0.55, bowStart: modern ? 0.70 : 0.64,
    bowPow: 0.58, bilge: modern ? 0.62 : 0.55, sheerBow: 0.42, sheerStern: 0.18, sternKeelRise: modern ? 0 : 0.3 },
    hullC, modern ? 0xe2e6e8 : 0xcabfa4);
  if (modern) box(g, B * 0.98, 0.34, L * 0.55, 0, F * 0.55, L * 0.10, pick(r, [0x274b63, 0x8a3a2c, 0x1e4a5e])); /* sheer stripe */
  box(g, B * 0.78, 1.35, L * 0.46, 0, F + 0.72, L * 0.06, modern ? 0xf6f4ee : 0xe9e2d0); /* cabin */
  winBand(g, B * 0.80, 0.55, L * 0.42, 0, F + 1.05, L * 0.06);
  var shield = box(g, B * 0.72, 0.75, 0.12, 0, F + 1.55, L * 0.30, 0x22303a, 0, -0.42); /* raked windshield */
  shield.material = mat(0x2c3e46, 0.3);
  box(g, B * 0.82, 0.22, L * 0.5, 0, F + 1.5, L * 0.04, modern ? 0xe2e6e8 : 0x8a7a62);
  if (year >= 1955) { /* flybridge / radar arch */
    box(g, B * 0.6, 0.9, L * 0.26, 0, F + 2.05, -L * 0.02, 0xf6f4ee);
    winBand(g, B * 0.62, 0.45, L * 0.24, 0, F + 2.25, -L * 0.02);
    tube(g, [B * 0.36, F + 1.5, -L * 0.22], [B * 0.30, F + 3.1, -L * 0.26], 0.06, 0xd8dce0);
    tube(g, [-B * 0.36, F + 1.5, -L * 0.22], [-B * 0.30, F + 3.1, -L * 0.26], 0.06, 0xd8dce0);
    tube(g, [B * 0.30, F + 3.1, -L * 0.26], [-B * 0.30, F + 3.1, -L * 0.26], 0.06, 0xd8dce0);
  }
  if (modern && r() < 0.55) { /* twin outboards */
    [0.55, -0.55].forEach(function (x) {
      box(g, 0.55, 1.15, 0.75, x, F - 0.15, -L / 2 - 0.35, 0x22262a);
      box(g, 0.3, 0.8, 0.4, x, -0.35, -L / 2 - 0.35, 0x3c4044);
    });
  }
  rail(g, B * 0.44, F + 0.35, L * 0.18, L * 0.44, 0.55, 0xb8bec2);
  rail(g, -B * 0.44, F + 0.35, L * 0.18, L * 0.44, 0.55, 0xb8bec2);
  return finish(g, o, { kind: 'pleasureCruiser', label: modern ? 'Fibreglass pleasure cruiser' : 'Wooden cabin cruiser',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1895, to: 2026, note: 'launch to ~1930, wooden cruiser 1930–60, fibreglass planing hull after ~1962' },
    navMast: [0, F + (year >= 1955 ? 3.3 : 2.0), -L * 0.1] });
}

/* ---------- Coast Guard cutter / buoy tender (generic, no emblem) ---------- */
function coastGuardCutter(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var L = clamp(o && o.lengthM || 42, 26, 65), B = L * 0.20, F = 2.9, D = 3.4;
  var g = new THREE.Group();
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.72, bowStart: 0.68, bowPow: 0.58, bilge: 0.68, sheerBow: 1.15, sheerStern: 0.35, bootTop: 0x1e2124 },
    (o && o.hullColor) || 0xeef1f2, 0x5a6066);
  bulwark(g, h.stations, 0.9, 0xeef1f2);
  if (year >= 1967) [1, -1].forEach(function (sgn) { /* plain diagonal service stripe, no emblem/text */
    box(g, 0.1, 2.5, 5.2, sgn * (B / 2 - 0.55), F - 0.7, L * 0.36, 0xc03a30, sgn * 0.32, 0, sgn * 0.5);
    box(g, 0.1, 2.5, 1.6, sgn * (B / 2 - 0.35), F - 0.7, L * 0.36 - 3.4, 0x2a4a7a, sgn * 0.32, 0, sgn * 0.5);
  });
  var top = castle(g, B * 0.78, 2, L * 0.34, L * 0.06, F + 0.3, 0xf2f4f4);
  box(g, B * 0.88, 2.5, L * 0.13, 0, top + 1.25, L * 0.14, 0xf6f8f8);
  winBand(g, B * 0.90, 0.95, L * 0.132, 0, top + 1.75, L * 0.14);
  stack(g, B * 0.085, 5.2, 0, top - 0.6, -L * 0.10, 0x22262a, 0xc03a30);
  tube(g, [0, top + 2.5, L * 0.16], [0, top + 10.5, L * 0.16], 0.11, 0x3a3e42); /* lattice-ish mast */
  tube(g, [-1.6, top + 8.2, L * 0.16], [1.6, top + 8.2, L * 0.16], 0.07, 0x3a3e42);
  box(g, 2.2, 0.3, 0.45, 0, top + 9.6, L * 0.16, 0xd8dce0);
  rig(g, [[[0, top + 10.5, L * 0.16], [0, F + 2.6, L * 0.49]],
          [[0, top + 10.5, L * 0.16], [0, F + 2.2, -L * 0.48]]]);
  /* working deck aft: crane + buoy shapes (tender work on the river) */
  cyl(g, 0.5, 0.65, 4.6, 10, B * 0.28, F + 2.3, -L * 0.30, 0xc8a23a);
  tube(g, [B * 0.28, F + 4.5, -L * 0.30], [0, F + 7.6, -L * 0.44], 0.16, 0xc8a23a);
  cyl(g, 0.9, 1.15, 2.0, 10, -B * 0.26, F + 1.1, -L * 0.40, 0xc03a30);
  cyl(g, 0.9, 1.15, 2.0, 10, B * 0.05, F + 1.1, -L * 0.44, 0x2e7a4a);
  lifeboat(g, B * 0.34, top + 0.3, -L * 0.04); lifeboat(g, -B * 0.34, top + 0.3, -L * 0.04);
  return finish(g, o, { kind: 'coastGuardCutter', label: 'Coast Guard cutter / buoy tender',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1915, to: 2026, note: 'USCG from 1915 (lifesaving/revenue craft before); Station Port Huron opened 1932; service stripe from 1967' },
    navMast: [0, top + 10.8, L * 0.16] });
}

/* ---------- Coast Guard response boat ---------- */
function coastGuardResponse(o) {
  var q = opts(o), year = q.year;
  var L = clamp(o && o.lengthM || 13.7, 8, 16), B = L * 0.31, F = 1.05, D = 0.9;
  var g = new THREE.Group();
  var collarC = year >= 2008 ? 0xd8542e : 0x3c4044; /* orange collar on modern response boats */
  var h = hullMesh(g, { L: L, B: B * 0.88, F: F, D: D, sternW: 0.88, bowStart: 0.72, bowPow: 0.6, bilge: 0.6, sheerBow: 0.5 },
    (o && o.hullColor) || 0x9aa2a8, 0x6b7278);
  [1, -1].forEach(function (sgn) { /* inflatable collar following the sheer */
    for (var i = 0; i < h.stations.length - 1; i++) {
      var a = h.stations[i], b = h.stations[i + 1];
      tube(g, [sgn * (a.hw + 0.14), a.deckY - 0.30, a.z], [sgn * (b.hw + 0.14), b.deckY - 0.30, b.z], 0.34, collarC);
    }
  });
  box(g, B * 0.62, 1.55, L * 0.34, 0, F + 0.85, L * 0.02, 0xb8bec2);          /* enclosed console cabin */
  winBand(g, B * 0.64, 0.62, L * 0.32, 0, F + 1.25, L * 0.02);
  box(g, B * 0.5, 0.35, 0.5, 0, F + 1.85, L * 0.10, 0x22262a);                /* light bar */
  sph(g, 0.14, 0.4, F + 1.9, L * 0.10, 0x2a5aff); sph(g, 0.14, -0.4, F + 1.9, L * 0.10, 0xff2a22);
  tube(g, [0, F + 1.6, -L * 0.16], [0, F + 3.6, -L * 0.20], 0.05, 0x3a3e42);  /* antenna mast */
  [0.5, -0.5].forEach(function (x) { box(g, 0.5, 1.05, 0.7, x, F - 0.1, -L / 2 - 0.32, 0x22262a); });
  return finish(g, o, { kind: 'coastGuardResponse', label: 'Coast Guard response boat',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1962, to: 2026, note: 'motor lifeboat lineage from 1962; orange-collar response boats from ~2008' },
    navMast: [0, F + 2.15, L * 0.10] });
}

/* ---------- work barge (opts.cargo: aggregate|containers|crane|empty) ---------- */
function workBarge(o) {
  var q = opts(o), r = rng(q.seed);
  var L = clamp(o && o.lengthM || 46, 20, 90), B = Math.min(16, L * 0.27), F = 1.6, D = 2.0;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || pick(r, [0x3c4044, 0x5e3a30, 0x2e3a42]);
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.9, bowStart: 0.84, bowPow: 0.85, bilge: 0.94, flat: true, stations: 11 }, hullC, 0x55504a);
  bulwark(g, h.stations, 0.75, hullC);
  var cargo = (o && o.cargo) || pick(r, ['aggregate', 'containers', 'crane', 'empty']);
  if (cargo === 'aggregate') {
    for (var i = 0; i < 3; i++) {
      var cone = add(g, new THREE.ConeGeometry(B * 0.36, 3.4, 12), mat(pick(r, [0x9a8f7c, 0x7d7468, 0x6b6257])),
        0, F + 1.9, L * 0.26 - i * L * 0.26);
      cone.scale.z = 1.7;
    }
  } else if (cargo === 'containers') {
    var cc = [0x8a4a3a, 0x2e5a6e, 0x4a6e4a, 0x7d7468, 0x5e4a6e];
    for (var a = 0; a < 3; a++) for (var bI = 0; bI < 2; bI++) {
      box(g, 2.45, 2.6, 12.2, (bI ? 1 : -1) * 1.35, F + 1.55 + (a === 2 ? 2.62 : 0), L * 0.24 - a * L * 0.27, pick(r, cc));
    }
  } else if (cargo === 'crane') {
    box(g, B * 0.55, 2.6, 6.5, 0, F + 1.55, -L * 0.30, 0xdcd6c4);
    winBand(g, B * 0.57, 0.8, 6.0, 0, F + 2.1, -L * 0.30);
    tube(g, [B * 0.3, F + 0.4, L * 0.05], [0, F + 13, L * 0.05], 0.3, 0x8a7a4a);
    tube(g, [-B * 0.3, F + 0.4, L * 0.05], [0, F + 13, L * 0.05], 0.3, 0x8a7a4a);
    tube(g, [0, F + 13, L * 0.05], [0, F + 5.5, L * 0.42], 0.24, 0x8a7a4a);  /* derrick boom */
    rig(g, [[[0, F + 13, L * 0.05], [0, F + 5.5, L * 0.42]],
            [[0, F + 5.5, L * 0.42], [0, F + 1.2, L * 0.42]]]);
    box(g, 2.2, 1.4, 2.2, 0, F + 0.95, L * 0.42, 0x6b6257);
  }
  [L * 0.40, -L * 0.40].forEach(function (z) { [1, -1].forEach(function (sgn) { /* spud poles */
    cyl(g, 0.22, 0.22, 7.5, 8, sgn * (B / 2 - 0.5), F + 2.2, z, 0x3c4044);
  }); });
  return finish(g, o, { kind: 'workBarge', label: 'Work barge (' + cargo + ')',
    lengthM: L, beamM: Math.round(B * 10) / 10, draftM: D, freeboardM: F,
    era: { from: 1850, to: 2026, note: 'deck/crane/aggregate barge; containers only after ~1970 (eraFleet cannot see cargo — integrator gates)' },
    navMast: [0, F + 3.2, L * 0.44] });
}

/* ---------- canoe (historic -> modern) ---------- */
function canoe(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var L = clamp(o && o.lengthM || 5.2, 3.8, 7.5), B = L * 0.18, F = 0.34, D = 0.16;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || (year < 1900 ? 0xa8895e : year < 1960 ? 0x3e5a44 : pick(r, [0x8a3a2c, 0x2e5a6e, 0x3e5a44]));
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.06, bowStart: 0.58, bowPow: 0.5, bilge: 0.42,
    sheerBow: 0.30, sheerStern: 0.30, sternKeelRise: 0.85, open: true, stations: 9 }, hullC);
  box(g, B * 0.72, 0.05, L * 0.62, 0, -D + 0.10, 0, 0x8a7a62);                /* floor */
  [0.30, -0.30].forEach(function (fz) { box(g, B * 0.82, 0.06, 0.34, 0, F - 0.06, L * fz, 0x9a8a6e); }); /* seats */
  [0.08, -0.08].forEach(function (fz) { box(g, B * 0.9, 0.05, 0.09, 0, F - 0.02, L * fz, 0x6b543c); });  /* thwarts */
  [1, -1].forEach(function (sgn) {                                            /* gunwale rails */
    for (var i = 0; i < h.stations.length - 1; i++) {
      var a = h.stations[i], b = h.stations[i + 1];
      tube(g, [sgn * a.hw, a.deckY + 0.02, a.z], [sgn * b.hw, b.deckY + 0.02, b.z], 0.035, 0x6b543c);
    }
  });
  tube(g, [B * 0.30, F + 0.05, -L * 0.18], [B * 0.52, F - 0.35, -L * 0.34], 0.03, 0x9a8a6e); /* paddle */
  box(g, 0.16, 0.5, 0.05, B * 0.56, F - 0.5, -L * 0.38, 0x9a8a6e, 0.5, 0.5);
  return finish(g, o, { kind: 'canoe', label: year < 1900 ? 'Bark/wood canoe' : 'Canoe',
    lengthM: L, beamM: Math.round(B * 100) / 100, draftM: D, freeboardM: F,
    era: { from: 1850, to: 2026, note: 'pre-1850 form too; bark tan early, canvas green, modern colours late' },
    navMast: [0, F + 0.7, L * 0.30] });
}

/* ---------- rowboat / small open boat ---------- */
function rowboat(o) {
  var q = opts(o), r = rng(q.seed), year = q.year;
  var L = clamp(o && o.lengthM || 4.6, 3.4, 6.5), B = L * 0.34, F = 0.48, D = 0.28;
  var g = new THREE.Group();
  var hullC = (o && o.hullColor) || (year < 1960 ? pick(r, [0x6b7a6e, 0xe6e0d0, 0x5a6e7a]) : pick(r, [0xb8bec2, 0x2e5a6e, 0xe8ecee]));
  var h = hullMesh(g, { L: L, B: B, F: F, D: D, sternW: 0.82, bowStart: 0.66, bowPow: 0.55, bilge: 0.6,
    sheerBow: 0.22, sheerStern: 0.06, open: true, stations: 9 }, hullC);
  box(g, B * 0.8, 0.05, L * 0.7, 0, -D + 0.12, -L * 0.04, 0x8a7a62);
  [0.22, -0.05, -0.34].forEach(function (fz) { box(g, B * 0.86, 0.06, 0.32, 0, F - 0.10, L * fz, 0x9a8a6e); });
  [1, -1].forEach(function (sgn) {
    for (var i = 0; i < h.stations.length - 1; i++) {
      var a = h.stations[i], b = h.stations[i + 1];
      tube(g, [sgn * a.hw, a.deckY + 0.02, a.z], [sgn * b.hw, b.deckY + 0.02, b.z], 0.04, 0x6b543c);
    }
    tube(g, [sgn * B * 0.42, F + 0.08, -L * 0.05], [sgn * B * 0.95, F - 0.30, -L * 0.30], 0.032, 0x9a8a6e); /* oar */
    box(g, 0.15, 0.04, 0.55, sgn * B * 1.0, F - 0.36, -L * 0.34, 0x9a8a6e, sgn * 0.5);
  });
  if (year >= 1950 && !(o && o.outboard === false)) {
    box(g, 0.42, 0.85, 0.55, 0, F + 0.25, -L / 2 - 0.22, 0x22262a);
    box(g, 0.16, 0.65, 0.3, 0, -0.15, -L / 2 - 0.22, 0x3c4044);
  }
  return finish(g, o, { kind: 'rowboat', label: 'Rowboat / small open boat',
    lengthM: L, beamM: Math.round(B * 100) / 100, draftM: D, freeboardM: F,
    era: { from: 1850, to: 2026, note: 'outboard appears from ~1950 (opts.outboard=false to suppress)' },
    navMast: [0, F + 0.8, L * 0.28] });
}

/* ---------- era fleet weights ----------
   Share of vessels seen on the river (all sizes mixed), LOW confidence —
   tuned anchors, linearly interpolated, hard gates applied after.
   Anchors grounded in research-models-boats.md; not a vessel census. */
var KEYS = ['freighterStraightDecker', 'freighterSelfUnloader', 'sidewheelSteamer', 'ferry',
  'tug', 'fishingTug', 'sailboat', 'pleasureCruiser', 'coastGuardCutter',
  'coastGuardResponse', 'workBarge', 'canoe', 'rowboat'];
var ANCHORS = [ /* year, weights in KEYS order */
  [1850, [0.00, 0.00, 0.12, 0.09, 0.02, 0.05, 0.27, 0.00, 0.00, 0.00, 0.06, 0.17, 0.22]],
  [1870, [0.09, 0.00, 0.17, 0.12, 0.08, 0.07, 0.20, 0.00, 0.00, 0.00, 0.09, 0.06, 0.12]],
  [1900, [0.21, 0.00, 0.16, 0.14, 0.11, 0.08, 0.07, 0.02, 0.01, 0.00, 0.08, 0.03, 0.09]],
  [1925, [0.25, 0.02, 0.10, 0.16, 0.11, 0.07, 0.05, 0.07, 0.03, 0.00, 0.07, 0.02, 0.05]],
  [1937, [0.26, 0.03, 0.05, 0.16, 0.11, 0.07, 0.05, 0.09, 0.04, 0.00, 0.07, 0.02, 0.05]],
  [1942, [0.30, 0.04, 0.02, 0.00, 0.12, 0.07, 0.04, 0.07, 0.06, 0.00, 0.09, 0.02, 0.05]],
  [1952, [0.29, 0.07, 0.00, 0.03, 0.11, 0.06, 0.06, 0.14, 0.05, 0.00, 0.07, 0.02, 0.04]],
  [1965, [0.26, 0.13, 0.00, 0.00, 0.10, 0.05, 0.08, 0.18, 0.04, 0.01, 0.06, 0.02, 0.03]],
  [1980, [0.12, 0.27, 0.00, 0.00, 0.10, 0.03, 0.12, 0.22, 0.03, 0.03, 0.05, 0.02, 0.02]],
  [2000, [0.03, 0.29, 0.00, 0.00, 0.09, 0.02, 0.15, 0.27, 0.03, 0.05, 0.04, 0.02, 0.02]],
  [2026, [0.02, 0.28, 0.00, 0.00, 0.09, 0.02, 0.15, 0.28, 0.03, 0.06, 0.04, 0.02, 0.02]]
];
function eraFleet(year) {
  var y = clamp(year == null ? 2026 : year, 1850, 2026), w = {}, i;
  var a = ANCHORS[0], b = ANCHORS[ANCHORS.length - 1];
  for (i = 0; i < ANCHORS.length - 1; i++) {
    if (y >= ANCHORS[i][0] && y <= ANCHORS[i + 1][0]) { a = ANCHORS[i]; b = ANCHORS[i + 1]; break; }
  }
  var t = b[0] === a[0] ? 0 : (y - a[0]) / (b[0] - a[0]);
  KEYS.forEach(function (k, j) { w[k] = lerp(a[1][j], b[1][j], t); });
  /* hard gates (documented dates beat interpolation) */
  if (y < 1869) w.freighterStraightDecker = 0;
  if (y < 1902) w.freighterSelfUnloader = 0;
  if (y > 1948) w.sidewheelSteamer = 0;
  if ((y >= 1940 && y < 1946) || y > 1957) w.ferry = 0;   /* bridge 1938; passenger revival 1946–57 */
  if (y < 1915) w.coastGuardCutter = Math.min(w.coastGuardCutter, 0.01); /* lifesaving/revenue craft */
  if (y < 1962) w.coastGuardResponse = 0;
  if (y < 1895) w.pleasureCruiser = 0;
  var sum = 0; KEYS.forEach(function (k) { sum += w[k]; });
  KEYS.forEach(function (k) { w[k] = sum > 0 ? Math.round(w[k] / sum * 10000) / 10000 : 0; });
  return w;
}

var META = {
  freighterStraightDecker: { label: 'Great Lakes straight-deck freighter', lengthM: '70–260 (default by year)', beamM: '0.115×L', era: '1869–2026', triBudget: 3500 },
  freighterSelfUnloader: { label: 'Great Lakes self-unloading freighter', lengthM: '150–305 (1000-footer = 305)', beamM: '0.122×L, cap 32', era: '1902–2026', triBudget: 3500 },
  sidewheelSteamer: { label: 'Sidewheel excursion steamer', lengthM: '45–100 (default 92)', beamM: 'over guards ≈0.23×L', era: '1850–1948', triBudget: 3000 },
  ferry: { label: 'Cross-river ferry', lengthM: '24–55 (default 38); 1946–57 form 30', beamM: '0.30×L', era: '1850–1939, 1946–57', triBudget: 2500 },
  tug: { label: 'Harbour tug', lengthM: '14–34 (default 24)', beamM: '0.30×L', era: '1850–2026', triBudget: 1500 },
  fishingTug: { label: 'Great Lakes fishing tug', lengthM: '10–22 (default 15)', beamM: '0.32×L', era: '1880–2026', triBudget: 1200 },
  sailboat: { label: 'Sailboat (gaff/Bermuda)', lengthM: '6–20', beamM: '0.30×L', era: '1850–2026', triBudget: 1200 },
  pleasureCruiser: { label: 'Pleasure cruiser (launch/wood/fibreglass)', lengthM: '7–17', beamM: '0.22–0.34×L', era: '1895–2026', triBudget: 1500 },
  coastGuardCutter: { label: 'Coast Guard cutter / buoy tender', lengthM: '26–65 (default 42)', beamM: '0.20×L', era: '1915–2026', triBudget: 2000 },
  coastGuardResponse: { label: 'Coast Guard response boat', lengthM: '8–16 (default 13.7)', beamM: '0.31×L', era: '1962–2026', triBudget: 1500 },
  workBarge: { label: 'Work barge', lengthM: '20–90 (default 46)', beamM: '0.27×L, cap 16', era: '1850–2026', triBudget: 1200 },
  canoe: { label: 'Canoe', lengthM: '3.8–7.5 (default 5.2)', beamM: '0.18×L', era: '1850–2026', triBudget: 800 },
  rowboat: { label: 'Rowboat / small open boat', lengthM: '3.4–6.5 (default 4.6)', beamM: '0.34×L', era: '1850–2026', triBudget: 800 }
};

function selftest() {
  var fails = [], rows = [];
  var samples = [
    ['freighterStraightDecker', { year: 1930 }], ['freighterStraightDecker', { year: 1880, lengthM: 120 }],
    ['freighterSelfUnloader', { year: 2026 }], ['freighterSelfUnloader', { year: 2026, lengthM: 305 }],
    ['sidewheelSteamer', { year: 1910 }], ['ferry', { year: 1910 }], ['ferry', { year: 1930 }],
    ['ferry', { year: 1950 }], ['tug', { year: 1900 }], ['tug', { year: 2026 }],
    ['fishingTug', { year: 1940 }], ['sailboat', { year: 1890 }], ['sailboat', { year: 2026 }],
    ['sailboat', { year: 2026, sailsUp: false }], ['pleasureCruiser', { year: 1915 }],
    ['pleasureCruiser', { year: 1945 }], ['pleasureCruiser', { year: 2026 }],
    ['coastGuardCutter', { year: 2026 }], ['coastGuardResponse', { year: 2026 }],
    ['workBarge', { year: 2026, cargo: 'crane' }], ['workBarge', { year: 1960, cargo: 'aggregate' }],
    ['canoe', { year: 1870 }], ['rowboat', { year: 2026 }]
  ];
  samples.forEach(function (s) {
    var g = BUILDERS[s[0]](s[1]), u = g.userData;
    var bb = new THREE.Box3().setFromObject(g), size = new THREE.Vector3(); bb.getSize(size);
    rows.push({ kind: s[0], year: s[1].year, lengthM: u.lengthM, beamM: u.beamM,
      bboxZ: Math.round(size.z * 10) / 10, bboxX: Math.round(size.x * 10) / 10,
      tris: u.triCount, meshes: u.meshCount, eraValid: u.eraValid });
    if (u.triCount > META[s[0]].triBudget) fails.push(s[0] + ' over tri budget ' + u.triCount);
    if (!u.navLights || !u.wake || !u.nav) fails.push(s[0] + ' missing nav/wake metadata');
    if (u.navLights.port[0] <= 0 || u.navLights.starboard[0] >= 0) fails.push(s[0] + ' nav sides wrong (port must be +X)');
    if (u.wake.sternAnchor[2] >= 0 || u.wake.bowAnchor[2] <= 0) fails.push(s[0] + ' wake anchors wrong sign');
    if (size.z < u.lengthM * 0.92) fails.push(s[0] + ' bbox z ' + size.z.toFixed(1) + ' << lengthM ' + u.lengthM);
    if (bb.min.y > 0.05) fails.push(s[0] + ' hull does not reach waterline (minY ' + bb.min.y.toFixed(2) + ')');
    if (!u.eraValid) fails.push(s[0] + ' sample year ' + s[1].year + ' not eraValid');
  });
  [1850, 1900, 1930, 1950, 1980, 2026].forEach(function (y) {
    var w = eraFleet(y), sum = 0; KEYS.forEach(function (k) { sum += w[k]; });
    if (Math.abs(sum - 1) > 0.01) fails.push('eraFleet(' + y + ') sums to ' + sum.toFixed(3));
  });
  if (eraFleet(1960).ferry !== 0) fails.push('ferry not gated off in 1960');
  if (eraFleet(1943).ferry !== 0) fails.push('ferry not gated off in 1943');
  if (eraFleet(2000).sidewheelSteamer !== 0) fails.push('sidewheeler not gated off in 2000');
  if (eraFleet(1890).freighterSelfUnloader !== 0) fails.push('self-unloader not gated off in 1890');
  if (eraFleet(1850).freighterStraightDecker !== 0) fails.push('straight-decker not gated off in 1850');
  if (eraFleet(1950).coastGuardResponse !== 0) fails.push('response boat not gated off in 1950');
  if (eraFleet(1930).ferry <= 0) fails.push('ferry missing in 1930');
  return { pass: fails.length === 0, fails: fails, rows: rows };
}

var BUILDERS = {
  freighterStraightDecker: freighterStraightDecker,
  freighterSelfUnloader: freighterSelfUnloader,
  sidewheelSteamer: sidewheelSteamer,
  ferry: ferry, tug: tug, fishingTug: fishingTug, sailboat: sailboat,
  pleasureCruiser: pleasureCruiser, coastGuardCutter: coastGuardCutter,
  coastGuardResponse: coastGuardResponse, workBarge: workBarge,
  canoe: canoe, rowboat: rowboat,
  /* traffic.js kind aliases for the integrator */
  freighter: freighterSelfUnloader, steamer: sidewheelSteamer, sail: sailboat,
  fishing: fishingTug, coastguard: coastGuardResponse, pleasure: pleasureCruiser
};

window.PHTMBoats = {
  builders: BUILDERS,
  eraFleet: eraFleet,
  meta: META,
  keys: KEYS.slice(),
  build: function (kind, o) { return BUILDERS[kind] ? BUILDERS[kind](o) : null; },
  selftest: selftest
};
})();
