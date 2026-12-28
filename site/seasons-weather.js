/* Port Huron Time Machine — seasons & weather (standalone classic script).
 * Exposes window.PHTMSeasons. Pure functions first (Node-selftestable),
 * then init(ctx) visuals/UI. Tolerant ctx: only THREE/scene/player are
 * assumed; everything else optional.
 *
 * Honesty rules (museum-grade):
 *  - Climate normals below are ERA5-derived 1991-2020 (Open-Meteo,
 *    CC BY 4.0) from historical/climate-normals/
 *    normals_1991_2020_port_huron.csv — reanalysis, NOT station obs.
 *    Everything derived from them is labelled "estimated".
 *  - Actual-day weather IS bundled (the maintainer 2026-12-26): NOAA GHCN-Daily
 *    station records, Port Huron USC00206680 primary (1933-2026),
 *    Sarnia/Jeddo/Forest/Wyoming gap-fill back to 1871, in
 *    data/weather/<decade>.json (build_weather.py). Auto mode uses the
 *    documented record whenever one exists for the era date; dates
 *    with no record (pre-1871, gaps) fall back to normals + seeded
 *    variation and are labelled estimated. Never the reverse.
 * Research: ../research-seasons-weather.md */
(function (global) {
'use strict';

/* ---------------- pure data & functions ---------------- */
/* month: [tmeanC, tmaxC, tminC, precipMm, snowCm, windMaxMeanKmh]
 * Verbatim from normals_1991_2020_port_huron.csv (ERA5-derived). */
var NORMALS = [
  [-4.45,-1.02,-8.03,58.5,21.4,22.2], [-4.04,-0.09,-8.20,52.3,20.6,21.6],
  [ 0.40, 4.68,-3.84,57.0,13.4,21.5], [ 6.97,11.48, 2.62,84.6, 5.8,21.9],
  [13.97,18.40, 9.54,83.0, 0.1,19.8], [19.81,23.82,15.68,89.0, 0.0,18.3],
  [22.50,26.21,18.65,72.6, 0.0,17.2], [21.75,25.34,18.17,73.0, 0.0,16.7],
  [18.08,21.75,14.49,76.7, 0.0,18.5], [11.50,14.84, 8.31,76.8, 0.2,21.5],
  [ 4.83, 7.76, 2.00,66.7, 5.8,22.5], [-0.76, 1.94,-3.52,56.9,17.7,22.1]
];
var NORMALS_META = { source: 'ERA5 reanalysis via Open-Meteo, 1991-2020',
  label: 'estimated', janMeanC: -4.45, julMeanC: 22.5,
  annualPrecipMm: 847.1, annualSnowCm: 85.0 };
var LAT = 43.0, LON = -82.45;
var STATION_NAMES = ['Port Huron MI','Sarnia ON','Sarnia Polysar',
  'Sarnia Waterworks','Sarnia Airport','Sarnia Climate','Jeddo MI',
  'Forest ON','Wyoming ON']; /* Port Huron, approx */
var MONTH_DAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
var MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
/* species ids match index.html tree data t[3] / SP_FORM */
var SPECIES = ['pine','oak','maple','birch','willow','cottonwood'];

function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function lerp(a,b,t){ return a+(b-a)*t; }
function smooth(a,b,x){ var t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }
function wrapDoy(d){ d=Math.round(d); return ((d-1)%365+365)%365+1; }
function doyToMonthDay(doy){
  doy=wrapDoy(doy); var m=0;
  while (doy>MONTH_DAYS[m]){ doy-=MONTH_DAYS[m]; m++; }
  return { month:m+1, day:doy };
}
function monthDayToDoy(month,day){
  month=clamp(Math.round(month),1,12);
  day=clamp(Math.round(day),1,MONTH_DAYS[month-1]);
  var d=day; for (var i=0;i<month-1;i++) d+=MONTH_DAYS[i]; return d;
}
/* Interpolate a normals column by day-of-year (monthly values sit at
 * mid-month, wrapping Dec->Jan). */
function normalsAt(doy, col){
  doy=wrapDoy(doy);
  var mid=[], acc=0, i;
  for (i=0;i<12;i++){ mid.push(acc+MONTH_DAYS[i]/2); acc+=MONTH_DAYS[i]; }
  for (i=0;i<12;i++){
    var a=mid[i], b=mid[(i+1)%12]; if (b<a) b+=365;
    var d=doy; if (d<a && i===11) d+=365;
    if (d>=a && d<=b) return lerp(NORMALS[i][col], NORMALS[(i+1)%12][col], (d-a)/(b-a));
  }
  return NORMALS[0][col];
}
function tempNormalC(doy){ return normalsAt(doy,0); }

/* Meteorological-ish seasons with Great Lakes lag: winter is long,
 * spring late. Boundaries are a display convention, labelled as such. */
function seasonFor(doy){
  doy=wrapDoy(doy);
  if (doy>=335||doy<=59) return 'winter';        /* Dec 1 - Feb 28 */
  if (doy<=151) return 'spring';                 /* Mar 1 - May 31 */
  if (doy<=243) return 'summer';                 /* Jun 1 - Aug 31 */
  return 'fall';                                 /* Sep 1 - Nov 30 */
}
var SEASON_PRESETS = { spring:105, summer:196, fall:288, winter:15 }; /* Apr15 Jul15 Oct15 Jan15 */

/* Daylight at latitude (default Port Huron 43.0N). Sunrise/sunset are
 * local clock approximations: solar noon shifted by longitude vs the
 * EST meridian (-75) plus a crude equation-of-time term; DST ignored.
 * Good to ~10 min — a display estimate, not an almanac. */
function daylight(doy, lat){
  doy=wrapDoy(doy); lat=(lat==null?LAT:lat);
  var decl = -23.44*Math.cos(2*Math.PI*(doy+10)/365); /* degrees */
  var latR=lat*Math.PI/180, declR=decl*Math.PI/180;
  var cosH = clamp(-Math.tan(latR)*Math.tan(declR), -1, 1);
  var halfDayH = Math.acos(cosH)*180/Math.PI/15;
  var B = 2*Math.PI*(doy-81)/364;
  var eotMin = 9.87*Math.sin(2*B) - 7.53*Math.cos(B) - 1.5*Math.sin(B);
  var noon = 12 + (LON-(-75))/15*-1 - eotMin/60; /* ~12:30 EST at PH */
  return { dayOfYear:doy, lat:lat, declinationDeg:+decl.toFixed(2),
    dayLengthH:+(2*halfDayH).toFixed(2),
    sunriseH:+(noon-halfDayH).toFixed(2), sunsetH:+(noon+halfDayH).toFixed(2),
    solarNoonH:+noon.toFixed(2),
    maxSunAltDeg:+(90-Math.abs(lat-decl)).toFixed(1),
    label:'estimated (solar geometry; DST ignored)' };
}

/* Era climate offset (degC vs 1991-2020 normals). Rough, labelled
 * estimated: pre-industrial/early-1900s Great Lakes ran colder;
 * this is a dressing prior, not a reconstruction. */
function eraTempOffsetC(eraYear){
  if (eraYear==null) return 0;
  if (eraYear<1880) return -0.9;
  if (eraYear<1920) return -0.7;
  if (eraYear<1950) return -0.45;
  if (eraYear<1980) return -0.25;
  if (eraYear<2000) return -0.1;
  return 0;
}

/* Snow-cover fraction 0..1 (ground whiteness prior). Driven by the
 * normals temperature curve + snowfall climatology; era offset shifts
 * the melt/freeze shoulders. Jan ~0.85, Jul 0. */
function snowCover(doy, eraYear){
  var t = tempNormalC(doy) + eraTempOffsetC(eraYear);
  var cold = smooth(3.5, -3.5, t);            /* 1 when well below 0 */
  var snowCm = normalsAt(doy,4);
  var supply = clamp(0.35 + snowCm/22, 0, 1); /* needs snow to have fallen */
  var cover = cold*supply;
  /* spring melt lags warming; fall cover lags first snow */
  if (doy>60 && doy<150) cover = Math.max(cover, smooth(120,78,doy)*0.55*cold+cover*0.6);
  return +clamp(cover*0.92,0,0.92).toFixed(3); /* never a perfect blanket */
}

/* River-ice fraction 0..1 for the St. Clair River main channel.
 * The St. Clair is fast and icebreaker-kept, so even mid-winter it is
 * partial (shore/fast ice + floes), unlike the Black River/harbor
 * which freeze much more completely (multiplier applied in visuals).
 * Pre-1950: colder + less icebreaking -> more ice. Estimated prior. */
function iceCover(doy, eraYear){
  doy=wrapDoy(doy);
  var t = tempNormalC(doy) + eraTempOffsetC(eraYear);
  var cold = smooth(2.5, -6, t);
  /* freeze-up lags cold (river heat), breakup lags warming */
  var lag = (doy>=300||doy<=60) ? smooth(318,352,doy>300?doy:doy+365) : 1;
  var breakup = (doy>40&&doy<200) ? smooth(105,62,doy) : 1;
  var era = eraYear==null?1 : eraYear<1900?1.45 : eraYear<1950?1.3 :
            eraYear<1980?1.12 : eraYear<2000?1.0 : 0.88;
  return +clamp(cold*lag*breakup*0.52*era, 0, 0.92).toFixed(3);
}

/* Fall colour by species. Returns peak colour + amount 0..1 for the
 * day (maple/birch early, oak late, pine never). Colours are display
 * estimates; per-tree variation is added in the visual layer. */
var FALL = { /* species: [peakDoy, spreadDays, [r,g,b] linear-ish 0..1] */
  pine:[0,1,[0.10,0.22,0.12]],       oak:[296,26,[0.42,0.16,0.06]],
  maple:[284,20,[0.72,0.20,0.05]],   birch:[282,18,[0.78,0.58,0.14]],
  willow:[298,24,[0.55,0.52,0.16]],  cottonwood:[290,22,[0.72,0.55,0.16]]
};
function fallColor(species, doy){
  var name = typeof species==='number' ? (SPECIES[species]||'oak')
                                       : String(species||'oak').toLowerCase();
  var f = FALL[name] || FALL.oak;
  doy=wrapDoy(doy);
  var amount = name==='pine' ? 0 :
    Math.exp(-Math.pow((doy-f[0])/f[1],2));
  /* leaves gone after peak+spread: bare factor for the visual layer */
  var bare = name==='pine' ? 0 : smooth(f[0]+f[1]*0.7, f[0]+f[1]*1.9, doy);
  if (doy<150) bare = name==='pine'?0:1; /* leafless until spring */
  var leafOut = name==='pine'?1:smooth(105,140,doy)*(doy<300?1:1-bare);
  return { species:name, amount:+amount.toFixed(3), bare:+bare.toFixed(3),
    leafOut:+clamp(leafOut,0,1).toFixed(3),
    rgb:f[2].slice(), label:'estimated' };
}
/* Spring blossom tint strength (crabapple/cherry street trees etc.):
 * peaks late April, applied to a hashed subset of round trees. */
function blossomAmount(doy){
  doy=wrapDoy(doy);
  return +Math.exp(-Math.pow((doy-115)/13,2)).toFixed(3);
}

/* Deterministic seeded RNG (FNV-1a + mulberry32) so a given
 * date+era always yields the same estimated weather. */
function seedRand(str){
  var h=0x811c9dc5, i;
  for (i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,0x01000193); }
  return function(){
    h=(h+0x6D2B79F5)|0; var t=Math.imul(h^(h>>>15),1|h);
    t^=t+Math.imul(t^(t>>>7),61|t);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}

/* weatherFor(dateISO, eraYear, mode[, dailyLookup])
 * mode: 'auto' (default) | 'actual' | forced kind name.
 * Daily lookup: { 'YYYY-MM-DD': {tmeanC|tmaxC/tminC, precipMm,
 *   snowCm, kind?} } — window.PHTM_WEATHER_DAILY if not passed.
 * A record found => label 'documented'. Otherwise normals + seeded
 * variation => label 'estimated', actualAvailable:false. NEVER
 * labels an estimate as actual. */
function weatherFor(dateISO, eraYear, mode, dailyLookup){
  mode = mode || 'auto';
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateISO||''));
  var year = m?+m[1]:(eraYear||2026);
  var doy = m?monthDayToDoy(+m[2],+m[3]):196;
  var iso = year+'-'+String(doyToMonthDay(doy).month).padStart(2,'0')+
            '-'+String(doyToMonthDay(doy).day).padStart(2,'0');
  var lookup = dailyLookup || (typeof global!=='undefined' && global.PHTM_WEATHER_DAILY) || null;
  var raw = lookup && lookup[iso];
  if (raw && (mode==='auto'||mode==='actual')){
    /* compact GHCN record: [tmaxC*10,tminC*10,prcpMm*10,snowMm,snwdMm,
     * gustKmh,stationIdx,flags]; plain objects still accepted */
    var rec = Array.isArray(raw) ? {
      tmaxC: raw[0]==null?null:raw[0]/10, tminC: raw[1]==null?null:raw[1]/10,
      precipMm: raw[2]==null?null:raw[2]/10,
      snowCm: raw[3]==null?null:raw[3]/10,
      snowDepthCm: raw[4]==null?null:raw[4]/10,
      windKmh: raw[5], stationIdx: raw[6], flags: raw[7]||0,
      source: 'NOAA GHCN-Daily '+(STATION_NAMES[raw[6]]||'station record')
    } : raw;
    var tmean = rec.tmeanC!=null?rec.tmeanC:
      (rec.tmaxC!=null&&rec.tminC!=null?(rec.tmaxC+rec.tminC)/2:
       rec.tmaxC!=null?rec.tmaxC:rec.tminC!=null?rec.tminC:tempNormalC(doy));
    var fl = rec.flags||0;
    var kind = rec.kind || ((fl&1)?'fog':
      (rec.snowCm||0)>0.2?'snow':
      (rec.precipMm||0)>0.5?(tmean<=0.5?'snow':'rain'):'clear');
    var notes=[];
    if (fl&2) notes.push('thunderstorm recorded');
    if (fl&4) notes.push('hail recorded');
    if (fl&8) notes.push('high wind recorded');
    if (fl&16) notes.push('record high for this date');
    if (fl&32) notes.push('record low for this date');
    if (fl&64) notes.push('record rainfall for this date');
    if (fl&128) notes.push('record snowfall for this date');
    return { dateISO:iso, dayOfYear:doy, season:seasonFor(doy), kind:kind,
      tempC:+tmean.toFixed(1), tmaxC:rec.tmaxC, tminC:rec.tminC,
      precipMm:rec.precipMm||0, snowCm:rec.snowCm||0,
      snowDepthCm:rec.snowDepthCm, windKmh:rec.windKmh||null,
      flags:fl, notes:notes, label:'documented',
      source:rec.source||'daily record (PHTM_WEATHER_DAILY)',
      actualAvailable:true };
  }
  var rnd = seedRand(iso+'|'+(eraYear||year));
  var tN = tempNormalC(doy) + eraTempOffsetC(eraYear!=null?eraYear:year);
  var tempC = tN + (rnd()*2-1)*5.5;               /* day-to-day spread */
  var precipMmMonth = normalsAt(doy,3);
  var pWet = clamp(precipMmMonth/30/7.5, 0.08, 0.55); /* ~7.5mm/wet day */
  var wet = rnd() < pWet;
  var precipMm = wet ? +(2+rnd()*rnd()*22).toFixed(1) : 0;
  var kind;
  if (wet) kind = tempC<=0.5 ? 'snow' : 'rain';
  else if (rnd() < (seasonFor(doy)==='fall'?0.16:0.09)) kind='fog';
  else if (tempC>24 && rnd()<0.4) kind='haze';
  else kind='clear';
  var forced = ['clear','rain','snow','fog','haze'].indexOf(mode)>=0;
  if (forced) kind = mode;
  return { dateISO:iso, dayOfYear:doy, season:seasonFor(doy), kind:kind,
    tempC:+tempC.toFixed(1), precipMm:precipMm,
    snowCm: kind==='snow'?+(precipMm*0.9).toFixed(1):0,
    windKmh:Math.round(normalsAt(doy,5)*(0.6+rnd()*0.9)),
    label: forced?'selected (not historical)':'estimated',
    source: forced?'user-selected weather':
      '1991-2020 ERA5 normals + seeded variation (not an actual day)',
    actualAvailable:false,
    actualNote: mode==='actual' ?
      'No daily record bundled for '+iso+'; showing estimate. '+
      'Unlock: NOAA GHCN-Daily station record (see research note).' : null };
}

