// Hash-ruter: viser riktig side for #veileder, #prosjekter, #okonomi, guider og info-sider
// (#om, #faq, #bruk, #versjoner, #personvern, #vilkar).
let lastIx = null, lastGuideIndex = null;
function route() {
  resetKnowledgeSwipe();
  if (D && P) applySharedLink();
  const h = location.hash.slice(1), g = G.find(x => x.id === h), pg = h === 'prosjekter', economy = h === 'okonomi', info = ['om', 'faq', 'versjoner', 'bruk', 'personvern', 'vilkar'].includes(h);
  $('#veileder').hidden = !!g || pg || economy || info;
  $('#economy').hidden = !economy;
  $('#prosjekter').hidden = !pg;
  $('#guide').hidden = !g;
  $('#about').hidden = h !== 'om' && h !== 'faq';
  $('#howto').hidden = h !== 'bruk';
  $('#versions').hidden = h !== 'versjoner';
  $('#privacy').hidden = h !== 'personvern';
  $('#terms').hidden = h !== 'vilkar';
  document.querySelectorAll('[data-info]').forEach(link => {
    if (link.dataset.info === h) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (g) renderGuide(g);
  if (pg) renderProj();
  if (economy) window.EconomyUI.render({followActive:true});
  const ix = info ? 4 : g ? 3 : economy ? 2 : pg ? 1 : 0, el = h === 'personvern' ? $('#privacy') : h === 'vilkar' ? $('#terms') : h === 'bruk' ? $('#howto') : h === 'versjoner' ? $('#versions') : info ? $('#about') : g ? $('#guide') : economy ? $('#economy') : pg ? $('#prosjekter') : $('#veileder');
  if (lastIx !== null) {
    el.classList.remove('enter-l', 'enter-r', 'enter-f'); void el.offsetWidth;
    const guideIndex = g ? G.indexOf(g) : null;
    const direction = g && lastGuideIndex !== null ? guideIndex - lastGuideIndex : ix - lastIx;
    el.classList.add(direction > 0 ? 'enter-r' : direction < 0 ? 'enter-l' : 'enter-f');
  }
  lastIx = ix;
  lastGuideIndex = g ? G.indexOf(g) : null;
  document.querySelectorAll('#nav a').forEach(l => l.removeAttribute('aria-current'));
  const cur = document.querySelector(`#nav a[data-p="${g ? g.id : pg ? 'prosjekter' : economy ? 'okonomi' : 'veileder'}"]`);
  if (cur && !info) cur.setAttribute('aria-current', 'page');
  ddb.textContent = 'Plankunnskap';
  ddb.setAttribute('aria-label', g ? 'Plankunnskap, valgt: ' + g.navn : 'Plankunnskap');
  ddb.classList.toggle('on', !!g);
  dd(false);
  window.scrollTo(0, 0);
  $('#versions').scrollTop = 0;
  if (h === 'faq') requestAnimationFrame(() => { if (location.hash === '#faq') $('#faq-content').scrollIntoView({block: 'start'}); });
}
