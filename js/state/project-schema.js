// Prosjektfeltene i prosjektdialogen (#pform i index.html).
// Skjemaet brukes til å validere importerte prosjektfiler. Hold det i takt med index.html:
// tests/project-schema.test.cjs feiler hvis maxlength, valg eller datofelt ikke stemmer.
const PROJECT_STATUSES = ['Tilbud', 'Planlegging', 'Pågår', 'På vent', 'Avsluttet'];
const PROJECT_TYPES = ['', 'Utarbeide planforslag', 'Konsekvensutredning', 'Fagutredning', 'Mulighetsstudie', 'Kvalitetssikring / rådgivning', 'Saksbehandling', 'Annet'];
const PROJECT_FIELDS = [
  { key: 'navn', max: 120, required: true },
  { key: 'nr', max: 40 },
  { key: 'status', options: PROJECT_STATUSES },
  { key: 'type', options: PROJECT_TYPES },
  { key: 'oppdragsgiver', max: 120 },
  { key: 'kontakt', max: 80 },
  { key: 'epost', max: 120 },
  { key: 'tlf', max: 30 },
  { key: 'leder', max: 80 },
  { key: 'saksbeh', max: 80 },
  { key: 'kommune', max: 60 },
  { key: 'planid', max: 40 },
  { key: 'gbnr', max: 80 },
  { key: 'sted', max: 120 },
  { key: 'start', date: true },
  { key: 'vedtak', date: true },
  { key: 'notat', max: 2000 }
];
const PF = PROJECT_FIELDS.map(field => field.key);
