/* Port Huron Time Machine — hospitals, slowly added on.
 * the maintainer 2026-12-24 09:58 EST: "The hospital too / It slowly got
 * added on". Research: ../research-hospitals.md. Phase years
 * documented from institutional histories; massing layout within
 * each campus estimated from present footprints. Original
 * geometry, plain-text signs, no logos/imagery. Exterior phased
 * massing placed by models-program; lobby/ER interiors enterable
 * via index enterBuilding (module:'hospitals'). */
(function () {
'use strict';
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
/* Batch kit (family pattern: building-interiors.js) */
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
 var b=this.bucket(c,e),m=rotMat(rx,ry,rz),cc=[x,y,z],
 X=w/2,Y=h/2,Z=d/2;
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
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);}
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;
  this.quad(b,[[0,h/2,0],[Math.cos(a0)*rT,h/2,Math.sin(a0)*rT],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],[0,h/2,0]],[0,1,0],m,cc);
  this.quad(b,[[0,-h/2,0],[Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],[0,-h/2,0]],[0,-1,0],m,cc);}};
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
  while(q.measureText(s.text).width>480&&fs>16){fs-=4;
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

var C={brick:0x8a5a48,brickD:0x6e4638,cream:0xe4dcc8,white:0xf0eee6,
 stone:0xb8b0a0,glass:0x8fb6c6,glassD:0x4a6a7a,roof:0x4c4a48,
 modern:0xc8ccd0,modernD:0x8a9298,teal:0x2e6a6e,red:0xb03030,
 wood:0x8a6a48,woodD:0x4a3423,iron:0x3a3f44,glow:0xffe2a8};
/* phases: [from,to,label,confidence] to=0 means still standing */
var CAMPUSES=[
 {key:'mclaren',name:'McLaren Port Huron',addr:'1221 Pine Grove Ave',
  x:1652,z:1470,doorX:1746,doorZ:1470,rot:90,from:1905,
  names:[[1882,'PORT HURON HOSPITAL AND HOME'],[1919,'PORT HURON HOSPITAL'],
   [2014,'McLAREN PORT HURON']],
  phases:[[1905,1984,'Richardson St 32-bed hospital','documented year, demolition estimated'],
   [1918,1984,'1918 enlargement +18 beds','documented'],
   [1937,0,'1937 Willow St 105-bed main','documented'],
   [1953,0,'1953 north addition 56 beds','documented'],
   [1972,0,'1972 east wing (250 beds)','documented'],
   [1978,0,'1978 sixth floor ICU/CCU','documented'],
   [1982,0,'1980-82 parking structure + power plant','documented'],
   [1984,0,'1984 east addition Emergency Center','documented'],
   [2003,2018,'2003 Emergency Center addition','documented, superseded 2018'],
   [2009,0,'2009 Medical Office Building','documented'],
   [2016,0,'2016 Karmanos Cancer Institute','documented'],
   [2018,0,'2018 South Patient Tower + ER + lobby','documented'],
   [1920,2016,'Margaret Jenks Unit (city Emergency Hospital, given 1949)','bracketed built/demolished']]},
 {key:'whitepark',name:'Port Huron Hospital and Home (first hospital)',
  addr:'White Park, 10th/White St',x:1434,z:3453,doorX:1446,doorZ:3453,
  rot:90,from:1882,to:1905,
  names:[[1882,'PORT HURON HOSPITAL AND HOME']],
  phases:[[1882,1905,'1882 first hospital, 15 patients, sold 1905','documented; footprint estimated']]},
 {key:'lakehuron',name:'Lake Huron Medical Center',addr:'2601 Electric Ave',
  x:1344,z:4886,doorX:1426,doorZ:4886,rot:90,from:1954,
  names:[[1954,'ST. JOSEPH MERCY HOSPITAL'],[2015,'LAKE HURON MEDICAL CENTER']],
  phases:[[1954,0,'1954 original (Sisters of Mercy)','documented'],
   [1975,0,'east wing expansion','estimated decade'],
   [1995,0,'front/ER expansion','estimated decade']]},
 {key:'bluewater',name:'Bluewater Health',addr:'89 Norman St, Sarnia',
  x:4878,z:2535,doorX:4962,doorZ:2535,rot:90,from:1946,
  names:[[1946,"ST. JOSEPH'S HOSPITAL"],[1990,"ST. JOSEPH'S HEALTH CENTRE"],
   [2003,'BLUEWATER HEALTH']],
  phases:[[1946,0,'1946 St Joseph 150 beds','documented'],
   [1959,0,'1959 seven-storey addition +150 beds','documented'],
   [1960,0,'1960 pediatric wing 45 beds','documented'],
   [2010,0,'2010 new seven-storey building + main entrance','documented']]},
 {key:'sarniaGeneral',name:'Sarnia General Hospital (demolished)',
  addr:'220 Mitton St N, Sarnia',x:4200,z:2790,doorX:4246,doorZ:2790,
  rot:90,from:1896,to:2018,
  names:[[1896,'SARNIA GENERAL HOSPITAL'],[2003,'BLUEWATER HEALTH — MITTON SITE']],
  phases:[[1896,1953,'1896 three-storey 26 beds, torn down 1953','documented'],
   [1929,2017,'1929 south wing +80 beds','documented'],
   [1954,2017,'1954 five-storey main 266 beds','documented'],
   [1963,2017,'1963 East Wing (315 beds)','documented'],
   [2011,2018,'vacated 2011, demolished 2017-18','documented, city says vacated Jan 2012']]}
];
function nameAt(c,year){var cur=null;c.names.forEach(function(n){
 if(year>=n[0])cur=n[1];});return cur;}
function phaseOn(c,label,year){var on=false;c.phases.forEach(function(p){
 if(p[2]===label)on=year>=p[0]&&(!p[1]||year<p[1]);});return on;}
/* wing: box + parapet + window bands east/west faces + entrance */
function wing(B,x,z,w,d,h,col,floors,opts){
 opts=opts||{};
 B.box(col,x,h/2,z,w,h,d);
 /* cornice/parapet cap + stone base course: reads as masonry, not slab */
 B.box(opts.trim||C.cream,x,h-0.35,z,w+0.9,0.7,d+0.9);
 B.box(opts.roof||C.roof,x,h+0.3,z,w+0.5,0.6,d+0.5);
 B.box(0x8a8074,x,0.55,z,w+0.5,1.1,d+0.5);
 if(opts.pitch){ /* early pitched roof, two slabs */
  B.box(C.roof,x-w/4,h+1.6,z,w/2+1,0.35,d+1.2,0,0,0.62);
  B.box(C.roof,x+w/4,h+1.6,z,w/2+1,0.35,d+1.2,0,0,-0.62);}
 /* rooftop penthouse + HVAC (modern phases) */
 if(opts.roofKit){
  B.box(0x9a948a,x-w*0.22,h+1.7,z-d*0.18,w*0.34,2.8,d*0.3);
  B.box(0xb0b6ba,x+w*0.26,h+1.1,z+d*0.2,7,1.6,5);
  B.box(0xb0b6ba,x+w*0.05,h+1.0,z-d*0.3,5,1.4,4);
  B.cyl(0x8a9094,x-w*0.38,h+1.6,z+d*0.3,0.7,0.7,2.6,8);}
 /* window bands on ALL faces (the maintainer QA 2026-12-25: south faces were
    blank grey slabs) + spandrel shadow line under each floor */
 var f,i,nz=Math.max(2,Math.floor(d/5.2)),nx=Math.max(2,Math.floor(w/5.2));
 for(f=0;f<floors;f++){var y=2.2+f*(h-3.0)/Math.max(1,floors);
  if(y>h-1.4)break;
  var gl=opts.glass||C.glassD;
  B.box(opts.spandrel||0x6a5a4c,x,y-1.15,z,w+0.24,0.32,d+0.24);
  for(i=0;i<nz;i++){var zz=z-d/2+(i+0.5)*d/nz;
   B.box(gl,x+w/2+0.08,y,zz,0.16,1.7,2.7,0,0,0,0x1c2a30);
   B.box(gl,x-w/2-0.08,y,zz,0.16,1.7,2.7,0,0,0,0x1c2a30);}
  for(i=0;i<nx;i++){var xx=x-w/2+(i+0.5)*w/nx;
   B.box(gl,xx,y,z+d/2+0.08,2.7,1.7,0.16,0,0,0,0x1c2a30);
   B.box(gl,xx,y,z-d/2-0.08,2.7,1.7,0.16,0,0,0,0x1c2a30);}}
 if(opts.door){ /* entrance canopy + doors on +x face */
  B.box(C.iron,x+w/2+2.6,3.7,z,5.4,0.4,11);
  B.box(C.glass,x+w/2+2.6,3.45,z,5.2,0.14,10.6,0,0,0,0x33444c);
  B.cyl(C.iron,x+w/2+5.0,1.85,z-4.8,0.16,0.16,3.7,8);
  B.cyl(C.iron,x+w/2+5.0,1.85,z+4.8,0.16,0.16,3.7,8);
  B.box(C.glass,x+w/2+0.12,1.7,z,0.24,3.4,6.4,0,0,0,0x33444c);}
}
function erSign(B,x,y,z,ry){
 B.box(C.white,x,y,z,0.3,2.2,7.5,ry);
 B.sign('EMERGENCY',x+(ry?0.2:0),y,z,7,1.7,ry,'#ffffff','#b03030');}
function buildExterior(c,year){
 if(year<c.from||(c.to&&year>=c.to&&c.key!=='sarniaGeneral'))return null;
 var B=new Batch(),nm=nameAt(c,year);
 if(c.key==='whitepark'){
  wing(B,0,0,20,13,8.5,0xd8cbb2,2,{pitch:true,door:true});
  B.sign(nm,10.3,6.4,0,13,1.5,Math.PI/2,'#3a2c1c','#e8dcc0');
 }else if(c.key==='mclaren'){
  /* campus ground: modelled lawn/drives/lots/walks over aerial blur
     (the maintainer QA 2026-12-25). Era-scaled: small grounds early, full
     modern campus from 1972, south drives from 2018. */
  var lawn=0x5d7a44,asph=0x3c3f42,conc=0xb8b4aa;
  if(year>=1937){
   B.box(lawn,-6,0.06,6,238,0.12,292);
   B.box(asph,86,0.14,6,13,0.1,272);            /* Pine Grove frontage drive */
   B.box(asph,20,0.14,-96,150,0.1,12);          /* Richardson St drive */
   B.box(conc,68,0.16,-8,22,0.08,120);          /* east entrance walk */
   B.box(conc,-6,0.16,58,180,0.08,7);
   /* east visitor lot + south lot, striped */
   B.box(asph,66,0.13,118,58,0.1,52);
   B.box(asph,-62,0.13,118,72,0.1,52);
   var si;for(si=0;si<12;si++){
    B.box(0xe8e8e2,40+si*4.6,0.2,104,0.18,0.06,13);
    B.box(0xe8e8e2,40+si*4.6,0.2,132,0.18,0.06,13);
    B.box(0xe8e8e2,-94+si*5.4,0.2,104,0.18,0.06,13);
    B.box(0xe8e8e2,-94+si*5.4,0.2,132,0.18,0.06,13);}
   /* landscaping: street trees + entrance shrubs */
   var VB=B.veg||(B.veg=new Batch()); /* vegetation toggle */
   var tx;for(tx=-100;tx<=100;tx+=25){
    VB.cyl(0x5a4632,tx,1.6,148,0.22,0.3,3.2,6);
    VB.cyl(0x3f6a34,tx,5.4,148,0.4,3.4,5.4,8);}
   for(tx=0;tx<8;tx++)VB.cyl(0x47703c,80,0.8,-56+tx*14,1.1,1.3,1.5,7);
  }
  if(phaseOn(c,'Richardson St 32-bed hospital',year))
   wing(B,-8,-72,66,26,13,C.brick,3,{pitch:year<1937});
  if(phaseOn(c,'1918 enlargement +18 beds',year))
   wing(B,-58,-72,26,24,11,C.brickD,3,{});
  if(phaseOn(c,'Margaret Jenks Unit (city Emergency Hospital, given 1949)',year)){
   wing(B,-88,42,30,20,10.5,C.cream,3,{pitch:true});
   B.sign('MARGARET JENKS UNIT',-72.6,8.6,42,17,1.4,Math.PI/2,'#3a2c1c','#e8dcc0');}
  if(year>=1937){ /* main + north addition + east wing stack.
     Modern state (2018+ north tower renovated to mirror south):
     red-brown brick + glass bands, not grey slab. */
   var mainH=year>=1978?22.5:19;
   var mainCol=year>=2018?0x8a5540:C.cream;
   wing(B,-18,-8,72,44,mainH,mainCol,year>=1978?6:5,
    {roofKit:year>=1972,glass:year>=2018?C.glass:C.glassD});
   if(year>=1953)wing(B,-18,-52,64,24,17,year>=2018?0x84523e:C.cream,5,
    {roofKit:year>=1972});
   if(year>=1972)wing(B,42,-8,42,52,year>=1978?22.5:19,
    year>=2018?0x8a5540:C.stone,6,{roofKit:true,
    glass:year>=2018?C.glass:C.glassD});
   /* stair/elevator towers (replace generic mis-kinded slabs) */
   if(year>=1972){wing(B,-34,20,11,9,26.7,0x7c4c38,7,{glass:C.glassD});
    wing(B,18,-36,9,8,24.5,0x7c4c38,7,{glass:C.glassD});}
   if(year>=1984)wing(B,58,38,40,34,13,C.stone,4,{door:year<2018,roofKit:true});
   if(year>=2003&&year<2018){wing(B,72,66,30,26,8,0x9a6a52,2,{});
    erSign(B,87.4,5.5,66,Math.PI/2);}
   if(year>=1982){ /* parking structure west + power plant */
    var lv;for(lv=0;lv<4;lv++){
     B.box(0x9aa0a4,-78,1.6+lv*3.1,-88,58,0.5,86);
     B.box(0x7c8286,-49.2,2.6+lv*3.1,-88,0.5,1.6,86);
     B.box(0x7c8286,-106.8,2.6+lv*3.1,-88,0.5,1.6,86);}
    [[-105,-128],[-51,-128],[-105,-48],[-51,-48],[-105,-88],[-51,-88]]
     .forEach(function(p){B.box(0x8a9094,p[0],6.2,p[1],1.6,12.4,1.6);});
    B.box(0xa89a88,-92,4.5,6,26,9,30);
    B.cyl(0x8a7a68,-100,13,6,1.5,1.9,17,12);}
   if(year>=2009)wing(B,25,-124,60,38,11,0x8a5f46,3,
    {door:true,roofKit:true,glass:C.glass});
   if(year>=2016){ /* Karmanos: rippled metal panels + glass stair
      towers ("lighthouses", SmithGroup design notes) */
    wing(B,74,-16,34,44,10.5,0x5e7d8c,2,{glass:C.glass,roofKit:true});
    wing(B,92,-34,7,7,14.5,C.glass,3,{glass:C.glass});
    wing(B,92,2,7,7,14.5,C.glass,3,{glass:C.glass});
    B.sign('KARMANOS CANCER INSTITUTE',91.6,8.8,-16,26,1.8,
     Math.PI/2,'#ffffff','#2e6a6e');}
   if(year>=2018){ /* South Patient Tower: brick + glass, patient
      entrance canopy, ER + ambulance bay */
    wing(B,6,84,104,52,19,0x8a5540,4,{glass:C.glass,door:true,roofKit:true});
    B.box(0x2e4a56,6,19.9,84,104,1.2,52);
    B.sign('SOUTH TOWER',58.6,15.5,84,30,2.2,Math.PI/2,'#ffffff','#1c4a5e');
    B.sign('PATIENT ENTRANCE',58.6,4.6,84,24,1.6,Math.PI/2,'#ffffff','#24313a');
    erSign(B,58.6,6.4,58,Math.PI/2);
    B.box(asph,72,0.15,58,26,0.1,20);          /* ambulance apron */
    B.box(0xe8e8e2,72,0.21,58,24,0.05,0.4);}
   /* rooftop heliport 73MI, FAA activation Jul 2004, 40x40 ft */
   if(year>=2004){
    B.box(0x33373b,-18,mainH+0.75,-8,13,0.35,13);
    B.box(0xf2c230,-18,mainH+0.96,-8,12.2,0.06,0.7);
    B.box(0xf2c230,-18,mainH+0.96,-8,0.7,0.06,12.2);
    B.box(0xffffff,-20.4,mainH+0.97,-8,0.8,0.06,5.4);
    B.box(0xffffff,-15.6,mainH+0.97,-8,0.8,0.06,5.4);
    B.box(0xffffff,-18,mainH+0.97,-8,4.8,0.06,0.8);
    var li;for(li=0;li<8;li++){var la=li/8*Math.PI*2;
     B.cyl(0xffe2a8,-18+Math.cos(la)*6.2,mainH+1.15,-8+Math.sin(la)*6.2,
      0.18,0.18,0.4,6,0,0,0,0x8a6a20);}
    B.cyl(0x9aa0a4,8,mainH+2.2,10,0.08,0.08,4.4,6);
    B.box(0xe07a30,9.1,mainH+4.1,10,2.2,0.55,0.12);}
   /* directional sign, modern era */
   if(year>=2014)B.sign('McLAREN PORT HURON · EMERGENCY · MAIN ENTRANCE',
    94,3.4,30,30,2.0,Math.PI/2,'#ffffff','#1c4a5e');
   B.sign(nm,64,mainH-1.6,-8,44,2.6,Math.PI/2,'#ffffff',
    year>=2014?'#1c4a5e':'#24313a');
   if(year<2018&&year>=1973)erSign(B,63.6,5.5,38,Math.PI/2);
  }else if(year>=1905){
   B.sign(nm,25.6,10.8,-72,34,2.2,Math.PI/2,'#f4ecd8','#40281c');}
 }else if(c.key==='lakehuron'){
  wing(B,-16,0,86,42,16,C.cream,4,{door:year<1995});
  if(year>=1975)wing(B,44,-6,40,48,18,C.stone,5,{});
  if(year>=1995){wing(B,52,34,44,30,9,C.modern,2,{door:true});
   erSign(B,74.6,6,34,Math.PI/2);}
  B.sign(nm,27.6,14.2,0,40,2.4,Math.PI/2,'#ffffff',
   year>=2015?'#1c4a5e':'#4a3a5e');
 }else if(c.key==='bluewater'){
  wing(B,-34,10,72,38,16,C.brick,4,{});
  if(year>=1959)wing(B,22,-14,52,46,26,C.cream,7,{});
  if(year>=1960)wing(B,-30,48,58,24,11,C.stone,3,{});
  if(year>=2010){wing(B,52,38,62,58,27,C.modern,7,
    {glass:C.glass,door:true});
   B.box(C.teal,52,27.8,38,62,1.2,58);
   erSign(B,83.6,6.2,38,Math.PI/2);}
  else erSign(B,3.6,5.5,10,Math.PI/2);
  B.sign(nm,year>=2010?83.6:48.6,year>=2010?24.5:23.5,
   year>=2010?38:-14,42,2.6,Math.PI/2,'#ffffff','#1c4a5e');
 }else if(c.key==='sarniaGeneral'){
  if(year>=2018){ /* foundation ghost after demolition */
   B.box(0x9a958a,0,0.25,0,92,0.5,58);
   B.sign('SARNIA GENERAL HOSPITAL SITE 1896-2017',0,2.2,29.4,
    40,2,0,'#3a2c1c','#e8dcc0');}
  else{
   var vacant=year>=2011;
   if(year<1953)wing(B,-14,-8,46,26,13.5,C.brick,3,{pitch:true,door:true});
   if(year>=1929)wing(B,-10,26,54,24,14,C.brickD,4,{});
   if(year>=1954)wing(B,8,-14,84,40,19,vacant?0x8a8578:C.cream,5,
    {door:true});
   if(year>=1963)wing(B,58,22,40,44,17,vacant?0x807a6e:C.stone,5,{});
   if(!vacant&&year>=1954)erSign(B,50.6,5.5,-14,Math.PI/2);
   if(vacant){var bi;for(bi=0;bi<6;bi++)
    B.box(C.wood,50.4,1.8,-30+bi*6.4,0.25,3.4,4.6);}
   B.sign(nm,year>=1954?50.6:9.6,year>=1954?16.8:11.4,
    year>=1954?-14:-8,42,2.4,Math.PI/2,'#ffffff','#24313a');}
 }
 var g=new THREE.Group();g.name='hospital-ext-'+c.key;
 g.userData={hospital:c.key,name:nm,year:year,tris:B.build(g),
  phases:c.phases.filter(function(p){
   return year>=p[0]&&(!p[1]||year<p[1]);}).map(function(p){return p[2];})};
 return g;}
/* ---------- lobby / ER interior ---------- */
function shell(B,w,d,h,wall,floor){
 B.box(floor,0,-0.06,d/2,w,0.12,d);
 B.box(0xe8e6de,0,h+0.06,d/2,w,0.12,d);
 B.box(wall,-w/2,h/2,d/2,0.24,h,d);B.box(wall,w/2,h/2,d/2,0.24,h,d);
 B.box(wall,0,h/2,d,w,h,0.24);
 B.box(wall,-(w/4+0.7),h/2,0,w/2-1.4,h,0.24);
 B.box(wall,(w/4+0.7),h/2,0,w/2-1.4,h,0.24);
 B.box(wall,0,h-0.55,0,2.8,1.1,0.24);}
function bed(B,x,z,era){
 B.box(0xd8d8d8,x,0.62,z,1.0,0.22,2.2);
 B.box(0xf2f2ea,x,0.78,z-0.55,0.92,0.14,0.9);
 B.box(era<1960?C.wood:C.iron,x,0.72,z-1.14,1.0,0.85,0.09);
 B.box(era<1960?C.wood:C.iron,x,0.55,z+1.14,1.0,0.55,0.09);
 [[-0.42,-1],[0.42,-1],[-0.42,1],[0.42,1]].forEach(function(o){
  B.cyl(C.iron,x+o[0],0.28,z+o[1],0.04,0.04,0.56,6);});}
function chairs(B,x,z0,n,dz,col){for(var i=0;i<n;i++){var z=z0+i*dz;
 B.box(col,x,0.48,z,0.55,0.09,0.55);
 B.box(col,x-0.28,0.85,z,0.09,0.8,0.55);
 B.cyl(C.iron,x,0.24,z,0.04,0.04,0.48,6);}}
function buildInterior(key,year){
 var c=null;CAMPUSES.forEach(function(h){if(h.key===key)c=h;});
 if(!c)return null;
 year=clamp(Math.round(year||2026),1850,2026);
 if(year<c.from||(c.to&&year>=c.to))return null;
 var B=new Batch(),w=17,d=24,h=4.4,nm=nameAt(c,year);
 var wall=year<1940?0xd8cdb4:year<1980?0xc4d2c8:0xe2e8ea;
 var floor=year<1940?C.wood:year<1980?0x9ab0a2:0xb8c4c8;
 shell(B,w,d,h,wall,floor);
 /* reception / admissions desk + sign */
 B.box(year<1970?C.woodD:C.teal,0,0.6,7.5,6.4,1.2,1.1);
 B.box(C.white,0,1.26,7.5,6.7,0.1,1.3);
 B.sign(nm,0,3.7,10.2,11,1.1,Math.PI,'#ffffff',
  year>=2014?'#1c4a5e':'#24313a');
 B.sign(year<1960?'ADMISSIONS':'INFORMATION',0,1.75,6.9,4.4,0.6,
  Math.PI,'#f4ecd8','#24313a');
 /* waiting chairs both sides */
 chairs(B,-6.8,3,5,1.35,year<1970?C.wood:0x3a6a7a);
 chairs(B,6.8,3,5,1.35,year<1970?C.wood:0x3a6a7a);
 /* nurses station + ward beds left, ER bays right */
 B.box(0xd8dee0,-4.6,0.62,14.5,3.6,1.24,1.0);
 bed(B,-6.6,18.6,year);bed(B,-6.6,21.4,year);bed(B,-3.6,21.4,year);
 var bay;for(bay=0;bay<3;bay++){var bz=13.5+bay*3.6;
  B.box(0x9fc4c0,7.9,1.5,bz,0.12,3.0,3.2); /* curtain */
  bed(B,6.2,bz,year);
  if(year>=1960)B.box(C.iron,7.6,1.5,bz-1.2,0.5,1.1,0.5);
  if(year>=1980)B.box(C.black,7.6,2.1,bz-1.2,0.55,0.45,0.1,0,0,0,0x2c4a3a);}
 B.sign('EMERGENCY',5.8,3.7,23.8,6.5,1.0,Math.PI,'#ffffff','#b03030');
 if(year>=1950)B.sign('X-RAY · LABORATORY',-4.8,3.7,23.8,7,0.9,
  Math.PI,'#f4ecd8','#24313a');
 if(year<1940){ /* enamel + wood era dressing */
  B.cyl(C.white,-7.6,1.0,10.5,0.4,0.45,1.1,10);
  B.box(C.wood,7.6,1.1,10.5,0.9,2.2,0.5);}
 if(year>=2000){ /* modern lobby: glass, plants, screens */
  B.box(C.glass,-8.2,2.2,12,0.15,4.2,9,0,0,0,0x22333a);
  B.cyl(0x8a9298,-7.4,0.4,5.2,0.45,0.38,0.8,10);
  B.cyl(0x3a7a44,-7.4,1.35,5.2,0.55,0.3,1.1,8);
  B.box(C.black,7.9,2.9,6,0.12,1.3,2.2,0,0,0,0x2c3a44);}
 var g=new THREE.Group();g.name='hospital-int-'+c.key;
 var tris=B.build(g);
 g.userData={key:c.key,name:c.name,eraYear:year,tris:tris,
  bounds:{x0:-8.2,x1:8.2,z0:0.4,z1:23.6},floors:[0],stairZones:[],
  spawn:{x:0,z:2.4},
  label:c.name+', '+c.addr+' — '+nm+' ('+year+'). Lobby/ER layout '+
   'estimated archetype; phase years documented: '+
   c.phases.map(function(p){return p[0]+' '+p[2];}).join('; ')+'.',
  rooms:[{label:'Lobby / Emergency',confidence:'estimated'}]};
 return g;}
function disposeInterior(g){g.traverse(function(o){
 if(o.geometry)o.geometry.dispose();
 if(o.material){if(o.material.map)o.material.map.dispose();
  o.material.dispose();}});}
var entries=CAMPUSES.map(function(c){
 return {key:c.key,name:c.name,x:c.doorX,z:c.doorZ,rotYDeg:c.rot,
  module:'hospitals',from:c.from,to:c.to||2100};});
function nearestEntry(x,z,year,maxDist){var best=null,bd=maxDist||18;
 entries.forEach(function(e){if(year<e.from||year>=e.to)return;
  var dd=Math.hypot(e.x-x,e.z-z);if(dd<bd){bd=dd;best=e;}});return best;}
window.PHTMHospitals={campuses:CAMPUSES,entries:entries,
 buildExterior:buildExterior,buildInterior:buildInterior,
 nearestEntry:nearestEntry,disposeInterior:disposeInterior,
 nameAt:nameAt};
})();
