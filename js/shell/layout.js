// Mobil: sveip mellom prosjektvalg og veiledning. Desktop: skjul prosjektvalg.
// Mobil: separate sider med naturlig sveiping og tilgjengelige knapper.
const mobileLayout = matchMedia('(max-width: 55.999rem)');
const scenarioPages = $('.scenario-pages');
const mobilePanels = [$('#ctrl'), $('#out')];
const mobileButtons = [$('#show-scenario'), $('#show-advice')];
let mobilePage = 0;
function updateMobileIndicator() {
  if (!mobileLayout.matches || !scenarioPages.clientWidth) return;
  const width = scenarioPages.clientWidth;
  const progress = Math.max(0, Math.min(1, scenarioPages.scrollLeft / width));
  const track = $('.mobile-page-buttons');
  const distance = mobileButtons[1].offsetLeft - mobileButtons[0].offsetLeft;
  track.style.setProperty('--indicator-x', (progress * distance) + 'px');
  track.style.setProperty('--indicator-stretch', 1 + Math.sin(progress * Math.PI) * .06);
}
function syncMobilePage() {
  mobileButtons.forEach((button, index) => button.setAttribute('aria-pressed', index === mobilePage));
  mobilePanels.forEach((panel, index) => { panel.inert = mobileLayout.matches ? index !== mobilePage : index === 0 && $('#veileder').classList.contains('choices-collapsed'); });
}
function openMobilePage(index) {
  mobilePage = index;
  syncMobilePage();
  scenarioPages.scrollTo({left: index * scenarioPages.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
mobileButtons.forEach((button, index) => {
  button.onclick = () => openMobilePage(index);
  button.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' || event.key === 'ArrowLeft' ? 0 : 1;
    mobileButtons[next].focus();
    openMobilePage(next);
  };
});
scenarioPages.addEventListener('scroll', () => {
  if (!mobileLayout.matches || !scenarioPages.clientWidth) return;
  updateMobileIndicator();
  mobilePage = Math.round(scenarioPages.scrollLeft / scenarioPages.clientWidth);
  syncMobilePage();
}, {passive: true});
new ResizeObserver(() => {
  if (mobileLayout.matches) scenarioPages.scrollLeft = mobilePage * scenarioPages.clientWidth;
  updateMobileIndicator();
}).observe(scenarioPages);
mobileLayout.addEventListener('change', () => { syncMobilePage(); updateMobileIndicator(); });
syncMobilePage();

updateMobileIndicator();

// Desktop: gi veiledningen hele bredden ved behov.
const choicesToggle = $('#toggle-project-choices');
let choicesCollapsed = false;
try { choicesCollapsed = localStorage.getItem('a101:choices-collapsed') === 'true'; } catch (error) {}
function syncChoicesPanel() {
  $('#veileder').classList.toggle('choices-collapsed', choicesCollapsed);
  syncMobilePage();
  choicesToggle.setAttribute('aria-expanded', String(!choicesCollapsed));
  choicesToggle.querySelector('span').textContent = choicesCollapsed ? 'Vis prosjektvalg' : 'Skjul prosjektvalg';
}
choicesToggle.onclick = () => {
  choicesCollapsed = !choicesCollapsed;
  syncChoicesPanel();
  try { localStorage.setItem('a101:choices-collapsed', String(choicesCollapsed)); } catch (error) {}
};
syncChoicesPanel();
