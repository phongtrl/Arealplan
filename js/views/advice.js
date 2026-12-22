// Høyre panel: den tilpassede veiledningen, sjekklister, team og fremdrift.
const li = (i, grp) => {
  const url = i.r ? refUrl(i.r) : null;
  const ref = i.r ? (url ? `<a class="ref" href="${url}" target="_blank" rel="noopener">${i.r}</a>` : `<span class="ref">${i.r}</span>`) : '';
  const gk = GK.find(([re]) => re.test(i.t)), gg = gk && G.find(x => x.id === gk[1]);
  const lk = [...(i.l || []).map(([t, u]) => a(t, u)), ...(gg ? [`<a href="#${gg.id}">Les mer: ${gg.navn}</a>`] : [])];
  const d = (i.w ? `<p>${i.w}</p>` : '') + (i.f ? `<p class="fall"><b>Fallgruve:</b> ${i.f}</p>` : '') +
    (i.ex ? `<p class="exm"><b>Eksempel:</b> ${i.ex}</p>` : '') +
    (i.utl ? `<div class="utl"><p>Utredninger som skal inngå i planforslaget</p><ul>${i.utl.map(n => { const k = GK.find(([re]) => re.test(n)), g = k && G.find(x => x.id === k[1]); return `<li>${g ? `<a href="#${g.id}">${n}</a>` : n}</li>`; }).join('')}</ul></div>` : '') +
    (lk.length ? `<p class="lenker">${lk.join('')}</p>` : '') +
    `<p class="feedback"><a href="${feedbackMailto(checklistTitle(i.t), window.APP_BUILD?.version)}">Meld fra om feil eller utdatert råd</a></p>`;
  const key = grp + ':' + i.t;
  const note = (ST.n || {})[key];
  const noteBtn = `<button type="button" class="note-btn${note ? ' has-note' : ''}" data-note="${esc(key)}" aria-label="${note ? 'Endre notat' : 'Legg til notat'}: ${esc(checklistTitle(i.t))}" title="${note ? 'Endre notat' : 'Legg til notat og dato'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 17h5"/></svg></button>`;
  const noteHtml = note ? `<p class="item-note">${note.dato ? `<time datetime="${esc(note.dato)}">${fmtDay(note.dato)}</time> ` : ''}${esc(note.tekst)}</p>` : '';
  const ck = `<input type="checkbox" class="ck" data-k="${key}"${ST.d[key] ? ' checked' : ''}${i.uk ? ` data-a="${i.uk[0]}" data-b="${i.uk[1]}"` : ''} aria-label="Fullført: ${i.t}">`;
  const uk = (i.uk ? `<span class="ref">${i.uk[0]}–${i.uk[1]} uker</span>` : '') + (grp === 'steg' ? `<span class="ref step-date" data-sk="${esc(key)}"></span>` : '');
  return `<li data-item="${esc(key)}">${d ? `<details><summary>${ck}<b>${checklistTitle(i.t)}</b>${ref}${uk}${noteBtn}</summary>${d}</details>` : `<div class="row">${ck}<b>${checklistTitle(i.t)}</b>${ref}${uk}${noteBtn}</div>`}${noteHtml}</li>`;
};
const guideFoldState = new Map();
function foldedSection(title, items, key, initiallyOpen = false) {
  return items.length ? `<details class="guide-fold" id="advice-${key}" data-fold="${key}"${initiallyOpen ? ' open' : ''}><summary><span class="fold-title">${title}</span><span class="fold-count">${items.length}</span></summary><div class="fold-content"><ul>${items.join('')}</ul></div></details>` : '';
}
const sec = (h, items, tag = 'ul', cnt, id) => items.length ? `<h2${id ? ` id="advice-${id}"` : ''}>${h}${cnt ? '<span class="cnt"></span>' : ''}</h2><${tag}>${items.join('')}</${tag}>` : '';

