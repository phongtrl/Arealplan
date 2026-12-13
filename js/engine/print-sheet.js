// Utskrift av veiledningen: tittel og prosjektopplysninger øverst på arket.
// Ren logikk uten DOM (tests/print-sheet.test.cjs). Visningen escaper og formaterer datoer.
(function (root) {
  const text = v => typeof v === 'string' ? v.trim() : '';

  // project: aktivt prosjekt eller null. plan: plantypen fra fagdataene eller null.
  // today: ISO-dato (YYYY-MM-DD) for «Utskrevet».
  function header(project, plan, today) {
    const info = project?.info || {};
    const planName = text(plan?.navn);
    if (!project) {
      return { title: planName || 'Veiledning', project: false, printed: today, rows: planName ? [['Plantype', planName]] : [] };
    }
    const title = [text(info.nr), text(project.navn)].filter(Boolean).join(' – ') || 'Prosjekt uten navn';
    const rows = [
      // Oppdragsgiver står alltid, så det er tydelig om den mangler.
      ['Oppdragsgiver', text(info.oppdragsgiver) || 'Ikke angitt'],
      ['Kommune', text(info.kommune)],
      ['Plan-ID', text(info.planid)],
      ['Gnr./bnr.', text(info.gbnr)],
      ['Plantype', planName],
      ['Oppdragstype', text(info.type)],
      ['Prosjektleder', text(info.leder)],
      ['Status', text(info.status)]
    ].filter(([, value]) => value);
    return { title, project: true, printed: today, rows };
  }

  // Filnavnforslag når brukeren lagrer som PDF (nettleseren bruker dokumenttittelen).
  function documentTitle(head) {
    return `${head.title} – status og plan – Arealplan`;
  }

  root.PrintSheet = { header, documentTitle };
})(typeof window !== 'undefined' ? window : globalThis);
