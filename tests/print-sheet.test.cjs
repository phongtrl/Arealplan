const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');

const app = load([...DATA_FILES, 'js/engine/print-sheet.js']);
const P = app.PrintSheet, D = app.DATA;
const plan = D.plantyper.find(p => p.id === 'detalj');

test('prosjekt: tittel med prosjektnummer, oppdragsgiver og utskriftsdato', () => {
  const h = P.header({ navn: 'Kvartal 7', info: { nr: '2026-014', oppdragsgiver: 'Eiendom AS', kommune: 'Trondheim', status: 'Pågår' } }, plan, '2026-12-09');
  assert.equal(h.title, '2026-014 – Kvartal 7');
  assert.equal(h.printed, '2026-12-09');
  assert.ok(h.project);
  assert.deepEqual(plain(h.rows), [['Oppdragsgiver', 'Eiendom AS'], ['Kommune', 'Trondheim'], ['Plantype', plan.navn], ['Status', 'Pågår']]);
});

test('oppdragsgiver vises som «Ikke angitt» når den mangler, tomme felt utelates', () => {
  const h = P.header({ navn: 'Uten info' }, null, '2026-12-09');
  assert.equal(h.title, 'Uten info');
  assert.deepEqual(plain(h.rows), [['Oppdragsgiver', 'Ikke angitt']]);
  const blank = P.header({ navn: '  ', info: { oppdragsgiver: '   ', kommune: '' } }, plan, '2026-12-09');
  assert.equal(blank.title, 'Prosjekt uten navn');
  assert.deepEqual(plain(blank.rows), [['Oppdragsgiver', 'Ikke angitt'], ['Plantype', plan.navn]]);
});

test('uten prosjekt brukes plantypen som tittel', () => {
  const h = P.header(null, plan, '2026-12-09');
  assert.equal(h.title, plan.navn);
  assert.equal(h.project, false);
  assert.deepEqual(plain(h.rows), [['Plantype', plan.navn]]);
  assert.equal(P.header(null, null, '2026-12-09').title, 'Veiledning');
});

test('ugyldige feltverdier fra eldre eller importerte prosjekter krasjer ikke', () => {
  const h = P.header({ navn: 42, info: { oppdragsgiver: null, kommune: { x: 1 } } }, plan, '2026-12-09');
  assert.equal(h.title, 'Prosjekt uten navn');
  assert.deepEqual(plain(h.rows), [['Oppdragsgiver', 'Ikke angitt'], ['Plantype', plan.navn]]);
});

test('dokumenttittelen gir et forståelig filnavn for PDF', () => {
  assert.equal(P.documentTitle({ title: 'Kvartal 7' }), 'Kvartal 7 – status og plan – Arealplan');
});
