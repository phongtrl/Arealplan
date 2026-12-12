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

async function page(hash, width = 1400) {
  const pg = await browser.newPage({ viewport: { width, height: 900 } });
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

// Versjoner: fast vindu med rulling inne i kortet.
for (const width of [1400, 390]) {
  pg = await page('#versjoner', width);
  const layout = await pg.evaluate(() => { const v = document.querySelector('#versions'); return { page: document.documentElement.scrollHeight <= innerHeight + 1, inner: v.scrollHeight > v.clientHeight, footer: document.querySelector('footer').getBoundingClientRect().bottom <= innerHeight + 1 }; });
  check(layout.page && layout.inner && layout.footer, `Versjoner holder fast vindu og ruller innvendig (${width}px)`);
  await pg.close();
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
