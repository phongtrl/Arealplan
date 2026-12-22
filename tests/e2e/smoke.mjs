// Røyktest i ekte nettleser: åpner hovedsidene, velger et eksempelscenario, krysser av et punkt
// og sjekker at det ikke oppstår JavaScript-feil.
// Kjør: npm run e2e   (krever Playwright: npx playwright install chromium)
// Valgfritt: CHROME_PATH=/usr/bin/google-chrome  SCREENSHOTS=ut-mappe
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const shots = process.env.SCREENSHOTS;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let file = decodeURIComponent(req.url.split('?')[0]);
  if (file.endsWith('/')) file += 'index.html';
  const full = path.join(root, file);
  if (!full.startsWith(root)) { res.writeHead(403); res.end(); return; }
  fs.readFile(full, (err, body) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(full)] || 'application/octet-stream' });
    res.end(body);
  });
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const problems = [];
let failed = 0;
const check = (ok, message) => { console.log((ok ? 'PASS ' : 'FAIL ') + message); if (!ok) failed++; };

async function page(hash, width = 1400, { firstVisit = false } = {}) {
  const pg = await browser.newPage({ viewport: { width, height: 900 } });
  // Veiviseren åpner seg ved første besøk. De vanlige sjekkene later som den er vist før.
  if (!firstVisit) await pg.addInitScript(() => localStorage.setItem('a101:veiviser-vist', '1'));
  pg.on('pageerror', e => problems.push(`${hash} ${width}px: ${e.message}`));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(`${hash} ${width}px: ${m.text()}`); });
  await pg.goto(base + hash);
  await pg.evaluate(() => document.querySelector('#splash')?.remove());
  await pg.waitForTimeout(300);
  return pg;
}
const snap = async (pg, name) => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await pg.screenshot({ path: path.join(shots, name + '.png') }); } };

// Veilederen med eksempelscenario
let pg = await page('#veileder');
check(await pg.locator('#out .hint').isVisible(), 'Veilederen ber om plantype før valg');
await pg.evaluate(() => { const s = document.querySelector('#eks'); s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })); });
await pg.waitForTimeout(300);
check(await pg.locator('.advice-overview .ov-tile').count() === 4, 'Oversikten viser fire nøkkeltall');
const sections = await pg.locator('.advice-sections button').allTextContents();
check(sections.includes('Prosess') && sections.includes('Utredninger'), 'Seksjonsnavigasjonen viser Prosess og Utredninger');
const before = await pg.locator('#ov-pct').textContent();
await pg.locator('#out .ck').first().check();
const after = await pg.locator('#ov-pct').textContent();
check(before === '0 %' && after !== '0 %', `Avkrysning oppdaterer fremdriften (${before} → ${after})`);
const firstNext = await pg.locator('#advice-neste h3').textContent();
const stepNo = async () => +(await pg.locator('#advice-neste .next-eyebrow').textContent()).match(/steg (\d+)/)[1];
const firstNo = await stepNo();
check(!!firstNext && /\d{2}\.\d{2}\./.test(await pg.locator('#advice-neste .next-when').textContent()), `Neste steg vises med dato (${firstNext})`);
check(/\d{4}/.test(await pg.locator('#ov-when').textContent()), 'Oversikten viser når vedtak kan komme');
await pg.locator('#advice-neste .next-done').click();
await pg.waitForTimeout(200);
check((await pg.locator('#advice-neste h3').textContent()) !== firstNext && (await stepNo()) === firstNo + 1, '«Merk som fullført» går videre til neste steg');
await pg.locator('.advice-sections button', { hasText: 'Risiko' }).click();
await pg.waitForTimeout(600);
check(await pg.locator('#advice-risiko').evaluate(el => el.open), 'Hopp til Risiko åpner seksjonen');
await snap(pg, 'veileder');
await pg.close();

// Øvrige sider
for (const [hash, selector, label] of [['#prosjekter', '#plist', 'Mine prosjekter'], ['#okonomi', '#economy', 'Økonomi'], ['#ros', '#guide h2', 'Plankunnskap'], ['#versjoner', '.release-list', 'Versjoner'], ['#bruk', '#howto', 'Brukerveiledning'], ['#personvern', '#privacy h2', 'Personvernerklæring'], ['#vilkar', '#terms h2', 'Bruksvilkår']]) {
  pg = await page(hash);
  check(await pg.locator(selector).first().isVisible(), `${label} vises`);
  await snap(pg, hash.slice(1));
  await pg.close();
}

