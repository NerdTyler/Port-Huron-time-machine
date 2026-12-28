/* Port Huron Time Machine — city statues, as close as possible.
 * the maintainer 2026-12-24 10:02 EST: "Make sure city statues are modeled
 * in the game as close as possible to real life".
 * Research/inventory: ../research-statues.md. Original procedural
 * geometry from written reference notes (open sources first, Google
 * reference fill flagged where used); no imagery traced/shipped,
 * plain-text inscriptions only. Existing bespoke statues (Maiden,
 * young Edison, Soldiers & Sailors, cenotaph Tommy, Night & Day,
 * Stella, Sugar, Seven Grandfather) stay in models-bespoke.js;
 * this module adds the audited gaps + inventory of all. */
(function(global){
'use strict';
function rotMat(rx,ry,rz){var cx=Math.cos(rx||0),sx=Math.sin(rx||0),
 cy=Math.cos(ry||0),sy=Math.sin(ry||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);
 return [cy*cz,-cy*sz,sy,cx*sz+sx*sy*cz,cx*cz-sx*sy*sz,-sx*cy,
 sx*sz-cx*sy*cz,sx*cz+cx*sy*cz,cx*cy];}
function Batch(){this.mats={};this.signs=[];}
Batch.prototype.bucket=function(c){if(!this.mats[c])
 this.mats[c]={color:c,pos:[],norm:[],idx:[]};return this.mats[c];};
Batch.prototype.quad=function(b,p,n,m,c){var base=b.pos.length/3,i,q;
 for(i=0;i<4;i++){q=p[i];
  b.pos.push(c[0]+m[0]*q[0]+m[1]*q[1]+m[2]*q[2],
   c[1]+m[3]*q[0]+m[4]*q[1]+m[5]*q[2],
   c[2]+m[6]*q[0]+m[7]*q[1]+m[8]*q[2]);
  b.norm.push(m[0]*n[0]+m[1]*n[1]+m[2]*n[2],
   m[3]*n[0]+m[4]*n[1]+m[5]*n[2],m[6]*n[0]+m[7]*n[1]+m[8]*n[2]);}
 b.idx.push(base,base+1,base+2,base,base+2,base+3);};
Batch.prototype.box=function(c,x,y,z,w,h,d,ry,rx,rz){
 var b=this.bucket(c),m=rotMat(rx,ry,rz),cc=[x,y,z],X=w/2,Y=h/2,Z=d/2;
 this.quad(b,[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],[0,0,1],m,cc);
 this.quad(b,[[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z]],[0,0,-1],m,cc);
 this.quad(b,[[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]],[1,0,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z]],[-1,0,0],m,cc);
 this.quad(b,[[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]],[0,1,0],m,cc);
 this.quad(b,[[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z]],[0,-1,0],m,cc);};
Batch.prototype.cyl=function(c,x,y,z,rT,rB,h,seg,ry,rx,rz){
 seg=seg||12;var b=this.bucket(c),m=rotMat(rx,ry,rz),cc=[x,y,z],i,a0,a1,am;
 for(i=0;i<seg;i++){a0=i/seg*6.2832;a1=(i+1)/seg*6.2832;am=(a0+a1)/2;
  this.quad(b,[[Math.cos(a0)*rB,-h/2,Math.sin(a0)*rB],
   [Math.cos(a1)*rB,-h/2,Math.sin(a1)*rB],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);
  this.quad(b,[[0,h/2,0],[Math.cos(a0)*rT,h/2,Math.sin(a0)*rT],
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],[0,h/2,0]],[0,1,0],m,cc);}};
Batch.prototype.sph=function(c,x,y,z,r,sy){ /* low-poly sphere mass */
 var i,j;for(i=0;i<8;i++)for(j=0;j<5;j++){
  var a0=i/8*6.2832,a1=(i+1)/8*6.2832,p0=-1.57+j/5*3.1416,p1=-1.57+(j+1)/5*3.1416;
  function P(a,p){return[x+Math.cos(a)*Math.cos(p)*r,
   y+Math.sin(p)*r*(sy||1),z+Math.sin(a)*Math.cos(p)*r];}
  var b=this.bucket(c),base=b.pos.length/3,pts=[P(a0,p0),P(a1,p0),P(a1,p1),P(a0,p1)];
  pts.forEach(function(q){b.pos.push(q[0],q[1],q[2]);
   b.norm.push((q[0]-x)/r,(q[1]-y)/r,(q[2]-z)/r);});
  b.idx.push(base,base+1,base+2,base,base+2,base+3);}};
Batch.prototype.sign=function(t,x,y,z,w,h,ry){
 this.signs.push({text:t,x:x,y:y,z:z,w:w,h:h,ry:ry||0});};
Batch.prototype.build=function(g){var tris=0,k;
 for(k in this.mats){var b=this.mats[k];if(!b.idx.length)continue;
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.norm,3));
  geo.setIndex(b.idx);
  g.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial(
   {color:b.color,side:THREE.DoubleSide})));tris+=b.idx.length/3;}
 this.signs.forEach(function(s){
  var cv=document.createElement('canvas');cv.width=512;cv.height=96;
  var q=cv.getContext('2d');q.fillStyle='#3a3428';q.fillRect(0,0,512,96);
  q.fillStyle='#e8dcc0';q.textAlign='center';q.textBaseline='middle';
  var fs=46;q.font='bold '+fs+'px Georgia, serif';
  while(q.measureText(s.text).width>480&&fs>14){fs-=4;
   q.font='bold '+fs+'px Georgia, serif';}
  q.fillText(s.text,256,50);
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),
   new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  mesh.position.set(s.x,s.y,s.z);mesh.rotation.y=s.ry;g.add(mesh);tris+=2;});
 return tris;};

