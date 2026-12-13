// Laster appens klassiske skriptfiler inn i en felles sandkasse, slik nettleseren gjør.
// Toppnivå-konstanter (const D, const PF …) deles mellom filene, akkurat som i index.html.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');

function load(files, extra = {}) {
  const storage = new Map();
  const context = {
    console, Intl, Date, Math, JSON, Set, Map, Number, String, Object, Array, Error, RegExp, URL, URLSearchParams, encodeURIComponent, decodeURIComponent,
    localStorage: { getItem: k => storage.has(k) ? storage.get(k) : null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) },
    ...extra
  };
  context.window = context;
  context.globalThis = context;
  vm.createContext(context);
  const source = files.map(f => `// ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  // Eksporter delte toppnivånavn som egenskaper, så testene kan lese dem.
  const names = [...source.matchAll(/^(?:const|let|function)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  vm.runInContext(source + `\n;Object.assign(globalThis, {${[...new Set(names)].join(',')}});`, context, { filename: 'app-bundle.js' });
  return context;
}

const DATA_FILES = ['data/plan-data.js', 'data/guides.js'];
// Verdier fra sandkassen har egne prototyper; gjør dem om til vanlige verdier før deepEqual.
const plain = value => JSON.parse(JSON.stringify(value));
module.exports = { load, root, DATA_FILES, plain };
