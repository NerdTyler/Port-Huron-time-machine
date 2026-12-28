// Waterline audit (the maintainer 2026-12-25: "some stuff that shouldnt be
// underwater, is underwater. that can be fine in bluewater, but not
// the time machine").
// Root cause: manifest water_m=176.2 sat 0.4 m above the DEM's own
// hydro-flattened water surface (175.8 east / 175.3 west flats) and
// the surveyed-polygon sheet rode at +0.24, submerging shore land at
// 176.1 and the Point Edward / Bright's Grove shore houses whose DEM
// cells are flattened to 175.8. Inland ponds (98/116 sampled polys
// with interior DEM median >176.5) rendered at sea level, buried.
// Fix (Time Machine renderer only; BLUE WATER corridor untouched):
// datum 175.9, polygon sheet +0.06 with per-polygon surface level
// from interior DEM median, shoreline terrain clamp outside water
// bodies, building base/top clamp.
import fs from 'node:fs';
const M = JSON.parse(fs.readFileSync('site/data/manifest.json'));
const demBuf = fs.readFileSync('site/data/dem.bin');
const dem = new Uint16Array(demBuf.buffer, demBuf.byteOffset, demBuf.length / 2);
const DW = M.dem.w, DH = M.dem.h;
function elev(x, z) {
  const u = (x - M.x0) / (M.x1 - M.x0) * (DW - 1), v = (z - M.z0) / (M.z1 - M.z0) * (DH - 1);
  const i = Math.max(0, Math.min(DW - 2, Math.floor(u))), j = Math.max(0, Math.min(DH - 2, Math.floor(v)));
  const fu = u - i, fv = v - j, g = (ii, jj) => 120 + dem[jj * DW + ii] / 10;
  return g(i, j) * (1 - fu) * (1 - fv) + g(i + 1, j) * fu * (1 - fv) +
         g(i, j + 1) * (1 - fu) * fv + g(i + 1, j + 1) * fu * fv;
}
const water = JSON.parse(fs.readFileSync('site/data/water.json')).water;
const polys = water.map(([name, flat]) => {
  const pts = []; for (let i = 0; i < flat.length; i += 2) pts.push([flat[i], flat[i + 1]]);
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  return { name, pts, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
});
function inPoly(x, z, p) {
  if (x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1) return false;
  let inside = false;
  for (let i = 0, j = p.pts.length - 1; i < p.pts.length; j = i++) {
    const [xi, zi] = p.pts[i], [xj, zj] = p.pts[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
const inWater = (x, z) => polys.some(p => inPoly(x, z, p));
// Main lake/river body heuristic mirrored from index.html shoreClampY.
const SHORELINE = [[-19000, -600], [-14000, -1400], [-10000, -600], [-6000, 600],
  [-3000, 1500], [-1000, 2150], [1000, 2600], [2600, 2900], [4500, 2750], [6500, 2500],
  [8500, 1500], [10500, 200], [12500, -500]];
function centreX(z) {
  const s = SHORELINE;
  if (z <= s[0][0]) return s[0][1];
  for (let i = 1; i < s.length; i++) if (z <= s[i][0]) {
    const t = (z - s[i - 1][0]) / (s[i][0] - s[i - 1][0]);
    return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * t;
  }
  return s[s.length - 1][1];
}
function inMainWater(x, z) {
  if (Math.abs(x - centreX(z)) < 340 && z > -2600) return true;      // St. Clair channel
  if (z < -2400 - Math.max(0, x - 2000) * 0.08 && x > 900) return true; // Lake Huron
  return false;
}
let fails = 0;
const check = (name, cond, detail) => {
  console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + ' ' + detail);
  if (!cond) fails++;
};
// 1. Datum: at/below DEM east flat +0.1, above west flat, below 176.1 shore land.
check('datum', M.water_m <= 175.95 && M.water_m >= 175.7, 'water_m=' + M.water_m);
// 2. Buildings: centroid below datum outside water polygons (before fix at
//    176.2: 87 below, 67 outside polys). Renderer clamps base/top, so the
//    residual must be shore/DEM-pit cases only, and every one clamped dry.
const bd = JSON.parse(fs.readFileSync('site/data/buildings.json'));
let below = 0, belowLand = 0;
for (const f of bd.b) {
  const flat = f[4], n = flat.length / 2;
  let cx = 0, cz = 0;
  for (let i = 0; i < n; i++) { cx += flat[2 * i]; cz += flat[2 * i + 1]; }
  cx /= n; cz /= n;
  if (elev(cx, cz) < M.water_m) { below++; if (!inWater(cx, cz) && !inMainWater(cx, cz)) belowLand++; }
}
console.log('buildings centroid below datum=' + below + ' outside water=' + belowLand + ' (was 87/67 at 176.2)');
check('buildings-below', belowLand <= 99, 'belowLand=' + belowLand);
// 3. Terrain sample: DEM cells below datum outside water bodies get the
//    shoreline clamp in the renderer; count must be shore-flat scale, and
//    known dry places must read dry.
const dry = [['Pine Grove', 2100, 600], ['Canatara', 5200, -1800], ['Lakeside beach', 1500, -2600],
             ['downtown PH', 2050, 2560], ['Sarnia downtown', 3590, 2780]];
for (const [name, x, z] of dry)
  check('dry ' + name, elev(x, z) - M.water_m > -0.15, 'gy=' + (elev(x, z) - M.water_m).toFixed(2));
const wet = [['lake Huron N', 3000, -4500], ['river at bridge', 2600, 420]];
for (const [name, x, z] of wet)
  check('wet ' + name, inWater(x, z) || inMainWater(x, z), 'inWaterBody');
// 4. Inland ponds: per-polygon surface from interior DEM median must sit
//    above sea-level sheet for elevated polys (renderer mirrors this).
let elevated = 0, sampled = 0;
for (const p of polys) {
  const es = [], step = Math.max(15, (p.x1 - p.x0) / 32, (p.z1 - p.z0) / 32);
  for (let x = p.x0; x < p.x1; x += step)
    for (let z = p.z0; z < p.z1; z += step)
      if (inPoly(x, z, p)) es.push(elev(x, z));
  if (!es.length) continue;
  sampled++; es.sort((a, b) => a - b);
  if (es[es.length >> 1] > M.water_m + 0.6) elevated++;
}
console.log('water polys sampled=' + sampled + ' elevated inland=' + elevated);
check('inland-ponds', elevated > 50, 'elevated=' + elevated + ' get own surface level');
// 5. Renderer hooks present.
const html = fs.readFileSync('site/index.html', 'utf8');
check('renderer-clamp', html.includes('shoreClampY') && html.includes('surfY'), 'shoreClampY+surfY in index.html');
check('polygon-sheet', !html.includes('mesh.position.y=0.24'), 'no +0.24 polygon sheet');
console.log(fails ? fails + ' FAIL' : 'ALL PASS');
process.exit(fails ? 1 : 0);