function renderTeam(plan) {
  const team = window.recommendTeam(plan, S.sel, S.akt);
  const project = cur();
  const rows = roles => roles.map(role => `<li class="team-role"><div class="team-role-heading"><b>${esc(role.name)}</b><span class="team-count">${esc(role.count)}</span></div><p>${esc(role.task)}</p><p class="team-when"><span>Involveres</span> ${esc(role.when)}</p>${role.triggers?.length ? `<p class="team-trigger">Basert på: ${role.triggers.map(id => esc(D.faktorer.find(f => f.id === id).navn)).join(', ')}</p>` : ''}</li>`).join('');
  const context = S.akt === 'kommune' ? 'For kommunen: skill mellom rollen som planmyndighet og eventuelt eget planarbeid. Avklar saksbehandler, interne sektorer og politiske beslutningspunkter.' : S.akt === 'utbygger' ? 'For forslagsstiller: utpek en prosjekteier som godkjenner rammer og beslutninger, og avklar grensesnittet mot kommunen.' : S.akt === 'konsulent' ? 'For konsulentteamet: avklar mandat og leveranser med oppdragsgiver. Oppdragsgiver og kommunen inngår normalt ikke i bemanningen til konsulentteamet.' : 'Avklar hvem som er prosjekteier, forslagsstiller og kommunens kontaktperson før oppstart.';
  return `<details class="team-plan guide-fold" id="advice-team" data-fold="team"><summary><span class="fold-title">Anbefalt team</span><small>${team.min}–${team.max} i kjerneteamet + fagressurser</small></summary><div class="fold-content"><p class="eyebrow">Ressursplanlegging</p><div class="team-overview"><strong>${team.min}–${team.max}</strong><span>personer i kjerneteamet<br><small>+ fagressurser etter behov</small></span></div><p>${esc(team.explanation)}</p><p class="team-basis">Et planleggingsanslag basert på plantype og valgene dine, ikke et bemanningskrav. Antall gjelder personer gjennom prosjektet, ikke årsverk eller samtidig fulltidsbemanning. Avklar omfang og timebudsjett før bestilling.</p>${project?.info?.leder ? `<p class="team-leader">Registrert prosjektleder: <b>${esc(project.info.leder)}</b></p>` : ''}<details open><summary>Kjerneteam <span class="team-detail-note">roller og ansvar</span></summary><p class="team-note">Én person kan dekke flere roller ved riktig kompetanse. Kvalitetssikring bør utføres av en annen enn forfatteren. Rolleantallene skal derfor ikke summeres direkte.</p><ul class="team-roles">${rows(team.core)}</ul></details><details><summary>Fagressurser <span class="team-detail-note">${team.specialists.length} anbefalte fagroller</span></summary>${team.specialists.length ? `<p class="team-note">Kobles inn for avgrensede leveranser. Roller kan kombineres der kompetansen dekker behovet; antallene skal ikke summeres ukritisk.</p><ul class="team-roles">${rows(team.specialists)}</ul>` : '<p class="team-note">Ingen ekstra fagroller er foreslått ut fra valgene ennå. Avklar fagbehov i oppstartsmøtet; ingen valgte stedsforhold betyr ikke at området er uten risiko.</p>'}</details><details><summary>Samordning og beslutninger</summary><p class="team-note">${context}</p><ul class="team-management"><li><b>Fordel tverrgående ansvar:</b> ROS, medvirkning, barn og unge, klima og universell utforming må ha en navngitt ansvarlig i teamet. Bruk fagstøtte ved behov.</li><li><b>Før oppstart:</b> avtal ansvarlig, leveranse, timebudsjett og frist for hver fagressurs.</li><li><b>Ved milepæler:</b> følg opp fremdrift, økonomi, avhengigheter og beslutninger. Samordne fag før høring og innsending.</li></ul></details></div></details>`;
}

// Siste beregnede veiledning. Brukes av fremdriftsvisningen uten å regne alt på nytt.
let currentAdvice = null;

// Seksjonene i veiledningen, i visningsrekkefølge. Navigasjonen viser bare de som finnes.
const ADVICE_SECTIONS = [
  ['neste', 'Neste steg'], ['oversikt', 'Oversikt'], ['scenario', 'Varsler'], ['prosess', 'Prosess'], ['utredninger', 'Utredninger'],
  ['innhold', 'Planforslag'], ['utkast', 'Utkast'], ['team', 'Team'], ['risiko', 'Risiko'], ['ressurser', 'Kilder']
];