var BZ=0x5d4a2f,BZP=0x4f7d6a,GR=0x9aa0a6,GRD=0x767d85,ST=0xb5a98e;
function grp(name,year){var g=new THREE.Group();g.name=name;
 g.userData.year=year;return g;}
function absent(name,year){var g=grp(name,year);g.userData.absent=true;return g;}
var BUILDERS={};

/* William Pitt Edison transit sculpture, unveiled 14 Dec 2018,
 * Blue Water Transit Center 720 McMorran Blvd. Mino Duffy Kramer,
 * powder-coated fabricated aluminium, 16 x 7.5 ft (4.88 x 2.29 m):
 * horse-drawn streetcar silhouette, five window panels telling
 * transit milestones. Documented dimensions/artist/date. */
BUILDERS.transitSculpture2018=function(o){var y=o.year||2026;
 if(y<2018)return absent('transitSculpture2018',y);
 var g=grp('transitSculpture2018',y),b=new Batch(),AL=0x7a8894,ALD=0x55636e;
 b.box(0xb9b3a6,0,0.09,0,5.6,0.18,1.4);
 /* streetcar body silhouette */
 b.box(AL,0.4,1.55,0,3.9,1.5,0.14);
 b.box(ALD,0.4,2.42,0,4.15,0.28,0.18);            /* clerestory roof */
 b.box(ALD,0.4,0.72,0,4.0,0.22,0.16);             /* skirt */
 for(var i=0;i<5;i++){var x=-1.15+i*0.78;         /* five window panels */
  b.box(0xd8e4ea,x,1.72,0.09,0.58,0.78,0.05);
  b.box(0x2e6a8a,x,1.5,0.12,0.44,0.3,0.04);}     /* milestone panel art mass */
 [-1.1,1.9].forEach(function(x){                  /* wheels */
  b.cyl(0x33373c,x,0.42,0.1,0.3,0.3,0.09,14,0,Math.PI/2,0);
  b.cyl(0x9aa0a6,x,0.42,0.16,0.1,0.1,0.05,10,0,Math.PI/2,0);});
 /* horse silhouette pulling, left */
 b.box(AL,-2.55,1.35,0,1.15,0.62,0.13,0,0,0.06);  /* body */
 b.box(AL,-3.25,1.78,0,0.55,0.34,0.12,0,0,-0.7);  /* neck/head */
 b.box(ALD,-3.52,1.62,0,0.34,0.18,0.11,0,0,-0.25);
 [[-2.95,0.5],[-2.75,-0.5],[-2.3,0.45],[-2.1,-0.45]].forEach(function(l){
  b.box(AL,l[0],0.55,0,0.11,0.95,0.1,0,0,l[1]*0.35);});
 b.box(ALD,-1.92,1.28,0,0.5,0.09,0.08,0,0,0.5);   /* tail/shaft */
 b.box(ALD,-1.75,1.05,0,0.85,0.06,0.06,0,0,-0.18);/* drawbar */
 b.sign('WILLIAM PITT EDISON',0.4,0.98,0.12,2.6,0.3,0);
 b.build(g);return g;};