/* ---------------- visual / UI layer ---------------- */
var state = { doy:196, weatherMode:'auto', actualDay:false,
  weather:null, daylightInfo:null, snow:0, ice:0 };
var ctx=null, els={}, built=null, lastEra=null, lastColorKey='',
    baseFog=null, lastBgWritten=null, baseBg=null, sunWritten=null,
    hemiWritten=null, particleVel=null;

function fmtDate(doy){ var md=doyToMonthDay(doy);
  return MONTH_NAMES[md.month-1]+' '+md.day; }
function fmtHour(h){ var hh=Math.floor(h), mm=Math.round((h-hh)*60);
  if (mm===60){hh++;mm=0;} return hh+':'+String(mm).padStart(2,'0'); }

function persist(){
  try{ localStorage.setItem('phtm-seasons', JSON.stringify(
    {doy:state.doy, weatherMode:state.weatherMode, actualDay:state.actualDay}));
  }catch(e){}
}
function restore(){
  var q=null;
  try{ q=new URLSearchParams(location.search); }catch(e){}
  try{
    var s=JSON.parse(localStorage.getItem('phtm-seasons')||'null');
    if (s){ state.doy=wrapDoy(s.doy||196);
      state.weatherMode=s.weatherMode||'auto';
      state.actualDay=!!s.actualDay; }
  }catch(e){}
  if (q){
    var d=q.get('date');
    if (d){ var mm=/^(\d{1,2})-(\d{1,2})$/.exec(d);
      if (mm) state.doy=monthDayToDoy(+mm[1],+mm[2]); }
    var w=q.get('weather');
    if (w && ['auto','clear','rain','snow','fog','haze'].indexOf(w)>=0)
      state.weatherMode=w;
    if (q.get('actual')==='1') state.actualDay=true;
  }
}

