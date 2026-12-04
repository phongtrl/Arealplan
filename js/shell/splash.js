// Oppstartsskjerm med logoanimasjon.
const standalone = matchMedia('(display-mode: standalone)');
let splashTimer, splashRemoval;
function closeSplash() {
  clearTimeout(splashTimer);
  const splash = $('#splash');
  if (!splash || splash.classList.contains('out')) return;
  splash.classList.add('out');
  splashRemoval = setTimeout(() => splash.remove(), 450);
}
async function showSplash(userRequested = false) {
  clearTimeout(splashTimer);
  clearTimeout(splashRemoval);
  $('#splash')?.remove();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const androidAppLaunch = !userRequested && standalone.matches && /Android/.test(navigator.userAgent);
  if (reducedMotion && !userRequested && !androidAppLaunch) return;
  const splash = document.createElement('div');
  splash.id = 'splash';
  if (userRequested) splash.classList.add('user-requested');
  if (androidAppLaunch && reducedMotion) splash.classList.add('static-launch');
  splash.setAttribute('aria-hidden', 'true');
  splash.innerHTML = LOGO + '<p class="splash-wordmark"><strong>Areal</strong><span>plan</span></p>';
  splash.onclick = closeSplash;
  document.body.append(splash);
  const image = splash.querySelector('img');
  try {
    await Promise.all([image.decode(), document.fonts.load('400 32px Manrope', 'Arealplan'), document.fonts.load('750 32px Manrope', 'Arealplan')]);
  } catch (error) {
    // Ikke vis navnet alene dersom logosymbolet ikke kan lastes.
    if (splash.isConnected) splash.remove();
    return;
  }
  if (!splash.isConnected || splash.classList.contains('out')) return;
  // Start hele sekvensen fra samme tegnede bilde, også ved kald cache.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  if (!splash.isConnected || splash.classList.contains('out')) return;
  splash.classList.add('ready');
  splashTimer = setTimeout(closeSplash, reducedMotion ? 1400 : 2500);
}
$('.brand').addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (location.hash !== '#veileder') location.hash = 'veileder';
  showSplash(true);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'Tab') closeSplash();
});