/* Alexander Mackenzie waterfront monument, 1968, Mackenzie Park /
 * Centennial waterfront, Sarnia. Tall bronze-clad pillar with
 * relief portrait of bearded Mackenzie, tools/rails/buildings
 * reliefs, federal plaque. Canada's 2nd PM 1873-78, Sarnia home. */
BUILDERS.mackenziePillar1968=function(o){var y=o.year||2026;
 if(y<1968)return absent('mackenziePillar1968',y);
 var g=grp('mackenziePillar1968',y),b=new Batch();
 b.cyl(0xb9b3a6,0,0.06,0,2.6,2.8,0.12,20);
 b.box(GRD,0,0.3,0,1.7,0.5,1.7);
 b.box(BZ,0,2.6,0,0.95,4.2,0.95);                 /* bronze pillar */
 b.box(0x6e5a33,0,4.85,0,1.15,0.32,1.15);          /* cap */
 /* relief portrait mass, front */
 b.sph(0x7a6238,0,3.75,0.52,0.34,1.25);            /* head */
 b.box(0x7a6238,0,3.28,0.52,0.42,0.55,0.16);      /* beard */
 b.box(0x6e5a33,0,2.75,0.5,0.66,0.6,0.14);        /* shoulders/coat */
 /* relief bands: rails/tools/buildings, sides */
 [-0.52,0.52].forEach(function(x){
  b.box(0x7a6238,x,2.2,0,0.08,1.5,0.7);
  b.box(0x8a713d,x,3.4,0,0.08,0.7,0.55);});
 b.box(0x2e2a22,0,1.35,0.52,0.72,0.95,0.07);       /* plaque */
 b.sign('ALEXANDER MACKENZIE',0,1.62,0.57,1.5,0.26,0);
 b.sign('PRIME MINISTER 1873-1878',0,1.18,0.57,1.5,0.22,0);
 b.build(g);return g;};

/* Mackenzie family monument, Lakeview Cemetery Sarnia: 19 ft
 * monument over family plot (50+ interred), plaque 1994,
 * national monument site 1998. Form: tall shaft on stepped base
 * (estimated profile, documented height). */
BUILDERS.mackenzieGraveMonument=function(o){var y=o.year||2026;
 if(y<1893)return absent('mackenzieGraveMonument',y);
 var g=grp('mackenzieGraveMonument',y),b=new Batch();
 b.box(GRD,0,0.25,0,3.2,0.5,3.2);
 b.box(GR,0,0.75,0,2.4,0.55,2.4);
 b.box(GR,0,1.65,0,1.5,1.3,1.5);                  /* inscribed die */
 b.box(0x555b61,0,1.7,0.79,1.05,0.9,0.07);
 b.box(GRD,0,2.5,0,1.8,0.4,1.8);
 b.cyl(GR,0,4.15,0,0.34,0.55,3.0,10);             /* shaft to ~5.8 m */
 b.cyl(GRD,0,5.85,0,0.02,0.42,0.55,10);           /* finial */
 if(y>=1994)b.box(BZ,1.7,0.65,1.2,0.85,0.65,0.09,0.5,-0.3,0);
 b.sign('MACKENZIE',0,1.95,0.84,1.3,0.3,0);
 b.build(g);return g;};

/* Souls Memorial, Point Edward waterfront (Aamjiwnaang outlet):
 * Anishinaabe artist Dennis Henry-Shawnoo, hand-carved single
 * massive stone plinth with ancestor faces, otter among pike in
 * reflecting pool before memorial wall (bespoke garden exists;
 * this is the carved plinth itself). Year bracketed: memorial
 * garden documented modern; gate 2000 estimated, labeled. */
