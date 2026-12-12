// Oppstart. Lastes etter alle filene over, og før select-ui.js og app-updates.js.
if (D) { init(); initProj(); initOnboarding(); }
else $('#out').innerHTML = '<p class="err">Kunne ikke laste data.js. Sjekk at filen ligger i samme mappe som index.html.</p>';

renderVersions();
route();
window.onhashchange = route;
showSplash();
if (D) autoStartOnboarding();
