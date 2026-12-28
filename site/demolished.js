/* Port Huron Time Machine — DEMOLISHED / CHANGED layer
   the maintainer 2026-12-24: "and the old post office by dairy queen that got
   torn down" + "Downtown by what used to be powers diner" +
   "powers is still a diner, its just a new name now".
   Framework: records render solid iff built <= year < demolished;
   after demolition a translucent foundation ghost may remain where
   ghost:true. Successors are separate records / extant data; gap
   years render neither. Confidence documented/bracketed/estimated,
   never blended. Research: ../research-demolished.md (29 landmarks)
   + ../research-old-post-office-powers.md. Original geometry only,
   written reference notes, plain-text signs, no logos/imagery. */
(function(global){
'use strict';
var T3=(typeof THREE!=='undefined')?THREE:null;
function rgb(h){return[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255]}
function Batch(){this.pos=[];this.nor=[];this.col=[]}
Batch.prototype.tri=function(a,b,c,col){
 var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
 var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
 var P=[a,b,c];for(var i=0;i<3;i++){this.pos.push(P[i][0],P[i][1],P[i][2]);
  this.nor.push(nx/l,ny/l,nz/l);this.col.push(col[0],col[1],col[2])}};
Batch.prototype.quad=function(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)};
Batch.prototype.box=function(w,h,d,x,y,z,hex,ry){
 var a=w/2,b=h/2,c=d/2,col=rgb(hex),cs=Math.cos(ry||0),sn=Math.sin(ry||0);
 var P=[[-a,-b,-c],[a,-b,-c],[a,b,-c],[-a,b,-c],[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]]
  .map(function(p){return[x+p[0]*cs+p[2]*sn,y+p[1],z-p[0]*sn+p[2]*cs]});
 var F=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
 for(var i=0;i<6;i++){var f=F[i];this.quad(P[f[0]],P[f[1]],P[f[2]],P[f[3]],col)}
 return this};
Batch.prototype.prism=function(pts,y0,y1,hex){ /* pts flat [x,z..] world */
 var col=rgb(hex),n=pts.length/2,i,j;
 for(i=0;i<n;i++){j=(i+1)%n;
  this.quad([pts[2*i],y0,pts[2*i+1]],[pts[2*j],y0,pts[2*j+1]],
            [pts[2*j],y1,pts[2*j+1]],[pts[2*i],y1,pts[2*i+1]],col)}
 for(i=1;i<n-1;i++)this.tri([pts[0],y1,pts[1]],[pts[2*i],y1,pts[2*i+1]],
                             [pts[2*i+2],y1,pts[2*i+3]],col);
 return this};
function mesh(b,opacity){
 var g=new T3.BufferGeometry();
 g.setAttribute('position',new T3.Float32BufferAttribute(b.pos,3));
 g.setAttribute('normal',new T3.Float32BufferAttribute(b.nor,3));
 g.setAttribute('color',new T3.Float32BufferAttribute(b.col,3));
 var m=new T3.Mesh(g,new T3.MeshLambertMaterial({vertexColors:true,
  side:T3.DoubleSide,transparent:opacity<1,opacity:opacity,
  depthWrite:opacity>=1}));
 m.castShadow=opacity>=1;m.receiveShadow=true;return m}
function sign(text,w,h,bg,fg){
 var cv=document.createElement('canvas');cv.width=512;cv.height=96;
 var c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,96);
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
 c.font='bold 44px Georgia,serif';c.fillText(text,256,50,496);
 var t=new T3.CanvasTexture(cv);t.colorSpace=T3.SRGBColorSpace;
 return new T3.Mesh(new T3.PlaneGeometry(w,h),
  new T3.MeshBasicMaterial({map:t,side:T3.DoubleSide}))}

/* Records: x/z corridor metres (origin 43.0/-82.45). w/d/h metres,
   massing estimated unless footprint given. render:false = data-only
   (unknown dates / partial / successor conflicts) until archive work. */
