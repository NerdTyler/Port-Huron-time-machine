/* Ghosts toggle selftest (the maintainer 2026-12-27 "make seeing ghosts an option").
 * Static wiring checks + registry behaviour in a fake DOM. */
import fs from 'node:fs';
const root=new URL('.',import.meta.url).pathname;
const read=p=>fs.readFileSync(root+p,'utf8');
let pass=0,fail=0;
const ok=(name,cond)=>{if(cond){pass++;console.log('PASS',name);}
 else{fail++;console.log('FAIL',name);}};

const index=read('site/index.html');
const ghosts=read('site/ghosts.js');
ok('ghosts.js loaded before modules',
  index.indexOf('ghosts.js?v=')>0 &&
  index.indexOf('ghosts.js?v=')<index.indexOf('census-people.js?v='));
ok('default on (current behaviour)',/var on=true;/.test(ghosts));
ok('URL ?ghosts= wins',ghosts.includes("q.has('ghosts')"));
ok('persisted choice',ghosts.includes('phtm-ghosts-hidden'));
ok('checkbox in era panel',ghosts.includes("id=\"ghostsOn\"")&&
  ghosts.includes('Ghosts (demolished / unknown-year)'));
ok('G key',ghosts.includes("e.code==='KeyG'"));
ok('Deck D-pad down (13)',ghosts.includes('buttons[13]'));
ok('share link carries ghosts',index.includes('ghosts:PHTMGhosts.on?1:0'));
ok('unknown-year buckets respect toggle',
  index.includes('mesh.userData.eraVisible=PHTMGhosts.on||year>=2026'));
ok('era-ghost materials respect toggle',
  index.includes('mat.opacity=year>=2026?1:(PHTMGhosts.on?0.25:0)'));
ok('ghost labels hidden when off',
  index.includes("if(r&&r.state==='ghost'&&!PHTMGhosts.on)continue"));
ok('__ghostApply wired',index.includes('window.__ghostApply='));
ok('help line mentions G',index.includes('<b>G</b> ghosts on/off'));
ok('demolished slabs register',
  read('site/demolished.js').includes('PHTMGhosts.register(m)'));
ok('plaza foundations register',
  read('site/plaza-demolished.js').includes("gm.name='ghost:plaza-foundations'")&&
  read('site/plaza-demolished.js').includes('PHTMGhosts.register(gm)'));
ok('highrise ghost shells register',
  (read('site/highrise-textures.js').match(/PHTMGhosts\.register/g)||[]).length>=2);
ok('storefront ghost mats refresh',
  read('site/storefronts.js').includes('refreshGhosts'));
ok('Sarnia General ghost registers',
  read('site/models-program.js').includes("hc.key==='sarniaGeneral'"));

/* registry behaviour with a fake DOM */
const store={};
globalThis.window=globalThis;
globalThis.location={search:'?ghosts=0'};
globalThis.localStorage={getItem:k=>store[k]??null,
 setItem:(k,v)=>{store[k]=v;}};
globalThis.document={readyState:'complete',
 getElementById:()=>null,addEventListener:()=>{}};
globalThis.addEventListener=()=>{};
eval(ghosts.replace(/'use strict';/,''));
ok('?ghosts=0 starts hidden',PHTMGhosts.on===false);
const parent={};
const mesh={isMesh:true,userData:{},visible:true,parent,
 traverse(fn){fn(this);}};
PHTMGhosts.register(mesh);
ok('registered ghost hidden + noMerge',
  mesh.visible===false&&mesh.userData.noMerge===true);
PHTMGhosts.set(true);
ok('toggle on shows + persists',
  mesh.visible===true&&store['phtm-ghosts-hidden']==='0');
PHTMGhosts.set(false);
ok('toggle off hides + persists',
  mesh.visible===false&&store['phtm-ghosts-hidden']==='1');
const solid={isMesh:true,userData:{},visible:false,parent,
 traverse(fn){fn(this);}};
PHTMGhosts.register(solid);PHTMGhosts.set(true);
ok('was-hidden stays hidden',solid.visible===false);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail?1:0);
