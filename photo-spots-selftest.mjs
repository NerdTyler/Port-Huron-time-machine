// Then-and-now photo spots selftest: data, rights, files, UI invariants.
import fs from 'fs';
import vm from 'vm';
import crypto from 'crypto';

const root = new URL('./', import.meta.url);
const read = n => fs.readFileSync(new URL(n, root), 'utf8');
const code = read('site/photo-spots.js');

let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

// Load the classic-script module with a window stub (no DOM needed for SPOTS).
const sandbox = { window: {} };
vm.runInNewContext(code, sandbox);
const api = sandbox.window.PHTMPhotoSpots;
ok(!!api && Array.isArray(api.SPOTS) && typeof api.init === 'function',
  'window.PHTMPhotoSpots exposes SPOTS + init');
const spots = api.SPOTS;
ok(spots.length >= 6, `spots >= 6 (got ${spots.length})`);
ok(new Set(spots.map(s => s.id)).size === spots.length, 'spot ids unique');

const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
for (const s of spots) {
  const tag = s.id;
  ok(typeof s.title === 'string' && s.title.length > 3 && !!s.yearLabel, `${tag}: title + yearLabel`);
  ok([s.x, s.z, s.yaw, s.pitch].every(Number.isFinite), `${tag}: coords/yaw/pitch finite (${s.x},${s.z})`);
  ok(Math.abs(s.yaw) <= Math.PI && Math.abs(s.pitch) < 1.45, `${tag}: yaw/pitch in host range`);
  ok(Number.isInteger(s.eraYear) && s.eraYear >= 1850 && s.eraYear <= 2026, `${tag}: eraYear ${s.eraYear} in slider range`);
  ok(/public domain|no known restrictions/i.test(s.rights), `${tag}: rights PD / no known restrictions`);
  ok(/Detroit Publishing Co/.test(s.credit) && /Library of Congress/.test(s.credit), `${tag}: credit present`);
  ok(/^https:\/\/www\.loc\.gov\/item\/\d+\/$/.test(s.sourceUrl), `${tag}: LOC item URL ${s.sourceUrl}`);
  ok(['documented', 'bracketed', 'estimated'].includes(s.confidence), `${tag}: confidence labelled (${s.confidence})`);
  ok(typeof s.note === 'string' && s.note.length > 30, `${tag}: viewpoint note present`);
  ok(/^data\/photos\/[\w.-]+\.jpg$/.test(s.img), `${tag}: img under data/photos (${s.img})`);
  const shipped = new URL('site/' + s.img, root);
  ok(fs.existsSync(shipped) && fs.statSync(shipped).size > 10000,
    `${tag}: shipped image exists (${fs.existsSync(shipped) ? fs.statSync(shipped).size : 0} bytes)`);
  // Shipped copy must be byte-identical to the staged LOC download.
  const stagedName = s.img.split('/').pop();
  const staged = new URL('historical/loc-photos/' + stagedName, root);
  ok(fs.existsSync(staged) && sha(shipped) === sha(staged), `${tag}: shipped == staged LOC file (sha256)`);
  ok(s.sourceUrl.includes(stagedName.split('-')[0]), `${tag}: sourceUrl id matches filename id`);
}

// UI invariants (static): bottom sheet, Esc, 44px targets, focusable, fade.
for (const [needle, label] of [
  ["getElementById('sliders')", 'injects list into #sliders'],
  ['phtm-ps-panel{position:fixed', 'bottom-sheet panel'],
  ['max-height:62vh', 'panel does not block whole screen on mobile'],
  ["e.key === 'Escape'", 'Esc closes panel'],
  ['min-height:44px', '44px touch/Deck targets'],
  [':focus-visible', 'visible keyboard/Deck focus'],
  ['aria-label="Fade historic photo', 'then<->now opacity slider labelled'],
  ['ctx.setYear(s.eraYear)', 'click sets era to photo year'],
  ['teleport(s.x, s.z', 'click teleports to viewpoint'],
  ['player.yaw = s.yaw', 'click applies viewpoint yaw/pitch'],
  ['ctx.THREE && ctx.scene', 'optional THREE stand-here markers'],
  ['env(safe-area-inset-bottom)', 'safe-area aware'],
]) ok(code.includes(needle), 'UI: ' + label);
ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(code), 'no emojis in module');

console.log(fail ? `\n${fail} FAIL` : '\nALL PASS');
process.exit(fail ? 1 : 0);