function buildVisuals(){
  var THREE=ctx.THREE, scene=ctx.scene;
  var g=new THREE.Group(); g.name='phtm-seasons';
  /* Snow ground: overlay sharing each terrain chunk's geometry
   * (follows real DEM), synced to chunk visibility in tick().
   * Safer than traversing/recolouring scene materials; roofs are
   * not individually tinted (noted in research). */
  var snowMat=new THREE.MeshLambertMaterial({ color:0xf2f5f8,
    transparent:true, opacity:0, depthWrite:false,
    polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 });
  var snowMeshes=[];
  (ctx.chunkMeshes||[]).forEach(function(chunk){
    if (!chunk.geometry) return;
    var m=new THREE.Mesh(chunk.geometry, snowMat);
    m.position.copy(chunk.position); m.renderOrder=1;
    m.userData.chunk=chunk; m.visible=false;
    g.add(m); snowMeshes.push(m);
  });
  /* River ice: approximate centreline strips (estimated dressing,
   * not surveyed ice extent). St. Clair main channel + Black River.
   * Coordinates are scene metres, eyeballed from water polygons. */
  function iceStrip(points,width,mat){
    var P=[],i;
    for (i=0;i<points.length-1;i++){
      var a=points[i],b=points[i+1];
      var dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;
      var nx=-dz/L*width/2, nz=dx/L*width/2;
      var q=[[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]-nx,b[1]-nz],[b[0]+nx,b[1]+nz]];
      [0,1,2,0,2,3].forEach(function(k){ P.push(q[k][0],0.38,q[k][1]); });
    }
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    geo.computeVertexNormals();
    var mesh=new THREE.Mesh(geo,mat);
    mesh.renderOrder=2; mesh.frustumCulled=false; g.add(mesh);
    return mesh;
  }
  var iceMat=new THREE.MeshLambertMaterial({ color:0xdfe9ee,
    transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide });
  var iceMatBlack=iceMat.clone();
  iceStrip([[3400,-4800],[3300,-2600],[3200,-600],[3250,1200],[3350,2650],
            [3500,4200],[3800,6000],[4200,7200]], 780, iceMat);
  iceStrip([[3250,2650],[2400,2580],[1500,2620],[500,2750],[-600,2900],
            [-1700,3100]], 190, iceMatBlack);
  /* Precipitation particles around the player/camera. */
  var N=ctx.COARSE?1200:2600, pos=new Float32Array(N*3);
  particleVel=new Float32Array(N);
  for (var i=0;i<N;i++){
    pos[i*3]=(Math.random()-0.5)*110; pos[i*3+1]=Math.random()*48;
    pos[i*3+2]=(Math.random()-0.5)*110; particleVel[i]=0.7+Math.random()*0.6;
  }
  var pGeo=new THREE.BufferGeometry();
  pGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  var pMat=new THREE.PointsMaterial({ color:0xffffff, size:0.35,
    transparent:true, opacity:0, depthWrite:false, sizeAttenuation:true });
  var points=new THREE.Points(pGeo,pMat);
  points.frustumCulled=false; points.renderOrder=5; points.visible=false;
  g.add(points);
  scene.add(g);
  /* store original tree instance colours once */
  var treeOriginals=[];
  (ctx.treeMeshes||[]).forEach(function(t){
    var mesh=t.m||t;
    if (mesh && mesh.instanceColor)
      treeOriginals.push({ mesh:mesh,
        orig:Float32Array.from(mesh.instanceColor.array),
        /* species tag from index.html (Sam-form geometry is merged
         * BufferGeometry, no longer ConeGeometry); geometry check kept
         * as fallback for any untagged mesh. Birch stem meshes carry no
         * instanceColor, so they never enter this list / never tint. */
        isPine: mesh.userData && mesh.userData.isPine!=null
          ? !!mesh.userData.isPine
          : !!(mesh.geometry && mesh.geometry.type==='ConeGeometry'),
        species: mesh.userData && mesh.userData.species!=null
          ? SPECIES[mesh.userData.species] : null });
  });
  return { group:g, snowMat:snowMat, snowMeshes:snowMeshes,
    iceMat:iceMat, iceMatBlack:iceMatBlack, points:points, pMat:pMat,
    treeOriginals:treeOriginals };
}

