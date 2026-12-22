const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');
const app = load([...DATA_FILES, 'js/engine/advice.js', 'js/engine/schedule.js', 'js/engine/outlook.js', 'js/engine/deadlines.js']);
const X = app.DeadlineEngine, D = app.DATA;
const step = D.plantyper.find(p => p.id === 'detalj').steg.map(s => 'steg:' + s.t);
const base = { id: 'a', navn: 'Lia', plan: 'detalj', akt: null, sel: [], d: {}, info: { status: 'Pågår' } };

test('samler datoer på tvers av prosjekter, sortert, uten avkryssede punkter', () => {
  const list = X.collect(D, [
    { ...base, notes: { [step[1]]: { tekst: 'Frist', dato: '2027-02-01' }, [step[0]]: { tekst: '', dato: '2027-01-02' } }, d: { [step[0]]: 1 }, info: { status: 'Pågår', vedtak: '2027-12-01' } },
    { ...base, id: 'b', navn: 'Sentrum', notes: { [step[0]]: { tekst: '', dato: '2027-01-10' } } }
  ], '2027-01-09');
  assert.deepEqual(plain(list).map(i => [i.project, i.dato, i.days]), [['Sentrum', '2027-01-10', 1], ['Lia', '2027-02-01', 23], ['Lia', '2027-12-01', 326]]);
});

test('hopper over avsluttede og arkiverte prosjekter, og notater utenfor scenarioet', () => {
  const notes = { [step[0]]: { tekst: '', dato: '2027-01-10' } };
  assert.equal(X.collect(D, [{ ...base, notes, info: { status: 'Avsluttet' } }, { ...base, notes, arkivert: true }, { ...base, notes, plan: null }], '2027-01-01').length, 0);
  assert.equal(X.collect(D, [{ ...base, notes: { 'utr:Finnes ikke': { tekst: '', dato: '2027-01-10' } } }], '2027-01-01').length, 0);
});

test('relative datoer', () => {
  assert.deepEqual([0, 1, -1, -5, 6, 28].map(X.relative), ['i dag', 'i morgen', 'i går', '5 dager siden', 'om 6 dager', 'om 4 uker']);
});

test('kalenderfilen er gyldig: heldag, escaping og linjer på maks 75 byte', () => {
  const ics = X.toIcs([{ id: 'a', key: 'steg:Høring', project: 'Lia, trinn 2; øst', title: 'Høring', dato: '2026-12-31', tekst: 'Første linje\nandre ' + 'æøå'.repeat(40) }], new Date('2026-12-22T08:00:00Z'));
  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101\r\n/);
  assert.match(ics, /DTSTAMP:20261222T080000Z/);
  assert.match(ics, /SUMMARY:Høring – Lia\\, trinn 2\\; øst/);
  assert.match(ics, /Første linje\\nandre/);
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(ics.replace(/\r\n /g, '').includes('æøå'.repeat(40)));
  assert.ok(!/[^\r]\n/.test(ics));
});

test('oversikten har fremdrift', () => {
  const o = app.OutlookEngine.outlook(D, { ...base, d: { [step[0]]: 1 } }, '2027-01-01');
  assert.equal(o.checked, 1);
  assert.ok(o.total > 5);
});
