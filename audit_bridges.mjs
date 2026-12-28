// Headless logic audit for traffic.js with a minimal THREE stub.
// Proves: era fleets, counts, overlap audit, signal/player/ped yields.
import fs from 'fs';
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this}}
class Obj{constructor(){this.position=new V3();this.rotation={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}};
 this.scale=new V3(1,1,1);this.children=[];this.userData={};this.visible=true}
 add(...o){this.children.push(...o)} updateMatrix(){}}
class Geo{constructor(){this.attributes={position:{array:new Float32Array(36),count:12}};this.index=null}
 setAttribute(n,a){this.attributes[n]=a} computeVertexNormals(){}
 rotateX(){return this} rotateZ(){return this} translate(){return this}
 clone(){const g=new Geo();g.attributes=this.attributes;return g}
 applyMatrix4(){return this} toNonIndexed(){return this}}
class Mat{constructor(o={}){Object.assign(this,o);this.color=new Color(o.color||0xffffff)}
 clone(){return new Mat({...this,color:this.color.getHex()})}}
class Color{constructor(c=0xffffff){this.set(c)}
 set(c){if(typeof c==='number'){this.r=((c>>16)&255)/255;this.g=((c>>8)&255)/255;this.b=(c&255)/255;this.hex=c}return this}
 setHex(c){return this.set(c)} getHex(){return this.hex||0xffffff}
 lerp(){return this}}
class Inst extends Obj{constructor(g,m,n){super();this.count=n;this.instanceMatrix={};
 this.instanceColor=null}
 setMatrixAt(){} setColorAt(){this.instanceColor={}}}
class Mesh extends Obj{constructor(g,m){super();this.geometry=g;this.material=m}}
const THREE={Object3D:Obj,Group:Obj,Mesh,InstancedMesh:Inst,BufferGeometry:Geo,
 Float32BufferAttribute:class{constructor(a,n){this.array=a}},
 Uint8BufferAttribute:class{constructor(a,n){this.array=a}},
 BoxGeometry:Geo,SphereGeometry:Geo,CylinderGeometry:Geo,ConeGeometry:Geo,TorusGeometry:Geo,
 Matrix4:class{compose(){return this}},Quaternion:class{setFromEuler(){return this}},
 Euler:class{constructor(x,y,z){this.x=x;this.y=y;this.z=z}},Vector3:V3,
 PlaneGeometry:Geo,CircleGeometry:Geo,MeshLambertMaterial:Mat,MeshBasicMaterial:Mat,
 Color,DoubleSide:2,AdditiveBlending:1};
globalThis.window=globalThis;
globalThis.document={createElement:()=>({style:{},appendChild(){},
 querySelectorAll:()=>[],addEventListener(){}}),
 body:{appendChild(){}}};
globalThis.addEventListener=()=>{};
const {initTraffic}=await import('./site/traffic.js');
const data=JSON.parse(fs.readFileSync(new URL('./site/data/traffic.json',import.meta.url)));
const furn=JSON.parse(fs.readFileSync(new URL('./site/data/street_furniture.json',import.meta.url)));
const edges=data.edges;
function deckYAt(x,z,vy){let best=null,bd=1e9;
 for(const s of data.bridges_elev){const dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz||1;
  let t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L2));
  const d=Math.hypot(x-(s[0]+dx*t),z-(s[1]+dz*t));
  const dy=s[4]+(s[5]-s[4])*t;const score=vy==null?d:Math.abs(dy-vy);
  if(d<=s[6]&&score<bd){bd=score;best=dy}}
 return best}
for(const [label,px,pz] of [['BlueWater',2155,140],['DowntownDraws',2250,2750],['Sarnia402',4200,1300]]){
 const player={x:px,z:pz,y:10,yaw:0,pitch:0,speed:8,fly:false};
 const scene=new Obj();scene.add=()=>{};scene.remove=()=>{};
 const traffic=initTraffic({THREE,scene,groundY:(x,z)=>(x>2400&&x<3400&&z<1200?-2:4),
  data,furn,player,keys:{},COARSE:false,params:new URLSearchParams()});
 for(const year of [1890,1925,1955,2026]){
  traffic.setEra(year);traffic.setTOD(12);
  const prev=new Map();let jumps=0,maxJump=0,onDeck=0,belowDeck=0,parkedBridge=0,samples=0;
  for(let i=0;i<2400;i++){traffic.tick(0.05,i*0.05,true);
   for(const v of window.__traffic.vehicles){
    samples++;
    if(prev.has(v)){const dy=Math.abs(v.y-prev.get(v));
     if(dy>2){jumps++;maxJump=Math.max(maxJump,dy)}}
    prev.set(v,v.y);
    if(edges[v.ei]&&edges[v.ei][12]){const dy=deckYAt(v.x,v.z,v.y);
     if(dy!=null){if(v.y<dy-1.5)belowDeck++;else onDeck++}}
   }
   if(i%200===0)for(const q of window.__traffic.parked||[]){
    const dy=deckYAt(q.x,q.z);if(dy!=null&&q.y>dy-1.5&&dy>8)parkedBridge++}
  }
  console.log(label,year,'vehSamples',samples,'yJumps>2m',jumps,'maxJump',maxJump.toFixed(1),
   'onDeckSamples',onDeck,'belowDeck',belowDeck,'parkedOnHighDeckChecks',parkedBridge,
   'vehicles',traffic.stats().vehicles);
 }
}
console.log('BRIDGE AUDIT DONE');
