const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES } = require('./helpers/load.cjs');
const app = load([...DATA_FILES, 'js/engine/drafts.js']);
const D = app.DATA, X = app.DraftEngine;
const project = { navn: 'Boligfelt <Lia>', plan: 'detalj', sel: ['bolig', 'flom', 'natur'], info: { kommune: 'Trondheim', gbnr: '12/3', oppdragsgiver: 'Lia Eiendom AS', kontakt: 'Kari', epost: 'kari@example.no' } };

test('alle utkast lages og escaper prosjekttekst', () => {
  for (const k of X.KINDS) {
    const d = X.build(k.id, D, project, '2027-01-04');
    assert.match(d.html, /^<!doctype html>/);
    assert.ok(d.html.includes('Boligfelt &lt;Lia&gt;'), k.id);
    assert.ok(!d.html.includes('<Lia>'), k.id);
    assert.match(d.filename, /\(utkast\)\.html$/);
    assert.match(d.html, /Kilder:/);
  }
});

test('varsel om oppstart bruker prosjektdata og frist fire uker frem', () => {
  const d = X.build('varsel', D, project, '2027-01-04').html;
  assert.match(d, /pbl|plan- og bygningsloven § 12-8/);
  assert.match(d, /gnr\.\/bnr\. 12\/3/);
  assert.match(d, /01\.02\.2027/);
});

test('planinitiativet har alle punktene a–l', () => {
  const d = X.build('planinitiativ', D, project, '2027-01-04').html;
  for (const b of 'abcdefghijkl') assert.match(d, new RegExp(`<h2>${b}\\) `), b);
});

test('ROS-tabellen har en rad per valgt stedsforhold', () => {
  const d = X.build('ros', D, project, '2027-01-04').html;
  for (const f of D.faktorer.filter(f => f.gr === 'sted' && project.sel.includes(f.id))) assert.ok(d.includes(f.navn), f.navn);
});

test('konsekvensutredning nevnes ulikt etter scenario', () => {
  const ku = D.plantyper.find(p => p.ku);
  assert.match(X.build('planinitiativ', D, { ...project, plan: ku.id }, '2027-01-04').html, /kan være omfattet/);
  assert.doesNotMatch(X.build('planinitiativ', D, { ...project, sel: ['bolig'] }, '2027-01-04').html, /kan være omfattet/);
  assert.throws(() => X.build('ukjent', D, project, '2027-01-04'));
});
