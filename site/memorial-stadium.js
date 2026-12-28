/* Port Huron Time Machine — Memorial Stadium / Memorial
 * Recreation Park (the maintainer 2026-12-26: "is memorial stadium
 * modeled?" — answer was no bespoke; this models it).
 * Documented: project selected 12 Apr 1945 as WWII memorial,
 * first PHHS football game Sept 1946, 5,000 seats (5,500 in
 * later sources — conflict labelled) + field house, lighted
 * for night football, 27-acre complex, quarter-mile track,
 * tennis, 4 baseball + 4 softball fields (present-day count,
 * phasing estimated), Court St pool adjoining (2025 Court St,
 * pool year bracketed pre-1972, NOT assigned 1946).
 * Memorial Wall on south wall of field house: names of local
 * WWII dead — panel modelled, no names invented/shipped.
 * Rededicated 9 Nov 1984. Site 860 24th St / 2215 Court St,
 * coords 42.974437,-82.452199 -> x-179 z2840 (origin
 * 43.0/-82.45). Grandstand form/orientation, scoreboard,
 * lights layout, court/diamond placement estimated from
 * picture/aerial context, labelled. Original geometry,
 * look-only reference, no imagery shipped.
 * Notes: ../research-memorial-stadium.md */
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
 var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],X=w/2,Y=h/2,Z=d/2;
 this.quad(b,[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],[0,0,1],m,cc);
 this.quad(b,[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]],[0,0,-1],m,cc);
 this.quad(b,[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]],[1,0,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]],[-1,0,0],m,cc);
 this.quad(b,[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]],[0,1,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]],[0,-1,0],m,cc);};
Batch0.prototype.cyl=function(c,x,y,z,rT,rB,h,seg,ry,rx,rz,e){
 seg=seg||10;var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],i,a0,a1,am;
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;am=(a0+a1)/2;
  this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
   [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);}};
Batch0.prototype.sph=function(c,x,y,z,r,sy){
 var i,j;for(i=0;i<8;i++)for(j=0;j<5;j++){
  var a0=i/8*6.2832,a1=(i+1)/8*6.2832,p0=-1.57+j/5*3.1416,p1=-1.57+(j+1)/5*3.1416;
  function P(a,p){return[x+Math.cos(a)*Math.cos(p)*r,
   y+Math.sin(p)*r*(sy||1),z+Math.sin(a)*Math.cos(p)*r];}
  var b=this.bucket(c),base=b.pos.length/3,pts=[P(a0,p0),P(a1,p0),P(a1,p1),P(a0,p1)];
  pts.forEach(function(q){b.pos.push(q[0],q[1],q[2]);
   b.norm.push((q[0]-x)/r,(q[1]-y)/r,(q[2]-z)/r);});
  b.idx.push(base,base+1,base+2,base,base+2,base+3);}};
