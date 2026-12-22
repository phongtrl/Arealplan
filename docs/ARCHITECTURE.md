# Arkitektur

Arealplan er en statisk nettapp uten byggesteg. `index.html` laster stilark og skript direkte,
og en service worker (`sw.js`) gjør appen tilgjengelig uten nett. Alt lagres lokalt i nettleseren.

## Lag

```
data/        Fagdata (hva appen vet)          plan-data.js, guides.js
js/engine/   Regler (hva appen anbefaler)     advice.js, team.js, schedule.js, outlook.js, search.js, drafts.js, deadlines.js   ren logikk, testes i Node
js/state/    Tilstand og lagring              store.js, project-schema.js, project-file.js, notes.js, share-link.js, backup.js, sync.js
js/economy/  Prosjektøkonomi                  economy-model.js (ren), economy-ui.js
js/views/    Sider og paneler (DOM)           scenario-panel.js, advice.js, projects.js, knowledge.js, versions.js, search.js, onboarding.js
js/shell/    Rammen rundt sidene              theme, nav, router, splash, install, layout, app-updates
js/ui/       Generelle UI-forbedringer        select-ui.js, viewport.js
js/core/     Felles hjelpere                  dom.js, format.js, references.js
js/main.js   Oppstart
css/         Stiler i nummerert rekkefølge    01-foundation … 13-mobile-tabs
```

Avhengigheter går nedover: visninger bruker motor og tilstand, motoren bruker bare fagdata.
Motoren (`js/engine/advice.js`) har ingen DOM og kan kjøres i Node.

## Dataflyt i veilederen

1. Brukeren velger plantype, rolle, formål og stedsforhold i `js/views/scenario-panel.js`.
   Valgene lagres i `S` (scenario). Avkrysninger lagres i `ST`.
2. `render()` i `js/views/advice.js` kaller `AdviceEngine.build(DATA, S)`. Motoren returnerer
   prosessteg med uker, utredninger, varsler, sjekklister og dokumenter.
3. Visningen tegner oversikt, seksjonsmeny og seksjoner. `updateProgress()` bruker
   `AdviceEngine.progress()` når brukeren krysser av.
4. Hvis et prosjekt er aktivt, lagrer `psave()` i `js/state/store.js` scenario og avkrysninger
   på prosjektet i `localStorage` (`a101:prosjekter`).

## Lasterekkefølge

Filene er klassiske skript som deler ett globalt navnerom. Toppnivånavn (`const D`, `function render`)
er synlige for filer som lastes senere. Rekkefølgen i `index.html` er derfor en del av arkitekturen:

1. `build.js`, `data/*`, `versions.js`: rene data.
2. `js/core/*`, `js/engine/*`, `js/economy/economy-model.js`, `js/state/*`: definerer funksjoner og tilstand.
3. `js/economy/economy-ui.js`, `js/views/*`: definerer visninger. Noen registrerer hendelser ved lasting.
4. `js/shell/theme.js` … `js/shell/layout.js`: kobler opp rammen.
5. `js/main.js`: starter appen (laster prosjekter, tegner veilederen, starter ruteren).
6. `js/ui/select-ui.js`, `js/shell/app-updates.js`, `js/ui/viewport.js`: forbedrer det som allerede er tegnet.

En funksjon kan bruke navn fra en senere fil når den *kalles* etter oppstart, men ikke i kode som kjører
ved lasting. Nye filer legges inn i `index.html` og i `SHELL` i `sw.js`. Testene fanger at begge er med.

## Tester

| Test | Hva den sikrer |
| --- | --- |
| `tests/advice-engine.test.cjs` | Tidslinje, KU-utløsere, kombinasjonsvarsler, fremdrift |
| `tests/project-file.test.cjs` | Import og eksport av prosjektfiler, avvisning av ugyldige filer |
| `tests/project-schema.test.cjs` | At prosjektskjemaet i koden matcher dialogen i `index.html` |
| `tests/data.test.cjs` | At fagdataene følger skjemaet og at alle henvisninger finnes |
| `tests/release.test.cjs` | Versjon, cache-generasjon og offline-listen henger sammen |
| `tests/print-sheet.test.cjs` | Topptekst og tittel på utskriften av veiledningen |
| `tests/onboarding.test.cjs` | Veiviseren «Kom i gang»: rekkefølge, valg, hopp over, hva som opprettes og når den vises |
| `tests/economy-model.test.cjs` | Beløp, avrunding og grenser i økonomien |
| `tests/e2e/smoke.mjs` | Hovedsidene i ekte nettleser, utskriftsvisningen, uten JavaScript-feil |

`tests/helpers/load.cjs` laster appens filer inn i en sandkasse på samme måte som nettleseren,
slik at testene bruker den samme koden som brukerne får.

## Veien videre

Neste naturlige steg er å gjøre visningene om til ES-moduler med eksplisitte importer, og å flytte
prosjektlagringen bak et lite grensesnitt (`ProjectStore`) slik at den senere kan byttes mot en
server for delte prosjekter i firmaer. Motoren og skjemaene er allerede uavhengige av DOM.
