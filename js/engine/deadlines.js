// Kommende datoer på tvers av prosjekter: datoer satt på sjekklistepunkter og ønsket vedtak.
// Lager også kalenderfil (iCalendar, RFC 5545). Ren logikk uten DOM (tests/deadlines.test.cjs).
(function (root) {
  const DAY = 86400000;
  const t = iso => Date.parse(iso + 'T00:00:00Z');
  const next = iso => new Date(t(iso) + DAY).toISOString().slice(0, 10);

  // Bare åpne prosjekter, og bare punkter som finnes i scenarioet og ikke er krysset av.
  function collect(data, projects, today) {
    const out = [];
    projects.forEach(p => {
      if (!p || p.arkivert || p.info?.status === 'Avsluttet') return;
      const advice = root.AdviceEngine.build(data, { plan: p.plan, akt: p.akt, sel: p.sel || [] });
      const done = p.d || {};
      const add = (key, title, dato, tekst) => out.push({ id: p.id, project: p.navn, key, title, dato, tekst, days: Math.round((t(dato) - t(today)) / DAY) });
      if (!advice) return;
      const seen = new Set();
      Object.entries(advice.checklist).forEach(([group, list]) => list.forEach(item => {
        const key = group + ':' + item.t, note = (p.notes || {})[key];
        if (seen.has(key)) return;
        seen.add(key);
        if (note?.dato && !done[key]) add(key, item.t, note.dato, note.tekst || '');
      }));
      if (p.info?.vedtak && advice.steps.some(s => !done['steg:' + s.t])) add('vedtak', 'Ønsket vedtak', p.info.vedtak, '');
    });
    return out.sort((a, b) => a.dato.localeCompare(b.dato) || a.project.localeCompare(b.project, 'nb') || a.title.localeCompare(b.title, 'nb'));
  }

  const relative = days => days === 0 ? 'i dag' : days === 1 ? 'i morgen' : days === -1 ? 'i går'
    : days < 0 ? `${-days} dager siden` : days < 21 ? `om ${days} dager` : `om ${Math.round(days / 7)} uker`;

  const text = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const bytes = ch => { const c = ch.codePointAt(0); return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; };
  // Linjer kan være maks 75 byte. Fortsettelser starter med mellomrom.
  function fold(line) {
    let out = '', n = 0;
    for (const ch of line) {
      const b = bytes(ch);
      if (n + b > 75) { out += '\r\n '; n = 1; }
      out += ch; n += b;
    }
    return out;
  }
  function toIcs(items, now = new Date()) {
    const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
    const uid = i => encodeURIComponent(i.id + '-' + i.key).replace(/[^A-Za-z0-9-]/g, '') + '@arealplan';
    const d = iso => iso.replace(/-/g, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Arealplan//Kommende datoer//NO', 'CALSCALE:GREGORIAN',
      ...items.flatMap(i => ['BEGIN:VEVENT', 'UID:' + uid(i), 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + d(i.dato), 'DTEND;VALUE=DATE:' + d(next(i.dato)),
        'SUMMARY:' + text(`${i.title} – ${i.project}`), ...(i.tekst ? ['DESCRIPTION:' + text(i.tekst)] : []),
        'TRANSP:TRANSPARENT', 'END:VEVENT']),
      'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }

  root.DeadlineEngine = { collect, relative, toIcs };
})(typeof window !== 'undefined' ? window : globalThis);
