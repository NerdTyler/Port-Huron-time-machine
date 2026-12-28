/* Port Huron Time Machine — hero landmark models, batch 2 exteriors.
   Original procedural geometry from written notes
   (research-heroes-batch2.md). Open sources first; Google/Street View
   gap-fill was look-only reference in the reference index and no imagery
   is shipped or traced. Plain-text canvas signs only, no logos.
   CC0/MIT asset intent (the maintainer law).
   Convention (batch 1): THREE.Group at origin, ground y=0, +Z = principal
   front, real-world metres, opts {year} era-gates documented additions,
   paint and signage. Integrator: position at placement x/z in
   site/data/heroes2-placement.json, rotation.y = rotationYDeg*PI/180,
   suppress the generic OSM footprint/structure ids listed there.
   Dimensions not labelled documented in comments are estimated from the
   corridor OSM footprints in site/data/buildings.json / structures.json. */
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
function gable(g, w, h, d, x, y, z, c, ry) {
  var hw = w / 2, hd = d / 2;
  var v = [-hw,0,-hd, hw,0,-hd, hw,0,hd, -hw,0,hd, -hw,h,0, hw,h,0];
  var idx = [0,1,5, 0,5,4, 2,3,4, 2,4,5, 3,0,4, 1,2,5, 0,3,2, 0,2,1];
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return add(g, geo, mat(c), x, y, z, ry);
}
function win(g, w, h, x, y, z, ry, frameC, warm) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, w + 0.16, h + 0.16, 0.10, 0, 0, 0, frameC || 0xe8e2d4);
  add(s, new THREE.BoxGeometry(w, h, 0.12), glassMat(warm), 0, 0, 0.01);
  box(s, 0.05, h, 0.14, 0, 0, 0.02, frameC || 0xe8e2d4);
  box(s, w + 0.28, 0.10, 0.22, 0, -h / 2 - 0.10, 0.04, frameC || 0xe8e2d4);
  return s;
}
function archWin(g, w, h, x, y, z, ry, frameC, warm) {
  var s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s);
  box(s, w + 0.18, h, 0.10, 0, -w / 4, 0, frameC || 0xe8e2d4);
  cyl(s, w / 2 + 0.09, w / 2 + 0.09, 0.10, 12, 0, h / 2 - w / 4, 0, frameC || 0xe8e2d4, 0, Math.PI / 2);
  add(s, new THREE.BoxGeometry(w, h - 0.05, 0.12), glassMat(warm), 0, -w / 4, 0.01);
  cyl(s, w / 2, w / 2, 0.12, 12, 0, h / 2 - w / 4, 0.01, warm ? 0x8a6b3a : 0x2c3e46, 0, Math.PI / 2);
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
function corniceAt(g, w, d, y, zc, c) {
  box(g, w + 0.7, 0.42, d + 0.7, 0, y, zc, c);
  box(g, w + 0.45, 0.34, d + 0.45, 0, y - 0.42, zc, c);
}
function yearOf(opts, def) { return (opts && typeof opts.year === 'number') ? opts.year : def; }
function grp(name, year) { var g = new THREE.Group(); g.name = name; g.userData = { hero: name, year: year }; return g; }
function absent(g) { g.userData.absent = true; return g; }

/* ============ 1. Imperial Theatre, 168 Christina St N, Sarnia ============
   Opened New Year's Eve 1936 as the Capitol (Famous Players), Art Deco,
   ~600 seats, no seat >60 ft from stage [documented]; closed 1988,
   derelict, restored 1995-97, reopened 31 Dec 1996 as Imperial
   [documented]. Christina St facade is a designated heritage feature
   (2000 by-law) [documented]. OSM footprint ~53 deep x ~30 wide, front
   east on Christina; facade stepping estimated from written Art Deco
   notes only. Local +Z = Christina St front, depth extends -Z. */
function imperialTheatre(opts) {
  var yr = yearOf(opts, 2026), g = grp('imperialTheatre', yr);
  if (yr < 1936) return absent(g);
  var dark = yr >= 1988 && yr < 1996;
  var ST = 0xd8c49a, ST2 = 0xb7a37e, BR = 0xa87a54, TEAL = 0x1a1a1c, i; /* SV 2026: buff striped brick, black marquee */
  box(g, 26, 11, 46, 0, 5.5, -26, BR);                              /* auditorium block */
  box(g, 26.6, 0.6, 46.6, 0, 11.2, -26, ST2);
  box(g, 18, 15, 10, 0, 7.5, -46, 0x7c4e3a);                        /* fly tower [est.] */
  box(g, 20, 13.5, 5, 0, 6.75, -2.5, ST);                           /* facade block */
  box(g, 14, 15.2, 4.2, 0, 7.6, -2.1, ST);                          /* stepped centre */
  box(g, 8, 16.8, 3.6, 0, 8.4, -1.8, 0xd6c6a4);                     /* deco pylon */
  box(g, 2.2, 12, 5.4, -10.6, 6, -2.7, ST2); box(g, 2.2, 12, 5.4, 10.6, 6, -2.7, ST2);
  for (i = 0; i < 5; i++) box(g, 0.35, 9.5, 0.3, -5.6 + i * 2.8, 8.6, 0.12, ST2); /* vertical fins */
  for (i = 0; i < 7; i++) box(g, 19.6, 0.55, 0.22, 0, 5.6 + i * 1.35, 0.08, i % 2 ? 0xc4a878 : 0xe4d2a8); /* buff brick striping */
  box(g, 20, 4.1, 0.35, 0, 2.05, 0.12, 0x9fd4c0);                 /* mint vitrolite ground */
  box(g, 20, 0.85, 0.4, 0, 4.45, 0.14, 0xa83226);                 /* red band */
  sign(g, yr >= 1996 ? 'IMPERIAL' : 'CAPITOL', 18, 2.6, 0, 17.6, -1.6, 0, '#ffffff', '#a83226'); /* huge roof letters */
  for (i = 0; i < 3; i++) win(g, 1.5, 4.2, -4.4 + i * 4.4, 10.6, 0.14, 0, ST2, !dark);
  /* sunburst medallion, original abstract deco motif */
  cyl(g, 1.55, 1.55, 0.24, 20, 0, 14.9, 0.1, 0xc9a227, 0, Math.PI / 2);
  for (i = 0; i < 9; i++) { var a = (i / 8 - 0.5) * Math.PI * 0.95;
    var ray = box(g, 0.16, 1.15, 0.14, Math.sin(a) * 2.05, 14.9 + Math.cos(a) * 2.05, 0.08, 0xc9a227);
    ray.rotation.z = -a; }
  /* marquee + ticket booth + doors */
  var mq = new THREE.Group(); mq.position.set(0, 4.35, 0.1); g.add(mq);
  box(mq, 15, 0.3, 3.6, 0, 0.85, 1.8, 0x1a1a1c);
  box(mq, 15, 1.45, 0.24, 0, 0, 3.55, 0x1c3d3b);
  box(mq, 0.24, 1.45, 3.6, -7.5, 0, 1.8, 0x1c3d3b); box(mq, 0.24, 1.45, 3.6, 7.5, 0, 1.8, 0x1c3d3b);
  sign(mq, dark ? '' : (yr >= 1996 ? 'IMPERIAL' : 'CAPITOL'), 13.6, 1.2, 0, 0, 3.72, 0,
    dark ? '#555555' : '#ffd98a', '#1a1a1c'); /* black marquee, yellow bulbs */
  if (!dark) for (i = 0; i < 16; i++) sph(mq, 0.09, -7.1 + i * 0.95, -0.85, 3.62, 0xffd98a);
  /* vertical blade sign, plain text */
  box(g, 0.35, 8.6, 1.7, 0, 12.6, 1.15, TEAL);
  sign(g, dark ? '' : (yr >= 1996 ? 'IMPERIAL' : 'CAPITOL'), 1.55, 8.2, 0, 12.6, 2.04, 0, '#ffd98a', '#24504e');
  for (i = 0; i < 5; i++) door(g, 1.35, 2.9, -5.6 + i * 2.8, 1.47, 0.34, 0, dark ? 0x4a4238 : 0xa83226); /* red doors */
  cyl(g, 0.85, 0.95, 2.5, 8, 0, 1.25, 2.5, ST2);                    /* ticket booth */
  add(g, new THREE.CylinderGeometry(0.72, 0.72, 1.25, 8), glassMat(!dark), 0, 1.75, 2.5);
  cone(g, 1.05, 0.7, 8, 0, 2.85, 2.5, TEAL);
  for (i = 0; i < 4; i++) {                                          /* poster cases */
    box(g, 1.35, 2.1, 0.16, -8.6 + (i % 2) * 17.2, 2.0, 0.14, 0x333333);
    box(g, 1.1, 1.85, 0.18, -8.6 + (i % 2) * 17.2, 2.0, 0.15, dark ? 0x6a625a : (i < 2 ? 0xa84a3a : 0x3a5a7a));
  }
  if (dark) for (i = 0; i < 5; i++) box(g, 1.5, 2.9, 0.1, -5.6 + i * 2.8, 1.47, 0.3, 0x7a6a52); /* boarded */
  for (i = 0; i < 6; i++) {                                          /* side exits / vents */
    door(g, 1.1, 2.4, -13.06, 1.22, -10 - i * 6.5, -Math.PI / 2, 0x4a3826);
    win(g, 1.0, 1.6, 13.06, 7.5, -10 - i * 6.5, Math.PI / 2, ST2);
  }
  sign(g, yr >= 1996 ? 'IMPERIAL THEATRE' : 'CAPITOL THEATRE', 11, 0.85, 0, 3.55, 0.36, 0, '#ffffff', '#a83226');
  return g;
}

