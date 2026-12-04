const test = require('node:test');
const assert = require('node:assert/strict');
const { run } = require('../scripts/validate-data.cjs');

test('fagdataene følger skjemaet i docs/DATA.md', () => {
  const errors = run();
  assert.deepEqual(errors, [], errors.join('\n'));
});