function renderOverview(advice) {
  const { total, studies, alerts, steps, longest } = advice;
  const tile = (label, value, note, id = '') => `<div class="ov-tile"${id ? ` data-ov="${id}"` : ''}><span class="ov-label">${label}</span><strong class="ov-value">${value}</strong><small class="ov-note">${note}</small></div>`;
  return `<section class="advice-overview" id="advice-oversikt" aria-label="Oversikt">` +
    `<div class="ov-tiles">` +
      tile('Vedtak ca.', '<span id="ov-when"></span>', '<span id="ov-when-note"></span>', 'when') +
      tile('Fremdrift', '<span id="ov-pct">0 %</span>', '<span id="ov-count"></span>', 'progress') +
      tile('Utredninger', String(studies.length), 'inkludert faste tema') +
      tile('Varsler', String(alerts.length), alerts.length ? 'krever avklaring tidlig' : 'ingen særskilte funnet', alerts.length ? 'warn' : '') +
    `</div>` +
    `<div class="prog"><div class="bar"><i id="pbar"></i></div><p id="ptxt"></p><button id="nullstill" class="link">Nullstill avkryssing</button></div>` +
    `<div class="tlbox"><p><b>Tidslinje per prosessteg</b> (${total[0]}–${total[1]} uker til vedtak)</p><div class="timeline" id="timeline"></div><p id="rest"></p>` +
    (longest ? `<p>Lengste utredning i dette scenarioet: <b>${esc(longest.navn)}</b> (+${longest.uker[0]}–${longest.uker[1]} uker).</p>` : '') +
    `<p>Grovt anslag. Utredningene antas å løpe parallelt, og den lengste styrer. Faktisk tid avhenger av kommunens kapasitet, kvaliteten på underlaget og eventuelle innsigelser.</p></div>` +
    `</section>`;
}

// Neste steg, datoer og ønsket vedtak. Oppdateres hver gang noe krysses av.
function currentSchedule() {
  const project = cur();
  return ScheduleEngine.build(currentAdvice, ST.d, { start: project?.info?.start, vedtak: project?.info?.vedtak, today: todayIso() });
}

// Nærmeste dato i det aktive prosjektet, satt på et sjekklistepunkt.
function renderNextDate() {
  const c = cur();
  if (!c) return '';
  const live = { ...c, plan: S.plan, akt: S.akt, sel: [...S.sel], d: ST.d, notes: ST.n || {} };
  const i = DeadlineEngine.collect(D, [live], todayIso()).find(x => x.key !== 'vedtak' && x.days >= 0);
  return i ? `<p class="next-date"><span>Neste dato</span> <b>${fmtDay(i.dato)}</b> (${DeadlineEngine.relative(i.days)}): <button type="button" class="link" data-next-date="${esc(i.key)}">${esc(checklistTitle(i.title))}</button>${i.tekst ? ` · ${esc(i.tekst)}` : ''}</p>` : '';
}

function renderNextStep(plan) {
  const sch = currentSchedule(), project = cur();
  const basis = sch.fromToday
    ? (project?.info?.start ? 'Regnet fra i dag, fordi oppstartsdatoen har passert.' : project ? 'Regnet fra i dag. Legg inn oppstartsdato på prosjektet for å regne fra den.' : 'Regnet fra i dag. Opprett et prosjekt med oppstartsdato for å regne fra den.')
    : `Regnet fra oppstart ${fmtDay(sch.anchor)}.`;
  let deadline = '';
  const d = sch.deadline;
  if (d) {
    const target = `Ønsket vedtak <b>${fmtDay(d.vedtak)}</b>`;
    deadline = d.status === 'ok' ? `<p class="deadline" data-status="ok">${target} er realistisk med dagens anslag.</p>`
      : d.status === 'stramt' ? `<p class="deadline" data-status="stramt">${target} er stramt. Det holder bare hvis de gjenstående stegene går raskt (anslag ${fmtDayRange(sch.forecast)}). Bygg inn margin, eller avklar fremdriften med kommunen tidlig.</p>`
      : `<p class="deadline" data-status="urealistisk">${target} er ikke realistisk. Selv korteste anslag gir vedtak ${fmtDay(sch.forecast[0])}, ca. ${d.shortBy} ${d.shortBy === 1 ? 'uke' : 'uker'} senere. Vurder en ny dato, eller avklar med kommunen om noe kan forkortes.</p>`;
  } else if (project && !project.info?.vedtak && !sch.allDone) {
    deadline = '<p class="deadline-hint">Legg inn ønsket vedtaksdato på prosjektet, så sier appen om den er realistisk.</p>';
  }
  if (sch.allDone) return `<p class="next-eyebrow">Neste steg</p><h3>Alle prosesstegene er fullført</h3><p>Gå gjennom utredningene og innholdet i planforslaget nedenfor hvis noe gjenstår.</p>`;
  const s = sch.next.step, url = s.r ? refUrl(s.r) : null;
  const gk = GK.find(([re]) => re.test(s.t)), gg = gk && G.find(x => x.id === gk[1]);
  return `<p class="next-eyebrow">Neste steg <span>· steg ${sch.position.number} av ${sch.position.of}</span></p>` +
    `<h3>${checklistTitle(s.t)}</h3>` +
    `<p class="next-when">Ferdig ca. <b>${fmtDayRange(sch.next.to)}</b> <span>(${s.uk[0]}–${s.uk[1]} uker)</span></p>` +
    (s.w ? `<p>${s.w}</p>` : '') +
    (s.f ? `<p class="fall"><b>Fallgruve:</b> ${s.f}</p>` : '') +
    `<div class="next-actions"><button type="button" class="next-done" data-k="${esc(sch.next.key)}">Merk som fullført</button>` +
    (url ? `<a href="${url}" target="_blank" rel="noopener">${esc(s.r)}</a>` : '') +
    (gg ? `<a href="#${gg.id}">Les mer: ${gg.navn}</a>` : '') + `</div>` +
    deadline + renderNextDate() + `<p class="next-basis">${basis}</p>`;
}

