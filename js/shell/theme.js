// Lys og mørk modus. Lys er standard; mørk brukes bare når brukeren har valgt det selv.
function setTheme(t, persist = true) {
  document.documentElement.dataset.theme = t;
  if (persist) { try { localStorage.setItem('theme', t); } catch (e) {} }
  document.documentElement.style.colorScheme = t;
  document.querySelector('meta[name="color-scheme"]').content = t;
  $('#tema').setAttribute('aria-label', t === 'dark' ? 'Bytt til lys modus' : 'Bytt til mørk modus');
  document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#171615' : '#F2EFE8';
}
$('#tema').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
setTheme(document.documentElement.dataset.theme || 'light', false);