var RECORDS=[
 /* --- the maintainer 2026-12-24 anchors --- */
 {id:'old-post-office-1300-military',name:'U.S. Post Office (old)',
  addr:'1300 Military St',x:2107,z:3291,built:1959,demolished:2024,
  confidence:'bracketed',ghost:true,render:true,bespoke:'postOffice',
  footprint:[2079.3,3261.5,2081.7,3322.2,2134.1,3320.1,2131.8,3259.5],h:6,
  note:'Site chosen 1957 beside Women\'s Life bldg; built late 1950s '+
   '(post office left Federal Bldg 1959-60); operated to c.2010; '+
   'Bay Mills bought late 2010 (casino plan, stymied); vacant, '+
   'blighted; demo permit Nov 2023, razed 2023-24, capped/seeded. '+
   'By Dairy Queen (1220 Military) and Powers Diner (1209).',
  successor:'vacant seeded lot (Bay Mills brownfield cap)'},
 {id:'powers-original-1209-military',name:'Powers Classic Hamburgers (original)',
  addr:'1209 Military St',x:2043,z:3186,built:1939,demolished:2003,
  confidence:'bracketed',ghost:false,render:true,bespoke:'powersOriginal',
  w:14,d:10,h:4,
  note:'Original Powers stand, 1930s (listing: established 1939; '+
   'Dale Powers, sliders 15c in 1950s; J&J\'s Hamburgers 1975-; '+
   'Syzak 28 yrs). Demolished for 2003 chrome diner on same site.',
  successor:'Powers Diner chrome building 2003 (extant, renamed)'},
 {id:'powers-chrome-1209-military',name:'Powers Diner / Nicky D\'s Burgerz',
  addr:'1209 Military St',x:2043,z:3186,built:2003,demolished:null,
  confidence:'documented',ghost:false,render:true,bespoke:'powersSign',
  note:'NOT demolished: stainless chrome diner 2003 replaced original; '+
   'closed Sep 2011; reopened Powers Diner 2015; sold Feb 2020; '+
   'reopened 27 Sep 2021 as Nicky D\'s Burgerz. Building survives, '+
   'era signage only changes. Generic footprint in buildings data '+
   '(yr 2003) carries the massing.',
  successor:null},
 {id:'powers-hamburger-stand-pine-grove',name:'The Hamburger Stand (Powers)',
  addr:'1524 Pine Grove Ave',x:2180,z:1050,built:1936,demolished:1992,
  confidence:'bracketed',ghost:false,render:false,w:16,d:10,h:4,
  note:'Dale Powers drive-in; city bought 1992, demolished for '+
   'Thomas Edison Parkway access road. Placement estimated.',
  successor:'Edison Parkway access road'},
 /* --- 29 researched landmarks (research-demolished.md) --- */
 {id:'old-ymca-700-fort',name:'YMCA (old)',addr:'700 Fort St',x:2301,z:2036,
  built:1957,demolished:2011,confidence:'documented',ghost:true,render:true,
  w:55,d:70,h:14,note:'Opened 1957, demolished 2011; gap lot to 2017.',
  successor:'Bluewater View Condos 2018'},
 {id:'majestic-theatre',name:'Majestic Theatre',x:2075,z:2530,built:1906,
  demolished:1959,confidence:'bracketed',ghost:true,render:true,w:46,d:50,h:19,addr:'512-514 Grand River Ave',note:'Opened 7 Apr 1906, 1400 seats, 4 stores, 8 offices, 150ft frontage; closed May 1952, demolished fall 1958-Mar 1959.',
  successor:'Majestic parking lot'},
 {id:'ph-city-hall-courthouse',name:'City Hall / County Courthouse',x:2130,z:2355,
  built:1873,demolished:1949,cause:'fire',burned:'12 Feb 1949',confidence:'documented',render:false,w:45,d:40,h:20,
  note:'Gutted by fire 12 Feb 1949.',successor:'McMorran Place 1960'},
 {id:'gt-passenger-station-1907',name:'Grand Trunk passenger station',x:1960,z:150,
  built:1907,demolished:1973,confidence:'bracketed',render:true,w:70,d:22,h:14},
 {id:'peerless-cement',name:'Peerless Cement plant',x:2050,z:190,built:1924,
  demolished:1973,confidence:'bracketed',render:true,w:90,d:60,h:38,
  successor:'Thomas Edison Inn / DoubleTree + convention center'},
 {id:'ph-high-school-1874',name:'Port Huron High School (1874)',x:1760,z:2360,
  built:1874,demolished:1906,cause:'fire',confidence:'bracketed',render:true,w:45,d:35,h:19,note2:'Five-storey brick (yearbook/museum photo).',
  note:'Burned 1906.',successor:'SC4 Main Building 1908'},
 {id:'grant-education-center',name:'Grant Education Center',addr:'3001 Electric Ave',
  x:800,z:5690,built:1960,demolished:2011,confidence:'estimated',render:false,
  note:'Built year unknown; razed Jul 2011.'},
 {id:'railroad-ymca-32nd',name:'Railroad YMCA',addr:'1921 32nd St',x:-1030,z:4110,
  built:1920,demolished:1980,confidence:'estimated',render:false,
  note:'Standing 1930; gone before 1980; dates bracketed only.'},
 {id:'huron-hotel-briggs',name:'Huron Hotel / Briggs House',addr:'601-609 Huron Ave',
  x:2085,z:2165,built:1892,demolished:1994,confidence:'bracketed',render:true,
  w:28,d:35,h:15,note:'Hotel portion demolished 1992-95; 1903 Salvation '+
  'Army building survives.'},
 {id:'county-jail-bard',name:'St. Clair County jail (Bard St)',x:2040,z:2210,
  built:1900,demolished:2011,confidence:'estimated',render:false,
  note:'2011 county demolition programme; built year unknown.'},
 {id:'peoples-bank-block',name:"People's Bank block",x:2090,z:2610,built:1900,
  demolished:1973,confidence:'estimated',render:false,
  note:'6-storey, early-1970s after fire (local-history claim).'},
 {id:'windermere-hotel',name:'Windermere Hotel',x:1630,z:-2220,built:1889,
  demolished:1920,cause:'fire',burned:'28 Aug 1920',confidence:'documented',render:true,w:55,d:18,h:12,note:'Burned 28 Aug 1920, dance hall/tennis remained; Gratiot Inn 1917 separate nearby resort.'},
 {id:'gratiot-inn-partial',name:'Gratiot Inn (partial)',x:1710,z:-1660,built:1917,
  demolished:null,confidence:'bracketed',render:false,
  note:'Partial demolition 1969+, remainder condos — sub-record needed.'},
 {id:'pere-marquette-bascule',name:'CSX Railroad Bridge',x:2428,z:2907,
  built:1931,demolished:2023,confidence:'documented',render:false,
  note:'Pere Marquette Abt bascule 1931-2023; bespoke model in bridges layer, absent today.'},
 {id:'first-ymca-6th',name:'First YMCA (6th St)',x:1790,z:2440,built:1900,
  demolished:1957,confidence:'estimated',render:false,note:'Dates unknown.'},
 {id:'st-stephens-original',name:"St. Stephen's Church (original)",x:1380,z:2000,
  built:1868,demolished:1950,confidence:'estimated',render:false,
  note:'Dedicated 1868; demolition year not established.'},
 {id:'vendome-hotel',name:'Vendome Hotel',x:3375,z:3145,built:1893,
  demolished:1975,confidence:'bracketed',ghost:true,render:true,w:29,d:37,h:16,
  note:'Sold to city 1970 / razed 1979 — sources conflict; mid-1970s used.',
  successor:'parking lot'},
 {id:'imperial-theatre-old-sarnia',name:'Imperial Theatre (old, Sarnia)',
  x:3505,z:3000,built:1900,demolished:1953,confidence:'estimated',render:false,
  note:'Destroyed 1953 tornado; not the surviving Capitol/Imperial 1936.'},
 {id:'sarnia-city-market',name:'Sarnia City Market',x:3630,z:2955,built:1861,
  demolished:1953,confidence:'bracketed',render:true,w:40,d:30,h:10,
  note:'Destroyed 21 May 1953 tornado.'},
 {id:'sarnia-town-hall-1876',name:'Sarnia Town Hall (1876)',x:3505,z:2955,
  built:1876,demolished:1954,confidence:'bracketed',render:false,w:40,d:35,h:16,
  successor:"Hudson's Bay 1955 -> Bayside 1982 -> partial demo 2021-22"},
 {id:'windsor-hotel-sarnia',name:'Windsor Hotel (Sarnia)',x:3505,z:3020,
  built:1900,demolished:1980,confidence:'estimated',render:false},
 {id:'george-st-school',name:'George Street School',x:3915,z:2665,built:1878,
  demolished:1937,confidence:'bracketed',render:true,w:35,d:25,h:14},
 {id:'lochiel-school-old',name:'Old Lochiel Street School',x:3915,z:2665,
  built:1872,demolished:1924,confidence:'bracketed',render:false,
  note:'1916 successor overlaps; footprints differ.'},
 {id:'sarnia-armoury',name:"Boys' Brigade Hall / Sarnia Armoury",x:3590,z:2790,
  built:1894,demolished:1962,confidence:'documented',render:true,w:45,d:35,h:14,
  successor:'Sarnia City Hall c.1964'},
 {id:'bayside-eaton-centre',name:'Bayside / Eaton Centre (partial)',x:3575,z:3025,
  built:1982,demolished:2022,confidence:'documented',render:false,
  note:'Most demolished 2021-22, former Eaton\'s retained — partial.'},
 {id:'wesleyan-mission-school',name:'Wesleyan mission school-church',x:3260,z:3890,
  built:1831,demolished:1889,cause:'fire',confidence:'bracketed',render:false,
  note:'Pre-slider mostly; burned Sep 1889.'},
 {id:'point-edward-gt-station',name:'Point Edward Grand Trunk station-hotel',
  x:2450,z:110,built:1872,demolished:1920,confidence:'estimated',render:false,
  note:'1859 original burned Sep 1871, rebuilt Apr 1872; removal unknown.'},
 {id:'balmoral-hotel-pe',name:'Balmoral Hotel (Point Edward)',x:2860,z:0,
  built:1900,demolished:2025,confidence:'estimated',render:false,
  note:'Demolished Oct 2025 per dated photo series.'},
 {id:'st-andrews-original-sarnia',name:"St. Andrew's Presbyterian (original)",
  x:3505,z:2890,built:1841,demolished:1870,confidence:'estimated',render:false},
 /* --- fire losses 2026-12-24 (research-fire-losses.md) --- */
 {id:'ph-high-school-1870',name:'Port Huron High School (1870)',x:1760,z:2360,
  built:1870,demolished:1873,cause:'fire',confidence:'bracketed',render:true,
  w:42,d:32,h:16,note:'Burned by 1874 rebuild; exact year bracketed.',
  successor:'1874 high school, itself burned 1906'},
 {id:'st-clair-hotel-huron-house',name:'St. Clair Hotel / Huron House',
  addr:'311-323 Huron Ave',x:2110,z:2700,built:1860,demolished:1903,
  cause:'fire',burned:'18 Feb 1903',confidence:'bracketed',render:true,
  w:38,d:30,h:16,note:'Renamed St Clair 1898; fire from Lamlin bakery; '+
  'fireman Milton Campbell killed, yardman missing; block rebuilt.'},
 {id:'city-opera-house',name:'City Opera House',addr:'Military St',x:2050,z:3050,
  built:1885,demolished:1914,cause:'fire',confidence:'estimated',render:true,
  w:34,d:45,h:17,note:'Burned 1914, most of block; built year estimated.'},
 {id:'botsford-elevator',name:'Botsford grain elevator',x:2250,z:2100,
  built:1880,demolished:1881,cause:'fire',confidence:'bracketed',render:true,
  w:26,d:26,h:30,successor:'rebuilt, completed 1 Jan 1882'},
 {id:'sarnia-front-block-1866',name:'Sarnia Front St block (pre-1866)',
  x:3375,z:2900,built:1850,demolished:1866,cause:'fire',burned:'8 Jan 1866',
  confidence:'bracketed',render:true,w:30,d:70,h:11,
  note:'Exchange Hotel, Mackenzie, Masuret, livery; Belchamber brick Dec 1866.'},
 {id:'sarnia-christina-block-1867',name:'Sarnia Christina block (pre-1867)',
  x:3505,z:2980,built:1850,demolished:1867,cause:'fire',burned:'14 Nov 1867',
  confidence:'bracketed',render:true,w:60,d:45,h:11,
  note:'McElheron Hotel, Market Bldg, Post Office; half downtown lost.'},
 {id:'point-edward-elevator-1859',name:'Point Edward elevator (1859)',
  x:2550,z:80,built:1859,demolished:1877,cause:'fire',confidence:'bracketed',
  render:true,w:30,d:24,h:32,successor:'1879 elevator'},
 {id:'point-edward-elevator-1879',name:'Point Edward elevator (1879)',
  x:2550,z:80,built:1879,demolished:1903,cause:'fire',confidence:'bracketed',
  render:true,w:30,d:24,h:32,successor:'c.1903 elevator'},
 {id:'point-edward-elevator-1903',name:'Point Edward elevator (c.1903)',
  x:2550,z:80,built:1904,demolished:1913,cause:'fire',confidence:'bracketed',
  render:true,w:30,d:24,h:32,note:'1913 fire ended Point Edward elevator business.'},
 {id:'methodist-church-1879',name:'Methodist Episcopal Church (pre-1879)',
  x:1450,z:2450,built:1860,demolished:1879,cause:'fire',confidence:'estimated',
  render:false,note:'Burned 1879 (Jul vs Jan 12 conflict); rebuilt ded. 1882; site est.'},
 {id:'gtw-car-shops-1882',name:'GTW car shops (Fort Gratiot)',x:1900,z:300,
  built:1882,demolished:1913,cause:'fire',confidence:'bracketed',render:false,
  note:'Rebuilt 1918 Griswold/32nd.'},
 {id:'sperrys-fire-1946',name:"Sperry's marking room fire",x:2110,z:2620,
  built:1923,demolished:null,cause:'fire-refit',confidence:'bracketed',
  render:false,note:'1946 fire, full refit — NOT a loss, building survives.'},
 {id:'belchamber-fire-1917',name:'Belchamber Hotel fire',x:3375,z:2900,
  built:1866,demolished:null,cause:'fire-refit',confidence:'documented',
  render:false,note:'1917 gutted floors 3-4, 1 guest died; remodelled 1918 — survives.'}
];

