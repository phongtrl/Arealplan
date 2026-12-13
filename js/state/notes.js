// Notat og dato per sjekklistepunkt, lagret på prosjektet som notes: { 'steg:Tittel': { tekst, dato } }.
// Ren logikk uten DOM (tests/notes.test.cjs). Feltet er nytt i v1.13; prosjekter uten det virker som før.
const NOTE_MAX = 500;

// Renser notater fra lagring eller importerte filer. Ukjente nøkler, for lange tekster og ugyldige datoer fjernes.
function cleanNotes(raw, allowedKeys) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  Object.entries(raw).slice(0, 1000).forEach(([key, value]) => {
    if (!allowedKeys.has(key) || !value || typeof value !== 'object') return;
    const tekst = typeof value.tekst === 'string' ? value.tekst.trim().slice(0, NOTE_MAX) : '';
    const dato = typeof value.dato === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.dato) && projectStartInfo(value.dato) ? value.dato : '';
    if (tekst || dato) out[key] = { tekst, dato };
  });
  return out;
}

// Setter eller fjerner ett notat. Gir et nytt objekt.
function setNote(notes, key, tekst, dato) {
  const next = { ...notes };
  const t = (tekst || '').trim().slice(0, NOTE_MAX), d = /^\d{4}-\d{2}-\d{2}$/.test(dato || '') ? dato : '';
  if (t || d) next[key] = { tekst: t, dato: d }; else delete next[key];
  return next;
}