function syncTreeOriginals(){
  /* Tree chunks stream in/out (the maintainer 2026-12-27): keep originals in
   * step with ctx.treeMeshes so new chunks recolor and unloaded
   * chunks are not retained. */
  if (!built) return;
  var live=new Set((ctx.treeMeshes||[]).map(function(t){return t.m||t;}));
  built.treeOriginals=built.treeOriginals.filter(function(t){return live.has(t.mesh);});
  var have=new Set(built.treeOriginals.map(function(t){return t.mesh;}));
  (ctx.treeMeshes||[]).forEach(function(t){
    var mesh=t.m||t;
    if (mesh && mesh.instanceColor && !have.has(mesh)){
      built.treeOriginals.push({ mesh:mesh,
        orig:Float32Array.from(mesh.instanceColor.array),
        isPine: mesh.userData && mesh.userData.isPine!=null
          ? !!mesh.userData.isPine
          : !!(mesh.geometry && mesh.geometry.type==='ConeGeometry'),
        species: mesh.userData && mesh.userData.species!=null
          ? SPECIES[mesh.userData.species] : null });
      lastColorKey=''; /* force recolor of the new chunk */
    }});
}
function recolorTrees(){
  if (!built) return;
  syncTreeOriginals();
  if (!built.treeOriginals.length) return;
  var doy=state.doy, THREE=ctx.THREE;
  var key=[Math.round(doy/3),Math.round(state.snow*10)].join('|');
  if (key===lastColorKey) return; lastColorKey=key;
  var blossom=blossomAmount(doy);
  var fallBySpecies=SPECIES.map(function(s){ return fallColor(s,doy); });
  /* Species-split tile meshes carry their true species (index.html
   * userData.species); the hashed mix below is only a fallback for any
   * untagged mesh — labelled estimated. */
  var mix=['maple','oak','birch','cottonwood','willow','oak','maple'];
  built.treeOriginals.forEach(function(t){
    var arr=t.mesh.instanceColor.array, orig=t.orig, n=arr.length/3;
    for (var i=0;i<n;i++){
      var r=orig[i*3], gg=orig[i*3+1], b=orig[i*3+2];
      var h=((Math.sin(i*12.9898)*43758.5453)%1+1)%1;
      if (t.isPine){
        var dust=state.snow*0.35; /* snow dusting on conifers */
        r=lerp(r,0.85,dust); gg=lerp(gg,0.88,dust); b=lerp(b,0.92,dust);
      } else {
        var sp=t.species||mix[Math.floor(h*mix.length)%mix.length];
        var fc=fallBySpecies[SPECIES.indexOf(sp)];
        if (fc.amount>0.03){
          var a=fc.amount*(0.65+h*0.35);
          r=lerp(r,fc.rgb[0]*(0.8+h*0.4),a);
          gg=lerp(gg,fc.rgb[1]*(0.8+h*0.4),a);
          b=lerp(b,fc.rgb[2],a);
        }
        if (fc.bare>0.03 && doy>240){ /* leaf-off: grey-brown, sparse */
          var ba=fc.bare*0.75;
          r=lerp(r,0.30,ba); gg=lerp(gg,0.25,ba); b=lerp(b,0.20,ba);
        }
        if (doy<150 && fc.leafOut<1){ /* winter/spring bare */
          var wa=(1-fc.leafOut)*0.7;
          r=lerp(r,0.32,wa); gg=lerp(gg,0.27,wa); b=lerp(b,0.22,wa);
        }
        if (blossom>0.05 && h<0.14){ /* blossom subset, pink/white */
          var pa=blossom*0.8, pink=h<0.07;
          r=lerp(r,pink?0.92:0.95,pa); gg=lerp(gg,pink?0.62:0.92,pa);
          b=lerp(b,pink?0.72:0.90,pa);
        }
        var sd=state.snow*0.18;
        r=lerp(r,0.88,sd); gg=lerp(gg,0.90,sd); b=lerp(b,0.94,sd);
      }
      arr[i*3]=r; arr[i*3+1]=gg; arr[i*3+2]=b;
    }
    t.mesh.instanceColor.needsUpdate=true;
  });
}

