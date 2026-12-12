// Delbar lenke til et scenario: plantype, rolle, formål og stedsforhold i adressen.
// Lenken inneholder aldri prosjektopplysninger. Ren logikk uten DOM (tests/share-link.test.cjs).
function scenarioToHash(scenario) {
  const parts = [];
  if (scenario.plan) parts.push('plan=' + encodeURIComponent(scenario.plan));
  if (scenario.akt) parts.push('akt=' + encodeURIComponent(scenario.akt));
  const sel = [...(scenario.sel || [])];
  if (sel.length) parts.push('sel=' + sel.map(encodeURIComponent).join(','));
  return 'veileder' + (parts.length ? '?' + parts.join('&') : '');
}

// Leser et scenario fra en adresse som «veileder?plan=detalj&sel=bolig,flom». Ukjente verdier ignoreres.
// Gir null når adressen ikke inneholder en gyldig plantype.
function parseScenarioHash(hash, data) {
  const h = (hash || '').replace(/^#/, '');
  const q = h.indexOf('?');
  if (!h.startsWith('veileder') || q < 0) return null;
  const params = new URLSearchParams(h.slice(q + 1));
  const plan = params.get('plan');
  if (!data.plantyper.some(p => p.id === plan)) return null;
  const akt = data.aktorer.some(a => a.id === params.get('akt')) ? params.get('akt') : null;
  const ids = new Set(data.faktorer.map(f => f.id));
  const sel = [...new Set((params.get('sel') || '').split(',').filter(id => ids.has(id)))];
  return { plan, akt, sel };
}

// Lenke til å melde fra om feil i et råd eller en guide.
const FEEDBACK_EMAIL = 'tranphongle@gmail.com';
function feedbackMailto(what, version) {
  const subject = `Arealplan: feil eller utdatert – ${what}`;
  const body = `Gjelder: ${what}\nAppversjon: ${version || 'ukjent'}\n\nHva er feil eller utdatert?\n\n\nKilde eller forslag til riktig innhold (valgfritt):\n`;
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
