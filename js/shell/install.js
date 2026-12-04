// Installering som app (PWA) fra nettleser og hjemskjerm.
// Installering fra nettleser og hjemskjerm.
let installPrompt = null;
const installButton = $('#install-app');
const installDialog = $('#install-dialog');
function updateInstallButton() {
  const installed = standalone.matches || navigator.standalone === true;
  installButton.hidden = installed;
  document.documentElement.dataset.appMode = installed ? 'standalone' : 'browser';
}
updateInstallButton();
standalone.addEventListener('change', updateInstallButton);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  $('#install-confirm').hidden = false;
});
installButton.onclick = () => {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  $('#install-ios').hidden = !ios;
  $('#install-android').hidden = !android || ios;
  $('#install-desktop').hidden = ios || android;
  installDialog.showModal();
};
$('#install-close').onclick = () => installDialog.close();
$('#install-confirm').onclick = async () => {
  if (!installPrompt) return;
  const prompt = installPrompt;
  installPrompt = null;
  $('#install-confirm').hidden = true;
  try {
    await prompt.prompt();
    const result = await prompt.userChoice;
    if (result.outcome === 'accepted') installDialog.close();
  } catch (error) { /* Manuell installasjonsveiledning er fortsatt tilgjengelig. */ }
};
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installButton.hidden = true;
  $('#install-confirm').hidden = true;
  installDialog.close();
});
