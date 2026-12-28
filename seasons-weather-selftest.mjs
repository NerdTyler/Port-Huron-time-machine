/* Node selftest for site/seasons-weather.js pure functions.
 * Run: node seasons-weather-selftest.mjs */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const S = require('./site/seasons-weather.js');
let pass = 0, fail = 0;
const ok = (name, cond, extra='') => {
  if (cond) { pass++; } else { fail++; console.log('FAIL', name, extra); }
};
const near = (a,b,tol) => Math.abs(a-b) <= tol;

/* normals verbatim vs CSV */
const csv = readFileSync(new URL(
  './historical/climate-normals/normals_1991_2020_port_huron.csv',
  import.meta.url), 'utf8').trim().split('\n').slice(1)
  .map(l => l.split(',').map(Number));
ok('normals 12 months', S.NORMALS.length === 12 && csv.length === 12);
for (let m = 0; m < 12; m++)
  for (let c = 0; c < 6; c++)
    ok(`normals m${m+1}c${c}`, near(S.NORMALS[m][c], csv[m][c+1], 1e-9));
ok('Jan mean -4.45', S.NORMALS_META.janMeanC === -4.45);
ok('Jul mean 22.5', S.NORMALS_META.julMeanC === 22.5);
ok('precip ~847mm', near(csv.reduce((a,r)=>a+r[4],0), 847.1, 0.2));
ok('normals labelled estimated', S.NORMALS_META.label === 'estimated');
ok('mid-Jan temp ~ Jan normal', near(S.tempNormalC(15), -4.45, 0.6),
   S.tempNormalC(15));
ok('mid-Jul temp ~ Jul normal', near(S.tempNormalC(196), 22.5, 0.6));

/* seasons + date math */
ok('Jan winter', S.seasonFor(15) === 'winter');
ok('Apr spring', S.seasonFor(105) === 'spring');
ok('Jul summer', S.seasonFor(196) === 'summer');
ok('Oct fall', S.seasonFor(288) === 'fall');
ok('Dec winter', S.seasonFor(349) === 'winter');
ok('doy roundtrip', S.monthDayToDoy(10,15) === 288 &&
   S.doyToMonthDay(288).month === 10 && S.doyToMonthDay(288).day === 15);
ok('presets in season', Object.entries(S.SEASON_PRESETS)
   .every(([s,d]) => S.seasonFor(d) === s));

/* daylight solstices at lat 43 */
const sum = S.daylight(172), win = S.daylight(355), eq = S.daylight(80);
ok('summer solstice ~15.2h', near(sum.dayLengthH, 15.18, 0.15), sum.dayLengthH);
ok('winter solstice ~8.8h', near(win.dayLengthH, 8.82, 0.15), win.dayLengthH);
ok('equinox ~12h', near(eq.dayLengthH, 12, 0.25), eq.dayLengthH);
ok('summer sunrise before winter', sum.sunriseH < win.sunriseH);
ok('summer sunset after winter', sum.sunsetH > win.sunsetH);
ok('solar noon ~12:30 EST', near(sum.solarNoonH, 12.5, 0.35), sum.solarNoonH);
ok('max sun alt summer > winter', sum.maxSunAltDeg > win.maxSunAltDeg + 40);

/* snow / ice seasonality + era direction */
ok('Jan snow high', S.snowCover(15,2026) > 0.75, S.snowCover(15,2026));
ok('Jul snow zero', S.snowCover(196,2026) === 0);
ok('snow never perfect blanket', S.snowCover(15,1850) <= 0.92);
ok('Apr snow mostly gone', S.snowCover(105,2026) < 0.1);
ok('Nov snow low', S.snowCover(319,2026) < 0.25, S.snowCover(319,2026));
ok('Jan ice partial (fast river)', S.iceCover(15,2026) > 0.25 &&
   S.iceCover(15,2026) < 0.6, S.iceCover(15,2026));
ok('Jul ice zero', S.iceCover(196,2026) === 0);
ok('pre-1950 more ice', S.iceCover(15,1900) > S.iceCover(15,2026));
ok('1850 most ice', S.iceCover(15,1850) >= S.iceCover(15,1900));
ok('Dec ice forming, less than Jan',
   S.iceCover(349,2026) > 0 && S.iceCover(349,2026) < S.iceCover(15,2026));
ok('era offset colder past', S.eraTempOffsetC(1880) < S.eraTempOffsetC(2026));

/* fall colour / blossom */
ok('maple peaks mid-Oct', S.fallColor('maple',288).amount > 0.85);
ok('maple green in Jul', S.fallColor('maple',196).amount < 0.05);
ok('oak later than maple',
   S.fallColor('oak',300).amount > S.fallColor('maple',300).amount);
ok('pine never turns', S.fallColor(0,288).amount === 0 &&
   S.fallColor('pine',288).bare === 0);
ok('species id = name', S.fallColor(2,288).species === 'maple');
ok('bare by late Nov', S.fallColor('maple',330).bare > 0.7);
ok('leafless in Jan', S.fallColor('oak',15).leafOut === 0);
ok('blossom peaks late Apr', S.blossomAmount(115) > 0.9 &&
   S.blossomAmount(196) < 0.05);

/* weather determinism + label honesty */
const a = S.weatherFor('1962-01-15', 1962, 'auto');
const b = S.weatherFor('1962-01-15', 1962, 'auto');
ok('deterministic', JSON.stringify(a) === JSON.stringify(b));
ok('no record => estimated, never actual',
   a.label === 'estimated' && a.actualAvailable === false);
const act = S.weatherFor('1962-01-15', 1962, 'actual');
ok('actual mode without data stays estimated + explains',
   act.label === 'estimated' && /GHCN/.test(act.actualNote||''));
const doc = S.weatherFor('1962-01-15', 1962, 'actual',
  { '1962-01-15': { tmaxC:-2, tminC:-11, precipMm:4, snowCm:4,
                    source:'test fixture' } });
ok('record => documented', doc.label === 'documented' &&
   doc.actualAvailable === true && doc.kind === 'snow' && doc.tempC === -6.5);
const forced = S.weatherFor('2026-07-15', 2026, 'snow');
ok('forced kind honoured + labelled selected',
   forced.kind === 'snow' && /selected/.test(forced.label));
/* climatology sanity over a year of seeded days */
let kinds = {}, janT = 0, julT = 0;
for (let d = 1; d <= 365; d++) {
  const md = S.doyToMonthDay(d);
  const iso = `2026-${String(md.month).padStart(2,'0')}-${String(md.day).padStart(2,'0')}`;
  const w = S.weatherFor(iso, 2026, 'auto');
  kinds[w.kind] = (kinds[w.kind]||0) + 1;
  if (md.month === 1) janT += w.tempC/31;
  if (md.month === 7) julT += w.tempC/31;
  if (w.label !== 'estimated') ok('all seeded days estimated', false, iso);
}
ok('Jan seeded mean near normal', near(janT, -4.45, 2.5), janT.toFixed(1));
ok('Jul seeded mean near normal', near(julT, 22.5, 2.5), julT.toFixed(1));
ok('snow days only cold season', (kinds.snow||0) > 5 && (kinds.snow||0) < 80,
   JSON.stringify(kinds));
ok('rain happens', (kinds.rain||0) > 30, JSON.stringify(kinds));
console.log('kinds/year:', kinds);

console.log(`seasons-weather selftest: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