function postOffice(year,groundY){
 var g=new T3.Group(),b=new Batch();
 var fp=RECORDS[0].footprint,gy=groundY(2107,3291);
 /* main block on measured footprint, flat roof, brick/stone banding:
    late-1950s federal commercial, form estimated from footprint +
    35,000 sq ft + era type; facade detail labeled estimated */
 b.prism(fp,gy,gy+5.2,0x9a7a5e);
 b.prism(fp,gy+5.2,gy+6.0,0xd8d2c2);           /* stone frieze band */
 var cx=2107,cz=3291;
 b.box(46,0.5,52,cx,gy+6.25,cz,0x5a5e60);      /* roof slab/parapet */
 b.box(30,1.6,18,cx+4,gy+7.1,cz+8,0x8a8e90);   /* rooftop plant */
 /* Military St front (west face x~2080): glass lobby + entry canopy */
 b.box(0.4,3.2,26,2079.6,gy+1.9,cz-8,0x2c4a56);
 b.box(3.2,0.35,16,2078.2,gy+3.9,cz-8,0xd8d2c2);
 for(var i=0;i<5;i++)b.box(0.25,3.9,0.25,2076.8,gy+1.95,cz-15+i*3.5,0x6e7276);
 /* loading dock east + flag pole */
 b.box(6,1.1,20,2136,gy+0.55,cz+10,0x8a8e90);
 b.box(0.18,9,0.18,2074,gy+4.5,cz-20,0xc8ccd0);
 if(year>=1959&&year<2010){ /* operating era: flag + sign */
  b.box(2.2,1.15,0.06,2075.2,gy+8.2,cz-20,0x3a4a7a);
  var s=sign('U.S. POST OFFICE',15,2.2,'#e8e4da','#2c3a5a');
  s.position.set(2079.2,gy+5.6,cz-8);s.rotation.y=-Math.PI/2;g.add(s);
 }else if(year>=2010){ /* vacant Bay Mills years: boarded lobby */
  b.box(0.45,3.2,26,2079.55,gy+1.9,cz-8,0x6e5a44);
 }
 g.add(mesh(b,1));return g;
}
function powersOriginal(year,groundY){
 var g=new T3.Group(),b=new Batch(),x=2043,z=3186,gy=groundY(x,z);
 /* 1930s hamburger stand: small stucco block, flat roof, counter
    windows to Military St (east), roof sign; form estimated */
 b.box(10,3.6,14,x,gy+1.8,z,0xe4ddcc);
 b.box(11,0.5,15,x,gy+3.85,z,0x8a4a3a);
 b.box(0.3,1.6,11,x+5.1,gy+1.9,z,0x2c4a56);      /* counter glass */
 b.box(2.4,0.25,12,x+6.2,gy+3.0,z,0xb03a2e);     /* awning */
 for(var i=0;i<6;i++)b.box(0.5,0.75,0.5,x+5.9,gy+0.38,z-5+i*2,0xb03a2e);
 var name=year>=1975?"J&J'S HAMBURGERS":'POWERS HAMBURGERS';
 var s=sign(name,11,1.7,'#f4ecd8','#a02c22');
 s.position.set(x,gy+5.2,z);s.rotation.y=Math.PI/2;g.add(s);
 b.box(0.2,1.4,0.2,x,gy+4.4,z-4,0x6e7276);b.box(0.2,1.4,0.2,x,gy+4.4,z+4,0x6e7276);
 g.add(mesh(b,1));return g;
}
function powersSign(year,groundY){
 /* chrome diner massing is extant generic (yr 2003); era signage:
    Powers Diner 2003-2020 (closed 2011-15), Nicky D's from 2021 */
 var g=new T3.Group(),x=2043,z=3186,gy=groundY(x,z);
 var name=year>=2021?"NICKY D'S BURGERZ":'POWERS DINER';
 var s=sign(name,10,1.6,year>=2021?'#20262c':'#f4ecd8',
            year>=2021?'#f2c83a':'#a02c22');
 s.position.set(x+6,gy+4.6,z);s.rotation.y=Math.PI/2;g.add(s);
 if(year>=2011&&year<2015){var b=new Batch();
  b.box(0.3,2.2,8,x+5.6,gy+1.4,z,0x6e5a44);g.add(mesh(b,1))} /* shuttered */
 return g;
}
/* --- Bespoke demolished landmarks (the maintainer 2026-12-27 "do the same
   for other torn down landmarks"): picture/postcard look-notes in
   ../research-demolished-bespoke.md, original geometry, plain-text
   signs, no imagery/logos. Form documented where noted; dimensions
   estimated unless a source dimension is cited in the record note. */
