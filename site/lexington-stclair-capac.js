(function(){
'use strict';
function rotMat(rx,ry,rz){var cx=Math.cos(rx||0),sx=Math.sin(rx||0),
 cy=Math.cos(ry||0),sy=Math.sin(ry||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);
 return [cy*cz,-cy*sz,sy,cx*sz+sx*sy*cz,cx*cz-sx*sy*sz,-sx*cy,
 sx*sz-cx*sy*cz,sx*cz+cx*sy*cz,cx*cy];}
function Batch(){this.mats={};this.signs=[];this.veg=new Batch0();}
function Batch0(){this.mats={};this.signs=[];}
Batch0.prototype.bucket=function(c,e){var k=c+'|'+(e||0);
 if(!this.mats[k])this.mats[k]={color:c,emissive:e||0,pos:[],norm:[],idx:[]};
 return this.mats[k];};
Batch0.prototype.quad=function(b,p,n,m,c){var base=b.pos.length/3,i,q;
 for(i=0;i<4;i++){q=p[i];
  b.pos.push(c[0]+m[0]*q[0]+m[1]*q[1]+m[2]*q[2],
   c[1]+m[3]*q[0]+m[4]*q[1]+m[5]*q[2],
   c[2]+m[6]*q[0]+m[7]*q[1]+m[8]*q[2]);
  b.norm.push(m[0]*n[0]+m[1]*n[1]+m[2]*n[2],
   m[3]*n[0]+m[4]*n[1]+m[5]*n[2],m[6]*n[0]+m[7]*n[1]+m[8]*n[2]);}
 b.idx.push(base,base+1,base+2,base,base+2,base+3);};
Batch0.prototype.box=function(c,x,y,z,w,h,d,ry,rx,rz,e){
 var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y+(this.dy||0),z],X=w/2,Y=h/2,Z=d/2;
 this.quad(b,[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],[0,0,1],m,cc);
 this.quad(b,[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]],[0,0,-1],m,cc);
 this.quad(b,[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]],[1,0,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]],[-1,0,0],m,cc);
 this.quad(b,[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]],[0,1,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]],[0,-1,0],m,cc);};
Batch0.prototype.cyl=function(c,x,y,z,rT,rB,h,seg,ry,rx,rz,e){
 seg=seg||10;var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y+(this.dy||0),z],i,a0,a1,am;
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;am=(a0+a1)/2;
  this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
   [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);}};
Batch0.prototype.sph=function(c,x,y,z,r,sy){
 var DY=this.dy||0;var i,j;for(i=0;i<8;i++)for(j=0;j<5;j++){
  var a0=i/8*6.2832,a1=(i+1)/8*6.2832,p0=-1.57+j/5*3.1416,p1=-1.57+(j+1)/5*3.1416;
  function P(a,p){return[x+Math.cos(a)*Math.cos(p)*r,
   y+DY+Math.sin(p)*r*(sy||1),z+Math.sin(a)*Math.cos(p)*r];}
  var b=this.bucket(c),base=b.pos.length/3,pts=[P(a0,p0),P(a1,p0),P(a1,p1),P(a0,p1)];
  pts.forEach(function(q){b.pos.push(q[0],q[1],q[2]);
   b.norm.push((q[0]-x)/r,(q[1]-y)/r,(q[2]-z)/r);});
  b.idx.push(base,base+1,base+2,base,base+2,base+3);}};
Batch0.prototype.sign=function(t,x,y,z,w,h,ry,fg,bg){
 this.signs.push({text:t,x:x,y:y+(this.dy||0),z:z,w:w,h:h,ry:ry||0,
  fg:fg||'#fff6e0',bg:bg||'#3a3f44'});};
