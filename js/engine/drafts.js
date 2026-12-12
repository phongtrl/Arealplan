// Dokumentutkast fylt med prosjektdata: varsel om oppstart, planinitiativ, ROS-tabell og
// disposisjon for planbeskrivelse. Ren logikk uten DOM (tests/drafts.test.cjs).
// Gir et HTML-dokument som åpnes i Word eller nettleser. All prosjekttekst escapes.
// Fagstoff: se kildene i SOURCES. En planlegger må kontrollere teksten før bruk.
(function (root) {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fill = s => `<span class="fyll">[${e(s)}]</span>`;
  const val = (v, hint) => v ? e(v) : fill(hint);
  const day = iso => iso ? iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4) : '';
  const plusDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

  const SOURCES = {
    pbl: ['Plan- og bygningsloven', 'https://lovdata.no/lov/2008-06-27-71'],
    privat: ['Forskrift om behandling av private forslag til detaljregulering (FOR-2017-12-08-1950)', 'https://lovdata.no/forskrift/2017-12-08-1950'],
    ku: ['Forskrift om konsekvensutredninger (FOR-2017-06-21-854)', 'https://lovdata.no/forskrift/2017-06-21-854'],
    dsb: ['DSB: Samfunnssikkerhet i kommunens arealplanlegging', 'https://dsb.no/siteassets/rapporter-og-publikasjoner/veileder/samfunnssikkerhet-i-kommunens-arealplanlegging.pdf'],
    reg: ['KDD: Veileder Reguleringsplan (2022)', 'https://cms12.regjeringen.no/contentassets/2804283df64641cea321fdcdcac779f4/reguleringsplan_2022.pdf']
  };

  const KINDS = [
    { id: 'varsel', navn: 'Varsel om oppstart', tekst: 'Brev til berørte parter og myndigheter (pbl § 12-8).' },
    { id: 'planinitiativ', navn: 'Planinitiativ', tekst: 'Punktene i forskrift om private planforslag § 1.' },
    { id: 'ros', navn: 'ROS-tabell', tekst: 'Hendelser fra valgte stedsforhold, klar til vurdering.' },
    { id: 'planbeskrivelse', navn: 'Disposisjon for planbeskrivelse', tekst: 'Kapitler og hva de skal inneholde (pbl § 4-2).' }
  ];

  function context(data, project) {
    const info = project.info || {};
    const plan = data.plantyper.find(p => p.id === project.plan) || null;
    const factors = data.faktorer.filter(f => (project.sel || []).includes(f.id));
    const ku = !!(plan?.ku || factors.some(f => f.ku));
    return { info, plan, ku, formal: factors.filter(f => f.gr === 'formal'), sted: factors.filter(f => f.gr === 'sted'), navn: project.navn || '' };
  }

  function page(title, body, sources) {
    return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><title>${e(title)}</title><style>
body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5;max-width:46em;margin:2em auto;color:#222}
h1{font-size:18pt;margin:0 0 .2em}h2{font-size:13pt;margin:1.4em 0 .3em}
.utkast{padding:.5em .8em;background:#fff6dd;border:1px solid #e0c98a;font-size:10pt}
.fyll{background:#fff2b3}table{border-collapse:collapse;width:100%;font-size:10pt}
th,td{border:1px solid #999;padding:4px 6px;vertical-align:top;text-align:left}th{background:#f0f0f0}
.kilder{font-size:9pt;color:#555;margin-top:2em}</style></head><body>
<p class="utkast">Utkast laget i Arealplan. Gult markerte felt må fylles ut. Kontroller teksten mot gjeldende regelverk og kommunens krav før bruk.</p>
<h1>${e(title)}</h1>${body}
<p class="kilder">Kilder: ${sources.map(k => `<a href="${SOURCES[k][1]}">${e(SOURCES[k][0])}</a>`).join(' · ')}</p></body></html>`;
  }

  const builders = {
    varsel(c, today) {
      const planNavn = c.plan ? c.plan.navn.toLowerCase() : 'reguleringsplan';
      const frist = plusDays(today, 28);
      const body = `<p>${day(today)}</p>
<p>I medhold av plan- og bygningsloven § 12-8 varsles det oppstart av arbeid med ${e(planNavn)} for ${val(c.navn, 'navn på planen')}${c.info.gbnr ? `, gnr./bnr. ${e(c.info.gbnr)}` : ''}${c.info.kommune ? ` i ${e(c.info.kommune)} kommune` : ''}.${c.info.planid ? ` Planens ID er ${e(c.info.planid)}.` : ''}</p>
<h2>Forslagsstiller og plankonsulent</h2>
<p>Forslagsstiller er ${val(c.info.oppdragsgiver, 'forslagsstiller')}. Plankonsulent er ${val(c.info.leder, 'firma og kontaktperson')}.</p>
<h2>Formålet med planarbeidet</h2>
<p>${fill('Beskriv hensikten med planen')}${c.formal.length ? ` Planen skal legge til rette for ${e(c.formal.map(f => f.navn.toLowerCase()).join(', '))}.` : ''}</p>
<h2>Planområdet</h2>
<p>${c.info.sted ? e(c.info.sted) + '. ' : ''}${fill('Beskriv planområdet og legg ved kart med forslag til planavgrensning')}</p>
<h2>Konsekvensutredning</h2>
<p>${c.ku ? `Planarbeidet er vurdert etter forskrift om konsekvensutredninger. ${fill('Oppgi hvilken bestemmelse i forskriften planen faller inn under, og om det utarbeides planprogram')}` : `Planarbeidet er vurdert etter forskrift om konsekvensutredninger. ${fill('Begrunn vurderingen etter forskriften §§ 6–8, også hvis planen ikke utløser krav om konsekvensutredning')}`}</p>
<h2>Innspill</h2>
<p>Innspill og merknader til planarbeidet sendes til ${val(c.info.kontakt, 'kontaktperson')}${c.info.epost ? `, ${e(c.info.epost)}` : ''}, innen ${fill(day(frist) + ' – kontroller fristen')}. Innspillene blir oppsummert og kommentert i planbeskrivelsen.</p>
<p>${fill('Avklar i oppstartsmøtet om varselet også skal kunngjøres i avis og på kommunens nettside')}</p>`;
      return { title: `Varsel om oppstart av planarbeid – ${c.navn || 'planarbeid'}`, body, sources: ['pbl', 'reg'] };
    },
    planinitiativ(c) {
      const points = [
        ['a', 'Formålet med planen', c.formal.length ? `Planen skal legge til rette for ${e(c.formal.map(f => f.navn.toLowerCase()).join(', '))}. ${fill('Utdyp hensikt og fremtidig arealformål')}` : fill('Hensikt og fremtidig arealformål')],
        ['b', 'Planområdet og om planarbeidet vil få virkninger utenfor planområdet', `${c.info.sted ? e(c.info.sted) + '. ' : ''}${fill('Beliggenhet, avgrensning, størrelse og virkninger utenfor området. Legg ved kart')}`],
        ['c', 'Planlagt bebyggelse, anlegg og andre tiltak', fill('Beskriv')],
        ['d', 'Utbyggingsvolum og byggehøyder', fill('Beskriv')],
        ['e', 'Funksjonell og miljømessig kvalitet', fill('Beskriv')],
        ['f', 'Tiltakets virkning på, og tilpasning til, landskap og omgivelser', fill('Beskriv')],
        ['g', 'Forholdet til kommuneplan, eventuelle gjeldende reguleringsplaner og retningslinjer, og pågående planarbeid', fill('Beskriv')],
        ['h', 'Vesentlige interesser som berøres av planinitiativet', c.sted.length ? `Aktuelle tema: ${e(c.sted.map(f => f.navn.toLowerCase()).join(', '))}. ${fill('Utdyp')}` : fill('Beskriv')],
        ['i', 'Hvordan samfunnssikkerhet skal ivaretas, blant annet gjennom å forebygge risiko og sårbarhet', `Det utarbeides ROS-analyse (pbl § 4-3).${c.sted.length ? ` Aktuelle forhold: ${e(c.sted.map(f => f.t).join('; '))}.` : ''} ${fill('Utdyp')}`],
        ['j', 'Hvilke berørte offentlige organer og andre interesserte som skal varsles om planoppstart', fill('List opp')],
        ['k', 'Prosesser for samarbeid og medvirkning fra berørte fagmyndigheter, grunneiere, festere, naboer og andre berørte', fill('Beskriv opplegget for medvirkning, også for barn og unge')],
        ['l', 'Vurderingen av om planen er omfattet av forskrift om konsekvensutredninger, og hvordan kravene i tilfelle vil kunne bli ivaretatt', c.ku ? `Valgene i Arealplan tilsier at planen kan være omfattet av forskriften. ${fill('Vurder etter forskriften §§ 6–8 og beskriv hvordan kravene ivaretas')}` : fill('Vurder etter forskriften §§ 6–8')]
      ];
      const facts = [['Forslag til plannavn', c.navn], ['Kommune', c.info.kommune], ['Gnr./bnr.', c.info.gbnr], ['Forslagsstiller', c.info.oppdragsgiver], ['Plankonsulent', c.info.leder], ['Kontaktperson', [c.info.kontakt, c.info.epost, c.info.tlf].filter(Boolean).join(', ')]];
      const body = `<table>${facts.map(([k, v]) => `<tr><th>${e(k)}</th><td>${val(v, 'fyll inn')}</td></tr>`).join('')}</table>
<p>Planinitiativet redegjør for punktene i forskrift om behandling av private forslag til detaljregulering etter plan- og bygningsloven § 1.</p>
${points.map(([b, h, t]) => `<h2>${b}) ${e(h)}</h2><p>${t}</p>`).join('\n')}`;
      return { title: `Planinitiativ – ${c.navn || 'detaljregulering'}`, body, sources: ['privat', 'ku', 'pbl'] };
    },
    ros(c) {
      const rows = c.sted.map(f => [f.navn, `${f.t}. ${f.risiko || ''}`.trim()]);
      const has = word => rows.some(([h]) => h.toLowerCase().includes(word));
      if (!has('overvann') && !has('flom')) rows.push(['Overvann og ekstremnedbør', '']);
      rows.push(['Trafikksikkerhet, også skolevei', ''], ['Brann og tilkomst for nødetater', ''], ['Andre hendelser', '']);
      const body = `<p>Tabellen er et utgangspunkt for risiko- og sårbarhetsanalysen etter pbl § 4-3. Vurder sannsynlighet og konsekvens med skalaene i DSBs veileder, og vis hvor tiltakene sikres i planen.</p>
<table><tr><th>Nr.</th><th>Uønsket hendelse</th><th>Grunnlag og kilder</th><th>Sannsynlighet</th><th>Konsekvens</th><th>Risiko</th><th>Tiltak</th><th>Sikres i</th></tr>
${rows.map(([h, g], i) => `<tr><td>${i + 1}</td><td>${e(h)}</td><td>${g ? e(g) : fill('Kilde')}</td><td></td><td></td><td></td><td></td><td>${fill('Bestemmelse, hensynssone eller rekkefølgekrav')}</td></tr>`).join('\n')}</table>`;
      return { title: `ROS-analyse – ${c.navn || 'planarbeid'}`, body, sources: ['dsb', 'pbl'] };
    },
    planbeskrivelse(c) {
      const ch = [
        ['Sammendrag', 'Kort om hva planen gjør og hvorfor.'],
        ['Bakgrunn og formål', `Forslagsstiller${c.info.oppdragsgiver ? ' (' + e(c.info.oppdragsgiver) + ')' : ''}, hensikt og hva som utløste planarbeidet.`],
        ['Planprosess og medvirkning', 'Oppstartsmøte, varsling, møter, innspill og hvordan de er håndtert.'],
        ['Planstatus og rammer', 'Gjeldende planer og nasjonale, regionale og kommunale føringer.'],
        ['Beskrivelse av planområdet', `Dagens bruk, landskap, grunnforhold, infrastruktur og naturverdier.${c.sted.length ? ' Særlig: ' + e(c.sted.map(f => f.navn.toLowerCase()).join(', ')) + '.' : ''}`],
        ['Planforslaget', 'Arealformål, bebyggelse, uteareal, trafikk, teknisk infrastruktur og rekkefølgekrav.'],
        ['Virkninger av planforslaget', `Naturmangfold, ROS, barn og unge, universell utforming, klima og øvrige tema.${c.ku ? ' Konsekvensutredningen inngår her eller som eget dokument.' : ''}`],
        ['Innkomne innspill', 'Alle innspill oppsummert og kommentert.'],
        ['Avsluttende vurdering', 'Samlet begrunnelse for at planen bør vedtas.']
      ];
      const body = `<p>Disposisjon for planbeskrivelse etter pbl § 4-2. Planbeskrivelsen er ikke juridisk bindende, men brukes ved tolkning og er grunnlaget for politisk behandling.</p>
${ch.map(([h, t], i) => `<h2>${i + 1} ${e(h)}</h2><p>${t} ${fill('Skriv')}</p>`).join('\n')}`;
      return { title: `Planbeskrivelse – ${c.navn || 'planforslag'}`, body, sources: ['pbl', 'reg', 'ku'] };
    }
  };

  function build(kind, data, project, today) {
    const b = builders[kind];
    if (!b) throw new Error('Ukjent utkast: ' + kind);
    const r = b(context(data, project || {}), today);
    const filename = (r.title.replace(/[^a-zA-Z0-9æøåÆØÅ ._-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90) || 'utkast') + ' (utkast).html';
    return { title: r.title, filename, html: page(r.title, r.body, r.sources) };
  }

  root.DraftEngine = { build, KINDS, SOURCES };
})(typeof window !== 'undefined' ? window : globalThis);
