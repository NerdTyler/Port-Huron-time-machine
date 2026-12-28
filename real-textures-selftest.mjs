import {createRequire} from 'module';const require=createRequire(import.meta.url);
const api=require('./site/real-textures.js');import assert from 'assert';
assert.equal(api.patternFor('industrial',1930,.1),'brick-industrial');
assert.equal(api.patternFor('warehouse',1990,.1),'metal-panel');
assert.equal(api.patternFor('office',1980,.1),'glass-band');
assert.equal(api.patternFor('retail',1920,.1),'brick-commercial');
assert.equal(api.patternFor('school',1950,.1),'brick-school');
assert(api.KINDS.length>=15);
console.log('real-textures-selftest ALL PASS (6)');
