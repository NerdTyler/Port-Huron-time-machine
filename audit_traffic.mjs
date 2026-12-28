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
const scene=new Obj();scene.add=()=>{};scene.remove=()=>{};
const player={x:2088,z:2450,y:2,yaw:0,pitch:0,speed:8,fly:false};
const traffic=initTraffic({THREE,scene,groundY:(x,z)=>(x>2400&&x<3400?-2:4),
 data,furn,player,keys:{},COARSE:false,params:new URLSearchParams()});
for(const year of [1890,1925,1955,2026]){
 traffic.setEra(year);traffic.setTOD(17);
 const a0={...traffic.audit};
 for(let i=0;i<1200;i++)traffic.tick(0.05,i*0.05,true); // 60 sim-seconds
 const st=traffic.stats();
 console.log(year,JSON.stringify(st));
 console.log(' audit delta overlaps',traffic.audit.overlaps-a0.overlaps,
  'checks',traffic.audit.checks-a0.checks,
  'signalStops',traffic.audit.signalStops-a0.signalStops,
  'playerStops',traffic.audit.playerStops-a0.playerStops,
  'pedYields',traffic.audit.pedYields-a0.pedYields,
  'crossingStops',traffic.audit.crossingStops-a0.crossingStops);
}
console.log('AUDIT DONE');
// player-in-road + driving proof
player.x=2103;player.z=2400; // Huron Ave lane
const ps0=traffic.audit.playerStops;
for(let i=0;i<600;i++)traffic.tick(0.05,300+i*0.05,true);
console.log('playerStops delta',traffic.audit.playerStops-ps0,traffic.stats().vehicles);
let mind=1e9;for(const v of window.__traffic.vehicles)
 mind=Math.min(mind,Math.hypot(v.x-player.x,v.z-player.z));
console.log('nearest vehicle to player',mind.toFixed(1),'player',player.x,player.z);
