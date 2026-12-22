// Mine prosjekter: liste, prosjektdialog, arkiv, deling og import.
function renderProjectStart(project) {
  const start = projectStartInfo(project.info?.start);
  return start ? `<span class="project-start"><span class="project-start-date">Oppstart <time datetime="${esc(project.info.start)}">${start.date}</time></span><span class="project-start-relative" data-start-direction="${Math.sign(start.days)}">${start.relative}</span></span>` : '<span class="project-start project-start-empty">Oppstart ikke angitt</span>';
}
function projectStamps(project, plan) {
  return `<div class="project-stamps"><span class="project-stamp">${esc(plan?.navn || 'Plantype ikke valgt')}</span><span class="project-stamp">${esc(project.info?.type || 'Oppdragstype ikke angitt')}</span>${project.info?.status ? `<span class="badge" data-s="${esc(project.info.status)}">${esc(project.info.status)}</span>` : ''}</div>`;
}
function projectHeading(project, plan) {
  return `<h2 class="project-main-title">${esc(projectTitle(project))}</h2>${projectStamps(project, plan)}${renderProjectStart(project)}`;
}
let pid = null, projectScenario = null;
function pdialog(id, fromScenario = false) {
  projectScenario = fromScenario ? { plan: S.plan, akt: S.akt, sel: [...S.sel] } : null;
  const f = $('#pform'), p = id ? P.liste.find(x => x.id === id) : null;
  pid = p ? p.id : null;
  const info = p ? { ...p.info, navn: p.navn } : { status: 'Planlegging', start: new Date().toISOString().slice(0, 10) };
  PF.forEach(k => { f.elements[k].value = info[k] || ''; });
  if (!f.elements.status.value) f.elements.status.value = 'Planlegging';
  f.elements.plan.value = p ? p.plan || '' : projectScenario?.plan || '';
  f.elements.akt.value = p ? p.akt || '' : S.akt || '';
  $('#pdlg-e').textContent = p ? 'Prosjekt' + (p.opprettet ? ' · opprettet ' + fmtD(p.opprettet) : '') : 'Prosjekt';
  $('#pdlg-t').textContent = p ? p.navn : 'Nytt prosjekt';
  $('#psubmit .action-label').textContent = p ? 'Lagre endringer' : 'Opprett prosjekt';
  $('#psubmit').classList.toggle('icon-action', !!p);
  $('#psubmit').classList.toggle('pri', !p);
  $('#psubmit').setAttribute('aria-label', p ? 'Lagre endringer' : 'Opprett prosjekt');
  $('#psubmit').title = p ? 'Lagre endringer' : 'Opprett prosjekt';
  $('#psubmit svg').innerHTML = p ? '<path d="M4 3h12l4 4v14H4zM8 3v6h8V3M8 21v-7h8v7"/>' : '<path d="M12 5v14M5 12h14"/>';
  $('#pslett').hidden = !p;
  $('#share-project').hidden = !p;
  $('#project-sharing-note').hidden = !p;
  $('#popne').hidden = !p || isClosed(p);
  $('#preopen').hidden = !isClosed(p);
  $('#parchive').hidden = !isClosed(p) || !!p?.arkivert;
  $('#prestore').hidden = !p?.arkivert;
  $('#pfeil').hidden = true;
  const summary = $('#scenario-project-summary');
  summary.hidden = !projectScenario;
  summary.textContent = projectScenario ? 'Scenarioet følger med: ' + [D.plantyper.find(x => x.id === projectScenario.plan)?.navn, D.aktorer.find(x => x.id === projectScenario.akt)?.navn, ...D.faktorer.filter(x => projectScenario.sel.includes(x.id)).map(x => x.navn)].filter(Boolean).join(' · ') : '';
  $('#pdlg').showModal();
  f.elements.navn.focus();
}
function psubmit(e) {
  e.preventDefault();
  const f = e.target, bad = [...f.elements].find(x => x.willValidate && !x.checkValidity());
  if (bad || !f.elements.navn.value.trim()) {
    const el = bad || f.elements.navn;
    $('#pfeil').textContent = el.name === 'navn' ? 'Prosjektnavn må fylles ut.' : 'Sjekk feltet «' + el.closest('label').firstChild.textContent.trim() + '».';
    $('#pfeil').hidden = false; el.focus(); return;
  }
  if (pid && !P.liste.some(x => x.id === pid)) {
    $('#pfeil').textContent = 'Prosjektet er slettet i et annet vindu.'; $('#pfeil').hidden = false; return;
  }
  psave();
  if (e.submitter?.id === 'preopen') f.elements.status.value = 'Pågår';
  if (e.submitter?.id === 'parchive') f.elements.status.value = 'Avsluttet';
  const info = Object.fromEntries(PF.map(k => [k, f.elements[k].value.trim()]));
  const navn = info.navn; delete info.navn;
  const plan = f.elements.plan.value || null, akt = f.elements.akt.value || null;
  if (pid) {
    Object.assign(P.liste.find(x => x.id === pid), { navn, info, plan, akt, endret: new Date().toISOString() });
    const saved = P.liste.find(x => x.id === pid);
    if (e.submitter?.id === 'parchive') { saved.arkivert = true; saved.arkivertDato = new Date().toISOString(); }
    if (e.submitter?.id === 'prestore' || info.status !== 'Avsluttet') { saved.arkivert = false; delete saved.arkivertDato; }
    if (pid === P.aktiv) { S.plan = plan; S.akt = akt; }
    if (info.status === 'Avsluttet' && pid === P.aktiv) P.aktiv = null;
    toast(e.submitter?.id === 'parchive' ? 'Prosjektet er flyttet til arkivet.' : e.submitter?.id === 'prestore' ? 'Prosjektet er hentet fra arkivet og er fortsatt avsluttet.' : e.submitter?.id === 'preopen' ? 'Prosjektet er gjenåpnet.' : info.status === 'Avsluttet' ? 'Prosjektet er avsluttet og inaktivt.' : 'Endringene er lagret.');
  } else {
    const p = Object.assign(nytt(navn), { info, plan, akt, sel: projectScenario ? [...projectScenario.sel] : [] });
    P.liste.push(p); pid = p.id;
    psave();
    if (!isClosed(p)) P.aktiv = pid;
    toast(isClosed(p) ? `«${navn}» er opprettet som avsluttet prosjekt.` : `«${navn}» er opprettet og satt som aktivt prosjekt.`);
  }
  $('#pdlg').close();
  const open = ['popne', 'preopen'].includes(e.submitter?.id) && info.status !== 'Avsluttet';
  popen(open ? pid : P.aktiv);
  if (open) location.hash = 'veileder';
  else renderProj();
}
function pslett() {
  const ix = P.liste.findIndex(x => x.id === pid), p = P.liste[ix], varAktiv = pid === P.aktiv;
  P.liste.splice(ix, 1);
  $('#pdlg').close();
  popen(varAktiv ? null : P.aktiv);
  renderProj();
  toast(`«${p.navn}» er slettet.`, () => {
    P.liste.splice(Math.min(ix, P.liste.length), 0, p);
    popen(varAktiv ? p.id : P.aktiv);
    renderProj();
  });
}
let projectArchiveView = false;
// Neste steg, vedtak ca. og frist på prosjektkortet.
function renderOutlook(o) {
  if (!o) return '';
  if (o.allDone) return '<span class="pc-outlook"><span class="pc-next">Alle prosessteg fullført</span></span>';
  const badge = o.deadline === 'urealistisk' ? `<span class="pc-deadline" data-status="urealistisk">Ønsket vedtak ikke realistisk</span>`
    : o.deadline === 'stramt' ? '<span class="pc-deadline" data-status="stramt">Stramt mot ønsket vedtak</span>' : '';
  return `<span class="pc-outlook"><span class="pc-next">Neste: <b>${checklistTitle(o.next)}</b> <small>(steg ${o.position.number} av ${o.position.of})</small></span><span class="pc-when">Vedtak ca. ${fmtMonthRange(o.forecast)}</span>${badge}</span>`;
}
// Kommende datoer på tvers av prosjektene.
let upcomingAll = false;
const UPCOMING_LIMIT = 3;
function renderUpcoming() {
  const box = $('#upcoming'), items = DeadlineEngine.collect(D, P.liste, todayIso());
  box.hidden = projectArchiveView || !items.length;
  if (box.hidden) { box.innerHTML = ''; return; }
  const shown = upcomingAll ? items : items.slice(0, UPCOMING_LIMIT);
  box.innerHTML = `<div class="upcoming-head"><h3 id="upcoming-title">Kommende datoer</h3><button type="button" class="link" data-upcoming="ics">Last ned til kalender</button></div><ol>` + shown.map(i =>
    `<li${i.days < 0 ? ' class="is-past"' : i.days <= 7 ? ' class="is-soon"' : ''}><button type="button" data-upcoming-project="${esc(i.id)}" data-upcoming-key="${esc(i.key)}"><span class="up-date"><time datetime="${i.dato}">${fmtDay(i.dato)}</time><small>${DeadlineEngine.relative(i.days)}</small></span><span class="up-text"><b>${esc(checklistTitle(i.title))}</b><small>${esc(i.project)}${i.tekst ? ' · ' + esc(i.tekst) : ''}${i.days < 0 && i.key !== 'vedtak' ? ' · ikke krysset av' : ''}</small></span></button></li>`).join('') + '</ol>' +
    (items.length > UPCOMING_LIMIT ? `<button type="button" class="link upcoming-more" data-upcoming="toggle" aria-expanded="${upcomingAll}">${upcomingAll ? 'Vis færre' : `Vis alle ${items.length}`}</button>` : '');
}
function downloadCalendar() {
  const items = DeadlineEngine.collect(D, P.liste, todayIso()).filter(i => i.days >= 0);
  if (!items.length) { toast('Alle datoene har passert, så det er ingenting å legge i kalenderen.'); return; }
  const url = URL.createObjectURL(new Blob([DeadlineEngine.toIcs(items)], { type: 'text/calendar' })), link = document.createElement('a');
  link.href = url; link.download = `Arealplan datoer ${todayIso()}.ics`; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`${items.length === 1 ? '1 dato' : items.length + ' datoer'} er lastet ned. Åpne filen for å legge dem i kalenderen.`);
}
function openProject(id) {
  const project = P.liste.find(p => p.id === id);
  if (!project) return;
  if (isClosed(project) || project.arkivert) { pdialog(id); return; }
  psave(); popen(id); location.hash = 'veileder';
  if (mobileLayout.matches) requestAnimationFrame(() => openMobilePage(1));
}
function renderProj() {
  if (!P) return;
  const q = $('#psok').value.trim().toLowerCase(), s = $('#psort').value;
  const hay = p => [p.navn, ...Object.values(p.info || {})].join(' ').toLowerCase();
  const visible = P.liste.filter(p => !!p.arkivert === projectArchiveView);
  const today = todayIso(), outlooks = new Map(visible.map(p => [p.id, OutlookEngine.outlook(D, p, today)]));
  const list = visible.filter(p => !q || hay(p).includes(q)).sort((a, b) =>
    s === 'frist' ? OutlookEngine.compareUrgency(a, b, outlooks) :
    s === 'navn' ? a.navn.localeCompare(b.navn, 'nb') :
    s === 'nr' ? ((a.info || {}).nr || '\uffff').localeCompare((b.info || {}).nr || '\uffff', 'nb', { numeric: true }) :
    (b.endret || '').localeCompare(a.endret || ''));
  $('#pantall').textContent = projectArchiveView ? visible.length + ' arkiverte prosjekter' : visible.length === 1 ? '1 prosjekt' : visible.length + ' prosjekter';
  $('#projects-count').textContent = P.liste.filter(p => !p.arkivert).length;
  $('#archive-count').textContent = P.liste.filter(p => p.arkivert).length;
  $('#view-projects').setAttribute('aria-pressed', !projectArchiveView);
  $('#view-archive').setAttribute('aria-pressed', projectArchiveView);
  $('#archive-completed').hidden = projectArchiveView || !P.liste.some(p => isClosed(p) && !p.arkivert);
  const ny = '<button class="pcard pnew project-action-card" data-ny="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Opprett nytt prosjekt</span><span class="short-label" aria-hidden="true">Nytt prosjekt</span><small>Start et nytt planarbeid</small></button><button class="pcard pwizard project-action-card" type="button" data-wizard="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M15 5h4v4M5 9V5M3 7h4M9 19H5M7 17v4"/></svg><span>Nytt prosjekt med veiviser</span><span class="short-label" aria-hidden="true">Veiviser</span><small>Svar på fire korte spørsmål</small></button><button id="import-project" class="pcard pimport project-action-card" type="button" data-import="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/></svg><span>Importer prosjekt</span><span class="short-label" aria-hidden="true">Importer</span><small>Åpne en delt prosjektfil</small></button>';
  $('#plist').innerHTML = (projectArchiveView ? '' : visible.length ? `<div class="project-actions">${ny}</div>` : ny) + (list.length ? list.map(p => {
    const i = p.info || {}, pl = D.plantyper.find(x => x.id === p.plan), n = Object.keys(p.d || {}).length;
    const meta = [i.oppdragsgiver, i.kommune].filter(Boolean).map(esc).join(' · ');
    return `<article class="pcard${p.id === P.aktiv && !isClosed(p) ? ' on' : ''}" data-pid="${esc(p.id)}" data-project-status="${esc(i.status || '')}">` +
      `<span class="pc-top"><span>Prosjektnr: ${i.nr ? esc(i.nr) : 'Ikke angitt'}</span>${p.id === P.aktiv && !isClosed(p) ? '<span class="pc-akt">Aktiv</span>' : isClosed(p) ? '<span class="pc-inactive">Inaktiv</span>' : ''}</span>` +
      `${isClosed(p) || p.arkivert ? `<span class="pc-navn">${esc(p.navn)}</span>` : `<a class="pc-navn pc-title-link" href="#veileder" aria-label="Åpne ${esc(p.navn)} i veilederen">${esc(p.navn)}</a>`}${projectStamps(p, pl)}` +
      `<span class="pc-meta">${meta || 'Ingen oppdragsgiver registrert'}</span>` +
      `${renderProjectStart(p)}${renderOutlook(outlooks.get(p.id))}<span class="pc-foot"><span>${outlooks.get(p.id) ? `${outlooks.get(p.id).checked} av ${outlooks.get(p.id).total} punkter` : n ? `${n} avkrysset` : 'Ingen avkrysninger'}</span><span>${p.endret ? 'Endret ' + fmtD(p.endret) : ''}</span></span><span class="pc-card-actions"><button type="button" data-card-action="edit" aria-label="Rediger ${esc(p.navn)}" title="Rediger prosjekt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z"/></svg></button><button type="button" data-card-action="share" aria-label="Del ${esc(p.navn)}" title="Del prosjekt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-4 4 4-4 4 4M5 13v7h14v-7"/></svg></button></span></article>`;
  }).join('') : `<p class="pempty">${q ? 'Ingen prosjekter samsvarer med søket.' : projectArchiveView ? 'Arkivet er tomt. Avsluttede prosjekter kan arkiveres fra prosjektvinduet eller med «Arkiver alle avsluttede».' : 'Du har ingen prosjekter her ennå. Opprett et prosjekt for å lagre scenario, avkrysninger og prosjektdetaljer.'}</p>`);
  renderUpcoming();
  renderBackup();
  requestPersistentStorage();
}
let pendingProjectShare = null;
function shareProject(projectId = null) {
  const saved = P.liste.find(project => project.id === (projectId || pid));
  if (!saved) return;
  const form = $('#pform');
  if (!projectId && (!form.reportValidity() || !form.elements.navn.value.trim())) return;
  psave();
  const info = projectId ? {...saved.info} : Object.fromEntries(PF.filter(key => key !== 'navn').map(key => [key, form.elements[key].value.trim()]));
  const project = projectId ? {...saved,info} : {...saved, navn:form.elements.navn.value.trim(), info, plan:form.elements.plan.value || null, akt:form.elements.akt.value || null};
  if (project.info.status !== 'Avsluttet') { project.arkivert = false; delete project.arkivertDato; }
  const payload = projectFilePayload(project);
  const filename = (projectTitle(project).replace(/[^a-zA-Z0-9æøåÆØÅ._ -]/g, '').slice(0,100) || 'prosjekt') + '.arealplan.json';
  const file = new File([JSON.stringify(payload,null,2)], filename, {type:'application/json'});
  pendingProjectShare = {file, project};
  $('#share-filename').textContent = filename;
  $('#email-fallback').hidden = true;
  $('#share-options').hidden = false;
  $('#share-choice').showModal();
}
function downloadProjectCopy() {
  if (!pendingProjectShare) return;
  const {file} = pendingProjectShare;
  const url = URL.createObjectURL(file), link = document.createElement('a');
  link.href = url; link.download = file.name; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function showProjectEmailFallback() {
  if (!pendingProjectShare) return;
  const {project,file} = pendingProjectShare;
  $('#share-options').hidden = true;
  $('#email-fallback').hidden = false;
  const subject = 'Arealplan – ' + projectTitle(project);
  const body = 'Hei!\n\nHer er en kopi av prosjektet «' + project.navn + '».\n\nLEGG VED FILEN: ' + file.name + '\n\nMottaker: Åpne Arealplan → Mine prosjekter → Importer prosjekt, og velg JSON-filen. Endringer i kopiene synkroniseres ikke.\n';
  $('#compose-project-email').href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  $('#email-fallback-download').focus();
}
async function emailProjectCopy() {
  if (!pendingProjectShare) return;
  const {file,project} = pendingProjectShare;
  const button = $('#email-project');
  button.disabled = true;
  try {
    if (!navigator.share || !navigator.canShare?.({files:[file]})) { showProjectEmailFallback(); return; }
    // Kalles direkte fra brukerens trykk, slik mobilnettlesere krever.
    await navigator.share({files:[file],title:projectTitle(project),text:'Importer vedlagte JSON-fil i Arealplan → Mine prosjekter → Importer prosjekt.'});
    $('#share-choice').close();
    toast('Prosjektfilen er overlevert til delingsmenyen.');
  } catch (error) {
    if (error.name !== 'AbortError') showProjectEmailFallback();
  } finally { button.disabled = false; }
}

async function importProjectFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 20 * 1024 * 1024) throw new Error('Filen er for stor. Maksimal størrelse er 20 MB.');
    const projects = parseBackupFile(JSON.parse(await file.text()), D, P.liste.map(p => p.navn));
    psave();
    P.liste.push(...projects);
    try { localStorage.setItem(PK,JSON.stringify(P)); }
    catch (error) { P.liste.splice(P.liste.length - projects.length); throw new Error('Det er ikke plass til prosjektene i lokal lagring.'); }
    projectArchiveView = projects.length === 1 && projects[0].arkivert;
    $('#psok').value = '';
    renderProj();
    requestPersistentStorage();
    toast(projects.length === 1 ? '«' + projects[0].navn + '» er importert som en ny kopi.' : `${projects.length} prosjekter er gjenopprettet som nye kopier.`);
  } catch (error) { toast(error instanceof SyntaxError ? 'Filen inneholder ikke gyldige prosjektdata.' : error.message); }
}

