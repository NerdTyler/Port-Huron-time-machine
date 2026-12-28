/* Port Huron Time Machine — gas stations + unique churches.
 * the maintainer 2026-12-25 12:45 EST: "add gas station models and model
 * churches to be unique to show respect" + "based on images if
 * possible" (open first, Google fill, notes only, original
 * geometry, plain-text names, no logos/imagery shipped).
 * Inventory: OSM named places both banks (35 fuel, 55 churches)
 * with nearest-footprint scale; heroes already modelled elsewhere
 * (Grace/St Joseph/Central United/Our Lady/St Andrew's) skipped.
 * Gas eras: curbside 1905, house/cottage+island 1920s, oblong
 * box 1930s, porcelain service 1946, canopy transition 1960s,
 * vast canopy+booth 1970s, convenience 1980s, modern forecourt.
 * Brand name/colours only from documented brand era (Speedway
 * 1952/Marathon 1962-74, Petro-Canada 1980, Pioneer 1956,
 * Circle K Sarnia 2015); earlier generic GAS/SERVICE predecessor
 * labelled estimated. Historic hero: 1522 Military St Standard
 * Oil Red Crown 1922, cream brick/red tile/blue trim (documented
 * form, research-gas-churches.md).
 * Churches: denomination-true form (Catholic twin tower/rose,
 * Anglican stone Gothic, Orthodox onion domes, LDS meetinghouse,
 * Baptist/United/Presbyterian, modern evangelical), each seeded
 * unique in material/roof/tower/windows from its name — respect:
 * accurate names, no caricature, stained glass glow, sign board.
 * Era from building year where known, else denomination floor
 * estimated. */
(function(){
'use strict';
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){
 h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0)/4294967295;}
function pick(s,arr){return arr[Math.floor(hash(s)*arr.length)%arr.length];}
/* Batch kit (family pattern: bars.js) */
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
   [Math.cos(a1)*rT,h/2,Math.sin(a1)*rT],[0,h/2,0]],[0,1,0],m,cc);}};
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
  while(q.measureText(s.text).width>480&&fs>14){fs-=4;
   q.font='bold '+fs+'px Georgia, serif';}
  q.fillText(s.text,256,50);
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.h),
   new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  mesh.position.set(s.x,s.y,s.z);mesh.rotation.y=s.ry;g.add(mesh);tris+=2;});
 return tris;};
