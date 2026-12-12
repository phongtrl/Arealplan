// Søk i veiledningen (prosessteg, innhold, utredninger, formål og stedsforhold) og i Plankunnskap.
// Ren logikk uten DOM (tests/search.test.cjs). Virker uten nett.
(function (root) {
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

  function buildIndex(data, guides) {
    const out = [];
    const add = (kind, title, where, parts, target) => out.push({ kind, title, where, text: parts.filter(Boolean).join(' '), target, hay: norm([title, ...parts].join(' ')), t: norm(title) });
    const item = i => [i.r, i.w, i.f, i.ex];
    data.plantyper.forEach(p => {
      add('plantype', p.navn, 'Plantype', [p.r, p.beskrivelse], { plan: p.id });
      p.steg.forEach(s => add('steg', s.t, p.navn + ' · prosessteg', item(s), { plan: p.id, key: 'steg:' + s.t }));
      p.innhold.forEach(s => add('innhold', s.t, p.navn + ' · innhold i planforslaget', item(s), { plan: p.id, key: 'inn:' + s.t }));
    });
    data.alltid.forEach(s => add('utredning', s.t, 'Utredning for alle planer', item(s), { key: 'utr:' + s.t }));
    data.faktorer.forEach(f => add('faktor', f.navn, (f.gr === 'sted' ? 'Stedsforhold' : 'Formål') + ' · ' + f.t, [f.t, f.r, f.w, f.f, f.risiko], { factor: f.id, key: 'utr:' + f.t }));
    (guides || []).forEach(g => add('guide', g.navn, 'Plankunnskap', [g.hjemmel.join(' '), g.hva, ...g.nar, ...g.innhold.flat(), ...g.steg, ...g.feil], { guide: g.id }));
    return out;
  }

  // Alle ord i søket må finnes. Treff i tittelen rangeres først.
  function search(index, query, limit = 12) {
    const words = norm(query).split(' ').filter(w => w.length > 0);
    if (!words.length) return [];
    return index
      .filter(e => words.every(w => e.hay.includes(w)))
      .map(e => ({ e, score: (e.t === norm(query) ? 100 : 0) + (e.t.startsWith(words[0]) ? 20 : 0) + words.filter(w => e.t.includes(w)).length * 10 + (e.kind === 'guide' ? 3 : 0) }))
      .sort((a, b) => b.score - a.score || a.e.title.localeCompare(b.e.title, 'nb'))
      .slice(0, limit)
      .map(({ e }) => ({ ...e, snippet: snippet(e.text, words[0]) }));
  }

  // Kort utdrag rundt første treff i teksten.
  function snippet(text, word, size = 110) {
    const i = norm(text).indexOf(word);
    if (i < 0) return text.length > size ? text.slice(0, size).trimEnd() + ' …' : text;
    const start = Math.max(0, i - 40);
    const s = text.slice(start, start + size).trim();
    return (start > 0 ? '… ' : '') + s + (start + size < text.length ? ' …' : '');
  }

  root.SearchEngine = { buildIndex, search, snippet };
})(typeof window !== 'undefined' ? window : globalThis);
