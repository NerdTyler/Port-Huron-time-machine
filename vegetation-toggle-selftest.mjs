// Vegetation hide toggle selftest (the maintainer 2026-12-26:
// "allow the time machine to hide trees and bushes and such")
import fs from 'fs';import vm from 'vm';
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m)}};
const idx=fs.readFileSync('site/index.html','utf8');
ok(idx.includes('id="vegOn"'),'checkbox in sliders panel');
ok(idx.includes('Trees &amp; bushes'),'labelled Trees & bushes');
ok(idx.includes("e.code==='KeyT'"),'T key toggles');
ok(idx.includes('edge(12)'),'Deck D-pad up toggles');
ok(idx.includes('phtm-veg-hidden'),'persisted choice');
ok(idx.includes("q.has('veg')"),'?veg= URL param');
ok(idx.includes('veg:PHTMVegetation.on?1:0'),'share link carries veg state');
ok(idx.includes('t.m.userData.eraVisible=on'),'canopy tiles culling-aware');
ok(idx.includes('forestMeshes)f.m.visible=on'),'pre-settlement forest hides');
ok(idx.includes('landmarkTrees)t.g.visible=on'),'landmark oaks hide');
ok(idx.includes('PHTMVegetation.on&&('),'era matrix recompute skipped hidden');
ok(idx.includes("VEG_NAMES=new Set(['hedge'"),'yard hedge/garden name scan');
for(const f of ['churches-reference','koa-cabins','schools-public-reference',
 'streetview-surroundings','victorian-homes','hospitals']){
 const s=fs.readFileSync(`site/${f}.js`,'utf8');
 ok(s.includes('B.veg||(B.veg=new Batch())')||s.includes('VB=B.veg'),
   f+' trees/shrubs into veg sub-batch');
 ok(s.includes('PHTMVegetation.register(vg)'),f+' registers veg group');
}
// registry logic: extract inline script and run it
const m=idx.match(/\/\* Vegetation hide toggle[\s\S]*?<\/script>/);
ok(!!m,'registry script present');
function run(search,stored){
 const store={};if(stored!=null)store['phtm-veg-hidden']=stored;
 const ctx={window:{},location:{search},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},
  document:{getElementById:()=>null},URLSearchParams};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(m[0].replace(/<\/script>$/,''),ctx);
 return{ctx,store};
}
let r=run('',null);
ok(r.ctx.PHTMVegetation.on===true,'default shown');
const o={visible:true,userData:{},parent:{}};
r.ctx.PHTMVegetation.register(o);
r.ctx.PHTMVegetation.set(false);
ok(o.visible===false&&r.store['phtm-veg-hidden']==='1','hide + persist');
r.ctx.PHTMVegetation.set(true);
ok(o.visible===true&&r.store['phtm-veg-hidden']==='0','show + persist');
const eraHidden={visible:false,userData:{},parent:{}};
r.ctx.PHTMVegetation.register(eraHidden);
r.ctx.PHTMVegetation.set(false);r.ctx.PHTMVegetation.set(true);
ok(eraHidden.visible===false,'era-hidden veg stays hidden on show');
r=run('?veg=0',null);ok(r.ctx.PHTMVegetation.on===false,'?veg=0 starts hidden');
r=run('?veg=1','1');ok(r.ctx.PHTMVegetation.on===true,'?veg=1 overrides persisted');
r=run('','1');ok(r.ctx.PHTMVegetation.on===false,'persisted hidden restored');
const late={visible:true,userData:{},parent:{}};
r.ctx.PHTMVegetation.register(late);
ok(late.visible===false,'late-registered veg starts hidden');
console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail?1:0);
