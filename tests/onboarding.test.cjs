// Veiviseren «Kom i gang» (js/engine/onboarding.js): rekkefølge, valg, hopp over og hva som opprettes.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');

const app = load([...DATA_FILES, 'js/engine/onboarding.js']);
const D = app.DATA, O = app.OnboardingEngine;

test('fire spørsmål i rekkefølgen plantype, rolle, formål, stedsforhold, og til slutt navn', () => {
  assert.deepEqual(plain(O.STEPS), ['plan', 'akt', 'formal', 'sted', 'navn']);
  const q = O.questions(D);
  assert.deepEqual(plain(q.map(x => x.key)), ['plan', 'akt', 'formal', 'sted']);
  assert.equal(q.length, O.QUESTIONS);
  assert.equal(q[0].options.length, D.plantyper.length);
  assert.equal(q[1].options.length, D.aktorer.length);
  assert.equal(q[2].options.length + q[3].options.length, D.faktorer.length);
  assert.deepEqual(plain(q.map(x => x.multi)), [false, false, true, true]);
  for (const x of q) assert.ok(x.title.endsWith('?') && x.hint, `${x.key} mangler tekst`);
});

test('Tilbake og Neste holder seg innenfor stegene', () => {
  let s = O.start();
  assert.equal(O.step(s), 'plan');
  s = O.go(s, -1);
  assert.equal(s.i, 0);
  for (let i = 0; i < 10; i++) s = O.go(s, 1);
  assert.equal(O.step(s), 'navn');
  assert.ok(O.isLast(s));
  assert.equal(O.step(O.go(s, -1)), 'sted');
});

test('plantype og rolle har ett valg, formål og stedsforhold flere', () => {
  let s = O.start();
  s = O.choose(s, D, 'plan', 'detalj');
  s = O.choose(s, D, 'plan', 'omr');
  assert.equal(s.plan, 'omr');
  s = O.choose(s, D, 'plan', 'omr');
  assert.equal(s.plan, null, 'nytt trykk fjerner valget');
  s = O.choose(s, D, 'plan', 'finnes-ikke');
  assert.equal(s.plan, null);
  s = O.choose(s, D, 'formal', 'bolig');
  s = O.choose(s, D, 'sted', 'flom');
  s = O.choose(s, D, 'sted', 'skred');
  s = O.choose(s, D, 'sted', 'bolig');
  assert.deepEqual(plain(s.sel), ['bolig', 'flom', 'skred'], 'et formål kan ikke velges som stedsforhold');
  assert.deepEqual(plain(O.selected(s, D, 'sted')), ['flom', 'skred']);
  assert.deepEqual(plain(O.selected(s, D, 'formal')), ['bolig']);
  s = O.choose(s, D, 'sted', 'flom');
  assert.deepEqual(plain(s.sel), ['bolig', 'skred']);
});

test('valg endrer ikke den forrige tilstanden', () => {
  const s = O.start(), t = O.choose(s, D, 'formal', 'bolig');
  assert.deepEqual(plain(s.sel), []);
  assert.deepEqual(plain(t.sel), ['bolig']);
});

test('Hopp over fjerner bare valget på dette spørsmålet og går videre', () => {
  let s = { ...O.start(), plan: 'detalj', akt: 'konsulent', sel: ['bolig', 'flom'] };
  s = O.go(s, 3);
  assert.equal(O.step(s), 'sted');
  s = O.skip(s, D);
  assert.equal(O.step(s), 'navn');
  assert.deepEqual(plain(s.sel), ['bolig']);
  assert.equal(s.plan, 'detalj');
  assert.equal(s.akt, 'konsulent');
  let t = O.skip(O.start(), D);
  assert.equal(O.step(t), 'akt');
});

test('prosjektet får plantypen som navn når navnet er tomt', () => {
  const s = { ...O.start(), plan: 'detalj', akt: 'konsulent', sel: ['bolig', 'flom', 'bolig'] };
  const p = O.project(s, D, { today: '2026-12-12' });
  assert.deepEqual(plain(p), { navn: 'Detaljregulering', plan: 'detalj', akt: 'konsulent', sel: ['bolig', 'flom'], info: { status: 'Planlegging', start: '2026-12-12' } });
  assert.equal(O.project({ ...s, navn: '  Storgata 12  ' }, D).navn, 'Storgata 12');
  assert.equal(O.project(O.start(), D).navn, 'Nytt prosjekt');
  assert.equal(O.project({ ...s, navn: 'x'.repeat(300) }, D).navn.length, O.MAX_NAME);
});

test('hoppes alt over, opprettes et prosjekt uten valg', () => {
  let s = O.start();
  while (!O.isLast(s)) s = O.skip(s, D);
  const p = O.project(s, D, { today: '2026-12-12' });
  assert.equal(p.plan, null);
  assert.equal(p.akt, null);
  assert.deepEqual(plain(p.sel), []);
});

test('ukjente id-er blir ikke med i prosjektet', () => {
  const p = O.project({ ...O.start(), plan: 'borte', akt: 'borte', sel: ['bolig', 'borte'] }, D);
  assert.equal(p.plan, null);
  assert.equal(p.akt, null);
  assert.deepEqual(plain(p.sel), ['bolig']);
});

test('vises av seg selv bare første gang, uten prosjekter og i veilederen', () => {
  assert.ok(O.shouldAutoStart({ projects: 0, seen: false, hash: '' }));
  assert.ok(O.shouldAutoStart({ projects: 0, seen: false, hash: '#veileder' }));
  assert.ok(!O.shouldAutoStart({ projects: 1, seen: false, hash: '' }), 'brukere med prosjekter ser den ikke');
  assert.ok(!O.shouldAutoStart({ projects: 0, seen: true, hash: '' }), 'bare første gang');
  assert.ok(!O.shouldAutoStart({ projects: 0, seen: false, hash: '#personvern' }), 'ikke over andre sider');
});