// Lagrede prosjekter fra tidligere versjoner skal åpnes uendret, med avkrysninger.
const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
await ctx.addInitScript(() => {
  if (localStorage.getItem('a101:prosjekter')) return;
  localStorage.setItem('a101:prosjekter', JSON.stringify({ aktiv: 'gammel1', liste: [{
    id: 'gammel1', navn: 'Eldre prosjekt', plan: 'detalj', akt: 'konsulent', sel: ['bolig', 'flom'],
    d: { 'steg:Planinitiativ og oppstartsmøte': 1 }, t: '2026-11-20T10:00:00.000Z',
    opprettet: '2026-11-01T10:00:00.000Z', endret: '2026-11-20T10:00:00.000Z',
    info: { status: 'Pågår', nr: '2026-014', kommune: 'Trondheim', start: '2026-11-01', vedtak: '2027-01-15' }
  }] }));
});
pg = await ctx.newPage();
pg.on('pageerror', e => problems.push(`lagret prosjekt: ${e.message}`));
await pg.goto(base + '#veileder');
await pg.evaluate(() => document.querySelector('#splash')?.remove());
await pg.waitForTimeout(300);
check((await pg.locator('#project-picker-name').textContent()).includes('Eldre prosjekt'), 'Lagret prosjekt åpnes som aktivt prosjekt');
await pg.waitForTimeout(400);
check(!(await pg.locator('#onboarding').evaluate(d => d.open)), 'Veiviseren åpnes ikke av seg selv for brukere med prosjekter');
check(await pg.locator('#out .ck[data-k="steg:Planinitiativ og oppstartsmøte"]').isChecked(), 'Lagrede avkrysninger beholdes');
check((await pg.locator('#advice-neste').getAttribute('data-status')) === 'urealistisk', 'Urealistisk ønsket vedtak varsles');
await snap(pg, 'prosjekt-frist');