/* ============ 2. Sarnia City Hall, 255 Christina St N ============
   Opened 7 May 1965 [documented]; three-storey volume intersecting a
   one-storey volume, raised on a plinth behind an urban plaza, silver
   grey Queenston limestone + Canadian granite, Front St entrance a
   limestone portal in a transparent lobby wall, armorial crest on a
   limestone panel [documented, Docomomo]. OSM footprint 42.6 x 52.1 m,
   h7.1 (plinth/lobby level in data; modelled ~13 m for 3 storeys).
   Local +Z = Christina St / plaza front (east). */
function sarniaCityHall(opts) {
  var yr = yearOf(opts, 2026), g = grp('sarniaCityHall', yr);
  if (yr < 1965) return absent(g);
  var LS = 0xcfc8b8, LS2 = 0xb8b0a0, GR = 0x6a6e72, i, fl;
  box(g, 52, 1.1, 42, 0, 0.55, 0, GR);                              /* plinth */
  box(g, 58, 0.25, 18, 0, 0.13, 27, 0xcac2b0);                      /* plaza slab */
  cyl(g, 4.6, 4.9, 0.55, 20, 0, 0.28, 29, LS2);                     /* plaza circle [est.] */
  cyl(g, 4.1, 4.1, 0.16, 20, 0, 0.6, 29, 0x7a9a6a);
  box(g, 46, 12.6, 30, -2, 7.4, -4, LS);                            /* 3-storey volume */
  box(g, 46.7, 0.65, 30.7, -2, 13.95, -4, LS2);
  box(g, 38, 1.2, 23, -2, 14.7, -4, 0x8a8e92);
  box(g, 30, 4.6, 20, 9, 3.4, 10, LS);                              /* 1-storey volume */
  box(g, 30.7, 0.55, 20.7, 9, 5.95, 10, LS2);
  for (fl = 0; fl < 3; fl++) for (i = 0; i < 10; i++) {             /* ribbon windows */
    var wx = -21.5 + i * 4.35;
    add(g, new THREE.BoxGeometry(3.3, 2.15, 0.22), glassMat(fl === 0), wx, 3.4 + fl * 4.05, 11.06);
    add(g, new THREE.BoxGeometry(3.3, 2.15, 0.22), glassMat(false), wx, 3.4 + fl * 4.05, -19.06);
    box(g, 0.55, 12.6, 0.35, wx - 2.15, 7.4, 11.05, LS2);           /* limestone piers */
  }
  for (fl = 0; fl < 3; fl++) for (i = 0; i < 6; i++) {
    win(g, 2.6, 2.15, -25.06, 3.4 + fl * 4.05, -15 + i * 4.6, -Math.PI / 2, LS2);
    win(g, 2.6, 2.15, 21.06, 3.4 + fl * 4.05, -15 + i * 4.6, Math.PI / 2, LS2);
  }
  /* transparent lobby + limestone portal + crest panel [documented] */
  add(g, new THREE.BoxGeometry(24, 3.9, 0.3), glassMat(true), 9, 3.15, 20.06);
  for (i = 0; i < 9; i++) box(g, 0.16, 3.9, 0.36, -2 + i * 2.75, 3.15, 20.08, 0x3c3c40);
  box(g, 7.5, 5.2, 0.9, 9, 3.7, 20.35, 0xdcd4c2);                   /* portal */
  door(g, 1.5, 3.1, 7.8, 2.65, 20.85, 0, 0x2c3438); door(g, 1.5, 3.1, 10.2, 2.65, 20.85, 0, 0x2c3438);
  box(g, 3.4, 2.6, 0.3, -14, 8.8, 11.25, 0xdcd4c2);                 /* crest panel, abstract */
  cyl(g, 0.95, 0.95, 0.22, 16, -14, 8.95, 11.45, 0x8a6a34, 0, Math.PI / 2);
  box(g, 1.1, 1.3, 0.24, -14, 8.55, 11.46, 0x33415e);
  sign(g, 'SARNIA CITY HALL', 12.5, 0.95, 9, 6.75, 20.45, 0, '#3a3428', '#dcd4c2');
  sign(g, '255', 1.6, 0.8, 15.5, 3.2, 20.9, 0, '#3a3428', '#dcd4c2');
  steps(g, 16, 4, 9, 0, 21.2, 0, LS2);
  for (i = 0; i < 3; i++) {                                          /* flag poles */
    cyl(g, 0.05, 0.07, 11, 7, -10 + i * 10, 5.5, 31, 0xd8d8d8);
    box(g, 2.1, 1.05, 0.04, -8.9 + i * 10, 10.35, 31, i === 1 ? 0xa83226 : 0x33415e);
  }
  return g;
}

/* ============ 3. Lawrence House, 127 Christina St S, Sarnia ============
   Queen Anne house built 1892 (1893 in one source) for lumber baron
   William F. Lawrence, $30,000, NW corner Wellington/Christina
   [documented]; conical tower, circular bay window SE corner second
   level, tall decorated chimney south side, stained glass [documented];
   family home to 1940, vacant furnished 1940-77, donated 1977,
   restored 1986 as library art/AV centre, Lawrence House Centre for
   the Arts opened 17 June 2001 [documented]. OSM footprint 19.6x14.8.
   Local +Z = Christina St front (east); tower at local SE = +X/+Z. */
function lawrenceHouse(opts) {
  var yr = yearOf(opts, 2026), g = grp('lawrenceHouse', yr);
  if (yr < 1892) return absent(g);
  var vacant = yr >= 1940 && yr < 1986;
  var BR = 0x7e4030, ST = 0xd8cbb2, SL = 0x4a4e56, i;
  box(g, 15, 7.6, 12, -1, 3.8, -1, BR);
  box(g, 15.5, 0.9, 12.5, -1, 0.45, -1, 0x9a9284);
  var hip = cone(g, 1, 3.6, 4, -1, 9.4, -1, SL);                    /* slate roof */
  hip.scale.set(11.4, 1, 9.4); hip.rotation.y = Math.PI / 4;
  gable(g, 7, 2.6, 6, -4.5, 7.6, 2.2, SL, 0);                       /* front gable [est.] */
  cyl(g, 0.09, 0.09, 1.3, 6, -4.5, 10.8, 2.2, 0x333333); sph(g, 0.22, -4.5, 11.55, 2.2, 0xc9a227);
  /* conical tower, SE corner [documented] */
  cyl(g, 2.35, 2.6, 10.6, 14, 6.2, 5.3, 3.6, BR);
  cone(g, 3.0, 3.4, 14, 6.2, 12.3, 3.6, 0x3f4a44);
  cyl(g, 0.07, 0.07, 1.5, 6, 6.2, 14.7, 3.6, 0x333333); sph(g, 0.24, 6.2, 15.55, 3.6, 0xc9a227);
  for (i = 0; i < 3; i++) archWin(g, 0.95, 1.9, 6.2, 2.6 + i * 3.1, 6.05, 0, ST, !vacant);
  archWin(g, 0.9, 1.8, 8.55, 5.6, 3.6, Math.PI / 2, ST, !vacant);
  /* circular bay, SE second level [documented] */
  cyl(g, 1.7, 1.7, 3.1, 12, 3.4, 5.4, 5.15, BR);
  cone(g, 1.95, 1.15, 12, 3.4, 7.55, 5.15, SL);
  for (i = 0; i < 3; i++) { var a = (i - 1) * 0.62;
    win(g, 0.8, 1.7, 3.4 + Math.sin(a) * 1.72, 5.45, 5.15 + Math.cos(a) * 1.72, a, ST, !vacant); }
  /* tall decorated chimney, south side [documented] = local +X */
  box(g, 1.15, 11.5, 1.15, 6.9, 5.75, -3.4, 0x8a4636);
  box(g, 1.5, 0.5, 1.5, 6.9, 9.6, -3.4, ST); box(g, 1.45, 0.45, 1.45, 6.9, 11.6, -3.4, ST);
  box(g, 0.8, 2.0, 0.8, -6.5, 9.8, -3, 0x8a4636);
  /* porch + entrance + windows */
  box(g, 9.5, 0.3, 2.6, -3.6, 3.25, 6.1, SL);
  for (i = 0; i < 4; i++) cyl(g, 0.11, 0.13, 3.1, 8, -7.8 + i * 2.8, 1.65, 7.15, 0xf0ead8);
  box(g, 9.5, 0.25, 2.7, -3.6, 0.13, 6.1, 0xb8b0a0);
  door(g, 1.25, 2.7, -3.6, 1.5, 5.06, 0, 0x33261a);
  archWin(g, 1.15, 2.2, -6.6, 2.1, 5.06, 0, ST, !vacant);
  archWin(g, 1.15, 2.2, -0.6, 2.1, 5.06, 0, ST, !vacant);
  for (i = 0; i < 4; i++) {
    win(g, 1.05, 1.9, -7 + i * 3.1, 5.9, 5.06, 0, ST, !vacant);
    win(g, 1.05, 1.9, -7 + i * 3.1, 5.9, -7.06, Math.PI, ST, false);
    win(g, 1.05, 1.9, -7 + i * 3.1, 2.2, -7.06, Math.PI, ST, false);
  }
  for (i = 0; i < 3; i++) win(g, 1.05, 1.9, -8.56, 2.4 + (i % 2) * 3.4, -4 + i * 3.2, -Math.PI / 2, ST, !vacant);
  /* stained-glass transom hint, abstract colour panes */
  box(g, 1.5, 0.55, 0.14, -3.6, 3.25, 5.1, vacant ? 0x5a5e62 : 0x7a4a7a);
  if (yr >= 2001) sign(g, 'LAWRENCE HOUSE', 5.6, 0.62, -3.6, 3.85, 7.45, 0, '#f4ecd8', '#33413a');
  else if (yr >= 1986) sign(g, 'LAWRENCE HOUSE', 5.6, 0.62, -3.6, 3.85, 7.45, 0, '#f4ecd8', '#5a4632');
  box(g, 2.2, 0.1, 7, -3.6, 0.05, 10.5, 0xcac2b0);
  return g;
}

