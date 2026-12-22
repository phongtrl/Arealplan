const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');
const noop = () => {};
const app = load([...DATA_FILES, 'js/state/store.js', 'js/state/sync.js', 'js/engine/search.js'], { addEventListener: noop, document: { addEventListener: noop }, $: () => ({}) });
const p = (id, extra = {}) => ({ id, navn: id, d: {}, info: { status: 'Pågår' }, ...extra });

test('beholder eget åpent prosjekt og tar inn endringer fra et annet vindu', () => {
  const r = plain(app.mergeStored({ aktiv: 'a', liste: [p('a'), p('b')] }, { aktiv: 'b', liste: [p('a', { d: { x: 1 } }), p('b'), p('c')] }));
  assert.equal(r.state.aktiv, 'a');
  assert.deepEqual(r.state.liste.map(x => x.id), ['a', 'b', 'c']);
  assert.deepEqual(r.state.liste[0].d, { x: 1 });
  assert.equal(r.changed, true);
  assert.equal(r.lost, false);
});

test('sier fra når prosjektet er slettet eller avsluttet et annet sted', () => {
  assert.equal(app.mergeStored({ aktiv: 'a', liste: [p('a')] }, { aktiv: null, liste: [] }).lost, true);
  const closed = app.mergeStored({ aktiv: 'a', liste: [p('a')] }, { aktiv: null, liste: [p('a', { info: { status: 'Avsluttet' } })] });
  assert.equal(closed.lost, true);
  assert.equal(closed.state.aktiv, null);
});

test('ugyldige data fra lagringen ignoreres', () => {
  assert.equal(app.mergeStored({ aktiv: null, liste: [] }, null), null);
  assert.equal(app.mergeStored({ aktiv: null, liste: [] }, { liste: 'x' }), null);
});

test('uleselige prosjektdata tas vare på', () => {
  app.localStorage.setItem('a101:prosjekter', '{ødelagt');
  app.pload();
  assert.equal(app.localStorage.getItem('a101:prosjekter:uleselig'), '{ødelagt');
});

test('søket finner egne prosjekter og notater', () => {
  const idx = app.SearchEngine.projectEntries([p('Boligfelt Lia', { info: { kommune: 'Trondheim' }, notes: { k: { tekst: 'Møte med Statsforvalteren' } } })]);
  assert.equal(app.SearchEngine.search(idx, 'statsforvalteren')[0].target.project, 'Boligfelt Lia');
  assert.equal(app.SearchEngine.search(idx, 'trondheim').length, 1);
});
