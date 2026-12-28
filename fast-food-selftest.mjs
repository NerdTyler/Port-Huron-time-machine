// Fast food signage selftest (the maintainer 2026-12-26)
import fs from 'fs';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
global.window = {};
global.THREE = {
  Group: class { constructor(){this.children=[];this.userData={};} add(o){this.children.push(o);} },
  BufferGeometry: class { setAttribute(){} setIndex(){} },
  Float32BufferAttribute: class {},
  Mesh: class { constructor(){this.position={set(){}}; this.rotation={};} },
  MeshLambertMaterial: class {}, MeshBasicMaterial: class {},
  PlaneGeometry: class {}, CanvasTexture: class {},
};
global.document = { createElement: () => ({ width:0, height:0,
  getContext: () => ({ fillRect(){}, fillText(){},
    measureText: () => ({ width: 100 }) }) }) };
eval(fs.readFileSync(new URL('./site/fast-food.js', import.meta.url), 'utf8'));
const FF = window.PHTMFastFood;
ok(!!FF, 'module loads');
ok(FF.sites.length === 75, '75 sites, got ' + FF.sites.length);
const c26 = FF.census(2026), c60 = FF.census(1960), c50 = FF.census(1950);
ok(c26.standing === 75, '2026 standing 75');
ok(c26.freestanding === 53 && c26.inline === 17 && c26.iceCream === 5,
   'form split 53/17/5');
ok(c60.standing === 5 && c60.iceCream === 5, '1960 ice-cream era only');
ok(c50.standing === 0, '1950 none');
ok(c26.logosCopied === 0, 'no copied logos');
ok(FF.sites.every(s => FF.chains[s[0]]), 'every site has chain spec');
ok(FF.sites.some(s => s[0] === "McDonald's" && s[1] === -549),
   "McDonald's 24th Ave site present");
ok(FF.sites.some(s => s[0] === 'A&W' && s[1] === 7946),
   'A&W Exmouth present');
const g = FF.build(2026, () => 1.5);
ok(g.userData.counts.standing === 75, 'build counts 75');
ok(g.userData.tris > 5000, 'geometry built, tris=' + g.userData.tris);
const g60 = FF.build(1960, () => 0);
ok(g60.userData.counts.standing === 5, 'build 1960 counts 5');
const mp = fs.readFileSync(new URL('./site/models-program.js', import.meta.url), 'utf8');
ok(mp.includes('PHTMFastFood.build'), 'wired in models-program');
const idx = fs.readFileSync(new URL('./site/index.html', import.meta.url), 'utf8');
ok(idx.includes('fast-food.js'), 'script tag in index');
console.log(`fast-food-selftest ${pass} PASS ${fail} FAIL`);
process.exit(fail ? 1 : 0);