/* ============ 4. Stones 'N Bones / Park Theatre, 223 Christina St N ====
   Building was the Crystal Theatre by 1917 (468 seats early 1930s),
   remodelled/enlarged and reopened as Park Theatre by 1942 (619 seats),
   closed by 1963 [documented, Cinema Treasures]; Stones 'N Bones
   Museum founded 1994 in Bayside Mall, at 223 Christina by 2008,
   10,000 sq ft / 2 floors [documented]; collection donated to Lambton
   County, Christina St museum closed Sept 2026, relocation to Sarnia
   Library planned [documented 2026]. OSM footprint 55.6 long x 14.1
   wide: narrow Christina front (east), auditorium depth west.
   Local +Z = Christina front. */
function stonesNBones(opts) {
  var yr = yearOf(opts, 2026), g = grp('stonesNBones', yr);
  if (yr < 1917) return absent(g);
  var museum = yr >= 2008, park = yr >= 1942 && yr < 1963, crystal = yr < 1942;
  var BR = 0x8a5a44, ST = 0xd8cbb2, i;
  box(g, 15, 8.6, 48, 0, 4.3, -27, BR);                             /* auditorium */
  box(g, 15.6, 0.55, 48.6, 0, 8.85, -27, ST);
  box(g, 11, 11, 8, 0, 5.5, -49, 0x7c4e3a);                         /* stage house [est.] */
  box(g, 16.5, 10.2, 4.5, 0, 5.1, -2.2, museum ? 0xc4b294 : BR);    /* front block */
  box(g, 17.1, 0.6, 5.1, 0, 10.45, -2.2, ST);
  box(g, 10, 1.7, 4.8, 0, 11.4, -2.2, ST);                          /* parapet sign panel */
  for (i = 0; i < 4; i++) win(g, 1.4, 2.6, -5.7 + i * 3.8, 7.4, 0.1, 0, ST, museum || park || crystal);
  /* marquee (theatre eras) / museum canopy */
  var mq = new THREE.Group(); mq.position.set(0, 4.1, 0.1); g.add(mq);
  box(mq, 13, 0.28, 3.2, 0, 0.75, 1.6, museum ? 0x5a4632 : 0x7a2e2e);
  box(mq, 13, 1.3, 0.24, 0, 0, 3.15, museum ? 0x4a3826 : 0x5e2222);
  sign(mq, museum ? "STONES 'N BONES" : (park ? 'PARK' : (crystal ? 'CRYSTAL' : '')),
    11.6, 1.05, 0, 0, 3.32, 0, '#ffd98a', museum ? '#4a3826' : '#5e2222');
  if (park || crystal) for (i = 0; i < 13; i++) sph(mq, 0.085, -5.7 + i * 0.95, -0.75, 3.22, 0xffd98a);
  for (i = 0; i < 4; i++) door(g, 1.3, 2.8, -4.8 + i * 3.2, 1.42, 0.12, 0, 0x2c3438);
  cyl(g, 0.8, 0.9, 2.4, 8, 0, 1.2, 2.2, ST);
  add(g, new THREE.CylinderGeometry(0.68, 0.68, 1.15, 8), glassMat(museum || park), 0, 1.65, 2.2);
  if (museum) {
    /* abstract ammonite spiral + fossil case hints, original geometry */
    add(g, new THREE.TorusGeometry(1.05, 0.3, 8, 20), mat(0x9a7a52), -5.9, 2.2, 0.35);
    sph(g, 0.42, -5.9, 2.2, 0.35, 0x7a5e3c, 0.8);
    box(g, 2.6, 1.5, 0.35, 5.9, 1.6, 0.25, 0x33413a);
    sign(g, 'MUSEUM', 2.4, 0.55, 5.9, 2.75, 0.3, 0, '#f4ecd8', '#33413a');
    sign(g, "STONES 'N BONES MUSEUM", 9.4, 1.25, 0, 11.4, 0.28, 0, '#f4ecd8', '#4a3826');
  } else if (park || crystal) {
    sign(g, park ? 'PARK THEATRE' : 'CRYSTAL THEATRE', 9.4, 1.25, 0, 11.4, 0.28, 0, '#ffd98a', '#5e2222');
    for (i = 0; i < 2; i++) { box(g, 1.35, 2.1, 0.16, -7 + i * 14, 2.0, 0.14, 0x333333);
      box(g, 1.1, 1.85, 0.18, -7 + i * 14, 2.0, 0.15, i ? 0x3a5a7a : 0xa84a3a); }
  }
  for (i = 0; i < 7; i++) {
    win(g, 1.0, 1.7, -7.56, 5.6, -9 - i * 6, -Math.PI / 2, ST, museum);
    door(g, 1.05, 2.3, 7.56, 1.17, -9 - i * 6, Math.PI / 2, 0x4a3826);
  }
  return g;
}

/* ============ 5. Federal Building, 526 Water St, Port Huron ============
   1873-77, Alfred B. Mullett, oldest Michigan federal building still
   occupied [documented, GSA/SAH]; three storeys, Renaissance Revival,
   limestone ground level + sandstone upper, nine bays N/S, five bays
   E/W, centred three-bay pedimented pavilions N/S, pilasters, bracketed
   cornice, octagonal cupola with windows/pilasters/pediments, copper
   mansard roof with oval windows [documented]; rear addition 1932-33
   [documented]. OSM footprint 36.2 x 43.1 m, h13.4. Local +Z = north
   (Water St / Black River) front; addition extends -Z (south). */
function federalBuilding(opts) {
  var yr = yearOf(opts, 2026), g = grp('federalBuilding', yr);
  if (yr < 1877) return absent(g);
  var LS = 0xd6c9a8, SAND = 0xc9a878, TRIM = 0xe6dcc4, COP = 0x5e7268, i, fl;
  var W = 36, D = 34, H = 13.4;
  box(g, W, 4.4, D, 0, 2.2, 0, LS);                                 /* limestone base */
  box(g, W, H - 4.4, D, 0, 4.4 + (H - 4.4) / 2, 0, SAND);           /* sandstone upper */
  box(g, W + 0.5, 0.55, D + 0.5, 0, 4.55, 0, TRIM);                 /* belt course */
  box(g, W + 0.5, 0.5, D + 0.5, 0, 0.55, 0, TRIM);                  /* water table */
  corniceAt(g, W, D, H + 0.15, 0, TRIM);
  /* copper mansard: truncated pyramid + flat deck */
  var mans = cone(g, 1, 3.4, 4, 0, H + 2.1, 0, COP);
  mans.scale.set(W * 0.74, 1, D * 0.74); mans.rotation.y = Math.PI / 4;
  box(g, W * 0.52, 0.5, D * 0.52, 0, H + 3.95, 0, COP);
  for (i = 0; i < 7; i++) {                                          /* oval mansard windows */
    var ox = -13.5 + i * 4.5;
    cyl(g, 0.55, 0.55, 0.22, 12, ox, H + 1.55, D / 2 - 1.15, TRIM, 0, Math.PI / 2 - 0.42);
    cyl(g, 0.42, 0.42, 0.24, 12, ox, H + 1.55, D / 2 - 1.1, 0x2c3e46, 0, Math.PI / 2 - 0.42);
    cyl(g, 0.55, 0.55, 0.22, 12, ox, H + 1.55, -D / 2 + 1.15, TRIM, 0, Math.PI / 2 + 0.42);
  }
  /* octagonal cupola [documented] */
  var cu = new THREE.Group(); cu.position.set(0, H + 4.1, 0); g.add(cu);
  cyl(cu, 4.6, 5.0, 1.0, 8, 0, 0.5, 0, TRIM);
  cyl(cu, 3.9, 3.9, 3.6, 8, 0, 2.8, 0, SAND);
  for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2 + Math.PI / 8;
    win(cu, 1.25, 2.5, Math.cos(a) * 3.92, 2.85, Math.sin(a) * 3.92, -a + Math.PI / 2, TRIM, true);
    box(cu, 0.4, 3.6, 0.4, Math.cos(a + 0.39) * 3.95, 2.8, Math.sin(a + 0.39) * 3.95, TRIM); }
  cyl(cu, 4.5, 4.5, 0.55, 8, 0, 4.85, 0, TRIM);
  cone(cu, 4.35, 3.0, 8, 0, 6.6, 0, COP);                           /* convex mansard cap [est.] */
  cyl(cu, 0.06, 0.06, 1.6, 6, 0, 8.7, 0, 0x333333); sph(cu, 0.26, 0, 9.35, 0, 0xc9a227);
  for (i = 0; i < 4; i++) { var a2 = i * Math.PI / 2;               /* dome oculi */
    cyl(cu, 0.5, 0.5, 0.2, 12, Math.cos(a2) * 2.9, 6.15, Math.sin(a2) * 2.9, TRIM, 0, 0, Math.PI / 2); }
  /* nine-bay fronts with pilasters + pedimented pavilions [documented] */
  var side;
  for (side = -1; side <= 1; side += 2) {
    var zf = side * (D / 2 + 0.06), ry = side > 0 ? 0 : Math.PI;
    box(g, 12.5, H + 0.6, 1.5, 0, (H + 0.6) / 2, side * (D / 2 + 0.55), SAND);
    gable(g, 2.2, 2.5, 13.4, 0, H + 0.85, side * (D / 2 + 0.55), TRIM, Math.PI / 2);
    for (i = 0; i < 9; i++) {
      var bx = -16 + i * 4;
      box(g, 0.65, H - 0.8, 0.32, bx - 2, H / 2, side * (D / 2 + 0.12), TRIM);
      for (fl = 0; fl < 3; fl++) {
        if (fl === 0 && Math.abs(bx) < 3) continue;
        win(g, 1.65, fl === 2 ? 2.1 : 2.7, bx, 2.45 + fl * 4.15, Math.abs(bx) < 7 ? side * (D / 2 + 1.36) : zf, ry, TRIM, fl === 0);
      }
    }
    door(g, 1.6, 3.2, -1.05, 1.62, side * (D / 2 + 1.36), ry, 0x33261a);
    door(g, 1.6, 3.2, 1.05, 1.62, side * (D / 2 + 1.36), ry, 0x33261a);
    steps(g, 8, 4, 0, 0, side * (D / 2 + 1.7), side > 0 ? 0 : Math.PI, LS);
  }
  for (side = -1; side <= 1; side += 2) for (i = 0; i < 5; i++)     /* five-bay sides */
    for (fl = 0; fl < 3; fl++)
      win(g, 1.65, fl === 2 ? 2.1 : 2.7, side * (W / 2 + 0.06), 2.45 + fl * 4.15, -13.6 + i * 6.8, side * Math.PI / 2, TRIM);
  sign(g, 'FEDERAL BUILDING', 10.5, 0.8, 0, 12.35, D / 2 + 1.42, 0, '#4a4234', '#e6dcc4');
  sign(g, '526', 1.7, 0.75, -7.6, 3.5, D / 2 + 0.18, 0, '#4a4234', '#e6dcc4');
  /* rear addition 1932-33 [documented], massing estimated */
  if (yr >= 1933) {
    box(g, 26, 10.5, 10, 0, 5.25, -D / 2 - 5, SAND);
    box(g, 26.6, 0.55, 10.6, 0, 10.75, -D / 2 - 5, TRIM);
    box(g, 22, 1.0, 7, 0, 11.5, -D / 2 - 5, COP);
    for (i = 0; i < 6; i++) for (fl = 0; fl < 2; fl++)
      win(g, 1.6, 2.5, -10.5 + i * 4.2, 3.0 + fl * 4.2, -D / 2 - 10.06, Math.PI, TRIM);
    door(g, 1.6, 3.0, 0, 1.52, -D / 2 - 10.08, Math.PI, 0x33261a);
  }
  cyl(g, 0.05, 0.07, 12, 7, 13, 6, D / 2 + 7, 0xd8d8d8);
  box(g, 2.2, 1.15, 0.04, 14.12, 11.3, D / 2 + 7, 0x33415e);
  return g;
}

