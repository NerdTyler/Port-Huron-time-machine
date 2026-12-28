/* Port Huron Time Machine — public buildings textured + era expansion.
 * the maintainer 2026-12-25 12:28 EST: "lets try to make as many public
 * buildings textured as much as we can to real life, and have it
 * look as it did in the appropriate eras like with the highschool
 * and other buildings slowly expanding"
 * Research: ../research-public-buildings-ph.md,
 * ../research-public-buildings-sarnia.md (Wikipedia + cited
 * sources followed; conflicts flagged there, not resolved here).
 * Original procedural canvas textures (brick courses, limestone,
 * marble, glass curtain, pebble aggregate, Wawanosh brick) and
 * original massing; plain-text signage, no logos/imagery shipped.
 * Phase years documented/bracketed per research; massing layout
 * within each site estimated from present footprints. Construction
 * tie-in: a phase renders at partial height in its first year. */
(function(){
'use strict';
/* ---- procedural textures ---- */
var texCache={};
function makeTex(mat,win){
 var key=mat+'|'+win;if(texCache[key])return texCache[key];
 var cv=document.createElement('canvas');cv.width=cv.height=256;
 var g=cv.getContext('2d');
 var base={redbrick:'#8a4f3d',buffbrick:'#c2a878',wawanosh:'#d8c49a',
  limestone:'#d9d2bd',marble:'#eceae2',granite:'#5a5e63',
  glassblue:'#3d6a8a',pebble:'#9a7d63',concrete:'#b5b2aa',
  stonechurch:'#a89a82',whitebrick:'#e3ddcf',orangbrick:'#a05a38',
  panel:'#c8c4b8'}[mat]||'#b0a894';
 g.fillStyle=base;g.fillRect(0,0,256,256);
 /* masonry courses */
 if(/brick|wawanosh/.test(mat)){
  g.strokeStyle='rgba(60,40,30,0.35)';g.lineWidth=1;
  for(var y=0;y<256;y+=10){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();
   for(var x=((y/10)%2)*16;x<256;x+=32){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+10);g.stroke();}}
  for(var i=0;i<500;i++){g.fillStyle='rgba('+(Math.random()<0.5?'0,0,0':'255,240,220')+',0.06)';
   g.fillRect(Math.random()*256,Math.random()*256,14,8);}
 }else if(mat==='limestone'||mat==='stonechurch'){
  g.strokeStyle='rgba(90,80,60,0.4)';
  for(var y2=0;y2<256;y2+=42){g.beginPath();g.moveTo(0,y2);g.lineTo(256,y2);g.stroke();
   for(var x2=((y2/42)%2)*42;x2<256;x2+=84){g.beginPath();g.moveTo(x2,y2);g.lineTo(x2,y2+42);g.stroke();}}
 }else if(mat==='pebble'){
  for(var j=0;j<2600;j++){g.fillStyle=['#8a6d52','#b08d68','#6e5844','#c4a37e'][j%4];
   g.fillRect(Math.random()*256,Math.random()*256,3,3);}
 }else if(mat==='marble'||mat==='granite'){
  g.strokeStyle='rgba(120,120,130,0.25)';
  for(var k=0;k<26;k++){g.beginPath();var sx=Math.random()*256;
   g.moveTo(sx,0);g.lineTo(sx+30-Math.random()*60,256);g.stroke();}
  g.strokeStyle='rgba(80,80,90,0.5)';
  for(var y3=0;y3<256;y3+=64){g.beginPath();g.moveTo(0,y3);g.lineTo(256,y3);g.stroke();}
 }
 /* windows */
 var glass='#2e4453',glassL='#7fa8bc';
 function winRect(x,y,w,h,arch){
  g.fillStyle='#e8e2d2';g.fillRect(x-2,y-2,w+4,h+4);
  g.fillStyle=glass;g.fillRect(x,y,w,h);
  g.fillStyle=glassL;g.globalAlpha=0.55;g.fillRect(x,y,w,h*0.35);g.globalAlpha=1;
  g.strokeStyle='rgba(230,225,210,0.8)';g.lineWidth=1;
  g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.stroke();
  if(arch){g.fillStyle=glass;g.beginPath();g.arc(x+w/2,y,w/2,Math.PI,0);g.fill();}
 }
 if(win==='punched'){for(var r=0;r<3;r++)for(var c=0;c<4;c++)
  winRect(22+c*60,26+r*78,30,48);}
 else if(win==='ribbon'){for(var r2=0;r2<3;r2++){
  g.fillStyle=glass;g.fillRect(10,30+r2*78,236,34);
  g.fillStyle=glassL;g.globalAlpha=0.5;g.fillRect(10,30+r2*78,236,12);g.globalAlpha=1;
  g.strokeStyle='rgba(230,225,210,0.85)';
  for(var c2=0;c2<=8;c2++){g.beginPath();g.moveTo(10+c2*29.5,30+r2*78);
   g.lineTo(10+c2*29.5,64+r2*78);g.stroke();}}}
 else if(win==='curtain'){g.fillStyle=glass;g.fillRect(6,6,244,244);
  g.fillStyle=glassL;g.globalAlpha=0.45;
  for(var c3=0;c3<6;c3++)g.fillRect(6+c3*41,6,20,244);g.globalAlpha=1;
  g.strokeStyle='rgba(220,225,230,0.9)';g.lineWidth=2;
  for(var c4=0;c4<=6;c4++){g.beginPath();g.moveTo(6+c4*41,0);g.lineTo(6+c4*41,256);g.stroke();}
  for(var r3=0;r3<=4;r3++){g.beginPath();g.moveTo(0,6+r3*61);g.lineTo(256,6+r3*61);g.stroke();}}
 else if(win==='lancet'){for(var c5=0;c5<3;c5++)winRect(34+c5*78,52,34,150,true);}
 else if(win==='bay'){for(var r4=0;r4<2;r4++)for(var c6=0;c6<3;c6++)
  winRect(30+c6*76,36+r4*110,42,72);}
 else if(win==='bays-door'){for(var c7=0;c7<3;c7++){
  g.fillStyle='#7a2e26';g.fillRect(18+c7*80,120,58,128);
  g.strokeStyle='rgba(240,230,215,0.7)';
  for(var yy=120;yy<248;yy+=16){g.beginPath();g.moveTo(18+c7*80,yy);
   g.lineTo(76+c7*80,yy);g.stroke();}
  winRect(28+c7*80,36,38,44);}}
 var tex=new THREE.CanvasTexture(cv);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 texCache[key]=tex;return tex;
}
function phaseMesh(p,year){
 var from=p[0],to=p[1],dx=p[2],dz=p[3],w=p[4],d=p[5],h=p[6],mat=p[7],win=p[8];
 if(year<from||(to&&year>=to))return null;
 var frac=(year===from)?0.62:1; /* construction state, first year */
 var tex=makeTex(mat,win).clone();tex.needsUpdate=true;
 tex.repeat.set(Math.max(1,Math.round(w/14)),Math.max(1,Math.round(h/11)));
 var roof=new THREE.MeshLambertMaterial({color:0x4c4a46});
 var wall=new THREE.MeshLambertMaterial({map:tex});
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h*frac,d),
  [wall,wall,roof,roof,wall,wall]);
 m.position.set(dx,h*frac/2,dz);
 return m;
}
function signMesh(text,w,fg,bg){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=96;
 var g=cv.getContext('2d');g.fillStyle=bg||'#2c343a';g.fillRect(0,0,1024,96);
 g.fillStyle=fg||'#f2ead6';g.textAlign='center';g.textBaseline='middle';
 var fs=56;g.font='bold '+fs+'px Georgia, serif';
 while(g.measureText(text).width>980&&fs>18){fs-=4;g.font='bold '+fs+'px Georgia, serif';}
 g.fillText(text,512,50);
 var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 return new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/1024),
  new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
}
/* phases: [from,to,dx,dz,w,d,h,material,windows,label,confidence] */
var BUILDINGS=[
 /* ---- Port Huron ---- */
 {key:'phhs',name:'Port Huron High School',addr:'2215 Court St',x:-70,z:3136,rot:0,
  names:[[1957,'PORT HURON HIGH SCHOOL']],
  phases:[[1957,0,0,0,150,55,7,'redbrick','ribbon','1957 one-storey school, 50 classrooms, 45 acres','documented'],
   [1992,0,95,10,55,45,7,'redbrick','ribbon','1991-92 enlargement: +10 rooms, band/vocal, cafeteria, media centre','documented'],
   [2005,0,-95,5,45,40,11,'buffbrick','curtain','2005 performing arts centre (2002 bond)','documented']]},
 {key:'phhs-old',name:'Old PHHS / SC4 Main',addr:'323 Erie St',x:1828,z:2431,rot:0,
  names:[[1908,'PORT HURON HIGH SCHOOL'],[1957,'ST. CLAIR COUNTY COMMUNITY COLLEGE']],
  phases:[[1870,1873,0,0,40,25,14,'redbrick','punched','1870 Erie St school, burned 1873','documented'],
   [1874,1906,0,0,45,28,18,'redbrick','punched','1874 five-storey brick, burned 1906','documented'],
   [1908,0,0,0,70,35,14,'redbrick','punched','1908 school, now SC4 Main','documented'],
   [1925,0,55,0,35,30,10,'redbrick','bay','1925 addition + Civic Auditorium gym','documented']]},
 {key:'northern-ph',name:'Port Huron Northern HS',addr:'1799 Krafft Rd',x:421,z:-2706,rot:0,
  names:[[1965,'PORT HURON NORTHERN HIGH SCHOOL']],
  phases:[[1965,0,0,0,140,60,8,'buffbrick','ribbon','opened Jan/Feb 1965 (conflict flagged)','documented'],
   [2005,0,95,0,45,40,11,'buffbrick','curtain','2005 performing arts centre, twin of PHHS','documented'],
   [2018,0,-90,0,40,35,8,'panel','curtain','STEAM addition/entry rework c.2017-20','bracketed']]},
 {key:'courthouse',name:'St. Clair County Courthouse',addr:'201 McMorran Blvd',x:2342,z:2330,rot:0,
  names:[[1954,'ST. CLAIR COUNTY COURTHOUSE']],
  phases:[[1954,1980,0,0,60,30,9,'buffbrick','punched','1953-54 two-storey buff brick/limestone','documented'],
   [1982,0,0,0,85,34,13,'buffbrick','punched','1980-82 third storey + east/west wings','documented']]},
 {key:'moc',name:'Municipal Office Center',addr:'100 McMorran Blvd',x:2450,z:2352,rot:0,
  names:[[1978,'MUNICIPAL OFFICE CENTER']],
  phases:[[1978,0,0,0,55,40,22,'marble','curtain','1975-78 white Georgia marble + reflective glass cube, police ground floor','documented']]},
 {key:'county-admin',name:'County Administration',addr:'200 Grand River Ave',x:2279,z:2590,rot:0,
  names:[[1998,'ST. CLAIR COUNTY ADMINISTRATION']],
  phases:[[1998,0,0,0,50,32,12,'buffbrick','punched','1996-98 county admin building','bracketed']]},
 {key:'federal',name:'Federal Building',addr:'526 Water St',x:1970,z:2750,rot:0,
  names:[[1877,'UNITED STATES CUSTOM HOUSE AND POST OFFICE'],[1960,'FEDERAL BUILDING']],
  phases:[[1877,0,0,0,42,26,15,'limestone','bay','1873-77 Berea sandstone/limestone, copper mansard cupola','documented'],
   [1933,0,0,22,38,16,12,'limestone','punched','1932-33 rear addition','documented']]},
 {key:'carnegie-ph',name:'Carnegie Library / Port Huron Museum',addr:'1115 6th St',x:1924,z:3095,rot:0,
  names:[[1904,'CARNEGIE LIBRARY'],[1968,'PORT HURON MUSEUM']],
  phases:[[1904,0,0,0,34,24,11,'limestone','bay','Beaux-Arts Indiana limestone, opened 1904','documented'],
   [1988,0,0,20,28,14,7,'limestone','punched','1988 rear addition','documented']]},
 {key:'main-library',name:'St. Clair County Main Library',addr:'210 McMorran Blvd',x:2319,z:2401,rot:0,
  names:[[1967,'ST. CLAIR COUNTY LIBRARY']],
  phases:[[1967,0,0,0,48,34,11,'redbrick','ribbon','opened Nov 1967, three-storey mid-century brick','documented']]},
 {key:'mcmorran',name:'McMorran Place',addr:'701 McMorran Blvd',x:1920,z:2374,rot:0,
  names:[[1960,'McMORRAN PLACE']],
  phases:[[1960,0,0,0,85,60,16,'orangbrick','punched','opened 1960, Alden Dow, limestone memorial wall','documented'],
   [1964,0,70,10,50,45,11,'orangbrick','punched','1964 junior arena','documented'],
   [1965,0,-60,-15,14,14,46,'concrete','ribbon','1965 150-ft octagonal tower (absent 1960-64)','documented'],
   [2016,0,70,55,45,35,10,'panel','curtain','SC4 Fieldhouse 2016 (pavilion site)','documented']]},
 {key:'fire1-ph',name:'Fire Station No. 1',addr:'1400 10th St',x:1400,z:3400,rot:0,
  names:[[1960,'CENTRAL FIRE STATION'],[2024,'FIRE STATION NO. 1']],
  phases:[[1960,2024,-181,40,36,26,8,'redbrick','bays-door','Central 515 River 1960 (brewery footings), replaced 2024','documented; position estimated'],
   [2024,0,0,0,60,34,9,'redbrick','bays-door','Station No. 1, six-bay drive-through, 2024','documented; position estimated']]},
 {key:'grace',name:'Grace Episcopal Church',addr:'1213 6th St',x:1900,z:3020,rot:0,
  names:[[1891,'GRACE EPISCOPAL CHURCH']],
  phases:[[1891,0,0,0,26,42,16,'stonechurch','lancet','1889-91 stone Gothic, tower, slate roof','documented; position estimated'],
   [1911,0,22,8,16,24,9,'stonechurch','lancet','1909-11 chapel','documented']]},
 {key:'stjoseph-ph',name:'St. Joseph Catholic Church',addr:'1707 Military St',x:2033,z:3757,rot:0,
  names:[[1923,'ST. JOSEPH CHURCH']],
  phases:[[1923,0,0,0,30,48,18,'redbrick','lancet','1922-23 Romanesque red brick, twin towers, rose window','documented']]},
 /* ---- Sarnia / Point Edward ---- */
 {key:'scits',name:'SCITS',addr:'275 Wellington St, Sarnia',x:3940,z:3569,rot:0,
  names:[[1922,'SARNIA COLLEGIATE INSTITUTE AND TECHNICAL SCHOOL'],[2016,'SCITS (CLOSED)']],
  phases:[[1922,0,0,0,85,40,15,'redbrick','punched','1922 Collegiate Gothic','documented'],
   [1965,0,65,15,50,35,10,'buffbrick','ribbon','1960s additions','bracketed']]},
 {key:'northern-sarnia',name:'Northern Collegiate',addr:'40 Michigan Ave, Sarnia',x:5382,z:222,rot:0,
  names:[[1957,'NORTHERN COLLEGIATE INSTITUTE']],
  phases:[[1957,0,0,0,120,50,9,'buffbrick','ribbon','moved in 8 Mar 1957, fields before','documented; position estimated'],
   [1959,0,80,0,40,35,9,'buffbrick','ribbon','eight-room addition 1959','documented'],
   [1960,0,-80,0,32,35,9,'buffbrick','ribbon','three-room addition 1960','documented']]},
 {key:'great-lakes',name:'Great Lakes Secondary',addr:'340 Murphy Rd, Sarnia',x:6895,z:3710,rot:0,
  names:[[1961,'ST. CLAIR SECONDARY SCHOOL'],[2016,'GREAT LAKES SECONDARY SCHOOL']],
  phases:[[1961,0,0,0,110,50,8,'buffbrick','ribbon','opened 1961','documented'],
   [1968,0,75,10,45,35,8,'buffbrick','punched','additions 1962/1968','documented'],
   [1982,0,-75,10,45,35,8,'panel','punched','additions 1972/1982','documented'],
   [2002,0,0,55,70,30,8,'panel','ribbon','additions 1990/2002/2007','documented']]},
 {key:'stpat-east',name:"St. Patrick's / Sarnia Central (demolished)",addr:'281 East St N, Sarnia',x:5086,z:2613,rot:0,
  names:[[1955,'SARNIA CENTRAL COLLEGIATE'],[1985,"ST. PATRICK'S CATHOLIC HIGH SCHOOL"]],
  phases:[[1955,2017,0,0,100,45,10,'buffbrick','ribbon','Central 1955, St Pat 1984/85/86 (conflict), demolished by 2017','documented; move year conflict']]},
 {key:'sarnia-cityhall',name:'Sarnia City Hall',addr:'255 Christina St N',x:3516,z:2779,rot:0,
  names:[[1965,'SARNIA CITY HALL']],
  phases:[[1965,0,0,0,52,34,16,'limestone','punched','opened 7 May 1965, Queenston limestone + granite plinth/plaza','documented']]},
 {key:'lambton-justice',name:'Lambton Justice Complex',addr:'700 Christina St N',x:4490,z:1153,rot:0,
  names:[[1961,'LAMBTON COUNTY BUILDING']],
  phases:[[1961,0,0,0,65,36,13,'limestone','punched','1961 basket-weave limestone, dark granite, barrel-vault admin','documented']]},
 {key:'cullen',name:'Government of Canada Building',addr:'105 Christina St S',x:3384,z:3269,rot:0,
  names:[[1960,'GOVERNMENT OF CANADA BUILDING'],[2018,'JACK CULLEN BUILDING']],
  phases:[[1960,0,0,0,46,30,14,'glassblue','curtain','1956-60 blue porcelain-enamel + black granite, postal function','documented']]},
 {key:'sarnia-library',name:'Sarnia Library',addr:'124 Christina St S',x:3461,z:3363,rot:0,
  names:[[1961,'SARNIA PUBLIC LIBRARY']],
  phases:[[1961,0,0,18,44,26,8,'pebble','ribbon','1959 south block, opened 1961, brown pebble diamond, copper roofline','documented'],
   [1969,0,0,-18,44,26,8,'pebble','ribbon','1969 north block','documented']]},
 {key:'sarnia-police',name:'Sarnia Police HQ',addr:'555 Christina St N',x:3998,z:1703,rot:0,
  names:[[1987,'SARNIA POLICE SERVICE']],
  phases:[[1987,0,0,0,55,36,11,'concrete','punched','1986/87 angled cast concrete HQ','documented']]},
 {key:'lambton-college',name:'Lambton College',addr:'1457 London Rd',x:8387,z:2705,rot:0,
  names:[[1966,'LAMBTON COLLEGE']],
  phases:[[1966,0,0,0,120,55,12,'concrete','ribbon','opened 1966, brutalist campus, cornerstone 1970','documented'],
   [2019,0,85,-20,40,35,20,'glassblue','curtain','2018-19 glass tower / health centre','documented']]},
 {key:'pasa',name:'Progressive Auto Sales Arena',addr:'1455 London Rd',x:8333,z:2514,rot:0,
  names:[[1998,'SARNIA SPORTS AND ENTERTAINMENT CENTRE'],[2009,'RBC CENTRE'],[2015,'SARNIA SPORTS AND ENTERTAINMENT CENTRE'],[2016,'PROGRESSIVE AUTO SALES ARENA']],
  phases:[[1998,0,0,0,95,70,17,'panel','curtain','opened 7 Sept 1998, signage eras follow naming rights','documented']]},
 {key:'olm',name:'Our Lady of Mercy Church',addr:'390 Christina St N',x:3802,z:2315,rot:0,
  names:[[1880,'OUR LADY OF MERCY CHURCH']],
  phases:[[1880,0,0,0,28,52,20,'wawanosh','lancet','1878-80 Wawanosh/white brick, Ohio sandstone, 168-ft slate spire, cleaned 2009','documented']]},
 {key:'standrews',name:"St. Andrew's Presbyterian",addr:'261 Christina St N',x:3561,z:2733,rot:0,
  names:[[1867,"ST. ANDREW'S PRESBYTERIAN CHURCH"]],
  phases:[[1867,0,0,0,24,40,15,'wawanosh','lancet','1867, oldest surviving Sarnia church','documented']]},
 {key:'central-united',name:'Central United Church',addr:'220 George St',x:3833,z:2794,rot:0,
  names:[[1883,'CENTRAL UNITED CHURCH'],[2020,'CENTRAL UNITED CHURCH (CLOSED)']],
  phases:[[1883,0,0,0,30,38,15,'wawanosh','lancet','1882/83, rare non-nave plan, closed 2020','documented']]},
 {key:'bridgeview',name:'Bridgeview Public School',addr:'205 Albert St, Point Edward',x:3259,z:427,rot:0,
  names:[[1949,'BRIDGEVIEW PUBLIC SCHOOL']],
  phases:[[1949,0,0,0,70,35,7,'buffbrick','ribbon','c.1949 Point Edward school (date bracketed)','bracketed']]}
];
function nameAt(b,year){var n=null;for(var i=0;i<b.names.length;i++)
 if(year>=b.names[i][0])n=b.names[i][1];return n;}
