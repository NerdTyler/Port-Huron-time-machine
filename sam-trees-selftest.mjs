// Sam-form trees selftest: species-split tiles, envelope, seasons tag,
// birch stem split, tri budget. Source-level (renderer proof = screenshots).
import { readFileSync } from 'fs';
const idx = readFileSync(new URL('./site/index.html', import.meta.url), 'utf8');
const sea = readFileSync(new URL('./site/seasons-weather.js', import.meta.url), 'utf8');
const trees = JSON.parse(readFileSync(new URL('./site/data/trees.json', import.meta.url)));
let fail = 0;
const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) fail++; };

// species data unchanged: 6 species, known census
const sp = [0, 0, 0, 0, 0, 0];
for (const t of trees.t) sp[t[3]]++;
ok(trees.t.length === 601375, `tree count ${trees.t.length}`);
ok(sp.join(',') === '39392,260602,218478,81643,667,593', `species census ${sp}`);

// tri budget: pine 44, oak/maple/willow/cottonwood 70, birch 40+24
const tris = [44, 70, 70, 64, 70, 70];
const wavg = tris.reduce((a, v, i) => a + v * sp[i], 0) / trees.t.length;
ok(Math.abs(wavg - 67.5) < 0.15, `weighted tri/instance ${wavg.toFixed(1)} (was 72.9)`);
ok(wavg < 72.9, 'tri budget below old cone/blob');

// geometry + envelope normalisation present
for (const s of ['SP_GEO', 'mergeParts', 'envScale', 'normGeo',
  'tierP(0.95,0.62,0.55)', 'birchStems', 'birchTrunkGeo', 'birchCanopyGeo',
  'vertexColors:true', 'm.userData.species=sp', 'm.userData.isPine=sp===0',
  'bySp[t[3]>=0&&t[3]<6?t[3]:1].push(t)',
  'if(sp===3)ch.entries.push(mkMesh(sorted,birchTrunkGeo,[ch.x,ch.z],sp,birchTrunkMat,false))'])
  ok(idx.includes(s), `index has ${s}`);
// envelope tops match old cone (1.12) / blob (1.50)
ok(idx.includes('tierP(0.48,0.55,1.08)],1.12)'), 'pine envelope top 1.12');
ok((idx.match(/\],1\.50\)/g) || []).length >= 4, 'round envelope top 1.50');
// old two-geometry path gone from tree block (forest block keeps its own)
ok(!idx.includes('mk(pine,cone);mk(round,blob)'), 'old pine/round mk removed');
// era thinning + veg toggle still generic over treeMeshes
ok(idx.includes('for(const t of treeMeshes)t.m.count=Math.floor(t.base*planted)'),
  'era count-thinning generic');
ok(idx.includes('for(const t of treeMeshes){t.m.userData.eraVisible=on;'),
  'veg toggle generic');
// birch trunk mesh: no instance colour (colorize=false path)
ok(idx.includes('if(colorize){col.setHSL'), 'colour only when colorize');
// seasons: pine/species from tag, hashed mix only fallback
ok(sea.includes('mesh.userData.isPine!=null'), 'seasons pine from tag');
ok(sea.includes('SPECIES[mesh.userData.species]'), 'seasons species from tag');
ok(sea.includes('var sp=t.species||mix['), 'true species preferred over hashed mix');
ok(sea.includes("mesh.geometry.type==='ConeGeometry'"), 'geometry fallback retained');
console.log(fail ? `${fail} FAIL` : 'ALL PASS');
process.exit(fail ? 1 : 0);
