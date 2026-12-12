// Toppmeny, logo og Plankunnskap-menyen.
const LOGO = '<img class="logo" src="APlogo.png" width="1536" height="1024" alt="" aria-hidden="true">';
$('#mark').innerHTML = LOGO;
// Ikonene vises bare i fanelinjen nederst på mobil.
const NAV_ICON = d => `<svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
$('#nav').innerHTML = `<a href="#veileder" data-p="veileder">${NAV_ICON('M4 5h7v14H4zM13 5h7v6h-7zM13 13h7v6h-7z')}<span>Veileder</span></a><a href="#prosjekter" data-p="prosjekter" aria-label="Mine prosjekter">${NAV_ICON('M3 7h6l2 2h10v10H3z')}<span class="nav-projects-long">Mine prosjekter</span><span class="nav-projects-short" aria-hidden="true">Prosjekter</span></a><a href="#okonomi" data-p="okonomi">${NAV_ICON('M4 19V9M10 19V5M16 19v-7M22 19H2')}<span>Økonomi</span></a><div class="dd"><button id="ddb" aria-expanded="false" aria-controls="ddm">Guider</button><div class="menu" id="ddm" hidden>${G.map(g => `<a href="#${g.id}" data-p="${g.id}">${g.navn}</a>`).join('')}</div></div>`;
const ddb = $('#ddb'), ddm = $('#ddm');
const dd = open => { ddm.hidden = !open; ddb.setAttribute('aria-expanded', open); };
ddb.onclick = () => dd(ddm.hidden);
document.addEventListener('click', e => { if (!e.target.closest('.dd')) dd(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ddm.hidden) { dd(false); ddb.focus(); } });
// Re-selecting the current page must not trigger native fragment scrolling.
$('#nav').addEventListener('click', event => {
  const link = event.target.closest('a[data-p]');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.getAttribute('aria-current') === 'page') {
    event.preventDefault();
    dd(false);
  }
});
$('#nav').addEventListener('keydown', e => {
  const menu = [...ddm.querySelectorAll('a')], mi = menu.indexOf(e.target);
  if (mi >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault(); menu[(mi + (e.key === 'ArrowDown' ? 1 : -1) + menu.length) % menu.length].focus(); return;
  }
  if (e.target === ddb && e.key === 'ArrowDown') { e.preventDefault(); dd(true); menu[0].focus(); return; }
  const tabs = [...document.querySelectorAll('#nav > a, #ddb')], i = tabs.indexOf(e.target);
  if (i < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  tabs[e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length].focus();
});
