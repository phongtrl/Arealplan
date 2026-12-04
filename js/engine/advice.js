// Veiledningsmotoren: fra fagdata (DATA) og et scenario til konkrete råd.
// Ren logikk uten DOM, slik at reglene kan testes i Node (tests/advice-engine.test.cjs).
// Visningen ligger i js/views/advice.js.
(function (root) {
  const KU_STUDY = 'Planprogram og konsekvensutredning';

  // Uker per prosessteg. Utredningene i scenarioet løper parallelt, så den lengste
  // legges til steget som er merket «ut» (utredningsfasen).
  function build(data, scenario) {
    const selected = new Set(scenario.sel || []);
    const plan = data.plantyper.find(p => p.id === scenario.plan);
    if (!plan) return null;
    const factors = data.faktorer.filter(f => selected.has(f.id));
    const combos = data.kombo.filter(k => k.if.every(id => selected.has(id)));
    const ku = !!(plan.ku || factors.some(f => f.ku));
    const actor = data.aktorer.find(a => a.id === scenario.akt) || null;
    const extra = factors.reduce((r, f) => f.uker ? [Math.max(r[0], f.uker[0]), Math.max(r[1], f.uker[1])] : r, [0, 0]);
    const studies = [...new Set([...(ku ? [KU_STUDY] : []), ...factors.map(f => f.t), ...data.alltid.map(x => x.t)])];
    const steps = plan.steg.map(step => ({ ...step, uk: step.ut ? [step.uker[0] + extra[0], step.uker[1] + extra[1]] : step.uker, utl: step.ut ? studies : null }));
    const total = steps.reduce((r, s) => [r[0] + s.uk[0], r[1] + s.uk[1]], [0, 0]);
    const longest = factors.filter(f => f.uker && f.uker[1] > 0).sort((a, b) => b.uker[1] - a.uker[1])[0] || null;
    const checklist = {
      steg: steps,
      utr: [...factors, ...data.alltid],
      inn: plan.innhold
    };
    const alerts = [
      ...(ku ? [{ kind: 'ku', text: 'Vurder planprogram og konsekvensutredning', ref: 'KU-forskriften, pbl § 4-1' }] : []),
      ...combos.map(c => ({ kind: 'kombo', text: c.tekst }))
    ];
    return {
      plan, actor, factors, combos, ku, alerts, studies, steps, total, longest, checklist,
      docs: data.dok.filter(d => !d.p || d.p.includes(plan.id))
    };
  }

  // Alle sjekklistenøkler appen kan lagre. Brukes for å rense importerte prosjektfiler.
  function checklistKeys(data) {
    return new Set([
      ...data.plantyper.flatMap(p => [...p.steg.map(i => 'steg:' + i.t), ...p.innhold.map(i => 'inn:' + i.t)]),
      ...[...data.faktorer, ...data.alltid].map(i => 'utr:' + i.t)
    ]);
  }

  // Fremdrift og gjenstående tid ut fra avkrysninger (done: { 'steg:Tittel': 1, ... }).
  function progress(advice, done = {}) {
    const items = Object.entries(advice.checklist).flatMap(([group, list]) => list.map(item => ({ group, item, key: group + ':' + item.t })));
    const checked = items.filter(x => done[x.key]).length;
    const remaining = advice.steps.filter(s => !done['steg:' + s.t]).reduce((r, s) => [r[0] + s.uk[0], r[1] + s.uk[1]], [0, 0]);
    return {
      checked, total: items.length,
      pct: items.length ? Math.round(checked / items.length * 100) : 0,
      remaining, stepsLeft: advice.steps.filter(s => !done['steg:' + s.t]).length
    };
  }

  root.AdviceEngine = { build, checklistKeys, progress, KU_STUDY };
})(typeof window !== 'undefined' ? window : globalThis);
