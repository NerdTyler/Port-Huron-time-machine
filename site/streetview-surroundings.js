/* Port Huron Time Machine — Street View surroundings + street
 * character (the maintainer 2026-12-26: famous first, surroundings, insides
 * and outsides like the pictures, every visible building like
 * Street View where possible, spreading outward).
 * Browser look-notes only; original geometry, plain-text signs,
 * murals by color band only. Notes: ../research-streetview-
 * surroundings.md. Context props at estimated offsets, era-gated;
 * neighbor masses are context, not surveyed parcels. */
(function(){
'use strict';
function rotMat(rx,ry,rz){var cx=Math.cos(rx||0),sx=Math.sin(rx||0),
 cy=Math.cos(ry||0),sy=Math.sin(ry||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);
 return [cy*cz,-cy*sz,sy,cx*sz+sx*sy*cz,cx*cz-sx*sy*sz,-sx*cy,
 sx*sz-cx*sy*cz,sx*cz+cx*sy*cz,cx*cy];}
function Batch(){this.mats={};this.signs=[];}
Batch.prototype.bucket=function(c,e){var k=c+'|'+(e||0);
 if(!this.mats[k])this.mats[k]={color:c,emissive:e||0,pos:[],norm:[],idx:[]};
 return this.mats[k];};
Batch.prototype.quad=function(b,p,n,m,c){var base=b.pos.length/3,i,q;
 for(i=0;i<4;i++){q=p[i];
  b.pos.push(c[0]+m[0]*q[0]+m[1]*q[1]+m[2]*q[2],
   c[1]+m[3]*q[0]+m[4]*q[1]+m[5]*q[2],
   c[2]+m[6]*q[0]+m[7]*q[1]+m[8]*q[2]);
  b.norm.push(m[0]*n[0]+m[1]*n[1]+m[2]*n[2],
   m[3]*n[0]+m[4]*n[1]+m[5]*n[2],m[6]*n[0]+m[7]*n[1]+m[8]*n[2]);}
 b.idx.push(base,base+1,base+2,base,base+2,base+3);};
Batch.prototype.box=function(c,x,y,z,w,h,d,ry,rx,rz,e){
 var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],X=w/2,Y=h/2,Z=d/2;
 this.quad(b,[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],[0,0,1],m,cc);
 this.quad(b,[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]],[0,0,-1],m,cc);
 this.quad(b,[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]],[1,0,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]],[-1,0,0],m,cc);
 this.quad(b,[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]],[0,1,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]],[0,-1,0],m,cc);};
Batch.prototype.cyl=function(c,x,y,z,rT,rB,h,seg,ry,rx,rz,e){
 seg=seg||10;var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],i,a0,a1,am;
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;am=(a0+a1)/2;
  this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
   [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);
  this.quad(b,[[0,h/2,0],[Math.cos(a0)*rT,h/2,Math.sin(a0)*rT],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],[0,h/2,0]],[0,1,0],m,cc);}};
Batch.prototype.sph=function(c,x,y,z,r,sy){
 var i,j;for(i=0;i<8;i++)for(j=0;j<5;j++){
  var a0=i/8*6.2832,a1=(i+1)/8*6.2832,p0=-1.57+j/5*3.1416,p1=-1.57+(j+1)/5*3.1416;
  function P(a,p){return[x+Math.cos(a)*Math.cos(p)*r,
   y+Math.sin(p)*r*(sy||1),z+Math.sin(a)*Math.cos(p)*r];}
  var b=this.bucket(c),base=b.pos.length/3,pts=[P(a0,p0),P(a1,p0),P(a1,p1),P(a0,p1)];
  pts.forEach(function(q){b.pos.push(q[0],q[1],q[2]);
   b.norm.push((q[0]-x)/r,(q[1]-y)/r,(q[2]-z)/r);});
  b.idx.push(base,base+1,base+2,base,base+2,base+3);}};
Batch.prototype.sign=function(t,x,y,z,w,h,ry,fg,bg){
 this.signs.push({text:t,x:x,y:y,z:z,w:w,h:h,ry:ry||0,
  fg:fg||'#f4ecd8',bg:bg||'#24313a'});};
Batch.prototype.build=function(g){var tris=0,k;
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
 if(this.veg){var vg=new THREE.Group();vg.name='vegetation';
  tris+=this.veg.build(vg);g.add(vg);
  if(window.PHTMVegetation)PHTMVegetation.register(vg);}
 return tris;};