// Tidslinje: én rad per prosessteg, med korteste og lengste anslag, i dag og ønsket vedtak.
function renderTimeline(sch, vedtak) {
  if (sch.allDone) return '<p class="tl-done">Alle prosesstegene er fullført.</p>';
  const day = iso => Date.parse(iso + 'T00:00:00Z');
  const t0 = day(sch.anchor), ends = [day(sch.forecast[1]), vedtak ? day(vedtak) : 0];
  const t1 = Math.max(...ends) + 7 * 86400000, span = t1 - t0;
  const pos = iso => Math.max(0, Math.min(100, (day(iso) - t0) / span * 100));
  const months = [];
  for (let d = new Date(t0); d.getTime() <= t1; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) {
    const first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
    if (first >= t0) months.push(first);
  }
  const step = Math.max(1, Math.ceil(months.length / 8));
  const ticks = months.filter((_, i) => i % step === 0).map(t => `<span style="left:${((t - t0) / span * 100).toFixed(2)}%">${new Intl.DateTimeFormat('nb-NO', { timeZone: 'UTC', month: 'short', ...(new Date(t).getUTCMonth() === 0 || t === months[0] ? { year: '2-digit' } : {}) }).format(new Date(t))}</span>`).join('');
  const rows = sch.steps.map(s => s.done
    ? `<li class="tl-row is-done"><span class="tl-label">${checklistTitle(s.step.t)} <small>Fullført</small></span><span class="tl-track"></span></li>`
    : `<li class="tl-row"><span class="tl-label">${checklistTitle(s.step.t)} <small>${fmtDayRange([s.from[0], s.to[1]])}</small></span><span class="tl-track"><i class="tl-span" style="left:${pos(s.from[0]).toFixed(2)}%;width:${(pos(s.to[1]) - pos(s.from[0])).toFixed(2)}%"></i><i class="tl-core" style="left:${pos(s.from[0]).toFixed(2)}%;width:${Math.max(0.6, pos(s.to[0]) - pos(s.from[0])).toFixed(2)}%"></i></span></li>`).join('');
  const marks = `<i class="tl-mark tl-today" style="left:${pos(todayIso() > sch.anchor ? todayIso() : sch.anchor).toFixed(2)}%"><span>${sch.fromToday ? 'I dag' : 'Oppstart'}</span></i>` +
    (vedtak ? `<i class="tl-mark tl-target" data-status="${sch.deadline?.status || ''}" style="left:${pos(vedtak).toFixed(2)}%"><span>Ønsket vedtak</span></i>` : '');
  const grid = months.filter((_, i) => i % step === 0).map(t => `<i class="tl-grid" style="left:${((t - t0) / span * 100).toFixed(2)}%"></i>`).join('');
  return `<div class="tl-axis" aria-hidden="true">${ticks}</div><div class="tl-body"><div class="tl-marks tl-gridlayer" aria-hidden="true">${grid}</div><ol class="tl-rows">${rows}</ol><div class="tl-marks" aria-hidden="true">${marks}</div></div>` +
    `<p class="tl-legend"><i class="tl-core"></i> korteste anslag <i class="tl-span"></i> lengste anslag</p>`;
}

function updateSchedule() {
  const box = $('#advice-neste');
  if (!currentAdvice || !box) return;
  const sch = currentSchedule();
  box.innerHTML = renderNextStep(currentAdvice.plan);
  box.dataset.status = sch.deadline?.status || '';
  sch.steps.forEach(s => {
    const el = document.querySelector(`#out .step-date[data-sk="${CSS.escape(s.key)}"]`);
    if (el) el.textContent = s.done ? 'Fullført' : 'ferdig ca. ' + fmtDayRange(s.to);
  });
  const tl = $('#timeline');
  if (tl) tl.innerHTML = renderTimeline(sch, sch.deadline ? sch.deadline.vedtak : null);
  $('#ov-when').textContent = sch.forecast ? fmtMonthRange(sch.forecast) : 'Fullført';
  $('#ov-when-note').textContent = sch.forecast ? `${fmtT(sch.weeks[0], sch.weeks[1])} igjen, grovt anslag` : 'alle prosessteg er krysset av';
  const tile = document.querySelector('.ov-tile[data-ov="when"]');
  if (tile) tile.dataset.status = sch.deadline?.status || '';
}