/* ============ 6. Birchwood Mall, 4350 24th Ave, Fort Gratiot ============
   Enclosed mall, 1 floor, ~729k sq ft, food court + antique carousel,
   neon archways at opening mostly removed later [documented]; opened
   Oct 1990 / Apr 1991 (sources differ, flagged) with Target, Sears,
   JCPenney, Prange's [documented]. Anchor eras: Prange's->Younkers
   1992 ->Carson's 2013 ->closed 2018 ->Dunham's 2020; Hudson's added
   1997 ->Marshall Field's 2001 ->Macy's 2006 ->closed 2018 ->CubeSmart
   2021; Sears closed Mar 2016 [documented]. Pylon sign retired Sept
   2025 [documented in reference index]. OSM main footprint bbox
   182x390 m + separate anchor footprints; modelled as simplified long
   spine with anchor masses (positions estimated, verify on aerial).
   Local +Z = east front to 24th Ave; local X runs N-S (rotation 90). */
function birchwoodMall(opts) {
  var yr = yearOf(opts, 2026), g = grp('birchwoodMall', yr);
  if (yr < 1990) return absent(g);
  var WALL = 0xcbbfa8, WALL2 = 0xb8a888, ROOF = 0x8a8e92, i;
  box(g, 300, 8.5, 92, 0, 4.25, -18, WALL);                         /* mall spine */
  box(g, 304, 0.7, 96, 0, 8.8, -18, WALL2);
  box(g, 286, 1.5, 74, 0, 9.7, -18, ROOF);
  for (i = 0; i < 7; i++) {                                          /* skylight strips */
    box(g, 26, 1.1, 9, -126 + i * 42, 10.6, -18, 0x9ac4d4);
    box(g, 27, 0.35, 10, -126 + i * 42, 10.15, -18, WALL2);
  }
  for (i = 0; i < 12; i++) box(g, 7, 1.6, 10, -132 + i * 24, 10.4, -44, ROOF); /* roof plant */
  /* east entrance pavilions + glass */
  var entr = [-105, -35, 35, 105];
  for (i = 0; i < entr.length; i++) {
    box(g, 30, 10.5, 9, entr[i], 5.25, 31, WALL2);
    var ped = cone(g, 1, 3.2, 4, entr[i], 12.3, 31, 0x6a7a72);
    ped.scale.set(21, 1, 7.5); ped.rotation.y = Math.PI / 4;
    add(g, new THREE.BoxGeometry(20, 5.2, 0.35), glassMat(true), entr[i], 2.9, 35.65);
    for (var m = 0; m < 7; m++) box(g, 0.18, 5.2, 0.4, entr[i] - 9 + m * 3, 2.9, 35.68, 0x3c3c40);
    box(g, 24, 0.4, 4.5, entr[i], 6.0, 37.5, WALL2);
    sign(g, 'BIRCHWOOD MALL', 17, 1.25, entr[i], 8.6, 35.72, 0, '#f4ecd8', '#4a5a52');
  }
  for (i = 0; i < 26; i++) {                                         /* storefront band */
    if (entr.some(function (e) { return Math.abs(e - (-137.5 + i * 11)) < 17; })) continue;
    add(g, new THREE.BoxGeometry(7.5, 4.2, 0.3), glassMat(i % 3 === 0), -137.5 + i * 11, 2.6, 28.15);
    box(g, 1.1, 8.5, 0.5, -142.5 + i * 11, 4.25, 28.1, WALL2);
  }
  /* anchor masses with era plain-text signs (no logos) */
  function anchor(x, z, w, d, h, label, sub) {
    box(g, w, h, d, x, h / 2, z, 0xbfb098);
    box(g, w + 0.8, 0.7, d + 0.8, x, h + 0.3, z, WALL2);
    box(g, w * 0.8, 1.2, d * 0.7, x, h + 1.1, z, ROOF);
    if (label) sign(g, label, Math.min(w * 0.72, 34), 2.6, x, h - 2.2, z + d / 2 + 0.25, 0, '#ffffff', sub || '#4a4a4e');
    add(g, new THREE.BoxGeometry(w * 0.5, 4.6, 0.35), glassMat(true), x, 2.6, z + d / 2 + 0.18);
    for (var k = 0; k < 6; k++) box(g, 0.2, 4.6, 0.42, x - w * 0.25 + k * w * 0.1, 2.6, z + d / 2 + 0.2, 0x3c3c40);
  }
  anchor(-168, -6, 62, 78, 11, 'TARGET', '#8c2f26');                 /* north anchor [est. pos] */
  anchor(168, -6, 62, 78, 11, 'JCPENNEY', '#33415e');                /* south anchor [est. pos] */
  anchor(-88, -78, 74, 52, 11.5,
    yr < 1992 ? "PRANGE'S" : yr < 2013 ? 'YOUNKERS' : yr < 2018 ? "CARSON'S" : yr < 2020 ? '' : "DUNHAM'S SPORTS",
    '#5a3a5e');
  if (yr >= 1997) anchor(88, -78, 74, 52, 11.5,
    yr < 2001 ? "HUDSON'S" : yr < 2006 ? "MARSHALL FIELD'S" : yr < 2018 ? "MACY'S" : yr < 2021 ? '' : 'CUBESMART',
    '#2e5a4c');
  anchor(0, -84, 80, 46, 11, yr < 2016 ? 'SEARS' : '', '#2c3438');   /* west anchor [est. pos] */
  if (yr >= 2016) sign(g, 'AMC BIRCHWOOD 10', 24, 1.7, 58, 7.6, 28.35, 0, '#ffd98a', '#5e2222');
  /* roadside pylon, retired Sept 2025 [documented] */
  if (yr < 2026) {
    cyl(g, 0.55, 0.75, 17, 10, -35, 8.5, 78, 0x8a8e92);
    box(g, 15, 6.5, 1.1, -35, 19.5, 78, 0x4a5a52);
    sign(g, 'BIRCHWOOD', 14, 2.5, -35, 21.2, 78.62, 0, '#ffffff', '#4a5a52');
    sign(g, 'MALL', 8, 2.0, -35, 18.2, 78.62, 0, '#ffd98a', '#4a5a52');
  }
  box(g, 330, 0.12, 46, 0, 0.06, 58, 0x9a9a9a);                      /* east parking apron */
  for (i = 0; i < 18; i++) box(g, 0.18, 0.06, 40, -153 + i * 18, 0.14, 58, 0xe8e8e8);
  for (i = 0; i < 8; i++) { cyl(g, 0.09, 0.11, 7.5, 7, -140 + i * 40, 3.75, 66, 0x6a6e72);
    box(g, 2.4, 0.18, 0.5, -140 + i * 40, 7.55, 66, 0xd8d8c8); }
  return g;
}