Batch.prototype.cyl=function(r,h,x,y,z,hex,seg){
 var col=rgb(hex),n=seg||12;
 for(var i=0;i<n;i++){var a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2;
  this.quad([x+Math.sin(a)*r,y-h/2,z+Math.cos(a)*r],
            [x+Math.sin(c)*r,y-h/2,z+Math.cos(c)*r],
            [x+Math.sin(c)*r,y+h/2,z+Math.cos(c)*r],
            [x+Math.sin(a)*r,y+h/2,z+Math.cos(a)*r],col);
  this.tri([x,y+h/2,z],[x+Math.sin(c)*r,y+h/2,z+Math.cos(c)*r],
           [x+Math.sin(a)*r,y+h/2,z+Math.cos(a)*r],col)}
 return this};
Batch.prototype.cone=function(r,h,x,y,z,hex,seg){
 var col=rgb(hex),n=seg||12;
 for(var i=0;i<n;i++){var a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2;
  this.tri([x+Math.sin(a)*r,y-h/2,z+Math.cos(a)*r],
           [x+Math.sin(c)*r,y-h/2,z+Math.cos(c)*r],[x,y+h/2,z],col)}
 return this};
Batch.prototype.gable=function(w,h,d,x,y,z,hex,alongX){
 /* y = eave height centre-line base; ridge along x unless alongX===false */
 var col=rgb(hex),a=w/2,c=d/2;
 if(alongX===false){var t=w;w=d;d=t;a=w/2;c=d/2}
 var A=[x-a,y,z-c],B=[x+a,y,z-c],C=[x+a,y,z+c],D=[x-a,y,z+c],
     R1=[x-a,y+h,z],R2=[x+a,y+h,z];
 if(alongX===false){ /* rotate footprint: ridge along z */
  A=[x-c,y,z-a];B=[x+c,y,z-a];C=[x+c,y,z+a];D=[x-c,y,z+a];
  R1=[x,y+h,z-a];R2=[x,y+h,z+a]}
 this.quad(A,B,R2,R1,col);this.quad(C,D,R1,R2,col);
 this.tri(D,A,R1,col);this.tri(B,C,R2,col);return this};
