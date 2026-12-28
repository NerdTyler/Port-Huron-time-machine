/* Port Huron Time Machine — famous restaurants bespoke.
 * the maintainer 2026-12-25 14:20-14:21 EST: popular/well-known buildings
 * and restaurants, "the coney islands, all the different places
 * cheap charlies was located".
 * Research: ../research-restaurants-famous.md. All Coney Islands
 * in bbox (no Canadian coney found — none invented); Cheap
 * Charlie's both sites: 3990 24th Ave 1980-2000, gap, 4495 24th
 * Ave 2005- in former Chi-Chi's box. Exterior era facade + sign
 * succession; interior enterable (module:'restaurants').
 * Reference notes only, original geometry, plain-text signs. */
(function(){
'use strict';
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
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
 return tris;};
var C={wood:0x8a6a48,woodD:0x4a3423,woodL:0xb08c5e,cream:0xece2cc,
 white:0xf2efe6,brass:0xb08c3c,iron:0x3a3f44,red:0x9e2f2c,
 green:0x2e5a3c,blue:0x33506e,glass:0x9fc4d4,black:0x22242a,
 brick:0x8a4a3a,yellow:0xe8b13a,teal:0x2e7d7d};
var RESTAURANTS=[{"key": "mamaVicki", "name": "Mama Vicki's Coney Island", "addr": "408 Huron Ave", "x": 2110, "z": 2339, "rot": -90, "w": 11, "type": "coney", "names": [[1923, "CONEY ISLAND LUNCH"], [1976, "CONEY ISLAND"], [2003, "MAMA VICKI'S CONEY ISLAND"]], "note": "Port Huron's original coney since 1923; Pozios family from 1976, renamed for Mama Vicki 2003; long counter, red vinyl booths", "to": null}, {"key": "mamaNorth", "name": "Mama Vicki's Coney Island North", "addr": "4425 24th Ave, Fort Gratiot", "x": -577, "z": -4134, "rot": 90, "w": 14, "type": "coney", "names": [[1989, "CONEY ISLAND NORTH"], [2003, "MAMA VICKI'S NORTH"]], "note": "second location, opening year estimated; same family/owners", "to": null}, {"key": "tedsSouth", "name": "Ted's Coney Island", "addr": "618 24th St", "x": -209, "z": 2605, "rot": 0, "w": 16, "type": "coney", "names": [[1985, "TED'S CONEY ISLAND"]], "note": "founded 1985 Ted & Koula Pozios; drive-thru family diner", "to": null}, {"key": "tedsNorth", "name": "Ted's Coney Island North (closed)", "addr": "3962 24th Ave", "x": -438, "z": -2674, "rot": 90, "w": 16, "type": "coney", "names": [[1995, "TED'S CONEY ISLAND NORTH"]], "note": "north location, opening/closing years estimated; site later Chipotle per listings", "to": 2024}, {"key": "gratiotConey", "name": "Gratiot Boulevard Coney Island", "addr": "100 Gratiot Blvd, Marysville", "x": -537, "z": 7317, "rot": -90, "w": 12, "type": "coney", "names": [[2000, "GRATIOT BOULEVARD CONEY ISLAND"]], "note": "small Marysville cafe; opening year estimated, open/closed listings conflict", "to": null}, {"key": "leosConey", "name": "Leo's Coney Island Express", "addr": "4281 24th Ave, Fort Gratiot", "x": -617, "z": -3670, "rot": 90, "w": 15, "type": "coney", "names": [[2025, "LEO'S CONEY ISLAND"]], "note": "chain location opened c.2025; Fort Gratiot/Port Huron coneys on menu", "to": null}, {"key": "palmsKrystal", "name": "Palms Krystal Bar & Grill", "addr": "1535 Pine Grove Ave", "x": 1549, "z": 667, "rot": -90, "w": 15, "type": "diner", "names": [[1936, "PALMS KRYSTAL \u00b7 CHICKEN IN THE ROUGH"]], "note": "since 1936, last Chicken in the Rough franchise in the US; lunch counter, chrome stools, neon rooster", "to": null}, {"key": "cheapOriginal", "name": "Cheap Charlie's (original site)", "addr": "3990 24th Ave", "x": -448, "z": -2722, "rot": 90, "w": 18, "type": "family", "names": [[1980, "CHEAP CHARLIE'S"]], "note": "original Cheap Charlie's 1980-2000; closed to relocate; site now Walgreens", "to": 2000}, {"key": "cheapCurrent", "name": "Cheap Charlie's", "addr": "4495 24th Ave, Fort Gratiot", "x": -589, "z": -4349, "rot": 90, "w": 20, "type": "family", "names": [[1990, "CHI-CHI'S"], [2005, "CHEAP CHARLIE'S"]], "note": "Chi-Chi's box closed Sep 2004; Cheap Charlie's reopened here 2005; popcorn, CC Stix, wood decor", "to": null}, {"key": "freighters", "name": "Freighters Eatery & Taproom", "addr": "800 Harker St", "x": 1856, "z": 196, "rot": 90, "w": 20, "type": "upscale", "names": [[2013, "FREIGHTERS"]], "note": "2013 riverfront hotel restaurant, patio over St Clair River", "to": null}, {"key": "quayBrewing", "name": "Quay Street Brewing / ThumbCoast / Wings Etc", "addr": "330 Quay St", "x": 2189, "z": 2696, "rot": 180, "w": 18, "type": "brewpub", "names": [[1997, "QUAY STREET BREWING"], [2014, "THUMBCOAST BREWING"], [2017, "WINGS ETC"]], "note": "brewpub succession on Black River; mill/grocer site history to 1871", "to": null}, {"key": "hacHuron", "name": "Huron Athletic Club / Tio Gordos", "addr": "321 Huron Ave", "x": 2120, "z": 2500, "rot": -90, "w": 14, "type": "family", "names": [[1993, "HURON ATHLETIC CLUB"], [2015, "TIO GORDOS COCINA"]], "note": "HAC 1993-2008 landmark; Tio Gordos Mexican from 2015, exposed brick", "to": null}, {"key": "bootleggers", "name": "Bootleggers Axe Co", "addr": "402 Quay St", "x": 2167, "z": 2690, "rot": 180, "w": 16, "type": "family", "names": [[2017, "BLACKFISH"], [2023, "BOOTLEGGERS AXE CO"]], "note": "HAC relocated here, Blackfish 2017-18, axe lanes + speakeasy", "to": null}, {"key": "fuel", "name": "Fuel Woodfire Grill (closed)", "addr": "213 Huron Ave", "x": 2145, "z": 2600, "rot": 90, "w": 13, "type": "upscale", "names": [[2011, "FUEL WOODFIRE GRILL"]], "note": "opened May 2011 smokehouse in old brick storefronts; closure year estimated", "to": 2022}, {"key": "raven", "name": "Raven Cafe", "addr": "932 Military St", "x": 2094, "z": 2891, "rot": -90, "w": 13, "type": "cafe", "names": [[2002, "RAVEN CAFE"]], "note": "Civil War-era building, two floors, 5000 books upstairs, stained glass", "to": null}, {"key": "sperryDinner", "name": "Sperry's 2nd Floor Dinnerhouse", "addr": "301 Huron Ave", "x": 2104, "z": 2555, "rot": -90, "w": 16, "type": "upscale", "names": [[2017, "SPERRY'S DINNERHOUSE"]], "note": "dinnerhouse above Moviehouse from Feb 2017 in 1893 department store", "to": null}, {"key": "chefShell", "name": "Chef Shell's", "addr": "324 Superior Mall", "x": 2020, "z": 2423, "rot": 0, "w": 11, "type": "cafe", "names": [[1998, "CHEF SHELL'S"]], "note": "since 1998, donuts, RoadKill Roy's BBQ sauce", "to": null}, {"key": "pompeii", "name": "Pompeii's Pizzeria", "addr": "1120 Military St", "x": 2089, "z": 3112, "rot": -90, "w": 15, "type": "italian", "names": [[2002, "POMPEII'S"]], "note": "family Italian opened Nov 2002", "to": null}, {"key": "vintage", "name": "Vintage Tavern", "addr": "103 Michigan St", "x": 2175, "z": 2625, "rot": 180, "w": 14, "type": "upscale", "names": [[2010, "VINTAGE TAVERN"]], "note": "three levels, rooftop deck over river; opening year estimated", "to": null}, {"key": "junctionBuoy", "name": "Junction Buoy", "addr": "1415 River Rd, Marysville", "x": -1265, "z": 10022, "rot": 90, "w": 16, "type": "fish", "names": [[1937, "CLUB SEAWAY"], [1970, "JUNCTION BUOY"]], "note": "established 1937 as Club Seaway; riverfront deck, perch/whitefish", "to": null}, {"key": "kates", "name": "Kate's Downtown", "addr": "231 Huron Ave", "x": 2112, "z": 2566, "rot": 90, "w": 11, "type": "cafe", "names": [[2015, "KATE'S DOWNTOWN"]], "note": "cafe/brunch; opening year estimated", "to": null}, {"key": "exquisite", "name": "Exquisite Corpse Coffee House", "addr": "410 Water St", "x": 2101, "z": 2804, "rot": 180, "w": 12, "type": "cafe", "names": [[2015, "EXQUISITE CORPSE COFFEE"]], "note": "roastery, art, board games; moved from 906 Military St", "to": null}, {"key": "exquisiteOld", "name": "Exquisite Corpse (former site)", "addr": "906 Military St", "x": 2087, "z": 2833, "rot": -90, "w": 12, "type": "cafe", "names": [[2008, "EXQUISITE CORPSE COFFEE"]], "note": "former site with Gold Rodent Gallery; years estimated", "to": 2015}, {"key": "connerPub", "name": "Conner Street Pub", "addr": "2326 Conner St", "x": -897, "z": 5444, "rot": 0, "w": 14, "type": "family", "names": [[1980, "CONNER STREET PUB"]], "note": "south-side neighborhood pub; years/form estimated", "to": null}, {"key": "gracies", "name": "Gracie's Restaurant & Bar", "addr": "5600 Lapeer Rd, Wadhams", "x": -8970, "z": 1111, "rot": 0, "w": 15, "type": "family", "names": [[2000, "GRACIE'S"]], "note": "Wadhams local restaurant, former Pioneer; years estimated", "to": null}, {"key": "dorsey", "name": "Dorsey House", "addr": "6008 Beard Rd, North Street", "x": -12231, "z": -2222, "rot": 0, "w": 16, "type": "family", "names": [[1980, "DORSEY HOUSE"]], "note": "Beards Hills country restaurant; years estimated", "to": null}, {"key": "annes", "name": "Anne's Diner", "addr": "2842 Pine Grove Ave", "x": 978, "z": -555, "rot": -90, "w": 14, "type": "diner", "names": [[1970, "ANNE'S DINER"]], "note": "Pine Grove diner; years estimated", "to": null}, {"key": "bigBoy", "name": "Big Boy", "addr": "3961 24th Ave, Fort Gratiot", "x": -489, "z": -2666, "rot": -90, "w": 16, "type": "diner", "names": [[1970, "BIG BOY"]], "note": "24th Ave chain diner institution; year estimated, plain-text sign", "to": null}, {"key": "paddy", "name": "Paddy Flaherty's", "addr": "130 Seaway Rd, Sarnia", "x": 3330, "z": 1907, "rot": -90, "w": 16, "type": "irish", "names": [[1996, "PADDY FLAHERTY'S"]], "note": "waterfront Irish pub est 1996, interior built in Ireland", "to": null}, {"key": "tangs", "name": "Tang's China House", "addr": "165 Cromwell St, Sarnia", "x": 3512, "z": 3151, "rot": 0, "w": 14, "type": "chinese", "names": [[1970, "TANG'S CHINA HOUSE"]], "note": "established 1970, retro Chinese-Canadian, dragons on wall", "to": null}, {"key": "olives", "name": "Olives Casual Cuisine / Dhillon's", "addr": "1591 London Line, Sarnia", "x": 9208, "z": 1795, "rot": 0, "w": 15, "type": "upscale", "names": [[1990, "OLIVES"], [2026, "DHILLON'S STEAK & SEAFOOD"]], "note": "Olives closed June 2024; successor reported 2026", "to": null}, {"key": "limbo", "name": "Limbo Lounge & Martini House", "addr": "196 Christina St N, Sarnia", "x": 3514, "z": 2911, "rot": 90, "w": 12, "type": "upscale", "names": [[2007, "LIMBO"]], "note": "fusion martini house opened 2007", "to": null}, {"key": "purdys", "name": "Purdy's Dockside Eatery", "addr": "1 Riverfront Rd, Point Edward", "x": 2362, "z": 1027, "rot": -90, "w": 13, "type": "fish", "names": [[1990, "PURDY'S DOCKSIDE"]], "note": "seasonal fishery eatery, pickerel/perch/whitefish, picnic tables", "to": null}, {"key": "badDogCorunna", "name": "Bad Dog Bar & Grill Corunna", "addr": "368 Lyndoch St, Corunna", "x": 163, "z": 11776, "rot": 90, "w": 13, "type": "family", "names": [[2015, "BAD DOG"]], "note": "Corunna branch; year/coords estimated", "to": null}];
function eraState(r,year){var cur=null;
 r.names.forEach(function(n){if(year>=n[0])cur=n;});
 if(r.to&&year>=r.to)return null;return cur;}
var PALETTE={coney:[0xf0e6d2,'#7e2f2c','#e8b13a'],diner:[0xe8dcc8,'#24313a','#ffd98a'],
 family:[0xb08c5e,'#40281c','#ffd98a'],upscale:[0x4a4450,'#22242a','#e8dcc0'],
 brewpub:[0x7a5a44,'#2e2418','#e8b13a'],cafe:[0x5c4a5e,'#2c2434','#f4ecd8'],
 italian:[0x8a4a3a,'#2e5a3c','#f4ecd8'],chinese:[0x9e2f2c,'#7e1f1c','#e8b13a'],
 fish:[0x7fb6c9,'#243a4a','#f4ecd8'],irish:[0x3c5a44,'#1e4028','#ffd98a']};
function buildExterior(r,year){
 var st=eraState(r,year);if(!st)return null;
 var B=new Batch(),w=r.w||14,pal=PALETTE[r.type]||PALETTE.family;
 var sign=st[1],freestanding=w>=15;
 B.box(pal[0],0,2.7,0,w,5.4,0.4);
 B.box(C.woodD,0,5.55,0,w+0.5,0.4,0.7);
 if(r.key==='cheapCurrent'&&year<2005){ /* Chi-Chi's stucco/tile era */
  B.box(0xe8dcc0,0,2.7,0.25,w,5.4,0.2);
  B.box(0xb85c38,0,5.9,0.6,w+1,0.9,2.2,0,0.45);}
 if(r.key==='palmsKrystal'){ /* neon rooster mass, plain shape */
  B.sph(0xff6a5e,w/2-1.2,6.6,0.5,0.55,1.1,0x551111);
  B.box(0xff6a5e,w/2-1.75,6.9,0.5,0.7,0.5,0.12,0,0,0.6,0x551111);}
 B.box(C.woodD,0,4.5,0.32,w*0.94,1.05,0.2);
 B.sign(sign,0,4.5,0.46,w*0.9,0.9,0,pal[2],pal[1]);
 var nw=4,i,x;
 for(i=0;i<nw;i++){x=-w/2+(i+0.5)*w/nw;if(Math.abs(x)<1.5)continue;
  B.box(C.glass,x,1.95,0.26,w/nw*0.66,2.3,0.12,0,0,0,0x2c3a30);
  B.box(C.woodD,x,3.18,0.28,w/nw*0.72,0.15,0.14);
  B.box(C.woodD,x,0.72,0.28,w/nw*0.72,0.55,0.14);}
 B.box(0x3a2818,0,1.4,0.28,1.7,2.8,0.16);
 B.box(C.glass,0,3.05,0.28,1.7,0.45,0.12,0,0,0,0x44544c);
 B.cyl(C.brass,0.62,1.4,0.42,0.05,0.05,0.12,8,0,Math.PI/2);
 /* Street View + review-photo corrections 2026-12-25 (notes only) */
 if(r.key==='raven'){ /* narrow 3-storey red brick, arched top, black awnings, Victorian storefront, stained transom */
  B.box(0x7e3a2e,0,5.4,0.32,w,10.8,0.35);
  for(i=0;i<4;i++){var ax=-w/2+(i+0.5)*w/4;
   B.box(0xe8dcc8,ax,9.2,0.55,1.5,2.2,0.14);B.cyl(0xe8dcc8,ax,10.3,0.55,0.75,0.75,0.14,12,0,Math.PI/2);
   B.box(C.glass,ax,9.2,0.62,1.25,1.95,0.1,0,0,0,0x33283c);B.cyl(0x4a5a7a,ax,10.3,0.62,0.6,0.6,0.1,12,0,Math.PI/2,0,0,0x222244);
   B.box(C.glass,ax,6.3,0.55,1.4,2.0,0.12,0,0,0,0x2c3a30);B.box(0x2c1e14,ax,7.4,0.57,1.6,0.18,0.14);}
  B.box(0x2c1e14,0,1.9,0.52,w*0.96,3.8,0.22); /* dark wood storefront */
  for(i=0;i<4;i++){x=-w/2+(i+0.5)*w/4;if(Math.abs(x)<1.2)continue;
   B.box(C.glass,x,1.85,0.66,w/4*0.68,2.5,0.1,0,0,0,0x3a3040);}
  B.box(0x2e7d7d,-w*0.24,3.55,0.66,w*0.42,0.55,0.1,0,0,0,0x114444); /* teal stained transom */
  B.box(0x6a4a8a,w*0.24,3.55,0.66,w*0.42,0.55,0.1,0,0,0,0x2a1a44); /* purple */
  B.box(0x1a1a1c,0,4.15,1.15,w*0.9,0.09,1.7,0,0.5);B.box(0x1a1a1c,0,3.78,1.9,w*0.9,0.42,0.08);
  B.sign('RAVEN CAFE',0,4.95,0.62,w*0.8,0.85,0,'#e8dcc8','#2c1e14');
 }else if(r.key==='vintage'){ /* red-orange industrial brick, glass block, black rooftop terrace */
  B.box(0xa84e30,0,4.6,0.32,w,9.2,0.35);
  for(i=0;i<5;i++){x=-w/2+(i+0.5)*w/5;
   B.box(0xbfe0e4,x,6.9,0.55,1.7,2.2,0.12,0,0,0,0x33444c); /* glass block */
   for(var gb=0;gb<3;gb++)B.box(0x8aa8ae,x,6.15+gb*0.75,0.62,1.7,0.07,0.06);}
  B.box(0x1a1a1c,0,9.55,1.6,w*0.94,0.18,3.6); /* rooftop terrace deck */
  B.box(0x1a1a1c,0,10.15,3.35,w*0.94,1.0,0.1);
  for(i=0;i<8;i++)B.box(0x1a1a1c,-w*0.44+i*w*0.126,10.15,3.35,0.09,1.0,0.09);
  B.box(0x1a1a1c,-w*0.44,7.6,1.2,w*0.2,0.09,1.6,0,0.5); /* black awning */
  B.sign('VINTAGE TAVERN',0,4.85,0.62,w*0.86,0.9,0,'#f4ecd8','#3a2418');
 }else if(r.key==='cheapCurrent'&&year>=2005){ /* log lodge, river-rock chimney, green porch, teal sign, green pylon, deep parking */
  B.box(0x6e4a2c,0,3.1,0.34,w,6.2,0.4);
  for(i=0;i<9;i++)B.cyl(i%2?0x7e5636:0x5e3e24,0,0.55+i*0.64,0.58,0.3,0.3,w,10,0,0,Math.PI/2); /* log courses */
  B.box(0x8a8578,w/2-1.6,4.6,0.7,2.2,9.2,1.4); /* river-rock chimney mass */
  for(i=0;i<26;i++)B.sph([0x9a958a,0x7e7a6e,0xb0aa9c][i%3],w/2-2.35+((i*29)%16)/10,0.7+((i*47)%82)/10,1.45,0.34,0.8);
  B.box(0x2e5a3c,0,3.9,2.2,w*0.92,0.22,4.2,0,0.28); /* green porch roof */
  for(i=0;i<6;i++)B.cyl(0x4a3423,-w*0.42+i*w*0.168,1.7,3.9,0.14,0.16,3.4,8);
  B.sign("CHEAP CHARLIE'S",0,5.6,0.95,w*0.82,1.05,0,'#ffffff','#2e7d7d'); /* teal sign */
  B.box(0x3a3f44,0,0.08,10,w+10,0.16,13); /* deep parking */
  B.cyl(0x2e5a3c,w/2+2.6,4.2,9,0.14,0.16,8.4,8);
  B.box(0x2e5a3c,w/2+2.6,8.9,9,5.2,1.7,0.3);
  B.sign("CHEAP CHARLIE'S",w/2+2.6,8.9,9.2,5.0,1.45,0,'#ffffff','#2e5a3c'); /* green pylon */
 }else if(r.key==='tedsSouth'||r.key==='tedsNorth'){ /* blue mansard, cream parapet red diamonds, ribbon windows brick base, pylon */
  B.box(0x8a4a3a,0,1.15,0.34,w,2.3,0.4); /* brick base */
  B.box(C.glass,0,2.85,0.5,w*0.9,1.15,0.14,0,0,0,0x2c3a44); /* ribbon windows */
  for(i=0;i<9;i++)B.box(0xece2cc,-w*0.44+i*w*0.11,2.85,0.6,0.14,1.15,0.08);
  B.box(0xece2cc,0,4.15,0.42,w,1.15,0.45); /* cream parapet */
  for(i=0;i<7;i++)B.box(0xa83226,-w*0.39+i*w*0.13,4.15,0.68,0.55,0.55,0.08,0,0,Math.PI/4); /* red diamonds */
  B.box(0x2e5a8a,0,5.35,0.9,w+0.6,1.5,2.0,0,0.62); /* blue mansard band */
  B.sign(sign,0,4.15,0.72,w*0.7,0.85,0,'#a83226','#ece2cc');
  B.cyl(C.iron,w/2+1.8,3.8,5,0.1,0.12,7.6,8);
  B.box(0x2e5a8a,w/2+1.8,8.1,5,4.8,1.6,0.28);
  B.sign("TED'S",w/2+1.8,8.1,5.2,4.5,1.35,0,'#ffffff','#2e5a8a');
 }
 /* awning (SV: mostly black/red/mint/white hip, few striped) */
 B.box(r.key==='raven'||r.key==='vintage'?0x1a1a1c:r.type==='coney'?C.red:r.type==='irish'?C.green:C.teal,
  0,3.45,1.0,w*0.82,0.08,1.6,0,0.5);
 B.box(r.type==='coney'?C.red:C.teal,0,3.1,1.72,w*0.82,0.42,0.07);
 if(freestanding){ /* pole sign + parking apron */
  B.box(0x555b61,0,0.09,5.5,w+4,0.18,8);
  B.cyl(C.iron,w/2+1.5,3.6,4.5,0.09,0.11,7.2,8);
  B.box(C.woodD,w/2+1.5,7.6,4.5,4.6,1.5,0.25);
  B.sign(sign.split('·')[0],w/2+1.5,7.6,4.66,4.4,1.25,0,pal[2],pal[1]);}
 if(r.type==='fish'){ /* dockside picnic tables */
  [-4,0,4].forEach(function(tx){B.box(C.wood,tx,0.78,3.4,1.9,0.1,0.95);
   B.box(C.wood,tx,0.45,2.75,1.9,0.1,0.35);B.box(C.wood,tx,0.45,4.05,1.9,0.1,0.35);});}
 var g=new THREE.Group();g.name='rest-ext-'+r.key;
 g.userData={key:r.key,sign:sign,tris:B.build(g)};return g;}
function shell(B,w,d,h,wall,floor){
 B.box(floor,0,-0.06,d/2,w,0.12,d);B.box(0xe2d4b4,0,h+0.06,d/2,w,0.12,d);
 B.box(wall,-w/2,h/2,d/2,0.24,h,d);B.box(wall,w/2,h/2,d/2,0.24,h,d);
 B.box(wall,0,h/2,d,w,h,0.24);
 B.box(wall,-(w/4+0.55),h/2,0,w/2-1.1,h,0.24);
 B.box(wall,(w/4+0.55),h/2,0,w/2-1.1,h,0.24);
 B.box(wall,0,h-0.55,0,2.2,1.1,0.24);}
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
 var r=null;RESTAURANTS.forEach(function(q){if(q.key===key)r=q;});
 if(!r)return null;
 year=clamp(Math.round(year||2026),1850,2026);
 var st=eraState(r,year);if(!st)return null;
 var B=new Batch(),w=14,d=20,h=4.2;
 var wall=r.type==='coney'?0xece2cc:r.type==='irish'?0x4a5a44:
  r.type==='cafe'?0x6a5a6e:r.type==='chinese'?0x8a3a34:0xcbb894;
 shell(B,w,d,h,wall,r.type==='coney'?0xb85c48:C.wood);
 if(r.type==='coney'||r.type==='diner'){
  /* long lunch counter + stools + grill */
  B.box(C.white,-4.6,0.55,10,1.1,1.1,15);B.box(C.woodL,-4.6,1.14,10,1.35,0.1,15.4);
  for(var i=0;i<8;i++){B.cyl(C.red,-3.55,0.78,3.6+i*1.85,0.33,0.33,0.12,12);
   B.cyl(C.iron,-3.55,0.38,3.6+i*1.85,0.05,0.05,0.72,8);}
  B.box(0xb8bcc0,-6.2,1.0,10,0.7,2.0,12); /* grill line */
  B.box(C.glass,-6.2,2.9,10,0.1,1.4,10,0,0,0,0x33444c); /* menu board glass */
  booths(B,4.0,4.5,4,3.8,(r.key==='tedsSouth'||r.key==='tedsNorth')?0xc8a878:C.red); /* Ted tan booths, medium conf */
  if(r.key==='palmsKrystal'){ /* chrome stools + wave glass */
   B.box(0x7fb6d9,-4.6,0.45,10,1.16,0.7,15,0,0,0,0x224455);}
 }else if(r.type==='brewpub'){
  B.cyl(0xb8bcc0,4.8,1.4,17.5,1.05,1.05,2.8,16);
  B.cyl(0xb8bcc0,2.3,1.4,17.5,1.05,1.05,2.8,16);
  B.cyl(0xb8bcc0,-0.2,1.4,17.5,1.05,1.05,2.8,16);
  tables(B,-3.5,5,4,3.8);booths(B,4.2,5,3,3.8,0x5c3a2c);
 }else if(r.type==='cafe'){
  tables(B,-3.6,5,4,3.8);tables(B,3.6,5,4,3.8);
  B.box(C.woodD,0,0.6,17.8,8,1.2,1.4); /* coffee counter */
  if(r.key==='raven'){for(var s=0;s<5;s++)
   B.box([0x7a4a2c,0x4a6a3a,0x8a3a34,0x33506e,0xd8c078][s],
    -6.6,2.2,4+s*3,0.5,3.4,2.6); /* book walls */
   for(var s2=0;s2<5;s2++)B.box([0x8a3a34,0x33506e,0xd8c078,0x4a6a3a,0x7a4a2c][s2],
    6.6,2.2,4+s2*3,0.5,3.4,2.6);
   B.box(C.woodD,0,2.55,15.5,12.5,0.22,8); /* mezzanine deck */
   for(var mr=0;mr<12;mr++)B.box(C.woodD,-5.8+mr*1.05,3.15,11.6,0.08,1.0,0.08);
   B.box(C.woodD,0,3.62,11.6,12.5,0.12,0.12);
   for(var ms=0;ms<7;ms++)B.box(C.wood,-5.4+ms*0.55,0.35+ms*0.36,10.8-ms*0.0,0.55,0.12,2.2); /* stair hint */
   for(var eb=0;eb<7;eb++){B.cyl(C.black,-5.4+eb*1.8,3.9,7.5,0.03,0.03,0.7,6);
   B.sph(0xffc878,-5.4+eb*1.8,3.45,7.5,0.17,1.15,0x664411);} /* Edison bulbs (SV) */
   for(var bk=0;bk<16;bk++)B.box(bk%2?0x7e3a2e:0x8a4a3a,-6.85,0.7+(bk%4)*0.95,3.2+Math.floor(bk/4)*4.4,0.14,0.82,4.1); /* exposed brick */
   B.sph(0x1a1a1c,0,3.9,19.4,0.55,0.75); /* raven silhouette, original abstract Poe decor */
   B.box(0x1a1a1c,0.62,3.95,19.4,0.55,0.16,0.1,0,0,-0.35);
   B.box(0xe8dcc8,-3.4,3.2,19.7,1.7,2.2,0.1);B.box(0x4a3a5e,-3.4,3.2,19.62,1.4,1.9,0.08);
   B.box(0xe8dcc8,3.4,3.2,19.7,1.7,2.2,0.1);B.box(0x2e5a5e,3.4,3.2,19.62,1.4,1.9,0.08);}
 }else{
  booths(B,-4.2,4.5,4,3.8,r.type==='irish'?0x2e4a34:0x6e3b3b);
  tables(B,3.6,5,4,3.8);
  B.box(C.woodD,0,0.6,18.2,9,1.2,1.3); /* bar/service */
  for(var t=0;t<6;t++)B.cyl(C.brass,-2.5+t,1.45,18.2,0.04,0.04,0.5,8);
  if(r.key==='cheapCurrent'){ /* popcorn machine + knick-knacks */
   B.box(0x8a8578,0,2.0,19.55,4.6,4.0,0.7); /* stone fireplace (SV) */
   B.box(0x2c1e14,0,1.0,19.1,2.0,1.7,0.3);B.sph(0xff8c2e,0,0.75,18.95,0.55,0.8,0x662200);
   for(var bm=0;bm<5;bm++)B.box(C.woodD,-5.6+bm*2.8,4.05,10,0.34,0.34,19.6); /* beams */
   booths(B,-4.4,5,3,4.2,0x6e4a2c);booths(B,4.4,5,3,4.2,0x7e5636);
   B.box(C.red,5.8,1.0,16.5,0.9,2.0,0.9);B.box(C.glass,5.8,1.6,16.5,0.8,0.9,0.8,0,0,0,0x554422);}
  if(r.type==='chinese'){ /* dragon wall mass, abstract */
   B.box(0xd8b13c,6.7,2.6,10,0.15,1.1,7,0,0,0.12);
   B.sph(0xd8b13c,6.6,3.1,6.6,0.45,1);}
  if(r.key==='vintage'){B.box(0x2c1e14,-4.9,0.58,10,1.15,1.16,16); /* long dark bar (SV) */
   B.box(0x4a3423,-4.9,1.2,10,1.4,0.1,16.4);
   for(var wb=0;wb<20;wb++)B.cyl([0x4a6a3a,0x7a2c2c,0x33506e][wb%3],-6.55,1.3+(wb%4)*0.55,4+Math.floor(wb/4)*3.1,0.11,0.11,0.46,8);
   for(var vb=0;vb<14;vb++)B.box(vb%2?0x8a4a3a:0x7e3a2e,6.85,0.8+(vb%3)*1.15,3.4+Math.floor(vb/3)*4.2,0.14,1.0,3.9);}
  if(r.type==='fish'){B.box(C.glass,0,2.4,19.8,11,2.6,0.15,0,0,0,0x2c4455);} /* river glass */
 }
 if(year>=1955){B.box(C.black,5.6,3.1,19.6,2.1,1.25,0.14,0,0,0,0x2c3a44);}
 B.sign(st[1],0,3.75,19.7,9,0.8,Math.PI,'#ffd98a','#40281c');
 var g=new THREE.Group();g.name='rest-int-'+r.key;
 var tris=B.build(g);
 g.userData={key:r.key,name:r.name,eraYear:year,tris:tris,
  bounds:{x0:-6.7,x1:6.7,z0:0.4,z1:19.6},floors:[0],stairZones:[],
  spawn:{x:0,z:2.2},
  label:r.name+', '+r.addr+' — '+st[1]+' ('+year+'). '+r.note+
   '. Layout bracketed/estimated from descriptions; name/address/era documented where research says so.',
  rooms:[{label:'Dining room',confidence:'bracketed'}]};
 return g;}
