#!/usr/bin/env node
// Kontrollerer fagdataene i data/plan-data.js og data/guides.js.
// Kjør: node scripts/validate-data.cjs   (avslutter med feilkode hvis noe er galt)
// Skjemaet er beskrevet i docs/DATA.md. Hold denne filen og dokumentasjonen i takt.
const { load, DATA_FILES } = require('../tests/helpers/load.cjs');

const ALLOWED = {
  plantype: ['id', 'navn', 'r', 'beskrivelse', 'steg', 'innhold', 'ku'],
  steg: ['t', 'r', 'w', 'f', 'l', 'ex', 'uker', 'ut'],
  innhold: ['t', 'r', 'w', 'f', 'l', 'ex'],
  aktor: ['id', 'navn', 'tips'],
  alltid: ['t', 'r', 'w', 'f', 'l', 'ex'],
  faktor: ['id', 'gr', 'navn', 't', 'r', 'w', 'f', 'risiko', 'uker', 'l', 'ex', 'ku'],
  kombo: ['if', 'tekst'],
  eks: ['navn', 'tekst', 'plan', 'akt', 'sel'],
  dok: ['t', 'u', 'k', 'p'],
  guide: ['id', 'navn', 'hjemmel', 'hva', 'nar', 'innhold', 'steg', 'feil', 'l']
};