/* [name,x,z,footW,footD,height,yearBuiltOr0] */
var FUEL=[["Mobil 1", -574, -2762, 14, 12, 5.8, 0], ["Circle K", 5963, 4327, 26, 41, 4.2, 0], ["Pioneer", 6647, 4349, 29, 34, 4.1, 0], ["Esso", 11383, 725, 10, 23, 5.0, 0], ["Speedway", -335, 6969, 22, 16, 4.3, 0], ["Mobil", -944, 3439, 31, 34, 4, 0], ["Speedway", -157, 3819, 10, 12, 4, 0], ["BP", -193, 4603, 11, 32, 4, 0], ["Marathon", 2045, 3286, 15, 12, 4, 0], ["Mobil", 1259, 2597, 15, 12, 4.3, 1989], ["Speedway", 840, -218, 17, 21, 4, 0], ["Shell", 680, -609, 20, 25, 4, 0], ["BP", 866, -155, 19, 22, 4, 0], ["Shell", -365, -2157, 29, 28, 4.6, 2000], ["Marathon", 24, -1747, 28, 24, 4, 0], ["BP", -537, -4929, 32, 25, 4, 0], ["Shell", 5988, 4014, 16, 12, 4, 0], ["Petro-Canada", 6030, 1703, 13, 12, 4.6, 0], ["Canadian Tire", 7754, 2164, 27, 12, 4, 0], ["Petro-Canada", 7677, 2250, 23, 33, 4, 0], ["Mobil", 6932, 2347, 46, 19, 4.3, 0], ["Petro-Canada", 6836, 2301, 21, 26, 4, 0], ["Esso", 6755, 2317, 29, 19, 5.0, 0], ["Esso", 5982, 4329, 10, 37, 7.5, 0], ["Shell", 4092, 1645, 24, 25, 4.9, 0], ["Esso", 3780, 2241, 10, 12, 4, 0], ["Pioneer", 6881, 511, 33, 17, 4.4, 0], ["Sam's Club", -869, 3521, 32, 18, 4, 0], ["Kroger", -281, 3309, 37, 12, 4, 0], ["Speedy Q", 1372, 3353, 18, 28, 4, 0], ["Speedy Q", 113, 1201, 42, 37, 4.6, 1990], ["Exxon", 50, 1034, 22, 22, 4, 0], ["Kroger", -311, -2639, 44, 12, 4, 0], ["Speedy Q", -255, -2114, 35, 33, 4.6, 0], ["7-Eleven", 3773, 2382, 15, 16, 4.3, 0]];
var CHURCH=[["Ross Bible Church", -1468, 760, 46, 58, 6.1, 0], ["Port Huron First Church of the Nazarene", 518, -453, 39, 58, 5.5, 0], ["Saint Pauls Church", -2373, 465, 44, 33, 4, 0], ["St. Joseph's Catholic Church", 4036, 3980, 35, 26, 8.3, 0], ["Central United Church", 3833, 2794, 46, 58, 6.9, 0], ["All Saints Anglican Church", 3757, 2688, 42, 48, 6.0, 0], ["Our Lady of Mercy Catholic Church", 3823, 2316, 46, 57, 8.2, 0], ["St. Andrew's Presbysterian Church", 3535, 2723, 46, 47, 5.8, 0], ["St. Paul's United Church", 3891, 3898, 22, 13, 5.1, 0], ["Sarnia Foursquare Church", 3757, 3741, 10, 16, 4.8, 0], ["St. John's Anglican Church", 3834, 3927, 30, 28, 4.9, 0], ["Lighthouse Community Church", 4262, 1888, 34, 43, 6.1, 0], ["Sovereign Grace Community Church", 4362, 3760, 32, 36, 5.7, 0], ["Central Baptist Church", 4690, 2479, 35, 42, 5.8, 0], ["New Horizons Community Church", 4753, 2149, 28, 42, 4.2, 0], ["Sacred Heart Roman Catholic Church", 4890, -880, 29, 58, 4.2, 0], ["Queen of Peace Roman Catholic Church", 4771, 959, 32, 39, 4.8, 0], ["Paterson Presbyterian Church", 4805, 3420, 46, 34, 5.9, 0], ["Devine Street Gospel Chapel", 5202, 3927, 19, 35, 4.7, 0], ["Fair Havens Baptist Church", 4785, 2889, 10, 20, 4, 0], ["Dunlop United Church", 5448, 927, 46, 57, 5.4, 0], ["St. Bartholomew's Anglican Church", 5223, -603, 46, 47, 4.3, 0], ["The Tabernacle Church of God", 5196, 2932, 16, 28, 4.5, 0], ["St. Giles Presbyterian Church", 5529, -1364, 30, 42, 5.3, 0], ["Sarnia Evangelical Missionary Church", 5181, 3786, 38, 58, 6.8, 0], ["Church of Christ Sarnia", 5546, 37, 41, 54, 4.4, 0], ["The Redeemed Christian Church of God", 5404, 2115, 36, 31, 5.5, 0], ["Huron Baptist Church", 7425, -4, 39, 40, 6.5, 0], ["Laurel Lea St. Matthew's Presbysterian Church", 5753, 1699, 24, 36, 5.6, 0], ["St Thomas D'Aquin Catholic Church", 5992, 212, 46, 58, 4.5, 0], ["Redeemer Lutheran Church", 5968, 3127, 46, 58, 4, 0], ["St. Luke's United Church", 6069, 3472, 40, 29, 4.6, 0], ["Bluewater Baptist Church", 7223, 3404, 34, 32, 4.8, 0], ["St. Benedict Catholic Church", 6392, 3311, 46, 55, 5.7, 0], ["Grace United Church", 6216, -958, 46, 58, 5.2, 0], ["St. Demetrios Greek Orthodox Church", 6833, -60, 31, 58, 4.8, 0], ["St. George's Ukrainian Catholic Church", 6564, 912, 19, 23, 6.8, 0], ["First Christian Reformed Church", 6729, 1739, 40, 43, 5.2, 0], ["Holy Trinity Ukrainian Orthodox Church", 7144, 1652, 11, 21, 6.3, 0], ["Trinity Anglican Church", 6919, 166, 46, 41, 4.1, 0], ["The Church of Jesus Christ of Latter-day Saints", 6949, -604, 46, 58, 4.8, 0], ["Temple Baptist Church", 8090, 1422, 46, 58, 6.1, 0], ["Living Hope Christian Reformed Church", 7333, 1756, 38, 58, 6.1, 0], ["Bethel Pentecostal Church", 9046, 1866, 42, 58, 5.5, 0], ["Sarnia Seventh-day Adventist Church", 8792, -1080, 22, 22, 4, 0], ["Redeemer Christian Reformed Church", 10528, 1565, 46, 54, 4.8, 0], ["Canon Davis Memorial Anglican Church", 4822, 2141, 28, 15, 4.8, 0], ["St. Paul's Anglican Church", 2918, 195, 20, 44, 4, 0], ["Point Edward Presbyterian Church", 3039, 210, 12, 22, 5.0, 0], ["Blue Water Free Methodist Church", -2802, 7125, 10, 12, 4, 1900], ["Shiloh Church", -559, 5767, 12, 25, 7.0, 1918], ["United Christian Fellowship Church", -2575, 7032, 12, 13, 4, 1957], ["Community Church", -2779, -1762, 10, 16, 4.5, 0], ["Colonial Woods Missionary Church", 466, -1089, 46, 58, 7.0, 0], ["North Gate Church", -2145, -3799, 16, 12, 6.4, 1928]];
var HERO_GAS=[['Standard Oil (Red Crown)',2084,3595,16,14,5,1922],
 ['Sinclair (1858 Water)',342,1491,14,12,5,1930],
 ['Sinclair (1402 Lapeer)',799,2603,14,12,5,1940]];
