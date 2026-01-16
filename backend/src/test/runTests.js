const assert = require('assert');
const { mulberry32 } = require('../utils/prng');
const { sha256 } = require('../utils/crypto');
const { runEngine } = require('../utils/engine');

console.log('Running backend deterministic tests...');

const seedHex = sha256('testserver:testclient:testnonce');
const r1 = mulberry32(seedHex)();
const r2 = mulberry32(seedHex)();
assert.strictEqual(typeof r1, 'number');
assert(r1 >= 0 && r1 < 1, 'rand should be in [0,1)');

const out1 = runEngine({ serverSeed: 's1', clientSeed: 'c1', nonce: 'n1', dropColumn: 6 });
const out2 = runEngine({ serverSeed: 's1', clientSeed: 'c1', nonce: 'n1', dropColumn: 6 });
assert.deepStrictEqual(out1, out2, 'Engine must be deterministic for same seeds');

const out3 = runEngine({ serverSeed: 's2', clientSeed: 'c2', nonce: 'n2', dropColumn: 3 });
const out4 = runEngine({ serverSeed: 's2', clientSeed: 'c2', nonce: 'n2', dropColumn: 3 });
assert.strictEqual(out3.pegMapHash, out4.pegMapHash);

console.log('All tests passed.');
