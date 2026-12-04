// Lovhenvisninger (Lovdata-lenker) og koblinger fra sjekklistepunkter til Plankunnskap.
const LOV = [[/^pbl §§? (\d+-\d+)/, 'lov/2008-06-27-71'], [/^TEK17 § (\d+-\d+)/, 'forskrift/2017-06-19-840'], [/^jordloven § (\d+)/, 'lov/1995-05-12-23'], [/^kulturminneloven § (\d+)/, 'lov/1978-06-09-50'], [/^naturmangfoldloven §§ (\d+)/, 'lov/2009-06-19-100']];
function refUrl(r) {
  for (const [re, base] of LOV) { const m = r.match(re); if (m) return `https://lovdata.no/${base}/§${m[1]}`; }
  if (/^KU-forskriften/.test(r)) return 'https://lovdata.no/forskrift/2017-06-21-854';
  return (D.refurl || {})[r] || null;
}
const GK = [[/\bros\b/i, 'ros'], [/planprogram/i, 'planprogram'], [/konsekvensutredning/i, 'ku'], [/planbeskrivelse/i, 'planbeskrivelse'], [/bestemmelser/i, 'bestemmelser'], [/medvirkning|varsel om oppstart/i, 'medvirkning']];
const checklistTitle = title => esc(title).replace(/kulturminnevurdering/gi, word => word.slice(0, 11) + '\u00ad' + word.slice(11)).replace(/reguleringsbestemmelser/gi, word => word.slice(0, 11) + '\u00ad' + word.slice(11)).replace(/konsekvensutredning/gi, word => word.slice(0, 10) + '\u00ad' + word.slice(10));