/* ============ 7. SC4 campus, 323 Erie St, Port Huron ============
   Port Huron Junior College founded 1923, Ladies of the Maccabees
   building 1928-57 (that building is NOT this campus model), North
   Building acquired 1963, Clara E. Mackenzie + A.J. Theisen opened
   1960s, College Center + Fine Arts 1970s, library into expanded
   College Center 2006, Fieldhouse/Experience Center 2010s
   [documented, SC4]. Main Building four storeys, admin/classrooms
   [documented]. OSM: Main footprint 81x50 h14 centre (1794,2426);
   neighbouring school footprints used for block offsets [estimated
   assignment]. Origin = Main Building centre, +Z = east (Erie St).
   Era gates are decade-bracketed where SC4 sources give only decades. */
function sc4Campus(opts) {
  var yr = yearOf(opts, 2026), g = grp('sc4Campus', yr);
  if (yr < 1957) return absent(g); /* Erie St campus era; Maccabees bldg elsewhere */
  var BR = 0x8a4e38, BR2 = 0x9a6a4e, ST = 0xd8cbb2, i, fl;
  function block(x, z, w, d, h, c, label, floors) {
    var b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
    box(b, w, h, d, 0, h / 2, 0, c);
    box(b, w + 0.7, 0.6, d + 0.7, 0, h + 0.25, 0, ST);
    box(b, w * 0.78, 1.1, d * 0.7, 0, h + 1.0, 0, 0x6a625a);
    var cols = Math.max(3, Math.round(w / 4.2));
    for (fl = 0; fl < floors; fl++) {
      var wy = 2.3 + fl * (h - 2.6) / Math.max(1, floors - 0.4);
      add(b, new THREE.BoxGeometry(w * 0.88, 2.1, 0.22), glassMat(fl === 0), 0, wy, d / 2 + 0.06);
      add(b, new THREE.BoxGeometry(w * 0.88, 2.1, 0.22), glassMat(false), 0, wy, -d / 2 - 0.06);
      for (i = 0; i <= cols; i++) {
        var wx = -w * 0.44 + i * w * 0.88 / cols;
        box(b, 0.5, 2.3, 0.3, wx, wy, d / 2 + 0.07, ST);
        box(b, 0.5, 2.3, 0.3, wx, wy, -d / 2 - 0.07, ST);
      }
    }
    if (label) sign(b, label, Math.min(w * 0.8, 26), 0.95, 0, h - 1.15, d / 2 + 0.18, 0, '#f4ecd8', '#33415e');
    return b;
  }
  /* Main Building: 4 storeys [documented], long axis E-W in OSM */
  var main = block(0, 0, 48, 72, 14.5, BR, yr >= 1968 ? 'SC4 MAIN BUILDING' : 'PORT HURON JUNIOR COLLEGE', 4);
  box(main, 14, 5.2, 3.2, 0, 2.6, 37.2, ST);                        /* Erie entrance [est.] */
  add(main, new THREE.BoxGeometry(11, 3.8, 0.35), glassMat(true), 0, 2.4, 38.9);
  box(main, 16, 0.4, 4.6, 0, 5.45, 38.2, ST);
  sign(main, '323 ERIE', 6.5, 0.8, 0, 6.35, 38.95, 0, '#33415e', '#d8cbb2');
  steps(main, 12, 3, 0, 0, 39.4, 0, ST);
  if (yr >= 1963) block(-70, -18, 44, 40, 11, BR2, 'NORTH BUILDING', 3);      /* acquired 1963 */
  if (yr >= 1966) block(-70, 14, 46, 42, 13, 0xa87a5a, 'CLARA E. MACKENZIE', 3); /* 1960s bracket */
  if (yr >= 1968) block(-38, -52, 40, 34, 12, BR2, 'A.J. THEISEN', 3);       /* 1960s bracket */
  if (yr >= 1974) block(88, -6, 52, 44, 10, 0xb08a68, yr >= 2006 ? 'COLLEGE CENTER - LIBRARY' : 'COLLEGE CENTER', 2);
  if (yr >= 1976) block(88, 40, 44, 36, 11, BR, 'FINE ARTS', 2);             /* 1970s bracket */
  if (yr >= 2014) block(-112, 30, 38, 34, 12, 0x7a8a92, 'EXPERIENCE CENTER', 3); /* 2010s bracket */
  /* campus green, paths, sign */
  box(g, 190, 0.1, 26, 10, 0.05, 52, 0x7a9a6a);
  box(g, 4, 0.12, 60, 0, 0.06, 66, 0xcac2b0);
  box(g, 150, 0.12, 3.5, 10, 0.06, 52, 0xcac2b0);
  if (yr >= 1968) {
    box(g, 9, 2.6, 0.7, 14, 1.7, 58, ST);
    sign(g, 'SC4', 7.5, 1.7, 14, 1.85, 58.42, 0, '#ffffff', '#33415e');
  }
  cyl(g, 0.05, 0.07, 11, 7, -14, 5.5, 56, 0xd8d8d8);
  box(g, 2.1, 1.05, 0.04, -12.9, 10.35, 56, 0x33415e);
  return g;
}

/* ============ 8. SC4 Fieldhouse, 400 Erie St ============
   Opened 3 Oct 2016, 25,000 sq ft, main competition court + 3 cross
   courts [documented]; housed in the former McMorran pavilion (1964)
   beside the 150 ft octagonal tower, which batch 1 already models as
   part of McMorran Place — tower is NOT remodelled here. This builder
   is the Fieldhouse-era Erie St frontage/signage overlay; integrator
   must not double-place it over batch-1 pavilion geometry without
   suppressing/choosing one. Facade detail estimated (reference index
   grade C, Google gap-fill flagged, none viewed this pass).
   Local +Z = east (Erie St). Absent before 2016. */
function sc4Fieldhouse(opts) {
  var yr = yearOf(opts, 2026), g = grp('sc4Fieldhouse', yr);
  if (yr < 2016) return absent(g);
  var BR = 0x9a5a42, ST = 0xd9cfb8, i;
  box(g, 46, 11, 34, 0, 5.5, -10, BR);
  box(g, 46.7, 0.65, 34.7, 0, 11.25, -10, ST);
  box(g, 40, 1.6, 27, 0, 12.3, -10, 0x6a625a);
  add(g, new THREE.BoxGeometry(36, 7.6, 0.4), glassMat(true), 0, 4.6, 7.15); /* glass front [est.] */
  for (i = 0; i < 13; i++) box(g, 0.22, 7.6, 0.48, -18 + i * 3, 4.6, 7.18, 0x3c3c40);
  for (i = 0; i < 4; i++) box(g, 36, 0.22, 0.48, 0, 1.6 + i * 2.0, 7.18, 0x3c3c40);
  box(g, 40, 0.45, 5.5, 0, 8.85, 9.2, ST);
  sign(g, 'SC4 FIELDHOUSE', 22, 1.7, 0, 10.15, 7.35, 0, '#ffffff', '#33415e');
  for (i = 0; i < 4; i++) door(g, 1.5, 3.0, -6.3 + i * 4.2, 1.52, 7.42, 0, 0x2c3438);
  for (i = 0; i < 6; i++) {
    win(g, 1.6, 3.2, -23.06, 6.2, -22 + i * 5, -Math.PI / 2, ST, true);
    win(g, 1.6, 3.2, 23.06, 6.2, -22 + i * 5, Math.PI / 2, ST, true);
  }
  box(g, 52, 0.12, 18, 0, 0.06, 15, 0xcac2b0);
  sign(g, '400 ERIE', 6, 0.8, 16, 3.2, 7.45, 0, '#33415e', '#d9cfb8');
  return g;
}

/* ============ 9-12. Water towers ============
   Reference index grade C: open record thin, Google reference fill
   flagged and not viewed this pass. Forms/lettering from written
   notes in reference-index.md (Port Huron white PORT HURON; Township
   pedestal EST. 1827, white/blue repaint documented 2026; Fort Gratiot
   spheroid, green lettering; LAWSS Sarnia tower on Indian Road between
   Plank and Churchill [documented, city reports]). Heights/diameters
   from structures.json water_tower records (h35) where present.
   Build years are NOT documented in sources checked: era gates below
   are estimated [E] and flagged in meta/placement for verification. */
