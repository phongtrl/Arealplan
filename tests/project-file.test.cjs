const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');

const app = load([...DATA_FILES, 'js/core/format.js', 'js/engine/advice.js', 'js/economy/economy-model.js', 'js/state/project-schema.js', 'js/state/store.js', 'js/state/project-file.js', 'js/state/notes.js']);
const D = app.DATA;
const valid = () => ({
  format: 'arealplan-project', version: 1, exportedAt: '2026-12-04T10:00:00.000Z',
  project: { navn: 'Storgata 12', plan: 'detalj', akt: 'konsulent', sel: ['bolig'], d: { 'steg:Planinitiativ og oppstartsmøte': 1, 'steg:Finnes ikke': 1 }, info: { status: 'Pågår', type: 'Utarbeide planforslag', start: '2026-12-01', kommune: 'Trondheim' } }
});

test('gyldig fil importeres som ny kopi og renses', () => {
  const p = app.parseProjectFile(valid(), D, []);
  assert.equal(p.navn, 'Storgata 12');
  assert.equal(p.info.kommune, 'Trondheim');
  assert.equal(p.info.nr, '');
  assert.deepEqual(plain(Object.keys(p.d)), ['steg:Planinitiativ og oppstartsmøte']);
  assert.ok(p.id && p.opprettet);
});

test('eksport og import er symmetriske', () => {
  const p = app.parseProjectFile(valid(), D, []);
  const again = app.parseProjectFile(JSON.parse(JSON.stringify(app.projectFilePayload(p))), D, []);
  assert.equal(again.navn, p.navn);
  assert.deepEqual(plain(again.info), plain(p.info));
  assert.deepEqual(plain(again.d), plain(p.d));
});

test('navnekollisjon gir «(importert)»', () => {
  assert.equal(app.parseProjectFile(valid(), D, ['Storgata 12']).navn, 'Storgata 12 (importert)');
});

test('ugyldige filer avvises', () => {
  const cases = [
    f => { f.format = 'noe-annet'; },
    f => { f.version = 3; },
    f => { f.project.navn = ''; },
    f => { f.project.plan = 'ukjent'; },
    f => { f.project.sel = ['ukjent']; },
    f => { f.project.info.status = 'Ferdig'; },
    f => { f.project.info.start = '2026-02-30'; },
    f => { f.project.info.tlf = 'x'.repeat(31); },
    f => { f.project.arkivert = true; },
    f => { f.version = 2; }
  ];
  for (const mutate of cases) {
    const f = valid(); mutate(f);
    assert.throws(() => app.parseProjectFile(f, D, []), /gyldig/, mutate.toString());
  }
});
