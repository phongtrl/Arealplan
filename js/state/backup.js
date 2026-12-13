// Sikkerhetskopi av alle prosjekter til én fil, og gjenoppretting fra den.
// Uten DOM (tests/backup.test.cjs). Bruker samme validering som delte prosjektfiler.
const BACKUP_FORMAT = 'arealplan-backup';
const BACKUP_KEY = 'a101:sikkerhetskopi';
const BACKUP_REMIND_DAYS = 14;

function backupPayload(projects, now = new Date()) {
  return { format: BACKUP_FORMAT, version: 1, exportedAt: now.toISOString(), projects: projects.map(p => JSON.parse(JSON.stringify(p))) };
}

// Godtar både en sikkerhetskopi og en enkelt delt prosjektfil. Gir en liste nye prosjekter.
function parseBackupFile(payload, data, existingNames = []) {
  if (payload?.format === PROJECT_FILE_FORMAT) return [parseProjectFile(payload, data, existingNames)];
  if (payload?.format !== BACKUP_FORMAT || payload.version !== 1 || !Array.isArray(payload.projects) || payload.projects.length > 500) {
    throw new Error('Filen er ikke en gyldig sikkerhetskopi eller prosjektfil fra Arealplan.');
  }
  const names = [...existingNames], out = [];
  payload.projects.forEach(project => {
    const parsed = parseProjectFile({ format: PROJECT_FILE_FORMAT, version: project?.economy ? 2 : 1, project }, data, names);
    // Flere prosjekter med samme navn: nummerer til navnet er unikt.
    for (let n = 2; names.includes(parsed.navn); n++) parsed.navn = parsed.navn.replace(/ \(\d+\)$/, '').slice(0, 112) + ` (${n})`;
    names.push(parsed.navn);
    out.push(parsed);
  });
  return out;
}

// Om brukeren bør minnes på å ta sikkerhetskopi: når noe er endret siden siste kopi,
// og siste kopi er eldre enn BACKUP_REMIND_DAYS dager (eller aldri er tatt).
function backupStatus(projects, lastBackup, now = new Date()) {
  const changed = projects.filter(p => !lastBackup || (p.endret || p.opprettet || '') > lastBackup);
  const age = lastBackup ? Math.floor((now - Date.parse(lastBackup)) / 86400000) : null;
  return { changed: changed.length, age, due: changed.length > 0 && (age === null || age >= BACKUP_REMIND_DAYS) };
}
