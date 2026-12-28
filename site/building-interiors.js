/* Port Huron Time Machine — landmark building interiors, accurate per year.
 * the maintainer 2026-12-24 00:03 EST: "try to get the interiors of buildings as
 * close as possible using as many pictures as you can and make it accurate
 * per year" + "you can use google maps images for reference but try to use
 * open stuff" (open/PD/CC first, Google reference gap-fill only).
 * Reference law: pictures LOOKED at, written notes in
 * ../research-building-interiors.md, original procedural geometry here,
 * no imagery shipped or traced. Confidence per room/era in userData.rooms
 * and exhibit label: documented / bracketed / estimated.
 * Local frame: origin at entrance threshold, floor y=0, +Z into building,
 * x across facade. One interior at a time; dispose on exit.
 * Perf: merged geometry per material colour, canvas signs few; each
 * interior budgeted <25k tris (mall/arena <40k), no dynamic lights. */
(function () {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- merged batch (same pattern as interiors.js) ---------- */
  function rotMat(rx, ry, rz) {
    var cx = Math.cos(rx || 0), sx = Math.sin(rx || 0), cy = Math.cos(ry || 0),
        sy = Math.sin(ry || 0), cz = Math.cos(rz || 0), sz = Math.sin(rz || 0);
    return [cy * cz, -cy * sz, sy,
            cx * sz + sx * sy * cz, cx * cz - sx * sy * sz, -sx * cy,
            sx * sz - cx * sy * cz, sx * cz + cx * sy * sz, cx * cy];
  }
  function Batch() { this.mats = {}; this.signs = []; }
  Batch.prototype.bucket = function (color, emissive) {
    var k = color + '|' + (emissive || 0);
    if (!this.mats[k]) this.mats[k] = { color: color, emissive: emissive || 0,
      pos: [], norm: [], idx: [] };
    return this.mats[k];
  };
  Batch.prototype.quad = function (b, pts, n, m, c) {
    var base = b.pos.length / 3, i, p;
    for (i = 0; i < 4; i++) {
      p = pts[i];
      b.pos.push(c[0] + m[0] * p[0] + m[1] * p[1] + m[2] * p[2],
                 c[1] + m[3] * p[0] + m[4] * p[1] + m[5] * p[2],
                 c[2] + m[6] * p[0] + m[7] * p[1] + m[8] * p[2]);
      b.norm.push(m[0] * n[0] + m[1] * n[1] + m[2] * n[2],
                  m[3] * n[0] + m[4] * n[1] + m[5] * n[2],
                  m[6] * n[0] + m[7] * n[1] + m[8] * n[2]);
    }
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  Batch.prototype.box = function (color, x, y, z, w, h, d, ry, rx, rz, emissive) {
    var b = this.bucket(color, emissive), m = rotMat(rx, ry, rz), c = [x, y, z];
    var X = w / 2, Y = h / 2, Z = d / 2;
    this.quad(b, [[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]], [0,0,1], m, c);
    this.quad(b, [[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]], [0,0,-1], m, c);
    this.quad(b, [[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]], [1,0,0], m, c);
    this.quad(b, [[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]], [-1,0,0], m, c);
    this.quad(b, [[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]], [0,1,0], m, c);
    this.quad(b, [[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]], [0,-1,0], m, c);
  };
  Batch.prototype.cyl = function (color, x, y, z, rT, rB, h, seg, ry, rx, rz, emissive) {
    seg = seg || 10;
    var b = this.bucket(color, emissive), m = rotMat(rx, ry, rz), c = [x, y, z], i, a0, a1, am;
    for (i = 0; i < seg; i++) {
      a0 = i / seg * Math.PI * 2; a1 = (i + 1) / seg * Math.PI * 2; am = (a0 + a1) / 2;
      this.quad(b, [[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
                    [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
                    [Math.cos(a1)*rT, h/2,Math.sin(a1)*rT],
                    [Math.cos(a0)*rT, h/2,Math.sin(a0)*rT]],
                [Math.cos(am), 0, Math.sin(am)], m, c);
    }
    for (i = 0; i < seg; i++) {
      a0 = i / seg * Math.PI * 2; a1 = (i + 1) / seg * Math.PI * 2;
      this.quad(b, [[0,h/2,0],[Math.cos(a0)*rT,h/2,Math.sin(a0)*rT],
                    [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],[0,h/2,0]], [0,1,0], m, c);
      this.quad(b, [[0,-h/2,0],[Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
                    [Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],[0,-h/2,0]], [0,-1,0], m, c);
    }
  };
  Batch.prototype.sph = function (color, x, y, z, r, sy) {
    // low-poly sphere (stacked cylinders); sy = vertical scale
    var n = 5; sy = sy || 1;
    for (var i = 0; i < n; i++) {
      var t0 = i / n, t1 = (i + 1) / n;
      var r0 = r * Math.sin(Math.PI * t0), r1 = r * Math.sin(Math.PI * t1);
      this.cyl(color, x, y + (t0 + t1 - 1) * r * sy, z,
               Math.max(r1, 0.01), Math.max(r0, 0.01), 2 * r * sy / n, 10);
    }
  };
  /* flat sign, canvas text (plain-text real names allowed, no logos) */
  Batch.prototype.sign = function (text, x, y, z, w, h, ry, fg, bg) {
    this.signs.push({ text: text, x: x, y: y, z: z, w: w, h: h, ry: ry || 0,
      fg: fg || '#f4ecd8', bg: bg || '#24313a' });
  };
  Batch.prototype.build = function (group) {
    var tris = 0;
    for (var k in this.mats) {
      var b = this.mats[k];
      if (!b.idx.length) continue;
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.norm, 3));
      geo.setIndex(b.idx);
      var mat = new THREE.MeshLambertMaterial({ color: b.color,
        emissive: b.emissive || 0x000000, side: THREE.DoubleSide });
      group.add(new THREE.Mesh(geo, mat));
      tris += b.idx.length / 3;
    }
    this.signs.forEach(function (s) {
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
      var g = cv.getContext('2d');
      g.fillStyle = s.bg; g.fillRect(0, 0, 512, 96);
      g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      var fs = 54; g.font = 'bold ' + fs + 'px Georgia, serif';
      while (g.measureText(s.text).width > 480 && fs > 16) {
        fs -= 4; g.font = 'bold ' + fs + 'px Georgia, serif';
      }
      g.fillText(s.text, 256, 50);
      var tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      mesh.position.set(s.x, s.y, s.z); mesh.rotation.y = s.ry;
      group.add(mesh); tris += 2;
    });
    return tris;
  };

  /* ---------- shared room furniture helpers (B, era-aware) ---------- */
  var C = { wood: 0x8a6a48, woodD: 0x5c4430, woodL: 0xb08c5e, cream: 0xece2cc,
    white: 0xf2efe6, marble: 0xd8d4c8, brass: 0xb08c3c, iron: 0x3a3f44,
    red: 0x7e2f2c, green: 0x44584a, blue: 0x33506e, glass: 0xbcd4dc,
    glow: 0xffe2a8, paper: 0xf4ecd8, black: 0x22242a, tile: 0xcac2ae };
  function shell(B, w, d, h, wall, floor, ceil) {
    B.box(floor, 0, -0.06, d / 2, w, 0.12, d);                 // floor
    B.box(ceil || C.cream, 0, h + 0.06, d / 2, w, 0.12, d);    // ceiling
    B.box(wall, -w / 2, h / 2, d / 2, 0.24, h, d);
    B.box(wall, w / 2, h / 2, d / 2, 0.24, h, d);
    B.box(wall, 0, h / 2, d, w, h, 0.24);
    /* entrance wall with door gap */
    B.box(wall, -(w / 4 + 0.55), h / 2, 0, w / 2 - 1.1, h, 0.24);
    B.box(wall, (w / 4 + 0.55), h / 2, 0, w / 2 - 1.1, h, 0.24);
    B.box(wall, 0, h - 0.55, 0, 2.2, 1.1, 0.24);
  }
  function windows(B, w, d, h, n, side) { /* glowing window insets */
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      if (side === 'back') B.box(C.glass, -w / 2 + t * w, h * 0.58, d - 0.14,
        w / n * 0.55, h * 0.5, 0.06, 0, 0, 0, 0x33444c);
      else if (side === 'left') B.box(C.glass, -w / 2 + 0.14, h * 0.58, t * d,
        0.06, h * 0.5, d / n * 0.55, 0, 0, 0, 0x33444c);
      else B.box(C.glass, w / 2 - 0.14, h * 0.58, t * d,
        0.06, h * 0.5, d / n * 0.55, 0, 0, 0, 0x33444c);
    }
  }
  function pendants(B, xs, z, ceilH, era, style) {
    xs.forEach(function (x) {
      B.cyl(C.iron, x, ceilH - 0.35, z, 0.02, 0.02, 0.7, 6);
      if (era < 1900) { /* gas chandelier ring */
        B.cyl(C.brass, x, ceilH - 0.75, z, 0.55, 0.55, 0.06, 12);
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * Math.PI * 2;
          B.box(C.glow, x + Math.cos(a) * 0.55, ceilH - 0.6, z + Math.sin(a) * 0.55,
            0.09, 0.16, 0.09, 0, 0, 0, 0x8a6a30);
        }
      } else if (style === 'globe' || era < 1945) {
        B.cyl(C.glow, x, ceilH - 0.85, z, 0.26, 0.26, 0.42, 10, 0, 0, 0, 0x77663a);
      } else if (era < 1980) { /* fluorescent trough */
        B.box(C.white, x, ceilH - 0.18, z, 2.4, 0.1, 0.35, 0, 0, 0, 0x555850);
      } else {
        B.cyl(C.white, x, ceilH - 0.8, z, 0.1, 0.34, 0.35, 10, 0, 0, 0, 0x66665c);
      }
    });
  }
  function counter(B, x, z, len, ry, top, body) {
    B.box(body || C.woodD, x, 0.52, z, len, 1.04, 0.7, ry);
    B.box(top || C.marble, x, 1.08, z, len + 0.15, 0.08, 0.85, ry);
    B.box(C.glass, x, 1.45, z, len * 0.92, 0.62, 0.55, ry, 0, 0, 0x223038);
  }
  function shelfRun(B, x, z, len, ry, levels, goods) {
    B.box(C.woodD, x, 1.1, z, len, 2.2, 0.12, ry);
    for (var l = 0; l < levels; l++) {
      var y = 0.35 + l * 0.48;
      B.box(C.wood, x, y, z + 0.22, len, 0.05, 0.45, ry);
      var n = Math.floor(len / 0.55);
      for (var i = 0; i < n; i++) {
        var gx = x - len / 2 + 0.3 + i * 0.55;
        var col = goods[(i * 7 + l * 3) % goods.length];
        B.box(col, gx, y + 0.17, z + 0.22, 0.34, 0.3, 0.3, ry);
      }
    }
  }
  function table(B, x, z, w, d, col) {
    B.box(col || C.wood, x, 0.74, z, w, 0.07, d);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function (s) {
      B.box(C.woodD, x + s[0] * (w / 2 - 0.08), 0.36, z + s[1] * (d / 2 - 0.08),
        0.08, 0.72, 0.08);
    });
  }
  function chair(B, x, z, ry, col) {
    B.box(col || C.wood, x, 0.46, z, 0.44, 0.06, 0.44, ry);
    B.box(col || C.wood, x - Math.sin(ry) * 0.2, 0.78, z - Math.cos(ry) * 0.2,
      0.44, 0.62, 0.06, ry);
    B.box(C.woodD, x, 0.22, z, 0.4, 0.44, 0.4, ry);
  }
  function benchRow(B, x, z, len, ry, col, y) {
    B.box(col || C.wood, x, (y || 0) + 0.46, z, len, 0.08, 0.42, ry);
    B.box(col || C.wood, x - Math.sin(ry) * 0.24, (y || 0) + 0.82,
      z - Math.cos(ry) * 0.24, len, 0.7, 0.08, ry);
    B.box(C.iron, x, (y || 0) + 0.22, z, len * 0.96, 0.44, 0.36, ry);
  }
  function stairs(B, x, z, w, rise, run, dir) { /* dir +1 ascends +z */
    var steps = Math.max(4, Math.round(rise / 0.19));
    for (var i = 0; i < steps; i++) {
      B.box(C.wood, x, (i + 0.5) * rise / steps, z + dir * (i + 0.5) * run / steps,
        w, rise / steps, run / steps + 0.04);
    }
    B.box(C.woodD, x - w / 2, rise / 2 + 0.5, z + dir * run / 2, 0.07, 0.07,
      Math.hypot(rise, run), 0, dir * Math.atan2(rise, run), 0);
    B.box(C.woodD, x + w / 2, rise / 2 + 0.5, z + dir * run / 2, 0.07, 0.07,
      Math.hypot(rise, run), 0, dir * Math.atan2(rise, run), 0);
    return { x0: x - w / 2, x1: x + w / 2,
      z0: Math.min(z, z + dir * run), z1: Math.max(z, z + dir * run),
      y0: 0, y1: rise, dir: dir };
  }
  function columns(B, xs, z, h, col, r, y0) {
    y0 = y0 || 0;
    xs.forEach(function (x) {
      B.cyl(col || C.cream, x, y0 + h / 2, z, r || 0.24, (r || 0.24) * 1.15, h, 12);
      B.box(col || C.cream, x, y0 + h - 0.18, z, (r || 0.24) * 2.7, 0.36, (r || 0.24) * 2.7);
      B.box(col || C.cream, x, y0 + 0.18, z, (r || 0.24) * 2.7, 0.36, (r || 0.24) * 2.7);
    });
  }
  function finish(B, meta) {
    var g = new THREE.Group();
    g.name = meta.key;
    meta.triCount = B.build(g);
    meta.spawn = meta.spawn || { x: 0, z: 2.2, y: 0 };
    g.userData = meta;
    return g;
  }

  /* ================= builders =================
   * Era = slider year. Each returns finish(B, meta). Rooms carry
   * confidence: documented / bracketed / estimated (research file). */

  function buildSperrys(era) {
    var B = new Batch(), w = 30, d = 56, fh = 4.4;
    var movie = era >= 2016, store = era >= 1923 && era < 2001,
        vacant = era >= 2001 && era < 2016;
    var wall = era < 1956 ? 0xe2d6ba : era < 1987 ? 0xd8cfc0 : 0xe6dcc4;
    var floor = era < 1956 ? C.woodL : era < 2000 ? 0xb8a888 : 0x8a7a68;
    for (var f = 0; f < 3; f++) {
      var y = f * fh;
      B.box(floor, 0, y - 0.06, d / 2, w, 0.12, d);
      B.box(C.cream, 0, y + fh, d / 2, w, 0.12, d);
      B.box(wall, -w / 2, y + fh / 2, d / 2, 0.3, fh, d);
      B.box(wall, w / 2, y + fh / 2, d / 2, 0.3, fh, d);
      B.box(wall, 0, y + fh / 2, d, w, fh, 0.3);
      if (f === 0) { B.box(wall, -8.6, fh / 2, 0, 12.8, fh, 0.3);
        B.box(wall, 8.6, fh / 2, 0, 12.8, fh, 0.3);
        B.box(wall, 0, fh - 0.6, 0, 4.4, 1.2, 0.3); }
      else B.box(wall, 0, y + fh / 2, 0, w, fh, 0.3);
      columns(B, [-10, -5, 5, 10], 14, fh, C.cream, 0.28, y);
      pendants(B, [-9, 0, 9], 18, y + fh, era < 1945 ? 1930 : era);
      pendants(B, [-9, 0, 9], 38, y + fh, era < 1945 ? 1930 : era);
      if (store) {
        var goods = [0x9a4a4a, 0x4a6a8a, 0xc4b088, 0x5d7a52, 0xd8d2c2, 0x7a5c7e];
        for (var r = 0; r < 4; r++) {
          shelfRun(B, -10.5, 10 + r * 11, 7, 0, 4, goods);
          shelfRun(B, 10.5, 10 + r * 11, 7, 0, 4, goods);
          counter(B, 0, 12 + r * 11, 8, 0);
        }
        if (f === 2) for (var s = 0; s < 5; s++) { /* furniture dept */
          B.box(0x7a5c42, -9 + s * 4.5, y + 0.45, 30, 2.2, 0.9, 1.0);
          B.box(0x8a6a4e, -9 + s * 4.5, y + 0.95, 30.55, 2.2, 0.9, 0.25);
          table(B, -9 + s * 4.5, 38, 1.8, 1.1);
        }
        B.sign(f === 0 ? "SPERRY'S · COSMETICS" : f === 1 ?
          (era >= 1992 ? 'ATTITUDES SALON · LADIES' : 'LADIES · MILLINERY') :
          (era < 1963 ? 'FURNITURE · OFFICES' : 'FURNITURE'),
          0, y + 3.6, 6, 11, 1.1, 0, '#f4ecd8', '#5c4430');
        if (f === 0) { counter(B, 0, 4.5, 7, 0, C.glass, C.woodD);
          chair(B, -4, 50, 0); chair(B, 0, 50, 0); chair(B, 4, 50, 0); }
        if (f === 2 && era < 1963) for (var of = 0; of < 6; of++) {
          B.box(wall, -12.5 + of * 5, y + 1.9, 47, 0.18, 3.8, 9);
          table(B, -10 + of * 5, 47, 2.0, 1.0, C.woodD); }
      }
      if (movie) {
        for (var t = 0; t < (f === 1 ? 0 : 4); t++) {
          var tx = -11 + t * 7.3;
          B.box(0x2c2c34, tx, y + 2.0, 34, 6.4, 4.0, 0.3);
          B.box(0xd8e2e8, tx, y + 2.2, 33.8, 5.2, 2.4, 0.08, 0, 0, 0, 0x445058);
          for (var sr = 0; sr < 4; sr++)
            benchRow(B, tx, 26 - sr * 1.6, 5.4, 0, C.red, y + sr * 0.28);
        }
        if (f === 1) { /* Second Floor Dinnerhouse */
          for (var tb = 0; tb < 8; tb++) {
            table(B, -10 + (tb % 4) * 6.5, 14 + Math.floor(tb / 4) * 12, 1.6, 1.6, C.woodD);
            chair(B, -10 + (tb % 4) * 6.5, 12.8 + Math.floor(tb / 4) * 12, 0);
            chair(B, -10 + (tb % 4) * 6.5, 15.2 + Math.floor(tb / 4) * 12, Math.PI);
          }
          counter(B, 0, 44, 14, 0, C.woodL, C.woodD);
          B.sign('SECOND FLOOR DINNERHOUSE', 0, y + 3.6, 8, 12, 1.1, 0);
        }
        if (f === 0) { counter(B, 0, 10, 10, 0, C.red, C.black);
          B.sign("SPERRY'S MOVIEHOUSE", 0, 3.7, 5, 11, 1.2, 0, '#ffd98a', '#402020'); }
      }
      if (vacant) for (var v = 0; v < 6; v++)
        B.box(0xa89880, -10 + v * 4, y + 0.5, 20 + (v % 3) * 10, 1.6, 1.0, 1.2);
    }
    /* operator elevator with mesh gate (documented charm, to 2000) */
    B.box(C.iron, 12.6, 4.4, 6, 2.6, 8.8, 2.6);
    B.box(C.brass, 12.6, 1.5, 4.65, 1.8, 3.0, 0.08);
    for (var gi = 0; gi < 7; gi++)
      B.box(C.iron, 11.85 + gi * 0.25, 1.5, 4.6, 0.04, 3.0, 0.04);
    B.sign('ELEVATOR', 12.6, 3.4, 4.55, 2.2, 0.5, Math.PI);
    /* basement self-serve grocery (1923, unusual for time) */
    B.box(0x9a8c74, 0, -3.4, d / 2, w, 0.12, d);
    B.box(wall, -w / 2, -1.7, d / 2, 0.3, 3.4, d);
    B.box(wall, w / 2, -1.7, d / 2, 0.3, 3.4, d);
    B.box(wall, 0, -1.7, d, w, 3.4, 0.3);
    if (era < 1935) for (var gr = 0; gr < 4; gr++)
      shelfRun(B, -9 + gr * 6, 24, 5, 0, 3, [0xc46a3a, 0x8aa04a, 0xd8c078]);
    else if (store) { for (var gr2 = 0; gr2 < 4; gr2++)
        shelfRun(B, -9 + gr2 * 6, 24, 5, 0, 3,
          [0xd84a4a, 0x4a8ac4, 0xf2d24a, 0x5da85d]);
      B.sign('TOYS · SPORTING GOODS · HARDWARE', 0, -0.7, 14, 14, 0.9, 0); }
    if (era >= 2016) { for (var pin = 0; pin < 6; pin++) {
        B.box(0x2c2c4a, -10 + pin * 4, -2.75, 26, 1.5, 1.3, 2.4, 0, -0.18);
        B.box(C.glow, -10 + pin * 4, -2.35, 25.2, 1.3, 0.7, 0.1, 0, -0.18, 0, 0x66552a); }
      B.sign('ARCADEHOUSE', 0, -0.7, 14, 9, 0.9, 0, '#ffd98a', '#2c2c4a'); }
    var st = stairs(B, -13, 4, 2.2, fh, 7, 1);
    var st2 = stairs(B, -13, 14, 2.2, fh, 7, 1);
    st2.y0 = fh; st2.y1 = fh * 2;
    var stb = stairs(B, 13, 12, 2.0, 3.4, 6, -1);
    stb.y0 = -3.4; stb.y1 = 0;
    return finish(B, { key: 'sperrys', name: "Sperry's", eraYear: era,
      bounds: { x0: -14.6, x1: 14.6, z0: 0.4, z1: 55.6 },
      floors: [-3.4, 0, fh, fh * 2], stairZones: [st, st2, stb],
      label: movie ? "Sperry's Moviehouse, " + era + ' — 12 boutique theatres, Second Floor Dinnerhouse; old elevator doors kept as restaurant wall (documented).'
        : store ? "Sperry's department store, " + era + ' — 63,380 sq ft, 4 floors incl. basement grocery; operator elevator; furniture 3rd floor (documented plan, fittings estimated).'
        : "Sperry's building, " + era + ' — between uses (estimated).',
      rooms: [
        { label: 'Main sales floor', confidence: 'bracketed' },
        { label: 'Second floor departments / dinnerhouse', confidence: 'bracketed' },
        { label: 'Third floor furniture / theatres', confidence: 'bracketed' },
        { label: 'Basement grocery (1923)', confidence: 'documented' },
        { label: 'Operator elevator', confidence: 'documented' }] });
  }

  function buildMcMorran(era) {
    var B = new Batch(), w = 64, d = 58;
    /* lobby east (+z entry), arena west, theatre south */
    shell(B, w, d, 9, 0xd8c8ae, 0x9a8c7c, 0xe8e0cc);
    windows(B, w, d, 9, 8, 'back');
    pendants(B, [-18, 0, 18], 8, 9, era);
    counter(B, 0, 6, 12, 0, C.woodL, C.woodD);          /* box office */
    B.sign('McMORRAN PLACE', 0, 4.6, 3, 12, 1.3, 0, '#f4ecd8', '#6e3b2c');
    /* arena: ice 85x185ft = 26x56m, boards, glass, seats */
    var ice = era < 2020;
    B.box(ice ? 0xdcecf2 : 0xb08c5e, -14, 0.06, 34, 26, 0.12, 44);
    B.box(C.red, -14, 0.14, 34, 26, 0.04, 0.5);
    B.box(0x33506e, -14, 0.14, 22, 26, 0.04, 0.6);
    B.box(0x33506e, -14, 0.14, 46, 26, 0.04, 0.6);
    B.cyl(0x33506e, -14, 0.15, 34, 4.5, 4.5, 0.04, 20);
    [[-27.2, 34, 0.3, 44], [-0.8, 34, 0.3, 44], [-14, 11.8, 26, 0.3],
     [-14, 56.2, 26, 0.3]].forEach(function (s) {
      B.box(C.white, s[0], 0.55, s[1], s[2], 1.1, s[3]);
      B.box(C.glass, s[0], 1.9, s[1], s[2] === 0.3 ? 0.06 : s[2], 1.6,
        s[3] === 0.3 ? 0.06 : s[3], 0, 0, 0, 0x2c3a42);
    });
    var seatCol = era < 2020 ? C.wood : 0x33506e; /* wooden -> Palace padded 2020 */
    for (var r = 0; r < 9; r++) {
      benchRow(B, -30.5, 16 + r * 4.4, 3.4, Math.PI / 2, seatCol, r * 0.42);
      benchRow(B, 2.5, 16 + r * 4.4, 3.4, -Math.PI / 2, seatCol, r * 0.42);
    }
    for (var bf = 0; bf < 4; bf++)                       /* triangular baffles */
      B.box(0xcbb894, -14, 8.3, 18 + bf * 10.5, 24, 0.35, 3.6, 0, 0.5);
    B.box(C.iron, -14, 7.6, 34, 4.6, 2.2, 4.6);          /* scoreboard */
    B.box(C.glow, -14, 7.6, 31.65, 4.2, 1.8, 0.08, 0, 0, 0, 0x66552a);
    B.sign('PORT HURON', -14, 7.6, 31.55, 4.2, 1.0, Math.PI, '#ffd98a', '#22242a');
    /* theatre south-east: 1,157 seats, stage, Dow curtain */
    B.box(0x4a3a34, 20, 3.2, 52, 22, 6.4, 0.4);
    B.box(C.red, 20, 3.4, 51.7, 16, 5.6, 0.15);
    B.box(C.woodD, 20, 0.5, 49, 20, 1.0, 5);
    for (var tr = 0; tr < 10; tr++)
      benchRow(B, 20, 44 - tr * 1.7, 17, 0, 0x3f5a44, tr * 0.3);
    B.box(0x8a6a58, 20, 4.4, 30, 20, 0.4, 6);            /* theatre balcony */
    for (var tb2 = 0; tb2 < 4; tb2++)
      benchRow(B, 20, 32 - tb2 * 1.4, 17, 0, 0x3f5a44, 4.6 + tb2 * 0.35);
    B.box(C.black, 20, 0.12, 45.8, 12, 0.24, 2.6);       /* orchestra pit */
    B.sign('McMORRAN THEATRE', 20, 7.6, 51.5, 10, 1.0, Math.PI);
    if (era >= 1964) { /* pavilion 1964 -> SC4 Fieldhouse 2016 */
      if (era < 2016) { B.box(0xdcecf2, 22, 0.06, 16, 18, 0.12, 14);
        B.sign('PAVILION 1964', 22, 3.4, 23.2, 8, 0.9, Math.PI); }
      else { B.box(0xb08c5e, 22, 0.06, 16, 18, 0.12, 14);
        B.box(C.white, 22, 0.14, 16, 15, 0.04, 0.4);
        B.cyl(C.white, 22, 0.15, 16, 1.8, 1.8, 0.04, 16);
        B.sign('SC4 FIELDHOUSE', 22, 3.4, 23.2, 9, 0.9, Math.PI); }
    }
    if (era === 2026) { /* Trump rally 25 Oct 2026 (documented;
        research-trump-port-huron-2026.md): arena full, podium text
        reported, Rogers/James on stage. Placement estimated. */
      B.box(0x2a2e36, -14, 0.55, 14, 20, 1.1, 6);          /* stage */
      B.box(0x1b2a4a, -14, 3.6, 11.2, 20, 6.2, 0.3);       /* backdrop */
      B.sign('MAKE AMERICA GREAT AGAIN!', -14, 5.6, 11.45, 17, 1.4, 0, '#ffffff', '#1b2a4a');
      B.sign('PORT HURON, MICHIGAN', -14, 4.1, 11.45, 13, 1.1, 0, '#ffd98a', '#1b2a4a');
      B.box(0x24304a, -14, 1.85, 15.2, 0.9, 1.5, 0.6);     /* podium */
      B.sign('PORT HURON', -14, 2.0, 15.55, 0.85, 0.35, 0, '#ffffff', '#7a1f1f');
      var rfig = function (x, z, coat, skin, hair, tie, y0) {
        B.cyl(coat, x, (y0 || 0) + 0.8, z, 0.17, 0.23, 0.95, 8);
        B.cyl(skin, x, (y0 || 0) + 1.55, z, 0.14, 0.14, 0.32, 8);
        B.box(hair, x, (y0 || 0) + 1.76, z, 0.28, 0.1, 0.28);
        if (tie) B.box(tie, x, (y0 || 0) + 1.15, z + 0.2, 0.07, 0.5, 0.03); };
      rfig(-14, 14.4, 0x1c2436, 0xe8b98a, 0xd8c26a, 0xc0272d, 1.1); /* Trump */
      rfig(-17.5, 14.2, 0x2a2e36, 0xe8c39a, 0x555555, 0x2a4a8a, 1.1); /* Rogers */
      rfig(-10.5, 14.2, 0x24304a, 0x8a5a3a, 0x1a1a1a, 0xc0272d, 1.1); /* James */
      [[-22, 12], [-6, 12]].forEach(function (fp) {          /* flags */
        B.cyl(0x9aa0a6, fp[0], 4, fp[1], 0.05, 0.05, 8, 8);
        for (var fi = 0; fi < 7; fi++)
          B.box(fi % 2 ? 0xffffff : 0xb22234, fp[0] + 1.1, 7.4 - fi * 0.17, fp[1], 2.2, 0.17, 0.02);
        B.box(0x3c3b6e, fp[0] + 0.55, 7.12, fp[1] + 0.02, 1.1, 0.62, 0.02); });
      var pal = [0x2a3a5e, 0x6e2a2a, 0x3a3a3a, 0x5e4a2a, 0x2a5e46, 0x8a2a3a];
      var sd = 20261025;
      var rnd = function () { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      for (var cr = 0; cr < 14; cr++) for (var cc = 0; cc < 18; cc++) {
        if (rnd() < 0.1) continue;
        rfig(-23 + cc * 1.05 + (rnd() - 0.5) * 0.4,
             20 + cr * 1.9 + (rnd() - 0.5) * 0.5,
             pal[(rnd() * pal.length) | 0], 0xc9a186, 0x3a2c1c, null, 0); }
    }
    return finish(B, { key: 'mcMorran', name: 'McMorran Place', eraYear: era,
      bounds: { x0: -31.6, x1: 31.6, z0: 0.4, z1: 57.6 },
      floors: [0], stairZones: [],
      label: 'McMorran Place, ' + era + ' — Alden B. Dow arena (85×185 ft floor) + 1,157-seat theatre' +
        (era >= 1964 ? ' + 1964 pavilion' : '') +
        (era >= 2020 ? '; padded Palace of Auburn Hills seats' : '; original wooden seats') +
        (era === 2026 ? '; Trump rally 25 Oct 2026 (documented)' : '') +
        ' (documented capacities, layout estimated).',
      rooms: [
        { label: 'Arena bowl + ice', confidence: 'bracketed' },
        { label: 'Theatre auditorium', confidence: 'bracketed' },
        { label: 'Lobby / box office', confidence: 'estimated' },
        { label: 'Pavilion (1964+)', confidence: 'documented' }] });
  }

  function buildCarnegie(era) {
    var B = new Batch(), w = 24, d = 30, lib = era < 1968;
    shell(B, w, d, 5.2, 0xe6dcc2, C.woodL, 0xefe6d0);
    windows(B, w, d, 5.2, 5, 'left'); windows(B, w, d, 5.2, 5, 'right');
    /* circular delivery room, Doric columns, rotunda */
    B.cyl(C.marble, 0, 0.04, 10, 5.2, 5.2, 0.08, 20);
    B.cyl(0x8a6a4a, 0, 0.1, 10, 5.45, 5.45, 0.05, 20);   /* mosaic ring */
    if (era >= 2017) B.cyl(0x1e2c4a, 0, 5.62, 10, 4.4, 4.4, 0.12, 20);
    if (era >= 1972 && era < 2015) {                      /* carpeted walls */
      B.box(0x9a7a5c, -11.7, 2.6, 15, 0.18, 5.2, 26);
      B.box(0x9a7a5c, 11.7, 2.6, 15, 0.18, 5.2, 26); }
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      B.cyl(C.cream, Math.cos(a) * 4.6, 2.6, 10 + Math.sin(a) * 4.6,
        0.26, 0.3, 5.2, 10);
    }
    B.cyl(C.cream, 0, 5.0, 10, 5.0, 5.0, 0.35, 20);
    B.cyl(C.glass, 0, 5.35, 10, 3.4, 4.2, 0.5, 16, 0, 0, 0, 0x3a4a52);
    if (lib) {
      counter(B, 0, 10, 6, 0, C.woodL, C.woodD);       /* delivery desk */
      B.sign('DELIVERY', 0, 3.4, 7.2, 4.5, 0.8, Math.PI);
      [-7.5, 7.5].forEach(function (x) {               /* reading rooms */
        for (var t = 0; t < 3; t++) {
          table(B, x, 8 + t * 6, 3.4, 1.5, C.woodD);
          chair(B, x - 1, 7 + t * 6, 0); chair(B, x + 1, 7 + t * 6, 0);
          chair(B, x - 1, 9 + t * 6, Math.PI); chair(B, x + 1, 9 + t * 6, Math.PI);
          B.cyl(C.green, x, 1.15, 8 + t * 6, 0.16, 0.24, 0.3, 8, 0, 0, 0, 0x2c4428);
        }
        shelfRun(B, x + (x < 0 ? -3.6 : 3.6), 14, 16, Math.PI / 2, 5,
          [0x7e2f2c, 0x44584a, 0x33506e, 0x8a6a48, 0x5c4430]);
      });
      B.sign('READING ROOM', -7.5, 4.2, 4, 6, 0.9, 0);
      B.sign('READING ROOM', 7.5, 4.2, 4, 6, 0.9, 0);
    } else {
      /* museum galleries, marine models, glass mezzanine stacks area */
      [-7.5, 7.5].forEach(function (x) {
        for (var c = 0; c < 4; c++) {
          B.box(C.white, x, 0.55, 7 + c * 5.5, 3.2, 1.1, 1.4);
          B.box(C.glass, x, 1.45, 7 + c * 5.5, 3.0, 0.7, 1.2, 0, 0, 0, 0x2c3a42);
          B.box(0x33506e, x, 1.35, 7 + c * 5.5, 2.2, 0.28, 0.4); /* ship model */
          B.cyl(C.woodD, x, 1.95, 7 + c * 5.5, 0.03, 0.03, 0.9, 6);
        }
      });
      B.sign('PORT HURON MUSEUM', 0, 4.0, 4.2, 9, 1.0, 0);
      B.sign('MARINE GALLERY', -7.5, 4.2, 4, 6.5, 0.9, 0);
      if (era < 2018) for (var s = 0; s < 8; s++)      /* black stack stanchions */
        B.box(C.black, -4 + (s % 4) * 2.6, 1.6, 22 + Math.floor(s / 4) * 4,
          0.18, 3.2, 0.18);
    }
    /* glass mezzanine + stacks (documented), upper lecture/gallery */
    B.box(C.glass, 0, 3.3, 25, 16, 0.14, 8, 0, 0, 0, 0x3a4a52);
    for (var m = 0; m < 5; m++)
      shelfRun(B, -6 + m * 3, 27.5, 2.6, 0, 4,
        [0x7e2f2c, 0x44584a, 0x8a6a48]);
    B.box(0x8a4a3a, -9.5, 1.1, 26, 1.8, 2.2, 0.5);     /* fireplace, N gallery */
    pendants(B, [-7.5, 7.5], 12, 5.2, era < 1945 ? 1920 : era, 'globe');
    var st = stairs(B, 10.2, 18, 1.8, 3.3, 6, 1);
    return finish(B, { key: 'carnegie', name: 'Carnegie Center', eraYear: era,
      bounds: { x0: -11.6, x1: 11.6, z0: 0.4, z1: 29.6 },
      floors: [0, 3.3], stairZones: [st],
      label: lib ? 'Port Huron Public Library, ' + era + ' — circular delivery room with Doric columns, reading rooms north/south, glass mezzanine stacks (documented plan).'
        : 'Port Huron Museum, Carnegie Center, ' + era + ' — rotunda, mirrored galleries, marine models, glass mezzanine' +
          (era < 2018 ? ', stack stanchions still in' : ', stacks removed 2018') + ' (documented).',
      rooms: [
        { label: 'Circular delivery room / rotunda', confidence: 'documented' },
        { label: lib ? 'Reading rooms' : 'Galleries', confidence: 'documented' },
        { label: 'Glass mezzanine + stacks', confidence: 'documented' },
        { label: 'Upper lecture room / art gallery', confidence: 'documented' }] });
  }

  function buildHarrington(era) {
    var B = new Batch(), w = 32, d = 38;
    var hotel = era < 1986, assist = era >= 1986 && era < 2017;
    var heyday = era >= 1896 && era < 1950, decline = era >= 1950 && era < 1986,
        shuttered = era >= 2017;
    shell(B, w, d, 5.6, 0xe8dcc4, 0x7a5c48, 0xefe4cc);
    windows(B, w, d, 5.6, 6, 'left'); windows(B, w, d, 5.6, 6, 'right');
    columns(B, [-9, -3, 3, 9], 10, 5.6, C.marble, 0.34);
    pendants(B, [-6, 6], 12, 5.6, era < 1920 ? 1896 : era);
    counter(B, 0, 14, 9, 0, C.woodL, C.woodD);         /* front desk */
    B.sign(hotel ? 'HARRINGTON HOTEL' : 'HARRINGTON INN', 0, 4.4, 11.5, 10, 1.1, Math.PI);
    for (var i = 0; i < 12; i++) {                     /* key rack */
      B.box(C.brass, -2.2 + (i % 6) * 0.9, 2.6 - Math.floor(i / 6) * 0.7, 15.2,
        0.12, 0.3, 0.06);
    }
    /* dining room east, parlour west */
    for (var t = 0; t < 6; t++) {
      var tx = 9 + (t % 2) * 5, tz = 20 + Math.floor(t / 2) * 6;
      B.cyl(C.white, tx, 0.78, tz, 0.95, 0.95, 0.07, 12);
      B.cyl(C.woodD, tx, 0.38, tz, 0.09, 0.14, 0.76, 8);
      chair(B, tx - 1.25, tz, Math.PI / 2); chair(B, tx + 1.25, tz, -Math.PI / 2);
    }
    B.sign(hotel ? 'DINING ROOM' : 'DINING', 11.5, 4.2, 17, 6, 0.9, 0);
    [-11, -6].forEach(function (x) {
      B.box(0x6e3b3b, x, 0.5, 24, 2.4, 1.0, 1.0);
      B.box(0x7e4545, x, 1.05, 24.55, 2.4, 0.9, 0.25);
      chair(B, x, 27.5, Math.PI, C.woodD);
    });
    B.box(0x8a4a3a, -14.5, 1.15, 24, 0.6, 2.3, 2.2);   /* fireplace */
    if (era >= 1930 && hotel) {                        /* coffee shop */
      counter(B, -9, 6, 8, 0, C.marble, C.green);
      for (var s2 = 0; s2 < 5; s2++)
        B.cyl(C.red, -12 + s2 * 1.6, 0.72, 4.6, 0.3, 0.3, 0.1, 10);
      B.sign('COFFEE SHOP', -9, 3.2, 8.2, 6, 0.8, Math.PI);
    }
    if (assist) B.sign('HARRINGTON INN · ASSISTED LIVING', 0, 3.4, 5, 12, 0.9, 0);
    if (era >= 2017) for (var v = 0; v < 5; v++)
      B.box(0xa89880, -8 + v * 4, 0.6, 30, 1.8, 1.2, 1.4);

    /* heyday grandeur / decline / shuttered dressing (the maintainer 2026-12-25:
       "old hotel should look like a popping hotel in its heyday") */
    if (heyday) {
      B.box(0x7a2e35, 0, 0.04, 12, 12, 0.08, 18);            /* lobby carpet */
      B.box(0xc9a227, 0, 0.09, 12, 12.4, 0.03, 0.35);
      [-13,13].forEach(function(x){                            /* palms */
        B.cyl(C.brass,x,0.45,8,0.42,0.32,0.9,10);
        B.cyl(0x5c4632,x,1.5,8,0.07,0.1,1.4,8);
        for(var fr=0;fr<7;fr++){var a=fr/7*Math.PI*2;
          B.box(0x3d6038,x+Math.cos(a)*0.75,2.45,8+Math.sin(a)*0.75,1.5,0.06,0.34,-a,0,0.45);}
      });
      /* chandelier rings over lobby + ballroom */
      [[0,12],[-11,31]].forEach(function(cp){
        B.cyl(C.brass,cp[0],4.85,cp[1],1.15,1.15,0.1,18);
        for(var gl2=0;gl2<10;gl2++){var a2=gl2/10*Math.PI*2;
          B.cyl(C.glow,cp[0]+Math.cos(a2)*1.15,4.65,cp[1]+Math.sin(a2)*1.15,0.11,0.11,0.24,8,0,0,0,0x77663a);}
      });
      /* guests + staff figures (stylised, era dressing) */
      var fig=function(x,z,coat){B.cyl(coat,x,0.8,z,0.17,0.23,0.95,8);
        B.cyl(0xc9a186,x,1.62,z,0.14,0.14,0.3,8);
        B.cyl(0x222222,x,1.82,z,0.24,0.24,0.05,10);};
      fig(2.2,11,0x6e2430);fig(-2.6,10.4,0x6e2430);fig(0,15.8,0x2c3444);
      fig(-6,20,0x4a2e3a);fig(6.5,22,0x24352c);fig(11,24.5,0x333333);
      fig(-9,29,0x5c4632);fig(-13,33,0x2e4a5c);
      /* luggage by desk, dining table settings, ballroom orchestra */
      B.box(0x6a4a2e,3.6,0.35,13,0.9,0.7,0.45);B.box(0x4a3a5c,3.6,0.9,13,0.7,0.4,0.4);
      for(var dt=0;dt<6;dt++){var dx=9+(dt%2)*5,dz=20+Math.floor(dt/2)*6;
        B.cyl(C.white,dx-0.35,0.84,dz,0.16,0.16,0.03,10);
        B.cyl(C.white,dx+0.35,0.84,dz,0.16,0.16,0.03,10);
        B.cyl(C.glow,dx,1.0,dz,0.05,0.07,0.28,8,0,0,0,0x77663a);}
      B.box(C.woodD,-11,0.35,35.8,7,0.7,1.6);                 /* orchestra stand */
      for(var ms=0;ms<4;ms++){chair(B,-13.5+ms*1.7,34.6,0,C.woodD);
        B.box(0xece2cc,-13.5+ms*1.7,1.25,34.15,0.55,0.7,0.05,0,-0.35);}
      B.sign('BALLROOM · DANCING',-11,4.4,33,8,0.85,0);
    }
    if (decline) {
      B.sign('ROOMS BY WEEK OR MONTH',0,3.2,5,10,0.8,0,'#e8dcc0','#4a3a2c');
      B.box(0x6a6258,0,0.04,12,10,0.08,14);
    }
    if (shuttered) {
      for(var sh=0;sh<6;sh++) B.box(0xb8b0a0,-10+sh*4,0.75,22,2.2,1.5,1.4); /* dust-sheeted furniture */
      B.sign('CLOSED 2017',0,3.4,5,7,0.9,0,'#cbbfa2','#3a342c');
    }
    /* grand open stair, marble treads, tri-globe newels (documented) */
    var st = stairs(B, 0, 17, 3.2, 3.6, 9, 1);
    for (var gl = 0; gl < 3; gl++)
      B.cyl(C.glow, -1.7 + gl * 0.0, 1.55, 16.6, 0.17, 0.17, 0.34, 8, 0, 0, 0, 0x77663a);
    B.cyl(C.glow, 1.7, 1.55, 16.6, 0.17, 0.17, 0.34, 8, 0, 0, 0, 0x77663a);
    B.box(C.marble, 0, 0.1, 16.4, 3.6, 0.2, 1.2);
    B.sign('BALLROOM', -11, 4.4, 33, 6.5, 0.85, 0);
    B.box(0xb08c5e, -11, 0.05, 31, 8, 0.1, 9);           /* dance floor */
    pendants(B, [-11], 31, 5.6, era < 1920 ? 1896 : era);
    return finish(B, { key: 'harrington', name: 'Harrington Inn', eraYear: era,
      bounds: { x0: -15.6, x1: 15.6, z0: 0.4, z1: 37.6 },
      floors: [0, 3.6], stairZones: [st],
      label: 'Harrington ' + (hotel ? 'Hotel' : 'Inn') + ', ' + era +
        ' — 1896 Richardsonian Romanesque, 128 rooms, U-plan light well' +
        (era >= 1930 && hotel ? ', 1930 coffee shop' : '') +
        (assist ? '; assisted-living conversion 1986' : '') +
        (heyday ? '; heyday — social/political hub, Edison 1914, Truman honeymoon 1919' : '') +
        (decline ? '; decline, weekly/monthly rooms by early 1980s' : '') +
        (era >= 2017 ? '; closed 2017, shuttered' : '') + ' (documented shell/history, activity dressing estimated).',
      rooms: [
        { label: 'Lobby + front desk', confidence: 'estimated' },
        { label: 'Dining room', confidence: 'bracketed' },
        { label: 'Coffee shop (1930+)', confidence: 'documented' },
        { label: 'Guest floors (128 rooms)', confidence: 'documented' }] });
  }

  function buildCourthouse(era) {
    var B = new Batch(), w = 56, d = 34, wings = era >= 1982;
    shell(B, w, d, 4.2, 0xe2d8c2, 0xb0a48e, 0xefe8da);
    windows(B, w, d, 4.2, 9, 'back');
    pendants(B, [-16, 0, 16], 10, 4.2, era);
    /* mosaic/mural panels: existence documented, imagery unknown — abstract */
    for (var p = 0; p < 5; p++) {
      B.box([0x4a6a7e, 0x8a6a3a, 0x5d7a62, 0x7e4a3a, 0x3a5a6e][p],
        -20 + p * 10, 2.4, d - 0.35, 6.5, 2.6, 0.12);
      for (var t = 0; t < 6; t++)
        B.box(0xd8c898, -22.5 + p * 10 + t, 1.5 + (t % 3) * 0.8, d - 0.42,
          0.7, 0.6, 0.05);
    }
    B.sign('COUNTY BUILDING', 0, 3.7, 3, 11, 1.0, 0, '#3a3428', '#d8cdb2');
    if (era >= 2002) { /* security screening, bracketed */
      B.box(C.iron, -3, 1.05, 6, 0.25, 2.1, 0.9);
      B.box(C.iron, 3, 1.05, 6, 0.25, 2.1, 0.9);
      B.box(C.iron, 0, 2.2, 6, 6.2, 0.25, 0.9);
      table(B, 6.5, 6, 2.6, 0.9, C.iron);
      B.sign('SECURITY', 0, 2.7, 5.4, 3.4, 0.6, Math.PI);
    }
    /* courtroom east */
    B.box(C.woodD, 19, 0.55, 27, 12, 1.1, 2.2);       /* bench */
    B.box(C.wood, 19, 1.35, 27.6, 12, 0.5, 0.3);
    B.cyl(C.brass, 19, 2.9, 29.5, 0.85, 0.85, 0.1, 16, 0, Math.PI / 2);
    B.sign('ST. CLAIR COUNTY', 19, 4.0, 29.4, 8, 0.8, Math.PI);
    table(B, 15.5, 21, 3.6, 1.2, C.woodD); table(B, 22.5, 21, 3.6, 1.2, C.woodD);
    chair(B, 15.5, 19.8, 0); chair(B, 22.5, 19.8, 0);
    B.box(C.wood, 26.5, 0.6, 23.5, 1.4, 1.2, 7);      /* jury box */
    for (var g = 0; g < 4; g++) benchRow(B, 18, 16.5 - g * 1.7, 13, 0, C.wood);
    B.box(0x33506e, 13.2, 1.6, 28.5, 0.08, 3.2, 0.08);
    B.box(0x9a2a2a, 13.7, 2.9, 28.5, 0.95, 0.55, 0.05);
    /* clerk counter west + offices */
    counter(B, -19, 18, 11, 0, C.woodL, C.woodD);
    B.sign('COUNTY CLERK · 1100', -19, 3.0, 16.8, 8, 0.8, Math.PI);
    for (var o = 0; o < 4; o++) {
      table(B, -23 + o * 5.5, 26, 2.2, 1.1, C.wood);
      B.box(C.iron, -23 + o * 5.5, 0.85, 29.5, 1.6, 1.7, 0.5);
      if (era >= 1985) B.box(C.black, -23 + o * 5.5, 1.25, 26, 0.85, 0.6, 0.08,
        0, 0, 0, 0x2c3a34);
      else if (era >= 1954) B.box(C.black, -23 + o * 5.5, 0.95, 26, 0.6, 0.28, 0.5);
    }
    var st = stairs(B, -26, 4, 2.4, 3.8, 8, 1);
    return finish(B, { key: 'courthouse', name: 'County Building', eraYear: era,
      bounds: { x0: -27.6, x1: 27.6, z0: 0.4, z1: 33.6 },
      floors: [0, 3.8], stairZones: [st],
      label: 'St. Clair County Building, ' + era + ' — 1954 Moderne courthouse' +
        (wings ? ', 1982 wings + third story' : ', original two-story form, no wings') +
        '; interior murals/mosaic documented to exist, imagery unknown — abstract panels (estimated courtroom).',
      rooms: [
        { label: 'Lobby + murals/mosaic', confidence: 'bracketed' },
        { label: 'Courtroom', confidence: 'estimated' },
        { label: 'County Clerk 1100', confidence: 'documented' },
        { label: 'Wings + 3rd story (1982+)', confidence: 'documented' }] });
  }

  function buildEdison(era) {
    var B = new Batch(), w = 22, d = 9, museum = era >= 2001,
        cement = era >= 1925 && era < 2001;
    shell(B, w, d, 3.9, museum ? 0xd8e0c8 : 0xe2d4b8, C.woodL, 0xefe4cc);
    windows(B, w, d, 3.9, 7, 'back');
    if (museum) {
      B.sign('THOMAS EDISON DEPOT MUSEUM', 0, 3.3, 1.2, 11, 0.9, 0);
      /* schoolroom diorama */
      table(B, -8.5, 5.5, 2.6, 1.1, C.woodD);
      for (var s = 0; s < 3; s++) { table(B, -9.5 + s * 1.8, 3.2, 1.2, 0.7); }
      B.box(C.black, -8.5, 2.1, 7.8, 3.6, 1.5, 0.1);
      B.sign('SCHOOLROOM', -8.5, 3.1, 7.7, 3.6, 0.6, Math.PI);
      /* telegraph + printing */
      table(B, -3, 6.5, 2.4, 1.0, C.woodD);
      B.box(C.brass, -3, 1.0, 6.5, 0.5, 0.18, 0.35);
      B.box(C.iron, 0.5, 0.8, 6.8, 1.3, 1.6, 0.9);    /* press */
      B.cyl(C.iron, 0.5, 1.85, 6.8, 0.4, 0.4, 0.18, 12, 0, 0, Math.PI / 2);
      B.sign('TELEGRAPH · PRINTING', -1.2, 3.1, 7.7, 6, 0.6, Math.PI);
      /* inventor era: phonograph horn, big bulb, panels */
      B.cyl(C.brass, 4.5, 1.7, 6.5, 0.65, 0.14, 1.1, 12, 0, 0, Math.PI / 2.4);
      B.box(C.woodD, 4.5, 0.8, 6.5, 0.9, 0.8, 0.9);
      B.cyl(C.glow, 7.5, 1.9, 6.5, 0.42, 0.42, 0.95, 12, 0, 0, 0, 0x8a7430);
      B.box(C.iron, 7.5, 0.65, 6.5, 0.8, 1.3, 0.8);
      ['PHONOGRAPH 1877', 'ILLUMINATION 1879-82', 'ELECTRIC PEN'].forEach(
        function (t, i) { B.sign(t, 3.4 + i * 3.4, 3.1, 7.7, 3.2, 0.55, Math.PI); });
      /* model train circling upper perimeter */
      B.box(C.woodD, 0, 3.35, 8.4, 21, 0.1, 0.5);
      B.box(C.woodD, 0, 3.35, 0.6, 21, 0.1, 0.5);
      B.box(0x2c3a34, -6, 3.62, 8.4, 1.5, 0.45, 0.4);
      B.box(C.red, -4.2, 3.58, 8.4, 1.2, 0.38, 0.4);
      counter(B, 9.3, 2.5, 3.6, 0, C.woodL, C.woodD);  /* gift shop */
      shelfRun(B, 9.3, 0.9, 3.6, 0, 3, [0xc46a3a, 0x33506e, 0xd8c078]);
    } else if (cement) {
      B.sign('PEERLESS CEMENT CO.', 0, 3.2, 1.2, 8, 0.9, 0);
      for (var o = 0; o < 4; o++) {
        table(B, -7.5 + o * 5, 5, 2.4, 1.2, C.woodD);
        chair(B, -7.5 + o * 5, 3.9, 0);
        B.box(C.iron, -7.5 + o * 5, 0.85, 7.6, 1.7, 1.7, 0.5);
      }
    } else {
      /* working depot 1858-1907: waiting benches, ticket grille, stove */
      for (var b = 0; b < 4; b++) benchRow(B, -7 + b * 3.4, 3.2, 2.8, 0, C.wood);
      counter(B, 6.5, 6.8, 6, 0, C.woodL, C.woodD);
      for (var gi = 0; gi < 9; gi++)
        B.box(C.iron, 4.2 + gi * 0.55, 2.0, 6.8, 0.05, 1.1, 0.05);
      B.sign('TICKETS · GRAND TRUNK RAILWAY', 6.5, 3.2, 7.7, 8, 0.7, Math.PI);
      B.cyl(C.iron, 0, 0.65, 5.8, 0.42, 0.5, 1.3, 10);
      B.cyl(C.iron, 0, 2.6, 5.8, 0.14, 0.14, 2.6, 8);
      B.box(C.glow, 0, 0.65, 5.28, 0.4, 0.4, 0.06, 0, 0, 0, 0x7a4a20);
      for (var tr = 0; tr < 5; tr++)
        B.box(0x8a6a48, -9.5, 0.45 + (tr % 2) * 0.75, 7.2, 1.5, 0.7, 0.7);
      pendants(B, [-6, 6], 4.5, 3.9, era);
    }
    return finish(B, { key: 'edisonDepot', name: 'Edison Depot', eraYear: era,
      bounds: { x0: -10.6, x1: 10.6, z0: 0.4, z1: 8.6 },
      floors: [0], stairZones: [],
      label: museum ? 'Thomas Edison Depot Museum, ' + era + ' — schoolroom, telegraph/printing, phonograph + 5000W bulb, model train overhead (documented exhibits).'
        : cement ? 'Peerless Cement offices in the 1858 depot, ' + era + ' (use documented, layout estimated).'
        : 'Fort Gratiot depot, ' + era + ' — Edison news butcher 1859-63; waiting room/ticket grille by depot type (bracketed, no local plan found).',
      rooms: [
        { label: museum ? 'Exhibit sequence' : 'Waiting room', confidence: museum ? 'documented' : 'bracketed' },
        { label: 'Baggage car lab (outside spur)', confidence: 'documented' }] });
  }

  function buildLightship(era) {
    var B = new Batch(), w = 7.0, d = 27, diesel = era >= 1948,
        museum = era >= 1972;
    /* hull interior: cork-lined bulkheads, low overhead */
    shell(B, w, d, 2.5, 0xd8d2c0, 0x6a6e72, 0xcac2ae);
    /* windlass room forward (z small) */
    B.cyl(C.iron, 0, 0.75, 3.2, 0.85, 0.95, 1.5, 12);
    B.cyl(C.iron, 0, 1.35, 3.2, 0.3, 0.3, 1.9, 8, 0, 0, Math.PI / 2);
    B.sign('WINDLASS ROOM', 0, 2.25, 1.0, 4.2, 0.55, 0);
    B.box(C.woodD, -2.6, 0.5, 5.2, 1.4, 1.0, 0.8);    /* armory locker */
    /* crew quarters: hammocks pre-1948, bunks after */
    for (var i = 0; i < 4; i++) {
      var x = i % 2 ? 2.7 : -2.7, z = 7.5 + Math.floor(i / 2) * 2.6;
      if (!diesel) {
        B.box(0xb8a888, x, 1.15, z, 1.15, 0.14, 2.3, 0, 0, i % 2 ? 0.1 : -0.1);
        B.box(C.woodD, x, 1.32, z - 1.2, 0.05, 0.05, 0.5, 0, 0.5);
        B.box(C.woodD, x, 1.32, z + 1.2, 0.05, 0.05, 0.5, 0, -0.5);
      } else {
        B.box(C.iron, x, 0.55, z, 1.15, 0.12, 2.3);
        B.box(0x8a9a8e, x, 0.68, z, 1.05, 0.16, 2.2);
        B.box(C.white, x, 0.8, z - 0.85, 0.7, 0.14, 0.45);
        B.box(C.iron, x, 1.75, z, 1.15, 0.12, 2.3);
        B.box(0x8a9a8e, x, 1.88, z, 1.05, 0.16, 2.2);
      }
      B.box(0x5d6b62, x * 1.12, 0.95, z + 1.45, 0.75, 1.9, 0.45); /* locker */
    }
    B.sign("CREW'S QUARTERS", 0, 2.25, 6.2, 4.6, 0.55, 0);
    if (museum) { /* Gullickson memorial bunk, museum layer */
      B.box(0x33506e, 2.7, 0.85, 7.5, 0.9, 0.06, 1.4);
      B.sign('SN R. GULLICKSON · 1958', 2.7, 1.6, 6.2, 2.4, 0.4, Math.PI);
    }
    /* galley + mess */
    B.box(C.iron, -2.9, 0.55, 14.5, 1.1, 1.1, 2.4);
    B.box(diesel ? C.white : C.black, -2.9, 1.18, 14.5, 1.0, 0.12, 2.2);
    if (!diesel) B.cyl(C.iron, -2.9, 1.9, 15.3, 0.16, 0.16, 1.6, 8);
    B.box(0xb8bcc0, 2.9, 0.5, 14.5, 1.0, 1.0, 3.2);   /* stainless counter */
    B.sign('GALLEY', -1.6, 2.25, 12.8, 2.6, 0.55, 0);
    table(B, 0, 17.8, 3.4, 1.2, diesel ? 0xb8bcc0 : C.wood);
    chair(B, -1.2, 16.9, 0); chair(B, 1.2, 16.9, 0);
    chair(B, -1.2, 18.7, Math.PI); chair(B, 1.2, 18.7, Math.PI);
    B.sign('MESS DECK', 0, 2.25, 16.2, 3.6, 0.55, 0);
    /* engine room aft, ladder down implied by casing */
    if (!diesel) {
      B.cyl(C.iron, -1.4, 1.15, 22.5, 1.05, 1.05, 3.6, 14, 0, Math.PI / 2);
      B.box(C.black, 2.2, 0.6, 22.5, 1.8, 1.2, 3.4);  /* coal */
      B.cyl(C.brass, 1.2, 1.0, 20.8, 0.3, 0.36, 2.0, 10);
      B.sign('BOILER ROOM · COAL', 0, 2.25, 20.2, 5.2, 0.55, 0);
    } else {
      [-1.7, 1.7].forEach(function (x) {               /* twin GM 6-71 */
        B.box(0x4a6a52, x, 0.75, 22.8, 1.5, 1.5, 3.4);
        B.box(C.iron, x, 1.62, 22.8, 1.2, 0.25, 3.0);
      });
      B.cyl(C.white, -2.8, 1.0, 25.6, 0.55, 0.55, 2.0, 12);
      B.cyl(C.white, 2.8, 1.0, 25.6, 0.55, 0.55, 2.0, 12);
      B.box(0x9a2a2a, 0, 0.55, 25.8, 0.9, 1.1, 0.9);  /* fire pump */
      B.sign('ENGINE ROOM · DIESEL-ELECTRIC 1948', 0, 2.25, 20.2, 6.4, 0.55, 0);
    }
    /* wardroom aft */
    table(B, 0, 24.2, 2.6, 1.1, C.woodD);
    B.box(C.wood, 0, 0.86, 24.2, 2.7, 0.07, 1.2);     /* fiddleboard table */
    if (museum) {
      B.cyl(C.glass, 0, 1.7, 24.2, 0.42, 0.5, 0.8, 12, 0, 0, 0, 0x77663a);
      B.sign('WARDROOM · 375mm LENS', 0, 2.3, 26.4, 5.4, 0.55, Math.PI);
    } else B.sign('WARDROOM', 0, 2.3, 26.4, 3.6, 0.55, Math.PI);
    pendants(B, [0], 9, 2.5, diesel ? 1960 : 1890);
    pendants(B, [0], 17, 2.5, diesel ? 1960 : 1890);
    return finish(B, { key: 'huronLightship', name: 'Huron Lightship',
      eraYear: era, bounds: { x0: -3.3, x1: 3.3, z0: 0.4, z1: 26.6 },
      floors: [0], stairZones: [], spawn: { x: 0, z: 2.0, y: 0 },
      label: 'Huron Lightship below deck, ' + era + ' — ' +
        (diesel ? 'diesel-electric, electric galley, bunks' :
          'coal boiler, hammocks, oil lamps, coal stove') +
        '; cork-lined bulkheads, windlass→crew→galley/mess→engine→wardroom (documented NHL + museum tours).',
      rooms: [
        { label: 'Windlass room', confidence: 'documented' },
        { label: "Crew's quarters", confidence: 'documented' },
        { label: 'Galley + mess deck', confidence: 'documented' },
        { label: 'Engine room', confidence: 'documented' },
        { label: 'Wardroom', confidence: 'documented' }] });
  }

  function buildFortGratiot(era) {
    var B = new Batch(), w = 14, d = 11, duplex = era >= 1874;
    shell(B, w, d, 3.1, 0xe8dcc2, C.woodL, 0xefe4cc);
    windows(B, w, d, 3.1, 4, 'back'); windows(B, w, d, 3.1, 3, 'left');
    /* kitchen west (woodshed conversion), parlor east, living centre */
    B.cyl(C.iron, -5.2, 0.6, 8.6, 0.55, 0.65, 1.2, 10);
    B.cyl(C.iron, -5.2, 2.2, 8.6, 0.15, 0.15, 2.0, 8);
    B.cyl(C.iron, -5.6, 1.35, 8.4, 0.2, 0.24, 0.3, 8); /* kettle */
    B.cyl(C.iron, -4.8, 1.35, 8.8, 0.2, 0.24, 0.3, 8);
    table(B, -4.2, 5.5, 2.2, 1.2, C.wood);
    shelfRun(B, -6.4, 3.5, 4.5, Math.PI / 2, 3, [0xd8d2c2, 0xb8a888]);
    B.sign('KITCHEN', -4.5, 2.7, 2.2, 3.4, 0.6, 0);
    table(B, 0.5, 6.5, 3.2, 1.4, C.woodD);             /* dining */
    chair(B, -0.5, 5.5, 0); chair(B, 1.5, 5.5, 0);
    chair(B, -0.5, 7.5, Math.PI); chair(B, 1.5, 7.5, Math.PI);
    B.box(0x6e3b3b, 4.8, 0.5, 8.8, 2.6, 1.0, 1.05);   /* parlor sofa */
    B.box(0x7e4545, 4.8, 1.05, 9.35, 2.6, 0.9, 0.25);
    chair(B, 3.2, 6.2, -0.6, C.woodD); chair(B, 6.4, 6.2, 0.6, C.woodD);
    B.box(0x8a4a3a, 6.6, 1.1, 8.8, 0.55, 2.2, 1.9);   /* fireplace */
    B.sign('PARLOUR', 4.8, 2.7, 4.6, 3.4, 0.6, 0);
    /* lamp-room gear corner: oil cans, lens cloth, log desk */
    table(B, -1.5, 2.6, 1.8, 0.9, C.woodD);
    B.cyl(C.brass, -2.1, 1.05, 2.6, 0.14, 0.18, 0.5, 8);
    B.cyl(C.brass, -1.6, 1.05, 2.6, 0.14, 0.18, 0.5, 8);
    B.box(C.paper, -0.9, 0.82, 2.6, 0.7, 0.05, 0.5);
    B.sign(era < 1927 ? 'LAMP OIL · LOG' : 'KEEPER LOG', -1.5, 2.2, 1.6, 3.6, 0.55, 0);
    pendants(B, [-4, 3], 6, 3.1, era < 1927 ? 1890 : era);
    var st = stairs(B, 6.2, 1.2, 1.6, 3.1, 5.5, 1);   /* to bedrooms */
    return finish(B, { key: 'fortGratiotLight', name: 'Keeper duplex',
      eraYear: era, bounds: { x0: -6.7, x1: 6.7, z0: 0.4, z1: 10.6 },
      floors: [0, 3.1], stairZones: [st],
      label: (duplex ? 'Keeper duplex (1874), ' : 'Keeper dwelling, ') + era +
        ' — living/kitchen/parlour per unit, 1930s restoration target; ' +
        (era < 1896 ? 'no indoor plumbing yet (city water 1896)' :
          'city water 1896, sewer 1898') + ' (documented ground floor, bedrooms estimated).',
      rooms: [
        { label: 'Kitchen + pantry', confidence: 'documented' },
        { label: 'Parlour', confidence: 'documented' },
        { label: 'Living / dining', confidence: 'documented' },
        { label: 'Upstairs bedrooms', confidence: 'estimated' },
        { label: 'Tower: 94 iron steps, watch + lamp room', confidence: 'documented' }] });
  }

  function buildFederal(era) {
    var B = new Batch(), w = 42, d = 20;
    var postal = era < 1959 || era >= 2008, restored = era >= 2008;
    shell(B, w, d, 5.4, 0xe6dcc0, 0xd8d4c8, 0xefe6d2);
    /* black-and-white marble floor */
    for (var fx = 0; fx < 14; fx++) for (var fz = 0; fz < 6; fz++)
      if ((fx + fz) % 2) B.box(0x2c2c30, -19.5 + fx * 3, 0.02, 2.5 + fz * 3,
        2.9, 0.04, 2.9);
    columns(B, [-16, -8, 0, 8, 16], 7, 5.2, C.iron, 0.3); /* cast-iron columns */
    pendants(B, [-12, 0, 12], 5, 5.4, era < 1920 ? 1890 : era);
    if (postal) {
      /* mahogany postal wall full length north side */
      B.box(0x5c3a28, 0, 2.0, 12.5, 36, 4.0, 0.45);
      for (var i = 0; i < 10; i++) {
        B.box(C.brass, -16.2 + i * 3.6, 2.5, 12.2, 2.2, 1.3, 0.1);
        for (var b = 0; b < 6; b++)
          B.box(C.woodD, -17 + i * 3.6 + b * 0.34, 1.35, 12.2, 0.28, 0.42, 0.08);
      }
      B.sign(restored ? 'POSTAL LOBBY · RESTORED 2008' : 'UNITED STATES POST OFFICE',
        0, 4.55, 12.15, 14, 0.95, Math.PI, '#f4ecd8', '#4a2f20');
      counter(B, -12, 10.2, 8, 0, C.marble, 0x5c3a28);
      B.sign('CUSTOMS', -12, 3.1, 9.2, 4.5, 0.7, Math.PI);
    } else {
      for (var o = 0; o < 5; o++) {
        table(B, -16 + o * 8, 12, 3.2, 1.4, 0x9aa0a4);
        chair(B, -16 + o * 8, 10.8, 0, C.iron);
        B.box(C.iron, -16 + o * 8, 0.9, 15.5, 2.0, 1.8, 0.55);
      }
      B.sign('SOCIAL SECURITY ADMINISTRATION', 0, 4.3, 14, 14, 0.9, Math.PI);
      B.box(0xb8bcc0, 0, 3.6, 10, 34, 0.18, 8);       /* dropped ceiling */
    }
    /* cast-iron staircase east, red marble fireplace */
    var st = stairs(B, 18.8, 3, 2.2, 4.6, 9, 1);
    B.box(0x7e3a34, -19.8, 1.25, 16, 0.7, 2.5, 2.4);
    B.box(C.black, -19.35, 0.75, 16, 0.15, 1.1, 1.3);
    B.sign('526 WATER ST · 1877', 0, 4.8, 1.4, 9, 0.85, 0);
    return finish(B, { key: 'federal', name: 'Federal Building', eraYear: era,
      bounds: { x0: -20.6, x1: 20.6, z0: 0.4, z1: 19.6 },
      floors: [0, 4.6], stairZones: [st],
      label: 'Federal Building, 526 Water St, ' + era + ' — ' +
        (restored ? 'postal lobby restored 2008: 17-ft plaster ceiling, cast-iron columns, mahogany postal wall'
          : postal ? 'original postal lobby full length of north facade, gas chandeliers, red-marble fireplaces'
          : 'postal lobby removed 1959-60, Social Security offices') +
        ' (documented GSA/SAH; screen layout estimated). Court 2nd floor since 1878.',
      rooms: [
        { label: 'Postal lobby', confidence: 'documented' },
        { label: 'Cast-iron staircase', confidence: 'documented' },
        { label: 'Courtroom 2nd floor (1878+)', confidence: 'bracketed' },
        { label: 'Customs / bonded warehouse', confidence: 'bracketed' }] });
  }

  function buildImperial(era) {
    var B = new Batch(), w = 24, d = 42, live = era >= 1996,
        dark = era >= 1988 && era < 1996;
    shell(B, w, d, 8.5, 0x8a6a58, 0x6e3b3b, 0xd8c8a8);
    /* Art Deco foyer: stepped pilasters, sunburst, ticket booth */
    [-9, -5, 5, 9].forEach(function (x) {
      B.box(0xc4a878, x, 3.4, 5, 1.1, 6.8, 0.7);
      B.box(0xa8885c, x, 7.1, 5, 1.5, 0.7, 0.9);
    });
    B.cyl(C.brass, 0, 6.4, 4.6, 1.7, 1.7, 0.16, 18, 0, Math.PI / 2);
    for (var i = 0; i < 9; i++) {
      var a = (i / 8 - 0.5) * Math.PI;
      B.box(C.brass, Math.sin(a) * 2.3, 6.4 + Math.cos(a) * 1.4, 4.55,
        0.14, 1.5, 0.1, 0, 0, -a);
    }
    counter(B, 0, 3.2, 4.4, 0, C.marble, 0x4a3428);
    B.sign(live ? 'IMPERIAL THEATRE' : 'CAPITOL', 0, 5.2, 2.2, 9, 1.1, 0,
      '#ffd98a', '#40281c');
    if (live) { /* Capitol bar / Lawton Gallery main, Nova Room balcony */
      counter(B, -8.5, 8, 6, Math.PI / 2, C.woodL, C.woodD);
      B.sign('CAPITOL BAR', -10.8, 3.4, 8, 5, 0.8, Math.PI / 2);
      for (var p = 0; p < 4; p++)
        B.box([0x9a4a4a, 0x4a6a8a, 0xc4b088, 0x5d7a52][p], 11.7, 2.6,
          5 + p * 3.4, 0.1, 1.7, 2.4);
      B.sign('R.W. LAWTON GALLERY', 11.6, 4.4, 10, 6, 0.8, -Math.PI / 2);
    }
    /* auditorium: raked seats 600ish, balcony, stage/screen */
    for (var r = 0; r < 14; r++)
      benchRow(B, 0, 30 - r * 1.35, 17, 0, dark ? 0x5a4a42 : 0x7e2f2c, r * 0.22);
    B.box(0x8a6a58, 0, 4.6, 13.5, 20, 0.4, 7);        /* balcony slab */
    for (var br = 0; br < 5; br++)
      benchRow(B, 0, 16 - br * 1.3, 16, 0, 0x7e2f2c, 4.8 + br * 0.35);
    if (live) {
      B.box(C.woodD, 0, 0.7, 37.5, 19, 1.4, 7);       /* stage */
      B.box(0x5c2c2c, -8.6, 4.2, 40.5, 2.2, 7.5, 0.3);
      B.box(0x5c2c2c, 8.6, 4.2, 40.5, 2.2, 7.5, 0.3);
      B.box(0x2c2c34, 0, 4.4, 41.2, 15, 7.4, 0.3);
      B.sign('THEATRE SARNIA · 1927', 0, 8.1, 40.8, 9, 0.9, Math.PI);
    } else {
      B.box(0xe8e4da, 0, 4.3, 40.8, 13, 5.6, 0.18, 0, 0, 0, dark ? 0 : 0x555850);
      B.box(0x5c2c2c, -8.2, 4.2, 40.5, 2.6, 7.5, 0.3);
      B.box(0x5c2c2c, 8.2, 4.2, 40.5, 2.6, 7.5, 0.3);
      if (!dark) B.sign('FEATURE PRESENTATION', 0, 4.3, 40.55, 9, 1.0, Math.PI,
        '#3a3428', '#e8e4da');
    }
    /* heritage-protected ceiling cove, cornice, lighting dome */
    B.box(0xc4a878, 0, 8.15, 24, 20, 0.35, 34);
    B.box(0xa8885c, 0, 7.8, 24, 17, 0.3, 30);
    B.cyl(C.brass, 0, 7.35, 36, 2.4, 3.0, 0.9, 16);
    B.box(C.glow, 0, 7.55, 24, 16.4, 0.12, 29.4, 0, 0, 0, 0x66552a);
    pendants(B, [-6, 6], 8, 8.5, era < 1960 ? 1940 : era, 'globe');
    var st = stairs(B, 10.4, 6, 1.8, 4.8, 7, 1);
    return finish(B, { key: 'imperial', name: 'Imperial Theatre', eraYear: era,
      bounds: { x0: -11.6, x1: 11.6, z0: 0.4, z1: 41.6 },
      floors: [0, 4.8], stairZones: [st],
      label: (live ? 'Imperial Theatre (live), ' : dark ? 'Capitol dark/derelict, ' :
        'Capitol movie house, ') + era +
        ' — 1936 Art Deco Famous Players, ~600 seats, no seat over 60 ft from stage' +
        (live ? '; restored 1995-97, Capitol bar + Lawton Gallery, Nova Room balcony' :
          dark ? '; closed 1988, saved from demolition' : '') +
        ' (documented history, deco fittings estimated).',
      rooms: [
        { label: 'Art Deco foyer', confidence: 'bracketed' },
        { label: 'Auditorium + balcony', confidence: 'bracketed' },
        { label: live ? 'Stage' : 'Screen', confidence: 'documented' },
        { label: 'Capitol bar / gallery (1996+)', confidence: 'documented' }] });
  }

  function buildCityHall(era) {
    var B = new Batch(), w = 34, d = 30;
    shell(B, w, d, 4.6, 0x6e4a34, 0xcac2ae, 0xefe8da); /* mahogany/cherry + terrazzo */
    windows(B, w, d, 4.6, 7, 'back');
    columns(B, [-12, -4, 4, 12], 8, 4.6, C.marble, 0.3);
    pendants(B, [-10, 0, 10], 10, 4.6, era);
    counter(B, 0, 11, 14, 0, C.woodL, C.woodD);
    B.sign('SARNIA CITY HALL', 0, 3.9, 4, 10, 1.0, 0);
    B.sign('CUSTOMER SERVICE', 0, 3.0, 9.8, 8, 0.75, Math.PI);
    /* council chamber */
    B.box(C.woodD, 0, 0.6, 26.5, 16, 1.2, 2.4);
    for (var i = 0; i < 9; i++) chair(B, -7 + i * 1.75, 24.8, Math.PI, C.woodD);
    B.box(0x9a2a2a, -8.5, 2.8, 28.5, 1.9, 0.95, 0.06);   /* Canada flag */
    B.box(C.white, -8.5, 2.8, 28.45, 0.65, 0.95, 0.07);
    B.box(0x33506e, 8.5, 2.8, 28.5, 1.9, 0.95, 0.06);
    B.sign('COUNCIL CHAMBER', 0, 4.1, 28.8, 8, 0.85, Math.PI);
    for (var g = 0; g < 4; g++) benchRow(B, 0, 20.5 - g * 1.8, 15, 0, C.wood);
    table(B, -13, 18, 3, 1.2, C.wood); table(B, 13, 18, 3, 1.2, C.wood);
    if (era >= 1990) B.box(C.black, 0, 2.6, 29.2, 4.6, 2.2, 0.12, 0, 0, 0, 0x2c3a44);
    if (era >= 1987 && era < 2025) for (var mp = 0; mp < 6; mp++)
      B.box(C.woodD, -12.5 + mp * 2.2, 2.7, 1.1, 1.5, 2.0, 0.12);
    if (era >= 2025) { B.box(0x4a7a8a, 0, 2.5, 1.05, 14, 2.6, 0.14);
      B.sign('WELCOME · BOOZHOO', 0, 2.5, 0.92, 10, 0.95, Math.PI); }
    if (era >= 2012) for (var cs = 0; cs < 4; cs++)
      counter(B, -12 + cs * 8, 7.5, 4.5, 0, C.white, 0x33506e);
    return finish(B, { key: 'sarniaCityHall', name: 'Sarnia City Hall',
      eraYear: era, bounds: { x0: -16.6, x1: 16.6, z0: 0.4, z1: 29.6 },
      floors: [0], stairZones: [],
      label: 'Sarnia City Hall (opened 1965), ' + era + ' — mahogany/cherry panelling, terrazzo lobby, council chamber' + (era>=2012?', 2012 customer-service stations':'') + (era>=2025?', welcome/boozhoo mural':'') + ' (documented materials, layout bracketed).',
      rooms: [
        { label: 'Civic lobby', confidence: 'estimated' },
        { label: 'Council chamber', confidence: 'estimated' }] });
  }

  function buildLawrence(era) {
    var B = new Batch(), w = 16, d = 18, arts = era >= 2001,
        vacant = era >= 1940 && era < 1986;
    shell(B, w, d, 3.6, arts ? C.white : 0xd8c4a4, C.woodL, 0xefe4cc);
    windows(B, w, d, 3.6, 4, 'back'); windows(B, w, d, 3.6, 3, 'right');
    /* large alcove stairway */
    var st = stairs(B, 5.8, 3, 2.2, 3.6, 7, 1);
    B.box(C.woodD, 5.8, 0.5, 2.2, 2.4, 1.0, 0.5);     /* newel base */
    B.cyl(C.woodD, 4.8, 0.85, 2.4, 0.16, 0.2, 1.7, 8);
    if (arts) {
      for (var p = 0; p < 6; p++)
        B.box([0x9a4a4a, 0x4a6a8a, 0xc4b088, 0x5d7a52, 0x7a5c7e, 0xd8c078][p],
          -7.7, 2.1, 4 + p * 2.4, 0.1, 1.6, 1.9);
      counter(B, -4, 4.5, 5, 0, C.white, C.woodD);
      B.sign('LAWRENCE HOUSE CENTRE FOR THE ARTS', 0, 3.15, 1.6, 12, 0.85, 0);
      B.sign('MAIN GALLERY', -4, 3.0, 12, 6, 0.75, 0);
      for (var c = 0; c < 3; c++) {
        B.box(C.white, -4 + c * 4, 0.55, 13.5, 1.1, 1.1, 1.1);
        B.box(0x8a6a9a, -4 + c * 4, 1.45, 13.5, 0.6, 0.7, 0.6);
      }
    } else {
      B.box(0x5d4a3a, -4.5, 0.5, 12, 3.0, 1.0, 1.1);  /* sofa */
      B.box(0x6e5844, -4.5, 1.05, 12.6, 3.0, 0.95, 0.25);
      chair(B, -7, 9.5, 0.7, C.woodD); chair(B, -2, 9.5, -0.7, C.woodD);
      table(B, 2.5, 13.5, 3.4, 1.5, C.woodD);
      B.box(0x8a4a3a, -7.5, 1.15, 12, 0.6, 2.3, 2.2);
      B.sign(vacant ? 'LAWRENCE HOUSE · VACANT, FURNISHED' : 'LAWRENCE HOUSE · 1892',
        0, 3.15, 1.6, 11, 0.85, 0);
      if (vacant) for (var v = 0; v < 4; v++)
        B.box(0xd8d2c2, -6 + v * 3.4, 0.75, 15.5, 1.7, 1.5, 1.1); /* dust sheets */
    }
    /* stained glass */
    B.box(0x7a4a7e, 7.7, 2.3, 9, 0.08, 1.9, 1.3, 0, 0, 0, 0x3a2440);
    B.box(0xc46a3a, 7.7, 2.3, 12.5, 0.08, 1.9, 1.3, 0, 0, 0, 0x4a2c18);
    pendants(B, [-3, 3], 9, 3.6, era < 1920 ? 1892 : era);
    return finish(B, { key: 'lawrenceHouse', name: 'Lawrence House',
      eraYear: era, bounds: { x0: -7.7, x1: 7.7, z0: 0.4, z1: 17.6 },
      floors: [0, 3.6], stairZones: [st],
      label: 'Lawrence House, 127 Christina St S, ' + era +
        ' — 1892 Queen Anne lumber-baron house, alcove stair, 5 bedrooms, tower games room' +
        (vacant ? '; vacant yet furnished 1940-77' : '') +
        (arts ? '; Centre for the Arts from 2001' : '') + ' (documented).',
      rooms: [
        { label: 'Alcove stairway', confidence: 'documented' },
        { label: arts ? 'Main gallery + gift shop' : 'Parlour / dining', confidence: arts ? 'documented' : 'bracketed' },
        { label: '5 bedrooms (2nd floor)', confidence: 'documented' },
        { label: 'Tower games room (3rd)', confidence: 'documented' }] });
  }

  function buildStonesBones(era) {
    var B = new Batch(), w = 18, d = 14;
    shell(B, w, d, 3.6, 0xe8e0cc, 0xa89880, 0xefe8da);
    B.sign("STONES 'N BONES MUSEUM", 0, 3.1, 1.6, 10, 0.9, 0);
    for (var c = 0; c < 6; c++) {
      var x = -6.5 + (c % 3) * 6.5, z = 5 + Math.floor(c / 3) * 6;
      B.box(C.white, x, 0.55, z, 3.4, 1.1, 1.5);
      B.box(C.glass, x, 1.5, z, 3.2, 0.8, 1.3, 0, 0, 0, 0x2c3a42);
      B.box([0xd8c8a8, 0x8a7a5c, 0xc4b088][c % 3], x, 1.32, z, 2.2, 0.4, 0.7);
    }
    /* mounted skeleton evoked abstractly */
    B.box(0xe2d8c0, 0, 1.7, 11.8, 4.6, 0.22, 0.5);
    for (var r = 0; r < 7; r++)
      B.cyl(0xe2d8c0, -1.8 + r * 0.6, 1.35, 11.8, 0.05, 0.05, 1.1, 6, 0, 0, 0.5);
    B.box(0xe2d8c0, 2.9, 1.85, 11.8, 1.1, 0.55, 0.45);
    B.sign('FOSSILS · MINERALS · TAXIDERMY', 0, 2.9, 12.8, 9, 0.75, Math.PI);
    B.box(0x5c4430, -7.6, 1.0, 2.6, 1.6, 2.0, 2.6);      /* grizzly diorama */
    B.box(0x6e5240, -7.6, 2.25, 2.6, 1.1, 0.7, 1.5);
    B.box(0x1c1c28, 7.4, 1.8, 12.2, 2.8, 3.6, 3.2);      /* UV theatre */
    B.box(0x7a4ae8, 6.0, 2.0, 12.2, 0.1, 1.4, 2.2, 0, 0, 0, 0x3a2a66);
    B.sign('FLUORESCENT MINERALS', 7.4, 3.3, 10.4, 4.6, 0.6, Math.PI);
    /* black railings around cases + taxidermy mounts (SV 2026-12-26) */
    for (var rl = 0; rl < 6; rl++) {
      var rx = -6.5 + (rl % 3) * 6.5, rz = 5 + Math.floor(rl / 3) * 6;
      B.box(0x1a1a1c, rx, 1.05, rz - 1.15, 4.0, 0.08, 0.08);
      B.box(0x1a1a1c, rx, 1.05, rz + 1.15, 4.0, 0.08, 0.08);
      for (var rp = 0; rp < 5; rp++) {
        B.box(0x1a1a1c, rx - 1.9 + rp * 0.95, 0.55, rz - 1.15, 0.07, 1.1, 0.07);
        B.box(0x1a1a1c, rx - 1.9 + rp * 0.95, 0.55, rz + 1.15, 0.07, 1.1, 0.07); } }
    for (var tx = 0; tx < 4; tx++) {
      B.box(0x6e5240, -7.8 + tx * 5.2, 2.5, 13.55, 1.5, 1.0, 0.5);
      B.sph(0x8a6a4c, -7.8 + tx * 5.2, 3.25, 13.45, 0.42, 0.9); }
    pendants(B, [-5, 5], 7, 3.6, era);
    return finish(B, { key: 'stonesBones', name: "Stones 'N Bones Museum",
      eraYear: era, bounds: { x0: -8.7, x1: 8.7, z0: 0.4, z1: 13.6 },
      floors: [0], stairZones: [],
      label: "Stones 'N Bones Museum, " + era + ' — founded 1994, 10,000 sq ft, 11 galleries, UV mineral theatre, grizzly diorama (documented contents, layout estimated).',
      rooms: [{ label: 'Exhibit hall', confidence: 'estimated' }] });
  }

  function buildBirchwood(era) {
    var B = new Batch(), w = 90, d = 120;
    var anchors = era < 1992 ? ['TARGET', 'SEARS', 'JCPENNEY', "PRANGE'S"]
      : era < 1997 ? ['TARGET', 'SEARS', 'JCPENNEY', 'YOUNKERS']
      : era < 2001 ? ['TARGET', 'SEARS', 'JCPENNEY', 'YOUNKERS', "HUDSON'S"]
      : era < 2006 ? ['TARGET', 'SEARS', 'JCPENNEY', 'YOUNKERS', "MARSHALL FIELD'S"]
      : era < 2013 ? ['TARGET', 'SEARS', 'JCPENNEY', 'YOUNKERS', "MACY'S"]
      : era < 2016 ? ['TARGET', 'SEARS', 'JCPENNEY', "CARSON'S", "MACY'S"]
      : era < 2018 ? ['TARGET', 'JCPENNEY', "CARSON'S", "MACY'S", 'VACANT']
      : era < 2020 ? ['TARGET', 'JCPENNEY', 'VACANT', 'VACANT', 'VACANT']
      : ['TARGET', 'JCPENNEY', "DUNHAM'S SPORTS", 'CUBESMART', 'VACANT'];
    shell(B, w, d, 7.5, 0xe2d8c8, 0xcac0aa, 0xefe8da);
    /* concourse spine with skylight + neon archways (opening era) */
    B.box(C.glass, 0, 7.35, d / 2, 10, 0.18, d - 8, 0, 0, 0, 0x3a4a52);
    for (var a = 0; a < 7; a++) {
      var z = 12 + a * 16;
      B.box(0xd8c8ae, -8, 3.6, z, 0.7, 7.2, 0.7);
      B.box(0xd8c8ae, 8, 3.6, z, 0.7, 7.2, 0.7);
      B.box(0xd8c8ae, 0, 7.0, z, 16.7, 0.7, 0.7);
      if (era < 2005) B.box(0x4ac4d8, 0, 6.55, z, 15.5, 0.14, 0.14,
        0, 0, 0, 0x1e5a66);                            /* neon arch */
    }
    /* storefronts both sides, era tenant names plain text */
    var shops = era < 2000 ? ['MUSICLAND', 'RADIO SHACK', 'WALDENBOOKS', 'KAY JEWELERS',
        'FOOT LOCKER', 'CLAIRE\'S', 'SPENCER\'S', 'BATH & BODY WORKS']
      : ['FIVE BELOW', 'PLANET FITNESS', 'AMC BIRCHWOOD 10', 'BATH & BODY WORKS',
        'SPENCER\'S', 'FOOT LOCKER', 'RAINBOW', 'VACANT'];
    for (var s = 0; s < 8; s++) {
      var sz = 14 + s * 13.5;
      [-1, 1].forEach(function (side) {
        var x = side * 13.5;
        B.box(0x3a4248, x, 2.1, sz, 0.35, 4.2, 11);
        B.box(C.glass, x - side * 0.25, 1.9, sz, 0.1, 3.4, 9.5, 0, 0, 0, 0x2c3a42);
        shelfRun(B, x + side * 2.6, sz, 8, Math.PI / 2, 3,
          [0x9a4a4a, 0x4a6a8a, 0xd8c078, 0x5d7a52]);
      });
      B.sign(shops[s], -12.9, 4.7, sz, 8.5, 0.95, Math.PI / 2);
      B.sign(shops[(s + 3) % shops.length], 12.9, 4.7, sz, 8.5, 0.95, -Math.PI / 2);
    }
    /* anchors at ends + food court carousel */
    B.sign(anchors[0], 0, 5.6, 3.2, 13, 1.5, 0, '#ffffff', '#9a2a2a');
    B.sign(anchors[1] || '', -24, 5.6, d - 3.2, 13, 1.5, Math.PI);
    B.sign(anchors[2] || '', 24, 5.6, d - 3.2, 13, 1.5, Math.PI);
    B.sign(anchors[3] || '', -30, 5.6, 60, 13, 1.5, Math.PI / 2);
    if (anchors[4]) B.sign(anchors[4], 30, 5.6, 60, 13, 1.5, -Math.PI / 2);
    B.cyl(C.red, 0, 0.35, 66, 5.2, 5.2, 0.7, 18);     /* antique carousel */
    B.cyl(C.woodD, 0, 2.2, 66, 0.5, 0.5, 3.6, 10);
    B.cyl(0xc46a3a, 0, 4.35, 66, 0.4, 5.8, 1.5, 18);
    for (var h = 0; h < 8; h++) {
      var ha = h / 8 * Math.PI * 2;
      B.box(C.white, Math.cos(ha) * 4.2, 1.55, 66 + Math.sin(ha) * 4.2,
        1.15, 0.75, 0.4, -ha);
      B.cyl(C.brass, Math.cos(ha) * 4.2, 2.2, 66 + Math.sin(ha) * 4.2,
        0.04, 0.04, 2.6, 6);
    }
    B.sign('FOOD COURT', 0, 5.9, 76, 9, 1.0, Math.PI);
    for (var t = 0; t < 6; t++) {
      table(B, -9 + (t % 3) * 9, 80 + Math.floor(t / 3) * 7, 1.7, 1.7, C.white);
      chair(B, -9 + (t % 3) * 9, 78.7 + Math.floor(t / 3) * 7, 0, C.red);
      chair(B, -9 + (t % 3) * 9, 81.3 + Math.floor(t / 3) * 7, Math.PI, C.red);
    }
    for (var pl = 0; pl < 6; pl++) {
      B.cyl(0xa85c3a, -6 + (pl % 2) * 12, 0.45, 20 + pl * 15, 0.85, 0.7, 0.9, 10);
      B.cyl(0x4a6e42, -6 + (pl % 2) * 12, 1.9, 20 + pl * 15, 1.05, 0.35, 2.1, 8);
    }
    return finish(B, { key: 'birchwood', name: 'Birchwood Mall', eraYear: era,
      bounds: { x0: -20, x1: 20, z0: 0.4, z1: 119.6 },
      floors: [0], stairZones: [], spawn: { x: 0, z: 8, y: 0 },
      label: 'Birchwood Mall, ' + era + ' — opened 1990/91, anchors ' +
        anchors.join(' · ') + '; food-court carousel' +
        (era < 2005 ? ', neon archways' : ', neon mostly removed') +
        ' (documented anchor timeline, concourse estimated).',
      rooms: [
        { label: 'Concourse + skylight', confidence: 'bracketed' },
        { label: 'Anchor stores', confidence: 'documented' },
        { label: 'Food court + carousel', confidence: 'documented' }] });
  }

  function buildSC4(era) {
    var B = new Batch(), w = 40, d = 26;
    shell(B, w, d, 4.0, 0xe2dcc8, 0xb0a48e, 0xefe8da);
    windows(B, w, d, 4.0, 8, 'back');
    B.sign(era < 1967 ? 'PORT HURON JUNIOR COLLEGE' : 'ST. CLAIR COUNTY COMMUNITY COLLEGE',
      0, 3.5, 2, 15, 1.0, 0, '#f4ecd8', '#33506e');
    /* classroom west */
    B.box(0x2c4438, -11, 2.0, 24.5, 12, 1.7, 0.15);
    if (era >= 2005) B.box(C.white, -11, 2.0, 24.35, 5.5, 1.5, 0.08, 0, 0, 0, 0x44484a);
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      table(B, -15.5 + c * 3.1, 12 + r * 2.8, 1.5, 0.8, C.woodL);
      chair(B, -15.5 + c * 3.1, 11.2 + r * 2.8, 0, C.iron);
      if (era >= 1995) B.box(C.black, -15.5 + c * 3.1, 1.15, 12.2 + r * 2.8,
        0.75, 0.55, 0.07, 0, 0, 0, 0x2c3a44);
    }
    B.sign('CLASSROOM', -11, 3.3, 9.5, 6, 0.8, 0);
    /* library / college center east */
    for (var s = 0; s < 4; s++)
      shelfRun(B, 8 + s * 3.4, 20, 9, Math.PI / 2, 4,
        [0x7e2f2c, 0x44584a, 0x33506e, 0x8a6a48]);
    table(B, 12, 9, 4.2, 1.6, C.woodD);
    chair(B, 10.5, 7.9, 0); chair(B, 13.5, 7.9, 0);
    chair(B, 10.5, 10.1, Math.PI); chair(B, 13.5, 10.1, Math.PI);
    B.sign(era < 2006 ? 'LIBRARY' : 'COLLEGE CENTER · LIBRARY', 12, 3.3, 5.5, 9, 0.85, 0);
    counter(B, 0, 6, 7, 0, C.woodL, C.woodD);
    B.sign('STUDENT SERVICES', 0, 2.9, 4.8, 7, 0.75, Math.PI);
    pendants(B, [-11, 0, 12], 14, 4.0, era);
    return finish(B, { key: 'sc4', name: 'SC4 Main Building', eraYear: era,
      bounds: { x0: -19.6, x1: 19.6, z0: 0.4, z1: 25.6 },
      floors: [0], stairZones: [],
      label: (era < 1967 ? 'Port Huron Junior College (1923)' : 'SC4 (district 1967)') +
        ', ' + era + ' — Main Building classrooms/offices, College Center library' +
        (era >= 2006 ? ' (expanded 2006)' : '') + ' (documented uses, layout estimated).',
      rooms: [
        { label: 'Classroom', confidence: 'estimated' },
        { label: 'Library / College Center', confidence: 'bracketed' },
        { label: 'Main Building admin', confidence: 'documented' }] });
  }

  /* archetype interiors: church / school / bar-restaurant / store */
  function buildChurch(era) {
    var B = new Batch(), w = 16, d = 30;
    shell(B, w, d, 7, 0xe8dcc2, C.wood, 0xefe4cc);
    for (var i = 0; i < 5; i++) { /* stained glass */
      B.box([0x7a4a7e, 0x33506e, 0xc46a3a, 0x5d7a52, 0x9a2a2a][i],
        -7.8, 4.2, 6 + i * 5, 0.1, 4.2, 1.7, 0, 0, 0, 0x2c2030);
      B.box([0x33506e, 0xc46a3a, 0x5d7a52, 0x9a2a2a, 0x7a4a7e][i],
        7.8, 4.2, 6 + i * 5, 0.1, 4.2, 1.7, 0, 0, 0, 0x2c2030);
    }
    for (var r = 0; r < 9; r++) {
      benchRow(B, -3.9, 8 + r * 1.9, 6.2, 0, C.woodD);
      benchRow(B, 3.9, 8 + r * 1.9, 6.2, 0, C.woodD);
    }
    B.box(0xd8c8ae, 0, 0.35, 27.5, 13, 0.7, 4.5);     /* chancel */
    table(B, 0, 27.8, 3.4, 1.2, C.white);
    B.box(C.brass, 0, 1.75, 28.6, 0.14, 1.5, 0.14);
    B.box(C.brass, 0, 2.05, 28.6, 0.85, 0.14, 0.14);
    B.box(C.woodD, -4.6, 1.35, 26.5, 1.5, 2.7, 1.5);  /* pulpit */
    B.cyl(C.brass, 4.6, 1.35, 26.5, 0.55, 0.7, 1.15, 12); /* font */
    for (var p = 0; p < 7; p++)                        /* organ pipes */
      B.cyl(0xb8bcc0, -3.6 + p * 1.2, 4.6, 29.4, 0.3, 0.3, 3.4 + (p === 3 ? 1.2 : 0), 8);
    pendants(B, [0], 12, 7, era < 1920 ? 1890 : era);
    pendants(B, [0], 21, 7, era < 1920 ? 1890 : era);
    return finish(B, { key: 'church', name: 'Church (archetype)', eraYear: era,
      bounds: { x0: -7.7, x1: 7.7, z0: 0.4, z1: 29.6 }, floors: [0],
      stairZones: [], label: 'Grace Episcopal Church (1891 stone Gothic), ' + era + ' — pews, stained glass (Heaton Butler & Bayne), chancel, Skinner organ 1928' + (era>=1912?', Goulden Chapel':'') + ' (documented anchor, layout bracketed).',
      rooms: [{ label: 'Nave + chancel', confidence: 'estimated' }] });
  }
  function buildSchool(era) {
    var B = new Batch(), w = 18, d = 12;
    shell(B, w, d, 3.8, era < 1960 ? 0xd8c8a4 : 0xe2e0d4, C.woodL, 0xefe8da);
    windows(B, w, d, 3.8, 5, 'left');
    B.box(era < 2005 ? 0x2c4438 : C.white, 0, 2.0, 11.6, 11, 1.7, 0.15);
    B.box(C.woodD, 0, 1.05, 11.35, 11, 0.09, 0.3);
    table(B, 0, 9.8, 2.6, 1.1, C.woodD);
    chair(B, 0, 10.7, Math.PI, C.woodD);
    B.cyl(0x33506e, 6.8, 1.25, 10.6, 0.42, 0.42, 0.85, 12); /* globe */
    for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) {
      var x = -6.4 + c * 3.2, z = 3 + r * 1.8;
      if (era < 1950) { B.box(C.woodD, x, 0.62, z, 1.15, 0.1, 0.75);
        B.box(C.iron, x, 0.3, z, 1.05, 0.6, 0.65);
        B.box(C.black, x + 0.38, 0.72, z - 0.2, 0.14, 0.1, 0.14); }
      else { table(B, x, z, 1.25, 0.75, C.woodL); }
      chair(B, x, z - 0.75, 0, C.wood);
    }
    B.box(0x9a2a2a, -7.6, 2.9, 11.4, 1.9, 0.95, 0.06);
    B.box(0x33506e, -8.15, 3.12, 11.38, 0.8, 0.5, 0.07);
    pendants(B, [-5, 5], 6, 3.8, era);
    return finish(B, { key: 'school', name: 'Classroom (archetype)',
      eraYear: era, bounds: { x0: -8.7, x1: 8.7, z0: 0.4, z1: 11.6 },
      floors: [0], stairZones: [],
      label: 'Classroom archetype, ' + era + ' — ' +
        (era < 1950 ? 'inkwell desks, blackboard' : era < 2005 ?
          'formica desks, chalkboard' : 'whiteboard era') + ' (estimated).',
      rooms: [{ label: 'Classroom', confidence: 'estimated' }] });
  }
  function buildBar(era) {
    var B = new Batch(), w = 14, d = 20, saloon = era < 1920,
        prohibition = era >= 1920 && era < 1934;
    shell(B, w, d, 4.2, saloon ? 0x8a6a4e : 0xcbb894, C.wood, 0xe2d4b4);
    counter(B, -4.6, 11, 14, Math.PI / 2, C.woodL, C.woodD); /* long bar */
    B.cyl(C.brass, -3.7, 0.28, 11, 0.05, 0.05, 14, 8, 0, Math.PI / 2);
    shelfRun(B, -6.5, 11, 13, Math.PI / 2, 3,
      prohibition ? [0xd8c078, 0x8aa04a] : [0x7a4a2c, 0x4a6a3a, 0xc46a3a, 0xd8c078]);
    B.box(C.glass, -6.85, 2.6, 11, 0.08, 1.7, 12, 0, 0, 0, 0x33444c);
    for (var s = 0; s < 7; s++)
      B.cyl(0x6e3b3b, -3.2, 0.78, 5.5 + s * 1.85, 0.32, 0.32, 0.1, 10);
    for (var t = 0; t < 4; t++) {
      B.cyl(C.white, 3.8, 0.78, 5 + t * 4.2, 0.9, 0.9, 0.07, 12);
      chair(B, 2.6, 5 + t * 4.2, Math.PI / 2); chair(B, 5, 5 + t * 4.2, -Math.PI / 2);
    }
    if (era >= 1950) { B.box(C.black, 5.5, 2.9, 18.5, 2.0, 1.25, 0.14, 0, 0, 0, 0x2c3a44);
      B.sign('TV', 5.5, 2.9, 18.4, 1.2, 0.6, Math.PI); }
    if (era >= 1960) B.box(0x2c6e4a, 3.8, 0.82, 16.5, 2.6, 0.16, 1.4); /* pool */
    /* Brass Rail back bar: mahogany, onyx pillars, twin mirrors, Tiffany */
    B.box(0x4a2f20, -6.75, 2.6, 11, 0.35, 4.0, 13);
    B.box(C.glass, -6.5, 2.9, 8.2, 0.08, 2.2, 4.6, 0, 0, 0, 0x33444c);
    B.box(C.glass, -6.5, 2.9, 13.8, 0.08, 2.2, 4.6, 0, 0, 0, 0x33444c);
    B.cyl(0xd8a8b8, -5.9, 3.1, 11, 0.42, 0.16, 0.55, 10, 0, 0, 0, 0x66424e);
    if (era >= 2022) B.box(0xb8a888, 0, 4.14, 10, 13, 0.1, 19); /* tin ceiling */
    B.sign(prohibition ? 'HIBYE ICE CREAM PARLOR' : era >= 1937 ? 'BRASS RAIL BAR' :
      saloon ? 'SALOON' : 'BAR · GRILL',
      -6.45, 3.95, 11, 8, 0.85, Math.PI / 2, '#ffd98a', '#40281c');
    pendants(B, [0], 7, 4.2, era < 1920 ? 1890 : era);
    pendants(B, [0], 15, 4.2, era < 1920 ? 1890 : era);
    return finish(B, { key: 'bar', name: 'Bar / restaurant (archetype)',
      eraYear: era, bounds: { x0: -6.7, x1: 6.7, z0: 0.4, z1: 19.6 },
      floors: [0], stairZones: [],
      label: (era < 1920 ? 'Downtown saloon archetype' : prohibition ? 'Hibye ice-cream parlor (1920s-37)' : 'Brass Rail Bar, 410 Huron Ave — Helen David 1937-2006, mahogany back bar, twin mirrors, Tiffany fixture') + ', ' + era + ' (documented anchor, layout bracketed).',
      rooms: [{ label: 'Bar room', confidence: 'estimated' }] });
  }
  function buildStore(era) {
    var B = new Batch(), w = 12, d = 22;
    shell(B, w, d, 4.4, 0xe2d6ba, C.woodL, 0xefe4cc);
    windows(B, w, d, 4.4, 5, 'back');
    var goods = era < 1950 ? [0xc46a3a, 0x8aa04a, 0xd8c078, 0x9a4a4a]
      : [0xd84a4a, 0x4a8ac4, 0xf2d24a, 0x5da85d, 0xe8e8e8];
    shelfRun(B, -4.8, 11, 17, Math.PI / 2, 4, goods);
    shelfRun(B, 4.8, 11, 17, -Math.PI / 2, 4, goods);
    shelfRun(B, 0, 13, 11, Math.PI / 2, 3, goods);
    counter(B, 0, 4.2, 6, 0, C.woodL, C.woodD);
    B.box(C.iron, -1.8, 1.45, 4.2, 0.65, 0.75, 0.6);  /* register */
    B.box(C.brass, -1.8, 1.95, 4.2, 0.5, 0.28, 0.1);
    if (era >= 1980) B.box(C.black, 1.6, 1.5, 4.2, 0.8, 0.6, 0.08, 0, 0, 0, 0x2c3a44);
    B.sign(era < 1950 ? 'GENERAL STORE' : era < 1990 ? 'GROCERY' : 'MARKET',
      0, 3.8, 2, 7, 0.95, 0);
    pendants(B, [0], 8, 4.4, era < 1945 ? 1920 : era);
    pendants(B, [0], 16, 4.4, era < 1945 ? 1920 : era);
    return finish(B, { key: 'store', name: 'Store (archetype)', eraYear: era,
      bounds: { x0: -5.7, x1: 5.7, z0: 0.4, z1: 21.6 }, floors: [0],
      stairZones: [], label: 'Downtown store archetype, ' + era + ' (estimated).',
      rooms: [{ label: 'Sales floor', confidence: 'estimated' }] });
  }


  /* Church reference variants (the maintainer 2026-12-26, photo look-notes;
   * GAP = no public interior photo, denomination archetype labelled
   * estimated). Notes: ../research-churches-streetview.md */
  var CHURCH_VARIANTS = {
    colonial:{name:'Colonial Woods Missionary Church',kind:'stonechancel',conf:'photo-noted',desc:'stone chancel wall, wood cross, vaulted ceiling'},
    stjohnucc:{name:"St. John's United Church of Christ",kind:'archetype',conf:'GAP estimated',desc:'interior not photographed; mainline archetype'},
    olm:{name:'Our Lady of Mercy Catholic Church',kind:'starvault',conf:'photo-noted',desc:'star vault, dark pews'},
    standrews:{name:"St. Andrew's Presbyterian Church",kind:'archetype',conf:'GAP estimated',desc:'nave not photographed; Presbyterian archetype'},
    holytrinityukr:{name:'Holy Trinity Ukrainian Orthodox Church',kind:'iconostasis',conf:'photo-noted',desc:'pale-green dome, iconostasis (permanently closed)'},
    demetrios:{name:'St. Demetrios Greek Orthodox Church',kind:'iconostasis',conf:'photo-noted',desc:'iconostasis, red aisle',aisle:0x9e2f2c},
    lds:{name:'Latter-day Saints meetinghouse',kind:'archetype',conf:'GAP estimated',desc:'interior not photographed; meetinghouse archetype, no cross'},
    dunlop:{name:'Dunlop Central United Church',kind:'aframe',conf:'photo-noted',desc:'A-frame, brick chancel, red platform'},
    stgeorge:{name:"St. George's Ukrainian Catholic Church",kind:'iconostasis',conf:'photo-noted',desc:'iconostasis, teal glass'},
    firstpres:{name:'First Presbyterian Church',kind:'bluecarpet',conf:'photo-noted',desc:'blue carpet, oak pews'},
    gracechurch:{name:'Grace Episcopal Church',kind:'hammerbeam',conf:'photo-noted',desc:'hammerbeam ceiling, red aisle, organ',aisle:0x9e2f2c},
    stjoseph:{name:'St. Joseph Catholic Church',kind:'barrelvault',conf:'photo-noted',desc:'coffered barrel vault, apse'},
    trinityluth:{name:'Trinity Lutheran Church',kind:'bluelancet',conf:'photo-noted',desc:'blue triple lancet, white altar'},
    centralunited:{name:'Central United Church',kind:'archetype',conf:'GAP estimated',desc:'no photos this pass; United archetype, amalgamation to verify'},
    rivercity:{name:'River City Vineyard',kind:'stagechairs',conf:'photo-noted',desc:'charcoal warehouse auditorium, stage and chairs'},
    stmary:{name:'St. Mary Catholic Church',kind:'archetype',conf:'GAP estimated',desc:'interior not photographed; postwar Catholic archetype'},
    ststephen:{name:'St. Stephen Catholic Church',kind:'stonechancel',conf:'photo-noted',desc:'stone sanctuary, A-frame'},
    allenton:{name:'St. John the Evangelist, Allenton',kind:'archetype',conf:'GAP estimated',desc:'interior not photographed; white stucco parish archetype'}
  };
  function buildChurchVariant(v) {
    return function (era) {
      var B = new Batch(), w = 16, d = 30, h = 7;
      shell(B, w, d, h, v.kind === 'stagechairs' ? 0x3a3f44 : 0xe8dcc2,
        C.wood, v.kind === 'stagechairs' ? 0x2c2f34 : 0xefe4cc);
      var glass = v.kind === 'bluelancet' ? [0x3a6ea8] :
        v.kind === 'iconostasis' ? [0xc4a03a, 0x7a4a8a] :
        [0x7a4a7e, 0x33506e, 0xc46a3a, 0x5d7a52, 0x9a2a2a];
      for (var i = 0; i < 5; i++) {
        B.box(glass[i % glass.length], -7.8, 4.2, 6 + i * 5, 0.1, 4.2, 1.7, 0, 0, 0, 0x2c2030);
        B.box(glass[(i + 2) % glass.length], 7.8, 4.2, 6 + i * 5, 0.1, 4.2, 1.7, 0, 0, 0, 0x2c2030);
      }
      if (v.aisle) B.box(v.aisle, 0, 0.06, 16, 2.2, 0.1, 24);
      if (v.kind === 'bluecarpet') B.box(0x33506e, 0, 0.05, 15, 13, 0.08, 22);
      if (v.kind === 'stagechairs') {
        for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++)
          chair(B, -5.6 + c * 1.6, 6 + r * 1.7, 0, 0x2c2f34);
        B.box(0x22242a, 0, 0.5, 27, 13, 1.0, 4.5); /* stage */
        B.box(0x9fc4d4, 0, 3.4, 29.4, 8, 2.6, 0.14, 0, 0, 0, 0x33444c);
      } else {
        var pew = v.kind === 'olm' || v.kind === 'starvault' ? 0x4a3423 :
          v.kind === 'bluecarpet' ? 0xb08c5e : C.woodD;
        for (var r2 = 0; r2 < 9; r2++) {
          benchRow(B, -3.9, 8 + r2 * 1.9, 6.2, 0, pew);
          benchRow(B, 3.9, 8 + r2 * 1.9, 6.2, 0, pew);
        }
      }
      /* chancel / sanctuary by kind */
      B.box(v.kind === 'dunlop' || v.kind === 'aframe' ? 0x9e2f2c : 0xd8c8ae,
        0, 0.35, 27.5, 13, 0.7, 4.5);
      if (v.kind === 'iconostasis') {
        B.box(0xc4a03a, 0, 2.6, 26.8, 12, 5.2, 0.35);
        for (var k = 0; k < 5; k++)
          B.box([0x7a4a2c, 0x33506e, 0x9a2a2a, 0x5d7a52, 0x7a4a7e][k],
            -4.8 + k * 2.4, 2.7, 26.55, 1.7, 3.6, 0.14, 0, 0, 0, 0x332211);
        B.box(0x4a3423, 0, 1.6, 26.5, 1.8, 3.2, 0.2); /* royal doors */
        if (/Holy Trinity/.test(v.name))
          B.cyl(0xa8c4a8, 0, 7.4, 20, 0.4, 4.6, 2.6, 14); /* pale-green dome */
      } else if (v.kind === 'stonechancel') {
        B.box(0x8a8578, 0, 3.4, 29.5, 13, 6.8, 0.4); /* stone chancel wall */
        B.box(0x5c4430, 0, 4.4, 29.2, 0.35, 3.4, 0.2);
        B.box(0x5c4430, 0, 5.0, 29.2, 2.0, 0.35, 0.2); /* wood cross */
        table(B, 0, 27.6, 3.6, 1.2, C.wood);
      } else if (v.kind === 'aframe') {
        B.box(0x8a4a3a, 0, 3.2, 29.5, 11, 6.4, 0.4); /* brick chancel */
        B.box(0x5c4430, 0, 4.2, 29.2, 0.3, 2.8, 0.18);
        B.box(0x5c4430, 0, 4.7, 29.2, 1.7, 0.3, 0.18);
        for (var a = 0; a < 5; a++) { /* A-frame ribs */
          B.box(C.woodD, -4, 3.6, 5 + a * 5.5, 9.5, 0.32, 0.32, 0, 0, 0.72);
          B.box(C.woodD, 4, 3.6, 5 + a * 5.5, 9.5, 0.32, 0.32, 0, 0, -0.72);
        }
      } else {
        table(B, 0, 27.8, 3.4, 1.2,
          v.kind === 'bluelancet' ? C.white : C.white);
        B.box(C.brass, 0, 1.75, 28.6, 0.14, 1.5, 0.14);
        B.box(C.brass, 0, 2.05, 28.6, 0.85, 0.14, 0.14);
        B.box(C.woodD, -4.6, 1.35, 26.5, 1.5, 2.7, 1.5);
      }
      if (v.kind === 'bluelancet')
        [-2.4, 0, 2.4].forEach(function (dx) {
          B.box(0x3a6ea8, dx, 4.6, 29.5, 1.7, 4.6, 0.14, 0, 0, 0, 0x223344); });
      if (v.kind === 'starvault' || v.kind === 'barrelvault') {
        for (var s2 = 0; s2 < 6; s2++)
          B.box(0xd8c8ae, 0, 6.7, 4 + s2 * 4.6, 15, 0.3, 0.5);
        if (v.kind === 'barrelvault')
          for (var s3 = 0; s3 < 8; s3++)
            B.box(0xcbb894, -6 + s3 * 1.7, 6.9, 15, 1.3, 0.18, 26);
        B.cyl(0xe8dcc2, 0, 3.4, 29.6, 4.2, 4.2, 0.3, 14, 0, Math.PI / 2); /* apse */
      }
      if (v.kind === 'hammerbeam') {
        for (var hb = 0; hb < 5; hb++) {
          B.box(C.woodD, -5.5, 5.6, 5 + hb * 5.5, 5.5, 0.4, 0.4, 0, 0, 0.35);
          B.box(C.woodD, 5.5, 5.6, 5 + hb * 5.5, 5.5, 0.4, 0.4, 0, 0, -0.35);
        }
        for (var p = 0; p < 7; p++) /* organ */
          B.cyl(0xb8bcc0, -3.6 + p * 1.2, 4.6, 29.3, 0.3, 0.3,
            3.4 + (p === 3 ? 1.2 : 0), 8);
      }
      pendants(B, [0], 12, 7, era < 1920 ? 1890 : era);
      pendants(B, [0], 21, 7, era < 1920 ? 1890 : era);
      return finish(B, { key: 'church-' + v.name, name: v.name, eraYear: era,
        bounds: { x0: -7.7, x1: 7.7, z0: 0.4, z1: 29.6 }, floors: [0],
        stairZones: [],
        label: v.name + ', ' + era + ' — ' + v.desc +
          ' (' + v.conf + ', photo look-notes 2026-12-26).',
        rooms: [{ label: 'Nave + sanctuary', confidence: v.conf }] });
    };
  }


  /* Schools + public variants (the maintainer 2026-12-26, photo look-notes,
   * date confidence low; GAP = no public interior photo). */
  var SP_VARIANTS = {
    phhs:{name:'Port Huron High School',kind:'classroom',conf:'GAP estimated',desc:'interior not photographed; classroom archetype'},
    northernph:{name:'Port Huron Northern High School',kind:'classroom',conf:'GAP estimated',desc:'interior not photographed; classroom archetype'},
    glss:{name:'Great Lakes Secondary School',kind:'classroom',conf:'GAP estimated',desc:'interior not photographed; Wolfpack plain-text accent'},
    ncivs:{name:'Northern Collegiate (NCIVS) Library',kind:'library-og',conf:'photo-noted',desc:'library orange/green'},
    lambtongym:{name:'Lambton College Athletics',kind:'gym',conf:'photo-noted',desc:'gym blue/white'},
    arena:{name:'Progressive Auto Sales Arena',kind:'rink',conf:'photo-noted',desc:'Sting rink, plain text no logo'},
    librarymain:{name:'St. Clair County Main Library',kind:'library',conf:'GAP estimated',desc:'210 McMorran, not Carnegie; stacks archetype'},
    firebay:{name:'Fire Station Bay',kind:'firebay',conf:'typology',desc:'brick bays, apron, apparatus floor'},
    cityhallph:{name:'Port Huron City Hall',kind:'civic',conf:'GAP estimated',desc:'civic archetype'},
    sarniacityhall:{name:'Sarnia City Hall',kind:'civic',conf:'GAP estimated',desc:'civic archetype, bronze ribbon exterior'}
  };
  function buildSPVariant(v){return function(era){
    var B=new Batch(),w=22,d=30,h=6;
    shell(B,w,d,h,v.kind==='gym'?0xe8ecf0:0xe2e0d4,C.woodL,0xefe8da);
    if(v.kind==='library-og'||v.kind==='library'){
      for(var r=0;r<4;r++)shelfRun(B,-8+r*5.2,15,22,Math.PI/2,4,
        v.kind==='library-og'?[0xd87a2a,0x4a7a4a,0xe8a04a,0x6a9a5a]:[0x7a4a2c,0x33506e,0x9a2a2a,0x5d7a52]);
      for(var t=0;t<3;t++){table(B,-6+t*6,5,3.4,1.4,C.woodL);
        chair(B,-6+t*6,3.9,0);chair(B,-6+t*6,6.1,Math.PI);}
      B.sign(v.kind==='library-og'?'NCIVS LIBRARY':'LIBRARY',0,4.6,29.4,10,1,0);
    }else if(v.kind==='gym'){
      B.box(0xc4a878,0,0.06,15,19,0.12,27);
      B.box(0x33506e,0,0.13,15,19,0.05,3);B.box(0xf2f2f2,0,0.14,15,3,0.05,27);
      [-4,26].forEach(function(z){B.box(0xf2f2f2,0,3.6,z+2,2.4,1.5,0.14);
        B.cyl(0xd87a2a,0,3.1,z+2.6,0.34,0.34,0.08,12);});
      for(var b=0;b<4;b++)B.box(0x33506e,-10.4,1+b*0.7,8+b*4,1.2,0.5,3.4);
      B.sign('LAMBTON ATHLETICS',0,5.2,29.4,14,1.1,0,'#dfeaf2','#33506e');
    }else if(v.kind==='rink'){
      B.box(0xdfeaf2,0,0.06,15,19,0.12,27);
      B.box(0x9e2f2c,0,0.13,15,19,0.05,0.7);
      [-6,6].forEach(function(x){B.box(0x33506e,x,0.13,15,0.7,0.05,27);});
      for(var s2=0;s2<5;s2++){B.box(0x4a5560,-10.3,0.8+s2*0.8,15,1.4,0.5,26);
        B.box(0x4a5560,10.3,0.8+s2*0.8,15,1.4,0.5,26);}
      B.box(0x22242a,0,5.4,15,5,1.8,5);
      B.sign(era>=2016?'PROGRESSIVE AUTO SALES ARENA':era>=2009&&era<2015?'RBC CENTRE':'SARNIA SPORTS AND ENTERTAINMENT CENTRE',
        0,4.6,29.4,18,1.1,0);
    }else if(v.kind==='firebay'){
      B.box(0x8f8c84,0,0.06,15,20,0.12,28);
      for(var f=0;f<2;f++){var x=-5+f*10;
        B.box(0x9e2f2c,x,1.7,17,3.2,2.6,8.5);
        B.box(0xf2f2f2,x,2.9,17,3.3,0.5,8.6);
        B.box(0x22242a,x,0.7,13.6,2.8,1.2,0.4);
        [-3,3].forEach(function(dz){B.cyl(0x22242a,x-1.5,0.55,17+dz,0.55,0.55,0.4,12,0,0,Math.PI/2);
          B.cyl(0x22242a,x+1.5,0.55,17+dz,0.55,0.55,0.4,12,0,0,Math.PI/2);});}
      B.sign('FIRE STATION',0,5,29.4,12,1.1,0,'#f4ecd8','#6e2a24');
    }else if(v.kind==='civic'){
      counter(B,0,8,12,0,C.woodL,C.woodD);
      for(var c2=0;c2<4;c2++){table(B,-7.5+c2*5,19,3.2,1.3,C.wood);
        chair(B,-7.5+c2*5,17.8,0);chair(B,-7.5+c2*5,20.2,Math.PI);}
      B.sign('CITY HALL',0,4.8,29.4,10,1,0);
    }else{ /* classroom GAP archetype */
      windows(B,w,d,h,6,'left');
      B.box(era<2005?0x2c4438:C.white,0,2.6,29.4,13,2,0.15);
      table(B,0,26.5,3,1.1,C.woodD);
      for(var r2=0;r2<4;r2++)for(var c3=0;c3<5;c3++){
        table(B,-7.6+c3*3.8,6+r2*4.4,1.4,0.85,C.woodL);
        chair(B,-7.6+c3*3.8,5.1+r2*4.4,0,C.wood);}
      if(/Great Lakes/.test(v.name))B.sign('WOLFPACK',0,4.9,29.4,10,1,0,'#f4ecd8','#33413a');
    }
    pendants(B,[-6,6],10,h,era);pendants(B,[-6,6],21,h,era);
    return finish(B,{key:'sp-'+v.name,name:v.name,eraYear:era,
      bounds:{x0:-10.7,x1:10.7,z0:0.4,z1:29.6},floors:[0],stairZones:[],
      label:v.name+', '+era+' — '+v.desc+' ('+v.conf+', photo look-notes 2026-12-26).',
      rooms:[{label:v.kind,confidence:v.conf}]});
  };}

  var BUILDERS = { sperrys: buildSperrys, mcMorran: buildMcMorran,
    carnegie: buildCarnegie, harrington: buildHarrington,
    courthouse: buildCourthouse, edisonDepot: buildEdison,
    huronLightship: buildLightship, fortGratiotLight: buildFortGratiot,
    federal: buildFederal, imperial: buildImperial,
    sarniaCityHall: buildCityHall, lawrenceHouse: buildLawrence,
    stonesBones: buildStonesBones, birchwood: buildBirchwood, sc4: buildSC4,
    church: buildChurch, school: buildSchool, bar: buildBar, store: buildStore };
  Object.keys(CHURCH_VARIANTS).forEach(function (k) {
    BUILDERS['church-' + k] = buildChurchVariant(CHURCH_VARIANTS[k]); });
  Object.keys(SP_VARIANTS).forEach(function (k) {
    BUILDERS['sp-' + k] = buildSPVariant(SP_VARIANTS[k]); });

  /* World door points (corridor metres). Hero doors from
   * data/heroes-placement.json fronts; others from data/index.json
   * named/address points, offset to facade (estimated, labelled). */
  var ENTRIES = [
    { key: 'sperrys', name: "Sperry's", x: 2068, z: 2494, rotYDeg: -90, from: 1923, to: 2100 },
    { key: 'mcMorran', name: 'McMorran Place', x: 1932, z: 2345, rotYDeg: -90, from: 1960, to: 2100 },
    { key: 'carnegie', name: 'Carnegie Center', x: 1896, z: 3101, rotYDeg: 90, from: 1904, to: 2100 },
    { key: 'harrington', name: 'Harrington Inn', x: 2118, z: 3019, rotYDeg: 90, from: 1896, to: 2100 },
    { key: 'courthouse', name: 'County Building', x: 2341, z: 2334, rotYDeg: 180, from: 1954, to: 2100 },
    { key: 'edisonDepot', name: 'Edison Depot', x: 1966, z: 159, rotYDeg: -140, from: 1858, to: 2100 },
    { key: 'huronLightship', name: 'Huron Lightship', x: 1912, z: 1179, rotYDeg: 180, from: 1920, to: 2100 },
    { key: 'fortGratiotLight', name: 'Keeper duplex', x: 2222, z: -672, rotYDeg: -90, from: 1874, to: 2100 },
    { key: 'federal', name: 'Federal Building', x: 1970, z: 2746, rotYDeg: 0, from: 1877, to: 2100 },
    { key: 'imperial', name: 'Imperial Theatre', x: 3499, z: 3048, rotYDeg: 82, from: 1936, to: 2100 },
    { key: 'sarniaCityHall', name: 'Sarnia City Hall', x: 3498, z: 2779, rotYDeg: 90, from: 1965, to: 2100 },
    { key: 'lawrenceHouse', name: 'Lawrence House', x: 3396, z: 3356, rotYDeg: -90, from: 1892, to: 2100 },
    { key: 'stonesBones', name: "Stones 'N Bones", x: 3499, z: 2866, rotYDeg: 90, from: 1994, to: 2100 },
    { key: 'birchwood', name: 'Birchwood Mall', x: -192, z: -3990, rotYDeg: -90, from: 1990, to: 2100 },
    { key: 'sc4', name: 'SC4 Main Building', x: 1832, z: 2434, rotYDeg: 90, from: 1923, to: 2100 },
    { key: 'church', name: 'Grace Episcopal Church', x: 1918, z: 3188, rotYDeg: 90, from: 1891, to: 2100 },
    { key: 'school', name: 'Classroom', x: 795, z: 5459, rotYDeg: 90, from: 1900, to: 2100 },
    { key: 'bar', name: 'Brass Rail Bar', x: 2098, z: 2337, rotYDeg: -90, from: 1910, to: 2100 },
    { key: 'church-colonial', name: 'Colonial Woods Missionary Church', x: 466, z: -1072, rotYDeg: 180, from: 1950, to: 2100 },
    { key: 'church-stjohnucc', name: "St. John's UCC", x: 1823, z: 2960, rotYDeg: 180, from: 1880, to: 2100 },
    { key: 'church-olm', name: 'Our Lady of Mercy', x: 3823, z: 2334, rotYDeg: 180, from: 1880, to: 2100 },
    { key: 'church-standrews', name: "St. Andrew's Presbyterian", x: 3535, z: 2740, rotYDeg: 180, from: 1880, to: 2100 },
    { key: 'church-holytrinityukr', name: 'Holy Trinity Ukrainian Orthodox', x: 7144, z: 1666, rotYDeg: 180, from: 1920, to: 2100 },
    { key: 'church-demetrios', name: 'St. Demetrios Greek Orthodox', x: 6833, z: -42, rotYDeg: 180, from: 1950, to: 2100 },
    { key: 'church-lds', name: 'Latter-day Saints meetinghouse', x: 6949, z: -586, rotYDeg: 180, from: 1960, to: 2100 },
    { key: 'church-dunlop', name: 'Dunlop Central United', x: 5448, z: 945, rotYDeg: 180, from: 1960, to: 2100 },
    { key: 'church-stgeorge', name: "St. George's Ukrainian Catholic", x: 6564, z: 927, rotYDeg: 180, from: 1950, to: 2100 },
    { key: 'church-firstpres', name: 'First Presbyterian Church', x: 1652, z: 3072, rotYDeg: 180, from: 1895, to: 2100 },
    { key: 'church-gracechurch', name: 'Grace Episcopal Church', x: 1900, z: 3038, rotYDeg: 180, from: 1891, to: 2100 },
    { key: 'church-stjoseph', name: 'St. Joseph Catholic Church', x: 2033, z: 3776, rotYDeg: 180, from: 1923, to: 2100 },
    { key: 'church-trinityluth', name: 'Trinity Lutheran Church', x: 1386, z: 3631, rotYDeg: 180, from: 1942, to: 2100 },
    { key: 'church-centralunited', name: 'Central United Church', x: 3833, z: 2812, rotYDeg: 180, from: 1883, to: 2100 },
    { key: 'church-rivercity', name: 'River City Vineyard', x: 4273, z: 2694, rotYDeg: 180, from: 1990, to: 2100 },
    { key: 'church-stmary', name: 'St. Mary Catholic Church', x: 979, z: -960, rotYDeg: 180, from: 1956, to: 2100 },
    { key: 'church-ststephen', name: 'St. Stephen Catholic Church', x: 1380, z: 2016, rotYDeg: 180, from: 1950, to: 2100 },
    { key: 'church-allenton', name: 'St. John the Evangelist, Allenton', x: -12500, z: 514, rotYDeg: 180, from: 1900, to: 2100 },
    { key: 'sp-phhs', name: 'Port Huron High School', x: -70, z: 3166, rotYDeg: 180, from: 1957, to: 2100 },
    { key: 'sp-northernph', name: 'Port Huron Northern', x: 421, z: -2674, rotYDeg: 180, from: 1965, to: 2100 },
    { key: 'sp-glss', name: 'Great Lakes Secondary', x: 6895, z: 3742, rotYDeg: 180, from: 1961, to: 2100 },
    { key: 'sp-ncivs', name: 'NCIVS Library', x: 5382, z: 250, rotYDeg: 180, from: 1957, to: 2100 },
    { key: 'sp-lambtongym', name: 'Lambton College Athletics', x: 8387, z: 2736, rotYDeg: 180, from: 1966, to: 2100 },
    { key: 'sp-arena', name: 'Progressive Auto Sales Arena', x: 8333, z: 2552, rotYDeg: 180, from: 1998, to: 2100 },
    { key: 'sp-librarymain', name: 'Main Library', x: 2319, z: 2420, rotYDeg: 180, from: 1967, to: 2100 },
    { key: 'sp-firebay', name: 'Fire Station No. 3', x: 402, z: -1154, rotYDeg: 180, from: 1950, to: 2100 },
    { key: 'sp-cityhallph', name: 'Port Huron City Hall', x: 2450, z: 2374, rotYDeg: 180, from: 1978, to: 2100 },
    { key: 'sp-sarniacityhall', name: 'Sarnia City Hall', x: 3516, z: 2798, rotYDeg: 180, from: 1965, to: 2100 },
    { key: 'store', name: 'Downtown store', x: 2078, z: 2620, rotYDeg: -90, from: 1880, to: 2100 }
  ];

  function buildInterior(key, eraYear) {
    var b = BUILDERS[key];
    if (!b) return null;
    return b(clamp(Math.round(eraYear || 2026), 1850, 2026));
  }
  function nearestEntry(x, z, eraYear, maxDist) {
    var best = null, bd = maxDist || 14;
    ENTRIES.forEach(function (e) {
      if (eraYear < e.from || eraYear > e.to) return;
      var d = Math.hypot(e.x - x, e.z - z);
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  }
  function clampToInterior(group, pos) {
    var u = group.userData, b = u.bounds;
    var x = clamp(pos.x, b.x0, b.x1), z = clamp(pos.z, b.z0, b.z1);
    return { x: x, z: z, y: floorYAt(group, x, z, pos.y || 0) };
  }
  function floorYAt(group, x, z, currentY) {
    var u = group.userData, i, s;
    for (i = 0; i < (u.stairZones || []).length; i++) {
      s = u.stairZones[i];
      if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) {
        var t = s.dir > 0 ? (z - s.z0) / (s.z1 - s.z0)
                          : (s.z1 - z) / (s.z1 - s.z0);
        return s.y0 + clamp(t, 0, 1) * (s.y1 - s.y0);
      }
    }
    var best = u.floors[0], bd = 1e9;
    u.floors.forEach(function (f) {
      var d = Math.abs(f - (currentY || 0));
      if (d < bd) { bd = d; best = f; }
    });
    return best;
  }
  function disposeInterior(group) {
    group.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
  }
  window.PHTMBuildingInteriors = { buildInterior: buildInterior,
    nearestEntry: nearestEntry, clampToInterior: clampToInterior,
    floorYAt: floorYAt, disposeInterior: disposeInterior,
    entries: ENTRIES, builders: Object.keys(BUILDERS) };
})();