var WEATHER_FX = { /* fogFarMul, sunMul, tintHex, tintAmt, particle */
  clear:{fog:1,   sun:1,    tint:null,     amt:0,    p:null},
  rain: {fog:0.45,sun:0.45, tint:0x8fa3b0, amt:0.45, p:'rain'},
  snow: {fog:0.32,sun:0.55, tint:0xdfe6ec, amt:0.5,  p:'snow'},
  fog:  {fog:0.10,sun:0.5,  tint:0xc3ccd2, amt:0.65, p:null},
  haze: {fog:0.42,sun:0.8,  tint:0xd8cfb4, amt:0.4,  p:null}
};

var loadedDecades={}, loadingDecades={};
function loadWeatherDecade(year){
  var dec=Math.floor(year/10)*10;
  if (loadedDecades[dec]||loadingDecades[dec]||
      typeof fetch==='undefined') return;
  loadingDecades[dec]=true;
  fetch('data/weather/'+dec+'.json').then(function(r){
    return r.ok?r.json():null;
  }).then(function(j){
    loadingDecades[dec]=false; loadedDecades[dec]=true;
    if (j&&j.days){
      global.PHTM_WEATHER_DAILY=global.PHTM_WEATHER_DAILY||{};
      Object.keys(j.days).forEach(function(k){
        global.PHTM_WEATHER_DAILY[k]=j.days[k]; });
      if (ctx) apply();
    }
  }).catch(function(){ loadingDecades[dec]=false; });
}

