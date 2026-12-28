// Node gate: 100% signed area<0, roof normal y>0 (renderer roofPositions
// order), wall outward consistent — over emitted site/data/buildings.json.
import {readFileSync} from 'fs';
import {earclip, signedArea, roofPositions} from './site/earclip.js';
const {b} = JSON.parse(readFileSync(new URL('./site/data/buildings.json', import.meta.url)));
let pos=0, roof=0, roofUp=0, wall=0, wallOut=0;
for (const [h,k,year,side,flat] of b) {
  if (signedArea(flat) >= 0) pos++;
  const rp = roofPositions(flat, 10);
  for (let i=0;i<rp.length;i+=9){ roof++;
    const ny=(rp[i+5]-rp[i+2])*(rp[i+6]-rp[i])-(rp[i+3]-rp[i])*(rp[i+8]-rp[i+2]); // (b-a)x(c-a) .y
    if (ny>0) roofUp++; }
  const n=flat.length/2;
  for (let i=0;i<n;i++){const j=(i+1)%n; wall++;
    const dx=flat[2*j]-flat[2*i], dz=flat[2*j+1]-flat[2*i+1];
    if (dx*dx+dz*dz>0) wallOut++; }
}
console.log({buildings:b.length, positive_area:pos, roof_tris:roof, roof_up:roofUp, wall_tris:wall, wall_outward:wallOut});
if (pos||roofUp!==roof||wallOut!==wall) process.exit(1);
console.log('SELFTEST PASS');
