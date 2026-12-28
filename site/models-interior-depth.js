/* Port Huron Time Machine — interior depth: furniture sets by room/era.
 * Model program category 9/10 (the maintainer ranked 2026-12-24).
 *
 * Companion to interiors.js (whole-home) and building-interiors.js
 * (named buildings): reusable drop-in furniture sets. This file edits
 * nothing else; coordinator wires it in.
 *
 * HONEST LABEL: ROUGH / ESTIMATED archetype reconstruction. No per-home
 * furniture inventory exists. Forms from decade furniture history,
 * appliances from the adoption timelines in
 * ../research-models-interior-depth.md (+ research-era-interiors.md).
 * Original procedural geometry only. No brands, no logos, no textures.
 *
 * Usage (after THREE):
 *   var g = window.PHTMInteriorDepth.roomSet('kitchen', 1950, 'keeper');
 *   // THREE.Group, floor y=0, centered on origin, focal wall toward -Z
 *   // (seating faces -Z; entry/viewer side +Z). Rotate/place freely.
 *   // style: 'keeper'|'gradual'|'updater' (default updater = era-true),
 *   //        {type, seed}, or numeric style year. opts: {seed, backdrop}
 *   window.PHTMInteriorDepth.sets.parlor_1890('keeper');
 *   window.PHTMInteriorDepth.describe('bathroom', 1890); // no THREE needed
 * g.userData: { room, era, year, style, formYear, systemsYear, label,
 *   note, items:[{id,label}], bounds, triCount, materialCount,
 *   estimated:true, basis }
 *
 * Style persistence (the maintainer: "some people keep their style even as they
 * age"): furniture forms + palette key to FORM year = era - lag
 * (keeper ~35, gradual ~14, updater ~2); appliances/electronics key to
 * SYSTEMS year = era - min(15, lag*0.35), matching interiors.js — people
 * keep the sofa, still buy a TV. Keeper palette is faded/desaturated.
 * Perf: merged geometry per material color, every set < 6k tris.
 */