function winRow(b,x,y,z,n,dx,dz,w,h,hex){
 for(var i=0;i<n;i++)b.box(dx?0.25:w,h,dz?0.25:w,
  x+(dx?0:(i-(n-1)/2)* (w+1.6)),y,z+(dz?0:(i-(n-1)/2)*(w+1.6)),hex||0x2c3e4a)}
function facadeSign(g,text,x,y,z,ry,w,bg,fg){
 var s=sign(text,w||14,1.7,bg||'#e8e4da',fg||'#3a342c');
 s.position.set(x,y,z);s.rotation.y=ry||0;g.add(s)}
var BESPOKE={
'old-ymca-700-fort':function(rec,year,gy){ /* 1957 masonry Y: dormitory
  block + taller gym/pool volume (programme documented, form est.) */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(34,13,58,x-8,y+6.5,z,0x8a5a48);            /* dorm/office block */
 b.box(35.5,1,59.5,x-8,y+13.4,z,0xd8d2c2);
 b.box(24,10,44,x+17,y+5,z+6,0x9a6a52);           /* gym/pool volume */
 b.box(25.5,0.8,45.5,x+17,y+10.3,z+6,0x5a5e60);
 for(var f=0;f<4;f++)winRow(b,x-25.2,y+2.6+f*3,z,9,1,0,1.4,1.9);
 for(var i=0;i<6;i++)b.box(0.3,6.5,2.6,x+29.2,y+5,z-12+i*7,0x3a5a6a);
 b.box(4,0.4,12,x-27,y+3.6,z,0xd8d2c2);           /* Fort St canopy */
 b.box(0.4,3.2,7,x-25.2,y+1.7,z,0x2c4a56);
 facadeSign(g,'YMCA',x-25.4,y+11.6,z,-Math.PI/2,10,'#e8e4da','#7a2c22');
 g.add(mesh(b,1));return g},
'majestic-theatre':function(rec,year,gy){ /* 512-514 Grand River:
  1400 seats, 4 stores, 8 offices, 150ft frontage; closed May 1952,
  gutted/demolished fall 1958-Mar 1959 (Cinema Treasures/WWW) */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(46,13,26,x,y+6.5,z+8,0x8a4f3d);            /* street block */
 b.box(47.5,1.1,27.5,x,y+13.4,z+8,0xd8c8a8);      /* cornice */
 b.box(30,19,24,x,y+9.5,z-14,0x7a4636);           /* fly tower/auditorium */
 b.box(31,1,25,x,y+19.4,z-14,0x4a3a34);
 for(var f=0;f<2;f++)winRow(b,x,y+6.8+f*3.4,z+21.2,10,0,1,1.7,2.2);
 for(var s=0;s<4;s++){var sx=x-16.5+s*11;         /* four stores */
  b.box(8.5,3.4,0.4,sx,y+1.9,z+21.2,year>=1952?0x6e5a44:0x2c4a56);
  b.box(9.5,0.3,2.2,sx,y+3.9,z+22,0x5a6e5a)}
 b.box(14,0.5,4.5,x,y+4.6,z+23,0x7a2c22);         /* marquee */
 for(var i=0;i<7;i++)b.box(0.35,0.35,0.35,x-6+i*2,y+4.25,z+25.1,0xf2d98a);
 facadeSign(g,'MAJESTIC',x,y+11.4,z+21.4,0,20,'#3a2020','#f2d98a');
 if(year>=1952)facadeSign(g,'CLOSED',x,y+3,z+25.3,0,8,'#e8e4da','#7a2c22');
 g.add(mesh(b,1));return g},
'gt-passenger-station-1907':function(rec,year,gy){ /* two-storey red
  brick, wide bracketed platform overhang, arched ground windows,
  gabled dormers (1909 postcard look-notes); used to 1971 */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(64,9,18,x,y+4.5,z,0x8a4a3a);
 b.gable(68,4.5,22,x,y+9,z,0x4a4038,true);
 for(var i=0;i<5;i++){b.box(4,2.6,3,x-24+i*12,y+10.4,z+8,0x8a4a3a);
  b.gable(4.6,1.8,3.6,x-24+i*12,y+11.7,z+8,0x4a4038,false)}
 winRow(b,x,y+2.6,z+9.2,11,0,1,2.4,3.6);          /* arched ground row */
 winRow(b,x,y+6.8,z+9.2,11,0,1,1.8,2.2);
 b.box(70,0.4,7,x,y+5.2,z+12.5,0x5a4a3a);         /* platform canopy */
 for(var p=0;p<10;p++)b.box(0.3,5,0.3,x-31+p*6.9,y+2.5,z+15.6,0x3a3230);
 b.box(72,0.5,9,x,y+0.25,z+13,0x9a948a);          /* platform */
 facadeSign(g,'GRAND TRUNK',x,y+8.2,z+9.4,0,18);
 facadeSign(g,'WAITING ROOM',x-18,y+4.9,z+9.4,0,11);
 g.add(mesh(b,1));return g},
'peerless-cement':function(rec,year,gy){ /* 1924-73: silo row, kiln
  tubes, landmark stack visible across Port Huron (oral/photo notes) */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 for(var i=0;i<6;i++)b.cyl(4.2,30,x-28+i*9,y+15,z-14,0xb8b2a6,14);
 b.box(58,3,11,x-5.5,y+31.5,z-14,0x8a857a);       /* silo headhouse */
 b.cyl(2.6,52,x+30,y+26,z-10,0xa89a8c,14);        /* stack */
 b.cyl(3.1,4,x+30,y+50,z-10,0x7a6a5e,14);
 b.box(52,13,30,x-6,y+6.5,z+12,0x9a8a76);         /* mill shed */
 b.gable(54,5,32,x-6,y+13,z+12,0x6e6258,true);
 for(var k=0;k<3;k++){var kiln=b;                  /* rotary kilns */
  kiln.cyl(2.2,34,x-20+k*16,y+4,z+30,0x8a7a68,10)}
 b.box(20,9,16,x+32,y+4.5,z+14,0xa3947e);
 facadeSign(g,'PEERLESS CEMENT',x-5.5,y+27,z-8.6,0,30,'#b8b2a6','#4a443c');
 g.add(mesh(b,1));return g},
'ph-high-school-1874':function(rec,year,gy){return school1874(rec,gy,false)},
'ph-high-school-1870':function(rec,year,gy){return school1874(rec,gy,true)},
'huron-hotel-briggs':function(rec,year,gy){
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(28,15,34,x,y+7.5,z,0x8a5540);
 b.box(29.5,1.1,35.5,x,y+15.4,z,0xd8c8a8);
 for(var f=0;f<3;f++)winRow(b,x-14.2,y+5.6+f*3.6,z,7,1,0,1.7,2.3);
 b.box(0.4,3.6,24,x-14.2,y+1.9,z,0x2c4a56);       /* Huron Ave front */
 b.box(3,0.3,26,x-15.6,y+4,z,0x5a6e5a);
 facadeSign(g,'HURON HOTEL',x-14.4,y+13.6,z,-Math.PI/2,16);
 g.add(mesh(b,1));return g},
'windermere-hotel':function(rec,year,gy){ /* 30x100ft originally,
  enlarged 1891; long two-storey wooden veranda, dormers, roof flags
  (c.1909-10 postcard look-notes) */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(52,11,17,x,y+5.5,z,0xe2d8c2);
 b.gable(55,4.5,20,x,y+11,z,0x6e5a4a,true);
 for(var i=0;i<6;i++){b.box(3.4,2.4,2.6,x-21+i*8.4,y+12.2,z+7.6,0xe2d8c2);
  b.gable(4,1.7,3.2,x-21+i*8.4,y+13.4,z+7.6,0x6e5a4a,false)}
 for(var v=0;v<2;v++){                            /* veranda decks east */
  b.box(54,0.4,4.6,x,y+0.5+v*4.4,z+11,0xcabfa4);
  b.box(54,0.9,0.25,x,y+1.5+v*4.4,z+13.2,0xf0e8d8);
  for(var p=0;p<13;p++)b.box(0.28,4.4,0.28,x-25+p*4.2,y+2.4+v*4.4,z+13.1,0xf0e8d8)}
 winRow(b,x,y+7.6,z+8.7,11,0,1,1.8,2.6);
 b.box(0.18,7,0.18,x-18,y+17,z,0xc8ccd0);b.box(2.4,1.2,0.06,x-16.7,y+19.6,z,0x3a4a7a);
 b.box(0.18,7,0.18,x+18,y+17,z,0xc8ccd0);b.box(2.4,1.2,0.06,x+19.3,y+19.6,z,0xb03a2e);
 facadeSign(g,'WINDERMERE',x,y+10,z+8.8,0,18);
 g.add(mesh(b,1));return g},
'vendome-hotel':function(rec,year,gy){ /* Queen Anne, 4 storeys,
  94ft Front x 120ft Cromwell, slate roof, corner tower, balconies
  two levels iron rail, arched windows (Lambton Archives/Hist Soc) */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(29,16,37,x,y+8,z,0x8a4438);
 b.gable(31,5,39,x,y+16,z,0x3e4650,false);        /* slate roof */
 b.cyl(4.6,19,x-13,y+9.5,z-16,0x94493a,14);       /* corner tower */
 b.cone(5.6,7,x-13,y+22.5,z-16,0x36404a,14);
 for(var f=0;f<3;f++){winRow(b,x-14.7,y+5.4+f*4,z,8,1,0,1.8,2.6);
  winRow(b,x,y+5.4+f*4,z-18.7,6,0,1,1.8,2.6)}
 for(var v=0;v<2;v++){                            /* Front St balconies */
  b.box(3.4,0.35,34,x-16.4,y+4.2+v*4,z,0x6e4a3a);
  b.box(0.18,1,34,x-18,y+4.9+v*4,z,0x2c2c30);
  for(var p=0;p<9;p++)b.box(0.22,4.2,0.22,x-17.9,y+2.1+v*4,z-16+p*4,0x2c2c30)}
 b.box(0.4,3.4,26,x-14.7,y+1.8,z,0x2c3e4a);       /* ground commercial */
 facadeSign(g,'VENDOME',x-14.9,y+14.6,z,-Math.PI/2,15,'#e8dcc8','#7a2c22');
 g.add(mesh(b,1));return g},
'sarnia-city-market':function(rec,year,gy){
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(38,7,26,x,y+3.5,z,0xa87a5e);
 b.gable(40,4.5,28,x,y+7,z,0x5a4a3e,true);
 winRow(b,x,y+4.2,z+13.2,9,0,1,2.4,3);
 for(var i=0;i<6;i++)b.box(5,0.25,3.4,x-15+i*6,y+3.1,z+15,0x7a8a6a);
 facadeSign(g,'CITY MARKET',x,y+6.2,z+13.4,0,16);
 g.add(mesh(b,1));return g},
'george-st-school':function(rec,year,gy){
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(34,12,24,x,y+6,z,0x9a5f46);
 b.gable(36,4.5,26,x,y+12,z,0x4e423a,true);
 b.box(6,17,6,x,y+8.5,z-12,0x8a5540);             /* bell tower */
 b.cone(5,5,x,y+19.5,z-12,0x3e4650,4);
 b.box(2,2.6,0.3,x,y+14.6,z-15.2,0x2c2c30);       /* bell opening */
 for(var f=0;f<2;f++)winRow(b,x,y+3.4+f*4.4,z-12.2,8,0,1,2,3);
 facadeSign(g,'GEORGE STREET SCHOOL',x,y+10.4,z-12.4,Math.PI,20);
 g.add(mesh(b,1));return g},
'sarnia-armoury':function(rec,year,gy){ /* brick drill hall, wood
  roof trusses, buttressed walls (1949 Hansard); theatre phases */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(42,12,32,x,y+6,z,0x8a5040);
 b.gable(44,5,34,x,y+12,z,0x4e423a,false);
 for(var i=0;i<6;i++){b.box(1.6,10,2.4,x-21.4,y+5,z-13+i*5.2,0x7a4636);
  b.box(0.3,5.5,2.2,x-21.2,y+7,z-10.4+i*5.2,0x2c3e4a)}
 b.box(0.5,4.6,6,x-21.2,y+2.3,z,0x3a2c22);
 facadeSign(g,year>=1928?'ARMOURY':"BOYS' BRIGADE HALL",
  x-21.5,y+10.6,z,-Math.PI/2,20);
 g.add(mesh(b,1));return g},
'st-clair-hotel-huron-house':function(rec,year,gy){
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(36,15,28,x,y+7.5,z,0x8a5540);
 b.box(37.5,1.1,29.5,x,y+15.4,z,0xd8c8a8);
 for(var f=0;f<3;f++)winRow(b,x-18.2,y+5.8+f*3.6,z,7,1,0,1.7,2.3);
 b.box(0.4,3.6,24,x-18.2,y+1.9,z,0x2c4a56);
 facadeSign(g,year>=1898?'ST. CLAIR HOTEL':'HURON HOUSE',
  x-18.4,y+13.8,z,-Math.PI/2,17);
 g.add(mesh(b,1));return g},
'city-opera-house':function(rec,year,gy){
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(32,14,42,x,y+7,z,0x8a4f3d);
 b.box(33.5,1.1,43.5,x,y+14.4,z,0xd8c8a8);
 b.box(22,17,20,x,y+8.5,z-10,0x7a4636);           /* stage house */
 for(var f=0;f<2;f++)winRow(b,x+16.2,y+6.4+f*3.6,z+8,6,1,0,1.7,2.3);
 b.box(0.4,3.6,16,x+16.2,y+1.9,z+8,0x2c4a56);
 b.box(4,0.4,18,x+18,y+4.2,z+8,0x7a2c22);
 facadeSign(g,'OPERA HOUSE',x+16.4,y+12.4,z+8,Math.PI/2,16,'#3a2020','#f2d98a');
 g.add(mesh(b,1));return g},
'botsford-elevator':function(rec,year,gy){return elevator(rec,gy)},
'point-edward-elevator-1859':function(rec,year,gy){return elevator(rec,gy)},
'point-edward-elevator-1879':function(rec,year,gy){return elevator(rec,gy)},
'point-edward-elevator-1903':function(rec,year,gy){return elevator(rec,gy)},
'sarnia-front-block-1866':function(rec,year,gy){return frameRow(rec,gy,true)},
'sarnia-christina-block-1867':function(rec,year,gy){return frameRow(rec,gy,false)}
};
function school1874(rec,gy,first){ /* five-storey brick, arched
  windows, gabled roofs, corner turrets (1904 museum photo notes) */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 var h=first?16:19;
 b.box(44,h,33,x,y+h/2,z,0x8a5040);
 b.gable(47,5,36,x,y+h,z,0x453a34,true);
 if(!first)for(var cx=-1;cx<=1;cx+=2)for(var cz=-1;cz<=1;cz+=2){
  b.cyl(3.4,h+3,x+cx*21,y+(h+3)/2,z+cz*15.5,0x94493a,10);
  b.cone(4.2,4.5,x+cx*21,y+h+5.2,z+cz*15.5,0x36404a,10)}
 b.box(7,h+5,7,x,y+(h+5)/2,z-16,0x7a4636);        /* centre tower */
 b.cone(5.6,5.5,x,y+h+7.7,z-16,0x36404a,4);
 for(var f=0;f<4;f++)winRow(b,x,y+3+f*4,z-16.7,9,0,1,2,2.9);
 facadeSign(g,'HIGH SCHOOL',x,y+h-1.4,z-16.9,Math.PI,15);
 g.add(mesh(b,1));return g}
