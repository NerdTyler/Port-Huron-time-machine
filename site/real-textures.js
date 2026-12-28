/* Port Huron Time Machine — real-life texture/asset fidelity program.
 * the maintainer 2026-12-25 15:13 EST: "add real life textures and assets
 * based on real life pictures and review picturs and such"
 * Audit (research-real-textures.md): heroes/public/churches/hospitals/
 * bars/restaurants/downtown storefronts/houses already textured or
 * bespoke; the remaining flat vertex-colour stock by attention was
 * generic commercial/office/apartment/industrial/warehouse/hotel/
 * civic slabs. This batch skins those footprints with original
 * procedural canvas textures whose material/window grammar comes
 * from written review of real-life pictures (heritage records,
 * listing/operator descriptions, aerial + street typology notes).
 * No photo downloaded, traced, or shipped; no logos. Street View
 * NOT viewed (generic lane, no live browser) — per-building SV
 * refinement queued. Era: known-year from built year; unknown-year
 * present-only (ghost law). Detail law: attention kinds first. */
(function(){
'use strict';
var KINDS={retail:1,office:1,apartments:1,condo:1,commercial:1,
 industrial:1,warehouse:1,hotel:1,food:1,health:1,civic:1,
 government:1,leisure:1,school:1,yes:1,agricultural:1,utility:1};
function patternFor(kind,year,seed){
 if(kind==='industrial'||kind==='warehouse'||kind==='agricultural'||kind==='utility')
  return year&&year<1950?'brick-industrial':'metal-panel';
 if(kind==='apartments'||kind==='condo'||kind==='hotel')
  return year&&year<1960?'brick-apartment':(seed<.5?'concrete-panel':'brick-apartment');
 if(kind==='office'||kind==='health'||kind==='civic'||kind==='government')
  return year&&year>=1970?'glass-band':'stone-office';
 if(kind==='school')return 'brick-school';
 return year&&year<1945?'brick-commercial':(seed<.45?'stucco-retail':'brick-commercial');
}
function drawPattern(cv,name){
 var c=cv.getContext('2d'),W=cv.width,H=cv.height;
 var pal={'brick-commercial':['#8a5a48','#75493a','#2e3842'],
  'brick-apartment':['#96604c','#7d4f3e','#2c3640'],
  'brick-school':['#8f5c46','#774a38','#33404c'],
  'brick-industrial':['#7e5648','#684539','#2a3138'],
  'stucco-retail':['#cbb99c','#b7a483','#33424e'],
  'concrete-panel':['#b4b0a6','#9d998e','#2f3c46'],
  'stone-office':['#c2b8a4','#aa9f88','#2e3c48'],
  'glass-band':['#7d97a8','#5f7c8e','#22333f'],
  'metal-panel':['#a9adb0','#8f959a','#2c343c']}[name];
 c.fillStyle=pal[0];c.fillRect(0,0,W,H);
 // material courses / panel seams (real-life picture grammar)
 c.strokeStyle=pal[1];c.lineWidth=1;
 if(name.indexOf('brick')===0){for(var y=0;y<H;y+=8){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();
   for(var x=((y/8)%2)*16;x<W;x+=32){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+8);c.stroke();}}}
 else if(name==='metal-panel'){for(var x2=0;x2<W;x2+=16){c.beginPath();c.moveTo(x2,0);c.lineTo(x2,H);c.stroke();}}
 else{for(var y2=0;y2<H;y2+=42){c.beginPath();c.moveTo(0,y2);c.lineTo(W,y2);c.stroke();}
  for(var x3=0;x3<W;x3+=64){c.beginPath();c.moveTo(x3,0);c.lineTo(x3,H);c.stroke();}}
 // window rhythm: one tile = ~12 m x one floor band (3.2 m)
 var cols=name==='metal-panel'?3:4;
 for(var i=0;i<cols;i++){var wx=14+i*(W/cols),ww=name==='glass-band'?44:30;
  c.fillStyle='#e8e2d4';c.fillRect(wx-2,26,ww+4,74);       // frame/lintel
  c.fillStyle=pal[2];c.fillRect(wx,29,ww,68);              // glass
  c.fillStyle='rgba(190,215,230,.55)';c.fillRect(wx+3,32,ww*.4,26); // sky sheen
  c.beginPath();c.moveTo(wx+ww/2,29);c.lineTo(wx+ww/2,97);c.stroke();}
 c.fillStyle=pal[1];c.fillRect(0,H-10,W,10); // plinth shadow line
 return cv;
}
function build(THREE,buildings,groundY,eraGroup){
 var mats={},groups={},counts={buildings:0,quads:0,byPattern:{},unknownPresent:0};
 function mat(name){if(mats[name])return mats[name];
  var cv=document.createElement('canvas');cv.width=256;cv.height=128;
  drawPattern(cv,name);
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;
  return mats[name]=new THREE.MeshLambertMaterial({map:tex});}
 function bucket(era,name){var k=era+'|'+name;
  if(!groups[k])groups[k]={era:era,name:name,pos:[],uv:[],idx:[]};
  return groups[k];}
 for(var bi=0;bi<buildings.b.length;bi++){
  var rec=buildings.b[bi],h=rec[0],kind=buildings.kinds[rec[1]],
   year=rec[2],flat=rec[4],n=flat.length/2;
  if(!KINDS[kind]||h<3.2||n<3)continue;
  var cx=0,cz=0,area=0;
  for(var i=0;i<n;i++){cx+=flat[2*i];cz+=flat[2*i+1];
   var j=(i+1)%n;area+=flat[2*i]*flat[2*j+1]-flat[2*j]*flat[2*i+1];}
  cx/=n;cz/=n;area=Math.abs(area)/2;
  if(area<60)continue; // attention: substantial generic stock only
  var seed=Math.abs(Math.sin(cx*12.9898+cz*78.233)*43758.5453)%1;
  var name=patternFor(kind,year,seed);
  var era=year?Math.max(1850,year):2026; // unknown: present only
  if(!year)counts.unknownPresent++;
  var base=Math.max(groundY(cx,cz),0.12)-0.1,top=base+h;
  var B=bucket(era,name),used=false;
  for(var e=0;e<n;e++){var f=(e+1)%n;
   var x1=flat[2*e],z1=flat[2*e+1],x2=flat[2*f],z2=flat[2*f+1];
   var len=Math.hypot(x2-x1,z2-z1);if(len<4)continue;
   // outward normal (footprint winding normalized in build.py)
   var nx=(z2-z1)/len,nz=-(x2-x1)/len;
   if((cx-(x1+x2)/2)*nx+(cz-(z1+z2)/2)*nz>0){nx=-nx;nz=-nz;}
   var o=0.06,v=B.pos.length/3,u=len/12,vv=h/3.2;
   B.pos.push(x1+nx*o,base,z1+nz*o, x2+nx*o,base,z2+nz*o,
              x2+nx*o,top,z2+nz*o, x1+nx*o,top,z1+nz*o);
   B.uv.push(0,0, u,0, u,vv, 0,vv);
   B.idx.push(v,v+1,v+2, v,v+2,v+3);
   counts.quads++;used=true;}
  if(used){counts.buildings++;
   counts.byPattern[name]=(counts.byPattern[name]||0)+1;}
 }
 for(var k in groups){var G=groups[k];if(!G.idx.length)continue;
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(G.pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(G.uv,2));
  g.setIndex(G.idx);g.computeVertexNormals();
  var mesh=new THREE.Mesh(g,mat(G.name));
  mesh.frustumCulled=false;
  eraGroup(G.era).add(mesh);}
 return counts;
}
var api={build:build,patternFor:patternFor,drawPattern:drawPattern,
 KINDS:Object.keys(KINDS)};
if(typeof window!=='undefined')window.PHTMRealTextures=api;
if(typeof module!=='undefined')module.exports=api;
})();