// Utskrift: prosjektopplysninger øverst på arket. Vises bare ved utskrift (css/10-print.css).
function renderPrintHead(plan) {
  const head = PrintSheet.header(cur(), plan, todayIso());
  return `<header class="print-head" id="print-head"><p class="print-brand"><strong>Areal</strong>plan · Status og plan</p>` +
    `<dl>${head.rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}<div><dt>Utskrevet</dt><dd>${esc(fmtDay(head.printed))}</dd></div></dl></header>`;
}

// Lukkede deler åpnes mens siden skrives ut, og lukkes igjen etterpå.
let printOpened = null, printTitle = null;
function preparePrint() {
  if (printOpened || !currentAdvice || !$('#print-head')) return;
  $('#print-head').outerHTML = renderPrintHead(currentAdvice.plan);
  printOpened = [...document.querySelectorAll('#out details:not([open])')];
  printOpened.forEach(detail => { detail.open = true; });
  printTitle = document.title;
  document.title = PrintSheet.documentTitle(PrintSheet.header(cur(), currentAdvice.plan, todayIso()));
}
function finishPrint() {
  if (!printOpened) return;
  printOpened.forEach(detail => { if (detail.isConnected) detail.open = false; });
  printOpened = null;
  document.title = printTitle;
}
addEventListener('beforeprint', preparePrint);
addEventListener('afterprint', finishPrint);

// Seksjonsmenyen: viser at den kan rulles, og markerer delen du leser.
let sectionObserver = null;
function wireSectionNav() {
  const nav = document.querySelector('#out > .advice-sections');
  if (!nav) return;
  const edges = () => {
    nav.classList.toggle('more-left', nav.scrollLeft > 4);
    nav.classList.toggle('more-right', nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
  };
  nav.addEventListener('scroll', edges, { passive: true });
  new ResizeObserver(edges).observe(nav);
  edges();
  sectionObserver?.disconnect();
  if (!('IntersectionObserver' in window)) return;
  const buttons = new Map([...nav.querySelectorAll('[data-section]')].map(b => [b.dataset.section, b]));
  const visible = new Set();
  sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { const id = e.target.id.replace('advice-', ''); e.isIntersecting ? visible.add(id) : visible.delete(id); });
    const current = ADVICE_SECTIONS.map(([id]) => id).find(id => visible.has(id));
    buttons.forEach((b, id) => b.toggleAttribute('aria-current', id === current));
    const btn = buttons.get(current);
    if (btn && (btn.offsetLeft < nav.scrollLeft || btn.offsetLeft + btn.offsetWidth > nav.scrollLeft + nav.clientWidth)) nav.scrollTo({ left: btn.offsetLeft - 24, behavior: 'smooth' });
  }, { rootMargin: '-80px 0px -55% 0px' });
  buttons.forEach((_, id) => { const el = document.getElementById('advice-' + id); if (el) sectionObserver.observe(el); });
}

function renderSectionNav() {
  const present = ADVICE_SECTIONS.filter(([id]) => document.getElementById('advice-' + id));
  return `<nav class="advice-sections" aria-label="Hopp til en del av veiledningen">${present.map(([id, label]) => `<button type="button" data-section="${id}">${label}</button>`).join('')}</nav>`;
}