// Utskrift: knappen åpner nettleserens utskrift, og utskriftsvisningen viser prosjekt og prosessteg.
await pg.evaluate(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; });
await pg.locator('#skriv-ut').click();
check(await pg.evaluate(() => window.__printed === 1), '«Skriv ut / lagre som PDF» åpner utskrift');
const closedBefore = await pg.locator('#out details:not([open])').count();
await pg.evaluate(() => dispatchEvent(new Event('beforeprint')));
await pg.emulateMedia({ media: 'print' });
const printed = await pg.evaluate(() => {
  const shown = el => !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
  return {
    head: shown(document.querySelector('.print-head')) ? document.querySelector('.print-head').textContent : '',
    title: document.querySelector('#out>h2').textContent,
    steps: [...document.querySelectorAll('#advice-prosess + ol .ck')].filter(shown).length,
    dates: [...document.querySelectorAll('#out .step-date')].filter(shown).length,
    hidden: ['.topbar', 'footer', '#ctrl', '.advice-toolbar', '.advice-sections'].every(s => !shown(document.querySelector(s))),
    closed: document.querySelectorAll('#out details:not([open])').length,
    docTitle: document.title
  };
});
check(printed.title.includes('Eldre prosjekt') && /Oppdragsgiver/.test(printed.head) && /Utskrevet/.test(printed.head), 'Utskriften viser prosjektnavn, oppdragsgiver og dato');
check(printed.steps >= 4 && printed.dates === printed.steps, `Utskriften viser prosessteg med datoer og avkrysning (${printed.steps})`);
check(printed.hidden, 'Utskriften skjuler meny, knapper, seksjonsmeny og bunnmeny');
check(closedBefore > 0 && printed.closed === 0, 'Lukkede deler skrives ut åpne');
check(printed.docTitle.startsWith('2026-014 – Eldre prosjekt'), 'PDF-en får prosjektnavnet som tittel');
const pdf = await pg.pdf({ format: 'A4', preferCSSPageSize: true });
if (process.env.SCREENSHOTS) fs.writeFileSync(process.env.SCREENSHOTS + '/print.pdf', pdf);
const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
check(pages >= 1 && pages <= 2, `Typisk prosjekt får plass på 1–2 A4-sider (${pages})`);
await pg.emulateMedia({ media: 'screen' });
await pg.evaluate(() => dispatchEvent(new Event('afterprint')));
check((await pg.locator('#out details:not([open])').count()) === closedBefore, 'Delene lukkes igjen etter utskrift');
await pg.locator('#out .ck').nth(1).check();
await pg.reload();
await pg.evaluate(() => document.querySelector('#splash')?.remove());
await pg.waitForTimeout(300);
check((await pg.locator('#out .ck:checked').count()) === 2, 'Ny avkrysning lagres på prosjektet');
const stored = await pg.evaluate(() => JSON.parse(localStorage.getItem('a101:prosjekter')));
check(stored.liste[0].info.kommune === 'Trondheim' && stored.liste[0].sel.length === 2, 'Prosjektdata er uendret etter lagring');
await pg.goto(base + '#prosjekter');
await pg.waitForTimeout(300);
check((await pg.locator('.pcard[data-pid="gammel1"] .pc-next').textContent()).includes('Neste:'), 'Prosjektkortet viser neste steg');
check(await pg.locator('.pcard[data-pid="gammel1"] .pc-deadline[data-status="urealistisk"]').isVisible(), 'Prosjektkortet varsler urealistisk vedtak');
check(await pg.locator('#backup-reminder').isVisible(), 'Påminnelse om sikkerhetskopi vises');
const [download] = await Promise.all([pg.waitForEvent('download'), pg.locator('#backup-download').click()]);
const backup = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
check(backup.format === 'arealplan-backup' && backup.projects.length === 1 && backup.projects[0].info.kommune === 'Trondheim', 'Sikkerhetskopien inneholder prosjektet');
check(await pg.locator('#backup-reminder').isHidden(), 'Påminnelsen forsvinner etter sikkerhetskopi');
await pg.setInputFiles('#project-file', await download.path());
await pg.waitForTimeout(300);
check((await pg.locator('.pcard[data-pid]').count()) === 2, 'Sikkerhetskopien kan gjenopprettes');
await snap(pg, 'prosjekter-oversikt');
await ctx.close();