function elevator(rec,gy){ /* timber grain elevator: cribbed bins,
  gabled headhouse, dock shed */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 b.box(24,24,20,x,y+12,z,0x9a7a5c);
 for(var i=0;i<6;i++)b.box(24.4,0.5,20.4,x,y+3+i*4,z,0x8a6c50);
 b.box(12,9,14,x,y+28.5,z,0xa88868);
 b.gable(14,4,16,x,y+33,z,0x5a4a3e,false);
 b.box(16,7,10,x+16,y+3.5,z+6,0x8a6c50);
 b.gable(18,3,12,x+16,y+7,z+6,0x5a4a3e,true);
 winRow(b,x,y+18,z+10.2,4,0,1,1.6,2.2);
 g.add(mesh(b,1));return g}
function frameRow(rec,gy,frontSt){ /* pre-fire frame commercial row:
  varied false-front stores, awnings, boardwalk (aggregate, est.) */
 var g=new T3.Group(),b=new Batch(),x=rec.x,z=rec.z,y=gy(x,z);
 var cols=[0xcabfa4,0xb8a888,0xd8cbb2,0xa89a80,0xc2b096,0xb4a48c];
 for(var i=0;i<6;i++){var h=8+((i*37)%4),off=(i-2.5)*10.5;
  var bx=frontSt?x:x+off,bz=frontSt?z+off:z;
  b.box(frontSt?24:10,h,frontSt?10:24,bx,y+h/2,bz,cols[i]);
  b.box(frontSt?0.4:8,3.2,frontSt?8:0.4,
   bx+(frontSt?-12.2:0),y+1.7,bz+(frontSt?0:-12.2),0x2c3e4a);
  b.box(frontSt?3:9,0.25,frontSt?9:3,
   bx+(frontSt?-13.6:0),y+3.6,bz+(frontSt?0:-13.6),0x6e7a5e)}
 g.add(mesh(b,1));return g}
