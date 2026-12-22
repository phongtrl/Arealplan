// Nyeste versjon først. Appversjon og fagdataversjon vedlikeholdes separat.
window.APP_RELEASES = [
  {
    version: '1.14.0',
    title: 'Kommende datoer og tryggere lagring',
    description: 'Datoene du setter på sjekklisten samles på ett sted, og appen passer bedre på det du har lagret.',
    changes: [
      'Mine prosjekter viser kommende datoer fra alle åpne prosjekter: datoer på sjekklistepunkter og ønsket vedtak. Trykk på en dato for å gå rett til punktet.',
      'Last ned datoene som en kalenderfil og åpne den i Outlook, Google Kalender eller Apple Kalender.',
      'Neste steg i veilederen viser også nærmeste dato i prosjektet.',
      'Har du appen åpen i flere vinduer, tar de nå inn endringer fra hverandre. Tidligere kunne det ene vinduet skrive over avkryssinger fra det andre.',
      'Appen sier fra hvis endringene ikke kan lagres i nettleseren.',
      'Du kan angre når du nullstiller avkryssinger, merker et steg som fullført eller fyller ut et prosjekt med et eksempel.',
      'På mobil åpnes veiledningen med en gang når du har et aktivt prosjekt eller åpner en delt lenke.',
      'Prosjektene dine står øverst i Mine prosjekter, og kortene viser hvor mange punkter som er fullført.',
      'Søket finner også egne prosjekter og notater.',
      'Overskriftene i veiledningen har nå samme skrift på alle enheter.'
    ]
  },
  {
    version: '1.13.3',
    title: 'Roligere topplinje',
    description: 'Søk og bytte mellom lys og mørk modus er nå rene ikoner på samme linje.',
    changes: [
      'Søkeikonet står på linje med ikonet for lys og mørk modus.',
      'Ikonene for søk og lys/mørk modus har ikke lenger omriss når du holder musepekeren over dem. Tastaturbrukere ser fortsatt hvor fokus er.'
    ]
  },
  {
    version: '1.13.2',
    title: 'Oppdatert lenke til KU-veilederen',
    description: 'Lenkene til departementets veileder om konsekvensutredninger peker nå til gjeldende versjon fra 2021.',
    changes: [
      'KU-veilederen fra februar 2020 er erstattet av den oppdaterte versjonen fra juni 2021 i sjekklister, dokumentlisten og Plankunnskap. Den nye versjonen inneholder i hovedsak presiseringer og rettelser.',
      'Fagdata er oppdatert til versjon 0.3. Ingen sjekklistetitler er endret, så avkrysningene dine beholdes.'
    ]
  },
  {
    version: '1.13.0',
    title: 'Notater, søk, tidslinje og dokumentutkast',
    description: 'Arbeidet med planen kan nå dokumenteres, deles og følges opp i appen.',
    changes: [
      'Skriv et kort notat og sett en dato på hvert punkt i sjekklisten, for eksempel «Varsel sendt 12.01». Notatene følger med i delte prosjektfiler og i utskriften.',
      'Kopier en lenke til scenarioet (plantype, rolle og valg) og send den til en kollega. Den som åpner lenken ser veiledningen uten at egne prosjekter endres, og kan lagre scenarioet som nytt prosjekt.',
      'Søk i hele veiledningen og Plankunnskap. Trykk / eller bruk søkeknappen øverst.',
      'Ny tidslinje viser hvert prosessteg over tid, med dagens dato og ønsket vedtak markert.',
      'Last ned utkast til varsel om oppstart, planinitiativ, ROS-tabell og disposisjon for planbeskrivelse, fylt med opplysningene fra prosjektet. Utkastene åpnes i Word og må kontrolleres før bruk.',
      'Kostnadsposter i Økonomi kan knyttes til prosessteg, og appen varsler hvis forbruket ligger klart foran fremdriften.',
      'På mobil ligger menyen nå som faner nederst på skjermen.',
      'Lang veiledning har en meny som viser hvor du er, og den nederste menyen kan rulles sidelengs.',
      'Bedre kontrast på grå tekst, og en lenke for tastaturbrukere som hopper rett til innholdet.',
      'Meld fra om feil eller utdatert fagstoff med lenken under hvert punkt og hver veileder.'
    ]
  },
  {
    version: '1.12.0',
    title: 'Prosjektoversikt og sikkerhetskopi',
    description: 'Mine prosjekter viser hva som haster, og alle prosjekter kan sikkerhetskopieres til én fil.',
    changes: [
      'Prosjektkortene viser neste steg, omtrent når vedtak kan komme, og varsler hvis ønsket vedtak er stramt eller urealistisk.',
      'Ny sortering «Haster først», som er standard.',
      'Last ned sikkerhetskopi av alle prosjekter til én fil, og gjenopprett dem fra filen eller fra en delt prosjektfil.',
      'Appen minner deg på å ta sikkerhetskopi når prosjekter er endret og det er mer enn 14 dager siden forrige.',
      'Appen ber nettleseren om varig lagring, slik at prosjektene ikke ryddes bort automatisk.'
    ]
  },
  {
    version: '1.11.0',
    title: 'Kom i gang med veiviseren',
    description: 'Nye brukere kommer i gang med fire korte spørsmål, ett om gangen.',
    changes: [
      'Første gang appen åpnes uten prosjekter, starter en veiviser: plantype, rolle, formål og stedsforhold, ett spørsmål per skjerm. Du kan hoppe over spørsmål og gå tilbake.',
      'Til slutt kan du gi prosjektet et navn. «Vis veiledningen» oppretter prosjektet og viser veiledningen for valgene dine.',
      'Veiviseren kan åpnes igjen fra «Hvordan bruke appen» og fra Mine prosjekter med «Nytt prosjekt med veiviser». Har du prosjekter fra før, vises den ikke av seg selv.'
    ]
  },
  {
    version: '1.10.0',
    title: 'Skriv ut eller lagre som PDF',
    description: 'Ta med status og plan for prosjektet som én ryddig utskrift eller PDF.',
    changes: [
      'Ny knapp «Skriv ut / lagre som PDF» i veiledningen. Den bruker nettleserens utskrift, så du kan velge skriver eller lagre som PDF.',
      'Utskriften viser prosjektnavn, oppdragsgiver, dato, neste steg, prosessteg med datoer og avkrysning, utredninger, innholdet i planforslaget og når vedtak kan komme.',
      'Meny, knapper og seksjonsmeny skjules, og lukkede deler skrives ut åpne. Utskriften er tilpasset A4 stående og er lys også når appen står i mørk modus.'
    ]
  },
  {
    version: '1.9.0',
    title: 'Neste steg og datoer',
    description: 'Veiledningen viser hva du skal gjøre nå, og når prosjektet kan nå vedtak.',
    changes: [
      'Nytt kort «Neste steg» øverst i veiledningen: hva som skal gjøres, hvorfor, fallgruver og når steget bør være ferdig. Knappen «Merk som fullført» krysser av steget.',
      'Prosesstegene har datoer, regnet fra prosjektets oppstartsdato eller fra i dag.',
      'Oversikten viser omtrent når vedtak kan komme, og oppdateres når du krysser av.',
      'Har prosjektet en ønsket vedtaksdato, sier appen om den er realistisk, stram eller urealistisk.'
    ]
  },
  {
    version: '1.8.4',
    title: 'Lys modus som standard',
    description: 'Appen starter alltid i lys modus.',
    changes: ['Appen starter i lys modus, også når enheten bruker mørk modus. Velger du mørk modus med knappen, huskes valget.']
  },
  {
    version: '1.8.3',
    title: 'Personvern ved innlogging',
    description: 'Personvernerklæringen og vilkårene beskriver innlogging med engangskode.',
    changes: ['Personvernerklæringen forklarer hva som behandles når du logger inn med engangskode, og at appen nå leveres fra Cloudflare.', 'Vilkårene sier at tilgang krever godkjenning og er personlig.']
  },
  {
    version: '1.8.2',
    title: 'Fast vindu for versjoner',
    description: 'Versjonssiden har samme faste vindu som veilederen.',
    changes: ['Toppfeltet og bunnmenyen står stille, og du ruller gjennom endringsloggen inne i vinduet.']
  },
  {
    version: '1.8.1',
    title: 'Kontakt på e-post',
    description: 'Personvernerklæringen og vilkårene har nå en e-postadresse for spørsmål.',
    changes: ['Spørsmål om personvern, vilkår og bruk av innholdet kan sendes til tranphongle@gmail.com.']
  },
  {
    version: '1.8.0',
    title: 'Personvern og vilkår',
    description: 'Egne sider som forklarer hvordan dataene dine behandles, og hvilke vilkår som gjelder.',
    changes: [
      'Ny side om personvern: prosjektene lagres bare på din enhet, og appen bruker ingen sporing.',
      'Ny side med bruksvilkår.',
      'Bunnmenyen viser hvem som har rettighetene til appen.'
    ]
  },
  {
    version: '1.7.0',
    title: 'Tydeligere veiledning',
    description: 'Veiledningen starter med en oversikt og har en meny for å hoppe mellom delene.',
    changes: [
      'Ny oversikt øverst med tid til vedtak, fremdrift, antall utredninger og varsler.',
      'En fast meny i veiledningen lar deg hoppe til Varsler, Prosess, Utredninger, Planforslag, Team, Risiko og Kilder.',
      'Anbefalt team er flyttet etter sjekklistene, slik at prosessen kommer først.',
      'Lenken til NVEs retningslinje for flom og skred bruker nå sikker forbindelse (https).'
    ]
  },
  {
    version: '1.6.4',
    title: 'Oppstartsskjerm på Android',
    description: 'Den installerte Android-appen viser logoen ved oppstart også med redusert bevegelse.',
    changes: ['Oppstartsskjermen vises uten animasjon når redusert bevegelse er aktivert.']
  },
  {
    version: '1.6.3',
    title: 'Logoanimasjon ved trykk',
    description: 'Et trykk på logoen spiller av introen også når redusert bevegelse er aktivert.',
    changes: ['Med redusert bevegelse tones logoen, Areal og plan inn etter tur. Introen spilles da bare av når du trykker på logoen.']
  },
  {
    version: '1.6.2',
    title: 'Stabil rulleposisjon',
    description: 'Et nytt trykk på den aktive siden beholder rulleposisjonen.',
    changes: ['Fjernet et lite rullehopp når du trykker på Prosjekter mens siden allerede er åpen. Det samme gjelder de andre aktive menypunktene.']
  },
  {
    version: '1.6.1',
    title: 'Roligere sidebytte',
    description: 'Sidene beholder en stabil størrelse ved navigering.',
    changes: ['Sidebytte bruker en diskret inntoning uten sideveis bevegelse.', 'Stabilisert tekststørrelse på mobil og plass til rullefelt på desktop. Vanlig manuell zoom er fortsatt tilgjengelig.']
  },
  {
    version: '1.6.0',
    title: 'Prosjektøkonomi',
    description: 'En egen side for prosjektets økonomiske rammer og ressursbruk.',
    changes: ['Sett totalramme og reserve, og planlegg kostnader som timer × sats eller fast beløp.', 'Se margin mot rammen og registrert forbruk, med tydelig varsling ved overskridelse.', 'Økonomien lagres per prosjekt, fungerer uten nett og følger med i delte prosjektfiler.']
  },
  {
    version: '1.5.10',
    title: 'Forbedret temabytte på iPhone',
    description: 'Lys og mørk modus er bedre samordnet med toppfeltet på iPhone.',
    changes: ['Fjernet eldre statusfelt-overstyringer som kunne låse utseendet ved oppstart.', 'Ensartet toppbakgrunn og dynamisk theme-color ved bytte mellom lys og mørk modus.']
  },
  {
    version: '1.5.9',
    title: 'Oppdatert presentasjon',
    description: 'Produktutviklerens satsingsområder er presisert.',
    changes: ['Presentasjonen omfatter ingeniørbransjen, produktutvikling, KI-strategier, forretningsutvikling og ledelse.']
  },
  {
    version: '1.5.8',
    title: 'Hele bunnmenyen på Android',
    description: 'Mobilvisningen tar hensyn til den synlige appflaten og navigasjonsfeltet.',
    changes: ['Panelhøyden tilpasses synlig skjermhøyde, med mer plass nederst.', 'På lave mobilskjermer kan siden rulles fremfor at bunnmenyen klippes.']
  },
  {
    version: '1.5.6',
    title: 'Tydeligere profiltitler',
    description: 'Utdanning og erfaring er tydeligere markert som seksjoner i Om Arealplan.',
    changes: ['Større, tydeligere undertitler med bedre luft og diskrete skillelinjer.', 'Samlet oppdatering av appfiler og versjonsnummer, også ved reversering. Versjonssiden har fått oppdateringskontroll.']
  },
  {
    version: '1.5.5',
    title: 'Lik logoskrift på alle enheter',
    description: 'Produktnavnet bruker samme lokalt lagrede font på mobil og desktop.',
    changes: ['Samordnet logoskrift i toppfelt, åpningsanimasjon og Om Arealplan.', 'Logoanimasjonen venter på både bilde og skrifttyper før den starter.']
  },
  {
    version: '1.5.4',
    title: 'Logisk rekkefølge på lagring',
    description: 'Lagre ligger mellom deling og Lagre og åpne.',
    changes: ['Lagre og åpne er plassert helt til høyre i prosjektvinduet.']
  },
  {
    version: '1.5.3',
    title: 'Samlede prosjekthandlinger',
    description: 'Deling er plassert sammen med lagring i prosjektvinduet.',
    changes: ['Slett og Avbryt står i egen gruppe, adskilt fra deling og lagring.']
  },
  {
    version: '1.5.2',
    title: 'Minimalistiske lagringshandlinger',
    description: 'Prosjektvinduet bruker diskrete og tilgjengelige ikonknapper.',
    changes: ['Deling og lagring vises som ikoner i eksisterende prosjekter.', 'Diskett med pil betyr lagre og åpne veilederen. Nye prosjekter beholder en tydelig Opprett-knapp.']
  },
  {
    version: '1.5.1',
    title: 'Deling direkte fra prosjektkort',
    description: 'Delingsikonet ligger nå ved siden av redigering.',
    changes: ['Åpne JSON-nedlasting eller e-post direkte fra prosjektkortet, også for avsluttede og arkiverte prosjekter.']
  },
  {
    version: '1.5.0',
    title: 'Moderne nedtrekksmenyer på desktop',
    description: 'Eksempelscenarioer, sortering og skjemavalg følger samme rolige formspråk.',
    changes: ['Egne menyer med tydelig valgt alternativ og myk åpning på desktop.', 'Tastaturstøtte, søk ved å skrive og menyer som tilpasser seg tilgjengelig plass.', 'Mobil beholder nettleserens innebygde velgere.']
  },
  {
    version: '1.4.4',
    title: 'Bedre tematilpasning på mobil',
    description: 'Appens farger er bedre samordnet med nettleser- og statusfelt.',
    changes: ['Følger systemets tema når du ikke har valgt lys eller mørk manuelt.', 'Samordnet bakgrunn, nettleserfarge og iOS-metadata allerede før første visning.', 'Mer hensyn til iPhones statusfelt og skjermkanter.']
  },
  {
    version: '1.4.3',
    title: 'Direkte tilgang fra prosjektkort',
    description: 'Prosjektkortet åpner veilederen, mens en blyant gir tilgang til redigering.',
    changes: ['Klikk på prosjektkortet for veiledning. Bruk blyantikonet for redigering.', 'Avsluttede og arkiverte prosjekter må gjenåpnes før de brukes i veilederen.']
  },
  {
    version: '1.4.2',
    title: 'Velg nedlasting eller e-post',
    description: 'Prosjektdeling gir et tydelig valg mellom JSON-nedlasting og e-post.',
    changes: ['E-post åpner enhetens delingsmeny med JSON-vedlegget når det støttes.', 'Nettlesere uten vedleggsdeling får egne trinn for nedlasting og e-postutkast med manuelt vedlegg.']
  },
  {
    version: '1.4.1',
    title: 'Import ved siden av oppretting',
    description: 'De to inngangene til et prosjekt står nå samlet i oversikten.',
    changes: ['Importer prosjekt vises som et eget kort ved siden av Opprett nytt prosjekt, med samme formspråk og et eget ikon.']
  },
  {
    version: '1.4.0',
    title: 'Del prosjekter',
    description: 'Overfør prosjektkopier til andre brukere eller egne enheter.',
    changes: ['Del prosjektfil fra prosjektvinduet, eller last den ned og send den videre.', 'Importer prosjektfiler i Mine prosjekter uten å overskrive eksisterende prosjekter.', 'Prosjektopplysninger, scenariovalg og fremdrift følger med. Kopiene synkroniseres ikke.']
  },
  {
    version: '1.3.4',
    title: 'Utfyllende produktutviklerprofil',
    description: 'Introduksjonen omtaler erfaring fra både privat og offentlig sektor, samt ledelse og entreprenørskap.',
    changes: ['Presisert erfaringsgrunnlaget i Om Arealplan.']
  },
  {
    version: '1.3.3',
    title: 'Fornyet produktpresentasjon',
    description: 'Om Arealplan har fått et renere uttrykk med produktets logo og navn.',
    changes: ['Logo og produktnavn erstatter sidetittelen i introduksjonen.', 'Produktutvikler som rolletittel og et mer oversiktlig oppsett for bakgrunn og utdanning.']
  },
  {
    version: '1.3.2',
    title: 'Tilpassede scenariovarsler',
    description: 'Gjenkjent scenario følger typografien i resten av veiledningen.',
    changes: ['Samordnet tekststørrelse, linjehøyde og lettere utheving i scenariovarslene.']
  },
  {
    version: '1.3.1',
    title: 'Mer harmonisk typografi',
    description: 'Veiledningen har fått en mer konsekvent leserytme.',
    changes: ['Samme størrelse og linjehøyde på innholdstekst i støttepaneler og sjekklister.', 'Enhetlige overskrifter i åpne/lukk-seksjonene.']
  },
  {
    version: '1.3.0',
    title: 'Ryddigere veiledning',
    description: 'Støtteinnhold kan åpnes ved behov, mens de sentrale sjekklistene forblir synlige.',
    changes: ['Åpne/lukk-seksjoner for risiko, kilder, gjenkjent scenario, team og arbeidsrekkefølge.', 'Scenariovarsler vises åpne. Valgt åpne/lukk-tilstand huskes mens du bruker siden.', 'Åpne alle og Lukk alle styrer både seksjoner og punktbeskrivelser.']
  },
  {
    version: '1.2.1',
    title: 'Nytt handlingsfelt i prosjektvinduet',
    description: 'Prosjekthandlingene har fått et renere og mer responsivt uttrykk.',
    changes: ['Tydeligere hovedhandling, diskrete ikoner og myk respons ved trykk.', 'Ryddigere gruppering og bedre plassering av knappene på mobil.']
  },
  {
    version: '1.2.0',
    title: 'Prosjektarkiv',
    description: 'Et eget arkiv holder avsluttede prosjekter adskilt fra den vanlige oversikten.',
    changes: ['Arkiver avsluttede prosjekter enkeltvis eller samlet.', 'Hent prosjekter fra arkivet eller gjenåpne dem med valg og fremdrift bevart.']
  },
  {
    version: '1.1.2',
    title: 'Tydeligere prosjektskjema',
    description: 'Prosjektskjemaet har fått et klarere visuelt hierarki.',
    changes: ['Nummererte overskriftsfelt og tydeligere skiller mellom Prosjekt, Oppdragsgiver, Ansvar, Planområde og Fremdrift.']
  },
  {
    version: '1.1.1',
    title: 'Tydeligere installasjon på iPhone',
    description: 'Installasjonsveiledningen omfatter nå både Chrome og Safari på iPhone og iPad.',
    changes: ['Oppdatert installasjonsdialog, FAQ og brukerveiledning slik at Safari ikke fremstilles som eneste alternativ.']
  },
  {
    version: '1.1.0',
    title: 'Brukerveiledning',
    description: 'En samlet introduksjon til hvordan du bruker Arealplan.',
    changes: [
      'Ny side: Hvordan bruke appen, med sju trinn fra prosjektvalg til avslutning.',
      'Forklaringer på prosjektlagring, fremdrift, teamplanlegging og Plankunnskap.',
      'Praktiske tips om installasjon, bruk uten nett og lokal lagring.'
    ]
  },
  {
    version: '1.0.0',
    title: 'Versjonsoversikt og forbedret mobilbruk',
    description: 'Første appversjon med dokumentert endringslogg. Den samler funksjonene som er utviklet frem til nå.',
    changes: [
      'Versjonsnummer i bunnmenyen og en egen oversikt over endringer.',
      'Plankunnskap med forbedret sveiping, dokumentnavigasjon og respons under fingeren.',
      'Prosjekter med status, oppstart, gjenåpning og lagring av scenariovalg og fremdrift.',
      'Scenarioavhengig veiledning og forslag til team og fagressurser.',
      'Tilpasset mobilvisning, installerbar nettapp og bruk uten nett etter første innlasting.'
    ]
  }
];
