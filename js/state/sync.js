// Flere vinduer og lagringsfeil. Appen kan stå åpen i flere faner, og hver fane har sin egen kopi av
// prosjektene i minnet. Uten dette ville den siste som lagrer, skrevet over endringene fra de andre.
// mergeStored er uten DOM (tests/sync.test.cjs).

// Tar imot prosjektlisten et annet vindu har lagret. Beholder hvilket prosjekt dette vinduet har åpent.
function mergeStored(own, latest) {
  if (!latest || !Array.isArray(latest.liste)) return null;
  const before = own.liste.find(p => p.id === own.aktiv) || null;
  const after = latest.liste.find(p => p.id === own.aktiv) || null;
  const open = !!after && !after.arkivert && after.info?.status !== 'Avsluttet';
  return {
    state: { aktiv: open ? own.aktiv : null, liste: latest.liste },
    lost: !!before && !open,
    changed: open && JSON.stringify(before) !== JSON.stringify(after)
  };
}

function syncFromStorage() {
  if (!P) return;
  let latest = null;
  try { latest = JSON.parse(localStorage.getItem(PK)); } catch (e) { return; }
  const merged = mergeStored(P, latest);
  if (!merged || JSON.stringify(P.liste) === JSON.stringify(latest.liste)) return;
  P = merged.state;
  const c = cur();
  if (c && merged.changed) {
    S.plan = c.plan || null; S.akt = c.akt || null; S.sel = new Set(c.sel || []);
    ST = { d: c.d || {}, t: c.t || null, n: c.notes || {} };
  }
  // Ikke tegn på nytt over et notat som skrives. Dataene er oppdatert, så lagring av notatet er trygt.
  if (!document.querySelector('#out .note-editor') && (merged.changed || merged.lost)) { mark(); render(); }
  else renderProjectPicker();
  if (!$('#prosjekter').hidden) renderProj();
  if (merged.lost) toast('Prosjektet ble avsluttet eller slettet i et annet vindu.');
}

function showSaveProblem(text) {
  const box = $('#save-problem');
  if (!text) { box.hidden = true; return; }
  if (!box.hidden && box.dataset.text === text) return;
  box.dataset.text = text;
  box.innerHTML = `<span>${esc(text)}</span> <button type="button">Last ned sikkerhetskopi</button>`;
  box.querySelector('button').onclick = () => downloadBackup();
  box.hidden = false;
}

window.addEventListener('storage', e => { if (e.key === PK && e.newValue) syncFromStorage(); });
// Et vindu som har ligget i dvale, kan ha gått glipp av varselet.
window.addEventListener('pageshow', e => { if (e.persisted) syncFromStorage(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncFromStorage(); });