// Veiviseren «Kom i gang»: første besøk uten prosjekter, bare med tastatur.
pg = await page('#veileder', 1400, { firstVisit: true });
await pg.waitForTimeout(300);
const wizard = pg.locator('#onboarding');
check(await wizard.evaluate(d => d.open), 'Veiviseren åpnes første gang uten prosjekter');
check((await pg.locator('#onboarding-step').textContent()) === 'Spørsmål 1 av 4' && /plantype/.test(await pg.locator('#onboarding-title').textContent()), 'Første spørsmål er plantype');
check(await pg.evaluate(() => document.activeElement?.dataset.option === 'detalj'), 'Fokus står på første alternativ');
await pg.keyboard.press('Enter');
check((await pg.locator('[data-option="detalj"]').getAttribute('aria-pressed')) === 'true', 'Enter velger plantypen');
const tabTo = async selector => { for (let i = 0; i < 12 && !(await pg.evaluate(s => document.activeElement?.matches(s), selector)); i++) await pg.keyboard.press('Tab'); };
await tabTo('#onboarding-next'); await pg.keyboard.press('Enter');
check(/rolle/.test(await pg.locator('#onboarding-title').textContent()), 'Neste går til rolle');
await tabTo('#onboarding-skip'); await pg.keyboard.press('Enter');
check(/brukes til/.test(await pg.locator('#onboarding-title').textContent()), '«Hopp over» går til formål');
await tabTo('#onboarding-back'); await pg.keyboard.press('Enter');
check(/rolle/.test(await pg.locator('#onboarding-title').textContent()), '«Tilbake» går til forrige spørsmål');
await pg.locator('[data-option="konsulent"]').focus(); await pg.keyboard.press('Space');
await tabTo('#onboarding-next'); await pg.keyboard.press('Enter');
await pg.locator('[data-option="bolig"]').focus(); await pg.keyboard.press('ArrowDown');
check(await pg.evaluate(() => document.activeElement?.dataset.option === 'fortetting'), 'Piltaster flytter mellom alternativene');
await pg.keyboard.press('Enter');
await tabTo('#onboarding-next'); await pg.keyboard.press('Enter');
await pg.locator('[data-option="flom"]').click();
await pg.locator('#onboarding-next').click();
check(await pg.evaluate(() => document.activeElement?.id === 'onboarding-navn') && (await pg.locator('#onboarding-next').textContent()) === 'Vis veiledningen', 'Til slutt: prosjektnavn og «Vis veiledningen»');
check(/Detaljregulering · Konsulent · Fortetting · Flom/.test(await pg.locator('.onboarding-summary').textContent()), 'Oppsummeringen viser valgene');
await pg.keyboard.type('Storgata <12>');
await pg.keyboard.press('Enter');
await pg.waitForTimeout(300);
check(!(await wizard.evaluate(d => d.open)) && (await pg.locator('#project-picker-name').textContent()) === 'Storgata <12>', '«Vis veiledningen» oppretter prosjektet og gjør det aktivt');
check((await pg.locator('#out .project-main-title').textContent()) === 'Storgata <12>' && (await pg.locator('#plan-summary').textContent()) === 'Detaljregulering' && (await pg.locator('#sted-summary').textContent()) === 'Flom og overvann', 'Veiledningen viser prosjektet og valgene fra veiviseren');
const created = await pg.evaluate(() => JSON.parse(localStorage.getItem('a101:prosjekter')));
const cp = created.liste[0];
check(created.liste.length === 1 && created.aktiv === cp.id && cp.plan === 'detalj' && cp.akt === 'konsulent' && cp.sel.join() === 'fortetting,flom' && cp.info.status === 'Planlegging' && /^\d{4}-\d{2}-\d{2}$/.test(cp.info.start), 'Prosjektet lagres i samme format som prosjektdialogen');
await pg.reload();
await pg.evaluate(() => document.querySelector('#splash')?.remove());
await pg.waitForTimeout(400);
check(!(await wizard.evaluate(d => d.open)), 'Veiviseren vises ikke igjen etter første gang');
// Fra Mine prosjekter og brukerveiledningen
await pg.goto(base + '#prosjekter');
await pg.waitForTimeout(200);
await pg.locator('[data-wizard]').click();
check(await wizard.evaluate(d => d.open) && (await pg.locator('#onboarding-step').textContent()) === 'Spørsmål 1 av 4', '«Nytt prosjekt med veiviser» åpner veiviseren fra start');
await snap(pg, 'veiviser');
await pg.keyboard.press('Escape');
check(!(await wizard.evaluate(d => d.open)), 'Escape lukker veiviseren');
await pg.goto(base + '#bruk');
await pg.waitForTimeout(200);
await pg.locator('#howto [data-start-onboarding]').click();
check(await wizard.evaluate(d => d.open), '«Start veiviseren» i brukerveiledningen åpner veiviseren');
await pg.locator('#onboarding-x').click();
check((await pg.evaluate(() => JSON.parse(localStorage.getItem('a101:prosjekter')).liste.length)) === 1, 'Å lukke veiviseren oppretter ikke prosjekt');
await pg.close();

// Veiviseren på mobil: alt hoppes over, veiledningen vises etterpå.
pg = await page('#veileder', 390, { firstVisit: true });
await pg.waitForTimeout(300);
const box = await pg.locator('#onboarding').boundingBox();
check(box && box.x >= 0 && box.x + box.width <= 390 && box.y + box.height <= 900, 'Veiviseren får plass på mobil');
const mobileFits = await pg.evaluate(() => [...document.querySelectorAll('#onboarding-back, #onboarding-skip, #onboarding-next')].filter(b => !b.hidden).every(b => b.getBoundingClientRect().right <= innerWidth));
check(mobileFits, 'Knappene i veiviseren får plass på mobil');
await snap(pg, 'veiviser-mobil');
for (let i = 0; i < 4; i++) await pg.locator('#onboarding-skip').click();
await pg.locator('#onboarding-next').click();
await pg.waitForTimeout(700);
check((await pg.locator('#show-advice').getAttribute('aria-pressed')) === 'true' && (await pg.locator('#project-picker-name').textContent()) === 'Nytt prosjekt', 'På mobil vises veiledningen for det nye prosjektet');
await pg.close();

