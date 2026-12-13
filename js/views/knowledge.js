// Plankunnskap: guidesider og sveiping mellom dem.
const G = window.GUIDER || [];
function renderGuide(g) {
  const list = (arr, tag = 'ul') => `<${tag}>${arr.map(x => `<li>${x}</li>`).join('')}</${tag}>`;
  const refs = g.hjemmel.map(r => { const u = refUrl(r); return u ? `<a class="ref" href="${u}" target="_blank" rel="noopener">${r}</a>` : `<span class="ref">${r}</span>`; }).join('');
  const title = esc(g.navn).replace(/Reguleringsbestemmelser/g, 'Regulerings\u00adbestemmelser').replace(/Konsekvensutredning/g, 'Konsekvens\u00adutredning');
  const index = G.findIndex(item => item.id === g.id);
  const previous = G[index - 1], next = G[index + 1];
  const navigation = `<nav class="knowledge-nav" aria-label="Bla i Plankunnskap">${previous ? `<a href="#${previous.id}" rel="prev" aria-label="Forrige: ${esc(previous.navn)}"><span aria-hidden="true">←</span> Forrige</a>` : '<span class="knowledge-end" aria-disabled="true">← Forrige</span>'}<span class="knowledge-position">${index + 1} av ${G.length}</span>${next ? `<a href="#${next.id}" rel="next" aria-label="Neste: ${esc(next.navn)}">Neste <span aria-hidden="true">→</span></a>` : '<span class="knowledge-end" aria-disabled="true">Neste →</span>'}</nav>`;
  $('#guide').innerHTML = navigation + `<p class="knowledge-swipe-hint">Sveip for å bla mellom dokumentene</p><p class="guide-eyebrow">Plankunnskap</p><h2>${title}</h2><div class="refs">${refs}</div><p class="lead">${g.hva}</p>` +
    `<h3>Når kreves det?</h3>${list(g.nar)}` +
    `<h3>Hva skal det inneholde?</h3><dl>${g.innhold.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>` +
    `<h3>Slik gjør du det</h3>${list(g.steg, 'ol')}` +
    `<h3>Vanlige feil</h3>${list(g.feil)}` +
    `<h3>Dokumenter</h3><p class="lenker">${g.l.map(([t, u]) => a(t, u)).join('')}</p>` +
    `<p class="feedback"><a href="${feedbackMailto('Plankunnskap: ' + g.navn, window.APP_BUILD?.version)}">Meld fra om feil eller utdatert innhold</a></p>`;
}

// Lås først sveipretningen: vertikal lesing skal aldri bytte dokument.
let knowledgeTouch = null, knowledgeReleaseTimer;
const knowledgeFeedback = document.createElement('div');
knowledgeFeedback.id = 'knowledge-swipe-feedback';
knowledgeFeedback.hidden = true;
knowledgeFeedback.setAttribute('aria-hidden', 'true');
document.body.append(knowledgeFeedback);
function resetKnowledgeSwipe() {
  clearTimeout(knowledgeReleaseTimer);
  knowledgeTouch = null;
  $('#guide').classList.remove('knowledge-dragging', 'knowledge-releasing');
  $('#guide').style.removeProperty('--guide-drag');
  $('#guide').style.removeProperty('--guide-opacity');
  knowledgeFeedback.hidden = true;
}
function settleKnowledgeSwipe() {
  $('#guide').classList.replace('knowledge-dragging', 'knowledge-releasing');
  $('#guide').style.setProperty('--guide-drag', '0px');
  $('#guide').style.setProperty('--guide-opacity', '1');
  knowledgeFeedback.hidden = true;
  knowledgeReleaseTimer = setTimeout(resetKnowledgeSwipe, 220);
}
$('#guide').addEventListener('touchstart', event => {
  resetKnowledgeSwipe();
  if (event.touches.length !== 1 || event.target.closest('a,button,input,select,textarea,summary') || window.getSelection()?.toString()) return;
  const touch = event.touches[0];
  if (touch.clientX < 24 || touch.clientX > innerWidth - 24) return;
  knowledgeTouch = {x:touch.clientX,y:touch.clientY,time:performance.now(),axis:null};
}, {passive:true});
$('#guide').addEventListener('touchmove', event => {
  const start = knowledgeTouch;
  if (!start) return;
  if (event.touches.length !== 1) { resetKnowledgeSwipe(); return; }
  const touch = event.touches[0], dx = touch.clientX - start.x, dy = touch.clientY - start.y;
  if (!start.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
    start.axis = Math.abs(dx) > Math.abs(dy) * 1.35 ? 'horizontal' : 'vertical';
  }
  if (start.axis !== 'horizontal') return;
  if (!event.cancelable) { resetKnowledgeSwipe(); return; }
  event.preventDefault();
  const index = G.findIndex(item => item.id === location.hash.slice(1));
  const target = G[index + (dx < 0 ? 1 : -1)];
  $('#guide').classList.remove('enter-r', 'enter-l', 'enter-f');
  $('#guide').classList.add('knowledge-dragging');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const offset = Math.sign(dx) * Math.min(Math.abs(dx) * (target ? .38 : .1), target ? 110 : 24);
  $('#guide').style.setProperty('--guide-drag', (reduced ? 0 : offset) + 'px');
  $('#guide').style.setProperty('--guide-opacity', reduced ? 1 : 1 - Math.min(Math.abs(dx) / innerWidth, 1) * .15);
  knowledgeFeedback.textContent = target ? (dx < 0 ? 'Neste: ' : 'Forrige: ') + target.navn : dx < 0 ? 'Siste dokument' : 'Første dokument';
  knowledgeFeedback.hidden = false;
}, {passive:false});
$('#guide').addEventListener('touchcancel', settleKnowledgeSwipe, {passive:true});
$('#guide').addEventListener('touchend', event => {
  const start = knowledgeTouch;
  knowledgeTouch = null;
  if (!start || start.axis !== 'horizontal' || event.touches.length || event.changedTouches.length !== 1 || window.getSelection()?.toString()) { settleKnowledgeSwipe(); return; }
  const dx = event.changedTouches[0].clientX - start.x;
  const elapsed = Math.max(performance.now() - start.time, 1);
  const distance = Math.min(110, Math.max(60, $('#guide').clientWidth * .22));
  const committed = Math.abs(dx) >= distance || (Math.abs(dx) >= 35 && Math.abs(dx) / elapsed > .5);
  const index = G.findIndex(item => item.id === location.hash.slice(1));
  const target = G[index + (dx < 0 ? 1 : -1)];
  if (!committed || index < 0 || !target) { settleKnowledgeSwipe(); return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { resetKnowledgeSwipe(); location.hash = target.id; return; }
  $('#guide').classList.replace('knowledge-dragging', 'knowledge-releasing');
  $('#guide').style.setProperty('--guide-drag', (Math.sign(dx) * 150) + 'px');
  $('#guide').style.setProperty('--guide-opacity', '.15');
  knowledgeReleaseTimer = setTimeout(() => { location.hash = target.id; }, 160);
}, {passive:true});