function apply(){
  if (!ctx) return;
  var era = ctx.getEra ? ctx.getEra() : 2026;
  loadWeatherDecade(era);
  lastEra=era;
  var md=doyToMonthDay(state.doy);
  var iso=era+'-'+String(md.month).padStart(2,'0')+'-'+String(md.day).padStart(2,'0');
  var mode = state.actualDay ? 'actual' : state.weatherMode;
  state.weather = weatherFor(iso, era, mode);
  state.daylightInfo = daylight(state.doy, LAT);
  state.snow = snowCover(state.doy, era);
  if (state.weather.kind==='snow')
    state.snow = clamp(state.snow+0.18,0,1);
  state.ice = iceCover(state.doy, era);
  /* documented snow depth drives ground cover directly */
  if (state.weather.label==='documented' &&
      state.weather.snowDepthCm!=null)
    state.snow = clamp(state.weather.snowDepthCm/18,0,0.95);
  else if (state.weather.label==='documented' &&
           state.weather.snowCm>2)
    state.snow = clamp(state.snow+state.weather.snowCm/25,0,0.95);
  var fx = WEATHER_FX[state.weather.kind] || WEATHER_FX.clear;
  /* summer haze prior even on clear hot days */
  var hazePrior = (state.weather.kind==='clear' && state.weather.tempC>25) ? 0.75 : 1;

  if (built){
    built.snowMat.opacity = state.snow*0.88;
    built.snowMeshes.forEach(function(m){
      m.visible = state.snow>0.02 && (!m.userData.chunk || m.userData.chunk.visible);
    });
    built.iceMat.opacity = state.ice*0.85;
    built.iceMatBlack.opacity = clamp(state.ice*1.9,0,0.96); /* Black R. freezes first */
    if (fx.p){
      built.points.visible=true;
      built.pMat.color.set(fx.p==='snow'?0xffffff:0x9fc4dd);
      built.pMat.size = fx.p==='snow'?0.4:0.22;
      built.pMat.opacity = fx.p==='snow'?0.9:0.55;
    } else built.points.visible=false;
  }
  /* fog: absolute from stored base so we never compound; keep the
   * street shader uniforms in sync (setTOD also copies these). */
  var scene=ctx.scene;
  if (scene.fog && baseFog){
    scene.fog.near = baseFog.near*fx.fog*hazePrior;
    scene.fog.far  = baseFog.far*fx.fog*hazePrior;
    if (ctx.streetUniforms){
      if (ctx.streetUniforms.uFogNear) ctx.streetUniforms.uFogNear.value=scene.fog.near;
      if (ctx.streetUniforms.uFogFar) ctx.streetUniforms.uFogFar.value=scene.fog.far;
    }
  }
  /* background/fog tint: setTOD() overwrites scene.background; detect
   * a fresh base colour (anything we didn't write) and tint from it. */
  if (scene.background && scene.background.isColor){
    if (!lastBgWritten || !scene.background.equals(lastBgWritten))
      baseBg = scene.background.clone();
    var c = baseBg.clone();
    /* seasonal sky: winter paler, summer deeper blue (daytime only —
     * amount scales with base brightness so night stays night) */
    var bright = clamp((baseBg.r+baseBg.g+baseBg.b)/3*1.6,0,1);
    var seasonTint = state.doy>=335||state.doy<=59 ? 0xd7e2ea :
                     state.doy>=152&&state.doy<=243 ? 0xbcd9ee : 0xc7dbe8;
    c.lerp(new ctx.THREE.Color(seasonTint), 0.35*bright);
    if (fx.tint) c.lerp(new ctx.THREE.Color(fx.tint), fx.amt*bright);
    scene.background.copy(c);
    if (scene.fog) scene.fog.color.copy(c);
    if (ctx.streetUniforms && ctx.streetUniforms.uFogColor)
      ctx.streetUniforms.uFogColor.value.copy(c);
    lastBgWritten = c.clone();
  }
  /* sun/hemi dimming without fighting setTOD: divide out our previous
   * factor, multiply in the new one. If index provides applySun, hand
   * it daylight + weather and let it own the sun instead. */
  var winterSun = 0.72+0.28*clamp((state.daylightInfo.dayLengthH-8.8)/6.4,0,1);
  var sunMul = fx.sun*winterSun;
  if (ctx.applySun){
    ctx.applySun({ daylight:state.daylightInfo, weather:state.weather,
      todHour: ctx.getTOD?ctx.getTOD():null, sunMul:sunMul,
      snowCover:state.snow, iceCover:state.ice });
  } else {
    /* if setTOD overwrote intensity since our last write, that fresh
     * value is the new base; otherwise undo our factor first */
    if (ctx.sun){
      var sunBase = (sunWritten==null || Math.abs(ctx.sun.intensity-sunWritten)>1e-6)
        ? ctx.sun.intensity : ctx.sun.intensity/(apply._sunMul||1);
      ctx.sun.intensity = sunBase*sunMul; sunWritten=ctx.sun.intensity;
      apply._sunMul=sunMul;
    }
    if (ctx.hemi){
      var hemiMul = 0.75+0.25*fx.sun;
      var hemiBase = (hemiWritten==null || Math.abs(ctx.hemi.intensity-hemiWritten)>1e-6)
        ? ctx.hemi.intensity : ctx.hemi.intensity/(apply._hemiMul||1);
      ctx.hemi.intensity = hemiBase*hemiMul; hemiWritten=ctx.hemi.intensity;
      apply._hemiMul=hemiMul;
      if (ctx.hemi.groundColor && !ctx.hemi.userData._phtmGround)
        ctx.hemi.userData._phtmGround=ctx.hemi.groundColor.clone();
      if (ctx.hemi.groundColor && ctx.hemi.userData._phtmGround)
        ctx.hemi.groundColor.copy(ctx.hemi.userData._phtmGround)
          .lerp(new ctx.THREE.Color(0xe8edf2), state.snow*0.8);
    }
  }
  recolorTrees();
  updateReadout();
  persist();
}

