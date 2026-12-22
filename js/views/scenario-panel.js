// Venstre panel: scenariovalg, eksempelscenarioer og prosjektvelgeren.
function btns(box, list, key, multi) {
  const b = $(box);
  b.innerHTML = list.map(([id, n]) => `<button data-id="${id}">${n}</button>`).join('');
  b.onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;
    if (multi) S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id);
    else S[key] = S[key] === id ? null : id;
    psave(1); mark(); render();
  };
}

function mark() {
  document.querySelectorAll('button[data-id]').forEach(b => {
    const id = b.dataset.id, p = b.parentElement.id;
    const on = p === 'plan' ? S.plan === id : p === 'akt' ? S.akt === id : S.sel.has(id);
    b.setAttribute('aria-pressed', on);
  });
  const groups = { plan: D.plantyper, akt: D.aktorer, formal: D.faktorer.filter(f => f.gr === 'formal'), sted: D.faktorer.filter(f => f.gr === 'sted') };
  Object.entries(groups).forEach(([key, list]) => {
    const selected = list.filter(x => key === 'plan' ? x.id === S.plan : key === 'akt' ? x.id === S.akt : S.sel.has(x.id));
    const summary = $('#' + key + '-summary');
    summary.textContent = selected.length ? selected.map(x => x.navn).join(', ') : (key === 'plan' || key === 'akt' ? 'Ikke valgt' : 'Ingen valgt');
    summary.closest('details').classList.toggle('has-selection', selected.length > 0);
  });
  const example = D.eks.findIndex(x => x.plan === S.plan && x.akt === S.akt && x.sel.length === S.sel.size && x.sel.every(id => S.sel.has(id)));
  $('#save-scenario').disabled = !S.plan;
  $('#save-scenario-hint').textContent = S.plan ? 'Valgene dine følger med, så du kan fortsette senere.' : 'Velg plantype først. Resten kan du fylle ut senere.';
  $('#eks').value = example < 0 ? '' : String(example);
  $('#eks-hint').textContent = example < 0 ? 'Et eksempel fyller ut valgene for deg.' : D.eks[example].tekst;
}

