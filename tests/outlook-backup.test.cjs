const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');

const app = load([...DATA_FILES, 'js/core/format.js', 'js/engine/advice.js', 'js/engine/schedule.js', 'js/engine/outlook.js',
  'js/economy/economy-model.js', 'js/state/project-schema.js', 'js/state/store.js', 'js/state/project-file.js', 'js/state/notes.js', 'js/state/backup.js']);
const D = app.DATA, O = app.OutlookEngine;
const proj = (id, extra = {}) => ({ id, navn: 'Prosjekt ' + id, plan: 'detalj', akt: null, sel: [], d: {}, info: { status: 'Pågår' }, opprettet: '2026-12-01T10:00:00.000Z', endret: '2026-12-01T10:00:00.000Z', ...extra });

test('oversikten viser neste steg og vedtak for aktive prosjekter', () => {
  const o = O.outlook(D, proj('a'), '2027-01-04');
  assert.equal(o.next, D.plantyper.find(p => p.id === 'detalj').steg[0].t);
  assert.equal(o.position.number, 1);
  assert.ok(o.forecast[0] > '2027-01-04');
  assert.equal(o.deadline, null);
});

test('ingen oversikt uten plantype, eller for avsluttede og arkiverte prosjekter', () => {
  assert.equal(O.outlook(D, proj('a', { plan: null }), '2027-01-04'), null);
  assert.equal(O.outlook(D, proj('a', { info: { status: 'Avsluttet' } }), '2027-01-04'), null);
  assert.equal(O.outlook(D, proj('a', { arkivert: true }), '2027-01-04'), null);
});

test('haster først: urealistisk, stramt, så tidligste vedtak, uten plantype sist', () => {
  const today = '2027-01-04';
  const list = [
    proj('ok', { info: { status: 'Pågår', vedtak: '2030-01-01' } }),
    proj('tom', { plan: null }),
    proj('sen', { info: { status: 'Pågår', vedtak: '2027-02-01' } }),
    proj('kort', { plan: 'endring' })
  ];
  const outlooks = new Map(list.map(p => [p.id, O.outlook(D, p, today)]));
  const order = [...list].sort((a, b) => O.compareUrgency(a, b, outlooks)).map(p => p.id);
  assert.equal(order[0], 'sen');
  assert.equal(order.at(-1), 'tom');
  assert.ok(order.indexOf('kort') < order.indexOf('ok'));
});

test('sikkerhetskopi og gjenoppretting gir de samme prosjektene', () => {
  const projects = [proj('a', { info: { status: 'Pågår', kommune: 'Trondheim', start: '2027-01-04' }, d: { 'steg:Planinitiativ og oppstartsmøte': 1 } }), proj('b')];
  const payload = JSON.parse(JSON.stringify(app.backupPayload(projects, new Date('2027-01-05T10:00:00Z'))));
  assert.equal(payload.format, 'arealplan-backup');
  const restored = app.parseBackupFile(payload, D, []);
  assert.equal(restored.length, 2);
  assert.equal(restored[0].info.kommune, 'Trondheim');
  assert.deepEqual(plain(restored[0].d), { 'steg:Planinitiativ og oppstartsmøte': 1 });
  assert.notEqual(restored[0].id, 'a');
});

test('gjenoppretting gir unike navn ved kollisjon, også innad i filen', () => {
  const payload = app.backupPayload([proj('a'), { ...proj('b'), navn: 'Prosjekt a' }]);
  const restored = app.parseBackupFile(JSON.parse(JSON.stringify(payload)), D, ['Prosjekt a']);
  assert.deepEqual(plain(restored.map(p => p.navn)), ['Prosjekt a (importert)', 'Prosjekt a (importert) (2)']);
});

test('en enkelt prosjektfil kan også gjenopprettes', () => {
  const file = JSON.parse(JSON.stringify(app.projectFilePayload(proj('a'))));
  assert.equal(app.parseBackupFile(file, D, []).length, 1);
});

test('ugyldige sikkerhetskopier avvises', () => {
  assert.throws(() => app.parseBackupFile({ format: 'noe' }, D, []), /gyldig/);
  assert.throws(() => app.parseBackupFile({ format: 'arealplan-backup', version: 2, projects: [] }, D, []), /gyldig/);
  assert.throws(() => app.parseBackupFile({ format: 'arealplan-backup', version: 1, projects: [{ navn: '' }] }, D, []), /gyldig/);
});

test('påminnelse om sikkerhetskopi', () => {
  const now = new Date('2027-01-20T10:00:00Z');
  const p = [proj('a', { endret: '2027-01-10T10:00:00.000Z' })];
  assert.equal(app.backupStatus([], null, now).due, false);
  assert.equal(app.backupStatus(p, null, now).due, true);
  assert.equal(app.backupStatus(p, '2027-01-15T10:00:00.000Z', now).due, false);
  assert.equal(app.backupStatus(p, '2027-01-01T10:00:00.000Z', now).due, true);
  assert.equal(app.backupStatus(p, '2027-01-01T10:00:00.000Z', now).age, 19);
});
