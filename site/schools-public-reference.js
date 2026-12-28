/* Port Huron Time Machine — schools + public reference pass
 * (the maintainer 2026-12-26). Browser look-notes from photos, date confidence
 * low, gaps honest. Notes: ../research-schools-public-streetview.md
 * Accent = facade truth + trees over public-buildings massing;
 * full = missing massing only. Original geometry, plain-text names. */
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
   [Math.cos(a0)*rT,h/2,Math.sin(a0)*rT]],[Math.cos(am),0,Math.sin(am)],m,cc);}
 for(i=0;i<seg;i++){a0=i/seg*Math.PI*2;a1=(i+1)/seg*Math.PI*2;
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


/* tree: picture position or canopy-% estimated perimeter */
function tree(B,x,z,type,s){s=s||1;
 B=B.veg||(B.veg=new Batch()); /* vegetation toggle */
 B.cyl(0x5c4430,x,1.7*s,z,0.17*s,0.24*s,3.4*s,7);
 if(type==='evergreen'){B.cyl(0x2e5a3c,x,3.4*s,z,0.25*s,1.7*s,3.6*s,9);
  B.cyl(0x2e5a3c,x,5.2*s,z,0.08*s,1.15*s,3.0*s,9);}
 else{B.sph(type==='maple'?0x9e4a34:0x4a6e3c,x,4.8*s,z,2.1*s,1.05);
  B.sph(0x5d8448,x+1.0*s,4.0*s,z+0.4*s,1.3*s,1);}}
function glassBand(B,x,y,z,w,h,col){B.box(col||0x7fa8bc,x,y,z,w,h,0.18,0,0,0,0x2c3a44);}
function ribbon(B,w,f,y,col){for(var i=0;i<Math.max(3,Math.round(w/9));i++)
 glassBand(B,-w/2+6+i*(w-12)/Math.max(2,Math.round(w/9)-1),y,f,6.4,2.2,col);}

/* mode accent = facade truth + trees over existing public-buildings
 * massing (no duplicate building); full = missing massing built here.
 * canopy = [lo,hi] % estimated where no picture positions. */
var SP=[
 {key:'phhs',name:'Port Huron High School',kind:'school',x:-70,z:3136,from:1957,mode:'accent',form:'rotunda',w:150,f:29,canopy:[8,12],gap:'interior GAP'},
 {key:'northern-ph',name:'Port Huron Northern High School',kind:'school',x:421,z:-2706,from:1965,mode:'accent',form:'campus',w:140,f:31,canopy:[12,18],gap:'facade+interior GAP'},
 {key:'sc4',name:'St. Clair County Community College',kind:'school',x:1828,z:2431,from:1908,mode:'accent',form:'historic',w:70,f:19,canopy:[18,25]},
 {key:'sc4-fieldhouse',name:'SC4 Fieldhouse',kind:'school',x:1990,z:2429,from:2016,mode:'accent',form:'gymblank',w:45,f:19,canopy:[5,10]},
 {key:'glss',name:'Great Lakes Secondary School',kind:'school',x:6895,z:3710,from:1961,mode:'accent',form:'wolfpack',w:110,f:26,canopy:[18,24],
  trees:[[-48,34,'oak',1.1],[-32,34,'oak',1],[-16,34,'generic',1],[0,34,'oak',1.1],[16,34,'generic',1],[32,34,'oak',1],[48,34,'oak',1.1]]}, /* mature Murphy row */
 {key:'ncivs',name:'Northern Collegiate Institute and Vocational School',kind:'school',x:5382,z:222,from:1957,mode:'accent',form:'gap',w:120,f:26,canopy:[10,16],gap:'exterior GAP; library orange/green interior'},
 {key:'lambton',name:'Lambton College',kind:'school',x:8387,z:2705,from:1966,mode:'accent',form:'darkblue',w:120,f:29,canopy:[8,14]},
 {key:'scits',name:'SCITS',kind:'school',x:3940,z:3569,from:1922,closedFrom:2016,mode:'accent',form:'closed',w:85,f:21,canopy:[10,16]},
 {key:'alex-mackenzie',name:'Alexander Mackenzie Secondary School',kind:'school',x:5600,z:900,from:1960,closedFrom:2014,mode:'full',form:'closed',w:90,d:42,h:9,canopy:[10,16],posEst:true,gap:'opening date+exact position unresolved; students to Northern 2014'},
 {key:'bridgeview',name:'Bridgeview Public School',kind:'school',x:3259,z:427,from:1949,mode:'accent',form:'elementary',w:70,f:19,canopy:[10,16],gap:'typology; verify amalgamation'},
 {key:'grant',name:'Grant School',kind:'school',x:800,z:5459,from:1935,mode:'accent',form:'elementary',w:30,f:13,canopy:[10,16],gap:'typology; verify closure status'},
 {key:'jefferson',name:'Jefferson School',kind:'school',x:1343,z:1293,from:1935,mode:'accent',form:'elementary',w:30,f:13,canopy:[10,16],gap:'typology; verify closure status'},
 {key:'krafft',name:'Krafft School',kind:'school',x:-1216,z:-2719,from:1935,mode:'accent',form:'elementary',w:32,f:13,canopy:[10,16],gap:'typology; verify closure status'},
 {key:'london-road',name:'London Road School',kind:'school',x:4102,z:2292,from:1935,mode:'accent',form:'elementary',w:34,f:14,canopy:[10,16],gap:'typology; verify amalgamation'},
 {key:'mcmorran',name:'McMorran Place',kind:'public',x:1920,z:2374,from:1960,mode:'accent',form:'medallion',w:85,f:31,canopy:[5,10]},
 {key:'courthouse',name:'St. Clair County Courthouse',kind:'public',x:2342,z:2330,from:1954,mode:'accent',form:'gap',w:85,f:18,canopy:[5,10],gap:'facade GAP verify'},
 {key:'federal',name:'Federal Building',kind:'public',x:1970,z:2750,from:1877,mode:'accent',form:'pediment',w:42,f:14,canopy:[5,10],
  trees:[[0,20,'oak',1.1]],gap:'permanently-closed listing flag; closure era unverified'},
 {key:'cityhall-ph',name:'Port Huron City Hall',kind:'public',x:2450,z:2352,from:1978,mode:'accent',form:'fins',w:55,f:21,canopy:[5,10]},
 {key:'library-main',name:'St. Clair County Main Library',kind:'public',x:2319,z:2401,from:1967,mode:'accent',form:'buffband',w:48,f:18,canopy:[8,14]},
 {key:'carnegie',name:'Port Huron Museum (Carnegie)',kind:'public',x:1924,z:3095,from:1904,mode:'accent',form:'portico',w:34,f:13,canopy:[10,16]},
 {key:'fire1',name:'Fire Station No. 1',kind:'public',x:1400,z:3400,from:2024,mode:'accent',form:'firebays',w:60,f:18,canopy:[0,2]},
 {key:'fire3',name:'Fire Station No. 3',kind:'public',x:402,z:-1169,from:1950,mode:'full',form:'firebays',w:34,d:26,h:8,canopy:[0,2]},
 {key:'sarnia-cityhall',name:'Sarnia City Hall',kind:'public',x:3516,z:2779,from:1965,mode:'accent',form:'bronze',w:52,f:18,canopy:[8,14]},
 {key:'arena',name:'Progressive Auto Sales Arena',kind:'public',x:8333,z:2514,from:1998,mode:'accent',form:'arena',w:95,f:36,canopy:[3,7]},
 {key:'sarnia-police',name:'Sarnia Police Service',kind:'public',x:3998,z:1703,from:1987,mode:'accent',form:'gap',w:55,f:19,canopy:[5,10],gap:'facade GAP typology only'},
 {key:'canada-post',name:'Government of Canada Building',kind:'public',x:3384,z:3269,from:1960,mode:'accent',form:'gap',w:46,f:16,canopy:[5,10],gap:'post facade GAP typology only'}
];
function canopyTrees(B,r){
 if(r.trees){r.trees.forEach(function(t){tree(B,t[0],t[1],t[2],t[3]);});return r.trees.length;}
 var mid=(r.canopy[0]+r.canopy[1])/2,n=Math.round(mid/4),i;
 if(r.form==='firebays')n=0; /* no trees on apron */
 for(i=0;i<n;i++){var side=i%2?1:-1;
  tree(B,side*(r.w/2+8),-20+Math.floor(i/2)*18,i%3?'oak':'generic',0.95);}
 return n;}
function build(r,year){
 if(r.key==='cityhall-ph'||r.key==='sarnia-cityhall')return null; /* bespoke city-hall.js */
 if(year<r.from)return null;
 var B=new Batch(),w=r.w,f=r.f||((r.d||30)/2+1),closed=r.closedFrom&&year>=r.closedFrom;
 if(r.mode==='full'){ /* missing massing only */
  B.box(r.form==='firebays'?0x8a4a3a:0xc2a878,0,r.h/2,0,w,r.h,r.d);
  B.box(0x4c4a46,0,r.h+0.3,0,w+1,0.6,r.d+1);
  ribbon(B,w,f,4.6);}
 /* facade truth by form */
 if(r.form==='rotunda'){ /* tan/buff + curved glass rotunda, PHHS */
  B.cyl(0x7fa8bc,0,4.4,f+3,7,7,8.8,16,0,0,0,0x2c3a44);
  B.cyl(0xc2a878,0,9.1,f+3,7.6,7.6,0.7,16);
  ribbon(B,w,f,4.8,0x9fc4d4);}
 else if(r.form==='campus'){ /* fields + track hint, facade GAP */
  B.box(0x6e8a52,-w/2-34,0.07,0,52,0.14,72);
  B.box(0x9a5a44,-w/2-34,0.1,0,44,0.16,60);
  B.box(0x6e8a52,-w/2-34,0.13,0,36,0.18,50);
  B.sign('FACADE GAP — VERIFY',0,3,f+6,18,1.4,0,'#f4ecd8','#5c4a3a');}
 else if(r.form==='historic'){ribbon(B,w,f,5,0x9fc4d4);
  B.box(0xd9d2bd,0,8.6,f, w*0.7,0.8,0.5);}
 else if(r.form==='gymblank'){B.box(0xb8a888,0,6,f,34,12,0.6);
  B.sign('FIELDHOUSE',0,9,f+0.5,16,1.6,0,'#f4ecd8','#2c343a');}
 else if(r.form==='wolfpack'){ /* green-grey panels, red accent */
  B.box(0x5d6e66,0,5.4,f,w*0.82,7.6,0.7);
  B.box(0x9e2f2c,0,8.6,f+0.5,w*0.82,1.1,0.4);
  ribbon(B,w*0.8,f+0.6,4.6,0xbfd4dc);
  if(year>=2016)B.sign('GREAT LAKES SECONDARY SCHOOL · WOLFPACK',0,10.4,f+0.6,34,1.7,0,'#f4ecd8','#33413a');
  else B.sign('ST. CLAIR SECONDARY SCHOOL',0,10.4,f+0.6,30,1.7,0,'#f4ecd8','#33413a');}
 else if(r.form==='darkblue'){B.box(0x33383e,0,6.4,f,w*0.8,9,0.7);
  ribbon(B,w*0.78,f+0.6,6.4,0x3d6a8a);
  B.sign('LAMBTON COLLEGE',0,11.6,f+0.6,24,1.7,0,'#dfeaf2','#22262c');}
 else if(r.form==='elementary'){ribbon(B,w,f,4.4,0x9fc4d4);
  B.box(0x7a9a5a,w/2+14,0.07,0,22,0.14,30); /* playground/field */
  B.cyl(0x8f979c,w/2+14,2.2,-6,0.09,0.09,4.4,8);
  B.box(0xe8e2d2,w/2+14,4.2,-6,1.8,1.2,0.12);}
 else if(r.form==='medallion'){B.box(0xa8a29a,0,7,f,w*0.86,11,0.7);
  B.cyl(0xc4a03a,0,9.4,f+0.6,2.4,2.4,0.35,18,0,Math.PI/2,0,0x554411);
  B.box(0xc9c0ac,0,0.1,f+14,w*0.9,0.2,24);} /* plaza */
 else if(r.form==='pediment'){for(var i=0;i<6;i++)
   B.cyl(0xd9d2bd,-15+i*6,5.4,f+3.4,0.55,0.65,10.8,10);
  B.box(0xd9d2bd,0,11.2,f+3.4,38,0.9,4.6);
  B.box(0xd9d2bd,-9,12.6,f+3.4,20,0.5,4.2,0,0,0.32);
  B.box(0xd9d2bd,9,12.6,f+3.4,20,0.5,4.2,0,0,-0.32);
  if(year>=2020)B.sign('LISTED CLOSED — ERA UNVERIFIED',0,2.4,f+6,20,1.3,0,'#f4ecd8','#5c4a3a');}
 else if(r.form==='fins'){for(var j=0;j<9;j++)
   B.box(0xb5b2aa,-24+j*6,10,f,1.1,20,2.4);
  glassBand(B,0,10,f-0.6,50,17,0x7fa8bc);
  B.cyl(0xd9d2bd,w/2+12,7,f+10,0.25,1.1,14,6);} /* riverfront obelisk */
 else if(r.form==='buffband'){B.box(0xc2a878,0,5.6,f,w*0.9,8.4,0.7);
  [3.2,5.6,8.0].forEach(function(y){glassBand(B,0,y,f+0.5,w*0.84,1.5,0x5d7a8a);});
  B.sign('ST. CLAIR COUNTY LIBRARY',0,10.6,f+0.6,26,1.5,0,'#f4ecd8','#4a3f30');}
 else if(r.form==='portico'){for(var k=0;k<4;k++)
   B.cyl(0xd9d2bd,-9+k*6,4.6,f+3,0.5,0.6,9.2,10);
  B.box(0xd9d2bd,0,9.6,f+3,26,0.8,4.2);
  B.box(0xd9d2bd,-6.5,10.8,f+3,14,0.45,3.8,0,0,0.3);
  B.box(0xd9d2bd,6.5,10.8,f+3,14,0.45,3.8,0,0,-0.3);
  B.box(0xb8b2a4,0,0.3,f+5.4,18,0.6,5);}
 else if(r.form==='firebays'){var nb=r.key==='fire1'?6:3;
  for(var b2=0;b2<nb;b2++){var bx=-w/2+8+b2*(w-16)/Math.max(1,nb-1);
   B.box(0x7a2e26,bx,2.8,f+0.3,6.4,5.6,0.35);
   for(var s=0;s<4;s++)B.box(0xe8e2d2,bx,1.1+s*1.25,f+0.55,5.6,0.16,0.1);}
  B.box(0x8f8c84,0,0.07,f+13,w+10,0.14,24); /* apron, no trees */
  B.sign(r.name.toUpperCase(),0,7.4,f+0.6,22,1.5,0,'#f4ecd8','#6e2a24');}
 else if(r.form==='bronze'){B.box(0x6e5a48,0,7.4,f,w*0.9,11,0.7);
  [4.4,7.4,10.4].forEach(function(y){glassBand(B,0,y,f+0.5,w*0.84,1.9,0x8a6a4a);});
  B.cyl(0x7fa8bc,0,0.5,f+14,5.4,5.8,1.0,16,0,0,0,0x2c3a44);
  B.cyl(0xdfeaf2,0,2.6,f+14,0.18,0.7,3.4,10);} /* fountain plaza */
 else if(r.form==='arena'){B.box(0x8a8d90,0,8,f,w*0.9,13,0.8);
  ribbon(B,w*0.85,f+0.6,10,0xbfd4dc);
  B.box(0x8f8c84,0,0.07,f+30,w+50,0.14,52); /* vast lots */
  var nm=year>=2016?'PROGRESSIVE AUTO SALES ARENA':year>=2009&&year<2015?'RBC CENTRE':'SARNIA SPORTS AND ENTERTAINMENT CENTRE';
  B.sign(nm,0,15.4,f+0.7,38,1.9,0,'#f4ecd8','#2c343a');}
 else if(r.form==='gap'){B.sign(r.name.toUpperCase()+' — FACADE GAP',0,3.2,f+5,26,1.5,0,'#f4ecd8','#5c4a3a');
  ribbon(B,w,f,4.8,0x9fc4d4);}
 if(closed){B.box(0x6e6252,0,2.2,f+1,10,4.4,0.25);
  B.sign(r.name.toUpperCase()+' (CLOSED '+r.closedFrom+')',0,5.6,f+1.4,30,1.6,0,'#f4ecd8','#3a2c24');}
 var nt=canopyTrees(B,r);
 var g=new THREE.Group();g.name='schools-public-'+r.key;
 g.userData={name:r.name,kind:r.kind,mode:r.mode,closed:!!closed,
  canopy:r.canopy,canopyEst:!r.trees,trees:nt,posEst:!!r.posEst,
  gap:r.gap||null,tris:B.build(g)};
 return g;}
function census(year){var n=0,closed=0,schools=0,pub=0;
 SP.forEach(function(r){if(year>=r.from){n++;
   if(r.closedFrom&&year>=r.closedFrom)closed++;
   if(r.kind==='school')schools++;else pub++;}});
 return {standing:n,schools:schools,public:pub,closed:closed,total:SP.length};}
window.PHTMSchoolsPublic={records:SP,build:build,census:census};
})();