Batch0.prototype.build=function(g){var tris=0,k;
 for(k in this.mats){var b=this.mats[k];if(!b.idx.length)continue;
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.norm,3));
  geo.setIndex(b.idx);
  g.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial(
   {color:b.color,emissive:b.emissive||0,side:THREE.DoubleSide})));
  tris+=b.idx.length/3;}
 this.signs.forEach(function(s){
  var cv=document.createElement('canvas');cv.width=512;cv.height=96;
  var q=cv.getContext('2d');q.fillStyle=s.bg;q.fillRect(0,0,512,96);
  q.fillStyle=s.fg;q.textAlign='center';q.textBaseline='middle';
  var fs=54;q.font='bold '+fs+'px Georgia, serif';
  while(q.measureText(s.text).width>480&&fs>14){fs-=3;
   q.font='bold '+fs+'px Georgia, serif';}
  q.fillText(s.text,256,50);
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),
   new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  mesh.position.set(s.x,s.y,s.z);mesh.rotation.y=s.ry;g.add(mesh);tris+=2;});
 return tris;};
/* Batch = Batch0 + veg sub-batch (vegetation toggle registry) */
['bucket','quad','box','cyl','sph','sign'].forEach(function(k){
 Batch.prototype[k]=Batch0.prototype[k];});
Batch.prototype.build=function(g){
 var tris=Batch0.prototype.build.call(this,g);
 var vg=new THREE.Group();vg.name='vegetation';
 tris+=this.veg.build(vg);g.add(vg);
 if(window.PHTMVegetation)PHTMVegetation.register(vg);
 return tris;};

/* Lexington + St. Clair + Capac bespoke (the maintainer 2026-12-26).
 * Documented anchors, estimated placement labelled in research
 * file research-expansion-lexington-stclair-capac.md. Plain-text
 * signs, no logos. Era gates documented where stated. */
var SITES=[
 {key:'cadillac-house',name:'Cadillac House',addr:'5502 Main St, Lexington',x:-6627,z:-29796,from:1860},
 {key:'moore-library',name:'Moore Public Library',addr:'7239 Huron Ave, Lexington',x:-6652,z:-29845,from:1859},
 {key:'lexington-town-hall',name:'Old Town Hall and Masonic Temple',addr:'Main St, Lexington',x:-6560,z:-29710,from:1876},
 {key:'moore-sleeper-house',name:'Charles H. Moore-Albert E. Sleeper House',addr:'7277 Simons St, Lexington',x:-6420,z:-29960,from:1859},
 {key:'lexington-harbor',name:'Lexington State Harbor',addr:'Lexington',x:-5450,z:-29680,from:1976},
 {key:'tierney-park',name:'Patrick Tierney Park',addr:'5451 Dallas St, Lexington',x:-5750,z:-29850,from:1976},
 {key:'st-clair-inn',name:'St. Clair Inn',addr:'500 N. Riverside Ave, St. Clair',x:-2620,z:19330,from:1926},
 {key:'palmer-park',name:'Palmer Park Boardwalk',addr:'N. Riverside Ave, St. Clair',x:-2450,z:20000,from:1969},
 {key:'murphy-inn',name:'Murphy Inn',addr:'505 Clinton Ave, St. Clair',x:-3100,z:19775,from:1836},
 {key:'capac-depot',name:'Capac Depot / Historical Museum',addr:'Capac',x:-38650,z:-650,from:1914},
 {key:'capac-downtown',name:'Capac Main Street',addr:'Main St, Capac',x:-39220,z:330,from:1857}];
var C={brick:0x8a4a3a,brickD:0x74402f,cream:0xe8dcc2,white:0xf2efe6,
 roof:0x4a4a4e,roofR:0x7a3a2e,stone:0x9a948a,wood:0x8a6a4a,woodD:0x6a4f36,
 glass:0x2e3a42,green:0x3f6b4a,conc:0xb8b4ac,water:0x2e6a8a,grass:0x4a7a3a,
 tudor:0xe6d9c0,timber:0x4a3826,red:0xa83a3a,steel:0x5a6068,sand:0xd8c49a};
function tree(B,x,z,s){B.veg.cyl(0x5a4230,x,2.2*s,z,0.22*s,0.32*s,4.4*s,7);
 B.veg.sph(0x3f6b2f,x,6.2*s,z,2.9*s,1.05);
 B.veg.sph(0x4a7a36,x+1.4*s,5.2*s,z+0.8*s,2.0*s,0.95);}