function renderWorkOrder(plan) {
  return `<details class="guide-fold work-order" data-fold="rekkefolge"><summary><span class="fold-title">Hva gjør du først?</span><small>Arbeidsrekkefølge og parallelle oppgaver</small></summary><div class="fold-content">
      <p>Utredninger og plandokumenter utvikles delvis parallelt. Listene nedenfor er sjekklister, ikke en fast arbeidsrekkefølge.</p>
      <ol>
        <li><b>Innhent kunnskap og innspill.</b> Start medvirkning tidlig, og avklar barn og unges interesser før løsningen låses. Medvirkning fortsetter gjennom planarbeidet.</li>
        <li><b>Avklar risiko og stedets forutsetninger.</b> Start ROS, klima- og overvannsvurderinger tidlig. Kartlegg også behov for universell utforming. Gjør relevante fagutredninger parallelt.</li>
        <li><b>Prøv ut løsninger.</b> Bruk skisser og, der det er relevant, illustrasjonsplan og snitt. Juster arealbruk, terreng, adkomst og utearealer ut fra utredninger og innspill.</li>
        <li><b>Utarbeid plankart og bestemmelser sammen.</b> Sikre nødvendige tiltak og rekkefølgekrav i de bindende plandokumentene.</li>
        <li><b>Ferdigstill og kontroller helheten.</b> ${plan.id === 'endring' ? 'Oppdater begrunnelsen og vurderingen av virkninger for endringen.' : 'Skriv planbeskrivelsen underveis, og ferdigstill den når løsningen er avklart.'} Oppdater ROS slik at den gjelder forslaget som sendes inn.</li>
      </ol>
      <p class="work-order-note"><b>Hvorfor står ROS begge steder?</b> Det er samme analyse: Den starter som utredning og oppdateres til et dokument som følger planforslaget. Avkryssingene skiller mellom gjennomført utredning og ferdig dokument i planforslaget.</p>
      <p class="work-order-note">Illustrasjoner forklarer løsningen. Bindende krav må sikres i plankart og bestemmelser. Omfanget av arbeidet tilpasses plantype og tiltak.</p>
    </div></details>`;
}

function render() {
  const out = $('#out');
  const project = cur();
  out.dataset.projectStatus = project?.info?.status || '';
  renderProjectPicker();
  const advice = currentAdvice = AdviceEngine.build(D, { plan: S.plan, akt: S.akt, sel: S.sel });
  if (!advice) { out.innerHTML = (project ? projectHeading(project, null) : '') + '<p class="hint">Velg plantype for å få råd. Legg til formål og stedsforhold for et mer treffsikkert scenario.</p>'; return; }
  const { plan: p, actor, factors, alerts, checklist, docs } = advice;
  const signal = alerts.map(x => x.kind === 'ku' ? `<li class="alert"><b>${x.text}</b><span class="ref">${x.ref}</span></li>` : `<li class="alert">${x.text}</li>`);
  const risiko = [
    ...factors.map(x => `<li><b>${x.navn}:</b> ${x.risiko}</li>`),
    ...(actor ? [`<li><b>Som ${actor.navn.toLowerCase()}:</b> ${actor.tips}</li>`] : [])
  ];
  out.innerHTML =
    renderPrintHead(p) +
    (project ? projectHeading(project, p) : `<h2>${p.navn}<span class="ref">${p.r}</span></h2>`) + `<p class="sub">${p.beskrivelse}</p>${project ? `<p class="project-plan-ref">${esc(p.r)}</p>` : ''}` +
    `<section class="next-step" id="advice-neste" aria-live="polite" aria-label="Neste steg"></section>` +
    renderOverview(advice) +
    (sharedScenarioFrom !== undefined ? `<div class="shared-banner" role="status"><p><b>Delt scenario.</b> Du ser veiledningen fra en lenke. Ingen av prosjektene dine er endret.</p><div><button type="button" data-shared="save">Lagre som prosjekt</button>${sharedScenarioFrom ? '<button type="button" data-shared="back">Tilbake til mitt prosjekt</button>' : ''}</div></div>` : '') +
    `<div class="advice-toolbar"><button id="kopier-lenke" type="button" class="link">Kopier lenke til scenarioet</button><button id="skriv-ut" type="button" class="link">Skriv ut / lagre som PDF</button><button id="alle" class="link">Åpne alle</button></div>` +
    foldedSection('Gjenkjent scenario', signal, 'scenario', true) +
    sec('Anbefalt prosess', checklist.steg.map(x => li(x, 'steg')), 'ol', 1, 'prosess') +
    renderWorkOrder(p) +
    sec('Utredninger og tema', checklist.utr.map(x => li(x, 'utr')), 'ul', 1, 'utredninger') +
    sec('Innhold i planforslaget', checklist.inn.map(x => li(x, 'inn')), 'ul', 1, 'innhold') +
    `<details class="guide-fold drafts" id="advice-utkast" data-fold="utkast"><summary><span class="fold-title">Dokumentutkast</span><small>Fylt med opplysningene fra prosjektet</small></summary><div class="fold-content"><p>Last ned et utkast som åpnes i Word eller nettleseren. Gult markerte felt fyller du ut selv. Kontroller teksten mot regelverket og kommunens krav før bruk.</p><ul class="draft-list">${DraftEngine.KINDS.map(k => `<li><button type="button" data-draft="${k.id}">${k.navn}</button><span>${k.tekst}</span></li>`).join('')}</ul>${project ? '' : '<p class="note-hint">Opprett et prosjekt for å få med navn, kommune, eiendom og kontaktpersoner.</p>'}</div></details>` +
    renderTeam(p) +
    foldedSection('Risiko og fallgruver', risiko, 'risiko') +
    foldedSection('Veiledere og eksempeldokumenter', docs.map(x => `<li><div class="row">${a(x.t, x.u)}<span class="ref">${x.k}</span></div></li>`), 'ressurser');
  $('#advice-oversikt').insertAdjacentHTML('afterend', renderSectionNav());
  wireSectionNav();
  wireToggle();
  updateProgress();
}

