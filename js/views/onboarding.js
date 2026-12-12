// Veiviser «Kom i gang»: ett spørsmål per skjerm, til slutt prosjektnavn og «Vis veiledningen».
// Reglene ligger i js/engine/onboarding.js. Dialogen (#onboarding) står i index.html.
// At veiviseren er vist, lagres under egen nøkkel. Prosjektdataene i a101:prosjekter endres bare når et prosjekt opprettes.
const ONBOARDING_SEEN = 'a101:veiviser-vist';
let onboarding = null;

function onboardingSeen() {
  try { return localStorage.getItem(ONBOARDING_SEEN) === '1'; } catch (e) { return true; }
}
function markOnboardingSeen() {
  try { localStorage.setItem(ONBOARDING_SEEN, '1'); } catch (e) {}
}

function renderOnboarding() {
  const E = OnboardingEngine, key = E.step(onboarding), last = E.isLast(onboarding);
  const q = E.questions(D).find(x => x.key === key);
  $('#onboarding-step').textContent = last ? 'Til slutt' : `Spørsmål ${onboarding.i + 1} av ${E.QUESTIONS}`;
  $('#onboarding-title').textContent = last ? 'Hva heter prosjektet?' : q.title;
  $('#onboarding-progress').innerHTML = E.STEPS.map((s, i) => `<span${i < onboarding.i ? ' class="done"' : i === onboarding.i ? ' class="now"' : ''}></span>`).join('');
  $('#onboarding-back').hidden = onboarding.i === 0;
  $('#onboarding-skip').hidden = last;
  $('#onboarding-next').textContent = last ? 'Vis veiledningen' : 'Neste';
  const body = $('#onboarding-body');
  if (last) {
    const chosen = E.summary(onboarding, D);
    body.innerHTML = `<label class="onboarding-name"><span>Prosjektnavn <small>(valgfritt)</small></span><input id="onboarding-navn" name="navn" maxlength="${E.MAX_NAME}" autocomplete="off" placeholder="${esc(E.defaultName(onboarding, D))}" value="${esc(onboarding.navn)}"></label>` +
      `<p class="onboarding-summary">${chosen.length ? 'Valgene dine: ' + chosen.map(esc).join(' · ') : 'Du har ikke valgt noe ennå. Veiledningen blir mer presis når du velger plantype.'}</p>` +
      '<p class="onboarding-note">Du kan endre valgene og fylle ut prosjektdetaljer senere. Prosjektet lagres bare på denne enheten.</p>';
    const input = $('#onboarding-navn');
    input.oninput = () => { onboarding = { ...onboarding, navn: input.value }; };
    input.focus();
    return;
  }
  const on = E.selected(onboarding, D, key);
  body.innerHTML = `<p class="onboarding-hint" id="onboarding-hint">${esc(q.hint)}</p>` +
    `<div class="seg ${q.multi ? 'onboarding-multi' : 'stack onboarding-single'} onboarding-options" role="group" aria-labelledby="onboarding-title" aria-describedby="onboarding-hint">` +
    q.options.map(o => `<button type="button" data-option="${esc(o.id)}" aria-pressed="${on.includes(o.id)}">${esc(o.navn)}${o.detail ? `<small>${esc(o.detail)}</small>` : ''}</button>`).join('') + '</div>';
  (body.querySelector('[aria-pressed=true]') || body.querySelector('[data-option]')).focus();
}

function openOnboarding() {
  if (!D || $('#onboarding').open) return;
  markOnboardingSeen();
  onboarding = OnboardingEngine.start();
  $('#onboarding').showModal();
  renderOnboarding();
}

function finishOnboarding() {
  const draft = OnboardingEngine.project(onboarding, D, { today: new Date().toISOString().slice(0, 10) });
  const info = Object.fromEntries(PF.filter(k => k !== 'navn').map(k => [k, draft.info[k] || '']));
  psave();
  const p = Object.assign(nytt(draft.navn), { info, plan: draft.plan, akt: draft.akt, sel: draft.sel });
  P.liste.push(p);
  P.aktiv = p.id;
  $('#onboarding').close();
  popen(p.id);
  location.hash = 'veileder';
  if (mobileLayout.matches) requestAnimationFrame(() => openMobilePage(1));
  toast(`«${draft.navn}» er opprettet. Her er veiledningen for prosjektet.`);
}

function autoStartOnboarding() {
  const ready = () => OnboardingEngine.shouldAutoStart({ projects: P.liste.length, seen: onboardingSeen(), hash: location.hash });
  if (!ready()) return;
  // Vent til oppstartsskjermen er borte, og ikke åpne over en annen dialog.
  const wait = () => {
    if ($('#splash')) { setTimeout(wait, 150); return; }
    if (ready() && !document.querySelector('dialog[open]')) openOnboarding();
  };
  wait();
}

function initOnboarding() {
  const form = $('#onboarding-form');
  form.onsubmit = e => {
    e.preventDefault();
    if (OnboardingEngine.isLast(onboarding)) finishOnboarding();
    else { onboarding = OnboardingEngine.go(onboarding, 1); renderOnboarding(); }
  };
  $('#onboarding-back').onclick = () => { onboarding = OnboardingEngine.go(onboarding, -1); renderOnboarding(); };
  $('#onboarding-skip').onclick = () => { onboarding = OnboardingEngine.skip(onboarding, D); renderOnboarding(); };
  $('#onboarding-x').onclick = () => $('#onboarding').close();
  $('#onboarding-body').onclick = e => {
    const option = e.target.closest('[data-option]');
    if (!option) return;
    const key = OnboardingEngine.step(onboarding);
    onboarding = OnboardingEngine.choose(onboarding, D, key, option.dataset.option);
    const on = OnboardingEngine.selected(onboarding, D, key);
    $('#onboarding-body').querySelectorAll('[data-option]').forEach(b => b.setAttribute('aria-pressed', on.includes(b.dataset.option)));
  };
  // Piltaster flytter mellom alternativene.
  $('#onboarding-body').onkeydown = e => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key) || !e.target.matches('[data-option]')) return;
    const items = [...$('#onboarding-body').querySelectorAll('[data-option]')], i = items.indexOf(e.target);
    e.preventDefault();
    items[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length].focus();
  };
  $('#onboarding').addEventListener('close', () => { onboarding = null; });
  document.querySelectorAll('[data-start-onboarding]').forEach(b => { b.onclick = openOnboarding; });
}
