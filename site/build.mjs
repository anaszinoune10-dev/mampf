// Baut die öffentlichen Seiten (Hilfe, Impressum, Datenschutz, Nutzungsbedingungen) auf Deutsch und Englisch nach site/dist.
// Name und Anschrift stehen bewusst nicht im Repo, sondern kommen aus den GitHub-Variablen IMPRESSUM_*.
// Vorschau: IMPRESSUM_NAME="Max Muster" IMPRESSUM_STREET="Weg 1" IMPRESSUM_CITY="12345 Ort" IMPRESSUM_EMAIL=a@b.de node site/build.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
const env = (k) => (process.env[k] || '').trim();
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const missing = ['NAME', 'STREET', 'CITY', 'EMAIL'].filter((k) => !env('IMPRESSUM_' + k));
if (missing.length) {
  console.error('Es fehlen: ' + missing.map((k) => 'IMPRESSUM_' + k).join(', '));
  process.exit(1);
}

const PAGES = {
  index: ['Hilfe und Kontakt', 'Help and contact'],
  impressum: ['Impressum', 'Legal notice'],
  datenschutz: ['Datenschutzerklärung', 'Privacy policy'],
  nutzungsbedingungen: ['Nutzungsbedingungen', 'Terms of use'],
};
const phone = env('IMPRESSUM_PHONE');

const css = `*{box-sizing:border-box}body{margin:0;background:#faf6ee;color:#1b1712;font:17px/1.6 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif}
header{background:linear-gradient(170deg,#ffd23f,#ffc72c 55%,#ffb01f);padding:18px 20px}.in{max-width:720px;margin:0 auto}
header .in{display:flex;align-items:center;gap:12px}header img{width:48px;height:48px}header a{color:#1b1712;text-decoration:none;font-weight:800;font-size:22px}header .lang{margin-left:auto;font-size:15px;font-weight:600;text-decoration:underline}
main{padding:28px 20px 48px}h1{font-size:30px;line-height:1.2;margin:0 0 18px;overflow-wrap:break-word;hyphens:auto}h2{font-size:20px;line-height:1.3;margin:32px 0 8px}p,ul{margin:0 0 14px}ul{padding-left:22px}li{margin:4px 0}
main a{color:#1b1712}.d{color:#6d675f;font-size:15px}footer{border-top:1px solid #e8e0d0;padding:20px;font-size:15px}footer a{color:#1b1712;margin-right:18px;display:inline-block;padding:4px 0}`;

function page(lang, slug) {
  const i = lang === 'de' ? 0 : 1;
  const root = lang === 'de' ? '' : '../';
  const file = (s) => (s === 'index' ? './' : s + '.html');
  const other = lang === 'de' ? 'en/' + (slug === 'index' ? '' : slug + '.html') : '../' + (slug === 'index' ? '' : slug + '.html');
  const body = readFileSync(join(here, lang, slug + '.html'), 'utf8')
    .replaceAll('{{NAME}}', esc(env('IMPRESSUM_NAME')))
    .replaceAll('{{STREET}}', esc(env('IMPRESSUM_STREET')))
    .replaceAll('{{CITY}}', esc(env('IMPRESSUM_CITY')))
    .replaceAll('{{EMAIL}}', `<a href="mailto:${esc(env('IMPRESSUM_EMAIL'))}">${esc(env('IMPRESSUM_EMAIL'))}</a>`)
    .replaceAll('{{PHONE}}', phone ? `<br>${i ? 'Phone' : 'Telefon'}: ${esc(phone)}` : '');
  if (body.includes('{{')) throw new Error(`Platzhalter übrig in ${lang}/${slug}`);
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>${PAGES[slug][i]} · Mampf</title><link rel="icon" href="${root}assets/mampfi.png"><style>${css}</style></head><body>
<header><div class="in"><img src="${root}assets/mampfi.png" alt=""><a href="./">Mampf</a><a class="lang" href="${other}" hreflang="${i ? 'de' : 'en'}">${i ? 'Deutsch' : 'English'}</a></div></header>
<main><div class="in"><h1>${PAGES[slug][i]}</h1>
${body}</div></main>
<footer><div class="in">${Object.keys(PAGES).map((s) => `<a href="${file(s)}">${PAGES[s][i]}</a>`).join('')}</div></footer>
</body></html>`;
}

rmSync(dist, { recursive: true, force: true });
for (const lang of ['de', 'en']) {
  const out = lang === 'de' ? dist : join(dist, 'en');
  mkdirSync(out, { recursive: true });
  for (const slug of Object.keys(PAGES)) writeFileSync(join(out, slug + '.html'), page(lang, slug));
}
cpSync(join(here, 'assets'), join(dist, 'assets'), { recursive: true });
console.log('Fertig: ' + dist);
