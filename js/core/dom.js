// DOM-hjelpere og felles tilbakemelding (toast). Ingen fagregler her.
const $ = s => document.querySelector(s);
const a = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let toastT;
function toast(msg, undo) {
  const t = $('#toast'), hide = () => { t.hidden = true; };
  t.replaceChildren(Object.assign(document.createElement('span'), { textContent: msg }));
  if (undo) t.append(Object.assign(document.createElement('button'), { textContent: 'Angre', onclick: () => { hide(); undo(); } }));
  t.hidden = false; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(hide, undo ? 7000 : 3000);
}