Batch0.prototype.sign=function(t,x,y,z,w,h,ry,fg,bg){
 this.signs.push({text:t,x:x,y:y,z:z,w:w,h:h,ry:ry||0,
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

var SITE={key:'memorial-stadium',name:'Memorial Stadium',
 addr:'860 24th St, Port Huron',x:-179,z:2840,from:1946,
 seats1946:5000,seatsLater:5500,acres:27};
var C={grass:0x4a7a3a,grass2:0x558544,dirt:0x9a7a52,cinder:0x6b5a4a,
 trackRed:0x9a4a3a,conc:0xb8b4ac,concD:0x8f8b84,bench:0x7a4a3a,
 benchRed:0x8a2f2f,brick:0x8a4a3a,roof:0x4a4a4e,white:0xf2efe6,
 steel:0x5a6068,glass:0x2e3a42,pool:0x3a8ab8,tennis:0x3a6a5a,
 line:0xffffff,skin:0xc8a078};
function tree(B,x,z,s){ /* perimeter picture-context trees, gaps over field */
 B.veg.cyl(0x5a4230,x,2.2*s,z,0.22*s,0.32*s,4.4*s,7);
 B.veg.sph(0x3f6b2f,x,6.2*s,z,2.9*s,1.05);
 B.veg.sph(0x4a7a36,x+1.4*s,5.2*s,z+0.8*s,2.0*s,0.95);}
function lightPole(B,x,z,year){
 B.cyl(C.steel,x,11,z,0.18,0.28,22,8);
 B.box(C.steel,x,22.2,z,4.6,0.35,0.35,0);
 for(var i=-2;i<=2;i++)
  B.box(0xfff2c8,x+i*1.05,21.7,z,0.85,0.55,0.3,0,0,0,
   year>=1946?0x665522:0);}
function diamond(B,x,z,ry){
 var c=Math.cos(ry),s=Math.sin(ry);
 function P(dx,dz){return[x+dx*c-dz*s,z+dx*s+dz*c];}
 var p=P(0,0);B.box(C.dirt,p[0],0.09,p[1],7,0.18,7,ry);
 [[18,0],[18,18],[0,18]].forEach(function(q){var r=P(q[0],q[1]);
  B.box(C.white,r[0],0.14,r[1],1.1,0.1,1.1,ry);});
 var m=P(9,9);B.cyl(C.dirt,m[0],0.25,m[1],1.6,1.9,0.5,10);
 /* backstop */
 var b1=P(-4,-4);B.box(C.steel,b1[0],2.2,b1[1],9,4.4,0.18,ry+Math.PI/4);
 /* outfield arc fence segments */
 for(var i=0;i<7;i++){var a=(i/6)*Math.PI/2;
  var r2=P(Math.cos(a)*52,Math.sin(a)*52);
  B.box(C.steel,r2[0],0.75,r2[1],13,1.5,0.12,-ry-a+Math.PI/2);}}
function build(year){
 if(year<1945)return null;
 var B=new Batch(),g=new THREE.Group();
 var built=year>=1946;
 /* complex lawn base (27 ac documented; extent estimated) */
 B.box(C.grass2,0,0.04,20,330,0.08,330);
 if(!built){ /* 1945 construction: graded field, footings, piles */
  B.box(C.dirt,0,0.1,0,120,0.12,80);
  for(var i=0;i<10;i++)B.box(C.conc,-58,0.5,-45+i*10,14,1,3);
  B.box(C.brick,0,0.6,78,34,1.2,14);
  [[-40,-60],[30,55],[-75,30]].forEach(function(p){
   B.cyl(C.dirt,p[0],1.2,p[1],4,6,2.4,9);});
  B.sign('MEMORIAL RECREATION PARK · 1945',0,3,96,30,3,0);
  var t0=B.build(g);g.userData.tris=t0;
  g.userData.counts={standing:0,construction:1};return g;}
 /* football field N-S (orientation estimated), yard lines */
 B.box(C.grass,0,0.1,0,49,0.14,110);
 for(var yl=-50;yl<=50;yl+=5)
  B.box(C.line,0,0.19,yl,yl%10===0?49:44,0.04,0.35);
 B.box(C.line,0,0.19,0,49,0.05,0.6);
 /* goal posts */
 [-55,55].forEach(function(gz){
  B.cyl(C.white,0,3,gz,0.12,0.12,6,6);
  B.box(C.white,0,3.1,gz,5.6,0.22,0.22);
  B.cyl(C.white,-2.8,4.6,gz,0.1,0.1,3.2,6);
  B.cyl(C.white,2.8,4.6,gz,0.1,0.1,3.2,6);});
 /* quarter-mile track oval: cinder early, red modern (est switch) */
 var trackC=year>=1990?C.trackRed:C.cinder;
 for(var ti=0;ti<40;ti++){var a=ti/40*Math.PI*2;
  var tx=Math.cos(a)*38,tz=Math.sin(a)*72;
  B.box(trackC,tx,0.12,tz,11,0.1,7.5,-a);}
 /* home grandstand west: stepped concrete, ~5,000 seats */
 var rows=22;
 for(var r=0;r<rows;r++){
  B.box(r%2?C.conc:C.concD,-52-r*0.85,0.8+r*0.62,0,1.0,1.6+r*1.24,96);
  B.box(year>=1980?C.benchRed:C.bench,-51.6-r*0.85,1.75+r*0.62,0,
   0.7,0.18,94);}
 /* grandstand back wall + press box + sign */
 B.box(C.concD,-72,7.5,0,2.5,15,100);
 B.box(C.white,-70,16.5,0,7,3.6,26);
 B.box(C.glass,-66.4,16.5,0,0.3,2.2,24);
 B.box(C.roof,-70,18.7,0,8.5,0.5,28);
 B.sign('MEMORIAL STADIUM',-73.6,12.5,0,44,4.5,-Math.PI/2,
  '#fff6e0','#5a2f2f');
 /* aisles */
 [-32,0,32].forEach(function(az){
  for(var r2=0;r2<rows;r2++)
   B.box(C.conc,-52-r2*0.85,1.85+r2*0.62,az,1.1,0.16,2.2);});
 /* visitor bleachers east, smaller */
 for(var vr=0;vr<12;vr++){
  B.box(C.steel,52+vr*0.8,0.6+vr*0.55,0,0.9,1.2+vr*1.1,72);
  B.box(C.bench,51.7+vr*0.8,1.35+vr*0.55,0,0.65,0.16,70);}
 /* field house south end, brick, Memorial Wall south face */
 B.box(C.brick,0,3.4,80,38,6.8,15);
 B.box(C.roof,0,7.3,80,40,1.1,17);
 B.box(C.white,0,6.2,87.7,30,0.9,0.3);
 for(var wi=-3;wi<=3;wi++)
  B.box(C.glass,wi*4.6,3.6,87.7,2.6,3.4,0.25);
 /* memorial wall panel: plaque field, no names invented */
 B.box(0xd8d2c2,0,2.6,88.05,17,3.4,0.22);
 for(var nl=0;nl<6;nl++)
  B.box(0x8a8474,0,1.5+nl*0.45,88.2,14.5,0.16,0.08);
 B.sign('IN MEMORY OF THOSE WHO SERVED',0,5.2,88.2,20,1.7,0,
  '#3a3428','#d8d2c2');
 B.box(C.conc,0,0.25,93,26,0.5,7); /* plaza before wall */
 /* flagpole by memorial wall */
 B.cyl(C.white,-14,6,94,0.09,0.13,12,7);
 B.box(0x3a4a7a,-12.4,11.2,94,3.2,1.7,0.08);
 B.box(0xa83a3a,-12.4,10.2,94,3.2,0.5,0.09);
 /* lights: documented lighted for night football */
 [[-62,-62],[62,-62],[-62,62],[62,62]].forEach(function(p){
  lightPole(B,p[0],p[1],year);});
 /* scoreboard north end; new board modern era (est) */
 var sbW=year>=2010?17:11,sbH=year>=2010?7:4.6;
 B.cyl(C.steel,-5,4,-82,0.22,0.3,8,7);
 B.cyl(C.steel,5,4,-82,0.22,0.3,8,7);
 B.box(0x22262c,0,8+sbH/2,-82,sbW,sbH,0.7);
 B.sign(year>=2010?'MEMORIAL STADIUM':'PORT HURON',0,8+sbH/2,-81.5,
  sbW-1.5,sbH-1.4,0,'#ffd76a','#22262c');
 /* tennis courts NE (placement estimated) */
 for(var tc=0;tc<4;tc++){
  var cx=92+(tc%2)*26,cz=-78+Math.floor(tc/2)*42;
  B.box(C.tennis,cx,0.1,cz,22,0.12,36);
  B.box(C.line,cx,0.18,cz,0.3,0.05,32);
  B.box(C.white,cx,0.55,cz,11,1.05,0.14);}
 /* baseball / softball diamonds S + W (present-day count 4+4,
  * phasing estimated: 2 early, full set postwar-modern) */
 var diamonds=year>=1970?
  [[-105,95,0.4],[105,105,2.2],[-120,150,0.9],[60,160,2.8],
   [-60,175,0.2],[130,40,1.8],[-135,20,1.2],[115,-135,2.5]]:
  [[-105,95,0.4],[105,105,2.2]];
 diamonds.forEach(function(d){diamond(B,d[0],d[1],d[2]);});
 /* Court St pool NE adjoining: bracketed pre-1972, gate 1965 est */
 if(year>=1965){
  B.box(C.conc,118,0.12,-140,44,0.14,30);
  B.box(C.pool,114,0.22,-140,30,0.2,19);
  B.box(C.pool,134,0.22,-134,9,0.2,8); /* toddler pool */
  B.box(C.brick,118,2.2,-160,30,4.4,9); /* bathhouse */
  B.box(C.roof,118,4.8,-160,32,0.8,11);
  B.sign('COURT STREET POOL',118,3.4,-155.4,18,2,0);}
 /* parking + paths */
 B.box(0x4a4a4e,-95,0.09,-95,70,0.1,44);
 B.box(C.conc,0,0.09,102,10,0.1,26);
 /* perimeter trees, gaps over field/track/courts (estimated) */
 var seed=11;function rnd(){seed=(seed*1103515245+12345)%2147483648;
  return seed/2147483648;}
 for(var t=0;t<46;t++){
  var px=-155+rnd()*310,pz=-150+rnd()*330;
  if(Math.abs(px)<86&&Math.abs(pz)<96)continue; /* field gap */
  if(px>70&&px<150&&pz>-165&&pz<-35)continue; /* courts/pool gap */
  tree(B,px,pz,0.85+rnd()*0.5);}
 [[-88,-88],[88,88],[-88,120],[150,120]].forEach(function(p){
  tree(B,p[0],p[1],1.2);});
 var tris=B.build(g);
 g.userData.tris=tris;
 g.userData.counts={standing:1,seats:year>=1970?5500:5000,
  diamonds:diamonds.length,pool:year>=1965?1:0};
 return g;}
function census(year){
 return {standing:year>=1946?1:0,construction:year===1945?1:0,
  seats:year>=1970?5500:(year>=1946?5000:0),
  seatsConflict:'5,000 (1946) vs 5,500 (later) — labelled',
  diamonds:year>=1970?8:(year>=1946?2:0),
  pool:year>=1965?1:0,poolGateEst:1,formEst:1};}
window.PHTMMemorialStadium={site:SITE,build:build,census:census};
})();