function validate(D, G) {
  const errors = [];
  const err = (where, msg) => errors.push(`${where}: ${msg}`);
  const str = (v, where, field) => { if (typeof v !== 'string' || !v.trim()) err(where, `${field} må være en ikke-tom tekst`); };
  const keysOk = (obj, kind, where) => Object.keys(obj).forEach(k => { if (!ALLOWED[kind].includes(k)) err(where, `ukjent felt «${k}» (tillatt: ${ALLOWED[kind].join(', ')})`); });
  const url = (u, where) => { try { const x = new URL(u); if (x.protocol !== 'https:') err(where, `lenken må bruke https: ${u}`); } catch { err(where, `ugyldig lenke: ${u}`); } };
  const links = (l, where) => { if (l === undefined) return; if (!Array.isArray(l)) return err(where, 'l må være en liste'); l.forEach((pair, i) => { if (!Array.isArray(pair) || pair.length !== 2) return err(where, `l[${i}] må være [tittel, url]`); str(pair[0], where, `l[${i}] tittel`); url(pair[1], where); }); };
  const weeks = (u, where) => { if (!Array.isArray(u) || u.length !== 2 || !u.every(n => Number.isInteger(n) && n >= 0) || u[0] > u[1]) err(where, `uker må være [min, maks] med heltall og min ≤ maks, fikk ${JSON.stringify(u)}`); };
  const unique = (list, key, where) => { const seen = new Set(); list.forEach(x => { if (seen.has(x[key])) err(where, `duplisert ${key} «${x[key]}»`); seen.add(x[key]); }); };
  const item = (x, kind, where) => { keysOk(x, kind, where); str(x.t, where, 't'); ['r', 'w', 'f', 'ex'].forEach(k => { if (x[k] !== undefined) str(x[k], where, k); }); links(x.l, where); };

  if (!D || typeof D !== 'object') return ['DATA mangler'];
  str(D.meta?.versjon, 'meta', 'versjon');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(D.meta?.oppdatert || '')) err('meta', 'oppdatert må være YYYY-MM-DD');

  unique(D.plantyper, 'id', 'plantyper');
  D.plantyper.forEach(p => {
    const w = `plantype ${p.id}`;
    keysOk(p, 'plantype', w); str(p.id, w, 'id'); str(p.navn, w, 'navn'); str(p.r, w, 'r'); str(p.beskrivelse, w, 'beskrivelse');
    if (!Array.isArray(p.steg) || !p.steg.length) err(w, 'mangler steg');
    if ((p.steg || []).filter(s => s.ut).length !== 1) err(w, 'nøyaktig ett steg må ha ut: 1 (utredningsfasen)');
    unique(p.steg || [], 't', w + ' steg');
    unique(p.innhold || [], 't', w + ' innhold');
    (p.steg || []).forEach(s => { item(s, 'steg', `${w} steg «${s.t}»`); weeks(s.uker, `${w} steg «${s.t}»`); });
    (p.innhold || []).forEach(s => item(s, 'innhold', `${w} innhold «${s.t}»`));
  });

  unique(D.aktorer, 'id', 'aktorer');
  D.aktorer.forEach(a => { const w = `aktør ${a.id}`; keysOk(a, 'aktor', w); str(a.navn, w, 'navn'); str(a.tips, w, 'tips'); });

  unique(D.faktorer, 'id', 'faktorer');
  unique([...D.faktorer, ...D.alltid], 't', 'utredninger (faktorer + alltid)');
  D.faktorer.forEach(f => {
    const w = `faktor ${f.id}`;
    item(f, 'faktor', w); str(f.navn, w, 'navn'); str(f.risiko, w, 'risiko'); weeks(f.uker, w);
    if (!['formal', 'sted'].includes(f.gr)) err(w, 'gr må være «formal» eller «sted»');
  });
  D.alltid.forEach(x => item(x, 'alltid', `alltid «${x.t}»`));

  const plan = new Set(D.plantyper.map(p => p.id)), akt = new Set(D.aktorer.map(a => a.id)), fak = new Set(D.faktorer.map(f => f.id));
  D.kombo.forEach((k, i) => { const w = `kombo ${i}`; keysOk(k, 'kombo', w); str(k.tekst, w, 'tekst'); if (!Array.isArray(k.if) || k.if.length < 2) err(w, 'if må ha minst to faktorer'); (k.if || []).forEach(id => { if (!fak.has(id)) err(w, `ukjent faktor «${id}»`); }); });
  D.eks.forEach(e => {
    const w = `eksempel «${e.navn}»`;
    keysOk(e, 'eks', w); str(e.navn, w, 'navn'); str(e.tekst, w, 'tekst');
    if (!plan.has(e.plan)) err(w, `ukjent plantype «${e.plan}»`);
    if (e.akt !== null && !akt.has(e.akt)) err(w, `ukjent aktør «${e.akt}»`);
    (e.sel || []).forEach(id => { if (!fak.has(id)) err(w, `ukjent faktor «${id}»`); });
  });
  D.dok.forEach(d => { const w = `dokument «${d.t}»`; keysOk(d, 'dok', w); str(d.t, w, 't'); str(d.k, w, 'k'); url(d.u, w); (d.p || []).forEach(id => { if (!plan.has(id)) err(w, `ukjent plantype «${id}»`); }); });
  Object.entries(D.refurl || {}).forEach(([k, u]) => url(u, `refurl «${k}»`));

  if (!Array.isArray(G) || !G.length) err('guider', 'GUIDER mangler');
  unique(G || [], 'id', 'guider');
  (G || []).forEach(g => {
    const w = `guide ${g.id}`;
    keysOk(g, 'guide', w); str(g.id, w, 'id'); str(g.navn, w, 'navn'); str(g.hva, w, 'hva');
    ['hjemmel', 'nar', 'steg', 'feil'].forEach(k => { if (!Array.isArray(g[k]) || !g[k].length) err(w, `${k} må være en ikke-tom liste`); else g[k].forEach(x => str(x, w, k)); });
    if (!Array.isArray(g.innhold) || !g.innhold.every(x => Array.isArray(x) && x.length === 2)) err(w, 'innhold må være [[tittel, tekst], …]');
    links(g.l, w);
  });
  return errors;
}

// Lenker fra sjekklistetitler til guider (js/core/references.js) må peke på guider som finnes.
function validateGuideLinks(app) {
  const ids = new Set(app.GUIDER.map(g => g.id));
  return app.GK.filter(([, id]) => !ids.has(id)).map(([re, id]) => `references.js: GK ${re} peker på ukjent guide «${id}»`);
}

function run() {
  const app = load([...DATA_FILES, 'js/core/references.js']);
  return [...validate(app.DATA, app.GUIDER), ...validateGuideLinks(app)];
}

if (require.main === module) {
  const errors = run();
  if (errors.length) { console.error(`Fant ${errors.length} feil i fagdataene:\n- ` + errors.join('\n- ')); process.exit(1); }
  console.log('Fagdataene er gyldige.');
}
module.exports = { validate, run };
