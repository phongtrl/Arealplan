// Utgivelseskonsistens: versjon, cache-generasjon og offline-liste må henge sammen (se AGENTS.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, root } = require('./helpers/load.cjs');

const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const release = JSON.parse(read('release.json'));
const sw = read('sw.js');
const html = read('index.html');
const shell = Function(sw.match(/const SHELL = (\[[\s\S]*?\]);/)[1].replace(/^/, 'return '))();

test('versions.js, release.json, build.js og sw.js er synkronisert', () => {
  const releases = load(['versions.js']).APP_RELEASES;
  assert.equal(releases[0].version, release.version, 'kjør python3 scripts/prepare-release.py');
  assert.equal(sw.match(/const CACHE = '([^']+)'/)[1], release.build, 'kjør python3 scripts/prepare-release.py');
  assert.match(read('build.js'), new RegExp(`"version": "${release.version}", "build": "${release.build}"`));
  for (const r of releases) {
    assert.match(r.version, /^\d+\.\d+\.\d+$/);
    assert.ok(r.title && r.description && Array.isArray(r.changes) && r.changes.length, `v${r.version} mangler tekst`);
  }
});

test('alle filer index.html laster, ligger i offline-listen', () => {
  const assets = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
  for (const asset of assets) assert.ok(shell.includes(asset), `${asset} mangler i SHELL i sw.js`);
});

test('alle filer i offline-listen finnes', () => {
  for (const file of shell.filter(f => f !== './')) assert.ok(fs.existsSync(path.join(root, file)), `${file} finnes ikke`);
});

test('alle JavaScript-filer under js/ og data/ lastes av index.html', () => {
  const walk = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(dir + '/' + e.name) : [dir + '/' + e.name]);
  for (const file of [...walk('js'), ...walk('data'), ...walk('css')].filter(f => /\.(js|css)$/.test(f))) {
    assert.ok(html.includes(`"${file}"`), `${file} lastes ikke i index.html`);
  }
});
