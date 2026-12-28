import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const R = require('./site/rivers-swim.js');
let pass=0, fail=0;
const ok=(name,cond)=>{ if(cond){pass++;} else {fail++; console.log('FAIL',name);} };
const near=(a,b,e=0.25)=>Math.abs(a-b)<=e;

// Current geography: St Clair south fast, Black east slow, lake gentle
let c=R.currentAt(2325,1500,8);
ok('stclair south', c.z>1.4 && Math.abs(c.x)<0.3 && c.water==='St. Clair River');
c=R.currentAt(2325,1500,1);
ok('stclair bank calmer', c.speed<0.8);
c=R.currentAt(1500,2620,4);
ok('black east slow', c.x>0.3 && c.speed<0.7 && c.water==='Black River');
c=R.currentAt(2400,-3000,6);
ok('lake drift south', c.z>0.25 && c.speed<0.6 && c.water==='Lake Huron');
// downstream carry: idle swimmer in St Clair moves south ~current
let s=R.swimStep({eye:R.SWIM.eyeAbove},{x:0,z:0,vertical:0},
  R.currentAt(2325,1500,8),1,{});
ok('current carries', s.dz>1.4 && Math.abs(s.dx)<0.3);
// upstream swim barely gains in channel, gains in Black River
s=R.swimStep({eye:0.58},{x:0,z:-1,vertical:0},R.currentAt(2325,1500,8),1,{});
ok('upstream stclair hard', s.dz>-0.8);
s=R.swimStep({eye:0.58},{x:-1,z:0,vertical:0},R.currentAt(1500,2620,4),1,{});
ok('upstream black possible', s.dx<-0.7);
// buoyancy: head above default, dive/surface clamp, no death state
s=R.swimStep({eye:0.58},{x:0,z:0,vertical:0},{x:0,z:0},1,{});
ok('head above', near(s.eye,0.58,0.01));
let eye=0.58;
for(let i=0;i<40;i++) eye=R.swimStep({eye},{x:0,z:0,vertical:-1},{x:0,z:0},0.1,{}).eye;
ok('dive floor', near(eye,R.SWIM.diveEye,0.05));
for(let i=0;i<40;i++) eye=R.swimStep({eye},{x:0,z:0,vertical:1},{x:0,z:0},0.1,{}).eye;
ok('surface returns', eye>0.7);
// ice slows, never kills
let warm=R.swimStep({eye:0.58},{x:1,z:0,vertical:0},{x:0,z:0},1,{});
let icy=R.swimStep({eye:0.58},{x:1,z:0,vertical:0},{x:0,z:0},1,{ice:true});
ok('ice slower', icy.dx<warm.dx && icy.dx>0.7);
// swimmable gates: depth, deck above water, fly/inside/driving
ok('deep swims', R.isSwimmable(-3,0,{}));
ok('wading no swim', !R.isSwimmable(-0.3,0,{}));
ok('deck no swim', !R.isSwimmable(-8,24,{}));
ok('fly no swim', !R.isSwimmable(-8,0,{fly:true}));
ok('inside no swim', !R.isSwimmable(-8,0,{inside:true}));
ok('driving no swim', !R.isSwimmable(-8,0,{driving:true}));
// era clarity: industrial murk < modern clear; depth mix monotonic
ok('clarity era', R.clarityAt(1950).clarity<R.clarityAt(2026).clarity);
ok('clarity preindustrial mid',
   R.clarityAt(1860).clarity>R.clarityAt(1950).clarity);
ok('depth mix', R.depthMix(0.2)<0.1 && R.depthMix(4)>0.4 && R.depthMix(12)>0.95);
// sprint faster than cruise
let cruise=R.swimStep({eye:0.58},{x:1,z:0,vertical:0},{x:0,z:0},1,{});
let sprint=R.swimStep({eye:0.58},{x:1,z:0,vertical:0},{x:0,z:0},1,{sprint:true});
ok('sprint', sprint.dx>cruise.dx*1.4);

console.log(`rivers-swim selftest: ${pass} PASS / ${fail} FAIL`);
process.exit(fail?1:0);