function updateReadout(){
  if (!els.readout) return;
  var w=state.weather, d=state.daylightInfo;
  if (!w||!d) return;
  els.readout.textContent =
    fmtDate(state.doy)+' · '+seasonFor(state.doy)+' · '+w.kind+
    ' · '+w.tempC+'°C'+
    (w.label==='documented'&&w.tmaxC!=null&&w.tminC!=null?
      ' (high '+w.tmaxC+'° low '+w.tminC+'°)':'')+
    (w.label==='documented'&&w.precipMm>0?' · '+w.precipMm+'mm precip':'')+
    (w.label==='documented'&&w.snowCm>0?' · '+w.snowCm+'cm snow':'')+
    (w.windKmh?' · gust '+w.windKmh+'km/h':'')+
    ' ('+w.label+(w.label==='documented'?': '+w.source:'')+')'+
    (w.notes&&w.notes.length?' · '+w.notes.join(', '):'')+
    ' · sunrise '+fmtHour(d.sunriseH)+
    ' sunset '+fmtHour(d.sunsetH)+' ('+d.dayLengthH+'h day)'+
    (state.snow>0.05?' · snow cover '+Math.round(state.snow*100)+'% (est.)':'')+
    (state.ice>0.05?' · river ice '+Math.round(state.ice*100)+'% (est.)':'')+
    (w.actualNote?' — '+w.actualNote:'');
  if (els.dateSlider && +els.dateSlider.value!==state.doy)
    els.dateSlider.value=state.doy;
  if (els.dateLabel) els.dateLabel.textContent=fmtDate(state.doy);
}

function buildUI(){
  if (typeof document==='undefined') return;
  var host=document.getElementById('sliders');
  var wrap=document.createElement('div');
  wrap.id='phtm-seasons-ui';
  wrap.setAttribute('aria-label','Season and weather');
  var btn='min-height:44px;min-width:44px;padding:6px 10px;cursor:pointer;'+
          'border-radius:8px;border:1px solid rgba(128,128,128,.5);'+
          'background:transparent;color:inherit;font:inherit';
  wrap.innerHTML =
    '<label style="display:flex;justify-content:space-between;align-items:center;'+
    'margin-top:8px;gap:8px"><span>Season / date</span><b id="phtm-date-label"></b></label>'+
    '<input type="range" id="phtm-date" min="1" max="365" step="1" '+
    'style="width:100%;min-height:44px" aria-label="Day of year">'+
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">'+
    ['spring','summer','fall','winter'].map(function(s){
      return '<button type="button" data-season="'+s+'" style="'+btn+'">'+
        s[0].toUpperCase()+s.slice(1)+'</button>'; }).join('')+'</div>'+
    '<label style="display:flex;justify-content:space-between;align-items:center;gap:8px">'+
    '<span>Weather</span><select id="phtm-weather" aria-label="Weather" '+
    'style="min-height:44px;font:inherit;color:inherit;background:transparent">'+
    ['auto','clear','rain','snow','fog','haze'].map(function(w){
      return '<option value="'+w+'">'+w[0].toUpperCase()+w.slice(1)+'</option>';
    }).join('')+'</select></label>'+
    '<label style="display:flex;align-items:center;gap:8px;min-height:44px">'+
    '<input type="checkbox" id="phtm-actual" style="width:24px;height:24px">'+
    '<span>Actual day (documented record if bundled; else labelled estimate)</span></label>'+
    '<div id="phtm-seasons-readout" style="opacity:.85" aria-live="polite"></div>';
  if (host) host.appendChild(wrap);
  else {
    wrap.style.cssText='position:fixed;right:10px;bottom:10px;z-index:20;'+
      'width:min(290px,86vw);max-height:72vh;overflow:auto;padding:10px;'+
      'border-radius:12px;background:rgba(20,28,36,.88);color:#e8eef2;'+
      'font:12.5px system-ui,sans-serif';
    document.body.appendChild(wrap);
  }
  els.dateSlider=wrap.querySelector('#phtm-date');
  els.dateLabel=wrap.querySelector('#phtm-date-label');
  els.weather=wrap.querySelector('#phtm-weather');
  els.actual=wrap.querySelector('#phtm-actual');
  els.readout=wrap.querySelector('#phtm-seasons-readout');
  els.dateSlider.value=state.doy;
  els.weather.value=state.weatherMode;
  els.actual.checked=state.actualDay;
  els.dateSlider.addEventListener('input',function(){
    state.doy=wrapDoy(+els.dateSlider.value); apply(); });
  els.weather.addEventListener('change',function(){
    state.weatherMode=els.weather.value; apply(); });
  els.actual.addEventListener('change',function(){
    state.actualDay=els.actual.checked; apply(); });
  wrap.querySelectorAll('[data-season]').forEach(function(b){
    b.addEventListener('click',function(){
      state.doy=SEASON_PRESETS[b.getAttribute('data-season')]; apply(); });
  });
}

