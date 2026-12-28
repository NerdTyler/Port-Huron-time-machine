// Utility poles/powerlines + streetlight/signal fidelity selftest
import fs from 'fs';
const U = JSON.parse(fs.readFileSync(new URL('./site/data/utility.json', import.meta.url)));
const idx = fs.readFileSync(new URL('./site/index.html', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL', name)); };

ok('measured lines >200', U.lines.length > 200);
ok('measured nodes >2000', U.nodes.length > 2000);
ok('derived poles >20000', U.poles.length > 20000);
ok('spans valid indices', U.spans.every(([a, b]) => U.poles[a] && U.poles[b]));
ok('span lengths sane (<160m)', U.spans.every(([a, b]) =>
  Math.hypot(U.poles[a][0]-U.poles[b][0], U.poles[a][1]-U.poles[b][1]) < 160));
ok('no poles in PH downtown underground core',
  !U.poles.some(p => Math.hypot(p[0]-2050, p[1]-2560) < 500));
ok('no poles in Sarnia downtown underground core',
  !U.poles.some(p => Math.hypot(p[0]-3850, p[1]-2150) < 460));
ok('transformers subset 5-30%', (() => {
  const t = U.poles.filter(p => p[3]).length / U.poles.length;
  return t > .05 && t < .30; })());
ok('voltages present 40/120kV', U.lines.some(l => l.kv === 40) && U.lines.some(l => l.kv >= 115));
ok('no operator/personal fields shipped',
  !JSON.stringify(U.meta).match(/operator|owner|contact/i));
for (const k of ['gas', 'acorn', 'cobra', 'led'])
  ok('lamp era form ' + k, idx.includes("key:'" + k + "'"));
ok('hanging span-wire signals', idx.includes('spanPoleGeo') && idx.includes('hangApps'));
ok('mast-arm retained', idx.includes('mastApps'));
ok('utility era groups', idx.includes('eraGroup(1870,1900)') && idx.includes('eraGroup(1900)') && idx.includes('eraGroup(1930)'));
ok('catenary wires', idx.includes('wireMesh'));
console.log(`utility-selftest ${pass} PASS ${fail} FAIL`,
  JSON.stringify(U.meta));
process.exit(fail ? 1 : 0);