function windows(B,x,z,w,floors,ry,dx,dz){
 for(var f=0;f<floors;f++)for(var i=-2;i<=2;i++){
  var lx=i*(w/5.5);
  B.box(C.glass,x+lx*Math.cos(ry)+dx,2.2+f*3.1,z-lx*Math.sin(ry)+dz,
   1.3,1.9,0.25,ry);}}
function lexington(B,year){
 var x=-6627,z=-29796;
 if(year>=1860){ /* Cadillac House: 3-storey Italianate, porch+cupola */
  B.box(C.brick,x,5.2,z,26,10.4,16);
  B.box(C.cream,x,10.7,z,27,0.7,17);
  B.box(C.roof,x,11.6,z,24,1.2,14);
  B.cyl(C.white,x,13.4,z,2.2,2.6,2.6,8);
  B.cyl(C.roofR,x,15.4,z,0.2,2.8,1.8,8);
  B.box(C.woodD,x,1.6,z+10.5,26,0.5,5); /* porch deck south */
  for(var i=-5;i<=5;i++)B.cyl(C.white,x+i*2.4,3.4,z+12.6,0.14,0.14,3.6,6);
  B.box(C.roof,x,5.4,z+10.8,27,0.35,5.6);
  windows(B,x,z,24,3,0,0,8.1);
  B.sign('CADILLAC HOUSE',x,8.6,z+8.3,17,1.8,0,'#fff6e0','#5a2f2f');
  tree(B,x-18,z+14,1.1);tree(B,x+18,z+12,0.9);}
 if(year>=1859){ /* Moore Library: 2-storey brick law office */
  var lx=-6652,lz=-29845;
  B.box(C.brickD,lx,3.6,lz,15,7.2,11);
  B.box(C.cream,lx,7.5,lz,16,0.6,12);
  B.box(C.roof,lx,8.4,lz,13,1.4,9);
  windows(B,lx,lz,13,2,0,0,5.6);
  B.sign(year>=1903?'MOORE PUBLIC LIBRARY':'JOHN DEVINE LAW OFFICE',
   lx,6.2,lz+5.8,13,1.4,0,'#3a3428','#e8dcc2');
  tree(B,lx-11,lz+8,1.0);}
 if(year>=1876){ /* Old Town Hall / Masonic Temple */
  var tx=-6560,tz=-29710;
  B.box(C.brick,tx,5.4,tz,18,10.8,13);
  B.box(C.cream,tx,11.1,tz,19,0.7,14);
  B.box(C.roof,tx,12,tz,16,1.3,11);
  B.box(C.red,tx-4,2,tz+6.7,4.4,4,0.3);B.box(C.red,tx+4,2,tz+6.7,4.4,4,0.3);
  windows(B,tx,tz,16,2,0,0,6.6);
  B.sign('TOWN HALL · OPERA HOUSE',tx,9.4,tz+6.8,15,1.5,0);}
 if(year>=1859){ /* Moore-Sleeper house */
  var hx=-6420,hz=-29960;
  B.box(C.cream,hx,4,hz,14,8,11);
  B.box(C.roofR,hx,8.8,hz,12,2.2,9);
  B.cyl(C.cream,hx+6,4.5,hz+4,2.6,2.6,9,10);
  B.cyl(C.roofR,hx+6,10.2,hz+4,0.2,3.2,2.6,10);
  B.box(C.woodD,hx,1.4,hz+7.5,14,0.4,4);
  windows(B,hx,hz,12,2,0,0,5.6);
  tree(B,hx-12,hz+10,1.2);tree(B,hx+13,hz-6,1.0);}
 /* downtown Main St storefront row (brick commercial, est. forms) */
 if(year>=1880){for(var s=0;s<7;s++){
   var sx=-6680+s*4,sz=-29580-s*38;
   B.box(s%2?C.brick:C.brickD,sx,4,sz,13,8,11,0.1);
   B.box(C.cream,sx,8.3,sz,14,0.6,12,0.1);
   B.box(C.glass,sx+6.6,1.8,sz,0.3,3.2,9,0.1);
   B.box(C.green,sx+7.6,3.9,sz,2.2,0.25,10,0.1);}}
 /* harbor: dock era, then 1976 rubble breakwall + marina */
 if(year>=1846&&year<1976){
  B.box(C.wood,-5750,0.7,-29680,420,1.0,14); /* long dock est. */
  for(var d=0;d<10;d++)B.cyl(C.woodD,-5950+d*45,0.4,-29660,0.4,0.4,2,6);}
 if(year>=1976){
  for(var bw=0;bw<26;bw++){var a=bw/25*Math.PI*0.85;
   var bx=-5450+Math.cos(a)*330,bz=-29680+Math.sin(a)*300-160;
   B.box(C.stone,bx,1.1,bz,44,2.2,16,-a+0.4);
   B.box(C.conc,bx,2.4,bz,44,0.4,7,-a+0.4);}
  for(var sl=0;sl<6;sl++){B.box(C.wood,-5750,0.5,-29950+sl*55,190,0.5,4);
   for(var bt=0;bt<8;bt++)if((bt+sl)%3)
    B.box(C.white,-5830+bt*22,1.1,-29938+sl*55,7,1.4,2.6,0.2);}
  /* Tierney Park pavilion + lawn */
  B.box(C.grass,-5750,0.15,-29850,150,0.3,110);
  B.box(C.woodD,-5750,2.6,-29900,26,0.5,16);
  for(var p=-1;p<=1;p+=2){B.cyl(C.woodD,-5750+p*11,1.3,-29906,0.25,0.25,2.6,6);
   B.cyl(C.woodD,-5750+p*11,1.3,-29894,0.25,0.25,2.6,6);}
  B.box(C.roofR,-5750,4.2,-29900,30,1.6,19);
  B.sign('PATRICK TIERNEY PARK',-5750,2.2,-29792,24,1.8,0);
  tree(B,-5830,-29820,1.1);tree(B,-5670,-29890,1.0);tree(B,-5800,-29930,0.9);}}
