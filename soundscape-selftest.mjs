// Soundscape selftest: pure era gating / spatial maths + no-autoplay
// invariants over site/soundscape.js. No browser, no audio device:
// the module is loaded in a vm sandbox with a counting AudioContext
// stub, and init()/tick() must never construct it.
import fs from 'fs';
import vm from 'vm';

const src = fs.readFileSync(new URL('./site/soundscape.js', import.meta.url), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

// ---- load in a sandbox: no document, counting AudioContext stub ----
let ctxConstructed = 0;
class FakeAudioContext { constructor() { ctxConstructed++; this.state = 'running'; } }
const store = {};
const sandbox = {
  console, Math, Number, String, Object, Array, isFinite, setTimeout,
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
  },
  AudioContext: FakeAudioContext,
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox, { filename: 'soundscape.js' });
const S = sandbox.PHTMSoundscape;

ok(!!S, 'window.PHTMSoundscape exported');
ok(ctxConstructed === 0, 'no AudioContext constructed at load');

// ---- source invariants: no samples, context only in gesture path ----
ok(!/\.(mp3|wav|ogg|m4a|flac)\b/i.test(src), 'no audio sample files referenced');
ok(!/\bfetch\s*\(/.test(src), 'no fetch (nothing to download)');
const enableIdx = src.indexOf('function enableSound');
const acIdx = src.indexOf('new AC()');
ok(enableIdx > 0 && acIdx > enableIdx, 'AudioContext constructed only inside enableSound (gesture)');
ok(src.includes("addEventListener('click'"), 'enable wired to a click handler');
ok(src.includes('min-height:44px'), '44px touch targets in injected UI');
ok(src.includes("getElementById('sliders')"), 'UI injected into #sliders');
ok(src.includes('PHTMSeasons'), 'seasons module probed tolerantly');

// ---- era gating ----
const era = y => S.soundsForEra(y);
ok(era(1911).streetcar.present && era(1911).streetcar.level === 1,
  'streetcar present 1911 (electric era)');
ok(!era(1950).streetcar.present, 'streetcar absent 1950');
ok(!era(1860).streetcar.present, 'streetcar absent 1860 (pre-horsecar)');
ok(era(1875).streetcar.present && era(1875).streetcar.level < 1,
  'horsecar present but fainter 1875');
ok(era(1930).streetcar.present && !era(1931).streetcar.present,
  'streetcar ends after Jan 1930 (present 1930, absent 1931)');
for (const y of [1850, 1880, 1911, 1950, 2000, 2026])
  ok(era(y).freighterHorn.present, `freighter horn present ${y}`);
for (const y of [1850, 1911, 1950, 2026]) {
  ok(era(y).drawbridgeBell.present, `drawbridge bell present ${y}`);
  ok(era(y).churchBells.present, `church bells present ${y}`);
  ok(era(y).birds.present && era(y).waterLap.present && era(y).wind.present,
    `birds/water/wind present ${y}`);
}
ok(era(1880).horseTraffic.level === 1 && era(1910).horseTraffic.level === 1,
  'horses dominant pre-1910');
ok(era(1910).horseTraffic.level > era(1925).horseTraffic.level &&
   era(1925).horseTraffic.level > era(1938).horseTraffic.level &&
   era(1950).horseTraffic.level === 0,
  'horses fade 1910 > 1925 > 1938 > 1950 (gone)');
ok(!era(1890).autoPutter.present && era(1925).autoPutter.level > 0.8,
  'auto putter absent 1890, strong in the 1920s');
ok(era(2026).autoPutter.level === 0 && era(2026).trafficHum.level === 1,
  'putter absorbed into modern traffic hum by 2026');
ok(era(1920).trafficHum.level < era(1950).trafficHum.level &&
   era(1950).trafficHum.level < era(2026).trafficHum.level,
  'traffic hum ramps 1920 < 1950 < 2026');
ok(!era(1850).rail.present && era(1900).rail.present && era(2026).rail.present,
  'rail absent 1850 (pre-1859), present 1900 and 2026');
ok(era(1900).factory.level > era(1850).factory.level &&
   era(1900).factory.level > era(2026).factory.level,
  'factory hum peaks in the industrial era');
ok(era(1900).churchBells.level > era(2026).churchBells.level,
  'church bells fainter in the present day');
for (const y of [1850, 1900, 2026])
  for (const [id, v] of Object.entries(era(y)))
    if (!(v.level >= 0 && v.level <= 1 && v.present === (v.level > 0)))
      ok(false, `level/present consistent ${id} ${y}`);
ok(true, 'all levels in 0..1, present === level>0 (1850/1900/2026)');
ok(JSON.stringify(era(1911)) === JSON.stringify(era(1911)),
  'soundsForEra is pure (repeat call identical)');
ok(era(1200).streetcar.present === era(1850).streetcar.present &&
   era(9999).trafficHum.level === 1, 'out-of-range years clamped to slider');

// ---- spatial falloff / pan ----
const g = S.gainForDistance;
ok(near(g(0, 350), 1) && near(g(350, 350), 0.5), 'gain 1 at source, 0.5 at ref');
let mono = true, prev = Infinity;
for (const d of [0, 10, 50, 100, 250, 500, 1000, 2000, 5000, 20000]) {
  const v = g(d, 350);
  if (!(v < prev && v > 0 && v <= 1)) mono = false;
  prev = v;
}
ok(mono, 'gain falloff strictly monotonic decreasing with distance');
ok(g(-50, 350) === 1 && g(NaN, 350) === 1, 'gain tolerates negative/NaN distance');
const pan = S.panFor;
ok(pan(0, 0, 0, 100, 0) > 0.5, 'source to the right pans right');
ok(pan(0, 0, 0, -100, 0) < -0.5, 'source to the left pans left');
ok(near(pan(0, 0, 0, 0, -100), 0), 'source dead ahead pans centre');
ok(near(pan({ x: 2050, z: 2680, yaw: Math.PI }, S.SOURCES.drawbridgeBell),
        pan(2050, 2680, Math.PI, 2100, 2650)),
  'panFor object form matches numeric form');
ok(S.SOURCES.drawbridgeBell.x === 2100 && S.SOURCES.drawbridgeBell.z === 2650,
  'Military draw anchor at 2100,2650');
ok(S.SOURCES.freighterHorn.x > 2400, 'freighter anchor in the river channel (east)');
ok(S.SOURCES.rail.x < 1500, 'rail anchor west');

// ---- volume clamp / persistence ----
ok(S.clampVolume(-1) === 0 && S.clampVolume(2) === 1 &&
   S.clampVolume(0.4) === 0.4 && S.clampVolume(NaN) === 0 &&
   S.clampVolume('x') === 0, 'volume clamp: [-1,2,0.4,NaN,x] -> [0,1,0.4,0,0]');

// ---- init/tick tolerance + still no autoplay ----
ok(S.init() === S, 'init() with no ctx does not throw');
S.init({ player: { x: 2050, z: 2680, yaw: Math.PI },
         getEra: () => 1911, getTOD: () => 10, COARSE: true, els: {} });
S.tick(0.016); S.tick(0); S.tick(NaN); S.tick(12345.6); S.tick(12345.7);
ok(ctxConstructed === 0, 'init + tick create no AudioContext (no autoplay)');
const st = S.getState();
ok(st.enabled === false && st.contextState === 'none',
  'default state: off, no context (kiosk/attract silent)');
ok(st.era === 1911 && st.tod === 10, 'getEra/getTOD honoured');
ok(S.setVolume(1.7) === 1 && store['phtm-soundscape-volume'] === '1',
  'setVolume clamps and persists');
ok(S.setVolume(0.35) === 0.35 && store['phtm-soundscape-volume'] === '0.35',
  'volume persisted to localStorage');
ok(S.setMuted(true) === true && store['phtm-soundscape-muted'] === '1' &&
   S.setMuted(false) === false && store['phtm-soundscape-muted'] === '0',
  'mute persisted to localStorage');
ok(ctxConstructed === 0, 'volume/mute changes still create no AudioContext');
S.destroy();
ok(ctxConstructed === 0, 'destroy with no context is safe');

// ---- season / time-of-day factors ----
ok(S.seasonFactors('winter').wind > S.seasonFactors('summer').wind,
  'winter wind stronger than summer');
ok(S.seasonFactors('winter').birds < S.seasonFactors('spring').birds,
  'winter birds fewer than spring');
ok(S.seasonFactors(null).wind > 0 && S.seasonFactors('bogus').birds > 0,
  'missing/unknown season is neutral, not silent');
ok(S.todFactors(2).birds === 0 && S.todFactors(6.5).birds > S.todFactors(13).birds,
  'birds: none at 02:00, dawn chorus > midday');
ok(S.todFactors(3).traffic < S.todFactors(12).traffic,
  'traffic thins at night');

console.log(fail ? `\n${fail} FAIL` : '\nALL PASS');
process.exit(fail ? 1 : 0);