CHURCH.push(['St. Mary Catholic Church',979,-978,26,40,8,1956],
 ['First Presbyterian Church',1652,3054,24,36,9,1895],
 ['Trinity Lutheran Church',1386,3613,24,38,9,1942]);
var SKIP={'Central United Church':1,'Our Lady of Mercy Catholic Church':1,
 "St. Andrew's Presbysterian Church":1};
var BRAND={ /* stripe, accent, brandFrom, modernName */
 'Speedway':[0xc0272d,0x1c3f7c,1952],'Marathon':[0x1c4f9c,0xc0272d,1930],
 'Mobil':[0x1c4f9c,0xd22630,1920],'Mobil 1':[0x1c4f9c,0xd22630,1974],
 'Shell':[0xf2c200,0xd22630,1915],'BP':[0x009444,0xffd200,1960],
 'Esso':[0xd22630,0x1c4f9c,1926],'Petro-Canada':[0xd22630,0x22242a,1980],
 'Pioneer':[0xd22630,0xffffff,1956],'Circle K':[0xd22630,0xf26522,2015],
 'Canadian Tire':[0xd22630,0x007a3d,1960],'Speedy Q':[0x1c6e4a,0xf2c200,1960],
 'Kroger':[0x1c4f9c,0xffffff,1990],"Sam's Club":[0x1c6e9c,0xffffff,1990],
 'Exxon':[0xd22630,0x1c4f9c,1973],'7-Eleven':[0xf26522,0x009444,1960]};
function brandAt(name,year){
 var b=BRAND[name]||[0x8a4a3a,0xf4ecd8,1950];
 if(name==='Speedway'&&year>=1962&&year<1975)
  return {label:'MARATHON',stripe:0x1c4f9c,accent:0xc0272d};
 if(year<b[2])return {label:year<1930?'GASOLINE':'SERVICE',
  stripe:0x7e2f2c,accent:0xf4ecd8,generic:true};
 return {label:name.toUpperCase(),stripe:b[0],accent:b[1]};}
function pump(B,x,z,year,stripe){
 if(year<1955){ /* visible glass-cylinder pump + globe */
  B.cyl(0x8a2f2c,x,1.0,z,0.26,0.32,2.0,10);
  B.cyl(0xd8e4e0,x,2.35,z,0.24,0.24,0.7,10,0,0,0,0x223330);
  B.cyl(0xf4ecd8,x,2.95,z,0.3,0.3,0.45,10,0,0,0,0x554422);
 }else if(year<1985){ /* mechanical dial pump */
  B.box(0xe8e4da,x,0.85,z,0.65,1.7,0.5);
  B.box(stripe,x,1.45,z+0.27,0.55,0.4,0.05);
  B.box(0x2c343a,x,1.05,z+0.27,0.45,0.35,0.05,0,0,0,0x1c2c34);
 }else{ /* multi-grade dispenser */
  B.box(0xeef0f2,x,0.8,z,0.9,1.6,0.55);
  B.box(stripe,x,1.5,z+0.3,0.9,0.22,0.05);
  B.box(0x18242c,x,1.15,z+0.3,0.6,0.4,0.05,0,0,0,0x2c4a55);
  B.box(0x3a3f44,x-0.55,0.45,z+0.4,0.16,0.9,0.16);
  B.box(0x3a3f44,x+0.55,0.45,z+0.4,0.16,0.9,0.16);}}