function buildExterior(b,year){
 if(b.key==='moc'||b.key==='sarnia-cityhall')return null; /* bespoke city-hall.js */
 var g=new THREE.Group(),any=false,maxH=0,maxW=0;
 for(var i=0;i<b.phases.length;i++){var m=phaseMesh(b.phases[i],year);
  if(m){g.add(m);any=true;maxH=Math.max(maxH,b.phases[i][6]);
   maxW=Math.max(maxW,b.phases[i][4]);}}
 if(!any)return null;
 /* image-based deepening: entrance portico, steps, cornice band,
    flagpole — seeded per building, era from first phase */
 var hsh=0;for(var hi=0;hi<b.key.length;hi++)hsh=(Math.imul(hsh,31)+b.key.charCodeAt(hi))>>>0;
 var stone=new THREE.MeshLambertMaterial({color:0xd9d2bd});
 var dark=new THREE.MeshLambertMaterial({color:0x3a3f44});
 function bx(mat,x,y,z,w2,h2,d2){var m=new THREE.Mesh(
  new THREE.BoxGeometry(w2,h2,d2),mat);m.position.set(x,y,z);g.add(m);}
 bx(stone,0,Math.max(4.2,maxH*0.66),maxW*0.28,Math.min(30,maxW*0.5),0.7,1.2);
 bx(stone,0,0.35,maxW*0.30,Math.min(24,maxW*0.42),0.7,5);
 bx(dark,0,2.1,maxW*0.30,4.2,4.2,0.5);
 if(hsh%3!==0){bx(stone,-Math.min(11,maxW*0.2),2.6,maxW*0.30+2.2,0.9,5.2,0.9);
  bx(stone,Math.min(11,maxW*0.2),2.6,maxW*0.30+2.2,0.9,5.2,0.9);
  bx(stone,0,5.45,maxW*0.30+2.2,Math.min(26,maxW*0.48),0.6,3.4);}
 var pole=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,10,8),dark);
 pole.position.set(Math.min(18,maxW*0.36),5,maxW*0.30+6);g.add(pole);
 var nm=nameAt(b,year);
 if(nm){var s=signMesh(nm,Math.min(46,Math.max(16,maxW*0.55)));
  s.position.set(0,Math.max(4.5,maxH*0.72),0);g.add(s);}
 g.userData={key:b.key,name:b.name};
 return g;
}
function census(year){var n=0,ph=0;
 BUILDINGS.forEach(function(b){var a=false;
  b.phases.forEach(function(p){if(year>=p[0]&&(!p[1]||year<p[1])){ph++;a=true;}});
  if(a)n++;});
 return {buildings:n,phases:ph};}
window.PHTMPublicBuildings={buildings:BUILDINGS,buildExterior:buildExterior,
 nameAt:nameAt,census:census};
})();
