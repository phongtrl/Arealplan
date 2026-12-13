const test = require('node:test');
const assert = require('node:assert/strict');
const { load, DATA_FILES, plain } = require('./helpers/load.cjs');
const app = load([...DATA_FILES, 'js/state/share-link.js']);
const D = app.DATA;

test('scenario til lenke og tilbake', () => {
  const sc = { plan: 'detalj', akt: 'konsulent', sel: ['bolig', 'flom'] };
  const hash = app.scenarioToHash(sc);
  assert.equal(hash, 'veileder?plan=detalj&akt=konsulent&sel=bolig,flom');
  assert.deepEqual(plain(app.parseScenarioHash('#' + hash, D)), sc);
});

test('ugyldige verdier ignoreres', () => {
  assert.deepEqual(plain(app.parseScenarioHash('#veileder?plan=detalj&akt=hacker&sel=bolig,<script>,bolig', D)), { plan: 'detalj', akt: null, sel: ['bolig'] });
  assert.equal(app.parseScenarioHash('#veileder?plan=ukjent', D), null);
  assert.equal(app.parseScenarioHash('#veileder', D), null);
  assert.equal(app.parseScenarioHash('#ros', D), null);
});

test('tilbakemeldingslenke inneholder punkt og versjon', () => {
  const url = app.feedbackMailto('ROS-analyse', '1.13.0');
  assert.match(url, /^mailto:tranphongle@gmail\.com\?subject=/);
  assert.match(decodeURIComponent(url), /ROS-analyse/);
  assert.match(decodeURIComponent(url), /1\.13\.0/);
});