function init() {
  $('#ver').textContent = D.meta.versjon + ' (' + D.meta.oppdatert + ')';
  $('#eks').replaceChildren(new Option('Velg eksempelscenario …', ''), ...D.eks.map((e, i) => new Option(e.navn, i)));
  $('#eks').onchange = e => {
    if (e.target.value === '') return;
    const x = D.eks[Number(e.target.value)];
    const before = { id: P.aktiv, plan: S.plan, akt: S.akt, sel: [...S.sel] };
    S.plan = x.plan; S.akt = x.akt; S.sel = new Set(x.sel);
    psave(1); mark(); render();
    if (before.id) toast('Eksempelet erstattet valgene i prosjektet.', () => {
      if (P.aktiv !== before.id) return;
      S.plan = before.plan; S.akt = before.akt; S.sel = new Set(before.sel);
      psave(1); mark(); render();
    });
  };
  btns('#plan', D.plantyper.map(p => [p.id, `${p.navn}<small>${p.beskrivelse}</small>`]), 'plan');
  btns('#akt', D.aktorer.map(a => [a.id, a.navn]), 'akt');
  btns('#formal', D.faktorer.filter(f => f.gr === 'formal').map(f => [f.id, f.navn]), null, true);
  btns('#sted', D.faktorer.filter(f => f.gr === 'sted').map(f => [f.id, f.navn]), null, true);
  mark();
}
function popen(id) {
  const requested = P.liste.find(x => x.id === id);
  if (isClosed(requested) || requested?.arkivert) { pdialog(id); return; }
  P.aktiv = P.liste.some(x => x.id === id) ? id : null;
  const c = cur() || {};
  S.plan = c.plan || null; S.akt = c.akt || null; S.sel = new Set(c.sel || []);
  ST = { d: c.d || {}, t: c.t || null, n: c.notes || {} };
  const sel = $('#pvelg');
  sel.replaceChildren(new Option(P.liste.length ? 'Ingen prosjekt valgt' : 'Ingen prosjekter ennå', ''), ...P.liste.filter(x => !isClosed(x) && !x.arkivert).map(x => new Option((x.info && x.info.nr ? x.info.nr + ' – ' : '') + x.navn, x.id)));
  sel.value = P.aktiv || '';
  renderProjectPicker();
  $('.plink').textContent = P.liste.length ? 'Gå til mine prosjekter →' : 'Opprett et prosjekt →';
  const i = c.info || {}, pi = $('#pinfo');
  const parts = [i.oppdragsgiver, i.kommune, i.leder && 'PL: ' + i.leder].filter(Boolean);
  pi.replaceChildren();
  if (i.status) { const b = document.createElement('span'); b.className = 'badge'; b.dataset.s = i.status; b.textContent = i.status; pi.append(b); }
  pi.append(parts.join(' · '));
  pi.hidden = !i.status && !parts.length;
  psave(); mark(); render();
}
function closeProjectPicker(restoreFocus = false) {
  $('.project-menu').hidden = true;
  $('#project-picker').setAttribute('aria-expanded', 'false');
  if (restoreFocus) $('#project-picker').focus();
}
function renderProjectPicker() {
  const project = cur();
  $('#project-picker-name').textContent = project ? projectTitle(project) : 'Velg prosjekt';
  $('#project-picker-meta').textContent = project ? [D.plantyper.find(x => x.id === project.plan)?.navn, project.info?.type].filter(Boolean).join(' · ') || 'Aktivt prosjekt' : P.liste.length ? P.liste.length + ' lagrede prosjekter' : 'Start med valgene nedenfor';
  $('#project-picker').dataset.projectStatus = project?.info?.status || '';
  const options = [{id: '', navn: 'Uten prosjekt', detail: 'Utforsk et nytt scenario'}, ...P.liste.filter(p => !isClosed(p) && !p.arkivert).map(p => ({id:p.id, navn:projectTitle(p), detail:[D.plantyper.find(x => x.id === p.plan)?.navn, p.info?.type, p.info?.status].filter(Boolean).join(' · ') || 'Lagret prosjekt'}))];
  $('#project-options').innerHTML = options.map(p => `<button type="button" role="option" tabindex="-1" aria-selected="${p.id === (P.aktiv || '')}" data-project-id="${esc(p.id)}"><span><span class="project-option-name">${esc(p.navn)}</span><small>${esc(p.detail)}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg></button>`).join('');
  closeProjectPicker();
}
function initProjectPicker() {
  const picker = $('#project-picker'), options = $('#project-options');
  function open(last = false) {
    $('.project-menu').hidden = false;
    picker.setAttribute('aria-expanded', 'true');
    const items = [...options.querySelectorAll('[role=option]')];
    (last ? items.at(-1) : options.querySelector('[aria-selected=true]') || items[0]).focus({preventScroll:true});
  }
  picker.onclick = () => picker.getAttribute('aria-expanded') === 'true' ? closeProjectPicker() : open();
  picker.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(e.key === 'ArrowUp'); }
  };
  options.onclick = e => {
    const option = e.target.closest('[role=option]');
    if (!option) return;
    $('#pvelg').value = option.dataset.projectId;
    $('#pvelg').dispatchEvent(new Event('change'));
    closeProjectPicker(true);
  };
  options.onkeydown = e => {
    const items = [...options.querySelectorAll('[role=option]')], current = items.indexOf(document.activeElement);
    let next;
    if (e.key === 'ArrowDown') next = (current + 1) % items.length;
    if (e.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = items.length - 1;
    if (next !== undefined) { e.preventDefault(); items[next].focus(); }
  };
  document.addEventListener('click', e => { if (!e.target.closest('.project-select')) closeProjectPicker(); });
  $('.project-select').addEventListener('keydown', e => {
    if (e.key === 'Escape' && picker.getAttribute('aria-expanded') === 'true') { e.preventDefault(); e.stopPropagation(); closeProjectPicker(true); }
  });
  $('.project-select').addEventListener('focusout', e => { if (!e.currentTarget.contains(e.relatedTarget)) closeProjectPicker(); });
}
