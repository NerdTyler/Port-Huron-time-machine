/* Port Huron Time Machine — commercial storefronts, era-accurate.
   the maintainer 2026-12-24 09:00 EST: "Build storefronts now" + 09:01
   "street view for reference" (open sources preferred; reference look
   only, written notes, original geometry, never ship/trace imagery —
   research-storefronts.md). Plain-text sign names only, no logos.
   Honesty: no per-building facade dataset exists for this corridor.
   Front edge/street/name assignment = derived from footprint + street
   + named-place data; style/materials/awning/sign trade = seeded
   estimate from era-documented distributions (NPS Preservation
   Brief 11 timeline). Current business names show only in modern
   eras; past eras wear generic trade signs, never a guessed tenant.
   Unknown-year buildings (all Sarnia) ghost in past eras like the
   building layer. Geometry: merged vertex-colour tiles, rebuilt on
   era snap; near detail downtown, simplified corridors/big-box.
   the maintainer 2026-12-25 12:40 EST downtown fidelity pass: district/street
   facade profiles from open heritage records + public photo
   descriptions (research-downtown-facades.md). This generic lane
   cannot operate live Street View, so no Street View was viewed;
   profiles are bracketed/estimated, never per-building measured,
   and murals are abstract colour approximations, not copied art. */
