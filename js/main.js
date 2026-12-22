// Oppstart. Lastes etter alle filene over, og før select-ui.js og app-updates.js.
if (D) { init(); initProj(); initOnboarding(); }
else $('#out').innerHTML = '<p class="err">Kunne ikke laste data.js. Sjekk at filen ligger i samme mappe som index.html.</p>';

renderVersions();
route();
// Mobil: har brukeren et åpent prosjekt eller et delt scenario, er det veiledningen som er interessant.
if (D && S.plan && mobileLayout.matches) {
  mobilePage = 1;
  syncMobilePage();
  scenarioPages.scrollTo({ left: scenarioPages.clientWidth, behavior: 'instant' });
}
window.onhashchange = route;
showSplash();
if (D) autoStartOnboarding();
