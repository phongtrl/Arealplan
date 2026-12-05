// Ren formatering av tid og datoer. Ingen DOM.
const fmtT = (a, b) => b <= 12 ? `${a}–${b} uker` : `${Math.round(a / 4.35)}–${Math.round(b / 4.35)} mnd`;
const nyId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmtD = s => s ? new Date(s).toLocaleDateString('nb-NO') : '';
function osloDateParts(now = new Date()) {
  return Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(part => ['year','month','day'].includes(part.type)).map(part => [part.type, part.value]));
}
// Dagens dato i Norge som YYYY-MM-DD.
function todayIso(now = new Date()) { const d = osloDateParts(now); return `${d.year}-${d.month}-${d.day}`; }
// 2027-01-12 → 12.01.2027
const fmtDay = iso => iso ? iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4) : '';
// To datoer som et datointervall: 12.01.–26.01.2027, eller én dato når de er like.
function fmtDayRange([a, b]) {
  if (a === b) return fmtDay(a);
  return (a.slice(0, 4) === b.slice(0, 4) ? a.slice(8, 10) + '.' + a.slice(5, 7) + '.' : fmtDay(a)) + '–' + fmtDay(b);
}
// To datoer som månedsintervall: «mars–mai 2027» eller «des. 2026–feb. 2027».
function fmtMonthRange([a, b]) {
  const m = iso => new Intl.DateTimeFormat('nb-NO', { timeZone: 'UTC', month: 'long' }).format(new Date(iso + 'T00:00:00Z'));
  const ms = iso => new Intl.DateTimeFormat('nb-NO', { timeZone: 'UTC', month: 'short' }).format(new Date(iso + 'T00:00:00Z'));
  const ya = a.slice(0, 4), yb = b.slice(0, 4);
  if (a.slice(0, 7) === b.slice(0, 7)) return m(a) + ' ' + ya;
  return ya === yb ? `${m(a)}–${m(b)} ${yb}` : `${ms(a)} ${ya}–${ms(b)} ${yb}`;
}
function projectStartInfo(value, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const date = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== value) return null;
  const today = osloDateParts(now);
  const days = Math.round((date.getTime() - Date.UTC(+today.year, +today.month - 1, +today.day)) / 86400000);
  const amount = Math.abs(days), weeks = Math.floor(amount / 7), rest = amount % 7;
  const duration = amount < 30 ? amount + (amount === 1 ? ' dag' : ' dager') : weeks + (weeks === 1 ? ' uke' : ' uker') + (rest ? ' og ' + rest + (rest === 1 ? ' dag' : ' dager') : '');
  return {date:new Intl.DateTimeFormat('nb-NO',{timeZone:'UTC',day:'2-digit',month:'2-digit',year:'numeric'}).format(date),relative:days === 0 ? 'Oppstart i dag' : days > 0 ? 'Om ' + duration : duration + ' siden',days};
}
