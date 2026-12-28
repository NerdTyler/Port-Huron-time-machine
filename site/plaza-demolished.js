/* Blue Water Bridge plaza-expansion demolished neighborhood
 * the maintainer 2026-12-26. Documented footprint/census; placement estimated.
 * Research: ../research-plaza-demolished.md */
(function(){'use strict';
function rng(s){s=s>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
var r=rng(20090512),records=[],i;
var rows=[-35,55,175,295,425,545];
rows.forEach(function(z,ri){for(var x=690;x<=1150&&records.length<129;x+=27){
 if((x+ri*13)%97<12)continue;
 records.push({kind:'home',x:x+(r()*8-4),z:z+(r()*10-5),built:1890+Math.floor(r()*70),
  demolished:2006+Math.floor(r()*7),seed:Math.floor(r()*1e9),street:['Church St','Elmwood St','Harker St','Scott Ave','Mansfield St','Lyon St'][ri]});}});
while(records.length<129)records.push({kind:'home',x:700+r()*440,z:-20+r()*560,built:1900+Math.floor(r()*55),demolished:2006+Math.floor(r()*7),seed:Math.floor(r()*1e9),street:'plaza footprint'});
for(i=0;i<30;i++)records.push({kind:'business',x:i<18?1185:720+(i-18)*38,z:i<18?-60+i*36:610,built:1910+Math.floor(r()*60),demolished:2006+Math.floor(r()*7),seed:Math.floor(r()*1e9),street:i<18?'10th Avenue':'Pine Grove Avenue'});
records.push({kind:'church',name:'Port Huron First Free Methodist Church',x:1165,z:35,built:1968,demolished:2010,seed:1906,street:'10th Avenue at Elmwood Street'});
var NAMED={williams:{name:'E. C. Williams House (saved, not demolished)',x:1209,z:-143,built:1891},
 church:records[records.length-1]};
function census(year){var st=records.filter(function(a){return year>=a.built&&year<a.demolished;});
 return {year:year,standing:st.length,homes:st.filter(function(a){return a.kind==='home';}).length,
 businesses:st.filter(function(a){return a.kind==='business';}).length,
 church:st.some(function(a){return a.kind==='church';})?1:0,
 documentedCensus:{homes:129,businesses:30,church:1,total:160},
 vacant:year>=2013?160:0,placementEstimated:true};}
function build(year,groundY){if(year<1890)return null;groundY=groundY||function(){return 0;};
 var g=new THREE.Group(),mats={},ghostGeos=[];
 function box(c,x,y,z,w,h,d,ry,rx){var k=c;if(!mats[k])mats[k]=[];
  var geo=new THREE.BoxGeometry(w,h,d);geo.rotateX(rx||0);geo.rotateY(ry||0);geo.translate(x,y,z);mats[k].push(geo);}
 function ghostBox(c,x,y,z,w,h,d){
  var geo=new THREE.BoxGeometry(w,h,d);geo.translate(x,y,z);
  geo.setAttribute('color',new THREE.Float32BufferAttribute(
   new Array(geo.attributes.position.count*3).fill(0).map(function(_,i){
    return ((c>>[16,8,0][i%3])&255)/255;}),3));
  ghostGeos.push(geo);}
 function gy(x,z){try{return Math.max(groundY(x,z),0);}catch(e){return 0;}}
 var cols=[0xd8c9a8,0xb8c4c8,0xc8a888,0xe2dcc8,0xa8b89a,0xc49a8a,0x9ab0c0];
 records.forEach(function(a){var y=gy(a.x,a.z),rr=rng(a.seed);
  if(year<a.built)return;
  if(year>=a.demolished){ /* foundation ghost / vacant lot */
   if(year<=2026){ghostBox(0x8a8d84,a.x,y+0.18,a.z,a.kind==='business'?16:9,0.36,a.kind==='business'?12:11);
    ghostBox(0x6f7d5a,a.x+5,y+0.5,a.z+4,1.2,1,1.2);}return;}
  if(a.kind==='church'){box(0xe6ddc8,a.x,y+4,a.z,20,8,30,0);
   box(0x6a4a3a,a.x,y+9.4,a.z,21,0.5,17,0,0.55);box(0x6a4a3a,a.x,y+9.4,a.z,21,0.5,17,0,-0.55);
   box(0xf0ead8,a.x-8,y+8,a.z-12,3.5,16,3.5,0);box(0x4a5a68,a.x-8,y+17.5,a.z-12,4.4,3,4.4,0.78);
   for(var wi=-2;wi<=2;wi++)box(0x35506a,a.x+10.1,y+4.5,a.z+wi*5,0.2,4.5,1.6,0);return;}
  if(a.kind==='business'){var bw=15+rr()*8,bh=5+rr()*5;
   box(cols[Math.floor(rr()*cols.length)],a.x,y+bh/2,a.z,bw,bh,13,0);
   box(0x5a4a42,a.x,y+bh+0.25,a.z,bw+0.6,0.5,13.6,0);
   box(0x2e4652,a.x,y+2,a.z+6.6,bw*0.72,3,0.25,0); /* display glass, no invented name */
   box([0x8a3b2e,0x2e5a6a,0x3f6b4f,0x74522e][Math.floor(rr()*4)],a.x,y+bh-0.7,a.z+6.7,bw*0.8,1.1,0.3,0);
   box(0x777c80,a.x,y+0.12,a.z+11,bw,0.24,7,0);return;}
  var w=8+rr()*3,d=10+rr()*3,h=5.5+rr()*2.5,c=cols[Math.floor(rr()*cols.length)];
  box(c,a.x,y+h/2,a.z,w,h,d,0);
  box(0x4c3d34,a.x,y+h+1.1,a.z-d/4,w+0.8,0.28,d*0.62,0,0.62);
  box(0x44362e,a.x,y+h+1.1,a.z+d/4,w+0.8,0.28,d*0.62,0,-0.62);
  box(0xe8e0cc,a.x,y+1.5,a.z+d/2+1.4,w*0.82,0.35,2.8,0); /* porch */
  box(0x5a4030,a.x-1.5,y+1.35,a.z+d/2+0.15,1.05,2.3,0.2,0);
  [-2.6,1.8].forEach(function(o){box(0x2e3a42,a.x+o,y+3.6,a.z+d/2+0.12,1.1,1.6,0.18,0);
   box(0x2e3a42,a.x+o,y+1.7,a.z+d/2+0.12,1.1,1.4,0.18,0);});
  box(0x8a4a3a,a.x+w/3,y+h+2.2,a.z-1,0.8,2.2,0.8,0);
  box(0x5d7a48,a.x-w/2-2.2,y+2.4,a.z+2,2.6,4.8,2.6,0); /* yard tree */
  box(0x6e5638,a.x-w/2-2.2,y+0.9,a.z+2,0.45,1.8,0.45,0);});
 /* E.C. Williams saved exception, marker-side duplex accent */
 if(year>=1891){var wy=gy(1209,-143);box(0xdccfb2,1209,wy+4,-143,16,8,13,0);
  box(0x514038,1209,wy+9.2,-146,17,0.4,8,0,0.6);box(0x514038,1209,wy+9.2,-140,17,0.4,8,0,-0.6);}
 /* memorial plaque in vacant era */
 if(year>=2013){var py=gy(950,250);box(0x8a8d90,950,py+0.7,250,4.5,1.4,0.4,0.4);}
 if(ghostGeos.length){ /* one toggleable ghost mesh (the maintainer 2026-12-27) */
  var gp=[],gc=[];
  ghostGeos.forEach(function(geo){
   var ng=geo.index?geo.toNonIndexed():geo;
   var pp=ng.attributes.position,cc=ng.attributes.color;
   for(var vi=0;vi<pp.count;vi++){gp.push(pp.getX(vi),pp.getY(vi),pp.getZ(vi));
    gc.push(cc.getX(vi),cc.getY(vi),cc.getZ(vi));}});
  var gg=new THREE.BufferGeometry();
  gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));
  gg.setAttribute('color',new THREE.Float32BufferAttribute(gc,3));
  gg.computeVertexNormals();
  var gm=new THREE.Mesh(gg,new THREE.MeshLambertMaterial(
   {vertexColors:true}));
  gm.name='ghost:plaza-foundations';g.add(gm);
  if(window.PHTMGhosts)PHTMGhosts.register(gm);}
 var tris=0;Object.keys(mats).forEach(function(k){
  mats[k].forEach(function(geo){var mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:+k}));
   g.add(mesh);tris+=12;});});
 g.userData.tris=tris;g.userData.counts=census(year);return g;}
window.PHTMPlazaDemolished={records:records,named:NAMED,census:census,build:build,
 footprint:{north:'Hancock Street',east:'10th Avenue',southWest:'relocated Pine Grove Avenue'}};
})();