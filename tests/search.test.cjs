const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES } = require('./helpers/load.cjs');
const app = load([...DATA_FILES, 'js/engine/search.js']);
const index = app.SearchEngine.buildIndex(app.DATA, app.GUIDER);
const s = q => app.SearchEngine.search(index, q);

test('indeksen dekker veiledningen og alle guider', () => {
  assert.ok(index.some(e => e.kind === 'steg'));
  assert.ok(index.some(e => e.kind === 'faktor'));
  assert.equal(index.filter(e => e.kind === 'guide').length, app.GUIDER.length);
});

test('treff i tittel rangeres først', () => {
  const hits = s('ROS');
  assert.ok(hits.length > 0);
  assert.match(hits[0].title, /ROS/i);
});

test('store og små bokstaver og æøå', () => {
  assert.deepEqual(s('STØY').map(h => h.title), s('støy').map(h => h.title));
  assert.ok(s('støy').length > 0);
});

test('paragrafer kan søkes opp', () => {
  assert.ok(s('12-8').some(h => h.kind === 'steg'));
});

test('alle ord må finnes, og tomt søk gir ingenting', () => {
  assert.equal(s('').length, 0);
  assert.equal(s('støy xyzqv').length, 0);
});

test('utdrag er korte', () => {
  for (const h of s('plan')) assert.ok(h.snippet.length <= 120);
});