(function (global) {
'use strict';

/* ---------- deterministic seeding ---------- */
function hash32(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){
  h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;}
function mix(h){h=Math.imul(h^ (h>>>16),0x45d9f3b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967296;}
function rand(seed,salt){return mix(hash32(String(seed)+'|'+salt));}
function randYear(seed,salt,lo,hi){return lo+Math.floor(rand(seed,salt)*(hi-lo+1));}
function pick(seed,salt,table){var t=0,i;for(i=0;i<table.length;i++)t+=table[i][1];
  var r=rand(seed,salt)*t;for(i=0;i<table.length;i++){r-=table[i][1];
  if(r<0)return table[i][0];}return table[table.length-1][0];}

/* ---------- era style life history ----------
   Waves (NPS Brief 11 + local district history): wood storefronts
   1880s -> plate glass + prism transoms 1900s-20s -> vitrolite /
   streamline 1930s -> aluminum 1950s -> mansard/remodel 1970s ->
   restoration / modern 1990s+. Each building keeps its style until
   a seeded remodel wave takes it; downtown restoration is likelier. */
var STYLES=['wood','plate','vitrolite','aluminum','mansard','modern'];
function originalStyle(built,seed){
  if(built<1895)return 'wood';
  if(built<1928)return rand(seed,'orig')<0.82?'plate':'wood';
  if(built<1946)return pick(seed,'orig',[['vitrolite',55],['plate',45]]);
  if(built<1968)return pick(seed,'orig',[['aluminum',70],['vitrolite',30]]);
  if(built<1988)return pick(seed,'orig',[['mansard',55],['aluminum',45]]);
  return 'modern';
}
function styleFor(rec,eraYear){
  /* unknown-year ghosts wear the period style of the era shown,
     never a future style in a past era */
  var built=rec.year?(rec.built||1950)
    :((rec.built||1950)>eraYear?eraYear-20:rec.built);
  var seed=rec.seed,dt=rec.district==='downtown-ph'||rec.district==='downtown-sarnia';
  var style=originalStyle(built,seed);
  var waves=[
    {to:'plate',    lo:1900,hi:1926,p:0.78},
    {to:'vitrolite',lo:1931,hi:1942,p:dt?0.42:0.30},
    {to:'aluminum', lo:1950,hi:1966,p:0.58},
    {to:'mansard',  lo:1968,hi:1984,p:dt?0.30:0.48},
    {to:'modern',   lo:1990,hi:2016,p:dt?0.72:0.55}];
  for(var i=0;i<waves.length;i++){var w=waves[i];
    if(built>w.hi)continue;
    var yr=randYear(seed,'wave'+w.to,w.lo,w.hi);
    if(eraYear>=yr&&rand(seed,'take'+w.to)<w.p)style=w.to;
  }
  return style;
}
var TRADES=['DRY GOODS','GROCER','DRUGS','HARDWARE','CAFE','BAKERY',
  'CLOTHING','FURNITURE','JEWELER','BARBER','BOOKS','SHOES','MEATS',
  'TOBACCO','HATS','MILLINERY','CONFECTIONERY','RESTAURANT','HOTEL',
  'BANK','OFFICES','THEATRE','GARAGE','DEPARTMENT STORE','FIVE AND DIME'];
function tradeFor(rec){
  if(rec.kind==='food')return pick(rec.seed,'trade',[['CAFE',5],['RESTAURANT',4],['BAKERY',2]]);
  if(rec.kind==='hotel')return 'HOTEL';
  if(rec.kind==='office')return pick(rec.seed,'trade',[['OFFICES',6],['BANK',2]]);
  if(rec.kind==='theater'||rec.kind==='leisure')return 'THEATRE';
  if(rec.kind==='wholesale')return 'HARDWARE';
  return TRADES[Math.floor(rand(rec.seed,'trade')*18)];
}
function signTextFor(rec,eraYear){
  if(rec.name&&eraYear>=1990)return rec.name.toUpperCase();
  return tradeFor(rec);
}

/* ---------- palettes per style ---------- */
function rgb(hex){return[(hex>>16)&255,(hex>>8)&255,hex&255];}
var PAL={
 wood:{pier:[0x6b4a33,0x7a5540,0x5d4030],bulk:[0x4e3626,0x5d4030],
   trim:[0xe6dcc4,0xd8c9a8],signBg:[0x2e2118,0x3a2a1c,0x24382c],
   awn:[0x8a7a5c,0x6e5a44,0x7a6a52],glass:0x2a3436,transom:0x9db3a8,
   door:0x3a2a1c,upper:[0x8a5a44,0x9a6a50,0x7a5040]},
 plate:{pier:[0x8a4f3a,0x9a5a42,0x7a4634,0xb09a7a],bulk:[0x3f4a44,0x54443a,0x2e3a34],
   trim:[0xe8e0cc,0xd9cfb4],signBg:[0x22282c,0x2c3438,0x3a2e24,0x24382c],
   awn:[0x2e5a4c,0x7a2e2a,0x2a3a5c,0x8a7a5c],glass:0x24383e,transom:0xb8c8b0,
   door:0x2e2620,upper:[0x8a4f3a,0x9a5a42,0xa8765a,0xb09a7a]},
 vitrolite:{pier:[0x1e2a2c,0x24383a,0x3a2a2e,0x2c2c34],bulk:[0x141c1e,0x1e2a2c,0x40242a],
   trim:[0xc8ccd0,0xd8dce0],signBg:[0x10181a,0x1c2a2c,0x30181e],
   awn:[0x24383a,0x5c2430],glass:0x1e3038,transom:0x8aa8a0,
   door:0x14181a,upper:[0x9a7a5e,0x8a6a52,0xa88a6c]},
 aluminum:{pier:[0xb8bcc0,0xa8adb2,0xc4c8cc],bulk:[0x7a8288,0x8a9298,0x6a7278],
   trim:[0xe8ecee,0xd8dde0],signBg:[0x2a4a6a,0x6a2a2a,0x2a5c44,0xe8e4da],
   awn:[0x3a6a8a,0x8a3a3a,0x3a7a5c],glass:0x2c4048,transom:0x9ab0b8,
   door:0x3a4248,upper:[0xb0a08c,0xa89a84,0xbcb09a]},
 mansard:{pier:[0x6a5548,0x7a6552,0x5c4a3e],bulk:[0x4a3a30,0x5c4a3c],
   trim:[0xd8cbb2,0xcbbfa2],signBg:[0x4a3626,0x5c4430,0x2e2a26],
   awn:[0x5c4430,0x6e5238],glass:0x2a363c,transom:0x6a7a76,
   door:0x33281e,upper:[0xa08a72,0x96826c,0xb09a80]},
 modern:{pier:[0x9a8a76,0x8a5a44,0xb0a08c,0x6a7278],bulk:[0x3a4248,0x2e363c,0x54443a],
   trim:[0xf0ece2,0xe2dcc8],signBg:[0x1c2428,0x24382c,0x40242a,0x2a3a5c],
   awn:[0x2e5a4c,0x7a2e2a,0x2a3a5c,0x24383a],glass:0x2c424c,transom:0xa8bcb2,
   door:0x22282c,upper:[0x9a6a50,0xa88a6c,0xb09a7a,0x8a9298]}
};
function palPick(rec,style,key){
  var t=PAL[style][key];
  if(Array.isArray(t)&&Array.isArray(t[0])===false&&typeof t[0]==='number'&&t.length===3&&key!=='pier')
    return t;
  var v=t[Math.floor(rand(rec.seed,key+style)*t.length)];
  return typeof v==='number'?rgb(v):v;
}
function shade(c,f){return c.map(function(v){
  return Math.max(0,Math.min(255,Math.round(v*f)));});}

/* ---------- downtown facade profiles (2026-12-25) ----------
   Open-source look-notes, not imagery: Port Huron's Military Road
   district is predominantly red/brown brick commercial blocks with
   segmental or round upper arches, stone/iron caps and bracketed
   cornices (Dowling/Howard evidence); Sarnia's surviving Victorian
   Christina/Front/Lochiel stock mixes red brick, buff Wawanosh
   brick and granite/stone lintels, with much plainer post-1953
   tornado rebuilding. Street determines the profile; seed only
   chooses within the documented local material family. Tier is
   bracketed for district character, estimated for this building. */
var FACADE_PROFILES={
 'ph-huron-military':{tier:'bracketed-district/estimated-building',
   upper:[0x7d4032,0x8a4a38,0x93543e,0x744034,0xa06a4c],
   pier:[0x6f3a30,0x7d4636,0x5f4638],trim:[0xe4d7ba,0xd8c9a8,0xcbb98f],
   frame:[0x24382c,0x22282c,0x40242a],awn:[0x2e5a4c,0x7a2e2a,0x2a3a5c,0x24383a],
   signBg:[0x1c2428,0x24382c,0x40242a],arch:'segmental',cornice:'bracketed'},
 'ph-quay-water':{tier:'bracketed-district/estimated-building',
   upper:[0x8a5540,0x9a6a50,0xb09a7a,0x7a6a58,0xa88a6c],
   pier:[0x74503e,0x85604a,0x5f5648],trim:[0xe8e0cc,0xd9cfb4],
   frame:[0x2c3438,0x24382c,0x3a2e24],awn:[0x2e5a4c,0x3a6a8a,0x7a2e2a],
   signBg:[0x22282c,0x2a3a5c,0x24382c],arch:'segmental',cornice:'stepped'},
 'ph-downtown-mixed':{tier:'estimated',
   upper:[0x8a5a44,0x9a6a50,0xa88a6c,0xb0a08c,0x8a9298],
   pier:[0x77503e,0x8a6a52,0x6a7278],trim:[0xe8e0cc,0xd8dde0],
   frame:[0x22282c,0x24382c,0x3a4248],awn:[0x2e5a4c,0x7a2e2a,0x2a3a5c],
   signBg:[0x1c2428,0x24382c,0x2a3a5c],arch:'flat',cornice:'stepped'},
 'sarnia-christina-front':{tier:'bracketed-district/estimated-building',
   upper:[0x7d4032,0x8f4f3a,0xc0a06a,0xb28c58,0x9a6a50],
   pier:[0x6f3a30,0xa88858,0x7d4636],trim:[0xd8d2c4,0xcabf9f,0xe2dcc8],
   frame:[0x22282c,0x24383a,0x40242a],awn:[0x7a2e2a,0x2e5a4c,0x2a3a5c,0x24383a],
   signBg:[0x1c2428,0x40242a,0x24382c],arch:'segmental',cornice:'bracketed'},
 'sarnia-downtown-mixed':{tier:'estimated',
   upper:[0x8f4f3a,0xb28c58,0xa88a6c,0x9a8a76,0x8a9298],
   pier:[0x7d4636,0x9a7a52,0x6a7278],trim:[0xe2dcc8,0xd8dde0],
   frame:[0x22282c,0x24383a,0x3a4248],awn:[0x7a2e2a,0x2e5a4c,0x3a6a8a],
   signBg:[0x1c2428,0x40242a,0x2a3a5c],arch:'flat',cornice:'stepped'}
};
function facadeProfile(rec,eraYear){
  if(rec.district!=='downtown-ph'&&rec.district!=='downtown-sarnia')return null;
  var street=(rec.street||'').toLowerCase(),key;
  if(rec.district==='downtown-ph'){
    key=/huron avenue|military street/.test(street)?'ph-huron-military':
      /quay street|water street|grand river/.test(street)?'ph-quay-water':
      'ph-downtown-mixed';
  }else{
    key=/christina street|front street|lochiel street/.test(street)?
      'sarnia-christina-front':'sarnia-downtown-mixed';
  }
  var base=FACADE_PROFILES[key];
  function choose(list,salt){
    return rgb(list[Math.floor(rand(rec.seed,salt+key)*list.length)]);}
  /* Modern painted-brick minority downtown; never backdated. */
  var painted=eraYear>=1990&&rand(rec.seed,'painted'+key)<0.16;
  var upper=painted?choose([0xd8d2c4,0xb8c0c4,0x9fb0a4,0xc4b49a],'paint'):
    choose(base.upper,'upper');
  var mural=null;
  /* Abstract public-art colour fields only. Named anchors are
     documented in research; exact artwork is not reproduced. */
  if(eraYear>=2025&&/alpine cycles/i.test(rec.name||''))
    mural={kind:'postcard-bands',from:2025,tier:'documented-location/abstract-art'};
  else if(eraYear>=2020&&rec.district==='downtown-ph'&&
      /huron avenue|quay street/.test(street)&&rand(rec.seed,'mural-ph')<0.10)
    mural={kind:'river-bands',from:2020,tier:'estimated-placement/abstract-art'};
  else if(eraYear>=2020&&rec.district==='downtown-sarnia'&&
      /christina street|front street|cromwell street/.test(street)&&
      rand(rec.seed,'mural-sarnia')<0.10)
    mural={kind:'welcome-bands',from:2020,tier:'estimated-placement/abstract-art'};
  return {key:key,tier:base.tier,upper:upper,pier:choose(base.pier,'pier'),
    trim:choose(base.trim,'trim'),frame:choose(base.frame,'frame'),
    awn:choose(base.awn,'awn'),signBg:choose(base.signBg,'sign'),
    arch:eraYear<1935?base.arch:(base.arch==='segmental'&&
      rand(rec.seed,'arch-survive')<0.72?'segmental':'flat'),
    cornice:base.cornice,painted:painted,mural:mural};
}

/* ---------- candidate selection (derived frontage) ---------- */
var KINDS={retail:1,food:1,commercial:1,office:1,hotel:1,leisure:1,
  theater:1,wholesale:1,civic:1,government:1,library:1,college:1,
  funeral:1,health:1,hospital:1,care:1};
var PRIORITY=/huron avenue|military street|water street|christina street|front street|lochiel street|exmouth street/i;
function districtOf(cx,cz,side,streetName){
  if(side===0&&cx>1650&&cx<2450&&cz>2050&&cz<3350)return 'downtown-ph';
  if(side===1&&cx>3150&&cx<3950&&cz>2350&&cz<3550)return 'downtown-sarnia';
  if(PRIORITY.test(streetName||''))return side?'priority-sarnia':'priority-ph';
  return side?'corridor-sarnia':'corridor-ph';
}
function selectRecords(buildings,index,streets,exclusions){
  /* street point grid, segments densified to ~15 m */
  var grid=new Map();
  function gridAdd(x,z,name,cls){
    var k=Math.floor(x/60)+','+Math.floor(z/60);
    if(!grid.has(k))grid.set(k,[]);grid.get(k).push([x,z,name,cls]);}
  (streets.segments||[]).forEach(function(seg){
    if(/service|path|footway|cycleway|steps|track/.test(seg.class||''))return;
    var pts=seg.pts||[];
    for(var i=0;i<pts.length-1;i++){
      var x1=pts[i][0],z1=pts[i][1],x2=pts[i+1][0],z2=pts[i+1][1];
      var len=Math.hypot(x2-x1,z2-z1),steps=Math.max(1,Math.ceil(len/15));
      for(var s=0;s<=steps;s++)gridAdd(x1+(x2-x1)*s/steps,z1+(z2-z1)*s/steps,seg.name||'',seg.class||'');
    }});
  function nearestStreet(cx,cz){
    var best=1e18,hit=null;
    for(var gx=-2;gx<=2;gx++)for(var gz=-2;gz<=2;gz++){
      var cell=grid.get((Math.floor(cx/60)+gx)+','+(Math.floor(cz/60)+gz));
      if(!cell)continue;
      for(var i=0;i<cell.length;i++){var p=cell[i];
        var d=(p[0]-cx)*(p[0]-cx)+(p[1]-cz)*(p[1]-cz);
        if(d<best){best=d;hit=p;}}}
    return hit?{d:Math.sqrt(best),x:hit[0],z:hit[1],name:hit[2],cls:hit[3]}:null;
  }
  /* named-place grid for real sign names */
  var nameGrid=new Map();
  ((index&&index.named)||[]).forEach(function(nm){
    if(/^\d+$/.test(nm[0]))return;
    var k=Math.floor(nm[1]/60)+','+Math.floor(nm[2]/60);
    if(!nameGrid.has(k))nameGrid.set(k,[]);nameGrid.get(k).push(nm);});
  function nearestName(cx,cz,maxD){
    var best=maxD,hit=null;
    for(var gx=-1;gx<=1;gx++)for(var gz=-1;gz<=1;gz++){
      var cell=nameGrid.get((Math.floor(cx/60)+gx)+','+(Math.floor(cz/60)+gz));
      if(!cell)continue;
      for(var i=0;i<cell.length;i++){var nm=cell[i];
        var d=Math.hypot(nm[1]-cx,nm[2]-cz);
        if(d<best){best=d;hit=nm[0];}}}
    return hit;
  }
  var records=[];
  buildings.b.forEach(function(b){
    var h=b[0],kind=buildings.kinds[b[1]],year=b[2],side=b[3],flat=b[4];
    var downtownGuess=false;
    var n=flat.length/2,cx=0,cz=0,i;
    for(i=0;i<n;i++){cx+=flat[2*i];cz+=flat[2*i+1];}cx/=n;cz/=n;
    downtownGuess=(side===0&&cx>1650&&cx<2450&&cz>2050&&cz<3350)||
      (side===1&&cx>3150&&cx<3950&&cz>2350&&cz<3550);
    if(!KINDS[kind]&&!(downtownGuess&&(kind==='apartments'||kind==='condo')))return;
    if(h<3)return;
    var area=0;
    for(i=0;i<n;i++){var j=(i+1)%n;
      area+=flat[2*i]*flat[2*j+1]-flat[2*j]*flat[2*i+1];}
    area=Math.abs(area)/2;
    if(area<35||area>14000)return;
    for(i=0;i<(exclusions||[]).length;i++)
      if(Math.hypot(cx-exclusions[i][0],cz-exclusions[i][1])<exclusions[i][2])return;
    var st=nearestStreet(cx,cz);
    if(!st||st.d>48)return;
    var fx=(st.x-cx)/Math.max(st.d,1),fz=(st.z-cz)/Math.max(st.d,1);
    var best=null;
    for(i=0;i<n;i++){var j2=(i+1)%n;
      var x1=flat[2*i],z1=flat[2*i+1],x2=flat[2*j2],z2=flat[2*j2+1];
      var el=Math.hypot(x2-x1,z2-z1);if(el<4.5)continue;
      var mx=(x1+x2)/2,mz=(z1+z2)/2;
      var nx=mx-cx,nz=mz-cz,nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;
      var align=nx*fx+nz*fz;
      var score=align*2+Math.min(el,32)/32-Math.hypot(mx-st.x,mz-st.z)/90;
      if(!best||score>best.score)
        best={score:score,el:el,align:align,x1:x1,z1:z1,x2:x2,z2:z2,mx:mx,mz:mz,nx:nx,nz:nz};}
    if(!best||best.align<0.35)return;
    var district=districtOf(cx,cz,side,st.name);
    var seed='sf'+Math.round(cx*10)+','+Math.round(cz*10);
    /* unknown year: seeded assumed build year for style only,
       labelled estimated; visibility still ghosts in past eras */
    var built=year||(district.indexOf('downtown')===0
      ?randYear(seed,'built',1885,1928)
      :randYear(seed,'built',1946,1996));
    var name=nearestName(cx,cz,Math.max(20,Math.min(42,Math.sqrt(area)*1.1)));
    var detail=(district.indexOf('downtown')===0||district.indexOf('priority')===0)
      ?2:(area>3500||best.el>70?0:1);
    records.push({kind:kind,year:year||0,built:built,side:side,h:h,area:area,
      cx:cx,cz:cz,street:st.name,district:district,seed:seed,name:name,
      detail:detail,front:best,
      tier:year?'derived-front/estimated-style':'estimated'});
  });
  return records;
}

/* ---------- geometry builder (browser, THREE global) ---------- */
function buildStorefronts(opts){
  var THREE=opts.THREE,scene=opts.scene,groundY=opts.groundY,COARSE=opts.COARSE;
  var records=selectRecords(opts.buildings,opts.index,opts.streets,opts.exclusions||[]);
  /* sign atlas: real names + generic trades, light text on transparent */
  var texts=new Set(TRADES);
  records.forEach(function(r){if(r.name)texts.add(r.name.toUpperCase());});
  var textList=[...texts];
  var cellW=512,cellH=64,cols=8,rows=Math.ceil(textList.length/cols);
  var cv=document.createElement('canvas');cv.width=cols*cellW;cv.height=rows*cellH;
  var ctx=cv.getContext('2d');var uvMap=new Map();
  textList.forEach(function(t,i){
    var x=(i%cols)*cellW,y=Math.floor(i/cols)*cellH;
    ctx.clearRect(x,y,cellW,cellH);
    ctx.fillStyle='#f4ecd8';ctx.textAlign='center';ctx.textBaseline='middle';
    var fs=40;ctx.font='bold '+fs+'px Georgia, serif';
    while(ctx.measureText(t).width>cellW-36&&fs>13){fs-=2;
      ctx.font='bold '+fs+'px Georgia, serif';}
    ctx.fillText(t,x+cellW/2,y+cellH/2+2);
    uvMap.set(t,[x/cv.width,1-(y+cellH)/cv.height,(x+cellW)/cv.width,1-y/cv.height]);
  });
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=COARSE?2:8;
  /* persistent tile meshes: solid/unknown x main/glass/sign */
  var TILE=1000,tiles=new Map();
  var mainMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  var glassMat=new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,
    specular:0x8fb4c4,side:THREE.DoubleSide});
  var signMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,
    side:THREE.DoubleSide,depthWrite:false});
  var ghostMain=mainMat.clone();ghostMain.transparent=true;
  var ghostGlass=glassMat.clone();ghostGlass.transparent=true;
  var ghostSign=signMat.clone();
  function tileFor(x,z,unknown){
    var tx=Math.floor(x/TILE),tz=Math.floor(z/TILE);
    var k=tx+','+tz+','+(unknown?1:0);
    if(!tiles.has(k)){
      var mk=function(mat){var m=new THREE.Mesh(new THREE.BufferGeometry(),mat);
        m.frustumCulled=false;scene.add(m);return m;};
      var t={tx:tx,tz:tz,unknown:unknown,
        main:mk(unknown?ghostMain:mainMat),
        glass:mk(unknown?ghostGlass:glassMat),
        sign:mk(unknown?ghostSign:signMat)};
      t.sign.renderOrder=4;
      tiles.set(k,t);
      if(opts.cullTiles){
        var r=COARSE?2800:4000,cx=tx*TILE+500,cz=tz*TILE+500;
        opts.cullTiles.push({mesh:t.main,x:cx,z:cz,r:r});
        opts.cullTiles.push({mesh:t.glass,x:cx,z:cz,r:r});
        opts.cullTiles.push({mesh:t.sign,x:cx,z:cz,r:r});
      }
    }
    return tiles.get(k);
  }
  records.forEach(function(r){tileFor(r.cx,r.cz,!r.year);});

  /* quad helpers in storefront local frame:
     u along front (tangent), d outward from facade plane, y up.
     Origin at front-edge midpoint, base = ground there. */
  function frame(r){
    var f=r.front;
    var tx=(f.x2-f.x1)/f.el,tz=(f.z2-f.z1)/f.el;
    /* outward normal: perpendicular to tangent, toward street side */
    var nx=-tz,nz=tx;
    if(nx*f.nx+nz*f.nz<0){nx=-nx;nz=-nz;}
    var base=Math.max(groundY(f.mx,f.mz),0);
    return {tx:tx,tz:tz,nx:nx,nz:nz,mx:f.mx,mz:f.mz,base:base,w:f.el};
  }
  function pt(F,u,d,y){return [F.mx+F.tx*u+F.nx*d,F.base+y,F.mz+F.tz*u+F.nz*d];}
  function quad(arr,F,u1,d1,y1,u2,d2,y2,u3,d3,y3,u4,d4,y4,col){
    var a=pt(F,u1,d1,y1),b=pt(F,u2,d2,y2),c=pt(F,u3,d3,y3),e=pt(F,u4,d4,y4);
    arr.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],
               a[0],a[1],a[2],c[0],c[1],c[2],e[0],e[1],e[2]);
    for(var i=0;i<6;i++)arr.C.push(col[0],col[1],col[2]);
  }
  /* flat panel on facade plane at depth d */
  function panel(arr,F,u0,u1,y0,y1,d,col){
    quad(arr,F,u0,d,y0,u1,d,y0,u1,d,y1,u0,d,y1,col);}
  /* box-ish slab: front panel + top + sides (depth d0..d1) */
  function slab(arr,F,u0,u1,y0,y1,d0,d1,col){
    panel(arr,F,u0,u1,y0,y1,d1,col);
    quad(arr,F,u0,d0,y1,u1,d0,y1,u1,d1,y1,u0,d1,y1,col);
    quad(arr,F,u0,d1,y0,u0,d0,y0,u0,d0,y1,u0,d1,y1,col);
    quad(arr,F,u1,d0,y0,u1,d1,y0,u1,d1,y1,u1,d0,y1,col);
  }
  function signQuad(arr,F,u0,u1,y0,y1,d,text){
    var uv=uvMap.get(text);if(!uv)return;
    var a=pt(F,u0,d,y0),b=pt(F,u1,d,y0),c=pt(F,u1,d,y1),e=pt(F,u0,d,y1);
    arr.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],
               a[0],a[1],a[2],c[0],c[1],c[2],e[0],e[1],e[2]);
    arr.UV.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],
                uv[0],uv[1],uv[2],uv[3],uv[0],uv[3]);
  }

  function buildOne(r,eraYear,main,glass,sign){
    var style=styleFor(r,eraYear),F=frame(r);
    var W=Math.min(F.w,90),hw=W/2,detail=r.detail;
    var profile=facadeProfile(r,eraYear);
    var pier=palPick(r,style,'pier'),bulk=palPick(r,style,'bulk'),
        trim=palPick(r,style,'trim'),signBg=palPick(r,style,'signBg'),
        awnC=palPick(r,style,'awn'),upper=palPick(r,style,'upper'),
        glassC=rgb(PAL[style].glass),transC=rgb(PAL[style].transom),
        doorC=rgb(PAL[style].door);
    if(profile){
      upper=profile.upper;trim=profile.trim;awnC=profile.awn;
      /* Historic masonry piers survive storefront remodels; modern
         framing colour comes from the district profile. */
      if(style==='wood'||style==='plate'||style==='modern')pier=profile.pier;
      bulk=profile.frame;doorC=profile.frame;
      if(eraYear>=1990)signBg=profile.signBg;
    }
    var groundH=Math.min(4.6,Math.max(3.4,r.h*0.62)); /* storefront zone */
    if(r.h>9)groundH=4.6;
    var signH=style==='wood'?0.85:style==='vitrolite'?0.95:0.8;
    var transH=style==='plate'?0.72:style==='wood'?0.5:style==='modern'?0.42:0.3;
    var bulkH=style==='aluminum'||style==='modern'?0.35:0.72;
    var topY=groundH,signY0=topY-signH,transY1=signY0,transY0=transY1-transH;
    var glassY1=transY0,glassY0=bulkH;
    /* bays by width: historic ~4-6 m structural bays */
    var bayW=detail===0?9:style==='wood'?4.2:5.2;
    var bays=Math.max(1,Math.min(14,Math.round(W/bayW)));
    var bw=W/bays;
    var doorBay=Math.floor(rand(r.seed,'doorbay')*bays);
    if(detail===0)doorBay=Math.floor(bays/2);
    /* upper facade wash (brick/stone tone) above storefront zone */
    if(r.h>groundH+0.8){
      var capY=Math.min(r.h,groundH+16);
      panel(main,F,-hw,hw,groundH,capY,0.06,upper);
      if(profile&&detail===2){
        /* Brick coursing + tint variation: original procedural
           texture, readable at street level without image textures.
           Painted brick keeps fainter courses. */
        var course=shade(upper,profile.painted?0.94:0.82);
        for(var cy=groundH+0.42;cy<capY-0.55;cy+=0.46)
          panel(main,F,-hw,hw,cy,cy+0.035,0.075,course);
        var patches=Math.max(3,Math.min(18,Math.round(W/2.2)));
        for(var pi=0;pi<patches;pi++){
          var px=-hw+rand(r.seed,'brickpatch'+pi)*Math.max(1,W-2.4);
          var py=groundH+0.35+rand(r.seed,'brickpatchy'+pi)*
            Math.max(0.5,capY-groundH-1.2);
          panel(main,F,px,px+1.5+rand(r.seed,'brickpatchw'+pi)*2.2,
            py,py+0.55,0.072,shade(upper,0.92+
              rand(r.seed,'brickpatchf'+pi)*0.16));
        }
        /* String courses divide historic upper floors. */
        for(var sy=groundH+3.25;sy<capY-0.7;sy+=3.1)
          slab(main,F,-hw,hw,sy,sy+0.16,0.05,0.2,trim);
        if(profile.mural&&capY-groundH>2.2){
          /* Abstract river/postcard/welcome colour bands. This is a
             location cue, deliberately not a copy of mural artwork. */
          var muralCols=[rgb(0x2a6a8a),rgb(0xd8a03c),rgb(0x7a2e2a),
            rgb(0x2e7a5c),rgb(0xe4d7ba)];
          var mY0=groundH+0.45,mY1=Math.min(capY-0.75,groundH+3.0);
          for(var mi2=0;mi2<5;mi2++){
            var mx0=-hw+W*mi2/5,mx1=-hw+W*(mi2+1)/5;
            panel(main,F,mx0,mx1,mY0+((mi2%2)*0.28),mY1-((mi2%3)*0.18),
              0.09,muralCols[mi2]);
          }
        }
      }
      /* cornice / parapet cap */
      if(detail>0){
        slab(main,F,-hw-0.15,hw+0.15,capY-0.42,capY-0.12,0,0.34,trim);
        slab(main,F,-hw-0.22,hw+0.22,capY-0.14,capY+0.08,0,0.44,trim);
        if(detail===2&&(!profile||profile.cornice==='bracketed')&&
            style!=='aluminum'&&style!=='modern'){
          var dn=Math.floor(W/0.55);
          for(var di=0;di<dn;di++){var du=-hw+0.3+di*0.55;
            panel(main,F,du,du+0.24,capY-0.68,capY-0.42,0.2,trim);}
        }
        if(profile&&detail===2&&W>8){
          /* Raised centre parapet/date-block rhythm seen on local
             commercial blocks; no invented date numerals. */
          var pw=Math.min(4.2,W*0.28);
          slab(main,F,-pw/2,pw/2,capY+0.08,capY+0.48,0,0.3,upper);
          slab(main,F,-pw/2-0.12,pw/2+0.12,capY+0.48,capY+0.62,0,0.38,trim);
        }
      }
      /* upper window rhythm */
      var floors=Math.max(1,Math.floor((Math.min(r.h,groundH+16)-groundH-0.6)/3.1));
      if(detail>0)for(var fl=0;fl<floors;fl++){
        var wy=groundH+0.85+fl*3.1;if(wy+1.7>capY-0.5)break;
        var nw=Math.max(1,Math.min(16,Math.round(W/2.7)));
        for(var wi=0;wi<nw;wi++){
          var wu=-hw+(wi+0.5)*(W/nw);
          var ww=style==='aluminum'||style==='modern'?1.35:0.95;
          var wh=style==='wood'||style==='plate'?1.85:1.45;
          panel(main,F,wu-ww/2-0.09,wu+ww/2+0.09,wy-0.09,wy+wh+0.09,0.1,trim);
          panel(glass,F,wu-ww/2,wu+ww/2,wy,wy+wh,0.14,glassC);
          if(detail===2){
            if(profile&&profile.arch==='segmental'){
              /* Stepped segmental/round arch head + keystone. */
              panel(main,F,wu-ww/2-0.16,wu+ww/2+0.16,wy+wh+0.08,wy+wh+0.24,0.17,trim);
              panel(main,F,wu-ww/2-0.05,wu+ww/2+0.05,wy+wh+0.24,wy+wh+0.38,0.18,trim);
              panel(main,F,wu-0.11,wu+0.11,wy+wh+0.12,wy+wh+0.46,0.21,trim);
            }else{
              panel(main,F,wu-ww/2-0.14,wu+ww/2+0.14,wy+wh+0.09,wy+wh+0.3,0.16,trim);
            }
            panel(main,F,wu-ww/2-0.14,wu+ww/2+0.14,wy-0.24,wy-0.09,0.18,trim);
            if(style!=='aluminum'&&style!=='modern')
              panel(main,F,wu-0.035,wu+0.035,wy,wy+wh,0.17,trim);
          }
        }
      }
    }
    /* sign band + text */
    slab(main,F,-hw,hw,signY0,topY,0,style==='vitrolite'?0.3:0.18,signBg);
    var text=signTextFor(r,eraYear);
    var textW=Math.min(W*0.92,Math.max(3.2,text.length*0.62));
    signQuad(sign,F,-textW/2,textW/2,signY0+0.08,topY-0.08,
      (style==='vitrolite'?0.3:0.18)+0.03,text);
    /* mansard band above sign (1970s remodel) */
    if(style==='mansard')
      quad(main,F,-hw,0.05,topY,hw,0.05,topY,hw,0.85,topY+1.15,-hw,0.85,topY+1.15,
        palPick(r,style,'pier'));
    /* piers + bays */
    var pierW=style==='wood'?0.34:style==='aluminum'||style==='modern'?0.22:0.52;
    for(var bi=0;bi<=bays;bi++){
      var pu=-hw+bi*bw;
      slab(main,F,pu-pierW/2,pu+pierW/2,0,signY0,0,0.22,pier);
      if(detail===2&&(style==='plate'||style==='wood'))
        panel(main,F,pu-pierW/2-0.07,pu+pierW/2+0.07,signY0-0.34,signY0,0.26,trim);
    }
    var awning=detail>0&&rand(r.seed,'awning'+style)<
      (style==='wood'?0.55:style==='plate'?0.68:style==='vitrolite'?0.18:
       style==='aluminum'?0.3:style==='mansard'?0.12:0.5);
    for(var b=0;b<bays;b++){
      var u0=-hw+b*bw+pierW/2,u1=-hw+(b+1)*bw-pierW/2,uc=(u0+u1)/2;
      /* transom */
      if(transH>0.05){
        panel(glass,F,u0,u1,transY0,transY1,0.1,transC);
        if(detail===2&&(style==='plate'||style==='wood')){
          var tm=Math.max(2,Math.round((u1-u0)/0.62));
          for(var ti=1;ti<tm;ti++){var tu=u0+(u1-u0)*ti/tm;
            panel(main,F,tu-0.03,tu+0.03,transY0,transY1,0.13,trim);}
        }
      }
      if(b===doorBay){
        /* recessed entry: angled display cheeks + door set back */
        var rec=detail===0?0.5:1.25,dw=Math.min(1.7,(u1-u0)*0.52);
        var du0=uc-dw/2,du1=uc+dw/2;
        /* cheek glass angled from facade to door jamb */
        quad(glass,F,u0,0.1,glassY0,du0,-rec,glassY0,du0,-rec,glassY1,u0,0.1,glassY1,glassC);
        quad(glass,F,du1,-rec,glassY0,u1,0.1,glassY0,u1,0.1,glassY1,du1,-rec,glassY1,glassC);
        panel(main,F,u0,du0,0,bulkH,0.1,bulk);
        panel(main,F,du1,u1,0,bulkH,0.1,bulk);
        /* door: frame, glazed leaf, handle, threshold */
        panel(main,F,du0-0.09,du1+0.09,0,glassY1+0.02,-rec,trim);
        panel(main,F,du0,du1,0,glassY1,-rec+0.05,doorC);
        panel(glass,F,du0+0.18,du1-0.18,bulkH+0.25,glassY1-0.22,-rec+0.09,glassC);
        if(detail===2)panel(main,F,du1-0.3,du1-0.22,0.95,1.35,-rec+0.13,rgb(0xc9a227));
        quad(main,F,du0-0.2,0.55,0.02,du1+0.2,0.55,0.02,du1+0.2,-rec,0.02,du0-0.2,-rec,0.02,
          rgb(0x9a968c));
        r.door={x:F.mx+F.tx*uc+F.nx*0.4,z:F.mz+F.tz*uc+F.nz*0.4,
          nx:F.nx,nz:F.nz,style:style};
      }else{
        /* display window: bulkhead, glass, mullions */
        panel(main,F,u0,u1,0,bulkH,0.12,bulk);
        if(detail===2)panel(main,F,u0,u1,bulkH-0.09,bulkH,0.17,trim);
        panel(glass,F,u0,u1,glassY0,glassY1,0.1,glassC);
        var mull=detail===0?1:(style==='wood'?3:style==='plate'?2:1);
        for(var mi=1;mi<=mull;mi++){var mu=u0+(u1-u0)*mi/(mull+1);
          panel(main,F,mu-0.035,mu+0.035,glassY0,glassY1,0.14,
            style==='aluminum'||style==='modern'?trim:bulk);}
        if(style==='wood') /* small-paned upper sash rail */
          panel(main,F,u0,u1,glassY1-0.55,glassY1-0.48,0.14,bulk);
      }
      /* awning per bay (canvas era -> metal) */
      if(awning){
        var ay=transY0-0.06,ad=style==='modern'||style==='aluminum'?1.05:1.45;
        quad(main,F,u0-0.05,0.14,ay,u1+0.05,0.14,ay,
             u1+0.05,ad,ay-0.52,u0-0.05,ad,ay-0.52,awnC);
        panel(main,F,u0-0.05,u1+0.05,ay-0.82,ay-0.52,ad,awnC); /* valance */
        if(detail===2){
          quad(main,F,u0+0.12,0.14,ay+0.75,u0+0.17,0.14,ay+0.75,
               u0+0.17,ad-0.08,ay-0.48,u0+0.12,ad-0.08,ay-0.48,rgb(0x3a3a3a));
          quad(main,F,u1-0.17,0.14,ay+0.75,u1-0.12,0.14,ay+0.75,
               u1-0.12,ad-0.08,ay-0.48,u1-0.17,ad-0.08,ay-0.48,rgb(0x3a3a3a));
        }
      }
    }
    /* blade sign, downtown seeded; neon-era brighter */
    if(detail===2&&rand(r.seed,'blade')<0.42&&eraYear>=1905){
      var bu=hw-0.4,by=signY0+0.15;
      var bladeC=eraYear>=1932&&eraYear<1975?rgb(0xb83a4a):
        eraYear>=1990?signBg:rgb(0x2c3438);
      quad(main,F,bu,0.2,by,bu,1.25,by,bu,1.25,by+1.5,bu,0.2,by+1.5,bladeC);
      quad(main,F,bu,0.2,by+1.62,bu,1.1,by+1.62,bu,1.1,by+1.72,bu,0.2,by+1.72,
        rgb(0x3a3a3a));
    }
    return style;
  }

  var counts={},builtEra=-1,timer=0;
  function rebuild(eraYear){
    builtEra=eraYear;
    var buckets=new Map();
    counts={era:eraYear,total:0,visible:0,byStyle:{},byDistrict:{},
      byDetail:{},named:0,tris:0,downtownProfiles:{},downtownRefined:0,
      murals:0};
    records.forEach(function(r){
      counts.total++;
      if(r.year&&eraYear<r.year)return;
      var t=tileFor(r.cx,r.cz,!r.year);
      var k=t.tx+','+t.tz+','+(t.unknown?1:0);
      if(!buckets.has(k))buckets.set(k,{tile:t,
        main:{P:[],C:[]},glass:{P:[],C:[]},sign:{P:[],UV:[]}});
      var bk=buckets.get(k);
      var style=buildOne(r,eraYear,bk.main,bk.glass,bk.sign);
      counts.visible++;
      counts.byStyle[style]=(counts.byStyle[style]||0)+1;
      counts.byDistrict[r.district]=(counts.byDistrict[r.district]||0)+1;
      counts.byDetail[r.detail]=(counts.byDetail[r.detail]||0)+1;
      var fp=facadeProfile(r,eraYear);
      if(fp){counts.downtownRefined++;
        counts.downtownProfiles[fp.key]=(counts.downtownProfiles[fp.key]||0)+1;
        if(fp.mural)counts.murals++;}
      if(r.name&&eraYear>=1990)counts.named++;
    });
    tiles.forEach(function(t){
      var bk=buckets.get(t.tx+','+t.tz+','+(t.unknown?1:0));
      var setGeo=function(mesh,arr,withUV){
        var g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(arr.P,3));
        if(withUV)g.setAttribute('uv',new THREE.Float32BufferAttribute(arr.UV,2));
        else g.setAttribute('color',new THREE.Uint8BufferAttribute(arr.C,3,true));
        g.computeVertexNormals();
        mesh.geometry.dispose();mesh.geometry=g;
        counts.tris+=arr.P.length/9;
      };
      if(bk){setGeo(t.main,bk.main);setGeo(t.glass,bk.glass);setGeo(t.sign,bk.sign,true);}
      else{[t.main,t.glass,t.sign].forEach(function(m){
        m.geometry.dispose();m.geometry=new THREE.BufferGeometry();});}
    });
    var ghost=eraYear<2026;
    var showGhosts=typeof PHTMGhosts==='undefined'||PHTMGhosts.on;
    [ghostMain,ghostGlass].forEach(function(m){
      m.opacity=ghost?(showGhosts?0.16:0):1;m.depthWrite=!ghost;});
    ghostSign.opacity=ghost?(showGhosts?0.25:0):1;
    counts.ghostEra=ghost;counts.ghostsShown=showGhosts;
    counts.tiles=tiles.size;
    global.__storefronts=counts;
    return counts;
  }
  function setEra(eraYear,immediate){
    var snap=Math.round(eraYear/5)*5;
    if(snap===builtEra)return;
    if(immediate){rebuild(snap);return;}
    clearTimeout(timer);
    timer=setTimeout(function(){if(snap!==builtEra)rebuild(snap);},220);
  }
  function refreshGhosts(){
    var ghost=builtEra>=0&&builtEra<2026;
    var showGhosts=typeof PHTMGhosts==='undefined'||PHTMGhosts.on;
    [ghostMain,ghostGlass].forEach(function(m){
      m.opacity=ghost?(showGhosts?0.16:0):1;m.depthWrite=!ghost;});
    ghostSign.opacity=ghost?(showGhosts?0.25:0):1;
    counts.ghostEra=ghost;counts.ghostsShown=showGhosts;}
  return {records:records,counts:function(){return counts;},
    setEra:setEra,rebuild:rebuild,refreshGhosts:refreshGhosts,
    nearestDoor:function(x,z,maxD){
      var best=null,bd=maxD||30;
      records.forEach(function(r){if(!r.door)return;
        var d=Math.hypot(r.door.x-x,r.door.z-z);
        if(d<bd){bd=d;best=r;}});
      return best;}};
}

var api={styleFor:styleFor,signTextFor:signTextFor,tradeFor:tradeFor,
  selectRecords:selectRecords,buildStorefronts:buildStorefronts,
  facadeProfile:facadeProfile,FACADE_PROFILES:FACADE_PROFILES,
  STYLES:STYLES,TRADES:TRADES};
global.PHTMStorefronts=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
