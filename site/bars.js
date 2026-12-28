/* Port Huron Time Machine — bars accurate inside and outside.
 * the maintainer 2026-12-24 09:52 EST: "Make sure the bars are accurate inside
 * and outside". Research: ../research-bars.md (open sources, notes,
 * original geometry, plain-text signs, no logos/imagery).
 * Exterior: era facade overlay (sign band, blade/neon, windows, door,
 * awning) placed by models-program. Interior: enterable via index
 * enterBuilding (entries carry module:'bars'). Era states: saloon,
 * Prohibition soft-drink fronts (documented only), post-repeal,
 * Ontario beverage rooms/Ladies & Escorts, modern. */
(function () {
'use strict';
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
 return tris;};
var C={wood:0x8a6a48,woodD:0x4a3423,woodL:0xb08c5e,cream:0xece2cc,
 white:0xf2efe6,brass:0xb08c3c,iron:0x3a3f44,red:0x7e2f2c,
 green:0x2e5a3c,blue:0x33506e,glass:0x9fc4d4,glow:0xffe2a8,
 black:0x22242a,brick:0x8a4a3a,neon:0xff3b30,neonG:0x35d07f};
/* name timeline: [fromYear, signText, state] state drives interior */
var BARS=[
 {key:'brassRailExt',name:'Brass Rail Bar',addr:'410 Huron Ave',x:2098,z:2337,rot:-90,w:11,
  names:[[1910,'HIBYE ICE CREAM','soft'],[1937,'BRASS RAIL BAR','bar']],extOnly:true},
 {key:'roche',name:'Roche Bar',addr:'405 Quay St',x:2148,z:2662,rot:180,w:12,type:'dive',
  names:[[1849,'SAMPLE ROOM','saloon'],[1880,'GAFFNEY SAMPLE ROOM','saloon'],
   [1904,'ROCHE BAR','bar']],note:'building c.1849, Gaffney Sample Room, Roche family 1904, original metal ceiling + bar top'},
 {key:'lynchs',name:"Lynch's Irish Tavern",addr:'210 Huron Ave',x:2112,z:2622,rot:-90,w:13,type:'irish',
  names:[[1880,'SALOON','saloon'],[1920,'SOFT DRINKS','soft'],[1934,'TAVERN','bar'],
   [2011,"LYNCH'S IRISH TAVERN",'irish']],note:'modern Irish pub c.2011, booths, darts, live music, patio'},
 {key:'caseys',name:"Casey's",addr:'628 Huron Ave',x:2096,z:2132,rot:-90,w:14,type:'sports',
  names:[[1934,'BAR · GRILL','bar'],[2011,"CASEY'S",'sports']],
  note:'pizza + full bar, patio bar seating 140, craft cocktails'},
 {key:'active',name:'Active Lounge',addr:'708 Lapeer Ave',x:1790,z:2704,rot:0,w:13,type:'dive',
  names:[[1950,'LOUNGE','bar'],[2000,'ACTIVE LOUNGE','sports']],
  note:'dive/sports bar, pool, darts, karaoke (years estimated)'},
 {key:'laundry',name:'The Laundry Room',addr:'318 Grand River Ave',x:2225,z:2512,rot:180,w:12,type:'cocktail',
  names:[[1992,'FURNITURE','store'],[2025,'THE LAUNDRY ROOM','cocktail']],
  note:'MODERN speakeasy-themed bar 2025 in Wrigley Center, not a Prohibition survivor'},
 {key:'upsndowns',name:"Ups N' Downs",addr:'226 Front St N, Sarnia',x:3484,z:2865,rot:-90,w:13,type:'pub',
  names:[[1934,'BEVERAGE ROOM','bev'],[1979,"UPS N' DOWNS",'pub']],
  note:'Sarnia original pub est. 1979, river views, 24 taps'},
 {key:'tinfiddler',name:'The Tin Fiddler',addr:'146 Christina St N, Sarnia',x:3491,z:3107,rot:90,w:12,type:'brewpub',
  names:[[1934,'BEVERAGE ROOM','bev'],[2018,'THE TIN FIDDLER','brewpub']],
  note:'modern brewpub, house beer, back patio, Champagne Room'},
 {key:'sideways',name:'Sideways Classic Grill',addr:'154 Front St N, Sarnia',x:3426,z:3076,rot:-90,w:11,type:'pub',
  names:[[2011,'SIDEWAYS','pub']],note:'since 2011, exposed brick'},
 {key:'baddog',name:'Bad Dog Bar & Grill',addr:'229 Christina St N, Sarnia',x:3508,z:2843,rot:90,w:12,type:'sports',
  names:[[2010,'BAD DOG','sports']],note:'sports bar, 10 TVs, patio (year estimated)'},
 {key:'ajs',name:'AJS Bar & Music Hall',addr:'143 Christina St N, Sarnia',x:3446,z:3108,rot:90,w:11,type:'music',
  names:[[2015,'AJS BAR & MUSIC HALL','music']],note:'live music, vinyl-lined walls (year estimated)'},
 {key:'grind',name:'GRIND kitchen + bar',addr:'265 Front St N, Sarnia',x:3464,z:2718,rot:-90,w:12,type:'cocktail',
  names:[[2015,'GRIND','cocktail']],note:'waterfront lounge, patio (year estimated)'},
 {key:'lolas',name:"Lola's Lounge",addr:'110 Christina St S, Sarnia',x:3447,z:3292,rot:90,w:11,type:'cocktail',
  names:[[2005,"LOLA'S LOUNGE",'cocktail']],note:'50s kitsch, glass-partition booths (year estimated)'},
 {key:'riverport',name:'Riverport Tavern',addr:'Front/Wellington, Sarnia',x:3470,z:3350,rot:-90,w:16,type:'hotel',
  names:[[1886,'ALPHA OIL BANK','store'],[1894,'ARLINGTON HOTEL','hotel'],
   [1929,'YWCA HOSTEL','soft'],[1952,'ST. CLAIR HOTEL','bev'],
   [1978,'RIVERPORT TAVERN','bar']],
  note:'1886 bank, Arlington 1894, St Clair Hotel Ladies-with-Escort + Draft Room entrances, Riverport 1978'},
 {key:'belchamber',name:'Belchamber Hotel',addr:'176 Front St, Sarnia',x:3430,z:3030,rot:-90,w:15,type:'hotel',
  names:[[1834,'DOUBLE N-I TAVERN','saloon'],[1866,'BELCHAMBER HOTEL','hotel'],
   [1916,'BELCHAMBER','soft'],[1930,'BELCHAMBER BLOCK','store']],
  note:'1866 hotel on 1834 tavern site, bar+parlour, Scott Act 1881, Ontario prohibition 1916-27'}];
function eraState(bar,year){var cur=null;
 bar.names.forEach(function(n){if(year>=n[0])cur=n;});return cur;}
/* ---------- exterior facade overlay ---------- */
function buildExterior(bar,year){
 var st=eraState(bar,year);if(!st)return null;
 var B=new Batch(),w=bar.w||12,sign=st[1],state=st[2];
 var wall=bar.key==='caseys'&&year>=2011?0x33506e:state==='saloon'?0x9a7a56:state==='bev'?0xb8a888:
  bar.type==='irish'?0x3c5a44:bar.type==='cocktail'?0x3a3f4a:0x7a5a44;
 B.box(wall,0,2.6,0,w,5.2,0.35);                       /* facade */
 B.box(0x5c4430,0,5.35,0,w+0.4,0.35,0.6);              /* cornice */
 /* sign band */
 B.box(C.woodD,0,4.35,0.28,w*0.92,0.95,0.18);
 B.sign(sign,0,4.35,0.4,w*0.88,0.8,0,
  state==='soft'?'#3a2c1c':'#ffd98a',
  state==='soft'?'#e8dcc0':bar.type==='irish'?'#1e4028':'#40281c');
 /* windows: saloon small panes, modern plate glass */
 var nw=3,i,x;
 for(i=0;i<nw;i++){x=-w/2+(i+0.5)*w/nw;if(Math.abs(x)<1.4)continue;
  B.box(C.glass,x,1.9,0.22,w/nw*0.62,2.2,0.1,0,0,0,0x2c3a30);
  B.box(C.woodD,x,3.05,0.24,w/nw*0.68,0.14,0.12);
  B.box(C.woodD,x,0.75,0.24,w/nw*0.68,0.5,0.12);}
 /* door + transom */
 B.box(0x3a2818,0,1.35,0.24,1.5,2.7,0.14);
 B.box(C.glass,0,2.95,0.24,1.5,0.45,0.1,0,0,0,0x44544c);
 B.cyl(C.brass,0.55,1.35,0.36,0.05,0.05,0.1,8,0,Math.PI/2);
 /* awning (canvas era, metal later) */
 if(year>=1890&&state!=='store'){
  B.box(bar.type==='irish'?C.green:C.red,0,3.35,0.95,w*0.8,0.08,1.5,0,0.5);
  B.box(bar.type==='irish'?C.green:C.red,0,3.02,1.62,w*0.8,0.4,0.06);}
 /* blade sign: painted pre-1932, neon after (absent Prohibition/soft) */
 if(state==='bar'||state==='irish'||state==='pub'||state==='sports'||
    state==='brewpub'||state==='music'||state==='cocktail'||state==='hotel'){
  var neon=year>=1932;
  B.box(C.iron,w/2-0.3,4.6,0.7,0.08,0.08,1.4);
  B.box(neon?0x2a1a1a:C.woodD,w/2-0.3,3.8,1.35,0.14,1.5,0.9,0,0,0,
   neon?0x551111:0);
  B.sign(year>=1932?'BAR':sign.split(' ')[0],w/2-0.38,3.8,1.35,0.8,1.3,
   -Math.PI/2,neon?'#ff6a5e':'#f4ecd8',neon?'#2a1a1a':'#40281c');
  B.sign(year>=1932?'BAR':sign.split(' ')[0],w/2-0.22,3.8,1.35,0.8,1.3,
   Math.PI/2,neon?'#ff6a5e':'#f4ecd8',neon?'#2a1a1a':'#40281c');}
 /* Ontario beverage-room era: separate entrances signage */
 if(state==='bev'){
  B.sign('LADIES AND ESCORTS',-w/4,3.35,0.42,w*0.4,0.45,0,'#f4ecd8','#24313a');
  B.sign('MEN',w/4,3.35,0.42,w*0.3,0.45,0,'#f4ecd8','#24313a');}
 /* Street View + review-photo corrections 2026-12-25 (notes only) */
 if(bar.key==='caseys'&&year>=2011){ /* taupe stucco, white standing-seam hip awnings, red script, parking-front */
  B.box(0xb8a48e,0,3.1,-0.25,w+3,6.2,0.5);
  for(var ci=0;ci<3;ci++){var cx=-w/3+ci*w/3;
   var hip=B.box(0xf2efe6,cx,3.75,1.35,w/3*0.92,0.12,2.3,0,0.52);
   B.box(0xf2efe6,cx-w/6*0.92,3.45,0.85,0.12,1.5,1.7,0,0,0.5);
   B.box(0xf2efe6,cx+w/6*0.92,3.45,0.85,0.12,1.5,1.7,0,0,-0.5);
   for(var sm=0;sm<5;sm++)B.box(0xd8d4ca,cx-w/6+sm*w/15,3.92,1.35,0.07,0.16,2.2,0,0.52);}
  B.sign("Casey's",0,5.35,0.18,w*0.72,1.25,0,'#c0272d','#b8a48e'); /* red script, plain text */
  B.box(0x555b61,0,0.08,7.5,w+9,0.16,11); /* parking-front apron */
  for(var ps=0;ps<7;ps++)B.box(0xe8e4da,-w/2-3+ps*(w+6)/6,0.18,7.5,0.14,0.04,9.5);
 }
 if(bar.key==='laundry'&&year>=2024){ /* Wrigley Center: 4-storey orange/grey/white panels, balconies, diagonal lettering */
  var panels=[0xc46a34,0x8a8e92,0xf2efe6,0xc46a34];
  for(var fl=0;fl<4;fl++)for(var pn=0;pn<5;pn++)
   B.box(panels[(fl+pn)%4],-w*0.72+pn*w*0.36,2.2+fl*3.1,-0.85,w*0.34,3.0,0.55);
  for(var bf=1;bf<4;bf++)for(var bn=0;bn<4;bn++){var bx2=-w*0.54+bn*w*0.36;
   B.box(0x3c3f44,bx2,0.75+bf*3.1,0.55,w*0.3,0.16,1.5); /* balcony slab */
   B.box(0x9fc4d4,bx2,1.35+bf*3.1,1.28,w*0.3,1.05,0.08,0,0,0,0x22333c);
   B.box(C.glass,bx2,1.9+bf*3.1,-0.5,w*0.26,2.2,0.12,0,0,0,0x2c3a44);}
  B.sign('WRIGLEY CENTER',0,13.6,-0.45,w*1.25,1.5,0,'#ffffff','#3c3f44');
  B.box(0xc46a34,0,12.35,-0.5,w*1.5,0.5,0.5,0,0,0.06); /* diagonal accent */
 }
 var g=new THREE.Group();g.name='bar-ext-'+bar.key;
 g.userData={bar:bar.key,sign:sign,state:state,tris:B.build(g)};
 return g;}
/* ---------- interior ---------- */
function shell(B,w,d,h,wall,floor){
 B.box(floor,0,-0.06,d/2,w,0.12,d);
 B.box(0xe2d4b4,0,h+0.06,d/2,w,0.12,d);
 B.box(wall,-w/2,h/2,d/2,0.24,h,d);B.box(wall,w/2,h/2,d/2,0.24,h,d);
 B.box(wall,0,h/2,d,w,h,0.24);
 B.box(wall,-(w/4+0.55),h/2,0,w/2-1.1,h,0.24);
 B.box(wall,(w/4+0.55),h/2,0,w/2-1.1,h,0.24);
 B.box(wall,0,h-0.55,0,2.2,1.1,0.24);}
function stools(B,x,z0,n,dz){for(var i=0;i<n;i++){
 B.cyl(0x6e3b3b,x,0.78,z0+i*dz,0.32,0.32,0.1,10);
 B.cyl(C.iron,x,0.38,z0+i*dz,0.05,0.05,0.72,8);}}
function booths(B,x,z0,n,dz,col){for(var i=0;i<n;i++){var z=z0+i*dz;
 B.box(col,x,0.55,z-0.85,1.7,1.1,0.35);B.box(col,x,0.55,z+0.85,1.7,1.1,0.35);
 B.box(C.woodL,x,0.78,z,1.5,0.08,0.95);B.box(C.iron,x,0.38,z,0.12,0.72,0.12);}}
function tables(B,x,z0,n,dz){for(var i=0;i<n;i++){var z=z0+i*dz;
 B.cyl(C.white,x,0.78,z,0.85,0.85,0.07,12);
 B.cyl(C.iron,x,0.38,z,0.06,0.06,0.74,8);
 [[-1.15,0],[1.15,0]].forEach(function(o){
  B.box(C.wood,x+o[0],0.48,z,0.45,0.08,0.45);
  B.box(C.wood,x+o[0]*1.25,0.85,z,0.08,0.85,0.45);});}}
function buildInterior(key,year){
 var bar=null;BARS.forEach(function(b){if(b.key===key)bar=b;});
 if(!bar||bar.extOnly)return null;
 year=clamp(Math.round(year||2026),1850,2026);
 var st=eraState(bar,year);if(!st)return null;
 var state=st[2],B=new Batch(),w=13,d=19,h=4.1;
 var wall=state==='saloon'?0x8a6a4e:state==='soft'?0xe4d8bc:
  bar.key==='caseys'&&year>=2011?0x2e4a6e:bar.type==='irish'?0x4a5a44:bar.type==='cocktail'?0x4a4450:0xcbb894; /* Casey's blue walls SV */
 shell(B,w,d,h,wall,state==='soft'?0xd8c8a8:C.wood);
 /* long bar counter + back bar (absent soft-drink/store states) */
 if(state!=='soft'&&state!=='store'){
  B.box(C.woodD,-4.7,0.55,10.5,1.0,1.1,14);
  B.box(C.woodL,-4.7,1.14,10.5,1.25,0.1,14.4);
  B.cyl(C.brass,-3.95,0.28,10.5,0.05,0.05,14,8,0,Math.PI/2);
  stools(B,-3.4,4.5,7,1.9);
  B.box(0x4a2f20,-6.25,2.4,10.5,0.4,3.6,13.5);
  B.box(C.glass,-6.0,2.7,7.5,0.08,2.0,5.0,0,0,0,0x33444c);
  B.box(C.glass,-6.0,2.7,13.5,0.08,2.0,5.0,0,0,0,0x33444c);
  var bi;for(bi=0;bi<24;bi++)
   B.cyl([0x7a4a2c,0x4a6a3a,0xc46a3a,0xd8c078][bi%4],
    -5.95,1.75+(bi%3)*0.62,4.6+Math.floor(bi/3)*1.45,0.09,0.09,0.42,8);
  /* taps */
  var ti;for(ti=0;ti<6;ti++){B.cyl(C.brass,-4.9,1.45,6+ti*1.7,0.04,0.04,0.5,8);
   B.box(C.black,-4.9,1.78,6+ti*1.7,0.09,0.3,0.09);}}
 else{ /* soft-drink / ice-cream / hostel front: counter, no bottles */
  B.box(C.white,-4.7,0.55,10.5,1.0,1.1,12);B.box(C.glass,-4.7,1.35,10.5,0.9,0.5,8);
  stools(B,-3.4,6,5,2.1);}
 /* seating by type */
 if(bar.type==='irish'||bar.type==='pub'||bar.type==='brewpub')
  booths(B,3.9,5,4,3.6,bar.type==='irish'?0x2e4a34:0x5c3a2c);
 else if(bar.type==='cocktail')booths(B,3.9,5,4,3.6,0x6e3b4a);
 else tables(B,3.9,5,4,3.8);
 if(bar.key==='caseys'&&year>=2011){ /* reclaimed wood bar, pipe footrail, chalkboard, pendants (SV) */
  for(var rw=0;rw<12;rw++)B.box([0x8a6a48,0x7e5a3c,0x9a7a56][rw%3],-4.12,0.55,4.2+rw*1.15,0.14,1.05,1.05);
  B.cyl(0x767d85,-3.85,0.3,10.5,0.055,0.055,13.5,8,0,Math.PI/2); /* pipe footrail */
  B.box(0x2c3430,6.35,2.7,10,0.14,6.5,0,0,0,0x111a14); /* chalkboard */
  B.box(C.woodD,6.3,4.05,10,0.18,0.18,6.7);
  for(var pd=0;pd<5;pd++){B.cyl(C.black,-1+pd*1.6,3.75,10,0.03,0.03,0.7,6);
   B.cyl(0x2c2f34,-1+pd*1.6,3.3,10,0.1,0.34,0.34,10,0,0,0,0x443311);}}
 if(bar.key==='lynchs'&&year>=2011){ /* wood pillars + brick (SV) */
  for(var lp=0;lp<4;lp++){B.box(C.woodD,0.6,2.05,4.5+lp*4.2,0.42,4.1,0.42);
   B.box(C.woodD,0.6,3.95,4.5+lp*4.2,0.7,0.3,0.7);}
  for(var lb=0;lb<14;lb++)B.box(lb%2?0x8a4a3a:0x7e3a2e,6.38,0.8+(lb%3)*1.15,3.4+Math.floor(lb/3)*4.2,0.14,1.0,3.9);}
 /* pool / darts / stage / TVs era-gated */
 if((bar.type==='sports'||bar.type==='dive')&&year>=1960){
  B.box(0x2c6e4a,3.6,0.82,16.8,2.7,0.16,1.45);
  B.box(C.woodD,3.6,0.4,16.8,2.5,0.75,1.3);}
 if(bar.type==='irish'||bar.type==='pub'||bar.type==='sports'){
  B.cyl(0x22242a,6.32,2.2,15,0.42,0.42,0.09,16,0,0,Math.PI/2);
  B.cyl(0xc46a3a,6.28,2.2,15,0.3,0.3,0.1,16,0,0,Math.PI/2);
  B.cyl(0xe8e0c8,6.24,2.2,15,0.12,0.12,0.11,12,0,0,Math.PI/2);}
 if(bar.type==='music'||bar.type==='irish'){
  B.box(C.woodD,0,0.35,17.8,9,0.7,2.2);
  B.box(C.black,-3,1.1,17.8,0.9,1.5,0.7);B.box(C.black,3,1.1,17.8,0.9,1.5,0.7);
  B.cyl(C.iron,0,1.5,17.4,0.04,0.04,1.6,8);}
 if(year>=1955&&state!=='soft'){
  B.box(C.black,5.6,3.0,18.6,2.1,1.25,0.14,0,0,0,0x2c3a44);
  if(year>=1995)B.box(C.black,-5.6,3.0,18.6,2.1,1.25,0.14,0,0,0,0x2c3a44);}
 if(bar.type==='brewpub'){ /* brew kettles behind glass */
  B.cyl(0xb8bcc0,4.6,1.3,17.6,0.95,0.95,2.4,16);
  B.cyl(0xb8bcc0,2.4,1.3,17.6,0.95,0.95,2.4,16);}
 if(bar.key==='roche'){ /* original metal ceiling */
  B.box(0xb8a888,0,h-0.05,d/2,w-0.4,0.1,d-0.4);}
 if(state==='bev'){ /* Ontario beverage room: partition + signs */
  B.box(0xd8cbb0,0.6,1.6,10,0.18,3.2,13);
  B.sign('LADIES AND ESCORTS',3.4,3.4,16.5,4.6,0.6,Math.PI,'#f4ecd8','#24313a');
  B.sign('MEN ONLY',-3.4,3.4,16.5,3.4,0.6,Math.PI,'#f4ecd8','#24313a');}
 B.sign(st[1],-5.95,3.95,10.5,8.5,0.8,Math.PI/2,'#ffd98a','#40281c');
 var g=new THREE.Group();g.name='bar-int-'+bar.key;
 var tris=B.build(g);
 g.userData={key:bar.key,name:bar.name,eraYear:year,tris:tris,
  bounds:{x0:-6.2,x1:6.2,z0:0.4,z1:18.6},floors:[0],stairZones:[],
  spawn:{x:0,z:2.2},
  label:bar.name+', '+bar.addr+' — '+st[1]+' ('+year+'). '+bar.note+
   '. Layout bracketed/estimated from descriptions; name/address/era documented.',
  rooms:[{label:'Bar room',confidence:'bracketed'}]};
 return g;}
function disposeInterior(g){g.traverse(function(o){
 if(o.geometry)o.geometry.dispose();
 if(o.material){if(o.material.map)o.material.map.dispose();
  o.material.dispose();}});}
var entries=BARS.filter(function(b){return !b.extOnly;}).map(function(b){
 return {key:b.key,name:b.name,x:b.x,z:b.z,rotYDeg:b.rot,module:'bars',
  from:b.names[0][0],to:2100};});
function nearestEntry(x,z,year,maxDist){var best=null,bd=maxDist||16;
 entries.forEach(function(e){if(year<e.from)return;
  var dd=Math.hypot(e.x-x,e.z-z);if(dd<bd){bd=dd;best=e;}});return best;}
window.PHTMBars={bars:BARS,entries:entries,buildExterior:buildExterior,
 buildInterior:buildInterior,nearestEntry:nearestEntry,
 disposeInterior:disposeInterior,eraState:eraState,
 inventory:{total:24,bespokePlaced:BARS.length,
  generic:['Conner Street Pub','Palms Krystal','Office Lounge',
   "Hillger's",'Vendome Pine/Seaway Rooms (demolished layer)',
   'Sarnia Hotel beverage room']}};
})();