BUILDERS.soulsMemorialPlinth=function(o){var y=o.year||2026;
 if(y<2003)return absent('soulsMemorialPlinth',y);
 var g=grp('soulsMemorialPlinth',y),b=new Batch(),SN=0x8b8578,SND=0x6e675c;
 b.cyl(0x3e7ea6,0,0.1,1.6,2.2,2.3,0.2,18);        /* reflecting pool */
 b.cyl(SND,0,0.16,1.6,2.45,2.55,0.3,18);
 b.box(SN,0,1.9,-0.6,1.15,3.8,0.85,0,0,0.03);     /* carved plinth */
 b.box(SND,0,0.35,-0.6,1.7,0.7,1.3);
 for(var i=0;i<4;i++){                            /* ancestor faces */
  b.sph(0x9a9284,(i%2?0.26:-0.26),3.25-i*0.62,-0.12,0.21,1.3);}
 b.box(SN,0,1.5,-2.2,5.2,2.6,0.45);               /* memorial wall */
 b.box(SND,0,2.95,-2.2,5.5,0.3,0.65);
 /* otter among pike in pool */
 b.sph(0x5a4a3a,0.3,0.32,1.7,0.42,0.55);
 b.box(0x5a4a3a,-0.35,0.3,1.95,0.7,0.14,0.16,0.6,0,0.2);
 [-0.9,0.9].forEach(function(x){
  b.cyl(0x6a7a5a,x,0.3,1.35,0.02,0.13,0.85,7,0,Math.PI/2,1.2);});
 b.sign('SOULS MEMORIAL',0,2.2,-1.94,2.6,0.36,0);
 b.build(g);return g;};

/* Rocky the Rock Snake, Point Edward Waterfront Park, begun
 * June 2023 (13 painted stones), 11,000+ by Apr 2024, winding
 * along walkway toward bridge. Length grows by year. */
BUILDERS.rockyRockSnake2023=function(o){var y=o.year||2026;
 if(y<2023)return absent('rockyRockSnake2023',y);
 var g=grp('rockyRockSnake2023',y),b=new Batch();
 var cols=[0xc0392b,0x2e6a8a,0xe8b13a,0x2e7d4f,0xe8e2d4,0x7a4a8a,0xd97a2e];
 var n=y<2024?90:220,i;
 for(i=0;i<n;i++){var t=i/n,x=-14+t*28,z=Math.sin(t*9)*1.6;
  b.sph(cols[i%7],x,0.14,z,0.17,0.75);}
 b.sph(0x2e7d4f,14.4,0.24,Math.sin(9)*1.6,0.3,0.8); /* head */
 b.box(ST,-14.8,0.55,1.2,0.09,1.1,0.09);
 b.sign('ROCKY',-14.8,1.25,1.2,1.1,0.34,0.4);
 b.build(g);return g;};

/* City of Port Huron steam barge sculpture, River Walk, install
 * spring 2026: Scott Campbell, 1/10 scale 1869 steam barge,
 * steel+wood, ~16 x 3 x 3.5 ft. Absent before 2026. */
BUILDERS.cityOfPortHuronBarge2026=function(o){var y=o.year||2026;
 if(y<2026)return absent('cityOfPortHuronBarge2026',y);
 var g=grp('cityOfPortHuronBarge2026',y),b=new Batch(),WD=0x6a5138;
 b.box(0xb9b3a6,0,0.1,0,5.6,0.2,1.7);
 b.box(WD,0,0.55,0,4.6,0.55,0.92);                /* hull */
 b.box(WD,2.55,0.62,0,0.7,0.45,0.7,0,0,-0.35);    /* bow rake */
 b.box(WD,-2.55,0.62,0,0.7,0.45,0.75,0,0,0.3);
 b.box(0x8a6b4a,-0.4,0.95,0,2.6,0.28,0.8);        /* lumber cargo */
 b.box(0xe8e2d4,-1.85,1.05,0,0.85,0.75,0.78);     /* cabin */
 b.box(0x3a3f45,-1.85,1.5,0,0.95,0.14,0.88);
 b.cyl(0x22262a,-1.15,1.45,0,0.11,0.13,0.95,10);  /* stack */
 b.cyl(0x22262a,1.7,1.25,0,0.035,0.045,1.5,7);    /* mast */
 b.sign('CITY OF PORT HURON 1869',0,0.55,0.49,2.8,0.3,0);
 b.build(g);return g;};