function buildGas(rec,year){
 if(year<1905)return null;
 var name=rec[0],w=Math.min(30,Math.max(14,rec[3])),
  d=Math.min(26,Math.max(12,rec[4])),br=brandAt(name,year),
  B=new Batch(),east=rec[1]>2900;
 /* forecourt pad */
 B.box(0x9a968e,0,0.06,4,w+10,0.12,d+12);
 if(year<1920){ /* curbside pumps before a store */
  B.box(0x9a7a56,0,2.4,-d/2,w*0.8,4.8,0.4);
  B.sign('GASOLINE',0,4.0,-d/2+0.3,7,0.9,0,'#f4ecd8','#40281c');
  pump(B,-2.2,2,year,br.stripe);pump(B,2.2,2,year,br.stripe);
 }else if(year<1930){ /* house/cottage + porte-cochere island */
  B.box(0xece2cc,0,2.2,-4,w*0.55,4.4,d*0.55);
  B.box(0x9c4a34,0,5.0,-4,w*0.62,0.25,d*0.62,0,0.42);
  B.box(0x9c4a34,0,5.0,-4,w*0.62,0.25,d*0.62,0,-0.42);
  B.box(0x9fc4d4,-w*0.16,2.2,-4+d*0.29,3.4,2.2,0.12,0,0,0,0x2c3a44);
  B.box(0x4a3423,w*0.16,1.4,-4+d*0.29,1.4,2.8,0.14);
  B.box(0xece2cc,0,3.6,4.5,w*0.6,0.3,7); /* canopy */
  B.box(0x9c4a34,0,3.85,4.5,w*0.64,0.22,7.4);
  [-1,1].forEach(function(s){B.cyl(0xece2cc,s*w*0.26,1.8,7.4,0.22,0.22,3.6,8);});
  B.box(0xb8b2a4,0,0.18,4.5,7,0.24,2.2);
  pump(B,-1.8,4.5,year,br.stripe);pump(B,1.8,4.5,year,br.stripe);
  B.sign(br.label,0,4.6,-4+d*0.29+0.1,8,0.9,0,'#40281c','#f4ecd8');
 }else if(year<1960){ /* oblong box, porcelain after 1946 */
  var wall=year>=1946?0xf2efe6:0xd8cbb0;
  B.box(wall,0,2.3,-3,w*0.85,4.6,d*0.6);
  B.box(br.stripe,0,4.35,-3,w*0.87,0.55,d*0.62);
  B.box(0x4c4a46,0,4.75,-3,w*0.88,0.25,d*0.63);
  var nb=year>=1946?3:2,i;
  for(i=0;i<nb;i++){var bx=-w*0.28+i*w*0.28;
   B.box(0x9fc4d4,bx,1.9,-3+d*0.31,3.6,3.4,0.14,0,0,0,0x2c3a44);
   B.box(0xe8e2d2,bx,3.65,-3+d*0.32,3.8,0.18,0.16);}
  B.box(0x9fc4d4,w*0.36,2.0,-3+d*0.31,3.2,2.6,0.14,0,0,0,0x2c3a44);
  B.box(0xb8b2a4,0,0.18,5.5,9,0.24,2.4);
  pump(B,-2.6,5.5,year,br.stripe);pump(B,0,5.5,year,br.stripe);
  pump(B,2.6,5.5,year,br.stripe);
  B.sign(br.label,0,5.5,-3+d*0.31,10,1.0,0,'#ffffff','#24313a');
 }else if(year<1980){ /* canopy transition / vast canopy + booth */
  var cw=w+6,cd=year>=1970?16:12;
  B.box(0xf2efe6,0,5.6,4,cw,0.5,cd);
  B.box(br.stripe,0,5.15,4,cw+0.2,0.45,cd+0.2);
  [-1,1].forEach(function(sx){[-1,1].forEach(function(sz){
   B.cyl(0xd8d4ca,sx*(cw/2-2),2.6,4+sz*(cd/2-2),0.3,0.3,5.2,10);});});
  var ni=year>=1970?3:2,j;
  for(j=0;j<ni;j++){var ix=(j-(ni-1)/2)*7;
   B.box(0xb8b2a4,ix,0.18,4,4.6,0.24,2.2);
   pump(B,ix-1.2,4,year,br.stripe);pump(B,ix+1.2,4,year,br.stripe);}
  if(year<1970){ /* service bays remain */
   B.box(0xe8e2d2,0,2.3,-8,w*0.8,4.6,9);
   B.box(0x6e4a34,0,4.9,-8,w*0.85,0.7,9.6,0,0.18);
   B.box(0x9fc4d4,-w*0.2,1.9,-3.4,3.8,3.4,0.14,0,0,0,0x2c3a44);
   B.box(0x9fc4d4,w*0.2,1.9,-3.4,3.8,3.4,0.14,0,0,0,0x2c3a44);
  }else{ /* cashier booth */
   B.box(0xe8e2d2,w*0.32,1.6,-6,5,3.2,5);
   B.box(0x9fc4d4,w*0.32,2.0,-3.4,4.4,1.6,0.12,0,0,0,0x2c3a44);}
  B.sign(br.label,0,6.6,4+cd/2,11,1.1,0,'#ffffff','#24313a');
 }else{ /* convenience + modern forecourt */
  B.box(0xe8e2d2,0,2.6,-8,w*0.9,5.2,11);
  B.box(br.stripe,0,5.0,-8,w*0.92,0.7,11.2);
  B.box(0x9fc4d4,0,2.2,-2.4,w*0.8,3.2,0.16,0,0,0,0x33444c);
  var cw2=w+8;
  B.box(0xf6f7f8,0,5.9,5,cw2,0.55,17);
  B.box(br.stripe,0,5.45,5,cw2+0.2,0.5,17.2);
  if(name==='Petro-Canada')B.box(br.stripe,0,6.35,5,cw2*0.7,0.35,15,0,0.06);
  var svMarathon=(name==='Marathon'&&rec[1]===2045&&rec[2]===3286);
  if(svMarathon){B.box(0xf6f7f8,0,6.25,5,cw2+0.3,0.35,17.3);
   B.box(0x1c4f9c,0,5.72,5,cw2+0.35,0.72,17.35);} /* SV: white/blue canopy */
  [-1,1].forEach(function(sx){[-1,1].forEach(function(sz){
   if(svMarathon)B.box(0x8a4a3a,sx*(cw2/2-2.5),2.7,5+sz*6.5,0.95,5.4,0.95); /* brick piers */
   else B.cyl(0xd8d4ca,sx*(cw2/2-2.5),2.7,5+sz*6.5,0.32,0.32,5.4,10);});});
  var k;for(k=0;k<4;k++){var kx=(k-1.5)*7.5;
   B.box(0xb8b2a4,kx,0.18,5,5,0.24,2.4);
   pump(B,kx-1.4,5,year,br.stripe);pump(B,kx+1.4,5,year,br.stripe);}
  /* car wash box, common 1980s+ at larger sites */
  if(w>=22){B.box(0xd8d4ca,w*0.62,2.4,-6,9,4.8,14);
   B.box(0x2c343a,w*0.62,2.2,1.1,5.5,4.2,0.2);
   B.sign('CAR WASH',w*0.62,5.4,1.2,7,0.8,0,'#ffffff','#24313a');}
  B.sign(br.label,0,7.0,13.6,12,1.2,0,'#ffffff','#24313a');
 }
 /* pole / pylon price sign, era prices (estimated dressing) */
 var px=w/2+4,pz=10;
 B.cyl(0x8f979c,px,year>=1970?4:3,pz,0.16,0.16,year>=1970?8:6,8);
 var price=east?(year<1960?'39.9':year<1980?'59.9':year<2000?'64.9':'159.9')
              :(year<1930?'21':year<1950?'27':year<1970?'36':year<1990?'1.09':'3.49');
 B.sign(br.label+'  '+price,px,year>=1970?7.6:5.6,pz,7.5,1.5,0,
  '#ffffff',year>=2000?'#18242c':'#24313a');
 var g=new THREE.Group();g.name='gas-'+name;
 g.userData={name:name,label:br.label,generic:!!br.generic,tris:B.build(g)};
 return g;}
