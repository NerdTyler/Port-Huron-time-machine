/* Port Huron Time Machine — flagpoles + era-accurate flags.
 * the maintainer 2026-12-24 10:07 EST: "Make sure flag poles are represented
 * too with accurate flags". Research: ../research-flags.md.
 * All flags original canvas drawings of public flags (no artwork
 * copied). US star count by year; Michigan 1837 white Brady /
 * 1865 blue two-sided / 1911 blue arms; Canada Union Jack /
 * Red Ensign (composite shield to 1921, green leaves 1922-57,
 * red leaves 1957-65) / maple leaf 1965; Ontario 1965; Sarnia
 * city flag post-1993 arms; POW/MIA 1972+; Franco-Ontarian 1975+.
 * Aamjiwnaang: no flag invented — documented gap, none placed. */
(function(global){
'use strict';
function usStars(y){
 if(y<1858)return 31; if(y<1859)return 32; if(y<1861)return 33;
 if(y<1863)return 34; if(y<1864)return 35; if(y<1867)return 36;
 if(y<1876)return 37; if(y<1889)return 38; if(y<1890)return 42;
 if(y<1896)return 44; if(y<1907)return 45; if(y<1912)return 46;
 if(y<1959)return 48; if(y<1960)return 49; return 50;}
function flagKind(role,year){
 switch(role){
  case 'us':return 'us'+usStars(year);
  case 'michigan':return year<1865?'michigan1837':'michigan';
  case 'canadaGov': /* Union Jack official on govt bldgs to 1945 */
   return year<1945?'unionjack':flagKind('canada',year);
  case 'canada':
   if(year<1870)return 'unionjack';
   if(year<1922)return 'redensign1868';
   if(year<1957)return 'redensign1921';
   if(year<1965)return 'redensign1957';
   return 'canada1965';
  case 'ontario':return year>=1965?'ontario':null;
  case 'sarnia':return year>=1993?'sarnia':null;
  case 'powmia':return year>=1972?'powmia':null;
  case 'franco':return year>=1975?'franco':null;
  default:return null;}}
/* ---- canvas flag drawings (original, simplified heraldry) ---- */
function star(q,x,y,r){q.beginPath();
 for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.42:r;
  var px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;
  i?q.lineTo(px,py):q.moveTo(px,py);}q.closePath();q.fill();}
function mapleLeaf(q,x,y,s,col){q.fillStyle=col;q.beginPath();
 var pts=[[0,-1],[.16,-.62],[.34,-.78],[.32,-.42],[.62,-.52],[.5,-.18],
  [.82,-.2],[.58,.08],[.78,.22],[.44,.3],[.5,.62],[.16,.42],[.1,.95],
  [-.1,.95],[-.16,.42],[-.5,.62],[-.44,.3],[-.78,.22],[-.58,.08],
  [-.82,-.2],[-.5,-.18],[-.62,-.52],[-.32,-.42],[-.34,-.78],[-.16,-.62]];
 pts.forEach(function(p,i){var px=x+p[0]*s,py=y+p[1]*s;
  i?q.lineTo(px,py):q.moveTo(px,py);});q.closePath();q.fill();}
function unionJack(q,x,y,w,h){q.save();q.beginPath();q.rect(x,y,w,h);q.clip();
 q.fillStyle='#012169';q.fillRect(x,y,w,h);
 q.strokeStyle='#fff';q.lineWidth=h*0.2;
 q.beginPath();q.moveTo(x,y);q.lineTo(x+w,y+h);
 q.moveTo(x+w,y);q.lineTo(x,y+h);q.stroke();
 q.strokeStyle='#C8102E';q.lineWidth=h*0.07;
 q.beginPath();q.moveTo(x,y);q.lineTo(x+w,y+h);
 q.moveTo(x+w,y);q.lineTo(x,y+h);q.stroke();
 q.fillStyle='#fff';q.fillRect(x+w/2-h*0.17,y,h*0.34,h);
 q.fillRect(x,y+h/2-h*0.17,w,h*0.34);
 q.fillStyle='#C8102E';q.fillRect(x+w/2-h*0.1,y,h*0.2,h);
 q.fillRect(x,y+h/2-h*0.1,w,h*0.2);q.restore();}
function shieldCanada(q,x,y,w,h,leafCol,composite){
 q.fillStyle='#f2c230';q.fillRect(x,y,w,h*0.72);
 q.fillStyle='#c8102e';q.fillRect(x,y,w/2,h*0.36);
 q.fillRect(x+w/2,y+h*0.36,w/2,h*0.36);
 q.fillStyle='#2a4d9b';q.fillRect(x+w/2,y,w/2,h*0.36);
 q.fillRect(x,y+h*0.36,w/2,h*0.36);
 q.fillStyle='#f2c230';
 /* lions/harp/fleur suggested by charges */
 [[.25,.18],[.75,.54]].forEach(function(p){star(q,x+p[0]*w,y+p[1]*h,h*0.09)});
 q.fillStyle='#fff';q.fillRect(x,y+h*0.72,w,h*0.28);
 if(composite){q.fillStyle='#2a7a3a';
  q.fillRect(x+w*0.15,y+h*0.76,w*0.2,h*0.18);
  q.fillStyle='#c8102e';q.fillRect(x+w*0.65,y+h*0.76,w*0.2,h*0.18);}
 mapleLeaf(q,x+w/2,y+h*0.86,h*0.13,leafCol);
 q.strokeStyle='#7a5a10';q.lineWidth=3;q.strokeRect(x,y,w,h);}
function drawFlag(kind){
 var cv=document.createElement('canvas');cv.width=384;cv.height=192;
 var q=cv.getContext('2d'),W=384,H=192,i,j;
 if(kind.indexOf('us')===0){var n=parseInt(kind.slice(2),10);
  for(i=0;i<13;i++){q.fillStyle=i%2?'#fff':'#b22234';
   q.fillRect(0,i*H/13,W,H/13+1);}
  q.fillStyle='#3c3b6e';q.fillRect(0,0,W*0.4,H*7/13);
  q.fillStyle='#fff';
  var rows=Math.ceil(Math.sqrt(n*0.55)),cols=Math.ceil(n/rows),done=0;
  for(i=0;i<rows&&done<n;i++)for(j=0;j<cols&&done<n;j++,done++)
   star(q,(j+0.5)*(W*0.4/cols),(i+0.5)*(H*7/13/rows),6.5);
 }else if(kind==='unionjack'){unionJack(q,0,0,W,H);
 }else if(kind.indexOf('redensign')===0){
  q.fillStyle='#c8102e';q.fillRect(0,0,W,H);
  unionJack(q,0,0,W/2,H/2);
  shieldCanada(q,W*0.62,H*0.24,W*0.24,H*0.52,
   kind==='redensign1957'?'#c8102e':'#2a7a3a',kind==='redensign1868');
 }else if(kind==='canada1965'){
  q.fillStyle='#fff';q.fillRect(0,0,W,H);
  q.fillStyle='#d80621';q.fillRect(0,0,W/4,H);q.fillRect(W*3/4,0,W/4,H);
  mapleLeaf(q,W/2,H/2,H*0.34,'#d80621');
 }else if(kind==='ontario'){
  q.fillStyle='#c8102e';q.fillRect(0,0,W,H);
  unionJack(q,0,0,W/2,H/2);
  var x=W*0.63,y=H*0.22,w=W*0.22,h=H*0.56;
  q.fillStyle='#006b3f';q.fillRect(x,y+h*0.3,w,h*0.7);
  q.fillStyle='#fff';q.fillRect(x,y,w,h*0.3);
  q.fillStyle='#c8102e';q.fillRect(x+w*0.42,y,w*0.16,h*0.3);
  q.fillRect(x,y+h*0.1,w,h*0.1);
  mapleLeaf(q,x+w*0.28,y+h*0.62,h*0.12,'#f2c230');
  mapleLeaf(q,x+w*0.72,y+h*0.62,h*0.12,'#f2c230');
  mapleLeaf(q,x+w/2,y+h*0.82,h*0.12,'#f2c230');
  q.strokeStyle='#7a5a10';q.lineWidth=3;q.strokeRect(x,y,w,h);
 }else if(kind==='michigan'||kind==='michigan1837'){
  q.fillStyle=kind==='michigan'?'#0a2a6b':'#f4efe2';q.fillRect(0,0,W,H);
  /* simplified state arms: shield, rising sun, lake, elk/moose, eagle */
  var cx=W/2;
  q.fillStyle='#7ab3d9';q.beginPath();
  q.moveTo(cx-52,58);q.lineTo(cx+52,58);q.lineTo(cx+52,118);
  q.quadraticCurveTo(cx,150,cx-52,118);q.closePath();q.fill();
  q.strokeStyle='#c9a227';q.lineWidth=4;q.stroke();
  q.fillStyle='#f2c230';q.beginPath();q.arc(cx,104,20,Math.PI,0);q.fill();
  q.fillStyle='#2a6a3a';q.fillRect(cx-52,104,104,18);
  q.fillStyle='#3a2a18'; /* man with raised hand, simplified */
  q.fillRect(cx-4,78,8,28);q.beginPath();q.arc(cx,72,6,0,7);q.fill();
  q.strokeStyle='#3a2a18';q.lineWidth=4;q.beginPath();
  q.moveTo(cx,84);q.lineTo(cx+16,66);q.moveTo(cx,86);q.lineTo(cx-14,100);
  q.stroke();
  q.fillStyle='#6b4a26'; /* elk (L) and moose (R) silhouettes */
  [[cx-104,1],[cx+104,-1]].forEach(function(s){
   q.save();q.translate(s[0],104);q.scale(s[1],1);
   q.fillRect(-26,-26,52,20);q.fillRect(20,-44,10,24);
   q.fillRect(-22,-6,6,30);q.fillRect(14,-6,6,30);
   q.strokeStyle='#6b4a26';q.lineWidth=3;q.beginPath();
   q.moveTo(26,-44);q.lineTo(38,-62);q.moveTo(26,-44);q.lineTo(14,-60);
   q.stroke();q.restore();});
  q.fillStyle='#5a4632'; /* eagle above */
  q.beginPath();q.ellipse(cx,34,34,10,0,0,7);q.fill();
  q.beginPath();q.arc(cx,26,8,0,7);q.fill();
  q.fillStyle='#e8dcc0';q.fillRect(cx-70,152,140,18);
  q.fillStyle='#222';q.font='bold 13px Georgia,serif';
  q.textAlign='center';q.fillText('SI QUAERIS PENINSULAM',cx,165);
  q.fillStyle='#c8102e';q.font='bold 12px Georgia,serif';
  q.fillText('TUEBOR',cx,52);
 }else if(kind==='sarnia'){
  q.fillStyle='#1a4d8f';q.fillRect(0,0,W,H);
  q.fillStyle='#fff';q.fillRect(W/4,0,W/2,H);
  var sx=W/2-52,sy=18,sw=104,sh=128;
  q.fillStyle='#f2c230';q.fillRect(sx,sy,sw,sh);
  q.strokeStyle='#1a4d8f';q.lineWidth=6;q.beginPath();
  for(i=0;i<=20;i++){var px=sx+i*sw/20,py=sy+sh*0.52+Math.sin(i*1.4)*5;
   i?q.lineTo(px,py):q.moveTo(px,py);}q.stroke();
  q.fillStyle='#6b4a26'; /* ship */
  q.fillRect(sx+12,sy+38,30,8);q.fillRect(sx+25,sy+8,3,32);
  q.fillStyle='#fff';q.beginPath();q.moveTo(sx+28,sy+10);
  q.lineTo(sx+44,sy+36);q.lineTo(sx+28,sy+36);q.closePath();q.fill();
  q.fillStyle='#c8102e'; /* wheat sheaf suggested */
  for(i=0;i<5;i++){q.save();q.translate(sx+78,sy+44);
   q.rotate((i-2)*0.22);q.fillRect(-2,-30,4,34);q.restore();}
  q.fillStyle='#111';q.beginPath();q.arc(W/2,sy+sh,34,Math.PI,0);q.fill();
  q.fillStyle='#fff';for(i=0;i<4;i++)q.fillRect(W/2-24+i*14,sy+sh-30,6,30);
  q.strokeStyle='#333';q.lineWidth=3;q.strokeRect(sx,sy,sw,sh);
  q.fillStyle='#fff';q.fillRect(W/2-84,156,168,22);
  q.fillStyle='#1a4d8f';q.font='bold 16px sans-serif';
  q.textAlign='center';q.fillText('SARNIA SEMPER',W/2,172);
 }else if(kind==='powmia'){
  q.fillStyle='#111';q.fillRect(0,0,W,H);
  q.fillStyle='#fff';q.beginPath();q.arc(W/2,74,52,0,7);q.fill();
  q.fillStyle='#111'; /* head silhouette + guard tower, simplified */
  q.beginPath();q.arc(W/2-8,66,17,0,7);q.fill();
  q.fillRect(W/2-30,84,46,30);
  q.fillRect(W/2+30,34,7,66);q.fillRect(W/2+22,26,24,12);
  q.strokeStyle='#111';q.lineWidth=3;q.beginPath();
  for(i=0;i<4;i++){q.moveTo(W/2+34,44+i*14);q.lineTo(W/2+52,38+i*14);}
  q.stroke();
  q.fillStyle='#fff';q.font='bold 30px sans-serif';q.textAlign='center';
  q.fillText('POW * MIA',W/2,162);
  q.font='13px sans-serif';
  q.fillText('YOU ARE NOT FORGOTTEN',W/2,182);
 }else if(kind==='franco'){
  q.fillStyle='#009444';q.fillRect(0,0,W/2,H);
  q.fillStyle='#fff';q.fillRect(W/2,0,W/2,H);
  q.fillStyle='#fff';q.font='110px serif';q.textAlign='center';
  q.fillText('\u269C',W/4,H*0.72); /* fleur-de-lis glyph */
  q.fillStyle='#009444'; /* trillium, three petals */
  for(i=0;i<3;i++){q.save();q.translate(W*3/4,H/2);
   q.rotate(i*2.094);q.beginPath();
   q.ellipse(0,-30,17,32,0,0,7);q.fill();q.restore();}
 }
 return cv;}
var texCache={},matCache={};
var timeUniform={value:0};
function flagMaterial(kind){
 if(matCache[kind])return matCache[kind];
 var tex=new THREE.CanvasTexture(drawFlag(kind));
 tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 var m=new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide});
 m.onBeforeCompile=function(sh){
  sh.uniforms.uFlagT=timeUniform;
  sh.vertexShader='uniform float uFlagT;\n'+sh.vertexShader.replace(
   '#include <begin_vertex>',
   '#include <begin_vertex>\n'+
   'float fw=uv.x;\n'+
   'transformed.z+=sin(uFlagT*3.2+uv.x*9.0+uv.y*3.0)*0.16*fw;\n'+
   'transformed.y+=sin(uFlagT*2.3+uv.x*6.0)*0.05*fw;');};
 matCache[kind]=m;return m;}