var C={iron:0x3a3f44,wood:0x8a6a48,woodD:0x4a3423,cream:0xece2cc,
 white:0xf2efe6,glass:0x9fc4d4,black:0x22242a,brick:0x8a4a3a,
 gravel:0x9a9284,asphalt:0x555b61,grass:0x6a8a52,red:0x9e2f2c,
 green:0x2e5a3c,blue:0x2e5a8a,teal:0x2e7d7d,orange:0xc46a34,
 tan:0xb8a48e,stone:0x8a8578};
/* local frame: facade front = +Z, rear = -Z, left/right = -/+X */
function lot(B,x,z,w,d,col){B.box(col||C.asphalt,x,0.07,z,w,0.14,d);
 for(var i=0;i<Math.floor(w/3);i++)
  B.box(0xe8e4da,x-w/2+1.5+i*3,0.16,z,0.14,0.04,d*0.82);}
function poleSign(B,x,z,text,bg,fg,h){h=h||8;
 B.cyl(C.iron,x,h/2,z,0.11,0.13,h,8);
 B.box(0x2c2f34,x,h+0.9,z,5.2,1.8,0.3);
 B.sign(text,x,h+0.9,z+0.18,5.0,1.55,0,fg||'#ffffff',bg||'#24313a');
 B.sign(text,x,h+0.9,z-0.18,5.0,1.55,Math.PI,fg||'#ffffff',bg||'#24313a');}
function tree(B,x,z,s){s=s||1;
 B=B.veg||(B.veg=new Batch()); /* vegetation toggle */
 B.cyl(0x5c4430,x,1.6*s,z,0.16*s,0.22*s,3.2*s,7);
 B.sph(0x4a6e3c,x,4.4*s,z,1.9*s,1.05);
 B.sph(0x557a44,x+0.9*s,3.7*s,z+0.4*s,1.25*s,1);}
function lamp(B,x,z,banner){B.cyl(C.black,x,2.6,z,0.07,0.09,5.2,7);
 B.sph(0xffe2a8,x,5.45,z,0.34,0.9);
 if(banner)B.box(0x33506e,x+0.55,4.3,z,1.0,1.9,0.06);}
function fence(B,x,z,w,ry){var i,n=Math.floor(w/2.4);
 for(i=0;i<=n;i++)B.box(C.iron,x-w/2+i*2.4,1.1,z,0.09,2.2,0.09,ry||0);
 B.box(C.iron,x,2.15,z,w,0.08,0.08,ry||0);
 B.box(0xb8bcc0,x,1.15,z,w,1.9,0.03,ry||0);}
function boat(B,x,z,ry){B.box(C.white,x,0.8,z,2.4,1.1,7,ry);
 B.box(C.blue,x,1.55,z-0.6,1.7,0.9,2.6,ry);
 B.cyl(C.woodD,x,3.4,z+1.2,0.05,0.06,4.6,6);
 B.box(0x767d85,x,0.18,z,2.0,0.3,6.2,ry);}
function houseMass(B,x,z,col,ry){B.box(col,x,2.4,z,8,4.8,7,ry||0);
 B.box(0x5c4a3c,x,5.6,z,8.6,0.25,7.6,ry||0,0,0.0);
 B.box(0x6e5a48,x,6.1,z,8.6,1.1,4.2,ry||0,0,0.0);
 B.box(C.white,x-1.8,3.6,z+3.55,0.9,1.4,0.1,ry||0);
 B.box(C.white,x+1.8,3.6,z+3.55,0.9,1.4,0.1,ry||0);
 B.box(C.woodD,x,1.3,z+3.55,1.1,2.6,0.12,ry||0);}