(function (global) {
  'use strict';

  /* ---------------- utils / seeding ---------------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hashSeed(seed) {
    if (typeof seed === 'number' && isFinite(seed)) return (seed >>> 0) || 1;
    var s = String(seed == null ? 'port-huron' : seed), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) || 1;
  }
  function rand(seed, salt) {
    var h = hashSeed(seed) ^ hashSeed(salt);
    h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13;
    h = Math.imul(h, 3266489917); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function shade(hex, f, desat) { /* multiply + pull toward gray (fading) */
    var r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255;
    var gray = (r + g + b) / 3, d = desat || 0;
    r = clamp(Math.round((r + (gray - r) * d) * f), 0, 255);
    g = clamp(Math.round((g + (gray - g) * d) * f), 0, 255);
    b = clamp(Math.round((b + (gray - b) * d) * f), 0, 255);
    return (r << 16) | (g << 8) | b;
  }

  /* ---------------- merged batch (house pattern) ---------------- */
  function rotMat(rx, ry, rz) {
    var cx = Math.cos(rx || 0), sx = Math.sin(rx || 0), cy = Math.cos(ry || 0),
        sy = Math.sin(ry || 0), cz = Math.cos(rz || 0), sz = Math.sin(rz || 0);
    return [cy * cz, -cy * sz, sy,
            cx * sz + sx * sy * cz, cx * cz - sx * sy * sz, -sx * cy,
            sx * sz - cx * sy * cz, sx * cz + cx * sy * sz, cx * cy];
  }
  function Batch() {
    this.mats = {};
    this.min = [1e9, 1e9, 1e9]; this.max = [-1e9, -1e9, -1e9];
  }
  Batch.prototype.bucket = function (color, emissive, alpha) {
    var k = color + '|' + (emissive || 0) + '|' + (alpha == null ? 1 : alpha);
    if (!this.mats[k]) this.mats[k] = { color: color, emissive: emissive || 0,
      alpha: alpha == null ? 1 : alpha, pos: [], norm: [], idx: [] };
    return this.mats[k];
  };
  Batch.prototype.vert = function (b, p, n, m, c) {
    var x = c[0] + m[0] * p[0] + m[1] * p[1] + m[2] * p[2];
    var y = c[1] + m[3] * p[0] + m[4] * p[1] + m[5] * p[2];
    var z = c[2] + m[6] * p[0] + m[7] * p[1] + m[8] * p[2];
    b.pos.push(x, y, z);
    b.norm.push(m[0] * n[0] + m[1] * n[1] + m[2] * n[2],
                m[3] * n[0] + m[4] * n[1] + m[5] * n[2],
                m[6] * n[0] + m[7] * n[1] + m[8] * n[2]);
    if (x < this.min[0]) this.min[0] = x; if (x > this.max[0]) this.max[0] = x;
    if (y < this.min[1]) this.min[1] = y; if (y > this.max[1]) this.max[1] = y;
    if (z < this.min[2]) this.min[2] = z; if (z > this.max[2]) this.max[2] = z;
  };
  Batch.prototype.quad = function (b, pts, n, m, c) {
    var base = b.pos.length / 3;
    for (var i = 0; i < 4; i++) this.vert(b, pts[i], n, m, c);
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  Batch.prototype.tri = function (b, pts, n, m, c) {
    var base = b.pos.length / 3;
    for (var i = 0; i < 3; i++) this.vert(b, pts[i], n, m, c);
    b.idx.push(base, base + 1, base + 2);
  };
  /* box centred x,y,z; size w,h,d; euler ry,rx,rz; emissive, alpha */
  Batch.prototype.box = function (color, x, y, z, w, h, d, ry, rx, rz, emissive, alpha) {
    var b = this.bucket(color, emissive, alpha), m = rotMat(rx, ry, rz), c = [x, y, z];
    var a = w / 2, e = h / 2, f = d / 2;
    this.quad(b, [[-a,-e,f],[a,-e,f],[a,e,f],[-a,e,f]], [0,0,1], m, c);
    this.quad(b, [[a,-e,-f],[-a,-e,-f],[-a,e,-f],[a,e,-f]], [0,0,-1], m, c);
    this.quad(b, [[a,-e,f],[a,-e,-f],[a,e,-f],[a,e,f]], [1,0,0], m, c);
    this.quad(b, [[-a,-e,-f],[-a,-e,f],[-a,e,f],[-a,e,-f]], [-1,0,0], m, c);
    this.quad(b, [[-a,e,f],[a,e,f],[a,e,-f],[-a,e,-f]], [0,1,0], m, c);
    this.quad(b, [[-a,-e,-f],[a,-e,-f],[a,-e,f],[-a,-e,f]], [0,-1,0], m, c);
  };
  Batch.prototype.cyl = function (color, x, y, z, rTop, rBot, h, seg, ry, rx, rz, emissive, alpha) {
    seg = seg || 10;
    var b = this.bucket(color, emissive, alpha), m = rotMat(rx, ry, rz), c = [x, y, z];
    for (var i = 0; i < seg; i++) {
      var a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
      var am = (a0 + a1) / 2, n = [Math.cos(am), 0, Math.sin(am)];
      this.quad(b, [[Math.cos(a0)*rBot,-h/2,Math.sin(a0)*rBot],
                    [Math.cos(a1)*rBot,-h/2,Math.sin(a1)*rBot],
                    [Math.cos(a1)*rTop, h/2,Math.sin(a1)*rTop],
                    [Math.cos(a0)*rTop, h/2,Math.sin(a0)*rTop]], n, m, c);
    }
    for (var j = 0; j < seg; j++) {
      var b0 = j / seg * Math.PI * 2, b1 = (j + 1) / seg * Math.PI * 2;
      this.tri(b, [[0,h/2,0],[Math.cos(b0)*rTop,h/2,Math.sin(b0)*rTop],
                   [Math.cos(b1)*rTop,h/2,Math.sin(b1)*rTop]], [0,1,0], m, c);
      this.tri(b, [[0,-h/2,0],[Math.cos(b1)*rBot,-h/2,Math.sin(b1)*rBot],
                   [Math.cos(b0)*rBot,-h/2,Math.sin(b0)*rBot]], [0,-1,0], m, c);
    }
  };
  Batch.prototype.sph = function (color, x, y, z, r, sy, emissive) {
    var seg = 8, rings = 5, b = this.bucket(color, emissive), m = rotMat(0, 0, 0), c = [x, y, z];
    function pt(th, ph) {
      return [r * Math.sin(ph) * Math.cos(th), r * (sy || 1) * Math.cos(ph),
              r * Math.sin(ph) * Math.sin(th)];
    }
    for (var j = 0; j < rings; j++) {
      var p0 = j / rings * Math.PI, p1 = (j + 1) / rings * Math.PI;
      for (var i = 0; i < seg; i++) {
        var t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
        var pm = (p0 + p1) / 2, tm = (t0 + t1) / 2;
        var n = [Math.sin(pm) * Math.cos(tm), Math.cos(pm), Math.sin(pm) * Math.sin(tm)];
        this.quad(b, [pt(t0, p1), pt(t1, p1), pt(t1, p0), pt(t0, p0)], n, m, c);
      }
    }
  };
  Batch.prototype.build = function (makeMeshes) {
    var triCount = 0, materialCount = 0, group = null, self = this;
    Object.keys(this.mats).forEach(function (k) {
      triCount += self.mats[k].idx.length / 3; materialCount++;
    });
    if (makeMeshes) {
      if (typeof THREE === 'undefined')
        throw new Error('PHTMInteriorDepth: THREE global required for roomSet');
      group = new THREE.Group();
      Object.keys(this.mats).forEach(function (k) {
        var b = self.mats[k], geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.norm, 3));
        geo.setIndex(b.idx);
        var mat = new THREE.MeshLambertMaterial({ color: b.color,
          emissive: b.emissive || 0x000000, side: THREE.DoubleSide,
          transparent: b.alpha < 1, opacity: b.alpha });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.name = 'interior-depth-' + k; mesh.frustumCulled = false;
        group.add(mesh);
      });
    }
    return { group: group, triCount: Math.round(triCount),
      materialCount: materialCount,
      bounds: { x0: this.min[0], x1: this.max[0], y0: this.min[1],
                y1: this.max[1], z0: this.min[2], z1: this.max[2] } };
  };

  /* placer: local coords (front = +Z) rotated ry about (cx,cz) */
  function at(B, cx, cz, ry, yOff) {
    var cy = Math.cos(ry || 0), sy = Math.sin(ry || 0), yo = yOff || 0;
    function W(dx, dz) { return [cx + dx * cy + dz * sy, cz - dx * sy + dz * cy]; }
    return {
      box: function (col, dx, y, dz, w, h, d, r, rx, rz, em, al) {
        var p = W(dx, dz); B.box(col, p[0], y + yo, p[1], w, h, d, (ry || 0) + (r || 0), rx, rz, em, al);
      },
      cyl: function (col, dx, y, dz, rT, rB, h, seg, r, rx, rz, em, al) {
        var p = W(dx, dz); B.cyl(col, p[0], y + yo, p[1], rT, rB, h, seg, (ry || 0) + (r || 0), rx, rz, em, al);
      },
      sph: function (col, dx, y, dz, r, sy2, em) {
        var p = W(dx, dz); B.sph(col, p[0], y + yo, p[1], r, sy2, em);
      }
    };
  }

  /* ---------------- style persistence + palette ---------------- */
  var ERAS = [1890, 1920, 1950, 1970, 2026];
  var STYLES = { keeper: { lag: 35, fade: 0.86, desat: 0.18 },
                 gradual: { lag: 14, fade: 0.95, desat: 0.07 },
                 updater: { lag: 2, fade: 1.0, desat: 0 } };
  function eraForYear(year) {
    var y = clamp(Math.round(year == null ? 2026 : year), 1850, 2026), best = ERAS[0];
    ERAS.forEach(function (e) { if (Math.abs(e - y) < Math.abs(best - y)) best = e; });
    return best;
  }
  function resolveStyle(year, style, opts) {
    var type = 'updater', seed = (opts && opts.seed != null) ? opts.seed : null;
    var lag = STYLES.updater.lag;
    if (typeof style === 'string' && STYLES[style]) { type = style; lag = STYLES[style].lag; }
    else if (typeof style === 'number' && isFinite(style)) {
      lag = clamp(year - style, 0, 60);
      type = lag >= 26 ? 'keeper' : lag >= 8 ? 'gradual' : 'updater';
    } else if (style && typeof style === 'object') {
      if (style.type && STYLES[style.type]) { type = style.type; lag = STYLES[type].lag; }
      if (style.styleYear != null) lag = clamp(year - style.styleYear, 0, 60);
      if (style.seed != null && seed == null) seed = style.seed;
    }
    var formYear = clamp(year - lag, 1840, 2026);
    var systemsYear = year - Math.min(15, Math.round(lag * 0.35));
    return { type: type, lag: lag, formYear: formYear,
             systemsYear: systemsYear, seed: seed };
  }
  /* decade palette keyed to FORM year (research-era-interiors §5) */
  function palette(formYear, seed, styleType) {
    var v = Math.floor(rand(seed, 'palette') * 3), P;
    if (formYear < 1905) P = [
      { wood: 0x5c4030, fabric: 0x6e3b3b, fabric2: 0x44583f, accent: 0x8a6d3b, rug: 0x713f3a },
      { wood: 0x4e3626, fabric: 0x44586b, fabric2: 0x6e3b3b, accent: 0xa8894e, rug: 0x4a5568 },
      { wood: 0x66452e, fabric: 0x5d6b52, fabric2: 0x7a4a3a, accent: 0x8a6d3b, rug: 0x5d5240 }];
    else if (formYear < 1936) P = [
      { wood: 0x8a6a48, fabric: 0x7a5c42, fabric2: 0x5d6b52, accent: 0x8a9a7b, rug: 0x7a6a52 },
      { wood: 0x7a5a3c, fabric: 0x5d6b52, fabric2: 0x8a6a72, accent: 0xa88f6a, rug: 0x6a5a48 },
      { wood: 0x96754e, fabric: 0x8a6a72, fabric2: 0x6a5a4a, accent: 0xb08a7a, rug: 0x8a7a68 }];
    else if (formYear < 1963) P = [
      { wood: 0x9a7a54, fabric: 0x7a8a9a, fabric2: 0xa87a6a, accent: 0x9ab8c4, rug: 0x9aa4a0 },
      { wood: 0x8a6248, fabric: 0xa87a6a, fabric2: 0x7a8a7a, accent: 0xe0b8a8, rug: 0xb09a8a },
      { wood: 0xa8825c, fabric: 0x6aa8a4, fabric2: 0xc4a49a, accent: 0x8fc4c0, rug: 0xa8b4ac }];
    else if (formYear < 1996) P = [
      { wood: 0x7a5a38, fabric: 0xb87838, fabric2: 0x8a9a4a, accent: 0xe0c898, rug: 0xa87a3c },
      { wood: 0x6e4e30, fabric: 0x7a8a3a, fabric2: 0xb87838, accent: 0xd8b878, rug: 0x8a7a34 },
      { wood: 0x8a6a44, fabric: 0x9a6a7a, fabric2: 0x8aa4b8, accent: 0xd8c4cc, rug: 0xa89aa4 }];
    else P = [
      { wood: 0xa89880, fabric: 0x8a9296, fabric2: 0xb8b0a2, accent: 0x9aa4a8, rug: 0xb4b8ba },
      { wood: 0xb8a88e, fabric: 0xa49a8c, fabric2: 0x8a9296, accent: 0xcabfa8, rug: 0xc2b8a6 },
      { wood: 0x9a8a76, fabric: 0x7a8a94, fabric2: 0xcac2b2, accent: 0xa8b4ba, rug: 0xaeb6b8 }];
    var p = P[v], st = STYLES[styleType] || STYLES.updater;
    function F(hex) { return shade(hex, st.fade, st.desat); }
    return {
      wood: F(p.wood), woodDark: F(shade(p.wood, 0.72)), woodLight: F(shade(p.wood, 1.22)),
      fabric: F(p.fabric), fabric2: F(p.fabric2), accent: F(p.accent), rug: F(p.rug),
      cream: F(0xece4d2), white: 0xf2f0ea, enamel: 0xeef0ec,
      metal: 0x8a8f94, metalDark: 0x3c4044, brass: 0xa8894e, iron: 0x2e2c2a,
      porcelain: 0xf4f4f2, glass: 0xaec6cc, screen: 0x2c3840, leaf: F(0x4a6a42)
    };
  }
  /* appliance enamel by SYSTEMS year (fridge/range/washer color waves) */
  function applianceColor(sysYear, seed) {
    if (sysYear < 1956) return 0xeef0ec;
    if (sysYear < 1976) return [0x9fc8c0, 0xe4b8bc, 0xe8d9a0][Math.floor(rand(seed, 'appl') * 3)];
    if (sysYear < 1996) return [0xd8cdb4, 0x8a9a5c, 0xc49a4e][Math.floor(rand(seed, 'appl') * 3)];
    if (sysYear < 2011) return rand(seed, 'appl') < 0.6 ? 0xf0efe8 : 0x2e2e30;
    return 0xb8bcc0; /* stainless-look */
  }

  /* ---------------- shared furniture pieces (front = +Z) ---------------- */
  function rug(B, P, x, z, w, d, shag) {
    B.box(P.rug, x, 0.012, z, w, 0.024, d);
    B.box(shade(P.rug, 1.18), x, 0.026, z, w - 0.36, 0.008, d - 0.36);
    if (shag) B.box(shade(P.rug, 0.9), x, 0.032, z, w - 0.7, 0.01, d - 0.7);
  }
  function sofa(B, P, x, z, ry, len, form) {
    var A = at(B, x, z, ry), vict = form < 1905, over = form >= 1905 && form < 1936;
    var depth = vict ? 0.78 : 0.95, seatY = vict ? 0.46 : 0.42;
    if (vict) A.box(P.fabric, 0, 0.22, 0, len, 0.44, depth); /* skirted base */
    else {
      A.box(P.fabric, 0, seatY - 0.14, 0, len, 0.34, depth);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function (q) {
        A.box(P.woodDark, q[0] * (len / 2 - 0.09), 0.05, q[1] * (depth / 2 - 0.09), 0.07, 0.1, 0.07);
      });
    }
    var backH = vict ? 0.62 : over ? 0.58 : 0.5;
    A.box(P.fabric, 0, seatY + backH / 2 - 0.06, -depth / 2 + 0.11, len, backH, 0.22);
    if (vict) A.box(P.woodDark, 0, seatY + backH - 0.02, -depth / 2 + 0.11, len + 0.04, 0.07, 0.26);
    [-1, 1].forEach(function (s) {
      var ax = s * (len / 2 - 0.12);
      A.box(P.fabric, ax, seatY + 0.14, 0, 0.24, 0.52, depth);
      if (over || vict) A.cyl(P.fabric, ax, seatY + 0.42, 0, 0.13, 0.13, depth - 0.06, 8, 0, Math.PI / 2);
    });
    var n = len > 1.7 ? 3 : 2, cw = (len - 0.48) / n;
    for (var i = 0; i < n; i++)
      A.box(shade(P.fabric, 1.1), -len / 2 + 0.24 + cw * (i + 0.5), seatY + 0.03, 0.08, cw - 0.04, 0.13, depth - 0.42);
    if (form >= 1963) /* throw pillows */
      [-1, 1].forEach(function (s) {
        A.box(P.accent, s * (len / 2 - 0.42), seatY + 0.22, -depth / 2 + 0.3, 0.36, 0.36, 0.13, s * 0.18);
      });
  }
  function armchair(B, P, x, z, ry, form) { sofa(B, P, x, z, ry, 0.92, form); }
  function woodChair(B, P, x, z, ry, form, seatCol) {
    var A = at(B, x, z, ry);
    A.box(seatCol || P.wood, 0, 0.45, 0, 0.45, 0.05, 0.43);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function (q) {
      A.box(P.woodDark, q[0] * 0.19, 0.22, q[1] * 0.18, 0.045, 0.45, 0.045);
    });
    [-1, 1].forEach(function (s) { A.box(P.wood, s * 0.19, 0.72, -0.2, 0.045, 0.58, 0.045); });
    if (form < 1936) { /* press-back / slat back */
      A.box(P.wood, 0, 0.97, -0.2, 0.44, 0.13, 0.035);
      A.box(P.wood, 0, 0.78, -0.2, 0.38, 0.09, 0.03);
      A.box(P.wood, 0, 0.62, -0.2, 0.38, 0.07, 0.03);
    } else if (form < 1996) {
      A.box(P.wood, 0, 0.9, -0.2, 0.4, 0.2, 0.035);
      A.box(P.wood, 0, 0.66, -0.2, 0.38, 0.08, 0.03);
    } else {
      A.box(P.fabric2, 0, 0.82, -0.2, 0.42, 0.42, 0.06);
      A.box(P.fabric2, 0, 0.48, 0, 0.43, 0.06, 0.41);
    }
  }
  function tableRect(B, P, x, z, ry, w, d, h, col) {
    var A = at(B, x, z, ry);
    A.box(col || P.wood, 0, h - 0.025, 0, w, 0.05, d);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function (q) {
      A.box(P.woodDark, q[0] * (w / 2 - 0.07), (h - 0.05) / 2, q[1] * (d / 2 - 0.07), 0.06, h - 0.05, 0.06);
    });
  }
  function tableRound(B, P, x, z, r, h, col) {
    B.cyl(col || P.wood, x, h - 0.025, z, r, r, 0.05, 14);
    B.cyl(P.woodDark, x, (h - 0.05) / 2, z, 0.07, 0.1, h - 0.05, 8);
    B.cyl(P.woodDark, x, 0.04, z, r * 0.55, r * 0.62, 0.08, 10);
  }
  function sideTable(B, P, x, z, form) {
    if (form < 1936) tableRound(B, P, x, z, 0.3, 0.68, P.wood);
    else tableRect(B, P, x, z, 0, 0.55, 0.45, 0.56, P.wood);
  }
  function floorLamp(B, P, x, z, sys) {
    B.cyl(P.metalDark, x, 0.03, z, 0.16, 0.18, 0.05, 10);
    B.cyl(P.brass, x, 0.82, z, 0.018, 0.018, 1.55, 6);
    var modern = sys >= 1996;
    B.cyl(modern ? P.cream : shade(P.accent, 1.25), x, 1.62, z,
      modern ? 0.17 : 0.14, modern ? 0.2 : 0.23, 0.28, 10, 0, 0, 0, 0x554422);
  }
  function tableLamp(B, P, x, y, z, sys) {
    B.cyl(P.brass, x, y + 0.02, z, 0.09, 0.11, 0.04, 8);
    B.cyl(P.brass, x, y + 0.2, z, 0.014, 0.014, 0.34, 6);
    B.cyl(sys >= 1996 ? P.cream : shade(P.accent, 1.25), x, y + 0.44, z,
      0.1, 0.16, 0.2, 10, 0, 0, 0, 0x554422);
  }
  function oilLamp(B, P, x, y, z) {
    B.cyl(P.brass, x, y + 0.05, z, 0.05, 0.09, 0.1, 8);
    B.cyl(0xf4e2b0, x, y + 0.24, z, 0.035, 0.055, 0.26, 8, 0, 0, 0, 0x664411, 0.75);
  }
  function booksRow(B, P, A, y, z, width, seed, salt) {
    var cols = [P.fabric, P.fabric2, P.accent, P.woodDark, shade(P.fabric, 0.7), P.cream];
    var x = -width / 2, i = 0;
    while (x < width / 2 - 0.05 && i < 16) {
      var bw = 0.03 + rand(seed, salt + i) * 0.035;
      if (rand(seed, salt + 'gap' + i) < 0.14) { x += 0.07; i++; continue; }
      var bh = 0.2 + rand(seed, salt + 'h' + i) * 0.09;
      A.box(cols[Math.floor(rand(seed, salt + 'c' + i) * cols.length)],
        x + bw / 2, y + bh / 2, z, bw, bh, 0.16);
      x += bw + 0.006; i++;
    }
  }
  function bookshelf(B, P, x, z, ry, w, h, seed) {
    var A = at(B, x, z, ry), shelves = Math.max(2, Math.round(h / 0.42));
    [-1, 1].forEach(function (s) { A.box(P.wood, s * (w / 2 - 0.025), h / 2, 0, 0.05, h, 0.3); });
    A.box(P.wood, 0, h - 0.025, 0, w, 0.05, 0.3);
    A.box(P.woodDark, 0, h / 2, -0.14, w, h, 0.03);
    for (var i = 0; i < shelves; i++) {
      var y = 0.06 + i * ((h - 0.15) / shelves);
      A.box(P.wood, 0, y, 0, w - 0.06, 0.035, 0.28);
      booksRow(B, P, A, y + 0.02, 0.02, w - 0.18, seed, 'bk' + i);
    }
  }
  function dresser(B, P, x, z, ry, w, h, form, mirror) {
    var A = at(B, x, z, ry);
    A.box(P.wood, 0, h / 2 + 0.06, 0, w, h, 0.48);
    A.box(P.woodLight, 0, h + 0.09, 0, w + 0.05, 0.045, 0.52);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function (q) {
      A.box(P.woodDark, q[0] * (w / 2 - 0.06), 0.03, q[1] * 0.19, 0.06, 0.07, 0.06);
    });
    var rows = Math.max(2, Math.round(h / 0.28));
    for (var i = 0; i < rows; i++) {
      var y = 0.18 + i * ((h - 0.12) / rows);
      A.box(shade(P.wood, 1.07), 0, y, 0.245, w - 0.14, (h - 0.2) / rows - 0.03, 0.015);
      A.box(P.brass, 0, y, 0.26, 0.09, 0.025, 0.02);
    }
    if (mirror) {
      A.box(P.woodDark, 0, h + 0.52, -0.16, w * 0.62, 0.82, 0.045);
      A.box(P.glass, 0, h + 0.52, -0.13, w * 0.54, 0.74, 0.015, 0, 0, 0, 0x222a2e);
    }
  }
  function wardrobe(B, P, x, z, ry, form) {
    var A = at(B, x, z, ry), h = form < 1936 ? 2.05 : 1.95;
    A.box(P.wood, 0, h / 2, 0, 1.25, h, 0.58);
    A.box(P.woodDark, 0, h + 0.04, 0, 1.34, 0.09, 0.64);
    [-0.31, 0.31].forEach(function (dx) {
      A.box(shade(P.wood, 1.08), dx, h / 2, 0.295, 0.55, h - 0.24, 0.02);
      A.box(P.brass, dx > 0 ? dx - 0.22 : dx + 0.22, 1.05, 0.32, 0.03, 0.09, 0.03);
    });
  }
  function bed(B, P, x, z, ry, form, w) {
    var A = at(B, x, z, ry), len = 2.05, vict = form < 1905;
    var headH = vict ? 1.5 : form < 1963 ? 1.18 : form < 1996 ? 1.05 : 0.92;
    A.box(P.woodDark, 0, 0.24, 0, w, 0.3, len);
    A.box(P.wood, 0, headH / 2, -len / 2 + 0.05, w, headH, 0.09);
    if (vict) [-1, 1].forEach(function (s) {
      A.cyl(P.woodDark, s * (w / 2 - 0.05), headH / 2 + 0.12, -len / 2 + 0.05, 0.045, 0.045, headH + 0.24, 8);
      A.sph(P.woodDark, s * (w / 2 - 0.05), headH + 0.28, -len / 2 + 0.05, 0.07);
      A.cyl(P.woodDark, s * (w / 2 - 0.05), 0.45, len / 2 - 0.05, 0.04, 0.04, 0.9, 8);
      A.sph(P.woodDark, s * (w / 2 - 0.05), 0.94, len / 2 - 0.05, 0.06);
    });
    A.box(P.white, 0, 0.47, 0, w - 0.08, 0.18, len - 0.08); /* mattress */
    A.box(P.fabric2, 0, 0.55, 0.28, w - 0.04, 0.09, len - 0.72); /* spread/quilt */
    A.box(P.accent, 0, 0.6, len / 2 - 0.32, w - 0.04, 0.05, 0.34); /* folded throw */
    var np = w > 1.3 ? 2 : 1;
    for (var i = 0; i < np; i++)
      A.box(P.white, np === 1 ? 0 : (i === 0 ? -w / 4 : w / 4), 0.6, -len / 2 + 0.34,
        w / np - 0.22, 0.13, 0.42, 0, -0.16);
  }
  function plant(B, P, x, z, big) {
    var s = big ? 1.35 : 1;
    B.cyl(0x9a5a44, x, 0.17 * s, z, 0.19 * s, 0.14 * s, 0.34 * s, 10);
    B.cyl(P.woodDark, x, 0.5 * s, z, 0.025, 0.035, 0.4 * s, 6);
    B.sph(P.leaf, x, 0.85 * s, z, 0.34 * s, 1.15);
    B.sph(shade(P.leaf, 1.2), x + 0.18 * s, 0.68 * s, z + 0.08, 0.22 * s, 1.1);
    B.sph(shade(P.leaf, 0.85), x - 0.17 * s, 0.72 * s, z - 0.06, 0.2 * s, 1.1);
  }
  function fireplace(B, P, x, z, ry) {
    var A = at(B, x, z, ry);
    A.box(0x8a5a48, 0, 0.72, -0.12, 1.7, 1.44, 0.42);          /* brick mass */
    A.box(P.woodDark, 0, 1.32, 0.02, 1.86, 0.09, 0.34);        /* mantel shelf */
    [-0.68, 0.68].forEach(function (dx) { A.box(P.wood, dx, 0.62, 0.05, 0.2, 1.24, 0.16); });
    A.box(0x1c1815, 0, 0.42, 0.1, 0.92, 0.8, 0.1);             /* firebox */
    A.box(0x6a625a, 0, 0.025, 0.42, 1.8, 0.05, 0.72);          /* hearth */
    A.cyl(P.woodDark, -0.14, 0.16, 0.16, 0.06, 0.06, 0.62, 7, 0, 0, Math.PI / 2);
    A.cyl(P.woodDark, 0.16, 0.24, 0.14, 0.055, 0.055, 0.56, 7, 0.3, 0, Math.PI / 2);
    A.box(0xd8762c, 0, 0.3, 0.16, 0.44, 0.34, 0.08, 0, 0, 0.12, 0xcc5511);
    A.box(0xf2b84e, 0, 0.24, 0.19, 0.26, 0.2, 0.06, 0, 0, -0.1, 0xdd8811);
    /* mantel clock + candlesticks */
    A.box(P.woodDark, 0, 1.52, 0.02, 0.34, 0.3, 0.13);
    A.cyl(P.cream, 0, 1.54, 0.095, 0.1, 0.1, 0.02, 12, 0, Math.PI / 2);
    [-0.62, 0.62].forEach(function (dx) {
      A.cyl(P.brass, dx, 1.46, 0.02, 0.016, 0.035, 0.18, 7);
      A.cyl(P.white, dx, 1.6, 0.02, 0.018, 0.018, 0.12, 7, 0, 0, 0, 0x553311);
    });
  }
  function tvSet(B, P, x, z, ry, sys, seed) {
    var A = at(B, x, z, ry);
    if (sys < 1948) return false;
    if (sys < 1968) { /* B&W console + rabbit ears */
      A.box(P.wood, 0, 0.44, 0, 0.78, 0.82, 0.5);
      A.box(P.screen, -0.05, 0.52, 0.26, 0.52, 0.42, 0.03, 0, 0, 0, 0x3a4a52);
      A.box(P.brass, 0.3, 0.62, 0.26, 0.05, 0.05, 0.03);
      A.box(P.brass, 0.3, 0.48, 0.26, 0.05, 0.05, 0.03);
      [-1, 1].forEach(function (s) {
        A.cyl(P.metal, s * 0.2, 1.12, -0.05, 0.006, 0.006, 0.62, 5, 0, 0, s * 0.5);
      });
    } else if (sys < 1996) { /* color console */
      A.box(P.wood, 0, 0.42, 0, 1.02, 0.78, 0.52);
      A.box(P.screen, -0.1, 0.48, 0.27, 0.68, 0.52, 0.03, 0, 0, 0, 0x2e4450);
      A.box(P.metalDark, 0.4, 0.56, 0.27, 0.14, 0.3, 0.02);
    } else if (sys < 2008) { /* CRT on stand */
      tableRect(B, P, x, z, ry, 1.1, 0.5, 0.45, P.wood);
      A.box(P.metalDark, 0, 0.78, -0.04, 0.86, 0.62, 0.48);
      A.box(P.screen, 0, 0.78, 0.21, 0.72, 0.5, 0.03, 0, 0, 0, 0x2e4450);
    } else { /* flat-screen on low stand */
      tableRect(B, P, x, z, ry, 1.7, 0.42, 0.42, P.wood);
      A.box(0x16181a, 0, 0.92, -0.06, 1.42, 0.82, 0.05);
      A.box(P.screen, 0, 0.92, -0.03, 1.34, 0.74, 0.015, 0, 0, 0, 0x24333e);
      A.box(P.metalDark, 0, 0.48, -0.06, 0.5, 0.08, 0.3);
    }
    return true;
  }
  function radioSet(B, P, x, z, ry, sys) {
    var A = at(B, x, z, ry);
    if (sys < 1922) { /* phonograph cabinet + horn */
      A.box(P.wood, 0, 0.42, 0, 0.52, 0.84, 0.46);
      A.cyl(P.iron, 0, 0.87, 0, 0.19, 0.19, 0.03, 14);
      A.cyl(P.brass, 0.3, 1.12, -0.28, 0.3, 0.035, 0.55, 12, 0, -1.15, 0.25);
      return 'phonograph';
    }
    if (sys < 1946) { /* console radio */
      A.box(P.wood, 0, 0.52, 0, 0.66, 1.04, 0.36);
      A.box(shade(P.accent, 0.85), 0, 0.42, 0.19, 0.48, 0.56, 0.02); /* grille cloth */
      A.box(0xf2d492, 0, 0.88, 0.19, 0.4, 0.09, 0.02, 0, 0, 0, 0x664411); /* dial */
      [-0.14, 0.14].forEach(function (dx) { A.cyl(P.woodDark, dx, 0.74, 0.2, 0.032, 0.032, 0.03, 8, 0, Math.PI / 2); });
      return 'console radio';
    }
    return null;
  }
  function uprightPiano(B, P, x, z, ry) {
    var A = at(B, x, z, ry);
    A.box(P.woodDark, 0, 0.66, -0.14, 1.48, 1.32, 0.42);
    A.box(P.wood, 0, 0.68, 0.14, 1.34, 0.06, 0.3);
    A.box(P.white, 0, 0.71, 0.2, 1.22, 0.025, 0.15);
    A.box(P.iron, 0, 0.725, 0.15, 1.22, 0.02, 0.05);
    A.box(P.woodDark, 0, 0.25, 0.62, 0.86, 0.07, 0.32); /* bench */
    [[-0.36, 0.5], [0.36, 0.5], [-0.36, 0.74], [0.36, 0.74]].forEach(function (q) {
      A.box(P.woodDark, q[0], 0.11, q[1], 0.06, 0.22, 0.06);
    });
  }
  function grandfatherClock(B, P, x, z, ry) {
    var A = at(B, x, z, ry);
    A.box(P.woodDark, 0, 1.02, 0, 0.52, 2.04, 0.34);
    A.box(P.wood, 0, 2.1, 0, 0.58, 0.12, 0.4);
    A.cyl(P.cream, 0, 1.78, 0.18, 0.17, 0.17, 0.025, 14, 0, Math.PI / 2);
    A.box(P.glass, 0, 1.05, 0.175, 0.3, 0.95, 0.015, 0, 0, 0, 0x1a2024, 0.55);
    A.cyl(P.brass, 0, 0.82, 0.1, 0.09, 0.09, 0.03, 10, 0, Math.PI / 2); /* pendulum bob */
  }

  /* ---------------- room builders ----------------
   * C = { B, P, form, sys, seed, era, year, style, backdrop, item, note }
   * Focal wall -Z, entry +Z, floor y=0. */
  function buildParlor(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    rug(B, P, 0, -0.15, 3.6, 2.7, form >= 1963 && form < 1996);
    var hasTV = sys >= 1948;
    if (hasTV) { tvSet(B, P, 0, -1.95, 0, sys, C.seed); C.item('tv', sys < 1968 ? 'black-and-white console TV, rabbit ears' : sys < 1996 ? 'color console TV' : 'flat-screen TV'); }
    else { fireplace(B, P, 0, -1.95, 0); C.item('fireplace', 'fireplace with mantel clock'); }
    sofa(B, P, 0, 1.25, Math.PI, form < 1905 ? 1.75 : form >= 1996 ? 2.35 : 2.05, form);
    C.item('sofa', form < 1905 ? 'Victorian settee' : form < 1936 ? 'overstuffed sofa' : form < 1963 ? 'sofa suite' : form < 1996 ? 'low sofa' : 'modern sofa');
    if (form < 1905) {
      woodChair(B, P, -1.8, 0.3, Math.PI - 0.5, form, P.fabric2);
      woodChair(B, P, 1.8, 0.3, Math.PI + 0.5, form, P.fabric2);
      C.item('parlor-chairs', 'parlor side chairs');
    } else {
      armchair(B, P, -1.95, 0.35, Math.PI - 0.48, form);
      armchair(B, P, 1.95, 0.35, Math.PI + 0.48, form);
      C.item('armchairs', 'pair of armchairs');
    }
    if (form >= 1936) { tableRect(B, P, 0, 0.05, 0, 1.15, 0.6, 0.42, P.wood); C.item('coffee-table', 'coffee table'); }
    else { sideTable(B, P, 0, 0.05, form); }
    /* side tables + light: oil -> electric by systems year */
    [-1.45, 1.45].forEach(function (x) { sideTable(B, P, x, 1.3, form); });
    if (sys < 1912) { oilLamp(B, P, -1.45, 0.68, 1.3); C.item('oil-lamp', 'kerosene lamp'); }
    else if (form < 1936) { floorLamp(B, P, -2.35, 1.25, sys); C.item('floor-lamp', 'electric floor lamp'); }
    else { tableLamp(B, P, -1.45, 0.56, 1.3, sys); tableLamp(B, P, 1.45, 0.56, 1.3, sys); C.item('table-lamps', 'table lamps'); }
    if (form < 1936) {
      uprightPiano(B, P, 2.45, -1.15, -Math.PI / 2); C.item('piano', 'upright piano');
      grandfatherClock(B, P, -2.45, -1.8, 0.35); C.item('clock', 'grandfather clock');
      var r = radioSet(B, P, -2.4, -0.35, Math.PI / 2, sys);
      if (r) C.item('radio', r);
    } else {
      bookshelf(B, P, -2.5, -1.55, Math.PI / 2, 1.5, form >= 1996 ? 1.5 : 1.85, C.seed);
      C.item('bookshelf', 'bookcase');
      if (sys >= 1996) floorLamp(B, P, 2.45, 1.2, sys);
      plant(B, P, 2.5, -1.7, true); C.item('plant', 'houseplant');
    }
    if (form < 1905) plant(B, P, -2.5, 1.15, true);
  }

  function icebox(B, P, x, z) {
    var A = at(B, x, z, 0);
    A.box(P.wood, 0, 0.72, 0, 0.92, 1.44, 0.62);
    A.box(P.woodLight, 0, 1.47, 0, 0.98, 0.06, 0.68);
    A.box(shade(P.wood, 1.1), 0, 1.18, 0.32, 0.78, 0.48, 0.02);   /* ice compartment */
    A.box(shade(P.wood, 1.1), -0.21, 0.5, 0.32, 0.38, 0.78, 0.02);
    A.box(shade(P.wood, 1.1), 0.21, 0.5, 0.32, 0.38, 0.78, 0.02);
    [[-0.05, 1.18], [-0.05, 0.62], [0.05, 0.62]].forEach(function (q) {
      A.box(P.iron, q[0], q[1], 0.35, 0.035, 0.14, 0.035);
    });
    [[-0.38,-0.24],[0.38,-0.24],[-0.38,0.24],[0.38,0.24]].forEach(function (q) {
      A.box(P.woodDark, q[0], 0.05, q[1], 0.08, 0.1, 0.08);
    });
  }
  function fridge(B, P, x, z, sys, seed) {
    var A = at(B, x, z, 0), col = applianceColor(sys, seed);
    var h = sys < 1956 ? 1.52 : sys < 1996 ? 1.68 : 1.82;
    var w = sys >= 1996 ? 0.92 : 0.78;
    A.box(col, 0, h / 2 + 0.04, 0, w, h, 0.72);
    if (sys < 1956) { /* rounded-top era: cylinder cap + top unit hint */
      A.cyl(col, 0, h + 0.02, 0, 0.36, 0.36, w - 0.1, 10, 0, 0, Math.PI / 2);
      A.box(P.metalDark, 0, h + 0.16, -0.05, 0.34, 0.2, 0.34);
      A.box(P.chrome || P.metal, w / 2 - 0.1, 1.05, 0.38, 0.035, 0.3, 0.035);
    } else if (sys < 1996) {
      A.box(shade(col, 0.92), 0, h - 0.34, 0.365, w - 0.06, 0.02, 0.012);
      A.box(P.metal, w / 2 - 0.09, h - 0.55, 0.39, 0.035, 0.42, 0.035);
      A.box(P.metal, w / 2 - 0.09, h - 0.2, 0.39, 0.035, 0.2, 0.035);
    } else { /* French doors + freezer drawer */
      A.box(shade(col, 0.9), 0, h * 0.62, 0.365, 0.018, h * 0.62, 0.012);
      A.box(shade(col, 0.9), 0, h * 0.3, 0.365, w - 0.06, 0.018, 0.012);
      [-0.07, 0.07].forEach(function (dx) { A.box(P.metal, dx, h * 0.68, 0.4, 0.03, 0.55, 0.03); });
      A.box(P.metal, 0, h * 0.26, 0.4, 0.6, 0.03, 0.03);
    }
  }
  function range_(B, P, x, z, sys, seed) {
    var A = at(B, x, z, 0);
    if (sys < 1918) { /* wood/coal cook range */
      A.box(P.iron, 0, 0.48, 0, 0.98, 0.78, 0.72);
      A.box(0x242220, 0, 0.9, 0, 1.04, 0.06, 0.78);
      [[-0.26,-0.18],[0.26,-0.18],[-0.26,0.18],[0.26,0.18]].forEach(function (q) {
        A.cyl(0x33302c, q[0], 0.94, q[1], 0.13, 0.13, 0.025, 10);
      });
      A.box(P.iron, 0, 1.18, -0.3, 0.98, 0.5, 0.1);            /* warming shelf back */
      A.box(P.iron, 0, 1.44, -0.26, 1.0, 0.04, 0.24);
      A.cyl(P.metalDark, 0.32, 1.85, -0.34, 0.075, 0.075, 1.1, 8); /* stovepipe */
      A.box(0x3a3632, -0.24, 0.48, 0.37, 0.4, 0.52, 0.02);     /* oven door */
      A.box(0xd8762c, 0.28, 0.62, 0.37, 0.24, 0.18, 0.02, 0, 0, 0, 0x994411); /* fire door glow */
      A.cyl(P.iron, -0.26, 1.04, 0.18, 0.11, 0.13, 0.2, 10);   /* kettle */
      A.cyl(P.iron, -0.26, 1.2, 0.18, 0.02, 0.02, 0.14, 6, 0, 0, 0.7);
      [[-0.42,-0.3],[0.42,-0.3],[-0.42,0.3],[0.42,0.3]].forEach(function (q) {
        A.box(P.iron, q[0], 0.06, q[1], 0.07, 0.12, 0.07);
      });
      return 'wood/coal cook range with warming shelf';
    }
    var col = sys < 1956 ? P.enamel : applianceColor(sys, seed);
    if (sys < 1956) { /* legged gas range */
      A.box(col, 0, 0.62, 0, 0.82, 0.62, 0.68);
      [[-0.34,-0.26],[0.34,-0.26],[-0.34,0.26],[0.34,0.26]].forEach(function (q) {
        A.box(P.iron, q[0], 0.15, q[1], 0.06, 0.3, 0.06);
      });
      A.box(P.iron, 0, 0.95, 0, 0.86, 0.05, 0.72);
      [[-0.2,-0.16],[0.2,-0.16],[-0.2,0.16],[0.2,0.16]].forEach(function (q) {
        A.cyl(P.metalDark, q[0], 0.99, q[1], 0.1, 0.1, 0.03, 8);
      });
      A.box(shade(col, 0.9), 0, 0.58, 0.35, 0.62, 0.44, 0.02);
      A.cyl(P.metal, 0, 0.84, 0.38, 0.02, 0.02, 0.6, 6, 0, 0, Math.PI / 2);
      return 'gas range on legs';
    }
    A.box(col, 0, 0.46, 0, 0.78, 0.92, 0.68);
    A.box(sys >= 1996 ? 0x242628 : P.iron, 0, 0.94, 0, 0.8, 0.04, 0.7);
    [[-0.19,-0.16],[0.19,-0.16],[-0.19,0.16],[0.19,0.16]].forEach(function (q) {
      A.cyl(sys >= 1996 ? 0x3a3e42 : P.metalDark, q[0], 0.97, q[1], 0.105, 0.105, 0.02, 10);
    });
    A.box(sys >= 1996 ? 0x1c2024 : shade(col, 0.88), 0, 0.52, 0.35, 0.6, 0.42, 0.02);
    A.cyl(P.metal, 0, 0.82, 0.39, 0.018, 0.018, 0.66, 6, 0, 0, Math.PI / 2);
    if (sys >= 1963 && sys < 1996) A.box(col, 0, 1.08, -0.3, 0.78, 0.26, 0.08); /* backguard clock panel */
    return sys >= 1996 ? 'slide-in range' : 'boxy range';
  }
  function kitchenSink(B, P, x, z, form, sys) {
    var A = at(B, x, z, 0);
    if (sys < 1910) { /* pump + basin on stand */
      tableRect(B, P, x, z, 0, 0.95, 0.55, 0.78, P.wood);
      A.cyl(P.metal, 0, 0.86, 0, 0.26, 0.18, 0.16, 12);
      A.cyl(P.iron, -0.36, 1.05, -0.14, 0.035, 0.05, 0.55, 8);
      A.cyl(P.iron, -0.2, 1.3, -0.14, 0.025, 0.025, 0.34, 6, 0, 0, Math.PI / 2);
      A.cyl(P.woodDark, -0.48, 1.18, -0.14, 0.018, 0.018, 0.44, 6, 0, 0, 0.8);
      A.cyl(P.metal, 0.32, 0.18, 0.42, 0.16, 0.13, 0.34, 10); /* bucket */
      return 'hand pump and basin';
    }
    if (form < 1946) { /* apron farmhouse sink on legs */
      A.box(P.porcelain, 0, 0.8, 0.02, 0.92, 0.24, 0.56);
      A.box(shade(P.porcelain, 0.82), 0, 0.9, 0.02, 0.8, 0.05, 0.44);
      [[-0.4,-0.2],[0.4,-0.2],[-0.4,0.24],[0.4,0.24]].forEach(function (q) {
        A.box(P.iron, q[0], 0.34, q[1], 0.05, 0.68, 0.05);
      });
      A.cyl(P.metal, -0.18, 1.06, -0.22, 0.02, 0.02, 0.3, 6);
      A.cyl(P.metal, 0.18, 1.06, -0.22, 0.02, 0.02, 0.3, 6);
      A.cyl(P.metal, 0, 1.2, -0.12, 0.018, 0.018, 0.24, 6, 0, Math.PI / 2);
      return 'apron-front farmhouse sink';
    }
    /* in-counter sink: basin inset + faucet (counter drawn by run) */
    A.box(P.metal, 0, 0.905, 0.02, 0.78, 0.03, 0.46);
    A.box(shade(P.metal, 0.72), 0, 0.89, 0.02, 0.68, 0.04, 0.38);
    A.cyl(P.metal, 0, 1.08, -0.24, 0.022, 0.028, 0.36, 8);
    A.cyl(P.metal, 0, 1.26, -0.12, 0.018, 0.018, 0.26, 6, 0, Math.PI / 2);
    return form >= 1996 ? 'undermount sink' : 'steel cabinet sink';
  }
  function hoosier(B, P, x, z) {
    var A = at(B, x, z, 0);
    A.box(P.woodLight, 0, 0.46, 0, 1.1, 0.92, 0.62);
    A.box(P.wood, 0, 1.42, -0.14, 1.1, 1.0, 0.36);
    A.box(P.cream, 0, 0.95, 0.08, 1.16, 0.045, 0.78);        /* enamel worktop */
    [-0.28, 0.28].forEach(function (dx) {
      A.box(shade(P.wood, 1.1), dx, 1.58, 0.05, 0.48, 0.62, 0.02);
      A.box(P.glass, dx, 1.62, 0.065, 0.36, 0.44, 0.012, 0, 0, 0, 0x1c2428, 0.6);
      A.box(shade(P.woodLight, 0.94), dx, 0.5, 0.32, 0.48, 0.72, 0.02);
    });
    A.box(shade(P.woodLight, 0.94), 0, 0.82, 0.32, 0.96, 0.16, 0.02);
    A.cyl(P.metal, -0.36, 1.08, 0.18, 0.07, 0.09, 0.2, 8);   /* flour sifter hint */
  }
  function cabinetRun(B, P, x0, x1, z, form, sys) {
    var w = x1 - x0, cx = (x0 + x1) / 2;
    var cabCol = form < 1963 ? (form < 1946 ? 0xe4dcc4 : shade(P.accent, 1.05))
      : form < 1996 ? P.wood : 0xd8d4cc;
    var topCol = form < 1963 ? 0x8a4a3c : form < 1996 ? shade(P.accent, 1.15) : 0x5a5e62;
    B.box(cabCol, cx, 0.45, z, w, 0.86, 0.62);
    B.box(topCol, cx, 0.9, z + 0.02, w + 0.04, 0.05, 0.68);
    var n = Math.max(2, Math.round(w / 0.62));
    for (var i = 0; i < n; i++) {
      var dx = x0 + w * (i + 0.5) / n;
      B.box(shade(cabCol, 0.94), dx, 0.42, z + 0.32, w / n - 0.07, 0.62, 0.018);
      B.box(P.metalDark, dx + w / n / 2 - 0.09, 0.66, z + 0.345, 0.025, 0.11, 0.025);
    }
    if (form >= 1936) { /* uppers */
      B.box(cabCol, cx, 1.86, z - 0.12, w, 0.84, 0.36);
      for (var j = 0; j < n; j++)
        B.box(shade(cabCol, 0.94), x0 + w * (j + 0.5) / n, 1.86, z + 0.07, w / n - 0.07, 0.72, 0.018);
    }
    if (sys >= 1985 && form >= 1963) /* microwave on counter */
      { B.box(P.metalDark, x0 + 0.42, 1.12, z - 0.08, 0.56, 0.36, 0.4);
        B.box(P.screen, x0 + 0.34, 1.12, z + 0.13, 0.38, 0.26, 0.015, 0, 0, 0, 0x1c2a30); }
  }
  function buildKitchen(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    B.box(form < 1936 ? 0x9a8a72 : form < 1963 ? 0xb8b0a0 : 0xa8a29a, 0, 0.01, 0, 5.6, 0.02, 3.9);
    var backZ = -1.55;
    if (form < 1936) { hoosier(B, P, -2.05, backZ); C.item('hoosier', 'Hoosier cabinet'); }
    else { cabinetRun(B, P, -2.6, 0.55, backZ, form, sys); C.item('cabinets', form >= 1996 ? 'shaker cabinets, stone-look counters' : form >= 1963 ? 'laminate cabinets' : 'built-in painted cabinets'); }
    if (form >= 1936 && sys < 1910) { /* unreachable in anchors; keep sink honest */ }
    var sinkLabel = kitchenSink(B, P, -0.55, backZ + (form >= 1946 ? 0 : 0.05), form, sys);
    C.item('sink', sinkLabel);
    C.item('range', range_(B, P, 1.15, backZ, sys, C.seed));
    if (sys < 1932) { icebox(B, P, 2.2, backZ); C.item('icebox', 'wood icebox'); }
    else { fridge(B, P, 2.25, backZ, sys, C.seed); C.item('fridge', sys < 1956 ? 'rounded-top refrigerator' : sys >= 2011 ? 'stainless French-door refrigerator' : 'refrigerator'); }
    if (sys < 1918) { /* wood box by the range */
      B.box(P.wood, 0.35, 0.26, backZ + 0.15, 0.52, 0.52, 0.44);
      [-0.12, 0.08].forEach(function (dx, i) {
        B.cyl(P.woodDark, 0.35 + dx, 0.56, backZ + 0.15, 0.055, 0.055, 0.42, 7, 0, Math.PI / 2, i ? 0.2 : -0.15);
      });
      C.item('woodbox', 'firewood box');
    }
    /* table: work table -> dinette -> island/table */
    if (form < 1936) {
      tableRect(B, P, -0.3, 0.65, 0, 1.5, 0.9, 0.76, P.woodLight);
      C.item('work-table', 'kitchen work table');
      woodChair(B, P, -1.05, 0.65, Math.PI / 2, form); woodChair(B, P, 0.45, 0.65, -Math.PI / 2, form);
      B.cyl(P.metal, -0.55, 0.84, 0.5, 0.14, 0.1, 0.14, 10); /* mixing bowl */
      if (sys < 1912) oilLamp(B, P, 0.05, 0.76, 0.85);
    } else if (form < 1996) {
      var topCol = form < 1963 ? shade(P.accent, 1.3) : P.woodLight;
      B.box(topCol, -0.3, 0.74, 0.65, 1.35, 0.05, 0.85);
      B.box(P.metal, -0.3, 0.38, 0.65, 0.12, 0.68, 0.5);
      C.item('dinette', form < 1963 ? 'Formica-look dinette' : 'dinette set');
      [[-1.15, 0.65, Math.PI / 2], [0.55, 0.65, -Math.PI / 2], [-0.3, 1.35, Math.PI]].forEach(function (q) {
        var A = at(B, q[0], q[1], q[2]);
        A.box(P.fabric, 0, 0.47, 0, 0.44, 0.07, 0.42);
        A.box(P.fabric, 0, 0.78, -0.2, 0.44, 0.42, 0.07);
        [[-0.18,-0.16],[0.18,-0.16],[-0.18,0.16],[0.18,0.16]].forEach(function (l) {
          A.cyl(P.metal, l[0], 0.22, l[1], 0.018, 0.018, 0.45, 6);
        });
      });
    } else {
      B.box(0xd8d4cc, -0.3, 0.45, 0.7, 1.9, 0.86, 0.9);
      B.box(0x5a5e62, -0.3, 0.91, 0.7, 2.0, 0.05, 1.0);
      C.item('island', 'kitchen island');
      [-0.95, -0.3, 0.35].forEach(function (x) {
        B.cyl(P.wood, x, 0.66, 1.55, 0.19, 0.19, 0.05, 12);
        B.cyl(P.metalDark, x, 0.32, 1.55, 0.03, 0.03, 0.64, 6);
        B.cyl(P.metalDark, x, 0.03, 1.55, 0.16, 0.18, 0.04, 10);
      });
      C.item('stools', 'counter stools');
    }
    /* pantry shelf with jars (keeper tell, fades out with form year) */
    if (form < 1963) {
      var A = at(B, 2.55, 0.35, -Math.PI / 2);
      [-0.55, 0.55].forEach(function (dx) { A.box(P.wood, dx, 0.95, 0, 0.05, 1.9, 0.3); });
      for (var s = 0; s < 3; s++) {
        var y = 0.35 + s * 0.55;
        A.box(P.wood, 0, y, 0, 1.15, 0.04, 0.3);
        for (var j = 0; j < 6; j++)
          A.cyl([0xc8a86a, 0x9ab86a, 0xb86a5a, 0xd8cba8][(j + s) % 4],
            -0.45 + j * 0.18, y + 0.13, 0, 0.055, 0.055, 0.2, 7);
      }
      C.item('pantry', 'pantry shelf, preserve jars');
    }
  }

  function washstand(B, P, x, z, ry) {
    var A = at(B, x, z, ry);
    A.box(P.wood, 0, 0.78, 0, 0.85, 0.05, 0.48);
    [[-0.37,-0.18],[0.37,-0.18],[-0.37,0.18],[0.37,0.18]].forEach(function (q) {
      A.box(P.woodDark, q[0], 0.38, q[1], 0.05, 0.76, 0.05);
    });
    A.box(P.wood, 0, 0.22, 0, 0.78, 0.04, 0.42);
    A.cyl(P.porcelain, -0.14, 0.87, 0, 0.21, 0.13, 0.13, 12);       /* basin */
    A.cyl(P.porcelain, 0.26, 0.94, -0.02, 0.07, 0.11, 0.27, 10);    /* pitcher */
    A.box(P.cream, 0.38, 0.62, 0.16, 0.04, 0.42, 0.2);              /* towel */
    A.cyl(P.porcelain, 0.1, 0.32, 0.05, 0.13, 0.1, 0.18, 10);       /* chamber pot below */
  }
  function buildBedroom(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    rug(B, P, -0.5, -0.1, 3.2, 2.9, form >= 1963 && form < 1996);
    var bw = form >= 1996 ? 1.8 : form >= 1963 ? 1.55 : 1.45;
    bed(B, P, -0.75, -0.5, 0, form, bw);
    C.item('bed', form < 1905 ? 'high wood bedstead, quilt' : form < 1963 ? 'wood bed, chenille spread' : form < 1996 ? 'bed with patterned spread' : 'platform bed');
    var nx = -0.75 + bw / 2 + 0.42;
    sideTable(B, P, nx, -1.35, form);
    if (sys < 1912) { oilLamp(B, P, nx, 0.68, -1.35); C.item('oil-lamp', 'kerosene lamp'); }
    else { tableLamp(B, P, nx, form < 1936 ? 0.68 : 0.56, -1.35, sys); C.item('lamp', 'bedside lamp'); }
    if (sys >= 1963 && sys < 2010) {
      B.box(P.metalDark, nx + 0.05, 0.63, -1.12, 0.2, 0.09, 0.12);
      B.box(0xd84a3a, nx + 0.05, 0.63, -1.055, 0.13, 0.045, 0.012, 0, 0, 0, 0x882211);
      C.item('clock-radio', 'clock radio');
    }
    if (form >= 1996) { sideTable(B, P, -0.75 - bw / 2 - 0.42, -1.35, form); tableLamp(B, P, -0.75 - bw / 2 - 0.42, 0.56, -1.35, sys); }
    dresser(B, P, 1.7, -1.5, 0, 1.45, form < 1963 ? 0.92 : 0.85, form, form < 1963);
    C.item('dresser', form < 1963 ? 'dresser with mirror' : 'dresser');
    if (form < 1963) { wardrobe(B, P, -2.35, -1.35, 0, form); C.item('wardrobe', 'wardrobe'); }
    else { bookshelf(B, P, -2.5, -1.2, Math.PI / 2, 1.2, 1.6, C.seed); C.item('shelf', 'shelving'); }
    if (sys < 1920 || form < 1905) {
      washstand(B, P, 2.45, -0.25, -Math.PI / 2);
      C.item('washstand', 'washstand, pitcher and basin');
      if (sys < 1912) C.note = 'No indoor bath yet — privy/outhouse outside, not modeled in this set.';
    } else {
      armchair(B, P, 2.35, 0.55, Math.PI + 0.6, form);
      C.item('chair', 'bedroom chair');
      plant(B, P, 2.55, -1.65, false);
    }
    woodChair(B, P, 1.15, 0.95, Math.PI - 0.4, form, form >= 1996 ? P.fabric2 : P.wood);
    if (sys >= 2008) { tvSet(B, P, 1.7, -1.62, 0, 2008, C.seed); C.item('tv', 'bedroom TV'); }
  }

  function clawfootTub(B, P, x, z) {
    var A = at(B, x, z, Math.PI / 2); /* length along X */
    A.box(P.porcelain, 0, 0.52, 0, 0.78, 0.52, 1.72);
    A.box(shade(P.porcelain, 0.9), 0, 0.79, 0, 0.86, 0.06, 1.8);   /* rolled rim */
    A.box(0x9fc4cc, 0, 0.74, 0, 0.66, 0.04, 1.56);                  /* water */
    [[-0.3,-0.72],[0.3,-0.72],[-0.3,0.72],[0.3,0.72]].forEach(function (q) {
      A.box(P.iron, q[0], 0.13, q[1], 0.09, 0.26, 0.09, 0, q[1] > 0 ? 0.25 : -0.25, q[0] > 0 ? -0.2 : 0.2);
    });
    A.cyl(P.metal, 0, 0.98, -0.82, 0.02, 0.02, 0.42, 7);
    A.cyl(P.metal, 0, 1.18, -0.68, 0.018, 0.018, 0.3, 6, 0, Math.PI / 2);
    [-0.12, 0.12].forEach(function (dx) { A.cyl(P.porcelain, dx, 1.22, -0.82, 0.035, 0.035, 0.03, 8); });
  }
  function alcoveTub(B, P, x, z, col, modern) {
    var A = at(B, x, z, 0);
    A.box(col, 0, 0.3, 0, 1.72, 0.6, 0.78);
    A.box(shade(col, 0.88), 0, 0.58, 0, 1.56, 0.06, 0.62);
    A.box(0x9fc4cc, 0, 0.55, 0, 1.44, 0.04, 0.52);
    A.cyl(P.metal, -0.76, 0.78, 0, 0.02, 0.02, 0.36, 7);
    A.cyl(P.metal, -0.64, 0.94, 0, 0.018, 0.018, 0.26, 6, 0, 0, Math.PI / 2);
    A.cyl(P.metal, -0.76, 1.55, 0, 0.016, 0.016, 1.15, 6);          /* shower riser */
    A.cyl(P.metal, -0.62, 2.1, 0, 0.016, 0.016, 0.3, 6, 0, 0, Math.PI / 2);
    A.cyl(P.metal, -0.48, 2.06, 0, 0.09, 0.05, 0.07, 10);           /* shower head */
    if (modern) A.box(P.glass, 0.25, 1.25, 0.4, 1.15, 1.3, 0.02, 0, 0, 0, 0x2a363c, 0.32);
    else A.cyl(P.metal, 0, 2.02, 0.36, 0.014, 0.014, 1.7, 6, 0, 0, Math.PI / 2); /* curtain rod */
  }
  function toilet(B, P, x, z, form, sys, col) {
    var A = at(B, x, z, 0), high = sys < 1935;
    A.cyl(col, 0, 0.3, 0.08, 0.21, 0.13, 0.42, 12);
    A.cyl(shade(col, 1.03), 0, 0.44, 0.08, 0.23, 0.23, 0.06, 12);  /* seat */
    A.box(col, 0, 0.18, -0.16, 0.34, 0.36, 0.22);
    if (high) {
      A.box(P.wood, 0, 1.78, -0.3, 0.52, 0.42, 0.24);              /* high tank */
      A.cyl(P.metal, 0, 1.1, -0.3, 0.028, 0.028, 1.0, 7);          /* flush pipe */
      A.cyl(P.metal, 0.32, 1.45, -0.3, 0.008, 0.008, 0.6, 5);      /* pull chain */
      return 'high-tank toilet';
    }
    A.box(col, 0, 0.72, -0.3, 0.5, 0.44, 0.2);
    A.box(shade(col, 0.95), 0, 0.96, -0.3, 0.54, 0.05, 0.24);
    return form >= 1996 ? 'modern toilet' : 'low-tank toilet';
  }
  function buildBathroom(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    B.box(form < 1936 ? 0xd8dcd4 : form < 1996 ? 0xbcc8c2 : 0xd4d8d8, 0, 0.01, 0, 4.6, 0.02, 3.4);
    if (sys < 1912) { /* no indoor bath: washstand set + honest note */
      washstand(B, P, -0.85, -1.15, 0);
      C.item('washstand', 'washstand, pitcher and basin');
      var A = at(B, 0.75, -1.1, 0.3);                               /* commode chair */
      A.box(P.wood, 0, 0.46, 0, 0.56, 0.5, 0.52);
      A.box(P.woodLight, 0, 0.73, 0, 0.6, 0.05, 0.56);
      A.box(P.wood, 0, 0.95, -0.24, 0.56, 0.5, 0.06);
      C.item('commode', 'commode chair');
      B.cyl(P.porcelain, 0.75, 0.11, -0.35, 0.15, 0.11, 0.22, 10);  /* chamber pot */
      C.item('chamber-pot', 'chamber pot');
      var T = at(B, 1.75, -1.2, 0);                                 /* towel stand */
      [-0.3, 0.3].forEach(function (dx) { T.box(P.woodDark, dx, 0.55, 0, 0.045, 1.1, 0.045); });
      T.cyl(P.woodDark, 0, 1.08, 0, 0.02, 0.02, 0.68, 6, 0, 0, Math.PI / 2);
      T.box(P.cream, -0.12, 0.8, 0.03, 0.4, 0.55, 0.035);
      C.item('towel-stand', 'towel stand');
      rug(B, P, 0, 0.35, 2.4, 1.5, false);
      C.note = 'No indoor bath yet — privy/outhouse outside, not modeled in this set. Washstand and commode serve the bedroom.';
      return;
    }
    var suiteCol = form >= 1936 && form < 1963 ? shade(P.accent, 1.18)
      : form >= 1963 && form < 1996 ? [0x8a9a5c, 0xc49a4e, 0x7a9ab8][Math.floor(rand(C.seed, 'bath') * 3)]
      : P.porcelain;
    if (form < 1936) { clawfootTub(B, P, -1.05, -1.2); C.item('tub', 'clawfoot tub'); }
    else { alcoveTub(B, P, -1.05, -1.2, suiteCol, form >= 1996);
      C.item('tub', form >= 1996 ? 'tub/shower with glass screen' : 'alcove tub with shower'); }
    C.item('toilet', toilet(B, P, 1.65, -1.25, form, sys, suiteCol));
    if (form < 1963) { /* pedestal sink */
      var S = at(B, 0.62, -1.35, 0);
      S.cyl(P.porcelain, 0, 0.82, 0, 0.3, 0.22, 0.16, 14);
      S.cyl(P.porcelain, 0, 0.38, -0.05, 0.09, 0.14, 0.72, 10);
      S.cyl(P.metal, 0, 0.98, -0.2, 0.018, 0.018, 0.2, 6);
      S.cyl(P.metal, 0, 1.07, -0.1, 0.015, 0.015, 0.2, 6, 0, Math.PI / 2);
      C.item('sink', 'pedestal sink');
    } else { /* vanity */
      var V = at(B, 0.62, -1.38, 0);
      V.box(form >= 1996 ? 0xd8d4cc : P.wood, 0, 0.42, 0, 0.95, 0.8, 0.52);
      V.box(form >= 1996 ? 0x5a5e62 : P.cream, 0, 0.85, 0, 1.0, 0.05, 0.56);
      V.cyl(P.porcelain, 0, 0.88, 0.02, 0.24, 0.18, 0.08, 12);
      V.cyl(P.metal, 0, 1.02, -0.2, 0.02, 0.025, 0.26, 7);
      [-0.24, 0.24].forEach(function (dx) { V.box(shade(P.wood, 0.9), dx, 0.42, 0.27, 0.4, 0.62, 0.018); });
      C.item('vanity', form >= 1996 ? 'vanity' : 'wood vanity cabinet');
    }
    /* mirror cabinet + towel rail + mat + basket */
    B.box(P.woodDark, 0.62, 1.62, -1.62, 0.62, 0.78, 0.09);
    B.box(P.glass, 0.62, 1.62, -1.57, 0.52, 0.68, 0.015, 0, 0, 0, 0x222a2e);
    B.cyl(P.metal, 1.65, 1.25, -1.58, 0.014, 0.014, 0.62, 6, 0, 0, Math.PI / 2);
    B.box(P.accent, 1.65, 0.98, -1.55, 0.44, 0.52, 0.04);
    rug(B, P, -0.4, -0.25, 1.9, 0.85, false);
    B.cyl(0xb89a72, 1.85, 0.26, -0.35, 0.26, 0.2, 0.52, 10);
    C.item('extras', 'mirror cabinet, towel rail, laundry basket');
    if (form >= 1963 && form < 1996) C.note = 'Colored suite (avocado/harvest/blue era), estimated.';
  }

  function pendant(B, P, x, z, form) {
    B.cyl(P.metalDark, x, 2.28, z, 0.012, 0.012, 0.65, 5);
    B.cyl(form >= 1996 ? P.metalDark : form >= 1963 ? 0xd8a84e : P.brass,
      x, 1.88, z, 0.07, 0.26, 0.24, 12, 0, 0, 0, 0x554422);
  }
  function buildDining(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    rug(B, P, 0, 0.1, 3.8, 3.0, false);
    if (form < 1905) {
      tableRound(B, P, 0, 0.1, 0.88, 0.76, P.woodDark);
      C.item('table', 'round pedestal dining table');
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2 + 0.26;
        woodChair(B, P, Math.sin(a) * 1.28, 0.1 + Math.cos(a) * 1.28, a + Math.PI, form);
      }
      C.item('chairs', 'press-back chairs (6)');
    } else {
      var tw = form >= 1996 ? 2.0 : 1.85;
      tableRect(B, P, 0, 0.1, 0, tw, 1.05, 0.76, form >= 1996 ? P.woodLight : P.wood);
      C.item('table', 'rectangular dining table');
      [-0.62, 0, 0.62].forEach(function (dx) {
        woodChair(B, P, dx * (tw / 1.85), -0.72, 0, form);
        woodChair(B, P, dx * (tw / 1.85), 0.92, Math.PI, form);
      });
      woodChair(B, P, -tw / 2 - 0.42, 0.1, Math.PI / 2, form);
      woodChair(B, P, tw / 2 + 0.42, 0.1, -Math.PI / 2, form);
      C.item('chairs', 'dining chairs (8)');
    }
    /* sideboard / buffet along back wall */
    var S = at(B, -0.55, -1.72, 0);
    S.box(P.wood, 0, 0.52, 0, 1.85, 0.92, 0.52);
    S.box(P.woodLight, 0, 1.0, 0, 1.92, 0.05, 0.56);
    [-0.46, 0.46].forEach(function (dx) { S.box(shade(P.wood, 1.08), dx, 0.5, 0.27, 0.8, 0.68, 0.02); });
    if (form < 1963) { S.box(P.wood, 0, 1.28, -0.2, 1.7, 0.5, 0.08); } /* raised back shelf */
    C.item('sideboard', form < 1936 ? 'sideboard' : 'buffet/sideboard');
    /* china cabinet / hutch */
    var H = at(B, 1.85, -1.68, 0);
    H.box(P.wood, 0, 0.48, 0, 1.05, 0.92, 0.46);
    H.box(P.wood, 0, 1.42, -0.05, 1.05, 0.95, 0.36);
    [-0.26, 0.26].forEach(function (dx) {
      H.box(P.glass, dx, 1.45, 0.14, 0.42, 0.78, 0.015, 0, 0, 0, 0x1c2428, 0.55);
      H.box(shade(P.wood, 1.08), dx, 0.48, 0.24, 0.44, 0.7, 0.02);
    });
    [1.22, 1.5, 1.78].forEach(function (y) {
      H.box(P.cream, 0, y, 0.05, 0.9, 0.025, 0.26);
      [-0.3, 0, 0.3].forEach(function (dx) { H.cyl(P.porcelain, dx, y + 0.07, 0.05, 0.09, 0.09, 0.02, 10, 0, 1.25); });
    });
    C.item('china-cabinet', form >= 1963 ? 'hutch' : 'china cabinet');
    if (sys >= 1912) { pendant(B, P, 0, 0.1, form); C.item('pendant', 'pendant light'); }
    else { oilLamp(B, P, 0, 0.76, 0.1); C.item('oil-lamp', 'kerosene lamp on table'); }
    plant(B, P, -2.35, -1.6, true);
    if (form < 1936) grandfatherClock(B, P, 2.6, 0.7, -Math.PI / 2 + 0.3);
  }

  function canningShelves(B, P, x, z, ry, seed) {
    var A = at(B, x, z, ry);
    [-0.85, 0.85].forEach(function (dx) { A.box(P.woodDark, dx, 0.9, 0, 0.06, 1.8, 0.34); });
    for (var s = 0; s < 4; s++) {
      var y = 0.18 + s * 0.46;
      A.box(P.wood, 0, y, 0, 1.76, 0.04, 0.34);
      for (var j = 0; j < 8; j++) {
        if (rand(seed, 'can' + s + '-' + j) < 0.16) continue;
        A.cyl([0xb86a4a, 0x8aa85c, 0xc8a86a, 0xa84a4a][(j + s) % 4],
          -0.74 + j * 0.21, y + 0.13, 0, 0.06, 0.06, 0.21, 6);
        A.cyl(P.metal, -0.74 + j * 0.21, y + 0.25, 0, 0.062, 0.062, 0.025, 6);
      }
    }
  }
  function coalBin(B, P, x, z, ry, full) {
    var A = at(B, x, z, ry);
    A.box(P.woodDark, 0, 0.55, -0.5, 1.5, 1.1, 0.06);
    [-0.72, 0.72].forEach(function (dx) { A.box(P.woodDark, dx, 0.55, 0, 0.06, 1.1, 1.05); });
    A.box(P.wood, 0, 0.32, 0.52, 1.5, 0.64, 0.06);           /* low front boards */
    if (full) {
      A.sph(0x1e1c1a, -0.3, 0.62, -0.1, 0.52, 0.55);
      A.sph(0x282624, 0.35, 0.58, 0.05, 0.46, 0.5);
      A.box(P.wood, 0.95, 0.3, 0.45, 0.34, 0.06, 0.42, 0.4, -0.5); /* shovel blade hint */
    }
  }
  function furnace(B, P, x, z, sys) {
    var A = at(B, x, z, 0.4);
    if (sys < 1958) { /* gravity "octopus" */
      A.cyl(0x4a423c, 0, 0.75, 0, 0.52, 0.58, 1.5, 12);
      A.cyl(0x554c44, 0, 1.68, 0, 0.24, 0.52, 0.38, 12);
      A.box(P.iron, 0, 0.62, 0.56, 0.42, 0.5, 0.06);          /* fire door */
      A.box(0xd8762c, 0, 0.62, 0.6, 0.26, 0.3, 0.02, 0, 0, 0, 0x994411);
      A.cyl(P.metalDark, 0, 2.15, 0, 0.11, 0.11, 0.6, 8);     /* flue */
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2 + 0.4;
        A.cyl(0x9a948a, Math.cos(a) * 0.62, 1.72, Math.sin(a) * 0.62,
          0.11, 0.13, 0.85, 7, 0, Math.sin(a) * 0.85, -Math.cos(a) * 0.85);
      }
      if (sys >= 1942) A.box(P.metalDark, 0.72, 0.32, 0.35, 0.42, 0.55, 0.5); /* conversion burner */
      return sys >= 1942 ? 'gravity furnace, oil/gas conversion burner' : 'coal gravity furnace, octopus ducts';
    }
    if (sys < 1996) { /* forced-air box + trunk */
      A.box(0x7a7e72, 0, 0.72, 0, 0.72, 1.44, 0.95);
      A.box(0x9a948a, 0, 1.72, 0, 0.6, 0.56, 1.9);            /* trunk duct */
      A.box(P.metalDark, 0, 0.95, 0.49, 0.5, 0.4, 0.03);
      A.cyl(P.metalDark, 0.2, 1.95, -0.3, 0.09, 0.09, 0.7, 8);
      return 'forced-air furnace and trunk duct';
    }
    A.box(0xd8d8d4, 0, 0.62, 0, 0.58, 1.24, 0.78);            /* high-efficiency */
    A.box(0xb8bcc0, 0, 1.5, 0, 0.52, 0.52, 1.6);
    A.cyl(P.white, 0.18, 1.95, -0.25, 0.05, 0.05, 0.8, 7, 0, 0, 0.35); /* PVC vent */
    A.cyl(P.white, -0.18, 1.95, -0.25, 0.05, 0.05, 0.8, 7, 0, 0, -0.35);
    return 'high-efficiency furnace';
  }
  function laundry(B, P, x, z, ry, sys, seed) {
    var A = at(B, x, z, ry);
    if (sys < 1945) { /* paired tubs + wringer */
      [-0.42, 0.42].forEach(function (dx) {
        A.box(0x8a8f8a, dx, 0.55, 0, 0.78, 0.5, 0.62);
        A.box(0x9fc4cc, dx, 0.78, 0, 0.66, 0.04, 0.5);
        [[-0.32,-0.24],[0.32,-0.24],[-0.32,0.24],[0.32,0.24]].forEach(function (q) {
          A.box(P.woodDark, dx + q[0], 0.15, q[1], 0.05, 0.3, 0.05);
        });
      });
      A.box(P.wood, 0, 1.02, 0, 0.3, 0.34, 0.4);
      A.cyl(P.cream, 0, 1.06, 0.08, 0.05, 0.05, 0.34, 8, 0, 0, Math.PI / 2);
      A.cyl(P.cream, 0, 0.94, 0.08, 0.05, 0.05, 0.34, 8, 0, 0, Math.PI / 2);
      return 'laundry tubs and hand wringer';
    }
    if (sys < 1965) { /* wringer washer + tub */
      A.cyl(P.enamel, -0.45, 0.55, 0, 0.34, 0.3, 0.72, 12);
      A.cyl(P.metal, -0.45, 0.94, 0, 0.35, 0.35, 0.05, 12);
      A.box(P.metalDark, -0.45, 1.22, -0.18, 0.44, 0.3, 0.16);
      A.cyl(P.cream, -0.45, 1.24, -0.02, 0.05, 0.05, 0.4, 8, 0, 0, Math.PI / 2);
      A.box(0x8a8f8a, 0.45, 0.5, 0, 0.72, 0.46, 0.58);
      A.box(0x9fc4cc, 0.45, 0.72, 0, 0.6, 0.04, 0.46);
      return 'wringer washer and tub';
    }
    var col = applianceColor(sys, seed), front = sys >= 2005;
    [-0.42, 0.42].forEach(function (dx, i) {
      A.box(col, dx, 0.52, 0, 0.78, 1.0, 0.72);
      if (front) {
        A.cyl(P.metalDark, dx, 0.52, 0.37, 0.27, 0.27, 0.04, 14, 0, Math.PI / 2);
        A.cyl(P.screen, dx, 0.52, 0.39, 0.22, 0.22, 0.02, 14, 0, Math.PI / 2, 0, 0x1c2a30);
      } else {
        A.box(shade(col, 0.9), dx, 1.04, 0, 0.7, 0.04, 0.64);
        A.box(P.metalDark, dx, 0.92, 0.37, 0.56, 0.14, 0.02);
      }
    });
    return front ? 'front-load washer and dryer' : 'washer and dryer';
  }
  function workbench(B, P, x, z, ry) {
    var A = at(B, x, z, ry);
    A.box(P.woodLight, 0, 0.9, 0, 1.9, 0.07, 0.68);
    [[-0.86,-0.26],[0.86,-0.26],[-0.86,0.26],[0.86,0.26]].forEach(function (q) {
      A.box(P.woodDark, q[0], 0.44, q[1], 0.08, 0.88, 0.08);
    });
    A.box(0xa88a68, 0, 1.55, -0.32, 1.9, 0.95, 0.04);          /* pegboard */
    [-0.6, -0.25, 0.15, 0.55].forEach(function (dx, i) {
      A.box(P.metalDark, dx, 1.5 + (i % 2) * 0.18, -0.28, 0.05, 0.34, 0.03, 0, 0, i % 2 ? 0.15 : -0.1);
    });
    A.box(P.metalDark, -0.7, 1.02, 0.12, 0.3, 0.16, 0.2);      /* vise */
    A.box(0x9a4a3a, 0.55, 1.04, 0.05, 0.5, 0.2, 0.26);         /* toolbox */
    A.box(P.wood, 0.1, 0.35, 0.1, 0.7, 0.5, 0.45);             /* crate below */
  }
  function buildBasement(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    B.box(0x8d8a84, 0, 0.01, 0, 6.2, 0.02, 4.6);
    if (sys < 1905) { /* root cellar / Michigan basement storage */
      canningShelves(B, P, 1.55, -1.85, 0, C.seed);
      C.item('canning', 'canning and root-storage shelves');
      [[-2.2,-1.5],[-1.45,-1.65],[-2.15,-0.7]].forEach(function (q, i) {
        B.cyl(P.wood, q[0], 0.44, q[1], 0.3, 0.34, 0.88, 10);
        B.cyl(P.metalDark, q[0], 0.68, q[1], 0.325, 0.325, 0.045, 10);
        B.cyl(P.metalDark, q[0], 0.2, q[1], 0.345, 0.345, 0.045, 10);
        if (i === 0) B.sph(0xc8a86a, q[0], 0.92, q[1], 0.27, 0.4); /* potatoes/apples */
      });
      C.item('barrels', 'storage barrels and crates');
      [[-0.6,-1.7],[0.05,-1.75],[-0.35,-1.05]].forEach(function (q) {
        B.box(P.woodLight, q[0], 0.26, q[1], 0.58, 0.52, 0.5);
        B.box(P.wood, q[0], 0.53, q[1], 0.62, 0.04, 0.54);
      });
      B.cyl(0x9a948a, 2.55, 0.8, -0.6, 0.5, 0.55, 1.6, 12);    /* cistern */
      C.item('cistern', 'rainwater cistern');
      C.item('laundry', laundry(B, P, 1.9, 0.75, -Math.PI / 2, sys, C.seed));
      coalBin(B, P, -2.15, 0.95, Math.PI / 2, true);
      C.item('coal', 'coal bin');
      C.note = 'Pre-central-heat basement: storage, laundry, coal for stoves. Estimated.';
      return;
    }
    C.item('furnace', furnace(B, P, -2.0, -1.45, sys));
    if (sys < 1965 || form < 1963) {
      coalBin(B, P, -2.75, 0.55, Math.PI / 2, sys < 1945);
      C.item('coal-bin', sys < 1945 ? 'coal bin, full' : 'empty coal-bin remnant');
    }
    if (form < 1976 || C.style === 'keeper') {
      canningShelves(B, P, 1.35, -1.9, 0, C.seed);
      C.item('canning', 'canning shelves, preserve jars');
    } else { /* storage totes */
      var A = at(B, 1.35, -1.9, 0);
      [-0.85, 0.85].forEach(function (dx) { A.box(P.metalDark, dx, 0.95, 0, 0.06, 1.9, 0.45); });
      for (var s = 0; s < 3; s++) {
        A.box(P.metal, 0, 0.25 + s * 0.62, 0, 1.76, 0.04, 0.45);
        [-0.55, 0, 0.55].forEach(function (dx, j) {
          A.box([0x4a6a8a, 0x8a8f94, 0x6a7a5a][(j + s) % 3], dx, 0.48 + s * 0.62, 0, 0.5, 0.42, 0.4);
        });
      }
      C.item('storage', 'storage shelving with totes');
    }
    workbench(B, P, -2.75, -0.85, Math.PI / 2);
    C.item('workbench', 'workbench and pegboard');
    C.item('laundry', laundry(B, P, 2.6, -0.35, -Math.PI / 2, sys, C.seed));
    if (sys >= 1952) { /* chest freezer */
      var F = at(B, 2.35, 1.25, -Math.PI / 2);
      F.box(applianceColor(sys, C.seed), 0, 0.45, 0, 1.25, 0.86, 0.68);
      F.box(shade(applianceColor(sys, C.seed), 0.94), 0, 0.9, 0, 1.29, 0.06, 0.72);
      F.box(P.metal, 0.45, 0.86, 0.36, 0.24, 0.035, 0.035);
      C.item('freezer', 'chest freezer');
    }
    if (sys >= 1920) { /* water heater */
      B.cyl(sys >= 1996 ? 0xd8d8d4 : 0x9aa0a4, -0.75, 0.75, -1.85, 0.3, 0.3, 1.5, 12);
      B.cyl(P.metalDark, -0.75, 1.72, -1.85, 0.06, 0.06, 0.45, 7);
      C.item('water-heater', 'water heater');
    }
    if (form >= 1963) { /* rec room / finished corner */
      if (C.backdrop !== false)
        B.box(form >= 1996 ? 0xe2ded4 : 0x8a6a4a, 0.15, 1.05, -0.62, 3.4, 2.1, 0.07);
      rug(B, P, 0.15, 0.75, 3.0, 2.2, form < 1996);
      tvSet(B, P, 0.15, -0.35, 0, sys, C.seed);
      sofa(B, P, 0.15, 1.7, Math.PI, 2.05, form);
      armchair(B, P, -1.55, 0.85, Math.PI - 0.5, form);
      tableRect(B, P, 0.15, 0.7, 0, 1.1, 0.55, 0.42, P.wood);
      C.item('rec-room', form >= 1996 ? 'finished rec room' : 'paneled rec room, second TV');
      if (sys >= 2005 && form >= 1996) { /* treadmill */
        var T = at(B, -2.35, 1.15, Math.PI / 2);
        T.box(P.metalDark, 0, 0.16, 0, 0.72, 0.22, 1.7);
        T.box(0x242628, 0, 0.28, -0.05, 0.55, 0.03, 1.45);
        [-0.3, 0.3].forEach(function (dx) { T.box(P.metal, dx, 0.75, 0.78, 0.06, 1.05, 0.06, 0, 0.18); });
        T.box(P.metalDark, 0, 1.28, 0.88, 0.72, 0.3, 0.1, 0, -0.25);
        C.item('treadmill', 'treadmill');
      }
    }
  }

  function typewriter(B, P, x, y, z, ry) {
    var A = at(B, x, z, ry, y);
    A.box(P.iron, 0, 0.07, 0.02, 0.4, 0.13, 0.36);
    A.box(shade(P.metal, 0.6), 0, 0.13, 0.1, 0.34, 0.03, 0.16, 0, 0.35);
    A.cyl(P.iron, 0, 0.24, -0.14, 0.035, 0.035, 0.46, 8, 0, 0, Math.PI / 2);
    A.box(P.white, 0, 0.38, -0.19, 0.3, 0.36, 0.012, 0, -0.22);
  }
  function phone_(B, P, x, y, z, sys) {
    if (sys < 1930) { /* candlestick */
      B.cyl(P.iron, x, y + 0.02, z, 0.08, 0.1, 0.04, 10);
      B.cyl(P.iron, x, y + 0.2, z, 0.018, 0.018, 0.34, 6);
      B.cyl(P.iron, x, y + 0.4, z, 0.045, 0.06, 0.07, 8);
      B.box(P.iron, x + 0.13, y + 0.26, z, 0.05, 0.16, 0.05);
      return 'candlestick telephone';
    }
    if (sys < 1985) { /* rotary desk phone */
      B.box(P.iron, x, y + 0.06, z, 0.2, 0.12, 0.22);
      B.cyl(P.cream, x, y + 0.13, z + 0.04, 0.055, 0.055, 0.02, 12, 0, 0.7);
      B.box(P.iron, x, y + 0.17, z - 0.04, 0.24, 0.05, 0.07);
      return 'rotary telephone';
    }
    B.box(P.metalDark, x, y + 0.035, z, 0.22, 0.06, 0.26);
    B.box(P.screen, x, y + 0.07, z - 0.05, 0.14, 0.015, 0.09, 0, -0.3, 0, 0x1c2a30);
    return 'desk telephone';
  }
  function buildOffice(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    rug(B, P, 0, 0.15, 3.6, 2.8, false);
    var D = at(B, 0, -0.55, 0), deskTop = 0.76;
    if (form < 1905) { /* rolltop */
      D.box(P.wood, 0, 0.38, 0, 1.5, 0.72, 0.82);
      D.box(P.woodDark, 0, deskTop, 0.06, 1.54, 0.05, 0.86);
      D.box(P.wood, 0, 1.08, -0.22, 1.5, 0.62, 0.4);
      D.cyl(P.wood, 0, 1.1, -0.02, 0.31, 0.31, 1.46, 10, 0, 0, Math.PI / 2);
      [-0.5, 0.5].forEach(function (dx) { D.box(shade(P.wood, 1.1), dx, 0.42, 0.42, 0.42, 0.56, 0.02); });
      C.item('desk', 'rolltop desk');
      oilLamp(B, P, -0.55, deskTop + 0.03, -0.35);
      B.box(P.cream, 0.15, deskTop + 0.045, -0.42, 0.42, 0.035, 0.3); /* ledger */
      C.item('ledger', 'ledger and oil lamp');
    } else if (form < 1936) {
      D.box(P.wood, 0, 0.38, 0, 1.6, 0.72, 0.85);
      D.box(P.woodLight, 0, deskTop, 0, 1.66, 0.05, 0.9);
      [-0.52, 0.52].forEach(function (dx) {
        for (var i = 0; i < 3; i++) D.box(shade(P.wood, 1.08), dx, 0.22 + i * 0.22, 0.44, 0.44, 0.17, 0.02);
      });
      C.item('desk', 'flat oak desk');
    } else if (form < 1963) {
      D.box(0x7a7e72, 0, 0.38, 0, 1.55, 0.72, 0.8);
      D.box(0x9aa08e, 0, deskTop, 0, 1.6, 0.05, 0.85);
      [-0.5, 0.5].forEach(function (dx) {
        for (var i = 0; i < 3; i++) {
          D.box(0x868a7c, dx, 0.22 + i * 0.22, 0.41, 0.42, 0.17, 0.02);
          D.box(P.metal, dx, 0.22 + i * 0.22, 0.435, 0.14, 0.025, 0.02);
        }
      });
      C.item('desk', 'steel desk');
    } else if (form < 1996) {
      D.box(P.wood, 0, 0.38, 0, 1.7, 0.72, 0.85);
      D.box(P.woodLight, 0, deskTop, 0, 1.76, 0.05, 0.9);
      [-0.56, 0.56].forEach(function (dx) { D.box(shade(P.wood, 1.08), dx, 0.42, 0.44, 0.48, 0.58, 0.02); });
      C.item('desk', 'wood-grain desk and credenza');
      dresser(B, P, 0, -1.85, 0, 1.9, 0.72, form, false);
    } else {
      D.box(P.woodLight, 0, deskTop - 0.03, 0, 1.8, 0.06, 0.85);
      [-0.82, 0.82].forEach(function (dx) { D.box(P.metalDark, dx, 0.36, 0, 0.07, 0.72, 0.75); });
      C.item('desk', 'modern desk');
    }
    if (sys >= 1905 && sys < 1990) { typewriter(B, P, -0.32, deskTop + 0.03, -0.62, 0.08); C.item('typewriter', 'typewriter'); }
    if (sys >= 1990) {
      [-0.38, 0.38].forEach(function (dx, i) {
        B.box(0x16181a, dx, deskTop + 0.42, -0.78, 0.62, 0.4, 0.04, i ? -0.22 : 0.22);
        B.box(P.screen, dx + (i ? -0.01 : 0.01), deskTop + 0.42, -0.755, 0.56, 0.34, 0.015, i ? -0.22 : 0.22, 0, 0, 0x24333e);
        B.box(P.metalDark, dx, deskTop + 0.12, -0.8, 0.08, 0.24, 0.08);
      });
      B.box(0x2c2e30, 0, deskTop + 0.045, -0.38, 0.46, 0.025, 0.17); /* keyboard */
      C.item('monitors', 'dual monitors and keyboard');
    }
    if (sys >= 1900) C.item('phone', phone_(B, P, 0.62, deskTop + 0.03, -0.72, sys));
    if (sys >= 1912 && form < 1996) { tableLamp(B, P, 0.68, deskTop + 0.03, -0.3, sys); }
    /* desk chair + visitor chairs */
    if (form >= 1963) {
      var A = at(B, 0, -1.3, 0);
      A.box(P.metalDark, 0, 0.5, 0, 0.52, 0.08, 0.5);
      A.box(shade(P.metalDark, 1.25), 0, 0.92, -0.26, 0.5, 0.62, 0.08, 0, -0.1);
      A.cyl(P.metal, 0, 0.26, 0, 0.035, 0.035, 0.44, 7);
      for (var k = 0; k < 5; k++) {
        var a = k / 5 * Math.PI * 2;
        A.box(P.metalDark, Math.cos(a) * 0.26, 0.05, Math.sin(a) * 0.26, 0.3, 0.04, 0.06, -a);
      }
      C.item('chair', form >= 1996 ? 'mesh office chair' : 'swivel office chair');
    } else {
      woodChair(B, P, 0, -1.32, 0, form, P.fabric);
      C.item('chair', 'wood desk chair');
    }
    woodChair(B, P, -0.62, 0.62, Math.PI - 0.15, form, form >= 1963 ? P.fabric : P.wood);
    woodChair(B, P, 0.62, 0.62, Math.PI + 0.15, form, form >= 1963 ? P.fabric : P.wood);
    /* files / safe / shelves */
    if (form < 1905) {
      var S = at(B, -2.15, -1.35, 0.25);
      S.box(0x2e3438, 0, 0.62, 0, 0.78, 1.24, 0.72);
      S.box(0x3c444a, 0, 0.66, 0.37, 0.62, 1.02, 0.03);
      S.cyl(P.brass, 0, 0.72, 0.4, 0.11, 0.11, 0.04, 12, 0, Math.PI / 2);
      C.item('safe', 'iron safe');
    } else {
      var F = at(B, -2.3, -1.3, Math.PI / 2);
      var fcol = form < 1936 ? P.wood : 0x8a8e84;
      [-0.42, 0.42].forEach(function (dx) {
        F.box(fcol, dx, 0.72, 0, 0.78, 1.44, 0.55);
        for (var i = 0; i < 4; i++) {
          F.box(shade(fcol, 0.94), dx, 0.24 + i * 0.34, 0.285, 0.66, 0.28, 0.018);
          F.box(P.metalDark, dx, 0.24 + i * 0.34, 0.31, 0.18, 0.03, 0.02);
        }
      });
      C.item('files', form < 1936 ? 'wood file cabinets' : 'steel file cabinets');
    }
    bookshelf(B, P, 2.45, -1.2, -Math.PI / 2, 1.6, 1.95, C.seed);
    C.item('bookshelf', 'bookcase');
    plant(B, P, 2.4, 0.85, true);
  }

  function goodsShelf(B, P, x, z, ry, w, h, seed, modern) {
    var A = at(B, x, z, ry);
    var frame = modern ? 0xb8bcc0 : P.wood;
    [-1, 1].forEach(function (s) { A.box(frame, s * (w / 2 - 0.03), h / 2, 0, 0.06, h, 0.42); });
    A.box(frame, 0, h - 0.03, 0, w, 0.06, 0.42);
    if (!modern) A.box(P.woodDark, 0, h / 2, -0.2, w, h, 0.03);
    var cols = [0xb86a4a, 0x8aa85c, 0xc8a86a, 0xa84a4a, 0x6a8ab8, 0xd8cba8, 0x7a5c8a];
    var shelves = Math.max(3, Math.round(h / 0.48));
    for (var s = 0; s < shelves; s++) {
      var y = 0.12 + s * ((h - 0.3) / shelves);
      A.box(frame, 0, y, 0, w - 0.05, 0.04, 0.4);
      var gx = -w / 2 + 0.18, i = 0;
      while (gx < w / 2 - 0.16 && i < 22) {
        var gw = 0.11 + rand(seed, 'g' + s + '-' + i) * 0.13;
        var gh = 0.2 + rand(seed, 'gh' + s + '-' + i) * 0.16;
        if (rand(seed, 'gj' + s + '-' + i) < 0.35)
          A.cyl(cols[Math.floor(rand(seed, 'gc' + s + '-' + i) * cols.length)], gx, y + 0.02 + gh / 2, 0.02, gw / 2.4, gw / 2.4, gh, 7);
        else
          A.box(cols[Math.floor(rand(seed, 'gc' + s + '-' + i) * cols.length)], gx, y + 0.02 + gh / 2, 0.02, gw, gh, 0.24);
        gx += gw + 0.045; i++;
      }
    }
  }
  function register(B, P, x, y, z, sys) {
    var A = at(B, x, z, -0.15, y);
    if (sys < 1963) { /* brass-look mechanical register */
      A.box(P.brass, 0, 0.2, 0, 0.46, 0.4, 0.42);
      A.cyl(P.brass, 0, 0.44, -0.06, 0.17, 0.17, 0.44, 10, 0, 0, Math.PI / 2);
      A.box(P.cream, 0, 0.56, 0.02, 0.2, 0.12, 0.03);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++)
        A.cyl(P.cream, -0.15 + c * 0.075, 0.1 + r * 0.09, 0.22, 0.024, 0.024, 0.025, 7, 0, Math.PI / 2);
      return 'mechanical cash register';
    }
    A.box(0xd8d4cc, 0, 0.14, 0, 0.44, 0.28, 0.42);
    A.box(P.metalDark, 0, 0.4, -0.08, 0.4, 0.3, 0.05, 0, -0.35);
    A.box(P.screen, 0, 0.41, -0.05, 0.34, 0.24, 0.02, 0, -0.35, 0, 0x24333e);
    return 'electronic register';
  }
  function buildStore(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    B.box(form < 1936 ? 0x9a7a5c : 0xb0aca4, 0, 0.01, 0, 6.4, 0.02, 4.4);
    goodsShelf(B, P, -1.55, -1.85, 0, 3.0, 2.25, C.seed, form >= 1963);
    goodsShelf(B, P, 1.6, -1.85, 0, 3.0, 2.25, C.seed + '-b', form >= 1963);
    C.item('shelves', form >= 1963 ? 'gondola shelving, generic goods' : 'shelf wall, jars and dry goods');
    if (form >= 1963) { /* checkout lane */
      var A = at(B, -0.7, -0.25, 0);
      A.box(0xb8bcc0, 0, 0.45, 0, 2.9, 0.9, 0.72);
      A.box(0x2c2e30, -0.55, 0.93, 0, 1.7, 0.05, 0.6);          /* conveyor */
      A.box(0xd8d4cc, 0.95, 0.93, 0, 0.95, 0.05, 0.68);         /* bagging deck */
      C.item('register', register(B, P, 0.55, 0.96, -0.45, sys));
      C.item('checkout', 'checkout lane with conveyor');
      goodsShelf(B, P, 2.35, 0.75, -Math.PI / 2, 2.2, 1.65, C.seed + '-c', true);
      C.item('gondola', 'gondola aisle');
      if (sys >= 2005) {
        var K = at(B, -2.45, 0.85, 0.35);
        K.box(0xd8d4cc, 0, 0.75, 0, 0.62, 1.5, 0.5);
        K.box(P.screen, 0, 1.22, 0.26, 0.48, 0.56, 0.03, 0, -0.18, 0, 0x24333e);
        K.box(P.metalDark, 0, 0.62, 0.27, 0.4, 0.3, 0.03);
        C.item('self-checkout', 'self-checkout kiosk');
      }
    } else { /* long wood counter */
      var A = at(B, -0.45, -0.35, 0);
      A.box(P.wood, 0, 0.5, 0, 3.6, 1.0, 0.68);
      A.box(P.woodLight, 0, 1.03, 0, 3.72, 0.06, 0.78);
      for (var i = 0; i < 5; i++)
        A.box(shade(P.wood, 1.1), -1.44 + i * 0.72, 0.52, 0.35, 0.58, 0.72, 0.02);
      C.item('counter', 'long wood store counter');
      C.item('register', register(B, P, 0.95, 1.06, -0.42, sys));
      if (form >= 1905) { /* glass display case on counter */
        A.box(P.woodDark, -0.85, 1.1, 0, 1.5, 0.08, 0.55);
        A.box(P.glass, -0.85, 1.38, 0, 1.46, 0.48, 0.52, 0, 0, 0, 0x2a363c, 0.28);
        [-0.35, 0, 0.35].forEach(function (dx, j) {
          A.box([0xb86a4a, 0xc8a86a, 0x8aa85c][j], -0.85 + dx, 1.22, 0, 0.24, 0.16, 0.3);
        });
        C.item('display-case', 'glass display case');
      }
      /* counter scale */
      var S = at(B, -1.95, -0.4, 0.2, 1.06);
      S.box(P.iron, 0, 0.06, 0, 0.42, 0.12, 0.34);
      S.cyl(P.brass, 0, 0.34, -0.08, 0.02, 0.02, 0.45, 6);
      S.cyl(P.metal, -0.14, 0.58, -0.08, 0.16, 0.1, 0.05, 10);
      S.cyl(P.cream, 0.14, 0.5, -0.08, 0.11, 0.11, 0.03, 12, 0, Math.PI / 2);
      C.item('scale', 'counter scale');
    }
    if (form >= 1936 && form < 1963) { /* soda cooler chest */
      var CC = at(B, 2.45, 0.55, -Math.PI / 2);
      CC.box(0xa83c34, 0, 0.48, 0, 1.5, 0.92, 0.68);
      CC.box(P.metal, 0, 0.97, 0, 1.54, 0.06, 0.72);
      CC.box(P.cream, 0, 0.62, 0.35, 1.1, 0.3, 0.02);
      C.item('cooler', 'bottled-drink cooler chest');
    }
    /* barrels / crates at the front */
    [[-2.65, 1.15], [-2.05, 1.35]].forEach(function (q, i) {
      if (form >= 1963 && i === 1) return;
      B.cyl(P.wood, q[0], 0.44, q[1], 0.3, 0.34, 0.88, 10);
      B.cyl(P.metalDark, q[0], 0.68, q[1], 0.325, 0.325, 0.045, 10);
      B.cyl(P.metalDark, q[0], 0.2, q[1], 0.345, 0.345, 0.045, 10);
    });
    B.box(P.woodLight, 2.7, 0.27, 1.5, 0.62, 0.54, 0.52, 0.3);
    B.box(P.woodLight, 2.62, 0.8, 1.45, 0.55, 0.48, 0.46, -0.15);
    C.item('crates', form >= 1963 ? 'stock crates' : 'barrels and crates');
    if (sys < 1912) { oilLamp(B, P, -1.9, 1.06, -0.3); }
    else pendant(B, P, -0.45, -0.35, form);
  }

  function schoolDesk(B, P, x, z, form) {
    var A = at(B, x, z, 0); /* pupil faces -Z */
    if (form < 1905) { /* double desk + bench */
      A.box(P.woodDark, 0, 0.72, -0.28, 1.15, 0.05, 0.42);
      A.box(P.wood, 0, 0.6, -0.42, 1.15, 0.22, 0.05);
      A.box(P.wood, 0, 0.45, 0.22, 1.15, 0.05, 0.34);
      A.box(P.wood, 0, 0.72, 0.4, 1.15, 0.42, 0.05);
      [-0.52, 0.52].forEach(function (dx) {
        A.box(P.iron, dx, 0.36, -0.28, 0.06, 0.72, 0.4);
        A.box(P.iron, dx, 0.23, 0.26, 0.06, 0.46, 0.42);
      });
      [-0.3, 0.3].forEach(function (dx) { A.cyl(P.iron, dx, 0.76, -0.4, 0.035, 0.035, 0.03, 8); }); /* inkwells */
      A.box(P.cream, -0.28, 0.755, -0.24, 0.3, 0.012, 0.24, 0.1); /* slate/paper */
      return 2;
    }
    if (form < 1963) { /* attached seat-desk, iron frame */
      A.box(P.woodLight, 0, 0.7, -0.2, 0.6, 0.045, 0.42);
      A.box(P.wood, 0, 0.56, -0.36, 0.6, 0.26, 0.04);
      A.box(P.wood, 0, 0.44, 0.24, 0.52, 0.045, 0.36);
      A.box(P.wood, 0, 0.68, 0.42, 0.52, 0.34, 0.04);
      [-0.26, 0.26].forEach(function (dx) {
        A.box(P.iron, dx, 0.35, -0.2, 0.05, 0.7, 0.36);
        A.box(P.iron, dx, 0.22, 0.28, 0.05, 0.44, 0.36);
      });
      A.cyl(P.iron, 0.2, 0.735, -0.32, 0.03, 0.03, 0.025, 8);
      return 1;
    }
    /* molded chair-desk */
    var col = [0xb87838, 0x7a9ab8, 0x8aa85c][Math.floor(rand(x * 7 + z, 'sd') * 3)];
    A.box(col, 0, 0.46, 0.14, 0.48, 0.05, 0.44);
    A.box(col, 0, 0.78, 0.36, 0.48, 0.44, 0.05, 0, 0.12);
    A.box(P.woodLight, 0.1, 0.68, -0.24, 0.62, 0.04, 0.4);
    [[-0.2,-0.02],[0.2,-0.02],[-0.2,0.3],[0.2,0.3]].forEach(function (q) {
      A.cyl(P.metal, q[0], 0.23, q[1], 0.018, 0.018, 0.46, 6);
    });
    A.cyl(P.metal, 0.32, 0.52, -0.1, 0.018, 0.018, 0.34, 6);
    return 1;
  }
  function buildSchool(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    B.box(form < 1936 ? 0x9a7a5c : 0xb8b2a4, 0, 0.01, 0, 6.0, 0.02, 4.8);
    if (C.backdrop !== false) B.box(form >= 1996 ? 0xe6e2d8 : 0xd8cdb4, 0, 1.5, -2.28, 5.6, 3.0, 0.08);
    var modern = form >= 1996;
    B.box(P.woodDark, 0, 1.62, -2.2, 4.3, 1.42, 0.07);
    B.box(modern ? 0xf2f2ee : 0x2e3a34, 0, 1.62, -2.16, 4.1, 1.26, 0.03);
    B.box(P.wood, 0, 0.88, -2.1, 4.3, 0.05, 0.12);
    if (!modern) { /* chalk writing hint: pale streaks */
      [-1.4, -0.2, 1.1].forEach(function (dx, i) {
        B.box(0xc8d2c8, dx, 1.85 - i * 0.28, -2.14, 1.5 - i * 0.25, 0.035, 0.012);
        B.box(0xaeb8ae, dx + 0.2, 1.72 - i * 0.28, -2.14, 1.1, 0.03, 0.012);
      });
    } else {
      [-1.2, 0.3].forEach(function (dx, i) {
        B.box([0x4a6a8a, 0xa84a4a][i], dx, 1.8 - i * 0.35, -2.14, 1.6, 0.04, 0.012);
      });
    }
    C.item('board', modern ? 'whiteboard' : 'blackboard');
    /* teacher desk + chair + globe */
    var T = at(B, -1.35, -1.45, 0);
    T.box(form >= 1963 ? P.woodLight : P.wood, 0, 0.4, 0, 1.5, 0.74, 0.72);
    T.box(P.woodLight, 0, 0.79, 0, 1.56, 0.05, 0.78);
    [-0.48, 0.48].forEach(function (dx) { T.box(shade(P.wood, 1.08), dx, 0.44, 0.37, 0.44, 0.56, 0.02); });
    T.box(0xa84a4a, -0.45, 0.85, 0.05, 0.3, 0.07, 0.22);       /* book stack */
    T.box(P.cream, 0.25, 0.83, 0.1, 0.36, 0.02, 0.28);
    C.item('teacher-desk', 'teacher desk');
    woodChair(B, P, -1.35, -0.82, Math.PI, form);
    var G = at(B, 1.9, -1.55, 0);
    G.cyl(P.woodDark, 0, 0.45, 0, 0.05, 0.16, 0.9, 8);
    G.sph(0x7aa8c4, 0, 1.18, 0, 0.3, 1);
    G.sph(0x8aa85c, 0.14, 1.26, 0.2, 0.17, 0.75);
    G.sph(0xc8b078, -0.18, 1.05, 0.18, 0.13, 0.7);
    C.item('globe', 'globe on stand');
    if (form < 1936) { /* potbelly stove */
      var S = at(B, 2.65, -0.5, 0);
      S.cyl(P.iron, 0, 0.55, 0, 0.26, 0.32, 0.85, 12);
      S.cyl(P.iron, 0, 1.05, 0, 0.3, 0.26, 0.18, 12);
      S.cyl(P.metalDark, 0, 1.85, 0, 0.07, 0.07, 1.5, 8);
      S.box(0xd8762c, 0, 0.5, 0.31, 0.2, 0.26, 0.02, 0, 0, 0, 0x994411);
      C.item('stove', 'potbelly stove');
    }
    if (modern) {
      [[-1.35, 0.15], [1.35, 0.15], [-1.35, 1.45], [1.35, 1.45]].forEach(function (q) {
        tableRect(B, P, q[0], q[1], 0, 1.7, 0.85, 0.72, P.woodLight);
        [[-0.5,-0.72],[0.5,-0.72],[-0.5,0.72],[0.5,0.72]].forEach(function (o) {
          woodChair(B, P, q[0] + o[0], q[1] + o[1], o[1] < 0 ? 0 : Math.PI, form, P.fabric);
        });
        B.box(P.metalDark, q[0] - 0.4, 0.76, q[1], 0.34, 0.025, 0.24, 0.15); /* laptop */
        B.box(P.screen, q[0] - 0.42, 0.87, q[1] - 0.12, 0.34, 0.22, 0.015, 0.15, -0.25, 0, 0x24333e);
      });
      C.item('tables', 'group tables, chairs, laptops');
      var LC = at(B, 2.7, 0.9, -Math.PI / 2);                    /* charging cart */
      LC.box(0x8a8f94, 0, 0.55, 0, 0.9, 1.05, 0.55);
      for (var i = 0; i < 4; i++) LC.box(P.metalDark, -0.3 + i * 0.2, 0.62, 0.29, 0.13, 0.7, 0.02);
      C.item('cart', 'laptop charging cart');
    } else {
      var cols = form < 1905 ? [-1.55, 0, 1.55] : [-1.9, -0.65, 0.65, 1.9];
      var seats = 0;
      cols.forEach(function (x) {
        [-0.15, 0.95, 2.0].forEach(function (z) { seats += schoolDesk(B, P, x, z, form); });
      });
      C.item('desks', (form < 1905 ? 'double desks with inkwells' : form < 1963 ? 'attached seat-desks' : 'molded chair-desks') + ' (' + seats + ' seats)');
      if (form >= 1963) { /* projector cart */
        var PC = at(B, 0, 2.55, Math.PI);
        PC.box(P.metalDark, 0, 0.55, 0, 0.62, 0.06, 0.48);
        [[-0.26,-0.18],[0.26,-0.18],[-0.26,0.18],[0.26,0.18]].forEach(function (q) {
          PC.cyl(P.metal, q[0], 0.27, q[1], 0.02, 0.02, 0.54, 6);
        });
        PC.box(0xd8d4cc, 0, 0.72, 0.05, 0.42, 0.26, 0.42);
        PC.cyl(P.metalDark, 0, 0.98, -0.05, 0.05, 0.07, 0.3, 8, 0, 0.5);
        PC.box(0xf2e8c8, 0, 1.16, -0.22, 0.3, 0.02, 0.3, 0, -0.4, 0, 0x665522);
        C.item('projector', 'overhead projector cart');
      }
    }
    bookshelf(B, P, -2.75, 0.6, Math.PI / 2, 1.5, 1.7, C.seed);
    C.item('bookshelf', 'classroom bookcase');
  }

  function pew(B, P, x, z, len, form) {
    var A = at(B, x, z, 0); /* sitters face -Z */
    var padded = form >= 1963 && form < 1996;
    A.box(padded ? P.fabric : P.wood, 0, 0.46, 0, len, 0.07, 0.44);
    A.box(padded ? P.fabric : P.wood, 0, 0.78, 0.26, len, 0.52, 0.07, 0, 0.1);
    A.box(P.wood, 0, 1.02, 0.3, len, 0.06, 0.12);
    [-1, 1].forEach(function (s) {
      A.box(P.woodDark, s * (len / 2 - 0.04), 0.52, 0.02, 0.08, 1.04, 0.62);
      A.box(P.wood, s * (len / 2 - 0.04), 1.07, 0.02, 0.12, 0.07, 0.68);
    });
    A.box(P.woodDark, 0, 0.16, -0.05, len - 0.2, 0.05, 0.3);   /* book shelf under seat */
    A.box(P.woodDark, 0, 0.62, 0.36, len - 0.3, 0.16, 0.05);   /* hymnal rack */
    for (var i = 0; i < 5; i++)
      A.box([0x6e3b3b, 0x2e4a5a, 0x44583f][i % 3], -len / 2 + 0.45 + i * (len - 0.9) / 4, 0.7, 0.37, 0.16, 0.22, 0.045);
  }
  function buildChurch(C) {
    var B = C.B, P = C.P, form = C.form, sys = C.sys;
    B.box(form < 1936 ? 0x8a6a4e : 0xa89a86, 0, 0.01, 0, 6.2, 0.02, 5.4);
    rug(B, P, 0, 0.55, 1.15, 3.6, false);                       /* center aisle runner */
    if (C.backdrop !== false) B.box(form >= 1996 ? 0xe6e2d8 : 0xe0d6bc, 0, 1.7, -2.72, 6.0, 3.4, 0.08);
    B.box(P.wood, 0, 0.09, -2.0, 4.8, 0.18, 1.35);             /* platform */
    if (form >= 1996) {
      B.box(0x16181a, 0, 2.15, -2.62, 2.5, 1.4, 0.06);
      B.box(P.screen, 0, 2.15, -2.58, 2.36, 1.26, 0.02, 0, 0, 0, 0x24333e);
      C.item('screen', 'projection screen');
    } else {
      B.box(P.woodDark, 0, 2.35, -2.64, 0.11, 1.15, 0.06);     /* plain wooden cross */
      B.box(P.woodDark, 0, 2.52, -2.64, 0.68, 0.11, 0.06);
      C.item('cross', 'plain wooden cross');
    }
    /* pulpit + lectern + communion table */
    var PU = at(B, -1.25, -2.0, 0);
    PU.box(P.woodDark, 0, 0.72, 0, 0.72, 1.08, 0.62);
    PU.box(P.wood, 0, 1.3, 0.04, 0.84, 0.07, 0.7, 0, -0.18);
    PU.box(shade(P.wood, 1.12), 0, 0.78, 0.32, 0.5, 0.72, 0.02);
    PU.box(P.cream, 0, 1.36, 0.1, 0.4, 0.035, 0.3, 0, -0.18);  /* open book */
    C.item('pulpit', form >= 1996 ? 'pulpit' : 'tall pulpit');
    var L = at(B, 1.35, -2.05, 0);
    L.cyl(P.woodDark, 0, 0.68, 0, 0.045, 0.09, 1.0, 8);
    L.box(P.wood, 0, 1.24, 0.02, 0.55, 0.05, 0.42, 0, -0.3);
    C.item('lectern', 'lectern');
    var CT = at(B, 0, -1.85, 0);
    CT.box(P.wood, 0, 0.68, 0, 1.5, 0.07, 0.62);
    [[-0.66,-0.22],[0.66,-0.22],[-0.66,0.22],[0.66,0.22]].forEach(function (q) {
      CT.box(P.woodDark, q[0], 0.42, q[1], 0.07, 0.68, 0.07);
    });
    CT.box(P.cream, 0, 0.73, 0, 1.54, 0.035, 0.66);            /* cloth */
    [-0.4, 0.4].forEach(function (dx) {
      CT.cyl(P.brass, dx, 0.86, 0, 0.018, 0.04, 0.24, 7);
      CT.cyl(P.white, dx, 1.03, 0, 0.02, 0.02, 0.13, 7, 0, 0, 0, 0x553311);
    });
    C.item('table', 'communion table');
    if (form < 1963) { /* organ console */
      var O = at(B, -2.6, -1.75, Math.PI / 2);
      O.box(P.woodDark, 0, 0.62, 0, 1.35, 1.24, 0.62);
      O.box(P.white, 0, 0.82, 0.34, 1.1, 0.04, 0.2);
      O.box(P.wood, 0, 1.32, -0.05, 1.2, 0.2, 0.4);
      C.item('organ', 'organ console');
    }
    if (form >= 1996) {
      [-1.45, 1.45].forEach(function (bx) {
        [-0.55, 0.45, 1.45].forEach(function (z) {
          for (var i = 0; i < 4; i++)
            woodChair(B, P, bx - 0.95 + i * 0.63, z, Math.PI, form, P.fabric);
        });
      });
      C.item('chairs', 'chair rows (24)');
      [-0.7, 0, 0.7].forEach(function (dx) {                    /* music stands */
        var M = at(B, dx + 1.9, -1.55, Math.PI);
        M.cyl(P.metalDark, 0, 0.55, 0, 0.016, 0.016, 1.1, 6);
        M.box(P.metalDark, 0, 1.18, 0.04, 0.46, 0.34, 0.025, 0, -0.45);
      });
      C.item('stands', 'music stands');
    } else {
      [-1.42, 1.42].forEach(function (bx) {
        [-0.55, 0.5, 1.55].forEach(function (z) { pew(B, P, bx, z, 2.35, form); });
      });
      C.item('pews', (form >= 1963 ? 'padded pews' : 'wood pews') + ', two banks (6)');
      if (form >= 1936) {
        [-2.45, 2.45].forEach(function (x) {
          woodChair(B, P, x, -1.5, Math.PI - Math.sign(x) * 0.25, form);
          woodChair(B, P, x, -0.85, Math.PI - Math.sign(x) * 0.25, form);
        });
        C.item('choir', 'choir chairs');
      }
    }
    plant(B, P, -2.55, 1.9, true); plant(B, P, 2.55, 1.9, true);
    if (sys < 1912) C.note = 'Oil-lamp era lighting; fixtures not modeled in this set.';
  }

  /* ---------------- registry + public API ---------------- */
  var ROOMS = {
    parlor:   { label: 'Parlor / living room', build: buildParlor },
    kitchen:  { label: 'Kitchen', build: buildKitchen },
    bedroom:  { label: 'Bedroom', build: buildBedroom },
    bathroom: { label: 'Bathroom', build: buildBathroom },
    dining:   { label: 'Dining room', build: buildDining },
    basement: { label: 'Basement', build: buildBasement },
    office:   { label: 'Office', build: buildOffice },
    store:    { label: 'Store', build: buildStore },
    school:   { label: 'Schoolroom', build: buildSchool },
    church:   { label: 'Church', build: buildChurch }
  };
  var ALIASES = { living: 'parlor', 'living-room': 'parlor', bath: 'bathroom',
    cellar: 'basement', classroom: 'school', shop: 'store' };
  function normRoom(room) {
    var r = String(room || 'parlor').toLowerCase().replace(/[\s_]+/g, '-');
    if (ALIASES[r]) r = ALIASES[r];
    return ROOMS[r] ? r : 'parlor';
  }
  function buildSet(room, year, style, opts, makeMeshes) {
    if (room && typeof room === 'object') {
      opts = room; year = room.year; style = room.style; room = room.room;
    }
    opts = opts || {};
    var r = normRoom(room);
    var y = clamp(Math.round(year == null ? 2026 : year), 1850, 2026);
    var era = eraForYear(y);
    var st = resolveStyle(y, style, opts);
    var seed = st.seed != null ? st.seed : (r + '-' + era + '-' + st.type);
    var items = [], note = null;
    var C = {
      B: new Batch(), P: palette(st.formYear, seed, st.type),
      form: st.formYear, sys: st.systemsYear, seed: seed,
      era: era, year: y, style: st.type,
      backdrop: opts.backdrop !== false,
      item: function (id, label) { items.push({ id: id, label: label }); },
      set note(v) { note = v; }, get note() { return note; }
    };
    ROOMS[r].build(C);
    var built = C.B.build(makeMeshes);
    var lag = y - st.formYear;
    var label = ROOMS[r].label + ', c. ' + y +
      (lag >= 12 ? ', style kept from c. ' + st.formYear + ' (' + st.type +
        ' household, estimated)' : ', style c. ' + st.formYear) +
      ' — rough reconstruction, estimated';
    var meta = {
      room: r, roomLabel: ROOMS[r].label, era: era, year: y,
      style: st.type, formYear: st.formYear, systemsYear: st.systemsYear,
      seed: seed, label: label, note: note, items: items,
      bounds: built.bounds, triCount: built.triCount,
      materialCount: built.materialCount, estimated: true,
      basis: 'Basis: ' + r + ' archetype set + c. ' + y +
        ' systems timeline + style-persistence guess (' + st.type +
        ', furniture c. ' + st.formYear + ', appliances c. ' +
        st.systemsYear + '). Confidence: estimated — rough ' +
        'reconstruction, not a specific household\'s actual room.'
    };
    return { group: built.group, meta: meta };
  }
  function roomSet(room, year, style, opts) {
    var out = buildSet(room, year, style, opts, true);
    out.group.name = 'phtm-interior-depth-' + out.meta.room + '-' + out.meta.era +
      '-' + out.meta.style;
    out.group.userData = out.meta;
    return out.group;
  }
  function describe(room, year, style, opts) {
    return buildSet(room, year, style, opts, false).meta;
  }
  function disposeSet(group) {
    if (!group) return;
    if (group.parent) group.parent.remove(group);
    group.traverse(function (o) {
      if (o.geometry && o.geometry.dispose) o.geometry.dispose();
      if (o.material && o.material.dispose) o.material.dispose();
    });
  }
  /* sets: { room_era: fn(style, opts) -> Group } with .meta descriptor */
  var sets = {};
  Object.keys(ROOMS).forEach(function (r) {
    ERAS.forEach(function (era) {
      var fn = function (style, opts) { return roomSet(r, era, style, opts); };
      fn.meta = { room: r, era: era, key: r + '_' + era };
      fn.describe = function (style, opts) { return describe(r, era, style, opts); };
      sets[r + '_' + era] = fn;
    });
  });
  ERAS.forEach(function (era) { sets['living_' + era] = sets['parlor_' + era]; });

  var api = {
    sets: sets, roomSet: roomSet, describe: describe,
    disposeSet: disposeSet, eraForYear: eraForYear,
    ROOMS: Object.keys(ROOMS), ERAS: ERAS.slice(),
    STYLES: Object.keys(STYLES)
  };
  if (typeof window !== 'undefined') window.PHTMInteriorDepth = api;
  if (typeof globalThis !== 'undefined') globalThis.PHTMInteriorDepth = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