function disposeInterior(g){g.traverse(function(o){
 if(o.geometry)o.geometry.dispose();
 if(o.material){if(o.material.map)o.material.map.dispose();
  o.material.dispose();}});}
var entries=RESTAURANTS.map(function(r){
 return {key:r.key,name:r.name,x:r.x,z:r.z,rotYDeg:r.rot,
  module:'restaurants',from:r.names[0][0],to:r.to||2100};});
function nearestEntry(x,z,year,maxDist){var best=null,bd=maxDist||16;
 entries.forEach(function(e){if(year<e.from||year>=e.to)return;
  var dd=Math.hypot(e.x-x,e.z-z);if(dd<bd){bd=dd;best=e;}});return best;}
window.PHTMRestaurants={restaurants:RESTAURANTS,entries:entries,
 buildExterior:buildExterior,buildInterior:buildInterior,
 nearestEntry:nearestEntry,disposeInterior:disposeInterior,
 eraState:eraState,
 inventory:{bespoke:RESTAURANTS.length,
  coneys:'Mama Vicki downtown+north, Ted south+north(closed), '+
   'Gratiot Blvd Marysville, Leo Express; no Canadian coney found',
  cheapCharlies:'3990 24th 1980-2000, gap 2000-05, 4495 24th 2005- (ex-Chi-Chi)',
  genericRemaining:'chain pads + F22 Wadhams/Jeddo/Lakeport diners '+
   'named-only; Diana Sweet Shoppe address unverified, not placed'}};
})();