function stclair(B,year){
 if(year>=1926){ /* St Clair Inn Tudor Revival */
  var x=-2620,z=19330;
  var closed=year>=2014&&year<2019;
  B.box(C.tudor,x,6,z,58,12,22);
  B.box(C.roof,x,13,z,54,2.6,19);
  for(var i=-6;i<=6;i++){B.box(C.timber,x+i*4.4,6,z+11.1,0.5,12,0.25);
   B.box(C.glass,x+i*4.4+2.2,4.5,z+11.1,2.2,3.4,0.25);
   B.box(C.glass,x+i*4.4+2.2,9,z+11.1,2.2,2.6,0.25);}
  B.cyl(C.brick,x-20,15,z,1.2,1.5,6,8);B.cyl(C.brick,x+20,15,z,1.2,1.5,6,8);
  B.box(C.timber,x,2.2,z+14,20,0.5,6);
  B.sign(closed?'ST. CLAIR INN · CLOSED':'ST. CLAIR INN',x,11.4,z+11.4,24,2.2,0,
   '#fff6e0','#3a2f26');
  tree(B,x-38,z+16,1.2);tree(B,x+38,z+14,1.1);tree(B,x+30,z-18,1.0);}
 if(year>=1836){ /* Murphy Inn */
  var mx=-3100,mz=19775;
  B.box(C.cream,mx,4.2,mz,20,8.4,13);
  B.box(C.roofR,mx,9.2,mz,18,1.8,11);
  B.box(C.woodD,mx,1.5,mz+8.6,20,0.4,4.4);
  for(var i=-4;i<=4;i++)B.cyl(C.white,mx+i*2.2,3.2,mz+10.4,0.13,0.13,3.4,6);
  B.box(C.roof,mx,5.1,mz+8.8,21,0.3,5);
  windows(B,mx,mz,17,2,0,0,6.6);
  B.sign('MURPHY INN · 1836',mx,7.6,mz+6.8,15,1.6,0,'#fff6e0','#2e4a3a');
  tree(B,mx-15,mz+11,1.0);}
 /* Palmer Park boardwalk 1969+; earlier riverfront lawn/docks est. */
 B.box(C.grass,-2520,0.15,20000,120,0.3,760);
 if(year>=1969){
  B.box(C.wood,-2430,0.55,20000,14,0.7,740);
  for(var r=0;r<30;r++)B.cyl(C.steel,-2424,1.3,19650+r*24,0.09,0.09,1.6,5);
  B.box(C.steel,-2424,2.1,20000,0.18,0.18,740);
  for(var bn=0;bn<12;bn++)B.box(C.woodD,-2465,0.7,19700+bn*55,4.5,0.5,1.2);
  B.sign('PALMER PARK',-2520,3.4,19640,26,2.4,0,'#fff6e0','#2e4a3a');}
 else if(year>=1880){B.box(C.wood,-2460,0.6,20000,60,0.8,10);}
 tree(B,-2560,19720,1.2);tree(B,-2580,20080,1.1);tree(B,-2540,20340,1.2);
 tree(B,-2600,19900,0.9);}