/* ---------- churches, unique per congregation ---------- */
function denom(name){
 var n=name.toLowerCase();
 if(/orthodox|ukrainian catholic|greek/.test(n))return 'orthodox';
 if(/latter-day/.test(n))return 'lds';
 if(/catholic|st\.|saint|our lady|sacred heart|queen of peace/.test(n))return 'catholic';
 if(/anglican|episcopal/.test(n))return 'anglican';
 if(/lutheran/.test(n))return 'lutheran';
 if(/baptist/.test(n))return 'baptist';
 if(/pentecostal|foursquare|tabernacle|apostolic/.test(n))return 'pentecostal';
 if(/adventist/.test(n))return 'adventist';
 if(/christian reformed/.test(n))return 'reformed';
 if(/united|presbyterian|presbysterian|methodist|nazarene/.test(n))return 'mainline';
 return 'evangelical';}
var FLOOR={catholic:1880,anglican:1880,mainline:1880,lutheran:1900,
 baptist:1880,orthodox:1920,lds:1960,pentecostal:1930,adventist:1930,
 reformed:1950,evangelical:1950};
function buildChurch(rec,year){
 var name=rec[0];if(SKIP[name])return null;
 var dn=denom(name),from=rec[6]||FLOOR[dn];
 if(year<from)return null;
 var modern=year>=1960&&(dn==='evangelical'||dn==='pentecostal'||
  dn==='lds'||dn==='reformed'||dn==='adventist');
 var w=Math.min(30,Math.max(13,rec[3]*0.72)),
  d=Math.min(44,Math.max(18,rec[4]*0.8)),
  h=Math.max(6,Math.min(11,rec[5]+2.2));
 var wall=pick(name+'wall',dn==='anglican'?[0xa89a82,0x9a8a72,0xb8a888]:
  dn==='catholic'?[0x8a4a3a,0xd8c49a,0xa05a38,0xe3ddcf]:
  dn==='orthodox'?[0xece2cc,0xd8c49a,0xf2efe6]:
  modern?[0xc8b89a,0xb8a888,0xd8d0c0,0xa89a82]:
  [0x8a4a3a,0xe3ddcf,0xc2a878,0x9a6a52,0xece2cc]);
 var roof=pick(name+'roof',[0x4c4a46,0x5c4a3a,0x3a4448,0x6e3b2c,0x44505a]);
 var B=new Batch();
 /* nave */
 B.box(wall,0,h/2,0,w,h,d);
 /* gabled roof: two slabs */
 var rh=h*0.52;
 B.box(roof,-w/4,h+rh/2,0,w*0.58,0.28,d+0.8,0,0,Math.atan2(rh,w/2));
 B.box(roof,w/4,h+rh/2,0,w*0.58,0.28,d+0.8,0,0,-Math.atan2(rh,w/2));
 /* gable ends */
 B.box(wall,0,h+rh*0.32,d/2,w*0.72,rh*0.72,0.4);
 B.box(wall,0,h+rh*0.32,-d/2,w*0.72,rh*0.72,0.4);
 /* stained-glass lancets, warm glow, both sides */
 var nw=Math.max(3,Math.round(d/7)),i;
 var glassCols=[0x7a4a8a,0x3a6ea8,0xb85a3a,0x3a8a6e,0xc4a03a];
 for(i=0;i<nw;i++){var wz=-d/2+(i+0.5)*d/nw;
  var gc=glassCols[Math.floor(hash(name+i)*5)%5];
  [-1,1].forEach(function(s){
   B.box(0xe8e2d2,s*(w/2+0.06),h*0.55,wz,0.14,h*0.52,1.7);
   B.box(gc,s*(w/2+0.14),h*0.55,wz,0.1,h*0.46,1.35,0,0,0,0x332211);});}
 /* entrance: steps, doors, sign board with the church's own name */
 B.box(0xb8b2a4,0,0.25,d/2+1.6,6,0.5,3.2);
 B.box(0x4a3423,-1.05,1.9,d/2+0.12,1.9,3.8,0.22);
 B.box(0x4a3423,1.05,1.9,d/2+0.12,1.9,3.8,0.22);
 if(dn==='catholic'||dn==='anglican'){ /* rose window */
  B.cyl(0xe8e2d2,0,h*0.78,d/2+0.14,1.9,1.9,0.18,18,0,Math.PI/2);
  B.cyl(0x7a4a8a,0,h*0.78,d/2+0.24,1.55,1.55,0.14,18,0,Math.PI/2,0,0x332244);}
 B.sign(name.toUpperCase(),0,4.6,d/2+0.35,Math.min(16,w*0.85),1.0,0,
  '#f4ecd8','#2c343a');
 /* towers by tradition, seeded height — each church its own */
 var th=h+rh+4+hash(name+'t')*7;
 if(dn==='catholic'&&from>=1945){ /* postwar modern Catholic: campanile + cross, no twin towers */
  B.box(wall,w/2-2.4,th/2-3,d/2-2.4,4.2,th-6,4.2);
  B.box(0xf4ecd8,w/2-2.4,th-1.2,d/2-2.4,0.24,3.4,0.24);
  B.box(0xf4ecd8,w/2-2.4,th-0.6,d/2-2.4,1.9,0.24,0.24);
 }else if(dn==='catholic'){ /* twin towers, pre-1945 */
  [-1,1].forEach(function(s){
   B.box(wall,s*(w/2-2.2),th/2,d/2-2.2,4.6,th,4.6);
   B.cyl(roof,s*(w/2-2.2),th+3.4,d/2-2.2,0.15,3.4,6.8,4,Math.PI/4);
   B.box(0xf4ecd8,s*(w/2-2.2),th-2.4,d/2+0.15,1.1,2.6,0.14,0,0,0,0x554422);});
 }else if(dn==='orthodox'){ /* onion domes */
  var nd=1+Math.floor(hash(name+'d')*3);
  for(i=0;i<nd;i++){var dz=d/2-4-i*(d/Math.max(2,nd));
   B.cyl(wall,0,h+rh+1.6,dz,2.2,2.5,3.2,10);
   B.cyl(0xc4a03a,0,h+rh+4.6,dz,/greek|demetrios/i.test(name)?1.9:0.12,2.7,/greek|demetrios/i.test(name)?2.2:3.6,12,0,0,0,0x443311);
   B.box(0xf4ecd8,0,h+rh+6.9,dz,0.16,1.5,0.16);
   B.box(0xf4ecd8,0,h+rh+7.15,dz,0.95,0.16,0.16);}
 }else if(dn==='lds'){ /* meetinghouse spire */
  B.box(wall,w/2-3,th/2-2,d/2-3,4,th-4,4);
  B.cyl(0xf2efe6,w/2-3,th+1.6,d/2-3,0.1,1.7,5.2,8);
 }else if(modern){ /* low cross / slim spire, restrained */
  if(hash(name+'x')>0.35){
   B.box(0xf4ecd8,0,h+rh+2.6,d/2-1,0.3,5.2,0.3);
   B.box(0xf4ecd8,0,h+rh+3.6,d/2-1,2.4,0.3,0.3);}
 }else{ /* single steeple, corner or centre by seed */
  var tx=hash(name+'c')>0.5?w/2-2.6:0;
  B.box(wall,tx,th/2,d/2-2.6,5.2,th,5.2);
  B.box(0xe8e2d2,tx,th-3.2,d/2+0.1,1.5,3.2,0.16,0,0,0,0x554422);
  B.cyl(roof,tx,th+3.8,d/2-2.6,0.12,3.9,7.6,4,Math.PI/4);
  B.box(0xf4ecd8,tx,th+8.2,d/2-2.6,0.16,1.6,0.16);
  B.box(0xf4ecd8,tx,th+8.5,d/2-2.6,1.05,0.16,0.16);}
 /* seeded buttresses + entry canopy: no two alike */
 var nb2=2+Math.floor(hash(name+'but')*4);
 for(i=0;i<nb2;i++){var bz=-d/2+(i+0.5)*d/nb2;
  [-1,1].forEach(function(s){
   B.box(wall,s*(w/2+0.45),h*0.32,bz,0.9,h*0.64,1.1);});}
 if(hash(name+'can')>0.4)B.box(roof,0,4.35,d/2+1.5,7,0.25,3.2,0,0.22);
 if(/dunlop/i.test(name)){B.box(0x9fc4d4,0,h*0.62,d/2+0.18,w*0.5,h*0.75,0.16,0,0,0,0x33444c);}
 /* hall / expansion wing, later eras */
 if(year>=1960&&hash(name+'wing')>0.3){
  B.box(wall,w/2+6,2.6,-d/4,12,5.2,d*0.5);
  B.box(roof,w/2+6,5.45,-d/4,12.6,0.35,d*0.52);}
 /* parking + walk, modern */
 if(year>=1950){
  B.box(0x8f8c84,-w/2-9,0.06,0,16,0.12,d*0.8);
  B.box(0xc9c0ac,0,0.08,d/2+5,3.4,0.14,7);}
 var g=new THREE.Group();g.name='church-'+name;
 g.userData={name:name,denom:dn,from:from,tris:B.build(g)};
 return g;}