function init(context){
  ctx=context||{};
  if (!ctx.THREE||!ctx.scene||!ctx.player)
    throw new Error('PHTMSeasons.init needs ctx {THREE, scene, player}');
  restore();
  if (ctx.scene.fog) baseFog={ near:ctx.scene.fog.near, far:ctx.scene.fog.far };
  built=buildVisuals();
  buildUI();
  apply();
  return api;
}

function tick(dt){
  if (!ctx||!built) return;
  dt=clamp(dt||0.016,0,0.1);
  /* era slider changed under us -> ice/actual-year/snow priors shift */
  if (ctx.getEra && ctx.getEra()!==lastEra) apply();
  /* setTOD overwrote sky colour -> re-assert tint (cheap check) */
  if (ctx.scene.background && ctx.scene.background.isColor &&
      lastBgWritten && !ctx.scene.background.equals(lastBgWritten)) apply();
  if (built.snowMat.opacity>0.01)
    built.snowMeshes.forEach(function(m){
      m.visible = state.snow>0.02 && (!m.userData.chunk||m.userData.chunk.visible);
    });
  if (!built.points.visible) return;
  var p=ctx.player, kind=state.weather&&state.weather.kind;
  var fall = kind==='snow'?2.2:26;         /* m/s */
  var drift = kind==='snow'?1.2:2.5;
  var pos=built.points.geometry.attributes.position;
  var arr=pos.array, t=performance.now()/1000;
  for (var i=0;i<particleVel.length;i++){
    arr[i*3+1]-=fall*particleVel[i]*dt;
    arr[i*3]+=Math.sin(t*1.7+i)*drift*dt;
    if (arr[i*3+1]<0) arr[i*3+1]+=48;
    if (arr[i*3]>55) arr[i*3]-=110; else if (arr[i*3]<-55) arr[i*3]+=110;
    if (arr[i*3+2]>55) arr[i*3+2]-=110; else if (arr[i*3+2]<-55) arr[i*3+2]+=110;
  }
  pos.needsUpdate=true;
  built.points.position.set(p.x,(ctx.groundY?Math.max(ctx.groundY(p.x,p.z),0):0),p.z);
}

function setDate(doyOrMonth, day){
  state.doy = day!=null ? monthDayToDoy(doyOrMonth,day) : wrapDoy(doyOrMonth);
  apply(); return state.doy;
}
function setWeather(mode, actualDay){
  if (mode) state.weatherMode=mode;
  if (actualDay!=null) state.actualDay=!!actualDay;
  if (els.weather) els.weather.value=state.weatherMode;
  if (els.actual) els.actual.checked=state.actualDay;
  apply(); return state.weather;
}
function dispose(){
  if (built&&ctx&&ctx.scene.remove){ ctx.scene.remove(built.group); }
  built=null; lastColorKey='';
}

var api = { init:init, tick:tick, setDate:setDate, setWeather:setWeather,
  dispose:dispose, apply:apply,
  getState:function(){ return { doy:state.doy, date:fmtDate(state.doy),
    season:seasonFor(state.doy), weatherMode:state.weatherMode,
    actualDay:state.actualDay, weather:state.weather,
    daylight:state.daylightInfo, snowCover:state.snow, iceCover:state.ice }; },
  /* pure functions (selftest surface) */
  seasonFor:seasonFor, weatherFor:weatherFor, loadWeatherDecade:loadWeatherDecade, STATION_NAMES:STATION_NAMES, daylight:daylight,
  snowCover:snowCover, iceCover:iceCover, fallColor:fallColor,
  blossomAmount:blossomAmount, normalsAt:normalsAt, tempNormalC:tempNormalC,
  eraTempOffsetC:eraTempOffsetC, doyToMonthDay:doyToMonthDay,
  monthDayToDoy:monthDayToDoy, NORMALS:NORMALS, NORMALS_META:NORMALS_META,
  SPECIES:SPECIES, SEASON_PRESETS:SEASON_PRESETS, LAT:LAT };

global.PHTMSeasons = api;
if (typeof module!=='undefined' && module.exports) module.exports = api;
})(typeof window!=='undefined' ? window : globalThis);
