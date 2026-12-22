// Prosjektoversikt: neste steg, vedtak ca. og frist for et lagret prosjekt.
// Ren logikk uten DOM (tests/outlook.test.cjs). Bygger på AdviceEngine og ScheduleEngine.
(function (root) {
  const RANK = { urealistisk: 0, stramt: 1, ok: 2 };

  function outlook(data, project, today) {
    if (!project || project.arkivert || project.info?.status === 'Avsluttet') return null;
    const advice = root.AdviceEngine.build(data, { plan: project.plan, akt: project.akt, sel: project.sel || [] });
    if (!advice) return null;
    const sch = root.ScheduleEngine.build(advice, project.d || {}, { start: project.info?.start, vedtak: project.info?.vedtak, today });
    const prog = root.AdviceEngine.progress(advice, project.d || {});
    return {
      checked: prog.checked, total: prog.total, pct: prog.pct,
      next: sch.next ? sch.next.step.t : null,
      position: sch.position,
      allDone: sch.allDone,
      forecast: sch.forecast,
      deadline: sch.deadline ? sch.deadline.status : null,
      shortBy: sch.deadline ? sch.deadline.shortBy : 0
    };
  }

  // Sorterer prosjekter etter hva som haster: urealistisk, stramt, så tidligste vedtak.
  // Prosjekter uten plantype eller som er ferdige havner sist. outlooks: Map(id → outlook).
  function compareUrgency(a, b, outlooks) {
    const oa = outlooks.get(a.id), ob = outlooks.get(b.id);
    const key = o => !o || !o.forecast ? [3, '9999'] : [o.deadline in RANK ? RANK[o.deadline] : 2, o.forecast[0]];
    const [ra, da] = key(oa), [rb, db] = key(ob);
    return ra - rb || da.localeCompare(db) || (a.navn || '').localeCompare(b.navn || '', 'nb');
  }

  root.OutlookEngine = { outlook, compareUrgency };
})(typeof window !== 'undefined' ? window : globalThis);
