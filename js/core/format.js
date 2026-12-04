// Ren formatering av tid og datoer. Ingen DOM.
const fmtT = (a, b) => b <= 12 ? `${a}–${b} uker` : `${Math.round(a / 4.35)}–${Math.round(b / 4.35)} mnd`;
const nyId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmtD = s => s ? new Date(s).toLocaleDateString('nb-NO') : '';
function osloDateParts(now = new Date()) {
  return Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(part => ['year','month','day'].includes(part.type)).map(part => [part.type, part.value]));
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