// Delt scenario fra lenke. undefined = ikke aktivt; ellers id-en til prosjektet som var aktivt (eller null).
let sharedScenarioFrom = undefined;
function applySharedLink() {
  const sc = parseScenarioHash(location.hash, D);
  if (!sc) return false;
  history.replaceState(null, '', location.pathname + location.search + '#veileder');
  sharedScenarioFrom = P.aktiv;
  P.aktiv = null;
  S.plan = sc.plan; S.akt = sc.akt; S.sel = new Set(sc.sel);
  ST = { d: {}, t: null, n: {} };
  mark(); render();
  return true;
}
async function copyScenarioLink() {
  const url = location.origin + location.pathname + '#' + scenarioToHash({ plan: S.plan, akt: S.akt, sel: S.sel });
  try { await navigator.clipboard.writeText(url); toast('Lenken er kopiert. Den inneholder bare valgene, ingen prosjektopplysninger.'); }
  catch (e) { toast('Kopier lenken: ' + url); }
}

// Notateditor rett under punktet.
function openNoteEditor(key) {
  document.querySelector('#out .note-editor')?.remove();
  const li = document.querySelector(`#out li[data-item="${CSS.escape(key)}"]`);
  if (!li) return;
  const note = (ST.n || {})[key] || { tekst: '', dato: '' };
  li.querySelector(':scope > .item-note')?.setAttribute('hidden', '');
  li.insertAdjacentHTML('beforeend', `<div class="note-editor" data-key="${esc(key)}"><label>Notat<textarea maxlength="${NOTE_MAX}" rows="2" placeholder="F.eks. varsel sendt, frist for innspill …">${esc(note.tekst)}</textarea></label><label>Dato<input type="date" value="${esc(note.dato)}"></label><div class="note-actions"><button type="button" data-note-action="save">Lagre notat</button>${note.tekst || note.dato ? '<button type="button" data-note-action="remove">Fjern</button>' : ''}<button type="button" data-note-action="cancel">Avbryt</button></div>${cur() ? '' : '<p class="note-hint">Notater lagres på prosjektet. Opprett et prosjekt for å ta vare på dem.</p>'}</div>`);
  li.querySelector('.note-editor textarea').focus();
}
function saveNoteEditor(action) {
  const ed = document.querySelector('#out .note-editor');
  if (!ed) return;
  const key = ed.dataset.key;
  if (action !== 'cancel') {
    ST.n = action === 'remove' ? setNote(ST.n || {}, key, '', '') : setNote(ST.n || {}, key, ed.querySelector('textarea').value, ed.querySelector('input').value);
    ST.t = new Date().toISOString(); psave(1);
  }
  const li = ed.closest('li');
  ed.remove();
  const note = (ST.n || {})[key];
  li.querySelector(':scope > .item-note')?.remove();
  if (note) li.insertAdjacentHTML('beforeend', `<p class="item-note">${note.dato ? `<time datetime="${esc(note.dato)}">${fmtDay(note.dato)}</time> ` : ''}${esc(note.tekst)}</p>`);
  const btn = li.querySelector('.note-btn');
  btn.classList.toggle('has-note', !!note);
  btn.focus();
  updateSchedule();
  if (action !== 'cancel') toast(action === 'remove' ? 'Notatet er fjernet.' : 'Notatet er lagret.');
}

function updateProgress() {
  if (!currentAdvice || !$('#pbar')) return;
  const prog = AdviceEngine.progress(currentAdvice, ST.d);
  $('#pbar').style.width = prog.pct + '%';
  $('#ptxt').textContent = `${prog.checked} av ${prog.total} punkter fullført (${prog.pct} %)` + (ST.t ? `. Sist oppdatert ${new Date(ST.t).toLocaleDateString('nb-NO')}.` : '');
  $('#ov-pct').textContent = prog.pct + ' %';
  $('#ov-count').textContent = `${prog.checked} av ${prog.total} punkter`;
  document.querySelectorAll('#out h2 .cnt').forEach(c => {
    const b = [...c.closest('h2').nextElementSibling.querySelectorAll('.ck')];
    c.textContent = `${b.filter(x => x.checked).length}/${b.length}`;
  });
  updateSchedule();
  $('#rest').textContent = prog.stepsLeft ? `Gjenstår ca. ${fmtT(prog.remaining[0], prog.remaining[1])} etter avkryssede steg.` : 'Alle prosesstegene er fullført.';
}

