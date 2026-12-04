// Sikrer at prosjektskjemaet i JavaScript og dialogen i index.html ikke glir fra hverandre.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, root, plain } = require('./helpers/load.cjs');

const app = load(['js/state/project-schema.js']);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const form = html.slice(html.indexOf('<form id="pform"'), html.indexOf('</form>'));

test('hvert felt i skjemaet finnes i dialogen med samme grenser', () => {
  for (const field of app.PROJECT_FIELDS) {
    const tag = form.match(new RegExp(`<(input|select|textarea)[^>]*name="${field.key}"[^>]*>`));
    assert.ok(tag, `mangler felt ${field.key} i #pform`);
    if (field.max) assert.match(tag[0], new RegExp(`maxlength="${field.max}"`), field.key);
    if (field.date) assert.match(tag[0], /type="date"/, field.key);
    if (field.options) {
      const block = form.slice(form.indexOf(tag[0]), form.indexOf('</select>', form.indexOf(tag[0])));
      const options = [...block.matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/g)].map(m => m[1] ?? m[2]);
      assert.deepEqual(options, plain(field.options), field.key);
    }
  }
});

test('dialogen har ingen prosjektfelt som mangler i skjemaet', () => {
  const names = [...form.matchAll(/name="([a-z]+)"/g)].map(m => m[1]).filter(n => !['plan', 'akt'].includes(n));
  for (const name of names) assert.ok(app.PF.includes(name), `${name} mangler i PROJECT_FIELDS`);
});