/* ---------- schools, unique per building (priority slice) ---------- */
var SCHOOLS=[['London Road School',4102,2292,34,24,7,0],
 ['Grant School',800,5459,30,22,7,0],
 ['Virtual Learning Academy',-2490,5319,26,20,6,0],
 ['Trinity School',1298,3607,28,22,8,1871],
 ['Adventist School',-2598,3114,24,18,6,0],
 ['Jefferson School',1343,1293,30,22,7,0],
 ['Krafft School',-1216,-2719,32,24,7,0],
 ['St. Mary/McCormick Catholic Academy',1050,-900,30,24,7,1950]];
function buildSchool(rec,year){
 var name=rec[0],from=rec[6]||1935;if(year<from)return null;
 var w=rec[3],d=rec[4],h=rec[5],B=new Batch();
 var wall=pick(name+'wall',[0x8a4a3a,0xa05a38,0xc2a878,0x9a6a52,0xb8a888]);
 var trim=pick(name+'trim',[0xe8e2d2,0xd8cbb0,0xf2efe6]);
 B.box(wall,0,h/2,0,w,h,d);
 B.box(0x4c4a46,0,h+0.25,0,w+1,0.5,d+1);
 if(year<1960){B.box(0x5c4a3a,0,h+1.6,0,w*0.7,0.3,d*0.8,0,0.35);
  B.box(0x5c4a3a,0,h+1.6,0,w*0.7,0.3,d*0.8,0,-0.35);
  B.cyl(trim,0,h+3.4,0,0.9,1.2,2.6,8); /* cupola/bell */
  B.cyl(0x4c4a46,0,h+5.2,0,0.1,1.5,1.8,8);}
 /* classroom window bands, both long sides */
 var nw=Math.max(4,Math.round(w/5)),i;
 for(i=0;i<nw;i++){var wx=-w/2+(i+0.5)*w/nw;
  [-1,1].forEach(function(sd){
   B.box(trim,wx,h*0.58,sd*(d/2+0.07),3.0,h*0.5,0.14);
   B.box(0x9fc4d4,wx,h*0.58,sd*(d/2+0.15),2.6,h*0.44,0.1,0,0,0,0x2c3a44);});}
 /* entrance portico + steps + name */
 B.box(trim,0,h*0.62,d/2+1.2,8,0.4,3.4);
 [-3.4,3.4].forEach(function(cx){B.cyl(trim,cx,h*0.3,d/2+2.4,0.32,0.32,h*0.6,10);});
 B.box(0x4a3423,0,1.9,d/2+0.15,3.4,3.8,0.24);
 B.box(0xb8b2a4,0,0.25,d/2+2.2,8,0.5,4.4);
 B.sign(name.toUpperCase(),0,h-0.7,d/2+0.3,Math.min(20,w*0.8),1.1,0,
  '#f4ecd8','#2c343a');
 /* gym/cafeteria wing + playground, postwar */
 if(year>=1950){B.box(wall,w/2+8,3.2,-2,16,6.4,d*0.85);
  B.box(0x4c4a46,w/2+8,6.65,-2,16.6,0.5,d*0.88);
  B.box(0x7a9a5a,-w/2-11,0.07,0,20,0.14,d);
  B.cyl(0x8f979c,-w/2-11,2.2,-4,0.09,0.09,4.4,8);
  B.box(0xe8e2d2,-w/2-11,4.2,-4,1.8,1.2,0.12);
  B.cyl(0x8f979c,-w/2-8,1.6,5,0.08,0.08,3.2,8,0,0,0.5);
  B.cyl(0x8f979c,-w/2-14,1.6,5,0.08,0.08,3.2,8,0,0,-0.5);}
 /* flagpole */
 B.cyl(0xd8d4ca,6,4.5,d/2+7,0.09,0.09,9,8);
 var g=new THREE.Group();g.name='school-'+name;
 g.userData={name:name,from:from,tris:B.build(g)};return g;}
