const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');

const app = load([...DATA_FILES, 'js/engine/advice.js']);
const D = app.DATA, E = app.AdviceEngine;

test('ukjent plantype gir ingen veiledning', () => {
  assert.equal(E.build(D, { plan: null, sel: [] }), null);
  assert.equal(E.build(D, { plan: 'finnes-ikke', sel: [] }), null);
});

test('alle plantyper har nøyaktig ett utredningssteg og gyldige uker', () => {
  for (const plan of D.plantyper) {
    assert.equal(plan.steg.filter(s => s.ut).length, 1, plan.id);
    for (const s of plan.steg) assert.ok(s.uker[0] <= s.uker[1], `${plan.id}: ${s.t}`);
  }
});

test('lengste utredning legges til utredningssteget, ikke summen av alle', () => {
  const plan = D.plantyper.find(p => p.id === 'detalj');
  const sel = D.faktorer.filter(f => f.uker && f.uker[1] > 0).slice(0, 3).map(f => f.id);
  const advice = E.build(D, { plan: 'detalj', sel });
  const base = plan.steg.reduce((r, s) => [r[0] + s.uker[0], r[1] + s.uker[1]], [0, 0]);
  const factors = D.faktorer.filter(f => sel.includes(f.id));
  const extra = [Math.max(...factors.map(f => f.uker[0])), Math.max(...factors.map(f => f.uker[1]))];
  assert.deepEqual(plain(advice.total), [base[0] + extra[0], base[1] + extra[1]]);
  assert.equal(advice.longest.uker[1], extra[1]);
});

test('konsekvensutredning utløses av plantype eller formål', () => {
  const kuPlan = D.plantyper.find(p => p.ku);
  assert.ok(kuPlan, 'minst én plantype krever KU');
  assert.ok(E.build(D, { plan: kuPlan.id, sel: [] }).ku);
  const kuFactor = D.faktorer.find(f => f.ku);
  const plain = D.plantyper.find(p => !p.ku);
  assert.equal(E.build(D, { plan: plain.id, sel: [] }).ku, false);
  const withKu = E.build(D, { plan: plain.id, sel: [kuFactor.id] });
  assert.ok(withKu.ku);
  assert.equal(withKu.studies[0], E.KU_STUDY);
  assert.equal(withKu.alerts[0].kind, 'ku');
});

test('kombinasjonsvarsler krever alle faktorene', () => {
  for (const combo of D.kombo) {
    assert.ok(E.build(D, { plan: 'detalj', sel: combo.if }).combos.includes(combo));
    assert.ok(!E.build(D, { plan: 'detalj', sel: combo.if.slice(1) }).combos.includes(combo));
  }
});

test('utredningslisten er unik og inneholder faste tema', () => {
  const advice = E.build(D, { plan: 'omr', sel: D.faktorer.map(f => f.id) });
  assert.equal(new Set(advice.studies).size, advice.studies.length);
  for (const x of D.alltid) assert.ok(advice.studies.includes(x.t));
});

test('fremdrift teller avkrysninger og gjenstående tid', () => {
  const advice = E.build(D, { plan: 'detalj', sel: [] });
  const empty = E.progress(advice, {});
  assert.equal(empty.checked, 0);
  assert.equal(empty.pct, 0);
  assert.deepEqual(plain(empty.remaining), plain(advice.total));
  const first = advice.steps[0];
  const one = E.progress(advice, { ['steg:' + first.t]: 1, 'ukjent:nøkkel': 1 });
  assert.equal(one.checked, 1);
  assert.deepEqual(plain(one.remaining), [advice.total[0] - first.uk[0], advice.total[1] - first.uk[1]]);
  const all = Object.fromEntries(Object.entries(advice.checklist).flatMap(([g, list]) => list.map(i => [g + ':' + i.t, 1])));
  assert.equal(E.progress(advice, all).pct, 100);
  assert.equal(E.progress(advice, all).stepsLeft, 0);
});

test('alle eksempelscenarioer gir veiledning', () => {
  for (const ex of D.eks) {
    const advice = E.build(D, ex);
    assert.ok(advice, ex.navn);
    assert.ok(advice.steps.length > 0);
  }
});

test('sjekklistenøklene dekker alt som kan krysses av', () => {
  const keys = E.checklistKeys(D);
  for (const plan of D.plantyper) {
    const advice = E.build(D, { plan: plan.id, sel: D.faktorer.map(f => f.id) });
    for (const [group, list] of Object.entries(advice.checklist)) for (const item of list) assert.ok(keys.has(group + ':' + item.t), group + ':' + item.t);
  }
});
