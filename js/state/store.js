// Appens tilstand: valgt scenario (S), avkrysninger (ST) og lagrede prosjekter (P) i localStorage.
// Lagringsnøkkelen PK og prosjektformatet må være bakoverkompatible. Slett aldri brukerdata.
const S = { plan: null, akt: null, sel: new Set() };
const D = window.DATA;
let ST = { d: {}, t: null, n: {} };
const PK = 'a101:prosjekter';
let P = null;
const nytt = navn => { const n = new Date().toISOString(); return { id: nyId(), navn, plan: null, akt: null, sel: [], d: {}, t: null, opprettet: n, endret: n }; };
const cur = () => P.liste.find(x => x.id === P.aktiv) || null;
const isClosed = project => project?.info?.status === 'Avsluttet';
function pload() {
  try { P = JSON.parse(localStorage.getItem(PK)); } catch (e) { P = null; }
  if (!P || !Array.isArray(P.liste)) P = { aktiv: null, liste: [] };
  // Fjerner det tidligere autogenererte standardprosjektet
  P.liste = P.liste.filter(p => !(p.navn === 'Mitt prosjekt' && !p.info));
  P.liste.filter(p => p.arkivert).forEach(p => { p.info = {...p.info, status:'Avsluttet'}; });
  if (isClosed(cur()) || cur()?.arkivert) P.aktiv = null;
}
function psave(touch) {
  const c = cur();
  if (c && !isClosed(c) && !c.arkivert) {
    Object.assign(c, { plan: S.plan, akt: S.akt, sel: [...S.sel], d: ST.d, t: ST.t });
    if (Object.keys(ST.n || {}).length) c.notes = ST.n; else delete c.notes;
    if (touch) c.endret = new Date().toISOString();
  }
  try { localStorage.setItem(PK, JSON.stringify(P)); } catch (e) {}
}
const projectTitle = project => [project.info?.nr, project.navn].filter(Boolean).join(' – ');
