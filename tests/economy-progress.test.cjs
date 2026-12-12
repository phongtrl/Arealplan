const test = require('node:test');
const assert = require('node:assert/strict');

const { load: loadApp, DATA_FILES: DF } = require('./helpers/load.cjs');
const app2 = loadApp([...DF, 'js/engine/advice.js', 'js/economy/economy-model.js']);
const steps = app2.AdviceEngine.build(app2.DATA, { plan: 'detalj', sel: [] }).steps;
const Mod = app2.EconomyModel;
const base = items => Mod.validate({ schema: 1, budgetOre: 10000000, reserveBp: 0, notes: '', items });
const item = (id, step, amount, spent) => ({ id, label: id, kind: 'fixed', hours100: null, rateOre: null, amountOre: amount, spentOre: spent, ...(step ? { step } : {}) });

test('kostnadsposter kan knyttes til prosessteg, og eldre poster uten steg leses uendret', () => {
  const v = base([item('a', steps[0].t, 100000, null), item('b', null, 100000, null)]);
  assert.equal(v.items[0].step, steps[0].t);
  assert.equal('step' in v.items[1], false);
  assert.equal('step' in Mod.validate({ schema: 1, budgetOre: null, reserveBp: 0, notes: '', items: [{ ...item('c', null, 1, null), step: 42 }] }).items[0], false);
});

test('forbruk mot fremdrift varsler når forbruket ligger foran', () => {
  const v = base([item('a', steps[0].t, 2000000, 6000000)]);
  const p = Mod.progress(v, steps, {});
  assert.equal(p.doneShare, 0);
  assert.equal(p.spentShare, 0.6);
  assert.equal(p.warn, true);
  const all = Object.fromEntries(steps.map(s => ['steg:' + s.t, 1]));
  assert.equal(Mod.progress(v, steps, all).doneShare, 1);
  assert.equal(Mod.progress(v, steps, all).warn, false);
});

test('planlagt og forbruk summeres per steg, og poster uten steg telles for seg', () => {
  const v = base([item('a', steps[1].t, 300000, 100000), item('b', steps[1].t, 200000, null), item('c', null, 50000, 0)]);
  const p = Mod.progress(v, steps, {});
  const s1 = p.perStep.find(s => s.t === steps[1].t);
  assert.equal(s1.plannedOre, 500000);
  assert.equal(s1.spentOre, 100000);
  assert.equal(p.unassigned.count, 1);
});
