/* Node selftest: real GHCN weather data + weatherFor documented path.
 * Run: node weather-selftest.mjs */
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const S = require('./site/seasons-weather.js');
let pass = 0, fail = 0;
const ok = (n, c, x='') => { if (c) pass++; else { fail++; console.log('FAIL', n, x); } };

const meta = JSON.parse(readFileSync(new URL(
  './site/data/weather/meta.json', import.meta.url), 'utf8'));
const daily = {};
for (const f of readdirSync(new URL('./site/data/weather/', import.meta.url)))
  if (/^\d+\.json$/.test(f))
    Object.assign(daily, JSON.parse(readFileSync(
      new URL('./site/data/weather/' + f, import.meta.url), 'utf8')).days);

ok('meta days match files', meta.days === Object.keys(daily).length, meta.days);
ok('>50k documented days', meta.days > 50000, meta.days);
ok('span 1871..2026', meta.span[0].startsWith('1871') && meta.span[1].startsWith('2026'), meta.span);
ok('9 stations cited', meta.stations.length === 9 && S.STATION_NAMES.length === 9);
ok('Port Huron primary', meta.stations[0].includes('USC00206680'));

const hot = S.weatherFor('1936-07-09', 1936, 'auto', daily);
ok('1936 heat documented', hot.label === 'documented' && hot.tmaxC === 39.4, JSON.stringify(hot));
ok('record-high note', hot.notes.join().includes('record high'));
const cold = S.weatherFor('1994-01-19', 1994, 'actual', daily);
ok('1994 cold documented', cold.tminC === -28.3 && cold.notes.join().includes('record low'));
const wet = S.weatherFor('1889-05-31', 1889, 'auto', daily);
ok('1889 Sarnia rain', wet.kind === 'rain' && wet.precipMm === 97.8 &&
   wet.source.includes('Sarnia'), JSON.stringify(wet));
const jeddo = S.weatherFor('1913-06-15', 1913, 'auto', daily);
ok('1913 Jeddo fill', jeddo.label === 'documented' && jeddo.source.includes('Jeddo'));
const early = S.weatherFor('1850-06-15', 1850, 'actual', daily);
ok('1850 honest estimate', early.label === 'estimated' && early.actualAvailable === false &&
   !!early.actualNote);
const forced = S.weatherFor('1936-07-09', 1936, 'snow', daily);
ok('forced mode not documented', forced.kind === 'snow' && forced.label !== 'documented');
/* coverage: every year 1933-2025 has >=300 documented days */
const perYear = {};
for (const k of Object.keys(daily)) perYear[k.slice(0,4)] = (perYear[k.slice(0,4)]||0)+1;
let thin = [];
for (let y = 1933; y <= 2025; y++) if ((perYear[y]||0) < 300) thin.push(y);
ok('1933-2025 dense', thin.length === 0, thin.join(','));
ok('extremes present', meta.extremes.hottest_tmax_c[0][0] === 41.1 &&
   meta.extremes.coldest_tmin_c[0][0] === -31.7 &&
   meta.extremes.deepest_snwd_mm[0][0] <= 1200);
console.log(`weather-selftest: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