// Versjoner: fast vindu med rulling inne i kortet.
for (const width of [1400, 390]) {
  pg = await page('#versjoner', width);
  const layout = await pg.evaluate(() => { const v = document.querySelector('#versions'); return { page: document.documentElement.scrollHeight <= innerHeight + 1, inner: v.scrollHeight > v.clientHeight, footer: document.querySelector('footer').getBoundingClientRect().bottom <= innerHeight + 1 }; });
  check(layout.page && layout.inner && layout.footer, `Versjoner holder fast vindu og ruller innvendig (${width}px)`);
  await pg.close();
}

// v1.13: notater, delbar lenke, søk, tidslinje, utkast, økonomi og mobilfaner.
{
  const ctx2 = await browser.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: true });
  await ctx2.addInitScript(() => {
    localStorage.setItem('a101:veiviser-vist', '1');
    if (localStorage.getItem('a101:prosjekter')) return;
    localStorage.setItem('a101:prosjekter', JSON.stringify({ aktiv: 'n1', liste: [{ id: 'n1', navn: 'Notatprosjekt', plan: 'detalj', akt: 'konsulent', sel: ['bolig', 'flom'], d: {}, t: null, opprettet: '2026-12-01T10:00:00.000Z', endret: '2026-12-01T10:00:00.000Z', info: { status: 'Pågår', kommune: 'Trondheim', start: '2026-12-01', vedtak: '2027-12-01' } }] }));
  });
  const p2 = await ctx2.newPage();
  p2.on('pageerror', e => problems.push(`v1.13: ${e.message}`));
  await p2.goto(base + '#veileder');
  await p2.evaluate(() => document.querySelector('#splash')?.remove());
  await p2.waitForTimeout(300);
  // Notat
  const key = 'steg:Varsel om oppstart';
  await p2.locator(`#out li[data-item="${key}"] .note-btn`).click();
  await p2.locator('#out .note-editor textarea').fill('Varsel sendt til naboer');
  await p2.locator('#out .note-editor input[type=date]').fill('2027-01-12');
  await p2.locator('#out [data-note-action="save"]').click();
  await p2.reload(); await p2.evaluate(() => document.querySelector('#splash')?.remove()); await p2.waitForTimeout(300);
  check((await p2.locator(`#out li[data-item="${key}"] .item-note`).textContent()).includes('12.01.2027 Varsel sendt til naboer'), 'Notat og dato lagres på punktet');
  const savedNotes = await p2.evaluate(() => JSON.parse(localStorage.getItem('a101:prosjekter')).liste[0].notes);
  check(savedNotes?.[key]?.tekst === 'Varsel sendt til naboer', 'Notatet lagres i prosjektet');
  // Tidslinje
  check((await p2.locator('#timeline .tl-row').count()) >= 4 && await p2.locator('#timeline .tl-target').isVisible(), 'Tidslinjen viser stegene og ønsket vedtak');
  // Søk
  await p2.keyboard.press('/');
  await p2.locator('#search-input').fill('støy');
  await p2.waitForTimeout(150);
  check((await p2.locator('#search-results li').count()) > 0, 'Søk gir treff');
  await p2.keyboard.press('Escape');
  // Utkast
  await p2.locator('#advice-utkast summary').click();
  const [dl] = await Promise.all([p2.waitForEvent('download'), p2.locator('[data-draft="planinitiativ"]').click()]);
  const html = fs.readFileSync(await dl.path(), 'utf8');
  check(html.includes('Notatprosjekt') && html.includes('l) '), 'Planinitiativ lastes ned med prosjektdata');
  // Tilbakemelding
  check((await p2.locator('#out p.feedback a').first().getAttribute('href')).startsWith('mailto:'), 'Tilbakemeldingslenke finnes');
  // Delbar lenke
  await p2.goto(base + '#veileder?plan=omr&akt=kommune&sel=samferdsel,kvikk');
  await p2.waitForTimeout(300);
  check(await p2.locator('.shared-banner').isVisible() && (await p2.locator('#out').textContent()).includes('Områderegulering'), 'Delt lenke viser scenarioet');
  const after = await p2.evaluate(() => JSON.parse(localStorage.getItem('a101:prosjekter')).liste[0]);
  check(after.plan === 'detalj' && after.sel.join() === 'bolig,flom', 'Delt lenke endrer ikke prosjektet');
  await p2.locator('[data-shared="back"]').click();
  await p2.waitForTimeout(200);
  check((await p2.locator('#project-picker-name').textContent()).includes('Notatprosjekt'), 'Tilbake til mitt prosjekt');
  // Økonomi koblet til steg
  await p2.goto(base + '#okonomi'); await p2.waitForTimeout(300);
  await p2.locator('[name=budget]').fill('100000');
  await p2.locator('#economy-add').click();
  const pick = (name, fn) => p2.evaluate(([n, f]) => { const s = document.querySelector(`[name=${n}]`); s.value = f === 1 ? s.options[1].value : f; s.dispatchEvent(new Event('change', { bubbles: true })); }, [name, fn]);
  await pick('item-step', 1);
  await pick('item-kind', 'fixed');
  await p2.waitForTimeout(150);
  await p2.locator('[name=item-amount]').fill('40000');
  await p2.locator('[name=item-spent]').fill('60000');
  await p2.locator('[name=item-spent]').dispatchEvent('input');
  await p2.waitForTimeout(200);
  check(await p2.locator('.economy-progress.is-warn').isVisible(), 'Økonomien varsler når forbruket ligger foran fremdriften');
  await snap(p2, 'okonomi-fremdrift');
  await ctx2.close();
}
{
  const p3 = await page('#veileder', 390);
  const bar = await p3.locator('#nav').boundingBox();
  check(bar && bar.y + bar.height >= 900 - 2, 'Mobil: fanelinjen ligger nederst');
  await p3.locator('#nav a[data-p="prosjekter"]').click();
  await p3.waitForTimeout(200);
  check(await p3.locator('#prosjekter').isVisible(), 'Mobil: fanelinjen navigerer');
  await p3.close();
}