/* pole: tapered, finial ball (gilded civic / silver modern),
 * base collar; wood pole pre-1920 small sites, aluminium after */
function buildPoleSet(site,year){
 var g=new THREE.Group();g.name='flags:'+site.name;
 var flags=site.flags.map(function(r){return flagKind(r,year)})
  .filter(Boolean);
 if(!flags.length){g.userData.absent=true;return g;}
 var H=site.h||12,wood=year<1920&&H<13;
 var poleMat=new THREE.MeshLambertMaterial(
  {color:wood?0x8a6f4d:0xb9c0c7});
 var goldMat=new THREE.MeshLambertMaterial({color:0xc9a227});
 var baseMat=new THREE.MeshLambertMaterial({color:0x8f8a7d});
 flags.forEach(function(kind,i){
  var off=(i-(flags.length-1)/2)*(site.spacing||4.2);
  var pole=new THREE.Mesh(
   new THREE.CylinderGeometry(0.045,0.09,H,8),poleMat);
  pole.position.set(off,H/2,0);pole.castShadow=true;g.add(pole);
  var fin=new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),
   site.civic?goldMat:poleMat);
  fin.position.set(off,H+0.16,0);g.add(fin);
  var base=new THREE.Mesh(
   new THREE.CylinderGeometry(0.34,0.44,0.5,10),baseMat);
  base.position.set(off,0.25,0);g.add(base);
  var fw=Math.min(3.4,H*0.3),fh=fw/2;
  var half=(site.halfStaff&&kind==='powmia')?0.62:1;
  var cloth=new THREE.Mesh(
   new THREE.PlaneGeometry(fw,fh,14,7),flagMaterial(kind));
  cloth.position.set(off+fw/2+0.06,H*half-fh/2-0.25,0);
  cloth.castShadow=true;cloth.userData.noMerge=true;
  cloth.userData.flagKind=kind;g.add(cloth);});
 g.userData.flagKinds=flags;
 return g;}