function tankSigns(g, text, r, y, fg, bg, sub) {
  if (!text) return; /* SV 2026: lettering unverified, do not invent */
  sign(g, text, r * 1.55, r * 0.42, 0, y, r + 0.12, 0, fg, bg);
  sign(g, text, r * 1.55, r * 0.42, 0, y, -r - 0.12, Math.PI, fg, bg);
  if (sub) { sign(g, sub, r * 0.95, r * 0.3, 0, y - r * 0.48, r + 0.12, 0, fg, bg);
             sign(g, sub, r * 0.95, r * 0.3, 0, y - r * 0.48, -r - 0.12, Math.PI, fg, bg); }
}
function legTower(opts, key, gateYear, label, fg, bg, tankC, legC, sub) {
  var yr = yearOf(opts, 2026), g = grp(key, yr);
  if (yr < gateYear) return absent(g);
  var i;
  cyl(g, 7.4, 7.4, 0.5, 20, 0, 0.25, 0, 0xb8b0a0);
  for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2;
    var leg = cyl(g, 0.32, 0.42, 25.5, 8, Math.cos(a) * 4.6, 12.75, Math.sin(a) * 4.6, legC);
    leg.rotation.z = Math.cos(a) * 0.10; leg.rotation.x = -Math.sin(a) * 0.10; }
  for (i = 0; i < 3; i++) add(g, new THREE.TorusGeometry(5.15 - i * 0.55, 0.14, 6, 24),
    mat(legC), 0, 6.5 + i * 7.5, 0, 0, Math.PI / 2);
  cyl(g, 0.8, 0.8, 25, 12, 0, 12.5, 0, legC);                       /* slender riser */
  if (key === 'portHuronWaterTower') {                              /* SV 2026: pale spheroid */
    sph(g, 6.6, 0, 29.4, 0, tankC, 0.9);
  } else {
  cyl(g, 6.3, 4.4, 3.2, 20, 0, 25.4, 0, tankC);                     /* tank belly */
  cyl(g, 6.3, 6.3, 5.6, 20, 0, 29.8, 0, tankC);
  cone(g, 6.55, 2.3, 20, 0, 33.75, 0, tankC);
  }
  cyl(g, 0.07, 0.07, 1.8, 6, 0, 35.6, 0, 0x333333); sph(g, 0.22, 0, 36.55, 0, 0xa83226);
  add(g, new THREE.TorusGeometry(6.55, 0.09, 6, 28), mat(0x555555), 0, 27.6, 0, 0, Math.PI / 2);
  tankSigns(g, label, 6.3, 30.4, fg, bg, sub);
  return g;
}
function pedestalTower(opts, key, gateYear, label, fg, bg, tankC, sub, spheroid) {
  var yr = yearOf(opts, 2026), g = grp(key, yr);
  if (yr < gateYear) return absent(g);
  cyl(g, 6.8, 7.4, 0.6, 20, 0, 0.3, 0, 0xb8b0a0);
  cyl(g, 3.1, 4.1, 22, 16, 0, 11.3, 0, 0xd8d2c2);                   /* concrete pedestal */
  cyl(g, 3.5, 3.5, 0.7, 16, 0, 22.6, 0, 0xb8b0a0);
  door(g, 1.1, 2.3, 0, 1.17, 4.02, 0, 0x4a4a4e);
  if (spheroid) {
    sph(g, 6.6, 0, 28.6, 0, tankC, 0.88);
    cyl(g, 0.08, 0.08, 1.7, 6, 0, 35.2, 0, 0x333333); sph(g, 0.22, 0, 36.1, 0, 0xa83226);
    tankSigns(g, label, 6.35, 29.4, fg, bg, sub);
  } else {
    cyl(g, 6.5, 4.2, 3.4, 20, 0, 24.4, 0, tankC);
    cyl(g, 6.5, 6.5, 5.8, 20, 0, 29.0, 0, tankC);
    cone(g, 6.75, 2.2, 20, 0, 33.0, 0, tankC);
    cyl(g, 6.52, 6.52, 1.5, 20, 0, 26.9, 0, 0x33415e);              /* blue band [documented repaint] */
    tankSigns(g, label, 6.5, 30.2, fg, bg, sub);
  }
  return g;
}
/* Bancroft St city tower: structures.json id 475 at (478,4181), h35 */
function portHuronWaterTower(opts) {
  return legTower(opts, 'portHuronWaterTower', 1965, null, '#33415e', '#f2f0e8', 0xeef0ea, 0xb8bcc0); /* no lettering readable south, verify first */
}
/* Township pedestal: structures.json id 474 at (837,-1910), h35;
   EST. 1827 lettering documented on 2026 repaint, earlier paint est. */
function portHuronTownshipWaterTower(opts) {
  var yr = yearOf(opts, 2026);
  return pedestalTower(opts, 'portHuronTownshipWaterTower', 1975,
    'PORT HURON TOWNSHIP', '#24508e', '#f2f0e8', 0xf2f0e8, yr >= 2026 ? 'EST. 1827' : null, false);
}
/* Fort Gratiot spheroid: structures.json id 445 at (2235,-457), h35 */
function fortGratiotWaterTower(opts) {
  return pedestalTower(opts, 'fortGratiotWaterTower', 1985,
    'FORT GRATIOT', '#2e6a3e', '#f2f0e8', 0xf2f0e8, null, true);
}
/* LAWSS Indian Road tower, Sarnia: location documented between Plank
   and Churchill; exact coords/lettering unverified [E], plain SARNIA */
function sarniaWaterTower(opts) {
  return legTower(opts, 'sarniaWaterTower', 1975, null, '#33415e', '#e8ecec', 0xe8ecec, 0x8a9296); /* not Maps-listed, don't invent */
}

/* ============ 13. Grace Episcopal Church, 1213 6th St, Port Huron ======
   Stone Gothic Revival, built 1889-91, Phillip Floeter & Co.
   [documented]; T-shaped plan, Lake Erie limestone foundation,
   Pointe aux Barques bluestone with buff Amherst stone accents, front
   gable, grey slate roof, massive square tower NE corner 14 ft wide x
   64 ft high, gabled transepts N/S, one-storey round bays with conical
   roofs SE + NW corners [documented, Olde Town survey]; Goulden
   Memorial Chapel 1909-11, Chapel of the Holy Innocents 1977
   [documented]. OSM footprint bbox 45.5x49.4 (whole complex).
   Local +Z = west front to 6th St; tower NE = local -X/-Z corner. */
function graceEpiscopal(opts) {
  var yr = yearOf(opts, 2026), g = grp('graceEpiscopal', yr);
  if (yr < 1891) return absent(g);
  var ST = 0x8a8d90, ST2 = 0xd6c9a8, SL = 0x565a60, i;
  box(g, 15, 8.5, 30, 0, 4.25, -4, ST);                             /* nave */
  box(g, 15.5, 1.1, 30.5, 0, 0.55, -4, 0x9a9284);
  gable(g, 30.5, 4.6, 16.5, 0, 8.5, -4, SL, Math.PI / 2);           /* nave roof, ridge N-S local */
  box(g, 26, 7.8, 11, 0, 3.9, -13, ST);                             /* transepts T-plan */
  gable(g, 27, 3.9, 12.5, 0, 7.8, -13, SL, 0);
  box(g, 11, 7.2, 8, 0, 3.6, -21, ST);                              /* chancel [est.] */
  gable(g, 8.5, 3.4, 12, 0, 7.2, -21, SL, Math.PI / 2);
  /* massive square tower 14x64 ft documented = 4.3 x 19.5 m */
  var t = new THREE.Group(); t.position.set(-8.6, 0, -16.5); g.add(t);
  box(t, 4.6, 17.6, 4.6, 0, 8.8, 0, ST);
  box(t, 5.1, 0.7, 5.1, 0, 17.85, 0, ST2);
  for (i = 0; i < 4; i++) { var a = i * Math.PI / 2;
    archWin(t, 1.5, 3.2, Math.sin(a) * 2.36, 15.2, Math.cos(a) * 2.36, a, ST2, true);
    box(t, 0.55, 2.2, 0.55, Math.cos(a + 0.78) * 2.55, 19.1, Math.sin(a + 0.78) * 2.55, ST);
    cone(t, 0.5, 1.5, 6, Math.cos(a + 0.78) * 2.55, 20.9, Math.sin(a + 0.78) * 2.55, SL); }
  cone(t, 3.1, 2.6, 4, 0, 19.4, 0, SL).rotation.y = Math.PI / 4;
  archWin(t, 1.1, 2.4, 0, 9.5, 2.36, 0, ST2, true);
  door(t, 1.25, 2.7, 0, 1.37, 2.36, 0, 0x33261a);
  /* round bays with conical roofs, SE + NW [documented] */
  var bays = [[7.8, -16.5], [-7.8, 8.5]];
  for (i = 0; i < 2; i++) {
    cyl(g, 2.3, 2.5, 4.6, 12, bays[i][0], 2.3, bays[i][1], ST);
    cone(g, 2.75, 2.2, 12, bays[i][0], 5.7, bays[i][1], SL);
    archWin(g, 0.9, 2.0, bays[i][0], 2.6, bays[i][1] + 2.42, 0, ST2, true);
  }
  /* west front: gable, lancets, rose hint, doors */
  gable(g, 16, 4.2, 2.4, 0, 8.5, 11.2, ST, 0);
  cyl(g, 1.65, 1.65, 0.26, 16, 0, 9.6, 11.35, ST2, 0, Math.PI / 2);
  cyl(g, 1.35, 1.35, 0.3, 16, 0, 9.6, 11.38, 0x5a4a7a, 0, Math.PI / 2);
  for (i = 0; i < 3; i++) archWin(g, 1.5, 4.6, -4.2 + i * 4.2, 5.4, 11.12, 0, ST2, true);
  door(g, 1.6, 3.2, -1.0, 1.62, 11.15, 0, 0x33261a);
  door(g, 1.6, 3.2, 1.0, 1.62, 11.15, 0, 0x33261a);
  /* SV 2026: rubble stone front + red awning over doors */
  for (i = 0; i < 90; i++) {
    var rx = -7 + ((i * 37) % 140) / 10, ry2 = 0.7 + ((i * 53) % 76) / 10;
    if (Math.abs(rx) < 2.2 && ry2 < 3.6) continue;
    box(g, 0.85, 0.55, 0.18, rx, ry2, 11.18, [0x7e8286, 0x94989c, 0x6e7276, 0xa8a49a][i % 4]);
  }
  var awn = box(g, 5.6, 0.14, 2.0, 0, 3.75, 12.0, 0xa83226); awn.rotation.x = 0.45;
  box(g, 5.6, 0.5, 0.1, 0, 3.35, 12.85, 0x8c2a20);
  steps(g, 7, 4, 0, 0, 11.8, 0, 0xb8ac92);
  sign(g, 'GRACE EPISCOPAL', 6.8, 0.62, 5.6, 2.1, 12.6, 0.35, '#f4ecd8', '#33413a');
  for (i = 0; i < 5; i++) {                                          /* nave lancets, stained */
    archWin(g, 1.35, 3.9, -7.56, 4.9, 6 - i * 5.2, -Math.PI / 2, ST2, true);
    archWin(g, 1.35, 3.9, 7.56, 4.9, 6 - i * 5.2, Math.PI / 2, ST2, true);
  }
  archWin(g, 2.0, 4.4, -13.06, 4.6, -13, -Math.PI / 2, ST2, true);
  archWin(g, 2.0, 4.4, 13.06, 4.6, -13, Math.PI / 2, ST2, true);
  /* Goulden Memorial Chapel 1909-11 [documented], side massing est. */
  if (yr >= 1911) {
    box(g, 9, 5.6, 14, 11.5, 2.8, -4, ST);
    gable(g, 14.5, 2.6, 10, 11.5, 5.6, -4, SL, Math.PI / 2);
    for (i = 0; i < 3; i++) archWin(g, 1.2, 2.8, 16.06, 3.2, -9 + i * 5, Math.PI / 2, ST2, true);
    door(g, 1.2, 2.5, 11.5, 1.27, 3.06, 0, 0x33261a);
  }
  if (yr >= 1977) {                                                  /* Holy Innocents chapel */
    box(g, 7, 4.2, 9, -11, 2.1, 2, ST);
    gable(g, 9.5, 2.0, 8, -11, 4.2, 2, SL, Math.PI / 2);
    archWin(g, 1.1, 2.2, -14.56, 2.4, 2, -Math.PI / 2, ST2, true);
  }
  return g;
}

