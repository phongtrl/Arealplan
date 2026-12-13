// Delte prosjektfiler (*.arealplan.json). Format 1 er uten økonomi, format 2 har økonomi.
// parseProjectFile er uten DOM og testes i tests/project-file.test.cjs.
const PROJECT_FILE_FORMAT = 'arealplan-project';

function parseProjectFile(payload, data, existingNames = []) {
  const invalid = () => { throw new Error('Filen er ikke en gyldig Arealplan-prosjektfil.'); };
  if (!payload || payload.format !== PROJECT_FILE_FORMAT || ![1, 2].includes(payload.version)) invalid();
  const raw = payload.project;
  if (!raw || typeof raw.navn !== 'string' || !raw.navn.trim() || raw.navn.length > 120) invalid();
  if (raw.plan !== null && !data.plantyper.some(p => p.id === raw.plan)) invalid();
  if (raw.akt !== null && !data.aktorer.some(a => a.id === raw.akt)) invalid();
  if (!Array.isArray(raw.sel) || raw.sel.length > 100 || raw.sel.some(id => !data.faktorer.some(f => f.id === id))) invalid();
  if (!raw.info || typeof raw.info !== 'object' || Array.isArray(raw.info)) invalid();
  const info = {};
  PROJECT_FIELDS.filter(field => field.key !== 'navn').forEach(field => {
    const value = raw.info[field.key] ?? '';
    if (typeof value !== 'string' || value.length > (field.max || 2000)) invalid();
    if (field.options && value && !field.options.includes(value)) invalid();
    if (field.date && value && !projectStartInfo(value)) invalid();
    info[field.key] = value;
  });
  if (raw.arkivert && info.status !== 'Avsluttet') invalid();
  if (!raw.d || typeof raw.d !== 'object' || Array.isArray(raw.d) || Object.keys(raw.d).length > 1000) invalid();
  const allowed = AdviceEngine.checklistKeys(data);
  const done = Object.fromEntries(Object.entries(raw.d).filter(([key, value]) => allowed.has(key) && (value === 1 || value === true)).map(([key]) => [key, 1]));
  const project = { ...nytt(raw.navn.trim()), info, plan: raw.plan, akt: raw.akt, sel: [...new Set(raw.sel)], d: done, arkivert: !!raw.arkivert };
  const notes = cleanNotes(raw.notes, allowed);
  if (Object.keys(notes).length) project.notes = notes;
  if (payload.version === 2 && !raw.economy) invalid();
  if (raw.economy !== undefined) project.economy = window.EconomyModel.validate(raw.economy);
  ['opprettet', 'endret', 't'].forEach(key => { if (typeof raw[key] === 'string' && raw[key].length <= 40 && Number.isFinite(Date.parse(raw[key]))) project[key] = raw[key]; });
  if (project.arkivert) project.arkivertDato = new Date().toISOString();
  if (existingNames.includes(project.navn)) project.navn = project.navn.slice(0, 109) + ' (importert)';
  return project;
}

function projectFilePayload(project) {
  return { format: PROJECT_FILE_FORMAT, version: project.economy ? 2 : 1, exportedAt: new Date().toISOString(), project };
}

const readSharedProject = payload => parseProjectFile(payload, D, P.liste.map(p => p.navn));
