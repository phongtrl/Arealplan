// Veiviser for nye brukere: fire korte spørsmål og et valgfritt prosjektnavn.
// Ren logikk uten DOM (tests/onboarding.test.cjs). Visningen ligger i js/views/onboarding.js.
// Tilstanden er et vanlig objekt { i, plan, akt, sel, navn } som byttes ut ved hver endring.
(function (root) {
  const STEPS = ['plan', 'akt', 'formal', 'sted', 'navn'];
  const QUESTIONS = 4;
  const MAX_NAME = 120;

  function questions(data) {
    const factors = gr => data.faktorer.filter(f => f.gr === gr).map(f => ({ id: f.id, navn: f.navn }));
    return [
      { key: 'plan', title: 'Hvilken plantype jobber du med?', hint: 'Velg én plantype. Du kan endre den senere.', multi: false,
        options: data.plantyper.map(p => ({ id: p.id, navn: p.navn, detail: p.beskrivelse })) },
      { key: 'akt', title: 'Hva er din rolle i planarbeidet?', hint: 'Velg én rolle. Rådene tilpasses det du har ansvar for.', multi: false,
        options: data.aktorer.map(a => ({ id: a.id, navn: a.navn })) },
      { key: 'formal', title: 'Hva skal området brukes til?', hint: 'Du kan velge flere formål.', multi: true, options: factors('formal') },
      { key: 'sted', title: 'Hvilke forhold gjelder stedet?', hint: 'Du kan velge flere stedsforhold. Er du usikker, kan du hoppe over.', multi: true, options: factors('sted') }
    ];
  }

  const start = () => ({ i: 0, plan: null, akt: null, sel: [], navn: '' });
  const step = state => STEPS[state.i];
  const isLast = state => state.i === STEPS.length - 1;
  const go = (state, delta) => ({ ...state, i: Math.max(0, Math.min(STEPS.length - 1, state.i + delta)) });

  const groupIds = (data, key) => data.faktorer.filter(f => f.gr === key).map(f => f.id);

  function selected(state, data, key) {
    if (key === 'plan' || key === 'akt') return state[key] ? [state[key]] : [];
    const ids = groupIds(data, key);
    return state.sel.filter(id => ids.includes(id));
  }

  // Velger eller fjerner et alternativ. Plantype og rolle har ett valg, formål og stedsforhold flere.
  function choose(state, data, key, id) {
    if (key === 'plan' || key === 'akt') {
      const valid = (key === 'plan' ? data.plantyper : data.aktorer).some(x => x.id === id);
      if (!valid) return state;
      return { ...state, [key]: state[key] === id ? null : id };
    }
    if (!groupIds(data, key).includes(id)) return state;
    return { ...state, sel: state.sel.includes(id) ? state.sel.filter(x => x !== id) : [...state.sel, id] };
  }

  // «Hopp over» fjerner valget på dette spørsmålet og går videre.
  function skip(state, data) {
    const key = step(state);
    let next = state;
    if (key === 'plan' || key === 'akt') next = { ...state, [key]: null };
    else if (key === 'formal' || key === 'sted') { const ids = groupIds(data, key); next = { ...state, sel: state.sel.filter(id => !ids.includes(id)) }; }
    return go(next, 1);
  }

  function summary(state, data) {
    const plan = data.plantyper.find(p => p.id === state.plan), akt = data.aktorer.find(a => a.id === state.akt);
    return [plan && plan.navn, akt && akt.navn, ...data.faktorer.filter(f => state.sel.includes(f.id)).map(f => f.navn)].filter(Boolean);
  }

  const defaultName = (state, data) => (data.plantyper.find(p => p.id === state.plan) || {}).navn || 'Nytt prosjekt';

  // Det veiviseren oppretter. Samme standardverdier som prosjektdialogen: status Planlegging og oppstart i dag.
  function project(state, data, opts = {}) {
    const navn = String(opts.navn == null ? state.navn : opts.navn).trim().slice(0, MAX_NAME) || defaultName(state, data);
    return {
      navn,
      plan: data.plantyper.some(p => p.id === state.plan) ? state.plan : null,
      akt: data.aktorer.some(a => a.id === state.akt) ? state.akt : null,
      sel: [...new Set(state.sel)].filter(id => data.faktorer.some(f => f.id === id)),
      info: { status: 'Planlegging', start: opts.today || '' }
    };
  }

  // Vises av seg selv bare første gang, når brukeren ikke har prosjekter og åpner veilederen.
  function shouldAutoStart({ projects, seen, hash }) {
    return !seen && !projects && ['', '#', '#veileder'].includes(hash || '');
  }

  root.OnboardingEngine = { STEPS, QUESTIONS, MAX_NAME, questions, start, step, isLast, go, selected, choose, skip, summary, defaultName, project, shouldAutoStart };
})(typeof window !== 'undefined' ? window : globalThis);