/* ============ 14. St. Joseph Catholic Church, 1331 7th St ============
   Romanesque Revival, Donaldson & Meier, cornerstone 1922, dedicated
   Mar 1923 [documented]; Latin-cross plan, red tiled cross-gabled
   roof, dark red brick with limestone trim, gabled front flanked by
   square towers with open belfries, balconets, octagonal tiled roofs,
   recessed arcaded entrance with six polygonal columns, red brick /
   limestone checkerboard front with Pewabic tile accents, rose window,
   bell tower peak 59 ft [documented, Olde Town survey]. OSM footprint
   39x27.4 centre (1805,3374). Local +Z = east front to 7th St. */
function stJosephPortHuron(opts) {
  var yr = yearOf(opts, 2026), g = grp('stJosephPortHuron', yr);
  if (yr < 1923) return absent(g);
  var BR = 0x6e3428, ST = 0xd8cbb2, TILE = 0x8c3a2a, i;
  box(g, 19, 10.5, 30, 0, 5.25, -8, BR);                            /* nave */
  gable(g, 30.5, 4.8, 20.5, 0, 10.5, -8, TILE, Math.PI / 2);
  box(g, 27, 9.5, 10, 0, 4.75, -17, BR);                            /* transepts */
  gable(g, 28, 4.2, 11.5, 0, 9.5, -17, TILE, 0);
  box(g, 12, 9, 7, 0, 4.5, -25, BR);                                /* sanctuary [est.] */
  gable(g, 7.5, 3.6, 13, 0, 9, -25, TILE, Math.PI / 2);
  /* gabled front with checkerboard panel [documented, abstract tiles] */
  box(g, 19, 12.5, 3.2, 0, 6.25, 7.6, BR);
  gable(g, 19.5, 4.6, 3.8, 0, 12.5, 7.6, BR, 0);
  for (i = 0; i < 12; i++) for (var r = 0; r < 3; r++)
    if ((i + r) % 2 === 0) box(g, 1.25, 0.85, 0.18, -7.7 + i * 1.4, 10.1 + r * 0.95, 9.28, ST);
  cyl(g, 2.35, 2.35, 0.3, 18, 0, 13.6, 9.3, ST, 0, Math.PI / 2);    /* rose window */
  cyl(g, 1.95, 1.95, 0.34, 18, 0, 13.6, 9.32, 0x5a4a7a, 0, Math.PI / 2);
  for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2;
    var spoke = box(g, 0.16, 1.85, 0.14, Math.cos(a) * 0.95, 13.6 + Math.sin(a) * 0.95, 9.52, ST);
    spoke.rotation.z = a - Math.PI / 2; }
  /* twin square towers, open belfries, octagonal tiled roofs; peak 59 ft */
  var tx = [-11.2, 11.2];
  for (var s = 0; s < 2; s++) {
    var t = new THREE.Group(); t.position.set(tx[s], 0, 7.4); g.add(t);
    box(t, 5.2, 13.2, 5.2, 0, 6.6, 0, BR);
    box(t, 5.7, 0.6, 5.7, 0, 13.45, 0, ST);
    for (i = 0; i < 4; i++) { var a2 = i * Math.PI / 2;
      archWin(t, 1.7, 3.4, Math.sin(a2) * 2.66, 11.2, Math.cos(a2) * 2.66, a2, ST, true);
      archWin(t, 1.15, 2.6, Math.sin(a2) * 2.66, 6.4, Math.cos(a2) * 2.66, a2, ST, true);
      box(t, 0.6, 1.5, 0.6, Math.cos(a2 + 0.78) * 2.75, 14.4, Math.sin(a2 + 0.78) * 2.75, BR); }
    box(t, 4.4, 1.9, 4.4, 0, 14.65, 0, 0x3a2c20);                   /* open belfry shadow */
    cyl(t, 0.5, 0.95, 1.5, 12, 0, 14.7, 0, 0x6a5a34);               /* bell hint */
    cone(t, 3.55, 3.6, 8, 0, 17.4, 0, TILE);                        /* octagonal roof */
    cyl(t, 0.06, 0.06, 1.5, 6, 0, 19.7, 0, 0x333333);
    box(t, 0.12, 1.15, 0.12, 0, 20.15, 0, 0xc9a227);
    box(t, 0.75, 0.12, 0.12, 0, 20.3, 0, 0xc9a227);
  }
  /* recessed arcaded entrance, six polygonal columns [documented] */
  box(g, 13, 5.6, 2.2, 0, 2.8, 9.6, BR);
  for (i = 0; i < 6; i++) cyl(g, 0.34, 0.38, 4.6, 6, -5.5 + i * 2.2, 2.5, 11.15, ST);
  box(g, 13.6, 0.75, 3.0, 0, 5.15, 10.35, ST);
  for (i = 0; i < 5; i++) archWin(g, 1.35, 3.1, -4.4 + i * 2.2, 3.1, 10.76, 0, ST, true);
  door(g, 1.7, 3.3, -2.2, 1.67, 10.78, 0, 0x33261a);
  door(g, 1.7, 3.3, 2.2, 1.67, 10.78, 0, 0x33261a);
  steps(g, 12, 4, 0, 0, 11.6, 0, 0xb8ac92);
  sign(g, 'ST. JOSEPH', 6.4, 0.66, 0, 6.15, 10.95, 0, '#f4ecd8', '#4a2e22');
  for (i = 0; i < 5; i++) {
    archWin(g, 1.45, 4.2, -9.56, 5.6, 2 - i * 5.4, -Math.PI / 2, ST, true);
    archWin(g, 1.45, 4.2, 9.56, 5.6, 2 - i * 5.4, Math.PI / 2, ST, true);
  }
  archWin(g, 2.1, 4.8, -13.56, 5.4, -17, -Math.PI / 2, ST, true);
  archWin(g, 2.1, 4.8, 13.56, 5.4, -17, Math.PI / 2, ST, true);
  return g;
}

/* ============ 15. Central United Church, 220 George St, Sarnia =======
   Built as Central Methodist Church 1882, dedicated 11 Nov 1883,
   Queen Anne style rarely used for Canadian churches, architect George
   Waddell [documented, city heritage reports]; Turner Hall east
   addition 1922, gymnasium/offices/chapel 1950s [documented]; closed
   15 Nov 2020, adaptive-reuse proposal, heritage designation debated
   2025-26 [documented]. OSM footprint bbox 54x61 (whole complex).
   Tower/roof forms estimated from Queen Anne written notes only
   (reference grade C). Local +Z = George St front (south). */
