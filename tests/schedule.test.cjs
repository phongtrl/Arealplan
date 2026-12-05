const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');

const app = load([...DATA_FILES, 'js/engine/advice.js', 'js/engine/schedule.js']);
const D = app.DATA, E = app.AdviceEngine, S = app.ScheduleEngine;
const advice = E.build(D, { plan: 'detalj', sel: [] });
const sum = steps => steps.reduce((r, s) => [r[0] + s.uk[0], r[1] + s.uk[1]], [0, 0]);
const plusWeeks = (iso, w) => new Date(Date.parse(iso + 'T00:00:00Z') + w * 7 * 86400000).toISOString().slice(0, 10);

test('uten oppstartsdato regnes alt fra i dag', () => {
  const s = S.build(advice, {}, { today: '2027-01-04' });
  const total = sum(advice.steps);
  assert.equal(s.anchor, '2027-01-04');
  assert.ok(s.fromToday);
  assert.deepEqual(plain(s.forecast), [plusWeeks('2027-01-04', total[0]), plusWeeks('2027-01-04', total[1])]);
  assert.equal(s.next.step.t, advice.steps[0].t);
  assert.deepEqual(plain(s.position), { number: 1, of: advice.steps.length });
});

test('fremtidig oppstart brukes, passert oppstart gir i dag', () => {
  assert.equal(S.build(advice, {}, { start: '2027-03-01', today: '2027-01-04' }).anchor, '2027-03-01');
  const past = S.build(advice, {}, { start: '2026-06-01', today: '2027-01-04' });
  assert.equal(past.anchor, '2027-01-04');
  assert.ok(past.fromToday);
});

test('stegene ligger etter hverandre', () => {
  const s = S.build(advice, {}, { start: '2027-03-01', today: '2027-01-04' });
  for (let i = 1; i < s.steps.length; i++) assert.deepEqual(plain(s.steps[i].from), plain(s.steps[i - 1].to));
  assert.deepEqual(plain(s.steps.at(-1).to), plain(s.forecast));
});

test('fullførte steg hoppes over, og neste steg flyttes', () => {
  const done = { ['steg:' + advice.steps[0].t]: 1 };
  const s = S.build(advice, done, { today: '2027-01-04' });
  assert.ok(s.steps[0].done);
  assert.equal(s.next.index, 1);
  assert.deepEqual(plain(s.weeks), plain(sum(advice.steps.slice(1))));
});

test('alle steg fullført gir ingen prognose', () => {
  const done = Object.fromEntries(advice.steps.map(st => ['steg:' + st.t, 1]));
  const s = S.build(advice, done, { today: '2027-01-04', vedtak: '2027-06-01' });
  assert.ok(s.allDone);
  assert.equal(s.next, null);
  assert.equal(s.forecast, null);
  assert.equal(s.deadline, null);
});

test('ønsket vedtak vurderes som ok, stramt eller urealistisk', () => {
  const base = S.build(advice, {}, { today: '2027-01-04' });
  const [lo, hi] = base.forecast;
  assert.equal(S.build(advice, {}, { today: '2027-01-04', vedtak: hi }).deadline.status, 'ok');
  assert.equal(S.build(advice, {}, { today: '2027-01-04', vedtak: lo }).deadline.status, 'stramt');
  const late = S.build(advice, {}, { today: '2027-01-04', vedtak: plusWeeks(lo, -3) }).deadline;
  assert.equal(late.status, 'urealistisk');
  assert.equal(late.shortBy, 3);
});

test('seneste oppstart regnes baklengs fra ønsket vedtak', () => {
  const d = S.build(advice, {}, { today: '2027-01-04', vedtak: '2028-01-03' }).deadline;
  const total = sum(advice.steps);
  assert.deepEqual(plain(d.latestStart), [plusWeeks('2028-01-03', -total[0]), plusWeeks('2028-01-03', -total[1])]);
});

test('ugyldige datoer ignoreres, men dagens dato er påkrevd', () => {
  const s = S.build(advice, {}, { start: '2027-02-30', vedtak: 'snart', today: '2027-01-04' });
  assert.equal(s.anchor, '2027-01-04');
  assert.equal(s.deadline, null);
  assert.throws(() => S.build(advice, {}, {}), /today/);
});