/* downtown historic district markers (deep priority districts) */
var DISTRICTS=[['HISTORIC DOWNTOWN PORT HURON',2100,2600],
 ['MILITARY STREET HISTORIC DISTRICT',2080,3300],
 ['DOWNTOWN SARNIA',3480,2950],['CHRISTINA STREET',3560,2750]];
function buildDistrict(rec,year){
 if(year<1980)return null;var B=new Batch();
 [-6,6].forEach(function(x){B.cyl(0x3a3f44,x,3.4,0,0.22,0.28,6.8,10);
  B.cyl(0xffe2a8,x,7.1,0,0.42,0.42,0.6,10,0,0,0,0x665522);});
 B.box(0x2c343a,0,6.2,0,13,1.5,0.35);
 B.sign(rec[0],0,6.2,0.25,12.4,1.3,0,'#f4ecd8','#2c343a');
 B.sign(rec[0],0,6.2,-0.25,12.4,1.3,Math.PI,'#f4ecd8','#2c343a');
 var g=new THREE.Group();g.userData={name:rec[0],tris:B.build(g)};return g;}
function census(year){
 var gas=0,church=0,gt=0,ct=0;
 FUEL.concat(HERO_GAS).forEach(function(r){gt++;
  if(year>=1905)gas++;});
 CHURCH.forEach(function(r){if(SKIP[r[0]])return;ct++;
  if(year>=(r[6]||FLOOR[denom(r[0])]))church++;});
 return {gas:gas,gasTotal:gt,churches:church,churchTotal:ct};}
window.PHTMGasChurches={fuel:FUEL,heroGas:HERO_GAS,churches:CHURCH,
 buildGas:buildGas,buildChurch:buildChurch,schools:SCHOOLS,buildSchool:buildSchool,districts:DISTRICTS,buildDistrict:buildDistrict,brandAt:brandAt,
 denom:denom,census:census,skip:SKIP};
})();
