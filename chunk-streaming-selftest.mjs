// Chunk streaming selftest (the maintainer 2026-12-27 "load the map in chunks")
import fs from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };

const idx = JSON.parse(fs.readFileSync('site/data/trees-index.json'));
const whole = JSON.parse(fs.readFileSync('site/data/trees.json'));
ok(idx.total === whole.t.length, `index total ${idx.total} == trees.json ${whole.t.length}`);
ok(idx.chunk_m === 2000, 'chunk 2000m');
let sum = 0, maxChunk = 0;
for (const [tx, tz, n] of idx.tiles) {
  const d = JSON.parse(fs.readFileSync(`site/data/trees/${tx}_${tz}.json`));
  ok(d.t.length === n, `chunk ${tx}_${tz} count`);
  ok(d.t.every(t => Math.floor(t[0] / 2000) === tx && Math.floor(t[1] / 2000) === tz),
     `chunk ${tx}_${tz} bounds`);
  sum += n; maxChunk = Math.max(maxChunk, n);
}
ok(sum === idx.total, 'chunk sum == total');
console.log(`chunks ${idx.tiles.length}, max ${maxChunk} trees/chunk`);
// spawn-area resident set is a small fraction of the whole forest
const near = idx.tiles.filter(([tx, tz]) =>
  Math.hypot(tx * 2000 + 1000 - 2050, tz * 2000 + 1000 - 2680) < 4200 + 900);
const nearTrees = near.reduce((a, t) => a + t[2], 0);
console.log(`spawn chunks ${near.length}/${idx.tiles.length}, trees ${nearTrees}/${idx.total}`);
ok(nearTrees < idx.total * 0.35, 'spawn resident < 35% of forest');

const html = fs.readFileSync('site/index.html', 'utf8');
for (const needle of ['trees-index.json', '__treeStream', '__chunks',
    'r*1.18', 'r*1.45', 'buckets.clear()', 'streetTiles.clear()',
    'unloadChunk', 'TREE_R+900', 'TREE_R+1900'])
  ok(html.includes(needle), `index.html has ${needle}`);
const seasons = fs.readFileSync('site/seasons-weather.js', 'utf8');
ok(seasons.includes('syncTreeOriginals'), 'seasons syncs streamed trees');
const pkg = fs.readFileSync('package_download.py', 'utf8');
ok(pkg.includes('"trees.json"'), 'zip excludes whole-file trees.json');

console.log(`chunk-streaming-selftest: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