function massing(rec,groundY){
 var g=new T3.Group(),b=new Batch(),gy=groundY(rec.x,rec.z);
 var col=rec.built<1900?0x9a6a52:rec.built<1945?0xa87a5e:0xb0a294;
 b.box(rec.w||30,rec.h||12,rec.d||30,rec.x,gy+(rec.h||12)/2,rec.z,col);
 b.box((rec.w||30)+1.5,1.2,(rec.d||30)+1.5,rec.x,gy+(rec.h||12)+0.6,rec.z,0x5a4a42);
 var s=sign(rec.name.toUpperCase(),Math.min(20,(rec.w||30)*0.8),1.8,
            '#e8e4da','#3a342c');
 s.position.set(rec.x,gy+(rec.h||12)-1.6,rec.z+(rec.d||30)/2+0.2);g.add(s);
 g.add(mesh(b,1));return g;
}
function ruin(rec,groundY){ /* fire year: charred shell, no flames */
 var g=new T3.Group(),b=new Batch(),gy=groundY(rec.x,rec.z);
 var w=rec.w||30,d=rec.d||30,h=Math.max(2.5,(rec.h||12)*0.45);
 b.box(w,0.4,d,rec.x,gy+0.2,rec.z,0x2a2422);
 b.box(w,h,0.6,rec.x,gy+h/2,rec.z-d/2,0x3a3230);
 b.box(w,h*0.7,0.6,rec.x,gy+h*0.35,rec.z+d/2,0x332c2a);
 b.box(0.6,h*0.85,d,rec.x-w/2,gy+h*0.42,rec.z,0x3a3230);
 b.box(0.6,h*0.55,d,rec.x+w/2,gy+h*0.27,rec.z,0x2e2826);
 var s=sign(rec.name.toUpperCase()+' — BURNED '+(rec.burned||rec.demolished),
   Math.min(22,w*0.9),1.8,'#2a2422','#e8dcc8');
 s.position.set(rec.x,gy+h+1.2,rec.z+d/2+0.2);g.add(s);
 g.add(mesh(b,1));return g;
}
function ghostSlab(rec,groundY){
 var b=new Batch(),gy=groundY(rec.x,rec.z);
 if(rec.footprint)b.prism(rec.footprint,gy+0.05,gy+0.35,0x9ec8e8);
 else b.box(rec.w||30,0.3,rec.d||30,rec.x,gy+0.15,rec.z,0x9ec8e8);
 var m=mesh(b,0.35);m.name='ghost:'+rec.id;
 if(typeof PHTMGhosts!=='undefined')PHTMGhosts.register(m);
 return m;
}
function build(year,ctx){
 var groundY=ctx.groundY,root=new T3.Group();root.name='demolished';
 var counts={solid:0,ghost:0,sign:0,ruin:0};
 RECORDS.forEach(function(rec){
  if(!rec.render)return;
  var alive=year>=rec.built&&(rec.demolished===null||year<rec.demolished);
  if(alive){
   var g=rec.bespoke==='postOffice'?postOffice(year,groundY)
        :rec.bespoke==='powersOriginal'?powersOriginal(year,groundY)
        :rec.bespoke==='powersSign'?powersSign(year,groundY)
        :BESPOKE[rec.id]?BESPOKE[rec.id](rec,year,groundY)
        :massing(rec,groundY);
   g.name='demolished:'+rec.id;root.add(g);
   counts[rec.bespoke==='powersSign'?'sign':'solid']++;
  }else if(year===rec.built-1&&(rec.h||0)>=10&&!rec.bespoke){
   /* construction state: framing skeleton year before completion
      (the maintainer 2026-12-25; start estimated unless documented) */
   var cg=BESPOKE[rec.id]?BESPOKE[rec.id](rec,year,groundY):massing(rec,groundY);cg.scale.y=0.45;
   cg.position.y=groundY(rec.x,rec.z)*0.55;
   cg.name='construction:'+rec.id;root.add(cg);counts.construction=(counts.construction||0)+1;
  }else if(rec.demolished&&year===rec.demolished&&rec.cause!=='fire'&&!rec.bespoke){
   /* demolition reverse state: partial teardown in demolition year */
   var tg=BESPOKE[rec.id]?BESPOKE[rec.id](rec,year,groundY):massing(rec,groundY);tg.scale.y=0.35;
   tg.position.y=groundY(rec.x,rec.z)*0.65;
   tg.name='teardown:'+rec.id;root.add(tg);counts.teardown=(counts.teardown||0)+1;
  }else if(rec.cause==='fire'&&year===rec.demolished){
   var r=ruin(rec,groundY);r.name='ruin:'+rec.id;root.add(r);counts.ruin++;
  }else if(rec.ghost&&rec.demolished&&year>=rec.demolished){
   root.add(ghostSlab(rec,groundY));counts.ghost++;
  }
 });
 root.userData.counts=counts;return root;
}
global.PHTMDemolished={RECORDS:RECORDS,build:build,
 bespokeIds:Object.keys(BESPOKE),builders:{postOffice:postOffice,powersOriginal:powersOriginal,
           powersSign:powersSign,massing:massing,ruin:ruin}};
})(typeof window!=='undefined'?window:this);