var PLACES=[
 {key:'raven',name:'Raven Cafe surroundings',x:2094,z:2891,rot:-90,from:2002},
 {key:'cheap',name:"Cheap Charlie's surroundings",x:-589,z:-4349,rot:90,from:2005},
 {key:'lakeside',name:'Lakeside Park surroundings',x:1641,z:-2192,rot:0,from:1910},
 {key:'caseys',name:"Casey's surroundings",x:2096,z:2132,rot:-90,from:2011},
 {key:'fortlight',name:'Fort Gratiot Light surroundings',x:2100,z:-650,rot:0,from:1930},
 {key:'teds',name:"Ted's Coney surroundings",x:-209,z:2605,rot:0,from:1985},
 {key:'vintage',name:'Vintage Tavern surroundings',x:2175,z:2625,rot:180,from:2010},
 {key:'lynchs',name:"Lynch's surroundings",x:2112,z:2622,rot:-90,from:2011},
 {key:'maritime',name:'Great Lakes Maritime Center / Desmond Landing',x:2220,z:3450,rot:-90,from:2006},
 {key:'mamaVicki',name:"Mama Vicki's facade",x:2110,z:2339,rot:-90,from:1923},
 {key:'sperrys',name:"Sperry's / Bella Bolla context",x:2104,z:2555,rot:-90,from:2016},
 {key:'mcmorran',name:'McMorran civic campus',x:1932,z:2345,rot:-90,from:1960},
 {key:'canatara',name:'Canatara Park surroundings',x:3808,z:-372,rot:0,from:1933},
 {key:'centennial',name:'Centennial Park surroundings',x:3500,z:2050,rot:0,from:1967},
 {key:'germain',name:'Germain Park surroundings',x:5458,z:2730,rot:0,from:1954},
 {key:'stones',name:"Stones 'N Bones surroundings",x:3522,z:2857,rot:90,from:2008},
 {key:'imperial',name:'Imperial Theatre surroundings',x:3546,z:3051,rot:90,from:1936},
 {key:'kates',name:"Kate's Downtown facade",x:2112,z:2566,rot:90,from:2015},
 {key:'phhs',name:'Port Huron High School surroundings',x:-70,z:3136,rot:0,from:1957},
 {key:'elmSchool',name:'Sarnia Elm school frontage',x:5300,z:2500,rot:0,from:1960},
 {key:'waterSt',name:'Water St civic frontage',x:2000,z:2780,rot:0,from:1930}
];
function buildPlace(p,year){
 if(year<p.from)return null;
 var B=new Batch(),i;
 switch(p.key){
 case 'raven': /* gravel lot, boat yard + fire escape rear (4th St), tan garage green doors, warehouse, mural colors */
  B.box(C.gravel,0,0.06,-24,34,0.12,26);
  boat(B,-10,-24,0.3);boat(B,-3,-27,-0.2);boat(B,5,-23,0.15);boat(B,12,-27,0.5);
  for(i=0;i<4;i++){B.box(C.iron,-5.5,2.2+i*2.9,-7.5,4.6,0.14,1.7);
   B.box(C.iron,-5.5,3.1+i*2.9,-8.3,4.6,0.08,0.08);
   B.box(C.iron,-3.4+i*0.0,2.2+i*2.9,-7.5,0.08,2.9,0.08);}
  B.box(C.tan,14,2.2,-14,11,4.4,8); /* tan garage */
  B.box(C.green,11.5,1.7,-9.9,3.4,3.4,0.16);B.box(C.green,16.5,1.7,-9.9,3.4,3.4,0.16);
  B.box(0x8a8578,-17,4.5,-16,14,9,12); /* warehouse mass */
  B.box(C.teal,-17,5.2,-9.9,13,3.2,0.14); /* mural color bands only */
  B.box(C.orange,-17,3.4,-9.9,13,0.9,0.14);
  B.box(C.blue,-17,7.0,-9.9,13,0.9,0.14);
  break;
 case 'cheap': /* M-25 setback, huge lot, big-box across, Chase/Moran nearby */
  lot(B,0,26,64,30);
  poleSign(B,16,38,"CHEAP CHARLIE'S",'#2e5a3c','#ffffff',9);
  B.box(0xd8d2c4,-6,5,74,86,10,26); /* Birchwood/big-box across 24th */
  B.box(0xb8bcc0,-6,10.4,74,88,0.8,28);
  B.sign('BIRCHWOOD MALL',-6,7.5,60.8,30,2.6,Math.PI,'#33506e','#d8d2c4');
  lot(B,-6,52,80,16);
  B.box(0xe8e4da,-38,3.2,18,16,6.4,12);B.sign('CHASE',-38,5.2,24.2,10,1.5,0,'#ffffff','#1c4a7a');
  B.box(0xd8d4ca,38,3.4,16,20,6.8,13);B.sign('MORAN',38,5.4,22.7,12,1.5,0,'#ffffff','#7e2f2c');
  for(i=0;i<6;i++)tree(B,-30+i*12,42,0.9);
  break;
 case 'lakeside': /* thin parking strip, cemetery opposite, shade sails blue poles, houses south */
  lot(B,0,16,90,11);
  B.box(C.grass,0,0.05,34,90,0.1,22); /* cemetery lawn opposite */
  for(i=0;i<26;i++)B.box(i%3?0xb8bcc0:0x9aa0a4,-42+(i*37)%84,0.55,27+((i*23)%14),0.9,1.1,0.18);
  fence(B,0,23.5,90);
  if(year>=2015){for(i=0;i<3;i++){var sx=-18+i*18;
   B.cyl(C.blue,sx-3,2.1,-14,0.09,0.11,4.2,7);B.cyl(C.blue,sx+3,2.1,-14,0.09,0.11,4.2,7);
   B.cyl(C.blue,sx,2.4,-8,0.09,0.11,4.8,7);
   B.box(0x7fb6d9,sx,4.35,-11,8.5,0.08,7.5,0,0.14,0.1); /* shade sail */
   B.cyl(0x9fc4d4,sx,0.5,-11,0.16,0.2,1.0,8);}}
  houseMass(B,-30,58,0xe8dcc8);houseMass(B,-12,60,0xd8c8b0);
  houseMass(B,8,58,0xe2d4c0);houseMass(B,28,60,0xd0c0a8);
  break;
 case 'caseys': /* river behind, condos NE, parking front retained in bars.js */
  B.box(0x3a6e8a,0,0.04,-46,90,0.08,34,0,0,0,0x0a2233); /* river behind */
  for(i=0;i<3;i++){B.box([0xc8b8a0,0xb8a890,0xd0c0a8][i],34+i*4,9,-30-i*13,20,18,16);
   for(var f=0;f<5;f++)B.box(C.glass,24.5,3+f*3.4,-30-i*13,0.14,1.8,12,0,0,0,0x2c3a44);}
  for(i=0;i<5;i++)tree(B,-16+i*8,10,0.85);
  break;
 case 'fortlight': /* open lawn/beach, red-roof keeper bldgs, Garfield houses, Coast Guard south */
  B.box(C.grass,0,0.05,0,86,0.1,64);
  B.box(0xe8dcc0,-24,0.06,-38,90,0.12,14); /* beach sand */
  [[-16,10],[14,14]].forEach(function(q){
   B.box(C.white,q[0],2.6,q[1],12,5.2,9);
   B.box(C.red,q[0],5.9,q[1],13,0.3,10,0,0,0.0);
   B.box(0xa83226,q[0],6.5,q[1],13,1.4,5.4);});
  houseMass(B,-34,44,0xe8dcc8);houseMass(B,-16,47,0xd8c8b0);
  houseMass(B,4,44,0xe2d4c0);houseMass(B,24,47,0xd0c0a8);
  B.box(0xd8d4ca,30,3.4,34,22,6.8,14); /* Coast Guard south */
  B.sign('COAST GUARD',30,5.6,41.2,14,1.5,0,'#ffffff','#1c4a7a');
  B.box(C.red,30,7.2,34,22.6,0.5,14.6);
  break;
 case 'teds': /* strip neighbors plain-text, houses east */
  [['KFC',-30,'#7e2f2c'],['DOLLAR TREE',-15,'#2e5a3c'],
   ['TACO BELL',16,'#4a3a6e'],['TIM HORTONS',31,'#8a2c24']].forEach(function(n){
   B.box(0xe2dccf,n[1],2.9,2,13,5.8,11);
   B.box(0xb8a890,n[1],6.1,2,13.6,0.6,11.6);
   B.sign(n[0],n[1],4.6,7.7,11,1.4,0,'#ffffff',n[2]);
   lot(B,n[1],13,13,9);});
  houseMass(B,26,-22,0xe8dcc8);houseMass(B,40,-20,0xd8c8b0);
  houseMass(B,26,-38,0xe2d4c0);
  break;
 case 'vintage': /* fronts Michigan/river: open river side, terrace context */
  B.box(0x3a6e8a,0,0.04,34,80,0.08,30,0,0,0,0x0a2233);
  B.box(C.stone,0,0.35,17,60,0.7,2.4); /* riverwalk edge */
  for(i=0;i<9;i++)lamp(B,-28+i*7,14,false);
  for(i=0;i<5;i++)tree(B,-24+i*12,10,0.9);
  break;
 case 'lynchs': /* continuous Huron streetwall neighbors */
  [[-13,0x8a4a3a,10],[13,0xb8a48e,8],[-24,0x9a7a5e,12],[24,0x7e5a44,9]].forEach(function(n){
   B.box(n[1],n[0],n[2]/2,-1,11,n[2],9);
   for(var f=0;f<Math.floor(n[2]/3.2);f++)for(var wn=0;wn<3;wn++)
    B.box(C.glass,n[0]-3.4+wn*3.4,2.6+f*3.2,3.6,1.5,2.0,0.12,0,0,0,0x2c3a30);
   B.box(0x1a1a1c,n[0],3.5,4.6,10,0.09,1.9,0,0.5);});
  break;
 case 'maritime': /* 2006-22 open, 2023-24 closed, 2025+ vacant + Desmond arch */
  if(year<2025){
   B.box(0xd8d2c4,0,3.1,0,30,6.2,14);
   B.box(C.glass,0,3.0,7.1,28,4.6,0.16,0,0,0,0x2c4455); /* river glass wall */
   B.box(0x8a8578,0,6.6,0,31,0.8,15);
   B.sign(year>=2023?'GREAT LAKES MARITIME CENTER (CLOSED)':'GREAT LAKES MARITIME CENTER',
    0,7.6,5,26,1.7,0,'#ffffff','#33506e');
  }else{
   B.box(C.grass,0,0.05,0,44,0.1,30); /* vacant lot after Feb 2025 demolition */
   B.box(C.gravel,-8,0.09,4,20,0.08,12);
  }
  if(year>=2014){ /* Desmond Landing arch */
   B.box(C.stone,-13,4.6,16,1.6,9.2,1.6);B.box(C.stone,13,4.6,16,1.6,9.2,1.6);
   B.box(C.stone,0,9.6,16,28,1.7,1.8);
   B.sign('DESMOND LANDING',0,9.6,17,20,1.4,0,'#f4ecd8','#4a4438');}
  lot(B,0,-18,52,15);
  break;
 case 'mamaVicki': /* light storefront + projecting sign (facade gap filled) */
  B.box(0xf0e8d8,0,3.4,0.42,11.4,6.8,0.3);
  B.box(C.red,0,6.2,0.55,11.4,0.8,0.24);
  B.box(C.iron,4.6,5.2,1.7,0.1,0.1,3.0);
  B.box(C.white,4.6,4.1,3.1,0.22,2.1,1.7);
  B.sign("MAMA VICKI'S",4.45,4.1,3.1,1.6,1.9,-Math.PI/2,'#7e2f2c','#f2efe6');
  B.sign("MAMA VICKI'S",4.75,4.1,3.1,1.6,1.9,Math.PI/2,'#7e2f2c','#f2efe6');
  break;
 case 'sperrys': /* Bella Bolla inside complex; SC4 Cinema era sign 2025+ */
  B.box(0x2c2f34,-7.5,2.2,1.2,7,4.4,0.5);
  B.sign('BELLA BOLLA',-7.5,3.6,1.55,6.4,1.1,0,'#f4ecd8','#3a2c24');
  B.sign(year>=2025?"SC4 CINEMA AT SPERRY'S":"SPERRY'S MOVIEHOUSE",
   3.5,8.6,1.0,15,1.6,0,'#ffffff','#4a3423');
  for(i=0;i<4;i++)tree(B,-14+i*9,9,0.85);
  break;
 case 'mcmorran': /* civic campus lawns + lots */
  B.box(C.grass,-34,0.05,20,44,0.1,40);B.box(C.grass,36,0.05,24,40,0.1,34);
  lot(B,-30,-26,48,24);lot(B,34,-24,44,22);
  for(i=0;i<8;i++)tree(B,-48+i*13,36,1.0);
  for(i=0;i<6;i++)lamp(B,-40+i*16,8,true);
  break;
 case 'canatara': /* wooded, inland lake, animal farm */
  B.box(0x3a6e8a,-46,0.04,-10,52,0.08,64,0,0,0,0x0a2233); /* Lake Chipican */
  for(i=0;i<34;i++)tree(B,-16+((i*41)%86),-44+((i*53)%88),0.9+((i*7)%5)*0.14);
  fence(B,34,26,34);fence(B,34,44,34);
  B.box(C.red,34,3.0,35,16,6.0,10); /* animal farm barn */
  B.box(0xe8e4da,34,6.7,35,17,1.5,6);
  B.sign('ANIMAL FARM',34,4.9,40.2,12,1.3,0,'#ffffff','#7e2f2c');
  break;
 case 'centennial': /* riverwalk + Maxwell utility/rail approach */
  B.box(C.stone,-30,0.35,0,3.2,0.7,110); /* riverwalk edge */
  for(i=0;i<10;i++)lamp(B,-26,-48+i*10.5,false);
  for(i=0;i<8;i++)tree(B,-16,-44+i*12,0.95);
  B.box(0x8a8578,34,4.2,-18,26,8.4,18); /* utility mass */
  B.box(C.iron,34,9.0,-18,27,0.7,19);
  for(i=0;i<3;i++){B.box(0x5c4a3c,20+i*7,0.5,26,5.4,1.0,34); /* rail approach */
   B.box(0xb8bcc0,18.6+i*7,1.1,26,0.18,0.24,34);
   B.box(0xb8bcc0,21.4+i*7,1.1,26,0.18,0.24,34);}
  break;
 case 'germain': /* fenced sports fields + light poles */
  B.box(0x5e8a4a,0,0.05,0,96,0.1,64);
  B.box(0xe8e4da,0,0.13,0,64,0.05,40);
  B.box(0x5e8a4a,0,0.17,0,60,0.05,36);
  fence(B,0,26,88);fence(B,0,-26,88);
  [[-40,24],[40,24],[-40,-24],[40,-24]].forEach(function(q){
   B.cyl(C.iron,q[0],8,q[1],0.16,0.22,16,8);
   B.box(C.black,q[0],16.4,q[1],3.6,1.1,0.5);
   for(var li=0;li<4;li++)B.sph(0xfff2c8,q[0]-1.3+li*0.87,16.4,q[1]+(q[1]>0?-0.35:0.35),0.3,0.8);});
  break;
 case 'stones': /* hidden behind row, pub + mural colors + alley */
  B.box(0x9a7a5e,-13,4.5,6,11,9,9); /* pub neighbor */
  B.sign('PUB',-13,6.4,10.7,7,1.3,0,'#ffd98a','#2e4028');
  B.box(0xd86a9a,13,5.4,4,12,7.5,0.3); /* mural color bands */
  B.box(C.teal,13,3.2,4.2,12,1.6,0.14);
  B.box(0xe8b13a,13,7.6,4.2,12,1.2,0.14);
  B.box(C.gravel,0,0.06,-16,10,0.12,26); /* alley */
  B.box(0x767d85,-4.6,1.0,-20,2.2,2.0,3.4);
  B.box(0x5e7d4a,4.6,1.0,-12,2.2,2.0,3.4);
  break;
 case 'imperial': /* continuous Christina row neighbors */
  [[-15,0xc8b8a0,9],[15,0xb8a890,11],[-27,0xd0c0a8,8],[27,0xa89880,10]].forEach(function(n){
   B.box(n[1],n[0],n[2]/2,-2,11,n[2],10);
   for(var f=0;f<Math.floor(n[2]/3.2);f++)for(var wn=0;wn<3;wn++)
    B.box(C.glass,n[0]-3.4+wn*3.4,2.8+f*3.2,3.1,1.5,2.0,0.12,0,0,0,0x2c3a44);
   B.box(0x8a2c24,n[0],3.6,4.0,10,0.09,1.9,0,0.5);});
  for(i=0;i<5;i++)tree(B,-22+i*11,10,0.95);
  break;
 case 'kates': /* Art Deco limestone, red door, pocket park */
  B.box(0xe4dcc8,0,4.4,0.4,11.4,8.8,0.34);
  for(i=0;i<5;i++)B.box(0xd0c4a8,-4.4+i*2.2,4.4,0.62,0.55,8.8,0.12);
  B.box(0xe4dcc8,0,9.3,0.4,7.5,1.1,0.4);B.box(0xe4dcc8,0,10.2,0.4,4.6,0.9,0.4);
  B.box(0xa83226,0,1.55,0.66,1.7,3.1,0.16); /* red door */
  B.sign("KATE'S DOWNTOWN",0,5.9,0.66,9.4,1.15,0,'#3a3428','#e4dcc8');
  B.box(C.grass,13,0.06,4,13,0.12,16); /* pocket park */
  tree(B,11,1,1.0);tree(B,16,7,0.9);
  B.box(C.woodD,13,0.55,4,2.6,0.12,0.7);B.box(C.woodD,13,1.05,3.6,2.6,0.7,0.12);
  break;
 case 'phhs': /* tan/red brick, lawn, bus loop, houses */
  B.box(C.grass,0,0.05,26,90,0.1,26);
  B.box(C.asphalt,0,0.09,16,76,0.1,9); /* bus loop */
  for(i=0;i<4;i++){B.box(0xe8b13a,-27+i*18,1.7,16,11,3.2,3.0);
   B.box(C.glass,-27+i*18,2.5,17.55,10,1.0,0.12,0,0,0,0x2c3a44);
   B.cyl(C.black,-30.5+i*18,0.55,17.6,0.55,0.55,0.4,10,0,Math.PI/2);
   B.cyl(C.black,-23.5+i*18,0.55,17.6,0.55,0.55,0.4,10,0,Math.PI/2);}
  houseMass(B,-36,52,0xe8dcc8);houseMass(B,-14,55,0xd8c8b0);
  houseMass(B,10,52,0xe2d4c0);houseMass(B,34,55,0xd0c0a8);
  for(i=0;i<6;i++)tree(B,-40+i*16,34,0.95);
  break;
 case 'elmSchool': /* tan brick ribbon windows, Germain behind */
  B.box(0xc8b090,0,4.2,0,42,8.4,12);
  for(i=0;i<9;i++)B.box(C.glass,-18+i*4.5,5.6,6.1,3.6,2.2,0.14,0,0,0,0x2c3a44);
  for(i=0;i<9;i++)B.box(C.glass,-18+i*4.5,2.4,6.1,3.6,1.9,0.14,0,0,0,0x2c3a44);
  B.box(0x8a7a62,0,8.8,0,43,0.7,13);
  B.box(0x5e8a4a,0,0.05,-34,80,0.1,30); /* Germain fields behind */
  fence(B,0,-20,80);
  B.box(C.grass,0,0.05,16,70,0.1,14);
  break;
 case 'waterSt': /* civic + lots, not retail */
  B.box(0xd8d2c4,-26,5.5,-8,30,11,18);
  B.box(0xc8bfae,24,4.4,-10,26,8.8,16);
  for(i=0;i<6;i++)B.box(C.glass,-36+i*4.4,7.2,1.1,2.6,2.6,0.14,0,0,0,0x2c3a44);
  lot(B,-24,16,44,18);lot(B,26,14,40,16);
  for(i=0;i<5;i++)tree(B,-36+i*18,28,0.9);
  break;
 }
 var g=new THREE.Group();g.name='sv-surround-'+p.key;
 g.userData={key:p.key,tris:B.build(g)};return g;
}
/* street character segments spreading outward: local +X along street */
var SEGMENTS=[
 {key:'huron',name:'Huron Ave streetwall',x:2105,z:2450,rot:90,from:1900,kind:'streetwall'},
 {key:'michigan',name:'Michigan St river side',x:2200,z:2625,rot:90,from:1930,kind:'river'},
 {key:'military',name:'Military St warehouse edge',x:2090,z:3000,rot:90,from:1900,kind:'warehouse'},
 {key:'fourth',name:'4th St boat storage',x:1980,z:2950,rot:90,from:1960,kind:'warehouse'},
 {key:'pinegrove',name:'Pine Grove industrial',x:1500,z:700,rot:90,from:1930,kind:'warehouse'},
 {key:'wallcourt',name:'Wall/Court low offices',x:1950,z:3050,rot:0,from:1960,kind:'office'},
 {key:'ave24',name:'24th Ave highway strip',x:-520,z:-3600,rot:90,from:1970,kind:'strip'},
 {key:'gratiot',name:'Gratiot houses/cemetery/park',x:1500,z:-2150,rot:90,from:1900,kind:'residential'},
 {key:'christina',name:'Christina St painted brick',x:3520,z:2950,rot:90,from:1900,kind:'christina'},
 {key:'lochiel',name:'Lochiel St trees/signals',x:3450,z:3000,rot:45,from:1930,kind:'christina'},
 {key:'front',name:'Front St park-apartment',x:3400,z:2600,rot:90,from:1960,kind:'front'},
 {key:'resPH',name:'Port Huron residential porches',x:1500,z:3400,rot:0,from:1900,kind:'residential'},
 {key:'resSarnia',name:'Sarnia residential porches',x:4200,z:3200,rot:0,from:1900,kind:'residential'},
 {key:'quay',name:'Quay St riverfront',x:2180,z:2700,rot:90,from:1930,kind:'river'}
];
function buildSegment(s,year){
 if(year<s.from)return null;
 var B=new Batch(),i,x;
 for(i=0;i<9;i++){x=-64+i*16;
  if(s.kind==='streetwall'||s.kind==='christina'){
   B.box([0x8a4a3a,0xb8a48e,0xd8cbb2,0x9a7a5e][i%4],x,5.5,-11,14,11,9);
   for(var f=0;f<3;f++)for(var wn=0;wn<3;wn++)
    B.box(C.glass,x-4+wn*4,3+f*3.4,-6.4,1.8,2.2,0.12,0,0,0,0x2c3a30);
   B.box([0x1a1a1c,0x8a2c24,0x7fb6a8,0xf2efe6][i%4],x,3.4,-4.8,12,0.09,2.2,0,0.5);
   B.box(C.iron,x+6.4,4.4,-4.2,0.08,0.08,1.8);
   B.box(0x2c2f34,x+6.4,3.6,-3.4,0.14,1.6,1.0); /* blade sign */
   tree(B,x-5,2.5,0.85);lamp(B,x+5,2.5,true);
   if(s.kind==='christina'&&year>=2000&&i<8){ /* string lights */
    for(var sl=0;sl<6;sl++)B.sph(0xffe2a8,x+2+sl*2.2,5.6-Math.sin(sl/5*Math.PI)*0.7,0.5,0.13,0.9);}
  }else if(s.kind==='strip'){
   if(i%2===0){B.box([0xe2dccf,0xd8d2c4,0xe8e4da][i%3],x,3.4,-26,20,6.8,16);
    poleSign(B,x+8,-8,['RETAIL','DINER','AUTO','MARKET','PHARMACY'][i%5],
     ['#7e2f2c','#33506e','#2e5a3c','#4a3a6e','#8a5a2c'][i%5],'#ffffff',7.5);}
   lot(B,x,-13,15,10);
  }else if(s.kind==='warehouse'){
   if(i%2===0){B.box([0x8a8578,0x9a9284,0x7e7a6e][i%3],x,4.4,-16,18,8.8,14);
    B.box(0x6e6a60,x,9.2,-16,19,0.8,15);}
   B.box(C.gravel,x,0.06,-4,15,0.12,9);
   if(i%3===0)boat(B,x+3,-5,(i%4)*0.4);
  }else if(s.kind==='residential'){
   houseMass(B,x,-12,[0xe8dcc8,0xd8c8b0,0xe2d4c0,0xc8d0c0][i%4]);
   B.box(C.wood,x,1.1,-7.2,7,0.22,2.6); /* porch */
   B.box(C.woodD,x-2.8,2.2,-6.2,0.16,2.4,0.16);
   B.box(C.woodD,x+2.8,2.2,-6.2,0.16,2.4,0.16);
   B.box(0xd8d4ca,x+7.5,1.9,-13,5.5,3.8,7); /* garage */
   if(i%2===0){B.cyl(0x5c4430,x-7,4.4,3,0.14,0.18,8.8,7);
    B.box(0x5c4430,x-7,8.2,3,3.2,0.18,0.18);}
   tree(B,x+4,1.5,0.9);
  }else if(s.kind==='office'){
   B.box([0xd8d2c4,0xc8bfae,0xe2dccf][i%3],x,4.2,-15,15,8.4,13);
   for(var ow=0;ow<4;ow++)B.box(C.glass,x-5+ow*3.4,5.8,-8.4,2.4,2.4,0.12,0,0,0,0x2c3a44);
   lot(B,x,-2,15,9);tree(B,x-6,4,0.85);
  }else if(s.kind==='front'){
   if(i%3===0)B.box([0xc8b8a0,0xb8a890,0xd0c0a8][i%3],x,11,-24,16,22,15);
   B.box(C.grass,x,0.05,-6,15,0.1,12);tree(B,x,0,1.0);lamp(B,x+6,3,false);
  }else{ /* river */
   B.box(C.stone,x,0.35,6,15,0.7,2.2);
   lamp(B,x,2,false);tree(B,x-5,-2,0.9);
   B.box(C.woodD,x+4,0.55,3.4,2.6,0.12,0.7);
  }
 }
 var g=new THREE.Group();g.name='sv-street-'+s.key;
 g.userData={key:s.key,tris:B.build(g)};return g;
}
window.PHTMStreetViewSurroundings={places:PLACES,segments:SEGMENTS,
 buildPlace:buildPlace,buildSegment:buildSegment,
 inventory:{places:PLACES.length,segments:SEGMENTS.length,
  gaps:'interiors unverified: Mama Vicki, Bella Bolla, Lakeside '+
   'bathhouse, keeper house, Canatara barns, Germain arena; '+
   'Ted booth + Imperial auditorium colors medium; every-building '+
   'matching is spreading program, not complete'}};
})();