function capac(B,year){
 if(year>=1857){ /* Main/Mill downtown row, forms estimated */
  for(var s=0;s<8;s++){var sx=-39260+s*22,sz=260+(s%2)*70;
   var yr=1870+s*9; if(year<yr)continue;
   B.box(s%3?C.brick:C.cream,sx,4.4,sz,19,8.8,14);
   B.box(C.cream,sx,9.1,sz,20,0.6,15);
   B.box(C.glass,sx,1.9,sz+7.1,15,3.4,0.3);
   B.box(C.green,sx,4.1,sz+8.2,17,0.25,2.4);}}
 if(year>=1912){ /* Palmer House 3-storey brick (est. position) */
  var px=-39140,pz=190;
  B.box(C.brickD,px,6,pz,30,12,18);
  B.box(C.cream,px,12.4,pz,31,0.7,19);
  B.box(C.roof,px,13.3,pz,27,1.4,15);
  windows(B,px,pz,26,3,0,0,9.1);
  B.sign('PALMER HOUSE',px,10.6,pz+9.3,18,1.8,0,'#fff6e0','#5a2f2f');}
 if(year>=1914){ /* depot: trackside to 1988, museum site after */
  var moved=year>=1988;
  var dx=moved?-38650:-39080,dz=moved?-650:120;
  B.box(C.wood,dx,3,dz,30,6,11);
  B.box(C.roofR,dx,6.9,dz,33,1.8,14);
  B.box(C.woodD,dx,0.5,dz+8,32,0.6,5);
  windows(B,dx,dz,26,1,0,0,5.6);
  B.sign(moved?'CAPAC HISTORICAL MUSEUM':'CAPAC DEPOT',dx,5.2,dz+5.8,20,1.7,0,
   '#fff6e0','#3a2f26');
  tree(B,dx-20,dz+10,1.0);tree(B,dx+20,dz+8,0.9);}}
function build(year,groundY){
 var B=new Batch(),g=new THREE.Group();
 var gy=typeof groundY==='function'?{lex:Math.max(groundY(-6627,-29796),0),stc:Math.max(groundY(-2620,19330),0),cap:Math.max(groundY(-39220,330),0)}:(groundY||{});
 function setDy(v){B.dy=v;B.veg.dy=v;}
 setDy(gy.lex||0);lexington(B,year);
 setDy(gy.stc||0);stclair(B,year);
 setDy(gy.cap||0);capac(B,year);setDy(0);
 var tris=B.build(g);g.userData.tris=tris;
 g.userData.counts={sites:SITES.filter(function(s){return year>=s.from;}).length};
 return g;}
var cache={};
function setEra(year,scene,groundY){
 var key=year; if(cache.current===key)return cache.group;
 if(cache.group&&cache.group.parent)cache.group.parent.remove(cache.group);
 var gy={lex:groundY(-6627,-29796),stc:groundY(-2620,19330),cap:groundY(-39220,330)};
 var g=build(year,gy);
 /* ground offset per site handled by module-local y=0 at datum;
    renderer places group at 0; terrain relief small at anchors */
 scene.add(g);cache={current:key,group:g};return g;}
window.PHTMLexStClairCapac={sites:SITES,build:build,setEra:setEra,
 records:SITES.map(function(s){return{name:s.name,addr:s.addr,x:s.x,z:s.z,
  yearFrom:s.from,kind:'landmark'};})};
})();