/* Sites: coords corridor metres from index.json named / heroes
 * placements; offsets to lawns/plazas estimated. tier: A named
 * civic/memorial site, B school/park/fire/police generic pole. */
var SITES=[
 /* Port Huron / Fort Gratiot (west) */
 {name:'St. Clair County Courthouse',x:2365,z:2309,yearFrom:1873,h:15,civic:1,tier:'A',flags:['us','michigan']},
 {name:'McMorran Place / City Hall ground',x:1985,z:2331,yearFrom:1960,h:15,civic:1,tier:'A',flags:['us','michigan','powmia'],halfStaff:1},
 {name:'Federal Building 526 Water St',x:1952,z:2764,yearFrom:1877,h:14,civic:1,tier:'A',flags:['us']},
 {name:'Old post office 1300 Military',x:2130,z:2900,yearFrom:1959,yearTo:2010,h:12,tier:'B',flags:['us']},
 {name:'Port Huron Museum (Carnegie)',x:1885,z:3100,yearFrom:1904,h:12,tier:'B',flags:['us']},
 {name:'St. Clair County Main Library',x:2300,z:2427,yearFrom:1967,h:12,tier:'B',flags:['us','michigan']},
 {name:'SC4 campus',x:1760,z:2426,yearFrom:1957,h:13,tier:'B',flags:['us','michigan']},
 {name:'Fort Gratiot Light Station',x:2218,z:-700,yearFrom:1829,h:13,civic:1,tier:'A',flags:['us']},
 {name:'Edison Depot Museum',x:1930,z:151,yearFrom:1858,h:11,tier:'B',flags:['us']},
 {name:'Pine Grove Park Soldiers & Sailors',x:1984,z:1389,yearFrom:1893,h:16,civic:1,tier:'A',flags:['us','powmia'],halfStaff:1},
 {name:'Kiefer Park / Blue Water Maiden',x:2394,z:2087,yearFrom:1964,h:13,tier:'B',flags:['us']},
 {name:'Lakeside Park',x:1641,z:-2192,yearFrom:1910,h:12,tier:'B',flags:['us']},
 {name:'Lighthouse Park',x:2176,z:-822,yearFrom:1930,h:12,tier:'B',flags:['us']},
 {name:'Palmer Park',x:1843,z:-729,yearFrom:1912,h:12,tier:'B',flags:['us']},
 {name:'Optimist Park',x:1224,z:945,yearFrom:1950,h:11,tier:'B',flags:['us']},
 {name:'Sanborn Park',x:483,z:-1397,yearFrom:1950,h:11,tier:'B',flags:['us']},
 {name:'Lakeside Cemetery',x:1231,z:-2228,yearFrom:1877,h:13,tier:'A',flags:['us','powmia'],halfStaff:1},
 {name:'Mount Hope Cemetery',x:933,z:-2674,yearFrom:1860,h:12,tier:'B',flags:['us']},
 {name:'Woodlawn Cemetery',x:-2423,z:1993,yearFrom:1900,h:12,tier:'B',flags:['us']},
 {name:'Jefferson School',x:1343,z:1293,yearFrom:1920,h:11,tier:'B',flags:['us']},
 {name:'Trinity School',x:1298,z:3607,yearFrom:1920,h:11,tier:'B',flags:['us']},
 {name:'Grant School',x:800,z:5459,yearFrom:1950,h:11,tier:'B',flags:['us']},
 {name:'Krafft School',x:-1216,z:-2719,yearFrom:1960,h:11,tier:'B',flags:['us']},
 {name:'Blue Water Bridge plaza US',x:2152,z:154,yearFrom:1938,h:18,civic:1,tier:'A',flags:['us','michigan']},
 {name:'Huron Lightship berth',x:1912,z:1161,yearFrom:1972,h:12,tier:'B',flags:['us']},
 /* Sarnia / Point Edward (east) */
 {name:'Sarnia City Hall',x:3560,z:2779,yearFrom:1965,h:15,civic:1,tier:'A',flags:['canadaGov','ontario','sarnia']},
 {name:'Veterans Park cenotaph Sarnia',x:3520,z:3363,yearFrom:1921,h:15,civic:1,tier:'A',flags:['canada']},
 {name:'Royal Canadian Legion Hall Sarnia',x:3548,z:2690,yearFrom:1946,h:12,tier:'A',flags:['canada']},
 {name:'Sarnia flag court Lochiel St',x:3500,z:2900,yearFrom:2016,h:12,tier:'A',flags:['canada','franco']},
 {name:'Lambton County Library Sarnia',x:3459,z:3336,yearFrom:1960,h:12,tier:'B',flags:['canada']},
 {name:'Sarnia Police',x:4009,z:1682,yearFrom:1970,h:12,tier:'B',flags:['canada','ontario']},
 {name:'Sarnia Fire Station 1',x:5219,z:2816,yearFrom:1960,h:12,tier:'B',flags:['canada']},
 {name:'Sarnia Fire Station 3',x:5001,z:331,yearFrom:1970,h:12,tier:'B',flags:['canada']},
 {name:'Sarnia Fire Station 4',x:7734,z:3223,yearFrom:1980,h:12,tier:'B',flags:['canada']},
 {name:'Point Edward Fire Department',x:2961,z:205,yearFrom:1950,h:11,tier:'B',flags:['canada']},
 {name:'Point Edward Police Department',x:2979,z:263,yearFrom:1950,h:11,tier:'B',flags:['canada']},
 {name:'Point Edward cenotaph',x:3050,z:330,yearFrom:1922,h:13,civic:1,tier:'A',flags:['canada']},
 {name:'Bridgeview Public School',x:3259,z:427,yearFrom:1950,h:11,tier:'B',flags:['canada']},
 {name:'London Road School',x:4102,z:2292,yearFrom:1950,h:11,tier:'B',flags:['canada']},
 {name:'Canatara Park',x:3808,z:-372,yearFrom:1933,h:13,tier:'B',flags:['canada']},
 {name:'Germain Park',x:5458,z:2730,yearFrom:1954,h:12,tier:'B',flags:['canada']},
 {name:'Centennial Park Sarnia',x:3484,z:1865,yearFrom:1967,h:13,tier:'B',flags:['canada','ontario']},
 {name:'Norm Perry Park',x:4227,z:1486,yearFrom:1924,h:12,tier:'B',flags:['canada']},
 {name:'Tecumseh Park',x:4847,z:4172,yearFrom:1950,h:11,tier:'B',flags:['canada']},
 {name:'Lakeview Cemetery Sarnia',x:5255,z:383,yearFrom:1879,h:13,tier:'A',flags:['canada']},
 {name:'Blue Water Bridge plaza CA',x:3091,z:587,yearFrom:1938,h:18,civic:1,tier:'A',flags:['canadaGov','ontario']},
 {name:'Lawrence House',x:3355,z:3349,yearFrom:1892,h:11,tier:'B',flags:['canada']},
 {name:'Imperial Theatre Sarnia',x:3570,z:3051,yearFrom:1936,h:12,tier:'B',flags:['canada']}];
function build(year,groundY){
 var root=new THREE.Group();root.name='flags';
 var counts={sites:0,poles:0,byKind:{}};
 SITES.forEach(function(s){
  if(year<s.yearFrom||(s.yearTo&&year>=s.yearTo))return;
  var g=buildPoleSet(s,year);
  if(g.userData.absent)return;
  g.position.set(s.x,Math.max(groundY(s.x,s.z),0),s.z);
  g.rotation.y=s.x>2900?-0.5:0.5; /* flags stream off-river-ish */
  root.add(g);counts.sites++;
  counts.poles+=g.userData.flagKinds.length;
  g.userData.flagKinds.forEach(function(k){
   counts.byKind[k]=(counts.byKind[k]||0)+1;});});
 root.userData.counts=counts;return root;}
global.PHTMFlags={build:build,sites:SITES,flagKind:flagKind,
 usStars:usStars,drawFlag:drawFlag,
 tick:function(t){timeUniform.value=t;}};
})(typeof window!=='undefined'?window:globalThis);