var PLACEMENT=[
 {builder:'transitSculpture2018',name:'William Pitt Edison transit sculpture, 720 McMorran Blvd',
  side:'W',x:1905,z:2420,rotationYDeg:180,yearFrom:2018,
  confidence:'address-estimated',subject:'William Pitt Edison / transit milestones',
  sculptor:'Mino Duffy Kramer',material:'powder-coated fabricated aluminium',
  dims:'4.88 x 2.29 m documented'},
 {builder:'mackenziePillar1968',name:'Alexander Mackenzie monument, Mackenzie Park waterfront Sarnia',
  side:'E',x:3520,z:2380,rotationYDeg:-90,yearFrom:1968,
  confidence:'park-offset-estimated',subject:'Alexander Mackenzie, PM 1873-78',
  sculptor:'federal monument programme (sculptor not in sources read)',
  material:'bronze-clad pillar, relief portrait',dims:'~5 m estimated'},
 {builder:'mackenzieGraveMonument',name:'Mackenzie family monument, Lakeview Cemetery Sarnia',
  side:'E',x:5255,z:383,rotationYDeg:0,yearFrom:1893,
  confidence:'named-point',subject:'Mackenzie family plot',
  sculptor:'unknown',material:'stone shaft',dims:'19 ft documented'},
 {builder:'soulsMemorialPlinth',name:'Souls Memorial plinth, Point Edward waterfront',
  side:'E',x:3075,z:330,rotationYDeg:-90,yearFrom:2003,
  confidence:'documented dedicated 21 June 2003',subject:'Anishinaabe ancestors',
  sculptor:'Dennis Henry-Shawnoo',material:'hand-carved single stone',
  dims:'plinth ~3.8 m estimated'},
 {builder:'rockyRockSnake2023',name:'Rocky the Rock Snake, Point Edward Waterfront Park',
  side:'E',x:2980,z:250,rotationYDeg:-70,yearFrom:2023,
  confidence:'park-offset-estimated',subject:'community painted-rock snake',
  sculptor:'Wendy Marsden + community',material:'painted stones',
  dims:'growing; 11,000+ rocks by 2024'},
 {builder:'cityOfPortHuronBarge2026',name:'City of Port Huron steam barge sculpture, River Walk',
  side:'W',x:2325,z:3680,rotationYDeg:-90,yearFrom:2026,
  confidence:'trail-offset-estimated',subject:'1869 steam barge, 1/10 scale',
  sculptor:'Scott Campbell',material:'steel and wood',
  dims:'16 x 3 x 3.5 ft documented'}];

/* Full inventory incl. bespoke-module statues (audit). */
var INVENTORY=[
 ['Soldiers & Sailors Monument figures (flag soldier, infantryman, sailor)','Pine Grove Park','1893','bespoke','documented'],
 ['Blue Water Maiden','Edison Parkway (Kiefer 1964/66, MOC 1981, parkway 2010)','1964','bespoke','documented, year 1964 vs plaque 1966 flagged'],
 ['Young Thomas Edison','Depot Museum / parkway','2001 est','bespoke','bracketed; Mino Duffy Kramer, cap/scarf/tray of papers'],
 ['Night & Day Fountain figures','McMorran Plaza','1962','bespoke','Marshall M. Fredericks; Night on swan, Day on otter'],
 ['Sarnia Cenotaph Tommy','Veterans Park Sarnia','1922 (cenotaph 1921)','bespoke','J.G. Tickle 1921 bronze, Brodie helmet, reversed rifle'],
 ['Point Edward cenotaph','Veterans Memorial Park','1922','bespoke','obelisk, no figure'],
 ['Stella Clair sturgeon','River Walk','2014','bespoke','Lou Rodriquez, 1,500 lb metal'],
 ['Sugar the Iron Horse','River Walk','2014','bespoke','James Oleson, 7 ft scrap/rail metal'],
 ['Seven Grandfather Teachings animals','River Walk','2014','bespoke','Garrett Nahdee oak carvings'],
 ['Rainbow Park sculptures (3)','Sarnia','1990 est','bespoke-generic','forms estimated, photo gap'],
 ['Great Lakes sculpture','Point Edward','1990 est','bespoke-generic','form unknown, photo gap'],
 ['William Pitt Edison transit sculpture','720 McMorran Blvd','2018','statues.js','documented dims/artist'],
 ['Alexander Mackenzie pillar','Mackenzie Park Sarnia','1968','statues.js','relief portrait pillar'],
 ['Mackenzie grave monument','Lakeview Cemetery','1893 est','statues.js','19 ft documented'],
 ['Souls Memorial plinth','Point Edward waterfront','2000 est','statues.js','Dennis Henry-Shawnoo carved stone'],
 ['Rocky the Rock Snake','Point Edward Waterfront','2023','statues.js','community art, growing'],
 ['City of Port Huron barge','River Walk','2026','statues.js','Scott Campbell 1/10 scale']];

global.PHTMStatues={builders:BUILDERS,placement:PLACEMENT,
 inventory:INVENTORY};
})(typeof window!=='undefined'?window:globalThis);
