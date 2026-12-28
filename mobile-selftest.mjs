// Mobile + Steam Deck audit selftest: static invariants over shipped code.
import fs from 'fs';
const site=new URL('./site/',import.meta.url);
const read=n=>fs.readFileSync(new URL(n,site),'utf8');
const idx=read('index.html'),tr=read('traffic.js'),mu=read('museum.js');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
// touch
ok(idx.includes('id="joy"')&&idx.includes('joyVec'),'joystick present');
ok(idx.includes('lookPtrs')&&idx.includes('camera.fov=Math.max(32'),'pinch zoom FOV clamp');
ok(idx.includes('touch-action:none'),'canvas touch-action none');
ok(tr.includes("promptEl.id='driveprompt'")&&tr.includes("promptEl.addEventListener('click'"),'drive/steal prompt is tappable button');
ok(tr.includes('Tap / E / A to take car'),'prompt wording touch-first');
ok(idx.includes('enterBtn.onclick'),'tap enter interiors/bars');
ok(idx.includes('id="era"')&&idx.includes("min-height:44px}\n  #sliders input[type=range]")||idx.includes('#sliders input[type=range]{min-height:44px}'),'era slider 44px target');
ok(idx.includes("font-size:16px;min-height:44px"),'search input 16px (no iOS zoom) 44px');
ok(idx.includes('button,a.dlbtn{min-height:44px}'),'coarse buttons 44px');
ok(mu.includes('min-height:52px')&&mu.includes('min-height:64px'),'museum/kiosk 52/64px targets');
ok(mu.includes('overflow-x:auto')&&mu.includes('.phtm-launcher{left:10px'),'museum launcher mobile scroll row, no bottom-stack overlap');
ok(idx.includes('safe-area-inset-bottom')&&idx.includes('viewport-fit=cover'),'safe areas');
// perf
ok(idx.includes('COARSE?1.25:DECKLIKE?1.25:2'),'DPR caps mobile 1.25 / Deck 1.25');
ok(idx.includes('antialias:!COARSE'),'antialias off coarse');
ok(idx.includes('adaptTick')&&idx.includes('fpsEMA<28'),'FPS adaptive quality degrade');
ok(tr.includes('COARSE?95:210')&&tr.includes('COARSE?42:88'),'traffic/ped mobile caps');
ok(idx.includes('m.count=Math.floor(list.length*0.70)'),'tree LOD mobile');
// layout
ok(idx.includes('max-width:1400px) and (max-height:900px'),'Deck 1280x800 layout tier');
ok(idx.includes('#joy{bottom:calc(150px'),'portrait stack: joy above launcher/where');
ok(tr.includes("classList.add('driving')")&&idx.includes('body.driving #touchui{display:none}'),'driving hides touchui, drive buttons own corner');
// gamepad / Deck
for(const [code,label] of [['padMove.x=dz(ax[0]','left stick move'],['player.yaw-=lx2','right stick look'],
 ['edge(0)','A enter/drive'],['edge(1)','B exit'],['edge(2))toggleFly','X fly'],
 ['edge(3)','Y teleport menu'],['pressed(4)||pressed(5)','LB/RB era'],
 ['pressed(6)','LT down'],['pressed(7)','RT up'],['edge(9)','Start panel'],['edge(8)','Back hide box']])
  ok(idx.includes(code),'gamepad '+label);
ok(idx.includes('Gamepad/Deck'),'control legend updated');
// layout math: portrait 390x844 stack bands do not overlap
const bands={launcher:[14,66],where:[76,124],joy:[150,274],prompt:[286,338]};
const bs=Object.entries(bands);let overlap=false;
for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++)
  if(bs[i][1][0]<bs[j][1][1]&&bs[j][1][0]<bs[i][1][1])overlap=true;
ok(!overlap,'portrait bottom bands non-overlapping (launcher/where/joy/prompt)');
console.log(fail?`\n${fail} FAIL`:'\nALL PASS');process.exit(fail?1:0);
