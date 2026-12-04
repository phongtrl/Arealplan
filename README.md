# Arealplan

Veiledning og prosjektverktøy for arealplanlegging. Velg plantype, rolle, formål og stedsforhold,
og få anbefalt prosess, utredninger, innhold i planforslaget, team, risiko og tidsestimat.
Appen er en statisk nettapp uten byggesteg, publisert på GitHub Pages og tilgjengelig uten nett.

## Kom i gang

```bash
npm run serve        # http://localhost:8000
npm test             # enhetstester, datavalidering og utgivelseskonsistens
npm run validate     # bare fagdataene
npm run e2e          # røyktest i nettleser (npm install && npx playwright install chromium først)
```

- Kodestruktur: `docs/ARCHITECTURE.md`
- Fagdata og skjema: `docs/DATA.md`
- Regler for endringer (også for AI-agenter): `AGENTS.md`


## Installerbar nettapp

Publiser filene på HTTPS (for eksempel GitHub Pages). Manifest, service worker og ikonfiler må være tilgjengelige under samme adresse som `index.html`. Relative stier støtter også publisering i en undermappe.

- Android: Bruk «Installer app» eller nettleserens installasjonsmeny.
- iOS: Åpne i Chrome eller Safari, velg Del → Legg til på Hjem-skjerm.
- Appens sider kan brukes uten nett etter første fullførte innlasting. Eksterne dokumenter krever nett.
- Prosjekter lagres lokalt; nettleser og installert app kan ha separate lagringsområder.

Ved endringer i filene som forhåndslagres, øk versjonen i `CACHE` i `sw.js`. En ny service worker aktiveres når hele utgaven er lastet ned. Appen lastes deretter på nytt når ingen dialog er åpen. Prosjekter slettes ikke.


## Appversjoner

`versions.js` er kilden for appens versjonsnummer og endringslogg. Nyeste oppføring står først og vises i bunnmenyen og på `#versjoner`. Fra og med 1.0.0 registreres nye utgivelser her; tidligere appversjoner er ikke rekonstruert.

Ved neste funksjonsendring: legg til en ny oppføring med økt minor-versjon (for eksempel 1.1.0). Ved feilretting: øk patch-versjonen (for eksempel 1.0.1). Skriv konkrete brukerrettede endringer, øk cache-versjonen i `sw.js`, og kjør `python scripts/prepare-release.py`. Dette oppdaterer `build.js` og `release.json`. Bygg-ID må alltid økes, også ved reversering til et lavere appversjonsnummer. `DATA.meta.versjon` gjelder bare fagdata og er uavhengig av appversjonen.


## Prosjektøkonomi

Økonomi lagres i `project.economy` (skjema 1). Beløp er heltallsøre, timer er hundredeler og reserve er basispunkter. Delte prosjekter med økonomi bruker filformatversjon 2; import støtter både 1 og 2. Eldre prosjektfiler uten økonomi er fortsatt gyldige. Ulagrede økonomiutkast beholdes i vinduet ved navigasjon og sperrer automatisk omstart ved appoppdatering til de lagres eller forkastes.

Kontroller økonomiberegningene med `node tests/economy-model.test.cjs`.


## Rettigheter

Copyright © 2026 Phong Vuoc Tran. Alle rettigheter forbeholdt. Repoet er offentlig, men innholdet kan ikke kopieres, endres eller brukes uten skriftlig tillatelse. Se `LICENSE`. Skriftene i `fonts/` har egne åpne lisenser.
