# Fagdata

Fagdataene ligger i `data/plan-data.js` (`window.DATA`) og `data/guides.js` (`window.GUIDER`).
Feltnavnene er korte for å holde filen kompakt. `npm run validate` kontrollerer skjemaet nedenfor,
og `npm test` kjører den samme kontrollen.

## Fellesfelt for sjekklistepunkter

Prosessteg, innhold i planforslaget, faste tema og faktorer bruker de samme kortnavnene:

| Felt | Betydning | Påkrevd |
| --- | --- | --- |
| `t` | Tittel. **Brukes som lagringsnøkkel for avkrysninger.** Endres bare når innholdet krever det. | ja |
| `r` | Henvisning, for eksempel `pbl § 12-8`. Blir lenke til Lovdata når formatet gjenkjennes (`js/core/references.js`). | nei |
| `w` | Hvorfor: kort forklaring av hva punktet gjør. | nei |
| `f` | Fallgruve. | nei |
| `ex` | Eksempel på formulering. | nei |
| `l` | Lenker: `[[tittel, https-url], …]`. Bare https. | nei |

## `DATA`

| Nøkkel | Innhold |
| --- | --- |
| `meta` | `{ versjon, oppdatert: 'YYYY-MM-DD' }`. Fagdataversjon, uavhengig av appversjonen. |
| `plantyper` | `{ id, navn, r, beskrivelse, ku?, steg: [...], innhold: [...] }`. `ku: true` betyr at plantypen alltid utløser vurdering av konsekvensutredning. |
| `plantyper[].steg` | Prosessteg med fellesfelt og `uker: [min, maks]`. Nøyaktig ett steg har `ut: 1`; der legges den lengste utredningen til. |
| `plantyper[].innhold` | Dokumenter i planforslaget, med fellesfelt. |
| `aktorer` | `{ id, navn, tips }`. Roller brukeren kan velge. |
| `alltid` | Tema som gjelder alle planer (ROS, medvirkning …), med fellesfelt. |
| `faktorer` | `{ id, gr: 'formal' \| 'sted', navn, t, risiko, uker: [min, maks], ku?, ... }`. `navn` vises som valg, `t` som utredning. |
| `kombo` | `{ if: [faktor-id, …], tekst }`. Varsel som vises når alle faktorene er valgt. |
| `refurl` | `{ 'henvisning': 'https-url' }` for henvisninger som ikke er Lovdata-paragrafer. |
| `eks` | Eksempelscenarioer: `{ navn, tekst, plan, akt, sel: [faktor-id] }`. |
| `dok` | Veiledere og eksempeldokumenter: `{ t, u, k, p?: [plantype-id] }`. Uten `p` vises dokumentet for alle plantyper. |

## `GUIDER` (Plankunnskap)

`{ id, navn, hjemmel: [henvisning], hva, nar: [tekst], innhold: [[tittel, tekst]], steg: [tekst], feil: [tekst], l: [[tittel, url]] }`

`js/core/references.js` kobler sjekklistetitler til guider med regulære uttrykk (`GK`).
Datavalideringen feiler hvis en kobling peker på en guide som ikke finnes.

## Slik legger du til

- **Et stedsforhold eller formål:** legg til i `faktorer` med unik `id`, `gr`, `navn`, `t`, `risiko` og `uker`.
  Vurder om en kombinasjon i `kombo` trengs, og om `js/engine/team.js` bør foreslå en fagrolle.
- **En plantype:** legg til i `plantyper` med steg (ett med `ut: 1`) og innhold. Legg til bemanning for
  plantypen i `js/engine/team.js`.
- **En guide:** legg til i `data/guides.js` og eventuelt et mønster i `GK` i `js/core/references.js`.

Kilden for fagstoff (lov, forskrift eller offisiell veileder) skal stå i pull requesten.
Øk `meta.versjon` og sett `meta.oppdatert` når fagstoffet endres.
