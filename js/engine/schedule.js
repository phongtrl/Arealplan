// Tidsplan: gjør ukeanslagene i veiledningen om til datoer, finner neste steg og
// vurderer ønsket vedtaksdato. Ren logikk uten DOM (tests/schedule.test.cjs).
// Datoer er ISO-strenger (YYYY-MM-DD) og regnes i hele dager i UTC.
(function (root) {
  const DAY = 86400000;
  const parse = iso => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null;
    const t = Date.parse(iso + 'T00:00:00Z');
    return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === iso ? t : null;
  };
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const addWeeks = (t, w) => t + w * 7 * DAY;

  // advice: fra AdviceEngine.build. done: avkrysninger. opts: { start, vedtak, today } som ISO-datoer.
  // Prosessteg som ikke er fullført, legges etter hverandre fra den seneste av oppstart og i dag.
  function build(advice, done = {}, opts = {}) {
    const today = parse(opts.today);
    if (today === null) throw new Error('today må være en gyldig dato (YYYY-MM-DD)');
    const start = parse(opts.start);
    const anchor = start !== null && start > today ? start : today;
    let lo = anchor, hi = anchor;
    const steps = advice.steps.map((step, index) => {
      const key = 'steg:' + step.t;
      if (done[key]) return { index, key, step, done: true };
      const from = [lo, hi];
      lo = addWeeks(lo, step.uk[0]);
      hi = addWeeks(hi, step.uk[1]);
      return { index, key, step, done: false, from: from.map(iso), to: [iso(lo), iso(hi)] };
    });
    const remaining = steps.filter(s => !s.done);
    const next = remaining[0] || null;
    const forecast = remaining.length ? [iso(lo), iso(hi)] : null;
    const weeks = remaining.reduce((r, s) => [r[0] + s.step.uk[0], r[1] + s.step.uk[1]], [0, 0]);

    let deadline = null;
    const target = parse(opts.vedtak);
    if (target !== null && forecast) {
      const status = target < lo ? 'urealistisk' : target < hi ? 'stramt' : 'ok';
      deadline = {
        vedtak: iso(target), status,
        // Siste dag arbeidet kan starte for å nå vedtaket med korteste og lengste anslag.
        latestStart: [iso(addWeeks(target, -weeks[0])), iso(addWeeks(target, -weeks[1]))],
        shortBy: status === 'urealistisk' ? Math.ceil((lo - target) / (7 * DAY)) : 0
      };
    }
    return {
      anchor: iso(anchor), fromToday: anchor === today, steps, next, forecast, weeks, deadline,
      position: next ? { number: next.index + 1, of: steps.length } : null,
      allDone: !remaining.length
    };
  }

  root.ScheduleEngine = { build };
})(typeof window !== 'undefined' ? window : globalThis);
