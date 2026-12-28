/* Port Huron Time Machine — animals (model program 8/10, the maintainer 2026-12-24).
   Original procedural low-poly geometry, realistic proportions, metres,
   THREE.Group origin at ground y=0, facing +Z. No traced/shipped imagery.
   CC0/MIT asset intent (the maintainer law). Research: research-models-animals.md.
   API: window.PHTMAnimals = { builders, eraPresence(year, habitat),
     meta, exclusions, placementAllowed(address, key), animateIdle(g,t,phase) }
   Idle: pivots are named Groups (head/tail/wingL/wingR/legFL/...);
   group.userData.idle = {type, pivots:[names], suggested:{...}}.
   ABSOLUTE EXCLUSION: no golden retriever at 1515 Griswold St (the maintainer
   ruling, house/yard only). There is deliberately NO golden-retriever
   builder and no golden coat palette; placementAllowed() refuses every
   dog builder at that address so a generic dog cannot land there. */
(function (global) {
'use strict';
var MAT = {};
function mat(c) {
  if (!MAT[c]) MAT[c] = new THREE.MeshStandardMaterial(
    { color: c, roughness: 0.95, metalness: 0, flatShading: true });
  return MAT[c];
}
function hash(s) { var h = 2166136261; s = String(s);
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296; }
function pick(seed, salt, arr) { return arr[Math.floor(hash(seed + '|' + salt) * arr.length) % arr.length]; }
function add(g, geo, c, x, y, z, rx, ry, rz) {
  var m = new THREE.Mesh(geo, mat(c));
  m.position.set(x || 0, y || 0, z || 0);
  if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
/* ellipsoid: radii rx,ry,rz */
function ell(g, rx, ry, rz, x, y, z, c, rxr, ryr, rzr) {
  var m = add(g, new THREE.SphereGeometry(1, 10, 8), c, x, y, z, rxr, ryr, rzr);
  m.scale.set(rx, ry, rz); return m;
}
function box(g, w, h, d, x, y, z, c, rx, ry, rz) {
  return add(g, new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz);
}
function cone(g, r, h, x, y, z, c, rx, ry, rz, seg) {
  return add(g, new THREE.ConeGeometry(r, h, seg || 7), c, x, y, z, rx, ry, rz);
}
/* tapered limb/neck segment from a to b (arrays [x,y,z]) */
function seg(g, a, b, r1, r2, c) {
  var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  var len = Math.hypot(dx, dy, dz) || 0.001;
  var m = add(g, new THREE.CylinderGeometry(r2, r1, len, 7), c,
    (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len));
  return m;
}
function pivot(g, name, x, y, z) {
  var p = new THREE.Group(); p.name = name; p.position.set(x, y, z); g.add(p); return p;
}
var EYE = 0x1a140e;
function eyes(head, dx, y, z, r) {
  ell(head, r, r, r * 0.7, -dx, y, z, EYE); ell(head, r, r, r * 0.7, dx, y, z, EYE);
}
function finish(g, key, label, dims, type, pivots, suggested, extra) {
  g.name = key;
  g.userData.animal = key; g.userData.label = label; g.userData.dimsM = dims;
  g.userData.idle = { type: type, pivots: pivots, suggested: suggested };
  if (extra) for (var k in extra) g.userData[k] = extra[k];
  return g;
}
var IDLE_QUAD = { headBobHz: 0.35, headBobRad: 0.07, headTurnHz: 0.13,
  headTurnRad: 0.22, tailWagHz: 1.6, tailWagRad: 0.35, breatheHz: 0.45, breatheAmp: 0.012 };
var IDLE_BIRD = { headBobHz: 0.8, headBobRad: 0.10, headTurnHz: 0.3,
  headTurnRad: 0.4, tailWagHz: 0.9, tailWagRad: 0.12, wingFlapHz: 2.6,
  wingFlapRad: 0.55, breatheHz: 0.9, breatheAmp: 0.01 };

/* ---------- generic quadruped ----------
   cfg: L body length, W width, H body-centre height, ry body half-height,
   neckAng (rad from horizontal), neckLen, headR, muzzleL/W, ear style,
   coat/belly/legC, legR, tail style/len, mane, patches, hoof, dewlap */
function quadruped(cfg, opts) {
  opts = opts || {};
  var g = new THREE.Group(), L = cfg.L, H = cfg.H, ry = cfg.ry;
  var coat = opts.coat != null ? opts.coat : cfg.coat;
  var body = pivot(g, 'body', 0, H, 0);
  ell(body, cfg.W / 2, ry, L / 2, 0, 0, 0, coat);
  ell(body, cfg.W * 0.46, ry * 0.94, L * 0.30, 0, -ry * 0.08, L * 0.26, coat); /* chest */
  ell(body, cfg.W * 0.47, ry * 0.96, L * 0.28, 0, ry * 0.05, -L * 0.28, coat); /* rump */
  if (cfg.belly) ell(body, cfg.W * 0.42, ry * 0.8, L * 0.42, 0, -ry * 0.42, 0, cfg.belly);
  if (cfg.patches) for (var i = 0; i < cfg.patches.length; i++) {
    var p = cfg.patches[i];
    ell(body, cfg.W * 0.30, ry * 0.55, L * 0.20, p[0] * cfg.W * 0.30, p[1] * ry, p[2] * L, p[3]);
  }
  if (cfg.mane) { /* crest along neck/top line */
    ell(body, cfg.W * 0.10, ry * 0.55, L * 0.34, 0, ry * 0.95, L * 0.18, cfg.mane, -0.25);
  }
  if (cfg.dewlap) ell(body, cfg.W * 0.16, ry * 0.7, L * 0.16, 0, -ry * 1.05, L * 0.34, coat);
  /* legs: pivots at shoulder/hip, knee/hock bend, paw/hoof at y=0 */
  var legLen = H - ry * 0.35, lx = cfg.W * 0.36, lz = L * 0.34;
  var legNames = ['legFL', 'legFR', 'legBL', 'legBR'];
  var legPos = [[-lx, lz], [lx, lz], [-lx, -lz], [lx, -lz]];
  for (var li = 0; li < 4; li++) {
    var front = li < 2;
    var lp = pivot(g, legNames[li], legPos[li][0], legLen, legPos[li][1]);
    var kneeZ = (front ? 0.35 : -0.5) * cfg.legR * 2.2;
    seg(lp, [0, 0, 0], [0, -legLen * 0.55, kneeZ], cfg.legR * 1.5, cfg.legR, cfg.legC || coat);
    seg(lp, [0, -legLen * 0.55, kneeZ], [0, -legLen + cfg.legR, 0],
      cfg.legR, cfg.legR * 0.8, cfg.legC || coat);
    if (cfg.hoof) box(lp, cfg.legR * 2.0, cfg.legR * 1.5, cfg.legR * 2.4,
      0, -legLen + cfg.legR * 0.7, cfg.legR * 0.3, cfg.hoof);
    else ell(lp, cfg.legR * 1.05, cfg.legR * 0.75, cfg.legR * 1.7,
      0, -legLen + cfg.legR * 0.7, cfg.legR * 0.8, cfg.pawC || cfg.legC || coat);
    if (cfg.featherLeg) ell(lp, cfg.legR * 1.7, legLen * 0.28, cfg.legR * 1.7,
      0, -legLen * 0.72, -cfg.legR, coat); /* draft feathering */
  }
  /* neck + head pivot */
  var na = cfg.neckAng, nl = cfg.neckLen;
  var neckBase = [0, H + ry * 0.35, L * 0.40];
  var headPos = [0, neckBase[1] + Math.sin(na) * nl, neckBase[2] + Math.cos(na) * nl];
  seg(g, neckBase, headPos, cfg.W * 0.34, cfg.headR * 0.85, coat);
  if (cfg.mane) seg(g, [0, neckBase[1] + ry * 0.5, neckBase[2] - L * 0.06],
    [0, headPos[1] + cfg.headR * 0.5, headPos[2] - cfg.headR * 0.6],
    cfg.W * 0.10, cfg.W * 0.07, cfg.mane);
  var head = pivot(g, 'head', headPos[0], headPos[1], headPos[2]);
  ell(head, cfg.headR * 0.82, cfg.headR * 0.92, cfg.headR * 1.05, 0, 0, 0, cfg.headC || coat);
  if (cfg.muzzleL) {
    ell(head, cfg.muzzleW, cfg.muzzleW * 0.85, cfg.muzzleL / 2,
      0, -cfg.headR * 0.28, cfg.headR * 0.8 + cfg.muzzleL / 2, cfg.muzzleC || coat);
    ell(head, cfg.muzzleW * 0.55, cfg.muzzleW * 0.4, cfg.muzzleW * 0.5,
      0, -cfg.headR * 0.18, cfg.headR * 0.8 + cfg.muzzleL, cfg.noseC || 0x2a2018);
  }
  eyes(head, cfg.headR * 0.62, cfg.headR * 0.22, cfg.headR * 0.72, cfg.headR * 0.13);
  var earC = cfg.earC || coat, er = cfg.headR;
  if (cfg.ear === 'point') {
    cone(head, er * 0.34, er * 0.95, -er * 0.55, er * 0.95, -er * 0.15, earC, 0, 0, 0.18);
    cone(head, er * 0.34, er * 0.95, er * 0.55, er * 0.95, -er * 0.15, earC, 0, 0, -0.18);
  } else if (cfg.ear === 'flop') {
    ell(head, er * 0.30, er * 0.85, er * 0.5, -er * 0.85, -er * 0.25, -er * 0.1, earC, 0, 0, 0.25);
    ell(head, er * 0.30, er * 0.85, er * 0.5, er * 0.85, -er * 0.25, -er * 0.1, earC, 0, 0, -0.25);
  } else if (cfg.ear === 'long') { /* hound / spaniel ears */
    ell(head, er * 0.26, er * 1.25, er * 0.45, -er * 0.8, -er * 0.7, 0, earC, 0, 0, 0.15);
    ell(head, er * 0.26, er * 1.25, er * 0.45, er * 0.8, -er * 0.7, 0, earC, 0, 0, -0.15);
  } else if (cfg.ear === 'round') {
    ell(head, er * 0.36, er * 0.42, er * 0.16, -er * 0.6, er * 0.85, -er * 0.1, earC, 0, 0, 0.3);
    ell(head, er * 0.36, er * 0.42, er * 0.16, er * 0.6, er * 0.85, -er * 0.1, earC, 0, 0, -0.3);
  } else if (cfg.ear === 'side') { /* cow/deer ears out sideways */
    ell(head, er * 0.65, er * 0.22, er * 0.34, -er * 1.05, er * 0.45, -er * 0.2, earC, 0, 0, 0.5);
    ell(head, er * 0.65, er * 0.22, er * 0.34, er * 1.05, er * 0.45, -er * 0.2, earC, 0, 0, -0.5);
  }
  /* tail pivot at rump */
  var tail = pivot(g, 'tail', 0, H + ry * 0.45, -L * 0.48);
  var tl = cfg.tailLen || L * 0.45, tc = cfg.tailC || coat;
  if (cfg.tail === 'up') seg(tail, [0, 0, 0], [0, tl * 0.55, -tl * 0.55], cfg.legR, cfg.legR * 0.55, tc);
  else if (cfg.tail === 'curl') {
    var tor = add(tail, new THREE.TorusGeometry(tl * 0.32, cfg.legR * 0.4, 6, 10, 4.2),
      tc, 0, tl * 0.3, -tl * 0.25, 0, Math.PI / 2, 0);
    tor.castShadow = true;
  } else if (cfg.tail === 'bushy') {
    ell(tail, cfg.W * 0.30, tl * 0.40, tl * 0.30, 0, tl * 0.30, -tl * 0.30, tc, -0.65);
  } else if (cfg.tail === 'flat') { /* beaver paddle */
    ell(tail, cfg.W * 0.42, 0.035, tl / 2, 0, -H * 0.55, -tl * 0.42, tc, 0.18);
  } else if (cfg.tail === 'thin') { /* cow: down with tuft */
    seg(tail, [0, 0, 0], [0, -tl * 0.9, -tl * 0.12], cfg.legR * 0.55, cfg.legR * 0.35, tc);
    ell(tail, cfg.legR * 0.9, tl * 0.16, cfg.legR * 0.9, 0, -tl * 0.98, -tl * 0.13, cfg.tuftC || tc);
  } else if (cfg.tail === 'short') {
    ell(tail, cfg.W * 0.16, tl * 0.5, cfg.W * 0.16, 0, -tl * 0.3, -tl * 0.3, tc, 0.6);
    if (cfg.tailUnder) ell(tail, cfg.W * 0.13, tl * 0.42, 0.02, 0, -tl * 0.3, -tl * 0.42, cfg.tailUnder, 0.6);
  } else { /* down: horse/cat/dog sweep */
    seg(tail, [0, 0, 0], [0, -tl * 0.55, -tl * 0.38], cfg.legR * 1.15, cfg.legR * 0.8, tc);
    seg(tail, [0, -tl * 0.55, -tl * 0.38], [0, -tl, -tl * 0.42], cfg.legR * 0.8, cfg.legR * 0.35, tc);
  }
  g.userData._cfg = cfg;
  return { g: g, head: head, tail: tail, body: body };
}
function collar(g, cfg, c) { /* dog/cat collar band at neck base */
  var t = add(g, new THREE.TorusGeometry(cfg.W * 0.36, cfg.W * 0.045, 6, 14), c,
    0, cfg.H + cfg.ry * 0.55, cfg.L * 0.44, Math.PI / 2 - cfg.neckAng * 0.7);
  return t;
}

/* ---------- dogs: generic types, NO golden retriever (see header) ---------- */
function dogBuilder(key, label, dims, cfg, coats) {
  return function (opts) {
    opts = opts || {};
    var c = Object.assign({}, cfg);
    c.coat = opts.coat != null ? opts.coat : pick(opts.seed || key, 'coat', coats);
    var r = quadruped(c, opts);
    if (opts.collar !== false) collar(r.g, c, pick(opts.seed || key, 'collar',
      [0x8a2f26, 0x27455e, 0x3c5a34, 0x5e4028]));
    return finish(r.g, key, label, dims, 'quadruped',
      ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'], IDLE_QUAD);
  };
}
var dogMedium = dogBuilder('dogMedium', 'Dog, medium (collie type)', 'shoulder .55, body .75',
  { L: 0.75, W: 0.30, H: 0.47, ry: 0.17, neckAng: 0.75, neckLen: 0.22, headR: 0.115,
    muzzleL: 0.13, muzzleW: 0.05, ear: 'flop', legR: 0.035, tail: 'down', tailLen: 0.38,
    belly: 0xe8e0d0, patches: [[1, 0.3, -0.1, 0x4a3826], [-1, 0.1, 0.15, 0x4a3826]] },
  [0x6e4f30, 0x3a3230, 0x8a6a48, 0x54504c]);
var dogLarge = dogBuilder('dogLarge', 'Dog, large (retriever type, dark coats only)', 'shoulder .65, body .90',
  { L: 0.90, W: 0.38, H: 0.55, ry: 0.21, neckAng: 0.7, neckLen: 0.26, headR: 0.135,
    muzzleL: 0.15, muzzleW: 0.065, ear: 'flop', legR: 0.045, tail: 'down', tailLen: 0.45 },
  [0x2e2622, 0x4a3220, 0x5e4630]); /* black/chocolate — never golden */
var dogSmall = dogBuilder('dogSmall', 'Dog, small', 'shoulder .30, body .45',
  { L: 0.45, W: 0.20, H: 0.26, ry: 0.11, neckAng: 0.8, neckLen: 0.14, headR: 0.085,
    muzzleL: 0.08, muzzleW: 0.04, ear: 'point', legR: 0.024, tail: 'up', tailLen: 0.22 },
  [0xd8d2c4, 0x3a3230, 0x8a6a48, 0x6e5a44]);
var dogHound = dogBuilder('dogHound', 'Dog, hound (beagle/coonhound type)', 'shoulder .60, body .85',
  { L: 0.85, W: 0.32, H: 0.50, ry: 0.185, neckAng: 0.65, neckLen: 0.24, headR: 0.12,
    muzzleL: 0.14, muzzleW: 0.055, ear: 'long', earC: 0x4a3220, legR: 0.038,
    tail: 'up', tailLen: 0.42, belly: 0xf0eadc,
    patches: [[1, 0.45, -0.05, 0x2e2622], [-1, 0.35, 0.1, 0x8a5a34]] },
  [0xe4dcc8, 0xd8c8a8]);
var dogShepherd = dogBuilder('dogShepherd', 'Dog, shepherd type', 'shoulder .62, body .90',
  { L: 0.90, W: 0.34, H: 0.54, ry: 0.20, neckAng: 0.85, neckLen: 0.27, headR: 0.125,
    muzzleL: 0.16, muzzleW: 0.055, ear: 'point', earC: 0x2e2622, legR: 0.04,
    tail: 'down', tailLen: 0.48, belly: 0xb08a5e, headC: 0x3a2e24,
    patches: [[0, 0.75, 0, 0x2e2622]] },
  [0x8a6a44, 0x6e5436]);
var dogTerrier = dogBuilder('dogTerrier', 'Dog, terrier type', 'shoulder .32, body .45',
  { L: 0.45, W: 0.21, H: 0.28, ry: 0.115, neckAng: 0.85, neckLen: 0.13, headR: 0.09,
    muzzleL: 0.09, muzzleW: 0.045, ear: 'point', legR: 0.026, tail: 'up', tailLen: 0.18,
    belly: 0xf0eadc, patches: [[1, 0.4, 0, 0x6e4f30]] },
  [0xe0d8c8, 0x4a4038, 0x9a7a52]);

function cat(opts) {
  opts = opts || {};
  var coat = opts.coat != null ? opts.coat :
    pick(opts.seed || 'cat', 'coat', [0x3c3a38, 0x8a8a86, 0xb06a34, 0xe4e0d4, 0x6e5a44]);
  var cfg = { L: 0.45, W: 0.17, H: 0.235, ry: 0.095, neckAng: 0.8, neckLen: 0.11,
    headR: 0.075, muzzleL: 0.045, muzzleW: 0.035, ear: 'point', legR: 0.02,
    tail: 'up', tailLen: 0.34, coat: coat, belly: 0xe8e2d4 };
  var r = quadruped(cfg, opts);
  /* whisker hint + tail tip */
  seg(r.tail, [0, 0.19, -0.19], [0, 0.30, -0.13], 0.016, 0.012, coat);
  return finish(r.g, 'cat', 'Cat (domestic)', 'shoulder .25, body .45 + tail .34',
    'quadruped', ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'],
    Object.assign({}, IDLE_QUAD, { tailWagHz: 0.5, tailWagRad: 0.3 }));
}

/* ---------- horses ---------- */
function horse(opts, draft) {
  opts = opts || {};
  var year = typeof opts.year === 'number' ? opts.year : 1900;
  var coat = opts.coat != null ? opts.coat : pick(opts.seed || (draft ? 'draft' : 'riding'),
    'coat', draft ? [0x5e4028, 0x3a2c20, 0x7a5a3a, 0x8a8a86] : [0x6e4630, 0x3a2c20, 0x8a5a34, 0x2e2622]);
  var cfg = draft
    ? { L: 2.4, W: 0.78, H: 1.28, ry: 0.42, neckAng: 0.68, neckLen: 0.55, headR: 0.26,
        muzzleL: 0.36, muzzleW: 0.14, ear: 'point', legR: 0.105, tail: 'down', tailLen: 0.95,
        coat: coat, mane: 0x2a2018, tailC: 0x2a2018, hoof: 0x3c3630, featherLeg: true }
    : { L: 2.3, W: 0.62, H: 1.24, ry: 0.38, neckAng: 0.80, neckLen: 0.55, headR: 0.24,
        muzzleL: 0.34, muzzleW: 0.12, ear: 'point', legR: 0.075, tail: 'down', tailLen: 1.0,
        coat: coat, mane: 0x2a2018, tailC: 0x2a2018, hoof: 0x3c3630 };
  var r = quadruped(cfg, opts), g = r.g;
  /* blaze + socks */
  ell(r.head, 0.05, 0.16, 0.30, 0, 0.02, 0.42, 0xece4d4, 0.5);
  var harness = opts.harness != null ? opts.harness : (draft && year < 1940);
  var saddle = opts.saddle != null ? opts.saddle : !draft;
  var leather = 0x3a2a1c, brass = 0xa88a3a;
  if (harness) {
    /* collar + hames at neck base, girth + back band, breeching, traces hint */
    var col = add(g, new THREE.TorusGeometry(0.42, 0.09, 7, 14), 0x4a3626,
      0, cfg.H + 0.42, cfg.L * 0.40, Math.PI / 2 - 0.72);
    col.scale.set(0.85, 1.15, 1);
    seg(g, [-0.34, cfg.H + 0.85, cfg.L * 0.40], [-0.30, cfg.H + 0.05, cfg.L * 0.44], 0.035, 0.035, brass);
    seg(g, [0.34, cfg.H + 0.85, cfg.L * 0.40], [0.30, cfg.H + 0.05, cfg.L * 0.44], 0.035, 0.035, brass);
    var girth = add(g, new THREE.TorusGeometry(cfg.ry + 0.03, 0.035, 6, 16), leather,
      0, cfg.H, cfg.L * 0.18); girth.scale.set(cfg.W / (2 * cfg.ry), 1, 1);
    box(g, cfg.W * 0.7, 0.07, 0.30, 0, cfg.H + cfg.ry + 0.02, cfg.L * 0.05, leather); /* back pad */
    seg(g, [-cfg.W * 0.42, cfg.H + 0.1, cfg.L * 0.35], [-cfg.W * 0.48, cfg.H - 0.1, -cfg.L * 0.55], 0.028, 0.028, leather); /* trace L */
    seg(g, [cfg.W * 0.42, cfg.H + 0.1, cfg.L * 0.35], [cfg.W * 0.48, cfg.H - 0.1, -cfg.L * 0.55], 0.028, 0.028, leather);
    var breech = add(g, new THREE.TorusGeometry(cfg.ry + 0.02, 0.03, 6, 16), leather,
      0, cfg.H + 0.05, -cfg.L * 0.36); breech.scale.set(cfg.W / (2 * cfg.ry), 1, 1);
    /* bridle + blinkers */
    box(r.head, 0.05, 0.20, 0.26, -cfg.headR * 0.95, cfg.headR * 0.3, cfg.headR * 0.55, leather);
    box(r.head, 0.05, 0.20, 0.26, cfg.headR * 0.95, cfg.headR * 0.3, cfg.headR * 0.55, leather);
    var nose = add(r.head, new THREE.TorusGeometry(cfg.muzzleW + 0.03, 0.022, 6, 12), leather,
      0, -cfg.headR * 0.25, cfg.headR * 0.8 + cfg.muzzleL * 0.55);
    nose.scale.set(1, 0.9, 1);
  }
  if (saddle) {
    box(g, cfg.W * 1.06, 0.06, 0.85, 0, cfg.H + cfg.ry - 0.02, cfg.L * 0.08, 0x7a3a30); /* blanket */
    ell(g, 0.30, 0.11, 0.34, 0, cfg.H + cfg.ry + 0.07, cfg.L * 0.08, leather);           /* seat */
    ell(g, 0.16, 0.13, 0.10, 0, cfg.H + cfg.ry + 0.15, cfg.L * 0.08 + 0.30, leather);    /* pommel */
    box(g, 0.05, 0.55, 0.10, -cfg.W * 0.55, cfg.H + cfg.ry - 0.35, cfg.L * 0.08, leather); /* stirrup straps */
    box(g, 0.05, 0.55, 0.10, cfg.W * 0.55, cfg.H + cfg.ry - 0.35, cfg.L * 0.08, leather);
    var girth2 = add(g, new THREE.TorusGeometry(cfg.ry + 0.03, 0.04, 6, 16), leather,
      0, cfg.H, cfg.L * 0.10); girth2.scale.set(cfg.W / (2 * cfg.ry), 1, 1);
    var nose2 = add(r.head, new THREE.TorusGeometry(cfg.muzzleW + 0.03, 0.02, 6, 12), leather,
      0, -cfg.headR * 0.25, cfg.headR * 0.8 + cfg.muzzleL * 0.55);
    nose2.scale.set(1, 0.9, 1);
  }
  return finish(g, draft ? 'horseDraft' : 'horseRiding',
    draft ? 'Horse, draft (harness era)' : 'Horse, riding',
    draft ? 'withers 1.65, body 2.4' : 'withers 1.60, body 2.3', 'quadruped',
    ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'],
    Object.assign({}, IDLE_QUAD, { tailWagHz: 0.7, tailWagRad: 0.28 }),
    { harness: !!harness, saddle: !!saddle });
}

/* ---------- farm ---------- */
function cow(opts) {
  opts = opts || {};
  var holstein = opts.variant !== 'jersey';
  var cfg = { L: 2.3, W: 0.72, H: 1.12, ry: 0.40, neckAng: 0.35, neckLen: 0.45, headR: 0.26,
    muzzleL: 0.28, muzzleW: 0.17, ear: 'side', legR: 0.085, tail: 'thin', tailLen: 1.05,
    coat: holstein ? 0xece8dc : 0x9a6a42, dewlap: true, hoof: 0x4a4238,
    noseC: 0xb08a7a, tuftC: 0x3a3230,
    patches: holstein ? [[1, 0.35, -0.12, 0x2c2a28], [-1, 0.2, 0.14, 0x2c2a28],
      [1, -0.1, 0.22, 0x2c2a28], [-1, 0.5, -0.28, 0x2c2a28]] : null };
  var r = quadruped(cfg, opts);
  /* horns (short, historic dairy) + udder + bell */
  seg(r.head, [-0.16, 0.18, -0.05], [-0.40, 0.27, -0.08], 0.045, 0.015, 0xd8cbb0);
  seg(r.head, [0.16, 0.18, -0.05], [0.40, 0.27, -0.08], 0.045, 0.015, 0xd8cbb0);
  ell(r.g, 0.26, 0.20, 0.30, 0, cfg.H - cfg.ry - 0.08, -cfg.L * 0.30, 0xd8b8a4);
  ell(r.g, 0.07, 0.09, 0.07, 0, cfg.H - 0.28, cfg.L * 0.42, 0xa88a3a);
  return finish(r.g, 'cow', 'Cow (dairy)', 'withers 1.45, body 2.3', 'quadruped',
    ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'],
    Object.assign({}, IDLE_QUAD, { tailWagHz: 0.9, tailWagRad: 0.4, headBobHz: 0.2 }));
}
function pig(opts) {
  opts = opts || {};
  var coat = opts.coat != null ? opts.coat :
    pick(opts.seed || 'pig', 'coat', [0xd8a894, 0xc4927c, 0x8a6a5a]);
  var cfg = { L: 1.5, W: 0.55, H: 0.68, ry: 0.34, neckAng: 0.15, neckLen: 0.24, headR: 0.22,
    muzzleL: 0.20, muzzleW: 0.13, ear: 'flop', legR: 0.07, tail: 'curl', tailLen: 0.4,
    coat: coat, hoof: 0x6e5a4c, noseC: 0xb87a6a };
  var r = quadruped(cfg, opts);
  var snout = add(r.head, new THREE.CylinderGeometry(0.105, 0.115, 0.07, 10), 0xc98a76,
    0, -0.07, 0.47, Math.PI / 2);
  ell(r.head, 0.022, 0.03, 0.02, -0.045, -0.07, 0.51, 0x6e463c);
  ell(r.head, 0.022, 0.03, 0.02, 0.045, -0.07, 0.51, 0x6e463c);
  return finish(r.g, 'pig', 'Pig', 'shoulder .90, body 1.5', 'quadruped',
    ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'],
    Object.assign({}, IDLE_QUAD, { headBobHz: 0.6, headBobRad: 0.12 }));
}

/* ---------- wild mammals ---------- */
function deer(opts) {
  opts = opts || {};
  var buck = opts.antlers != null ? opts.antlers : hash((opts.seed || 'deer') + '|buck') < 0.4;
  var cfg = { L: 1.7, W: 0.48, H: 0.92, ry: 0.30, neckAng: 0.95, neckLen: 0.52, headR: 0.18,
    muzzleL: 0.24, muzzleW: 0.085, ear: 'side', earC: 0x8a6a4c, legR: 0.045,
    tail: 'short', tailLen: 0.34, coat: 0x9a7350, belly: 0xe4dcc8, hoof: 0x2e2622,
    tailUnder: 0xf4f0e4 };
  var r = quadruped(cfg, opts);
  ell(r.head, 0.07, 0.05, 0.10, 0, -0.10, 0.30, 0xe4dcc8); /* white throat/chin */
  if (buck) for (var s = -1; s <= 1; s += 2) {
    var base = [s * 0.09, 0.16, -0.04];
    seg(r.head, base, [s * 0.30, 0.52, -0.22], 0.032, 0.02, 0xcbb894);
    seg(r.head, [s * 0.20, 0.36, -0.14], [s * 0.24, 0.62, -0.10], 0.02, 0.008, 0xcbb894);
    seg(r.head, [s * 0.28, 0.48, -0.20], [s * 0.38, 0.72, -0.16], 0.018, 0.008, 0xcbb894);
    seg(r.head, [s * 0.13, 0.24, -0.08], [s * 0.10, 0.42, 0.04], 0.018, 0.008, 0xcbb894);
  }
  return finish(r.g, 'deer', 'White-tailed deer' + (buck ? ' (buck)' : ' (doe)'),
    'shoulder 1.05, body 1.7', 'quadruped',
    ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'],
    Object.assign({}, IDLE_QUAD, { headTurnHz: 0.2, tailWagHz: 1.1 }),
    { antlers: !!buck });
}
function raccoon(opts) {
  opts = opts || {};
  var cfg = { L: 0.60, W: 0.28, H: 0.27, ry: 0.15, neckAng: 0.55, neckLen: 0.16, headR: 0.115,
    muzzleL: 0.11, muzzleW: 0.05, ear: 'round', earC: 0x5a5048, legR: 0.032,
    tail: 'bushy', tailLen: 0.42, coat: 0x7a7268, belly: 0x9a9284, pawC: 0x3c3630 };
  var r = quadruped(cfg, opts);
  /* black mask + pointed pale muzzle */
  ell(r.head, 0.105, 0.05, 0.06, 0, 0.015, 0.085, 0x24201c);
  ell(r.head, 0.045, 0.04, 0.09, 0, -0.045, 0.16, 0xd8d0c0);
  eyes(r.head, 0.055, 0.02, 0.115, 0.016);
  /* ringed tail: alternating bands over the bush */
  for (var i = 0; i < 4; i++)
    ell(r.tail, 0.085 - i * 0.008, 0.05, 0.05, 0, 0.04 + i * 0.06, -0.08 - i * 0.05,
      i % 2 ? 0x9a9284 : 0x3c3630, -0.5);
  return finish(r.g, 'raccoon', 'Raccoon', 'shoulder .30, body .60 + ringed tail',
    'quadruped', ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'], IDLE_QUAD);
}
function squirrel(opts) {
  opts = opts || {};
  var fox = opts.variant === 'fox';
  var coat = fox ? 0xa86a3a : 0x8a8884;
  var cfg = { L: 0.25, W: 0.11, H: 0.115, ry: 0.065, neckAng: 0.9, neckLen: 0.07, headR: 0.05,
    muzzleL: 0.04, muzzleW: 0.025, ear: 'point', legR: 0.016,
    tail: 'bushy', tailLen: 0.24, coat: coat, belly: 0xece6d8 };
  var r = quadruped(cfg, opts);
  ell(r.tail, 0.045, 0.11, 0.05, 0, 0.13, -0.05, coat, -0.35); /* tail arched over back */
  return finish(r.g, 'squirrel', fox ? 'Squirrel, fox' : 'Squirrel, gray',
    'body .25 + tail .22', 'quadruped',
    ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'],
    Object.assign({}, IDLE_QUAD, { headBobHz: 1.4, tailWagHz: 2.2, tailWagRad: 0.22 }));
}
function beaver(opts) {
  opts = opts || {};
  var cfg = { L: 0.80, W: 0.40, H: 0.27, ry: 0.20, neckAng: 0.3, neckLen: 0.20, headR: 0.16,
    muzzleL: 0.14, muzzleW: 0.10, ear: 'round', earC: 0x4a3626, legR: 0.055,
    tail: 'flat', tailLen: 0.32, coat: 0x5e4630, pawC: 0x3a2c20, noseC: 0x2a2018 };
  var r = quadruped(cfg, opts);
  box(r.head, 0.05, 0.07, 0.02, 0, -0.13, 0.30, 0xe08a3a); /* orange incisors hint */
  ell(r.g, 0.09, 0.03, 0.16, -0.20, 0.03, -0.36, 0x3a2c20); /* webbed hind feet */
  ell(r.g, 0.09, 0.03, 0.16, 0.20, 0.03, -0.36, 0x3a2c20);
  return finish(r.g, 'beaver', 'American beaver', 'body .80 + paddle tail .32',
    'quadruped', ['head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR', 'body'],
    Object.assign({}, IDLE_QUAD, { tailWagHz: 0.4, tailWagRad: 0.15 }),
    { historic: 'fur-trade era + modern return; near-absent c.1900' });
}

/* ---------- birds ----------
   cfg: L body, W, H body-centre, ry, neckAng/Len (S-neck via neckCurve),
   headR, beak {len,w,c,shape:'point'|'flat'|'dagger'|'hook'}, coat/breast/
   wingC, legLen/legC, webbed, tailLen/C, crest, pose stand|fly|swim */
function bird(cfg, opts) {
  opts = opts || {};
  var pose = opts.pose || cfg.pose || 'stand';
  var g = new THREE.Group(), L = cfg.L;
  var H = pose === 'swim' ? cfg.ry * 0.55 : cfg.H;
  var body = pivot(g, 'body', 0, H, 0);
  var tilt = pose === 'fly' ? 0.12 : (cfg.tilt || 0.35);
  ell(body, cfg.W / 2, cfg.ry, L / 2, 0, 0, 0, cfg.coat, tilt);
  if (cfg.breast) ell(body, cfg.W * 0.40, cfg.ry * 0.85, L * 0.34,
    0, -cfg.ry * 0.25, L * 0.20, cfg.breast, tilt);
  /* wings: pivots at shoulders; folded along body or spread in flight */
  var wings = [];
  for (var s = -1; s <= 1; s += 2) {
    var wp = pivot(g, s < 0 ? 'wingL' : 'wingR', s * cfg.W * 0.38, H + cfg.ry * 0.45, L * 0.10);
    if (pose === 'fly') {
      var reach = (cfg.span || L * 2.4) / 2 - cfg.W * 0.38;
      ell(wp, reach * 0.55, 0.022, L * 0.30, s * reach * 0.48, 0, -L * 0.04, cfg.wingC || cfg.coat);
      ell(wp, reach * 0.28, 0.016, L * 0.20, s * reach * 0.80, 0, -L * 0.12, cfg.wingTipC || cfg.wingC || cfg.coat);
      wp.rotation.z = s * 0.14;
    } else {
      ell(wp, cfg.W * 0.20, cfg.ry * 0.72, L * 0.42, s * cfg.W * 0.10, -cfg.ry * 0.25, -L * 0.14,
        cfg.wingC || cfg.coat, tilt + 0.15);
      if (cfg.wingTipC) ell(wp, cfg.W * 0.16, cfg.ry * 0.4, L * 0.18,
        s * cfg.W * 0.08, -cfg.ry * 0.55, -L * 0.42, cfg.wingTipC, tilt + 0.2);
    }
    wings.push(wp);
  }
  /* tail fan */
  var tail = pivot(g, 'tail', 0, H + cfg.ry * 0.35, -L * 0.46);
  ell(tail, cfg.W * 0.34, 0.022, (cfg.tailLen || L * 0.4) / 2, 0,
    (cfg.tailUp || 0.1) * (cfg.tailLen || L * 0.4), -(cfg.tailLen || L * 0.4) * 0.42,
    cfg.tailC || cfg.coat, -(cfg.tailUp || 0.1));
  /* neck (optional S-curve: two segments) + head */
  var na = cfg.neckAng != null ? cfg.neckAng : 0.9, nl = cfg.neckLen || L * 0.3;
  var nb = [0, H + cfg.ry * 0.5, L * 0.38];
  var hp;
  if (cfg.neckCurve) { /* heron/goose S */
    var mid = [0, nb[1] + nl * 0.45, nb[2] - nl * 0.18];
    hp = [0, nb[1] + nl, nb[2] + nl * 0.22];
    seg(g, nb, mid, cfg.W * 0.20, cfg.W * 0.16, cfg.neckC || cfg.coat);
    seg(g, mid, hp, cfg.W * 0.16, cfg.headR * 0.8, cfg.neckC || cfg.coat);
  } else {
    hp = [0, nb[1] + Math.sin(na) * nl, nb[2] + Math.cos(na) * nl];
    seg(g, nb, hp, cfg.W * 0.24, cfg.headR * 0.85, cfg.neckC || cfg.coat);
  }
  var head = pivot(g, 'head', hp[0], hp[1], hp[2]);
  ell(head, cfg.headR * 0.85, cfg.headR * 0.9, cfg.headR * 1.1, 0, 0, 0, cfg.headC || cfg.coat);
  if (cfg.cheek) { ell(head, 0.012, cfg.headR * 0.55, cfg.headR * 0.7,
      -cfg.headR * 0.82, -cfg.headR * 0.1, cfg.headR * 0.2, cfg.cheek);
    ell(head, 0.012, cfg.headR * 0.55, cfg.headR * 0.7,
      cfg.headR * 0.82, -cfg.headR * 0.1, cfg.headR * 0.2, cfg.cheek); }
  if (cfg.crest) cone(head, cfg.headR * 0.5, cfg.headR * 1.5, 0, cfg.headR * 1.05,
    -cfg.headR * 0.25, cfg.crest, -0.55);
  if (cfg.plume) seg(head, [0, cfg.headR * 0.5, -cfg.headR * 0.6],
    [0, cfg.headR * 0.1, -cfg.headR * 2.2], 0.012, 0.004, cfg.plume);
  var bk = cfg.beak;
  if (bk) {
    var bz = cfg.headR * 0.95;
    if (bk.shape === 'flat') ell(head, bk.w, bk.w * 0.42, bk.len / 2, 0, -cfg.headR * 0.15, bz + bk.len / 2, bk.c);
    else if (bk.shape === 'hook') {
      cone(head, bk.w, bk.len, 0, -cfg.headR * 0.1, bz + bk.len * 0.35, bk.c, Math.PI / 2 + 0.5);
    } else cone(head, bk.w, bk.len, 0, -cfg.headR * 0.08, bz + bk.len / 2, bk.c, Math.PI / 2);
  }
  eyes(head, cfg.headR * 0.66, cfg.headR * 0.28, cfg.headR * 0.62, cfg.headR * 0.15);
  /* legs (not swimming/flying-tucked) */
  if (pose === 'stand' && cfg.legLen) {
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      var lx = s2 * cfg.W * 0.22;
      seg(g, [lx, H - cfg.ry * 0.5, 0], [lx, cfg.legLen * 0.45, -0.01],
        cfg.legR || 0.018, (cfg.legR || 0.018) * 0.8, cfg.legC || 0x6e5a44);
      seg(g, [lx, cfg.legLen * 0.45, -0.01], [lx, 0.02, 0.01],
        (cfg.legR || 0.018) * 0.8, (cfg.legR || 0.018) * 0.65, cfg.legC || 0x6e5a44);
      if (cfg.webbed) ell(g, cfg.W * 0.20, 0.012, L * 0.20, lx, 0.012, L * 0.10, cfg.legC || 0x6e5a44);
      else for (var tI = -1; tI <= 1; tI++)
        seg(g, [lx, 0.015, 0.01], [lx + tI * L * 0.07, 0.008, L * 0.16], 0.008, 0.004, cfg.legC || 0x6e5a44);
      if (cfg.talons) for (var tJ = -1; tJ <= 1; tJ++)
        cone(g, 0.014, 0.07, lx + tJ * 0.05, 0.02, 0.07, 0x2a241e, Math.PI / 2 + 0.6);
    }
  }
  return { g: g, head: head, tail: tail, body: body, pose: pose };
}
function birdFinish(r, key, label, dims, extra) {
  return finish(r.g, key, label, dims, 'bird',
    ['head', 'tail', 'wingL', 'wingR', 'body'], IDLE_BIRD,
    Object.assign({ pose: r.pose }, extra || {}));
}
function chicken(opts) {
  opts = opts || {};
  var rooster = opts.rooster || opts.variant === 'rooster';
  var coat = rooster ? 0x7a3a26 : pick(opts.seed || 'hen', 'coat',
    [0xece4d4, 0x9a5a34, 0x4a3a30, 0xc8b89a]);
  var cfg = { L: rooster ? 0.48 : 0.42, W: 0.24, H: 0.26, ry: 0.14, tilt: 0.55,
    neckAng: 1.05, neckLen: 0.13, headR: 0.055, coat: coat, breast: coat,
    wingC: rooster ? 0x3a4a5e : coat, tailLen: rooster ? 0.42 : 0.24,
    tailC: rooster ? 0x2e3e4a : coat, tailUp: rooster ? 0.75 : 0.55,
    beak: { len: 0.07, w: 0.022, c: 0xd8a83a, shape: 'point' },
    legLen: 0.16, legR: 0.014, legC: 0xd8b25e };
  var r = bird(cfg, opts);
  /* comb + wattle */
  var cs = rooster ? 1.5 : 0.85;
  for (var i = 0; i < 3; i++)
    ell(r.head, 0.012, 0.035 * cs, 0.03 * cs, 0, 0.055 + 0.012 * cs, 0.03 - i * 0.045, 0xb8322a);
  ell(r.head, 0.016, 0.04 * cs, 0.025, 0, -0.075 * cs, 0.045, 0xb8322a);
  if (rooster) for (var j = 0; j < 3; j++) /* sickle feathers */
    ell(r.tail, 0.02, 0.20, 0.05, (j - 1) * 0.045, 0.24, -0.16, 0x2e4a5a, -0.9);
  return birdFinish(r, rooster ? 'rooster' : 'chicken',
    rooster ? 'Rooster' : 'Chicken (hen)', rooster ? 'h .50' : 'h .40');
}
function canadaGoose(opts) {
  opts = opts || {};
  var cfg = { L: 0.80, W: 0.36, H: 0.42, ry: 0.20, tilt: 0.30, neckCurve: true,
    neckLen: 0.38, headR: 0.085, coat: 0x8a7a66, breast: 0xcabfa8, wingC: 0x6e5f4c,
    neckC: 0x24211e, headC: 0x24211e, cheek: 0xf2eee2, tailLen: 0.24, tailC: 0x2e2a26,
    beak: { len: 0.11, w: 0.04, c: 0x24211e, shape: 'flat' },
    legLen: 0.22, legR: 0.022, legC: 0x2e2a26, webbed: true, span: 1.6 };
  return birdFinish(bird(cfg, opts), 'canadaGoose', 'Canada goose',
    'head h .85 standing, body .80, span 1.6');
}
function duck(opts) {
  opts = opts || {};
  var drake = opts.variant !== 'hen';
  var cfg = { L: 0.55, W: 0.26, H: 0.26, ry: 0.14, tilt: 0.28, neckAng: 0.95, neckLen: 0.16,
    headR: 0.07, coat: drake ? 0x9a958c : 0x8a6f4e, breast: drake ? 0x6e3a2a : 0xa8885e,
    wingC: drake ? 0x7a766e : 0x75582e, neckC: drake ? 0xf2eee2 : 0x8a6f4e,
    headC: drake ? 0x1e5a3a : 0x9a7a52, tailLen: 0.16, tailC: drake ? 0x2e2a26 : 0x75582e,
    beak: { len: 0.10, w: 0.045, c: drake ? 0xe0b83a : 0x8a7a4a, shape: 'flat' },
    legLen: 0.12, legR: 0.016, legC: 0xe07a2a, webbed: true, span: 0.9 };
  var r = bird(cfg, opts);
  if (drake) ell(r.tail, 0.02, 0.035, 0.06, 0, 0.05, -0.10, 0x24211e, -0.8); /* curled tail */
  return birdFinish(r, 'duck', drake ? 'Mallard drake' : 'Mallard hen', 'body .55, span .9');
}
function gull(opts) {
  opts = opts || {};
  var cfg = { L: 0.55, W: 0.26, H: 0.28, ry: 0.135, tilt: 0.32, neckAng: 1.0, neckLen: 0.15,
    headR: 0.07, coat: 0xf0f0ec, breast: 0xf6f6f2, wingC: 0xb8bcc0, wingTipC: 0x2e3236,
    headC: 0xf6f6f2, tailLen: 0.20, tailC: 0xf0f0ec,
    beak: { len: 0.11, w: 0.026, c: 0xe0b83a, shape: 'point' },
    legLen: 0.16, legR: 0.013, legC: 0xd89a8a, webbed: true, span: 1.4 };
  var r = bird(cfg, opts);
  ell(r.head, 0.014, 0.014, 0.02, 0, -0.035, 0.145, 0xb8322a); /* red bill spot */
  return birdFinish(r, 'gull', 'Herring gull', 'body .55, span 1.4');
}
function heron(opts) {
  opts = opts || {};
  var cfg = { L: 0.95, W: 0.34, H: 0.66, ry: 0.20, tilt: 0.22, neckCurve: true, neckLen: 0.44,
    headR: 0.085, coat: 0x7a8a9a, breast: 0xd8dde2, wingC: 0x5e7082, neckC: 0xc8cdd2,
    headC: 0xe8ecee, plume: 0x24282c, tailLen: 0.26, tailC: 0x5e7082,
    beak: { len: 0.30, w: 0.032, c: 0xd8a83a, shape: 'dagger' },
    legLen: 0.58, legR: 0.02, legC: 0x4a4a42, span: 1.9 };
  var r = bird(cfg, opts);
  ell(r.head, 0.075, 0.035, 0.09, 0, 0.045, -0.01, 0x2e343a); /* black cap stripe */
  return birdFinish(r, 'heron', 'Great blue heron', 'standing h 1.15, body .95, span 1.9');
}
function eagle(opts) {
  opts = opts || {};
  var cfg = { L: 0.85, W: 0.42, H: 0.52, ry: 0.24, tilt: 0.42, neckAng: 0.95, neckLen: 0.26,
    headR: 0.11, coat: 0x3e2e22, breast: 0x4a3828, wingC: 0x34261c, wingTipC: 0x241a12,
    neckC: 0xf2eee2, headC: 0xf2eee2, tailLen: 0.34, tailC: 0xf2eee2, tailUp: 0.05,
    beak: { len: 0.16, w: 0.055, c: 0xe8b83a, shape: 'hook' },
    legLen: 0.28, legR: 0.032, legC: 0xe8b83a, talons: true, span: 2.0 };
  return birdFinish(bird(cfg, opts), 'eagle', 'Bald eagle',
    'standing h .80, body .85, span 2.0');
}
function songbird(opts) {
  opts = opts || {};
  var v = opts.variant || pick(opts.seed || 'song', 'v', ['robin', 'cardinal', 'bluejay', 'sparrow']);
  var P = {
    robin:   { coat: 0x5e564c, breast: 0xb85a34, headC: 0x342e28, beakC: 0xe0b83a },
    cardinal:{ coat: 0xb8322a, breast: 0xc83e32, headC: 0xb8322a, beakC: 0xe07a2a, crest: 0xb8322a },
    bluejay: { coat: 0x4a6ea8, breast: 0xd8dde4, headC: 0x5e82bc, beakC: 0x2e2a26, crest: 0x4a6ea8 },
    sparrow: { coat: 0x8a7358, breast: 0xd8cbb2, headC: 0x75582e, beakC: 0x4a3a2c }
  }[v] || {};
  var cfg = { L: 0.22, W: 0.11, H: 0.13, ry: 0.065, tilt: 0.55, neckAng: 1.0, neckLen: 0.07,
    headR: 0.042, coat: P.coat, breast: P.breast, wingC: P.coat, headC: P.headC,
    crest: P.crest, tailLen: 0.13, tailC: P.coat, tailUp: -0.15,
    beak: { len: 0.045, w: 0.016, c: P.beakC, shape: 'point' },
    legLen: 0.055, legR: 0.006, legC: 0x6e5a44, span: 0.34 };
  return birdFinish(bird(cfg, opts), 'songbird', 'Songbird (' + v + ')',
    'body .22', { variant: v });
}

/* ---------- fish school hint: origin = water surface, bodies below ---------- */
function fishSchool(opts) {
  opts = opts || {};
  var n = opts.count || 14, g = new THREE.Group();
  var coats = [0x8a9484, 0x6e7e72, 0xa8a894, 0x5e6e5e];
  for (var i = 0; i < n; i++) {
    var s = (opts.seed || 'fish') + i;
    var f = pivot(g, i === 0 ? 'tail' : 'fish' + i,
      (hash(s + 'x') - 0.5) * 2.4, -0.18 - hash(s + 'y') * 0.45, (hash(s + 'z') - 0.5) * 1.6);
    f.rotation.y = (hash(s + 'r') - 0.5) * 0.7;
    var len = 0.25 + hash(s + 'l') * 0.20, c = pick(s, 'c', coats);
    ell(f, len * 0.11, len * 0.17, len / 2, 0, 0, 0, c);
    ell(f, len * 0.09, len * 0.12, len * 0.3, 0, -len * 0.06, len * 0.1, 0xd8dcd2);
    var tf = pivot(f, 'tailFin' + i, 0, 0, -len / 2);
    ell(tf, 0.008, len * 0.22, len * 0.20, 0, 0, -len * 0.16, c);
    ell(f, 0.008, len * 0.14, len * 0.22, 0, len * 0.18, -len * 0.05, c, -0.3); /* dorsal */
    eyes(f, len * 0.09, len * 0.05, len * 0.36, len * 0.045);
  }
  return finish(g, 'fishSchool', 'Fish school (hint)', 'each .25–.45, school ~2.4 wide',
    'school', ['tail', 'tailFin0', 'tailFin1'],
    { tailWagHz: 2.4, tailWagRad: 0.4, headBobHz: 0, breatheHz: 0 },
    { placement: 'origin at water surface; bodies 0.18–0.63 below it — ' +
      'place at river/lake surface height, not on land' });
}

/* ---------- era presence ----------
   weight = eraCurve(year) x habitatMult, 0..1 placement prior (not a census).
   Anchors [year, weight] linearly interpolated; see research doc. */
var ERA = {
  dog:      [[1850, .85], [1900, .9], [1950, .85], [2026, .9]],
  cat:      [[1850, .7], [1900, .75], [1950, .8], [2026, .85]],
  horse:    [[1850, 1], [1900, .95], [1920, .55], [1935, .2], [1950, .06], [2026, .08]],
  cow:      [[1850, .9], [1900, .85], [1930, .6], [1960, .55], [2026, .6]],
  pig:      [[1850, .9], [1900, .8], [1930, .55], [1960, .45], [2026, .45]],
  chicken:  [[1850, .95], [1900, .9], [1940, .7], [1970, .4], [2026, .45]],
  deer:     [[1850, .55], [1880, .3], [1900, .08], [1930, .28], [1960, .5], [1990, .8], [2026, .9]],
  raccoon:  [[1850, .6], [1900, .5], [1950, .6], [2026, .9]],
  squirrel: [[1850, .8], [1900, .7], [1950, .8], [2026, .95]],
  goose:    [[1850, .45], [1900, .35], [1950, .3], [1980, .55], [2026, .95]],
  duck:     [[1850, .75], [1900, .6], [1950, .6], [2026, .85]],
  gull:     [[1850, .8], [1900, .8], [1950, .85], [2026, .9]],
  heron:    [[1850, .6], [1900, .5], [1960, .35], [2026, .65]],
  eagle:    [[1850, .55], [1900, .4], [1961, .05], [1975, .06], [1995, .3], [2026, .6]],
  songbird: [[1850, .9], [1900, .85], [1960, .8], [2026, .9]],
  fish:     [[1850, .9], [1900, .85], [1960, .65], [2026, .8]],
  beaver:   [[1850, .8], [1880, .25], [1900, .05], [1930, .2], [1970, .45], [2026, .6]]
};
/* habitat multipliers per group; unlisted habitat = 0.05 (stray) */
var HAB = {
  dog:      { residential: 1, suburban: 1, park: .9, rural: .9, farm: .9, street: .55, downtown: .35, woods: .3, field: .5, waterfront: .4, river: .3 },
  cat:      { residential: 1, suburban: .9, rural: .9, farm: 1, park: .4, street: .4, downtown: .3, woods: .2, field: .4, waterfront: .2, river: .15 },
  horse:    { street: 1, rural: 1, farm: 1, field: .8, downtown: .8, residential: .45, suburban: .25, park: .35, woods: .3, waterfront: .2, river: .15 },
  cow:      { farm: 1, rural: .95, field: .9, residential: .3, suburban: .08, park: .05, street: .15, downtown: .08, woods: .1, waterfront: .05, river: .1 },
  pig:      { farm: 1, rural: .9, field: .6, residential: .28, suburban: .05, park: .03, street: .12, downtown: .06, woods: .15, waterfront: .03, river: .08 },
  chicken:  { farm: 1, rural: .95, residential: .45, suburban: .25, field: .5, park: .1, street: .2, downtown: .1, woods: .1, waterfront: .05, river: .05 },
  deer:     { woods: 1, rural: .95, field: .9, suburban: .85, park: .7, residential: .55, river: .6, waterfront: .35, street: .25, downtown: .06, farm: .8 },
  raccoon:  { residential: .95, suburban: 1, park: .9, woods: .9, rural: .85, river: .85, waterfront: .6, downtown: .55, street: .5, farm: .8, field: .6 },
  squirrel: { park: 1, residential: 1, suburban: .95, woods: .95, rural: .8, downtown: .6, street: .55, farm: .6, field: .4, river: .5, waterfront: .4 },
  goose:    { park: 1, waterfront: .95, river: .9, field: .85, suburban: .7, rural: .7, farm: .55, residential: .45, street: .3, downtown: .25, woods: .15 },
  duck:     { river: 1, waterfront: .95, park: .85, rural: .6, farm: .5, suburban: .5, residential: .35, field: .4, woods: .3, street: .15, downtown: .2 },
  gull:     { waterfront: 1, river: .95, downtown: .6, street: .55, park: .7, residential: .4, suburban: .45, rural: .35, farm: .4, field: .5, woods: .1 },
  heron:    { river: 1, waterfront: .9, park: .45, rural: .5, farm: .35, woods: .4, field: .3, suburban: .3, residential: .2, street: .05, downtown: .08 },
  eagle:    { river: 1, waterfront: .95, woods: .6, rural: .55, field: .45, park: .4, farm: .35, suburban: .25, residential: .18, street: .08, downtown: .12 },
  songbird: { park: 1, residential: 1, suburban: .95, woods: .95, rural: .9, farm: .85, field: .8, river: .7, waterfront: .55, downtown: .5, street: .5 },
  fish:     { river: 1, waterfront: 1, park: .25, rural: .2, woods: .2, farm: .15, field: .05, suburban: .05, residential: .03, street: 0, downtown: .05 },
  beaver:   { river: 1, woods: .7, waterfront: .55, rural: .5, park: .35, farm: .3, field: .25, suburban: .18, residential: .1, street: .02, downtown: .05 }
};
var ALIAS = { yard: 'residential', garden: 'residential', urban: 'downtown',
  city: 'downtown', forest: 'woods', woodland: 'woods', lake: 'waterfront',
  shore: 'waterfront', beach: 'waterfront', wetland: 'river', marsh: 'river',
  creek: 'river', pasture: 'field', meadow: 'field', barn: 'farm',
  neighbourhood: 'residential', neighborhood: 'residential' };
/* builder key -> era group; town-livestock fade handled in eraPresence */
var GROUP = { dogMedium: 'dog', dogLarge: 'dog', dogSmall: 'dog', dogHound: 'dog',
  dogShepherd: 'dog', dogTerrier: 'dog', cat: 'cat', horseDraft: 'horse',
  horseRiding: 'horse', cow: 'cow', pig: 'pig', chicken: 'chicken',
  rooster: 'chicken', deer: 'deer', raccoon: 'raccoon', squirrel: 'squirrel',
  canadaGoose: 'goose', duck: 'duck', gull: 'gull', heron: 'heron',
  eagle: 'eagle', songbird: 'songbird', fishSchool: 'fish', beaver: 'beaver' };
function curve(anchors, year) {
  if (year <= anchors[0][0]) return anchors[0][1];
  for (var i = 1; i < anchors.length; i++) {
    if (year <= anchors[i][0]) {
      var a = anchors[i - 1], b = anchors[i];
      return a[1] + (b[1] - a[1]) * (year - a[0]) / (b[0] - a[0]);
    }
  }
  return anchors[anchors.length - 1][1];
}
function eraPresence(year, habitat) {
  var y = typeof year === 'number' ? year : 2026;
  var h = String(habitat || 'residential').toLowerCase();
  h = ALIAS[h] || h;
  var town = (h === 'downtown' || h === 'street' || h === 'residential' || h === 'suburban');
  var out = {};
  for (var key in GROUP) {
    var grp = GROUP[key];
    var w = curve(ERA[grp], y) * (HAB[grp][h] != null ? HAB[grp][h] : 0.05);
    /* working horse in town dies faster than rural recreation horse */
    if (grp === 'horse' && town && y > 1920) w *= Math.max(0.04, 1 - (y - 1920) / 45);
    if (key === 'horseDraft' && y > 1950) w *= 0.45; /* draft = demonstration only */
    /* town livestock ordinances: cows/pigs leave town lots by ~1950 */
    if ((grp === 'cow' || grp === 'pig') && town && y > 1900)
      w *= Math.max(0.01, 1 - (y - 1900) / 55);
    if (grp === 'chicken' && (h === 'downtown' || h === 'street') && y > 1920)
      w *= Math.max(0.03, 1 - (y - 1920) / 60);
    /* deer in built-up areas is a late-century phenomenon */
    if (grp === 'deer' && (h === 'suburban' || h === 'residential' || h === 'downtown'))
      w *= y < 1960 ? 0.15 : Math.min(1, 0.15 + (y - 1960) / 45);
    /* resident park geese are late-century */
    if (grp === 'goose' && (h === 'park' || h === 'suburban' || h === 'residential'))
      w *= y < 1960 ? 0.18 : Math.min(1, 0.18 + (y - 1960) / 35);
    w = Math.max(0, Math.min(1, w));
    if (w >= 0.01) out[key] = Math.round(w * 1000) / 1000;
  }
  return out;
}

/* ---------- idle animation driver (optional convenience) ---------- */
function animateIdle(g, t, phase) {
  if (!g || !g.userData || !g.userData.idle) return g;
  var s = g.userData.idle.suggested, ph = phase || 0;
  g.traverse(function (o) {
    if (!o.isGroup || !o.name) return;
    if (!o.userData._rest) o.userData._rest =
      { x: o.rotation.x, y: o.rotation.y, z: o.rotation.z, sy: o.scale.y };
    var r = o.userData._rest;
    if (o.name === 'head') {
      o.rotation.x = r.x + Math.sin(t * 6.283 * (s.headBobHz || 0) + ph) * (s.headBobRad || 0);
      o.rotation.y = r.y + Math.sin(t * 6.283 * (s.headTurnHz || 0) + ph * 1.7) * (s.headTurnRad || 0);
    } else if (o.name === 'tail' || o.name.indexOf('tailFin') === 0) {
      o.rotation.y = r.y + Math.sin(t * 6.283 * (s.tailWagHz || 0) + ph) * (s.tailWagRad || 0);
    } else if (o.name === 'wingL' || o.name === 'wingR') {
      var dir = o.name === 'wingL' ? -1 : 1;
      var flap = g.userData.pose === 'fly'
        ? Math.sin(t * 6.283 * (s.wingFlapHz || 0) + ph) * (s.wingFlapRad || 0) : 0;
      o.rotation.z = r.z + dir * flap;
    } else if (o.name === 'body' && s.breatheHz) {
      o.scale.y = r.sy * (1 + Math.sin(t * 6.283 * s.breatheHz + ph) * (s.breatheAmp || 0));
    }
  });
  return g;
}

/* ---------- API ---------- */
var BUILDERS = {
  dogMedium: dogMedium, dogLarge: dogLarge, dogSmall: dogSmall,
  dogHound: dogHound, dogShepherd: dogShepherd, dogTerrier: dogTerrier,
  cat: cat,
  horseDraft: function (o) { return horse(o, true); },
  horseRiding: function (o) { return horse(o, false); },
  cow: cow, pig: pig,
  chicken: function (o) { return chicken(Object.assign({}, o, { rooster: false })); },
  rooster: function (o) { return chicken(Object.assign({}, o, { rooster: true })); },
  deer: deer, raccoon: raccoon, squirrel: squirrel,
  canadaGoose: canadaGoose, duck: duck, gull: gull, heron: heron,
  eagle: eagle, songbird: songbird, fishSchool: fishSchool, beaver: beaver
};
var EXCLUSIONS = [{
  address: '1515 Griswold St', species: 'golden retriever',
  rule: 'ABSOLUTE: never place a golden retriever (or any dog) at 1515 ' +
    'Griswold St — the maintainer ruling, house/yard only. No golden-retriever ' +
    'builder or golden coat exists in this module; do not recolor a ' +
    'generic dog golden at that parcel.',
  appliesTo: 'all dog builders (dogMedium/dogLarge/dogSmall/dogHound/' +
    'dogShepherd/dogTerrier) at that address, all eras'
}];
function placementAllowed(address, builderKey) {
  var a = String(address || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (a.indexOf('1515griswold') >= 0 && GROUP[builderKey] === 'dog') return false;
  return true;
}
var META = {};
for (var k in BUILDERS) META[k] = { group: GROUP[k] };
global.PHTMAnimals = {
  builders: BUILDERS,
  eraPresence: eraPresence,
  meta: META,
  exclusions: EXCLUSIONS,
  placementAllowed: placementAllowed,
  animateIdle: animateIdle,
  habitats: ['downtown', 'street', 'residential', 'suburban', 'park',
    'rural', 'farm', 'woods', 'field', 'river', 'waterfront']
};
})(typeof window !== 'undefined' ? window : globalThis);
