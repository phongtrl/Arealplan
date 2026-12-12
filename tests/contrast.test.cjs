// Universell utforming: tekstfargene må ha minst 4,5:1 kontrast mot flatene de står på (WCAG 2.1 AA).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(__dirname, '../css/01-foundation.css'), 'utf8');

const lum = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const themes = [...css.matchAll(/--page:(#\w{6});--paper:(#\w{6});--card:(#\w{6});--ink:(#\w{6});--muted:(#\w{6});--line:#\w{6};--hover:(#\w{6})/g)]
  .map(m => ({ page: m[1], paper: m[2], card: m[3], ink: m[4], muted: m[5], hover: m[6] }));

test('lys og mørk modus finnes', () => assert.equal(themes.length, 2));

for (const [i, t] of themes.entries()) {
  test(`kontrast i ${i ? 'mørk' : 'lys'} modus`, () => {
    for (const bg of ['page', 'card', 'paper', 'hover']) {
      assert.ok(ratio(t.ink, t[bg]) >= 7, `ink på ${bg}: ${ratio(t.ink, t[bg]).toFixed(2)}`);
      assert.ok(ratio(t.muted, t[bg]) >= 4.5, `muted på ${bg}: ${ratio(t.muted, t[bg]).toFixed(2)}`);
    }
  });
}