// v1.14: flere vinduer, lagringsfeil, angre, kommende datoer og mobil.
{
  const seed = { aktiv: 'n1', liste: [
    { id: 'n1', navn: 'Lia <b>', plan: 'detalj', akt: 'konsulent', sel: ['bolig'], d: {}, t: null, opprettet: '2026-12-01T10:00:00.000Z', endret: '2026-12-01T10:00:00.000Z', info: { status: 'Pågår' }, notes: { 'steg:Varsel om oppstart': { tekst: 'Send til naboer', dato: '2099-01-12' } } },
    { id: 'n2', navn: 'Sentrum', plan: 'omr', akt: null, sel: [], d: {}, t: null, opprettet: '2026-12-01T10:00:00.000Z', endret: '2026-12-01T10:00:00.000Z', info: { status: 'Pågår', vedtak: '2099-06-01' } }] };
  const make = async viewport => {
    const c = await browser.newContext({ viewport, acceptDownloads: true });
    await c.addInitScript(s => { localStorage.setItem('a101:veiviser-vist', '1'); if (!localStorage.getItem('a101:prosjekter')) localStorage.setItem('a101:prosjekter', s); }, JSON.stringify(seed));
    return c;
  };
  const open = async (c, hash) => { const p = await c.newPage(); p.on('pageerror', e => problems.push(`v1.14: ${e.message}`)); await p.goto(base + hash); await p.evaluate(() => document.querySelector('#splash')?.remove()); await p.waitForTimeout(400); return p; };
  const stored = p => p.evaluate(() => JSON.parse(localStorage.getItem('a101:prosjekter')));
  const tick = (p, i) => p.evaluate(i => { const x = document.querySelectorAll('#out .ck')[i]; x.checked = true; x.dispatchEvent(new Event('change', { bubbles: true })); }, i);
  const c = await make({ width: 1400, height: 900 });
  const w1 = await open(c, '#veileder'), w2 = await open(c, '#veileder');
  await tick(w1, 0); await w2.waitForTimeout(250); await tick(w2, 3); await w1.waitForTimeout(250);
  check(Object.keys((await stored(w1)).liste[0].d).length === 2 && await w1.locator('#out .ck:checked').count() === 2, 'To vinduer: avkryssinger fra begge beholdes og vises');
  // Notat under skriving skal overleve endringer fra et annet vindu.
  await w1.evaluate(() => document.querySelectorAll('#out .note-btn')[1].click());
  await w1.locator('#out .note-editor textarea').fill('Under arbeid');
  await tick(w2, 5); await w1.waitForTimeout(250);
  check(await w1.locator('#out .note-editor textarea').inputValue() === 'Under arbeid', 'To vinduer: notat under skriving beholdes');
  await w1.locator('[data-note-action="save"]').click(); await w1.waitForTimeout(100);
  const both = (await stored(w1)).liste[0];
  check(Object.keys(both.d).length === 3 && JSON.stringify(both.notes).includes('Under arbeid'), 'To vinduer: notat og avkryssing lagres sammen');
  await w2.close();
  // Angre
  await w1.locator('#nullstill').click();
  check(Object.keys((await stored(w1)).liste[0].d).length === 0, 'Nullstill fjerner avkryssingene');
  await w1.locator('#toast button').click();
  check(Object.keys((await stored(w1)).liste[0].d).length === 3, 'Nullstill kan angres');
  await w1.locator('.next-done').click(); await w1.locator('#toast button').click();
  check(Object.keys((await stored(w1)).liste[0].d).length === 3, 'Fullført steg kan angres');
  // Kommende datoer
  await w1.goto(base + '#prosjekter'); await w1.waitForTimeout(300);
  check(await w1.locator('#upcoming li').count() === 2 && (await w1.locator('#upcoming').textContent()).includes('Lia <b>'), 'Kommende datoer fra begge prosjekter, med escapet navn');
  await snap(w1, 'kommende-datoer');
  const [ics] = await Promise.all([w1.waitForEvent('download'), w1.locator('[data-upcoming="ics"]').click()]);
  check(fs.readFileSync(await ics.path(), 'utf8').includes('DTSTART;VALUE=DATE:20990112'), 'Kalenderfil lastes ned');
  await w1.locator('#upcoming li button').first().click(); await w1.waitForTimeout(500);
  check(await w1.locator('#out li[data-item="steg:Varsel om oppstart"]').isVisible() && w1.url().endsWith('#veileder'), 'Dato åpner punktet i veilederen');
  // Søk i egne prosjekter
  await w1.keyboard.press('/'); await w1.locator('#search-input').fill('sentrum');
  await w1.locator('#search-results summary').first().click(); await w1.locator('[data-search-project]').first().click(); await w1.waitForTimeout(200);
  check((await stored(w1)).aktiv === 'n2', 'Søk åpner eget prosjekt');
  // Lagringsfeil
  await w1.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await tick(w1, 0);
  check(await w1.locator('#save-problem').isVisible(), 'Varsel når lagring feiler');
  await snap(w1, 'lagringsfeil');
  await w1.evaluate(() => { Storage.prototype.setItem = window.__set; }); await tick(w1, 1);
  check(!await w1.locator('#save-problem').isVisible(), 'Varselet forsvinner når lagring virker igjen');
  await c.close();
  const m = await make({ width: 390, height: 844 });
  const mp = await open(m, '#veileder');
  check(await mp.locator('#show-advice').getAttribute('aria-pressed') === 'true' && (await mp.locator('#out').boundingBox()).x < 60, 'Mobil: aktivt prosjekt åpner veiledningen');
  await snap(mp, 'mobil-veiledning');
  await mp.goto(base + '#prosjekter'); await mp.waitForTimeout(300); check(await mp.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Mobil: prosjektsiden flyter ikke over bredden'); await snap(mp, 'mobil-prosjekter');
  await mp.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); await mp.waitForTimeout(700); await snap(mp, 'mobil-prosjekter-mork');
  await m.close();
}

// Mobil
pg = await page('#veileder', 390);
check(await pg.locator('#show-advice').isVisible(), 'Mobil viser fanene Prosjektvalg og Veiledning');
await snap(pg, 'mobil');
await pg.close();

check(problems.length === 0, 'Ingen JavaScript-feil' + (problems.length ? ':\n  ' + problems.join('\n  ') : ''));
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