function wireToggle() {
  const b = $('#alle'), ds = [...document.querySelectorAll('#out details')];
  const prefix = (P.aktiv || 'scenario') + ':' + S.plan + ':';
  ds.filter(detail => detail.matches('.guide-fold')).forEach(detail => {
    // Nye scenariovarsler skal vises, selv om en tidligere varselliste var lukket.
    const key = prefix + detail.dataset.fold + (detail.dataset.fold === 'scenario' ? ':' + detail.textContent : '');
    if (guideFoldState.has(key)) detail.open = guideFoldState.get(key);
    detail.addEventListener('toggle', () => guideFoldState.set(key, detail.open));
  });
  const update = () => { b.textContent = ds.some(detail => !detail.open) ? 'Åpne alle' : 'Lukk alle'; };
  b.onclick = () => {
    const open = ds.some(detail => !detail.open);
    ds.forEach(detail => { detail.open = open; });
    update();
  };
  ds.forEach(detail => detail.addEventListener('toggle', update));
  update();
}
$('#out').addEventListener('change', e => {
  const c = e.target.closest('.ck'); if (!c) return;
  if (c.checked) ST.d[c.dataset.k] = 1; else delete ST.d[c.dataset.k];
  ST.t = new Date().toISOString(); psave(1); updateProgress();
});
$('#out').addEventListener('click', e => {
  if (e.target.id === 'nullstill') {
    const before = { id: P.aktiv, plan: S.plan, d: ST.d, t: ST.t }, n = Object.keys(before.d).length;
    if (!n) return;
    ST = { d: {}, t: null, n: ST.n || {} }; psave(1); render();
    toast(n === 1 ? '1 avkryssing er fjernet.' : `${n} avkryssinger er fjernet.`, () => {
      if (P.aktiv !== before.id) popen(before.id);
      ST = { ...ST, d: { ...before.d, ...ST.d }, t: before.t }; psave(1); render();
    });
    return;
  }
  if (e.target.closest('#skriv-ut')) { print(); return; }
  if (e.target.closest('#kopier-lenke')) { copyScenarioLink(); return; }
  const draft = e.target.closest('[data-draft]');
  if (draft) {
    const project = cur() || { navn: '', info: {} };
    const d = DraftEngine.build(draft.dataset.draft, D, { ...project, plan: S.plan, akt: S.akt, sel: [...S.sel] }, todayIso());
    const url = URL.createObjectURL(new Blob([d.html], { type: 'text/html' })), link = document.createElement('a');
    link.href = url; link.download = d.filename; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`«${d.title}» er lastet ned som utkast.`);
    return;
  }
  const shared = e.target.closest('[data-shared]');
  if (shared) {
    const back = sharedScenarioFrom;
    sharedScenarioFrom = undefined;
    if (shared.dataset.shared === 'save') { render(); pdialog(null, true); }
    else popen(back);
    return;
  }
  const nextDate = e.target.closest('[data-next-date]');
  if (nextDate) { showChecklistItem(nextDate.dataset.nextDate); return; }
  const noteBtn = e.target.closest('.note-btn');
  if (noteBtn) { e.preventDefault(); openNoteEditor(noteBtn.dataset.note); return; }
  const noteForm = e.target.closest('[data-note-action]');
  if (noteForm) { saveNoteEditor(noteForm.dataset.noteAction); return; }
  const doneBtn = e.target.closest('.next-done');
  if (doneBtn) {
    const box = document.querySelector(`#out .ck[data-k="${CSS.escape(doneBtn.dataset.k)}"]`);
    if (box && !box.checked) { box.checked = true; box.dispatchEvent(new Event('change', { bubbles: true }));
      const key = doneBtn.dataset.k, project = P.aktiv;
      toast(`«${checklistTitle(key.slice(5))}» er fullført.`, () => {
        if (P.aktiv !== project) return;
        delete ST.d[key]; psave(1); render();
      }); }
    return;
  }
  const jump = e.target.closest('.advice-sections [data-section]');
  if (!jump) return;
  const target = document.getElementById('advice-' + jump.dataset.section);
  if (!target) return;
  if (target.matches('details') && !target.open) target.open = true;
  target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
});
