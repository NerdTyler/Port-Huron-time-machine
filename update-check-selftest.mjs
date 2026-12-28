// Selftest for site/update-check.js (downloaded-copy update banner).
// Runs the browser script in a vm with stubbed window/document/fetch.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SRC = readFileSync(new URL('./site/update-check.js', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? 'PASS' : 'FAIL'), name); };

function run({ stamp = '1.0.34', hostname = 'localhost', fetchImpl, mirror, dismissed } = {}) {
  const appended = [];
  const store = {};
  if (dismissed) store['phtm-update-dismissed'] = dismissed;
  const el = () => ({
    children: [], style: {}, setAttribute() {}, appendChild(c) { this.children.push(c); },
    remove() { this.removed = true; },
  });
  const sandbox = {
    console,
    document: {
      body: { appendChild: (c) => appended.push(c) },
      head: { appendChild: (s) => { // script-tag mirror load
        if (mirror) { sandbox.window.__PHTM_LATEST_VERSION__ = mirror; s.onload && s.onload(); }
        else s.onerror && s.onerror();
      } },
      createElement: el,
      addEventListener() {},
    },
  };
  sandbox.window = {
    location: { hostname },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    fetch: fetchImpl,
    document: sandbox.document,
  };
  sandbox.window.window = sandbox.window;
  vm.createContext(sandbox);
  vm.runInContext(SRC.replace('__PHTM_VERSION__', stamp), sandbox);
  return { appended, sandbox, store };
}
const tick = () => new Promise((r) => setTimeout(r, 10));
const manifest = (v) => ({ version: v, builds: { zip: { url: `https://argutus.party/PortHuron/download/port-huron-time-machine-${v}.zip` } } });
const fetchOk = (v) => async () => ({ ok: true, json: async () => manifest(v) });

// cmp
{
  const { sandbox } = run({ stamp: '__PHTM_VERSION__' });
  const cmp = sandbox.window.__phtmUpdateCheck.cmpVersion;
  ok('cmp newer', cmp('1.0.35', '1.0.34') > 0);
  ok('cmp equal', cmp('1.0.34', '1.0.34') === 0);
  ok('cmp older', cmp('1.0.9', '1.0.34') < 0);
  ok('cmp minor', cmp('1.1.0', '1.0.99') > 0);
}
// placeholder (web source) never fetches
{
  let called = 0;
  run({ stamp: '__PHTM_VERSION__', fetchImpl: async () => { called++; } });
  await tick(); ok('placeholder no fetch', called === 0);
}
// live web host never fetches
{
  let called = 0;
  run({ hostname: 'argutus.party', fetchImpl: async () => { called++; } });
  await tick(); ok('argutus.party no fetch', called === 0);
}
// newer via version.json fetch -> banner with zip link
{
  const { appended } = run({ fetchImpl: fetchOk('1.0.35') });
  await tick();
  const bar = appended[0];
  ok('banner shown when newer', !!bar && bar.id === 'phtm-update-banner');
  ok('banner links new zip', bar?.children[1]?.href?.endsWith('1.0.35.zip'));
  ok('banner names versions', /v1\.0\.35/.test(bar?.children[0]?.textContent || '') &&
     /v1\.0\.34/.test(bar?.children[0]?.textContent || ''));
}
// same version -> no banner
{
  const { appended } = run({ fetchImpl: fetchOk('1.0.34') });
  await tick(); ok('no banner when current', appended.length === 0);
}
// fetch blocked (CORS) -> version.js mirror fallback -> banner
{
  const { appended } = run({
    fetchImpl: async () => { throw new TypeError('Failed to fetch'); },
    mirror: manifest('1.0.36'),
  });
  await tick();
  ok('mirror fallback banner', appended[0]?.children[1]?.href?.endsWith('1.0.36.zip'));
}
// offline both ways -> silent, no banner, no throw
{
  const { appended } = run({ fetchImpl: async () => { throw new TypeError('offline'); } });
  await tick(); ok('offline silent', appended.length === 0);
}
// dismissed for that version -> no banner
{
  const { appended } = run({ fetchImpl: fetchOk('1.0.35'), dismissed: '1.0.35' });
  await tick(); ok('dismissed stays hidden', appended.length === 0);
}

console.log(`\nupdate-check selftest: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