function centralUnitedSarnia(opts) {
  var yr = yearOf(opts, 2026), g = grp('centralUnitedSarnia', yr);
  if (yr < 1883) return absent(g);
  var BR = 0x8a4636, ST = 0xd8cbb2, SL = 0x4a4e56, i;
  box(g, 20, 9.5, 32, -4, 4.75, -6, BR);                            /* sanctuary */
  box(g, 20.5, 1.0, 32.5, -4, 0.5, -6, 0x9a9284);
  gable(g, 33, 5.2, 21.5, -4, 9.5, -6, SL, Math.PI / 2);            /* steep roof [est.] */
  gable(g, 20.5, 4.4, 3, -4, 9.5, 10.2, BR, 0);                     /* front gable */
  cyl(g, 1.5, 1.5, 0.26, 16, -4, 10.9, 11.15, ST, 0, Math.PI / 2);
  cyl(g, 1.2, 1.2, 0.3, 16, -4, 10.9, 11.18, 0x5a4a7a, 0, Math.PI / 2);
  for (i = 0; i < 3; i++) archWin(g, 1.6, 4.8, -9.2 + i * 5.2, 5.6, 10.12, 0, ST, yr < 2021);
  door(g, 1.6, 3.2, -5.2, 1.62, 10.15, 0, 0x33261a);
  door(g, 1.6, 3.2, -2.8, 1.62, 10.15, 0, 0x33261a);
  steps(g, 8, 4, -4, 0, 10.8, 0, 0xb8ac92);
  /* corner tower with conical cap + finial [est. Queen Anne form] */
  var t = new THREE.Group(); t.position.set(7.5, 0, 8.5); g.add(t);
  cyl(t, 3.0, 3.4, 14.5, 10, 0, 7.25, 0, BR);
  cyl(t, 3.45, 3.45, 0.6, 10, 0, 14.75, 0, ST);
  cone(t, 3.8, 4.6, 10, 0, 17.3, 0, SL);
  cyl(t, 0.07, 0.07, 1.8, 6, 0, 20.4, 0, 0x333333); sph(t, 0.26, 0, 21.45, 0, 0xc9a227);
  for (i = 0; i < 3; i++) archWin(t, 1.15, 2.8, 0, 4.2 + i * 4.4, 3.22 - i * 0.14, 0, ST, yr < 2021);
  archWin(t, 1.15, 2.8, 3.22, 8.6, 0, Math.PI / 2, ST, yr < 2021);
  for (i = 0; i < 5; i++) {
    archWin(g, 1.5, 4.4, -14.06, 5.4, 4 - i * 5.6, -Math.PI / 2, ST, yr < 2021);
    archWin(g, 1.5, 4.4, 6.06, 5.4, 0 - i * 5.6, Math.PI / 2, ST, yr < 2021);
  }
  sign(g, yr < 1925 ? 'CENTRAL METHODIST' : (yr < 2021 ? 'CENTRAL UNITED' : ''),
    9.5, 0.8, -4, 8.35, 10.2, 0, '#f4ecd8', '#4a2e22');
  /* Turner Hall 1922 east [documented] = local +X */
  if (yr >= 1922) {
    box(g, 18, 7.5, 24, 17, 3.75, -8, 0x9a5a42);
    gable(g, 25, 3.2, 19.5, 17, 7.5, -8, SL, Math.PI / 2);
    for (i = 0; i < 4; i++) {
      win(g, 1.6, 2.8, 11.5 + i * 3.7, 4.2, 4.06, 0, ST, yr < 2021);
      win(g, 1.6, 2.8, 26.06, 4.2, -16 + i * 5.4, Math.PI / 2, ST, yr < 2021);
    }
    door(g, 1.5, 3.0, 17, 1.52, 4.1, 0, 0x33261a);
    sign(g, 'TURNER HALL', 7.5, 0.7, 17, 6.6, 4.12, 0, '#f4ecd8', '#4a2e22');
  }
  /* 1950s gymnasium/offices [documented], massing estimated */
  if (yr >= 1955) {
    box(g, 24, 6.5, 16, 4, 3.25, -29, 0xb08a68);
    box(g, 24.7, 0.55, 16.7, 4, 6.75, -29, ST);
    for (i = 0; i < 6; i++) win(g, 2.2, 2.6, -5.5 + i * 3.8, 3.9, -20.94, 0, ST, yr < 2021);
    door(g, 1.5, 3.0, 4, 1.52, -20.9, 0, 0x33261a);
  }
  return g;
}

var META = {
  imperialTheatre: { name: 'Imperial Theatre, Sarnia', yearBuilt: 1936, yearGone: null,
    dimsM: 'front ~22 wide, depth ~51, facade h~16.8 (OSM footprint 53x30)',
    era: '1936 Capitol; closed/boarded 1988-96; Imperial sign 1996+' },
  sarniaCityHall: { name: 'Sarnia City Hall', yearBuilt: 1965, yearGone: null,
    dimsM: '3-storey volume 46x30 h~14.7 + 1-storey volume, plinth/plaza (OSM 42.6x52.1)',
    era: 'opened 7 May 1965; absent before' },
  lawrenceHouse: { name: 'Lawrence House, Sarnia', yearBuilt: 1892, yearGone: null,
    dimsM: '~19x15 incl. tower, tower h~15.6 (OSM 19.6x14.8)',
    era: '1892 house; vacant dim 1940-86; restored 1986; arts centre sign 2001+' },
  stonesNBones: { name: "Stones 'N Bones / Park Theatre, Sarnia", yearBuilt: 1917, yearGone: null,
    dimsM: 'front 16.5 wide, depth ~53, h~12 (OSM 55.6x14.1)',
    era: 'Crystal by 1917; Park 1942-63; blank 1963-2007; museum sign 2008+; closed Sept 2026' },
  federalBuilding: { name: 'Federal Building, 526 Water St', yearBuilt: 1877, yearGone: null,
    dimsM: '36x34 + 1932 rear addition, h13.4 to cornice, cupola to ~26.7 (OSM 36.2x43.1)',
    era: '1877; rear addition 1933+; absent before 1877' },
  birchwoodMall: { name: 'Birchwood Mall', yearBuilt: 1990, yearGone: null,
    dimsM: 'spine 300x92 + 5 anchor masses, h~13 (OSM bbox 182x390 incl. anchors)',
    era: '1990/91 opening (sources differ); anchor signs per documented tenant eras; pylon gone 2026+' },
  sc4Campus: { name: 'SC4 campus, Erie St', yearBuilt: 1957, yearGone: null,
    dimsM: 'Main 48x72 h14.5 (OSM 81x50) + era-gated campus blocks, span ~230 m',
    era: 'Main 1957+; North 1963; Mackenzie/Theisen 1960s; College Center/Fine Arts 1970s; library sign 2006+' },
  sc4Fieldhouse: { name: 'SC4 Fieldhouse', yearBuilt: 2016, yearGone: null,
    dimsM: '46x34 h~13 frontage overlay; tower stays batch-1 McMorran',
    era: 'opened Oct 2016; absent before (pavilion is batch-1 McMorran)' },
  portHuronWaterTower: { name: 'Port Huron water tower (Bancroft)', yearBuilt: 1965, yearGone: null,
    dimsM: 'leg tower, tank dia 12.6, h~36.6 (structures.json h35)',
    era: 'build year estimated [E] 1965 gate; verify' },
  portHuronTownshipWaterTower: { name: 'Port Huron Township water tower', yearBuilt: 1975, yearGone: null,
    dimsM: 'pedestal tower, tank dia 13, h~34.1 (structures.json h35)',
    era: 'build year estimated [E] 1975 gate; EST. 1827 lettering 2026 repaint' },
  fortGratiotWaterTower: { name: 'Fort Gratiot water tower', yearBuilt: 1985, yearGone: null,
    dimsM: 'spheroid dia 13.2 on pedestal, h~36.3 (structures.json h35)',
    era: 'build year estimated [E] 1985 gate; verify' },
  sarniaWaterTower: { name: 'Sarnia (LAWSS Indian Road) water tower', yearBuilt: 1975, yearGone: null,
    dimsM: 'leg tower, tank dia 12.6, h~36.6 [E]',
    era: 'build year/lettering estimated [E]; location between Plank and Churchill documented' },
  graceEpiscopal: { name: 'Grace Episcopal Church', yearBuilt: 1891, yearGone: null,
    dimsM: 'nave/transept complex ~33x36, tower 4.6 sq x ~21 (14x64 ft documented)',
    era: '1891 stone church; Goulden Chapel 1911+; Holy Innocents 1977+' },
  stJosephPortHuron: { name: 'St. Joseph Catholic Church, Port Huron', yearBuilt: 1923, yearGone: null,
    dimsM: 'front ~28 incl. twin towers, depth ~39, tower peak ~20.7 (59 ft documented to peak)',
    era: 'dedicated 1923; absent before' },
  centralUnitedSarnia: { name: 'Central United Church, Sarnia', yearBuilt: 1883, yearGone: null,
    dimsM: 'sanctuary 20x32 + Turner Hall + 1950s gym, tower h~21.7 [E] (OSM complex 54x61)',
    era: '1883 Central Methodist; Turner Hall 1922; gym 1955+; sign blank 2021+ (closed 2020)' }
};
var BUILDERS = {
  imperialTheatre: imperialTheatre, sarniaCityHall: sarniaCityHall,
  lawrenceHouse: lawrenceHouse, stonesNBones: stonesNBones,
  federalBuilding: federalBuilding, birchwoodMall: birchwoodMall,
  sc4Campus: sc4Campus, sc4Fieldhouse: sc4Fieldhouse,
  portHuronWaterTower: portHuronWaterTower,
  portHuronTownshipWaterTower: portHuronTownshipWaterTower,
  fortGratiotWaterTower: fortGratiotWaterTower, sarniaWaterTower: sarniaWaterTower,
  graceEpiscopal: graceEpiscopal, stJosephPortHuron: stJosephPortHuron,
  centralUnitedSarnia: centralUnitedSarnia
};
window.PHTMHeroes2 = { builders: BUILDERS, meta: META };
if (window.PHTMHeroes && window.PHTMHeroes.builders) {
  for (var k in BUILDERS) window.PHTMHeroes.builders[k] = BUILDERS[k];
  for (var k2 in META) window.PHTMHeroes.meta[k2] = META[k2];
}
})();
