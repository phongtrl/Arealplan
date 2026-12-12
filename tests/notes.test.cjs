const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');

const app = load([...DATA_FILES, 'js/core/format.js', 'js/engine/advice.js', 'js/economy/economy-model.js', 'js/state/project-schema.js', 'js/state/store.js', 'js/state/project-file.js', 'js/state/notes.js']);
const D = app.DATA, keys = app.AdviceEngine.checklistKeys(D);
const KEY = 'steg:Varsel om oppstart';

test('notat settes, endres og fjernes', () => {
  let n = app.setNote({}, KEY, '  Varsel sendt  ', '2027-01-12');
  assert.deepEqual(plain(n), { [KEY]: { tekst: 'Varsel sendt', dato: '2027-01-12' } });
  n = app.setNote(n, KEY, '', '');
  assert.deepEqual(plain(n), {});
});

test('notater renses: ukjente nøkler, ugyldige datoer og for lang tekst', () => {
  const raw = { [KEY]: { tekst: 'x'.repeat(600), dato: '2027-02-30' }, 'steg:Finnes ikke': { tekst: 'a' }, 'utr:ROS-analyse': { tekst: '', dato: '' } };
  const clean = app.cleanNotes(raw, keys);
  assert.deepEqual(Object.keys(clean), [KEY]);
  assert.equal(clean[KEY].tekst.length, app.NOTE_MAX);
  assert.equal(clean[KEY].dato, '');
  assert.deepEqual(plain(app.cleanNotes('tull', keys)), {});
});

test('notater følger med i delte prosjektfiler', () => {
  const project = { navn: 'Notatprosjekt', plan: 'detalj', akt: null, sel: [], d: {}, info: {}, notes: { [KEY]: { tekst: 'Frist for innspill', dato: '2027-02-09' }, 'steg:Ukjent': { tekst: 'bort' } } };
  const parsed = app.parseProjectFile(JSON.parse(JSON.stringify(app.projectFilePayload(project))), D, []);
  assert.deepEqual(plain(parsed.notes), { [KEY]: { tekst: 'Frist for innspill', dato: '2027-02-09' } });
  const without = app.parseProjectFile(JSON.parse(JSON.stringify(app.projectFilePayload({ ...project, notes: undefined }))), D, []);
  assert.equal(without.notes, undefined);
});