// Sikkerhetskopi: alle prosjekter i én fil, påminnelse og varig lagring.
const lastBackup = () => { try { return localStorage.getItem(BACKUP_KEY); } catch (e) { return null; } };
let storagePersisted = null, persistAsked = false;
async function requestPersistentStorage() {
  if (persistAsked || !navigator.storage?.persist || !P?.liste.length) return;
  persistAsked = true;
  try { storagePersisted = (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) { storagePersisted = null; }
  renderBackup();
}
function renderBackup() {
  if (!P || !$('#backup-status')) return;
  const last = lastBackup(), st = backupStatus(P.liste, last);
  const when = last ? `Sist sikkerhetskopiert ${fmtD(last)}.` : 'Ingen sikkerhetskopi er tatt ennå.';
  const persist = storagePersisted === true ? ' Nettleseren har lovet å ikke slette dataene automatisk.' : '';
  $('#backup-status').textContent = `Prosjektene lagres bare i denne nettleseren og forsvinner hvis nettleserdata slettes. ${when}${persist}`;
  $('#backup-download').disabled = !P.liste.length;
  const r = $('#backup-reminder');
  r.hidden = !st.due;
  if (st.due) r.innerHTML = `${last ? `${st.changed === 1 ? '1 prosjekt er' : st.changed + ' prosjekter er'} endret siden siste sikkerhetskopi ${fmtD(last)}.` : 'Du har ikke tatt sikkerhetskopi av prosjektene dine ennå.'} <button type="button" class="link" data-backup-now>Last ned sikkerhetskopi</button>`;
}
function downloadBackup() {
  psave();
  const payload = backupPayload(P.liste);
  const file = new File([JSON.stringify(payload, null, 2)], `Arealplan sikkerhetskopi ${todayIso()}.arealplan-backup.json`, { type: 'application/json' });
  const url = URL.createObjectURL(file), link = document.createElement('a');
  link.href = url; link.download = file.name; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  try { localStorage.setItem(BACKUP_KEY, payload.exportedAt); } catch (e) {}
  renderBackup();
  toast(`Sikkerhetskopi med ${P.liste.length === 1 ? '1 prosjekt' : P.liste.length + ' prosjekter'} er lastet ned. Ta vare på filen et trygt sted.`);
}

function initProj() {
  pload();
  initProjectPicker();
  const f = $('#pform');
  f.elements.plan.innerHTML = '<option value="">Ikke valgt</option>' + D.plantyper.map(p => `<option value="${p.id}">${p.navn}</option>`).join('');
  f.elements.akt.innerHTML = '<option value="">Ikke valgt</option>' + D.aktorer.map(a => `<option value="${a.id}">${a.navn}</option>`).join('');
  f.onsubmit = psubmit;
  $('#pdlg-x').onclick = $('#pdlg-avbryt').onclick = () => $('#pdlg').close();
  $('#pdlg').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
  $('#pslett').onclick = pslett;
  $('#share-project').onclick = () => shareProject();
  $('#download-project').onclick = () => { downloadProjectCopy(); $('#share-choice').close(); };
  $('#email-project').onclick = emailProjectCopy;
  $('#email-fallback-download').onclick = () => { downloadProjectCopy(); $('#email-download-status').textContent = 'Nedlastingen er startet. Åpne e-posten og legg ved prosjektfilen før du sender.'; };
  $('#share-choice-close').onclick = () => $('#share-choice').close();
  $('#share-choice').addEventListener('close', () => { pendingProjectShare = null; $('#email-download-status').textContent = ''; });
  $('#project-file').onchange = importProjectFile;
  $('#backup-download').onclick = downloadBackup;
  $('#backup-restore').onclick = () => $('#project-file').click();
  $('#backup-reminder').onclick = e => { if (e.target.closest('[data-backup-now]')) downloadBackup(); };
  requestPersistentStorage();
  $('#save-scenario').onclick = () => pdialog(null, true);
  $('#pvelg').onchange = e => { psave(); popen(e.target.value); };
  $('#plist').onclick = e => {
    const b = e.target.closest('.pcard'); if (!b) return;
    if (b.dataset.import) { $('#project-file').click(); return; }
    if (b.dataset.ny) { pdialog(null); return; }
    if (b.dataset.wizard) { openOnboarding(); return; }
    const project = P.liste.find(item => item.id === b.dataset.pid);
    if (!project) return;
    const action = e.target.closest('[data-card-action]');
    if (action?.dataset.cardAction === 'share') { shareProject(project.id); return; }
    if (action?.dataset.cardAction === 'edit' || isClosed(project) || project.arkivert) { pdialog(project.id); return; }
    e.preventDefault();
    openProject(project.id);
  };
  $('#upcoming').onclick = e => {
    const act = e.target.closest('[data-upcoming]')?.dataset.upcoming;
    if (act === 'ics') { downloadCalendar(); return; }
    if (act === 'toggle') { upcomingAll = !upcomingAll; renderUpcoming(); $('#upcoming .upcoming-more')?.focus(); return; }
    const row = e.target.closest('[data-upcoming-project]');
    if (!row) return;
    openProject(row.dataset.upcomingProject);
    if (row.dataset.upcomingKey !== 'vedtak') showChecklistItem(row.dataset.upcomingKey);
  };
  $('#view-projects').onclick = () => { projectArchiveView = false; renderProj(); };
  $('#view-archive').onclick = () => { projectArchiveView = true; renderProj(); };
  $('#archive-completed').onclick = () => {
    const projects = P.liste.filter(p => isClosed(p) && !p.arkivert);
    const archivedAt = new Date().toISOString();
    projects.forEach(p => { p.arkivert = true; p.arkivertDato = archivedAt; });
    psave(); renderProj();
    toast(projects.length + ' prosjekter er arkivert.', () => {
      projects.forEach(p => { const saved = P.liste.find(x => x.id === p.id); if (saved?.arkivertDato === archivedAt) { saved.arkivert = false; delete saved.arkivertDato; } });
      psave(); renderProj();
    });
  };
  $('#psok').oninput = $('#psort').onchange = renderProj;
  popen(P.aktiv);
}
