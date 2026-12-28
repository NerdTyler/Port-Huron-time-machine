import fs from 'fs';
global.window=global;
global.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){},measureText:()=>({width:10})})})};
class G{constructor(){this.children=[];this.position={set(){}};this.rotation={};this.userData={};}
 add(o){this.children.push(o)} traverse(f){f(this);this.children.forEach(c=>c.traverse&&c.traverse(f))}}
global.THREE={Group:G,BufferGeometry:class{setAttribute(){}setIndex(){}},Float32BufferAttribute:class{},
 Mesh:class extends G{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}},
 MeshLambertMaterial:class{},MeshBasicMaterial:class{},PlaneGeometry:class{},
 CanvasTexture:class{},DoubleSide:2,SRGBColorSpace:'srgb'};
eval(fs.readFileSync(new URL('./site/weather-daily.js',import.meta.url),'utf8'));
eval(fs.readFileSync(new URL('./site/seasons-weather.js',import.meta.url),'utf8'));
eval(fs.readFileSync(new URL('./site/tornado-1953.js',import.meta.url),'utf8'));
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const T=PHTMTornado1953;
ok(T.event.rating==='F4'&&T.event.date==='1953-05-21','F4 21 May 1953');
ok(T.event.deaths===7&&T.event.injuries===117,'7/117');
ok(T.event.usDeaths===2&&T.event.usInjuries===68,'PH 2/68');
ok(T.path.length===9&&T.path[0].x<-12000&&T.path[8].x>5000,'path Smiths Creek to NE exit');
ok(T.stateFor(1952)==='absent'&&T.stateFor(1953)==='damage','damage gate');
ok(T.stateFor(1954)==='recovery'&&T.stateFor(1955)==='recovery','recovery 54-55');
ok(T.stateFor(1956)==='absent'&&!!T.build(2026,()=>5),'healed: 909 intact house still built');
ok(T.build(1900,()=>5)===null,'pre-1918 no 909');
const g=T.build(1953,()=>5);ok(!!g&&g.children.length>10,'builds 1953');
ok(g.userData.counts.damagedHomes===132,'damage census');
const g2=T.build(1954,()=>5);ok(!!g2&&g2.userData.counts.debris< g.userData.counts.debris,'recovery less debris');
/* real weather data */
ok(PHTMWeatherDaily.station.includes('USC00206680'),'GHCN station');
ok(PHTMWeatherDaily.days>33000,'33k real days '+PHTMWeatherDaily.days);
const rec=PHTM_WEATHER_DAILY['1953-05-21'];
ok(rec&&rec.tmaxC===23.3&&rec.tminC===13.3&&rec.precipMm===14.5,'21May1953 GHCN actual '+JSON.stringify(rec));
const w=PHTMSeasons.weatherFor('1953-05-21',1953,'actual');
ok(w.label==='documented'&&w.actualAvailable===true,'actual-day documented');
ok(Math.abs(w.tempC-18.3)<0.01&&w.precipMm===14.5,'actual temp/precip in sim');
const w2=PHTMSeasons.weatherFor('1900-05-21',1900,'actual');
ok(w2.label==='estimated'&&w2.actualAvailable===false,'pre-1933 honest estimate');
const labels=JSON.parse(fs.readFileSync(new URL('./site/data/labels.json',import.meta.url),'utf8')).labels;
ok(labels.length>=54&&labels.some(l=>l.id==='tornado-1953'),'label tornado');
ok(labels.some(l=>l.id==='bancroft-909-tornado'&&l.confidence==='oral-history'),'label 909 oral-history');
ok(T.bancroft909.address==='909 Bancroft St'&&T.bancroft909.roofLost===1953,'909 record');
ok(T.bancroft909.source.includes("the maintainer's mother"),'909 mother credit');
ok(T.bancroft909.roofLanded.z>T.bancroft909.z+15,'roof across street north side');
ok(T.census(1953).rooflessHomes>0&&T.census(1953).backyardTents>0&&T.census(1953).displacedRoofs>0,'roofless/tents/displaced census');
ok(T.census(1953).bancroft909==='roofless'&&T.census(1954).bancroft909==='tarped'&&T.census(1955).bancroft909==='re-roofing'&&T.census(1956).bancroft909==='intact','909 era states');
ok(T.census(1954).backyardTents>0&&T.census(1956).backyardTents===0,'tents recovery only');
console.log(pass+' PASS, '+fail+' FAIL');process.exit(fail?1:0);
