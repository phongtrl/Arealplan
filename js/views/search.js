// Søkedialog i toppfeltet. Søkelogikken ligger i js/engine/search.js.
let guideIndex = null, searchIndex = null;
const markWord = (text, q) => {
  const w = q.trim().split(/\s+/)[0];
  if (!w) return esc(text);
  const i = text.toLowerCase().indexOf(w.toLowerCase());
  return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + w.length)) + '</mark>' + esc(text.slice(i + w.length));
};
function openSearch() {
  guideIndex = guideIndex || SearchEngine.buildIndex(D, G);
  searchIndex = [...SearchEngine.projectEntries(P.liste), ...guideIndex];
  const dlg = $('#search-dlg');
  if (!dlg.open) dlg.showModal();
  $('#search-input').select();
  renderSearch();
}
function renderSearch() {
  const q = $('#search-input').value, hits = SearchEngine.search(searchIndex, q);
  const list = $('#search-results');
  if (!q.trim()) { list.innerHTML = '<p class="search-hint">Søk etter et tema, en lov eller en paragraf, for eksempel «støy», «ROS» eller «12-8».</p>'; return; }
  if (!hits.length) { list.innerHTML = `<p class="search-hint">Ingen treff for «${esc(q)}». Prøv et kortere ord.</p>`; return; }
  const inAdvice = key => key && document.querySelector(`#out li[data-item="${CSS.escape(key)}"]`);
  list.innerHTML = `<p class="search-count" role="status">${hits.length === 1 ? '1 treff' : hits.length + ' treff'}</p><ul>` + hits.map((h, i) => {
    const t = h.target, here = inAdvice(t.key);
    const action = t.project ? `<button type="button" data-search-project="${esc(t.project)}">Åpne prosjektet</button>` : t.guide ? `<a href="#${t.guide}" data-search-go>Åpne guiden</a>` : here ? `<button type="button" data-search-key="${esc(t.key)}">Vis i veiledningen</button>` : '';
    return `<li><details><summary><span class="search-title">${markWord(h.title, q)}</span><span class="search-where">${esc(h.where)}</span></summary><p>${markWord(h.snippet, q)}</p>${action ? `<p class="search-action">${action}</p>` : ''}</details></li>`;
  }).join('') + '</ul>';
}
// Går til et punkt i veiledningen og markerer det kort.
function showChecklistItem(key) {
  location.hash = 'veileder';
  setTimeout(() => {
    if (mobileLayout.matches) openMobilePage(1);
    const li = document.querySelector(`#out li[data-item="${CSS.escape(key)}"]`);
    if (!li) return;
    li.querySelector('details')?.setAttribute('open', '');
    li.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    li.classList.add('search-flash'); setTimeout(() => li.classList.remove('search-flash'), 1600);
  }, 60);
}
function initSearch() {
  $('#search-open').onclick = openSearch;
  $('#search-input').oninput = renderSearch;
  $('#search-input').onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); $('#search-dlg').close(); } };
  $('#search-close').onclick = () => $('#search-dlg').close();
  $('#search-dlg').onclick = e => {
    if (e.target === e.currentTarget) { e.currentTarget.close(); return; }
    if (e.target.closest('[data-search-go]')) { $('#search-dlg').close(); return; }
    const pr = e.target.closest('[data-search-project]');
    if (pr) { $('#search-dlg').close(); openProject(pr.dataset.searchProject); return; }
    const k = e.target.closest('[data-search-key]');
    if (k) {
      $('#search-dlg').close();
      showChecklistItem(k.dataset.searchKey);
    }
  };
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.target.closest('input,textarea,select,[contenteditable]') && !document.querySelector('dialog[open]')) { e.preventDefault(); openSearch(); }
  });
}
initSearch();

// Universell utforming: hopp forbi menyen til innholdet på siden som vises.
$('#skip-link').onclick = () => {
  const main = [...document.querySelectorAll('body > main, body > article')].find(el => !el.hidden);
  if (!main) return;
  main.setAttribute('tabindex', '-1');
  main.focus();
};
