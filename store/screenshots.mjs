// Erstellt die App-Store-Screenshots (1320 × 2868, iPhone 6,9") auf Deutsch und Englisch aus der echten Oberfläche mit Beispieldaten.
// Aufruf: node store/screenshots.mjs <Zielordner>   (braucht Playwright mit Chromium)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || join(root, 'store', 'dist');
const NOW = new Date('2027-01-14T18:41:00+01:00');
const day = (n) => { const d = new Date(NOW); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

const FILES = { '/': 'index.html', '/foods.json': 'foods.mdb', '/foods2.json': 'foods2.mdb', '/i18n.json': 'i18n.mdb' };
const server = createServer((q, r) => {
  const f = FILES[q.url.split('?')[0]];
  if (!f) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/json' }).end(readFileSync(join(root, 'assets/www', f)));
}).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;

const TX = {
  de: {
    names: ['Mia', 'Tom', 'Lena'], q: 'skyr', ask: 'Was passt heute noch rein?',
    food: ['Haferflocken mit Banane', 'Cappuccino', 'Hähnchen-Bowl mit Reis', 'Apfel', 'Skyr mit Beeren', '1 Schüssel', '1 Tasse', '1 Portion', '1 Stück', '1 Becher', 'Joggen'],
    reply: 'Du hast noch gut Platz fürs Abendessen. Drei Ideen:\n\n1. Lachs mit Kartoffeln und Brokkoli, etwa 560 kcal, 38 g Eiweiß\n2. Omelett mit Feta und Tomaten, etwa 480 kcal, 32 g Eiweiß\n3. Linsensuppe mit Brot, etwa 450 kcal, 24 g Eiweiß',
    cap: [['Kalorien zählen', 'in Sekunden'], ['Suchen oder scannen', 'über 100.000 Produkte'], ['Frag den Coach', 'was heute noch passt'], ['Intervallfasten', 'mit Timer'], ['Zusammen am Ball', 'Challenges mit Freunden'], ['Sieh, was sich ändert', 'Gewicht und Wochen im Blick']],
  },
  en: {
    names: ['Mia', 'Tom', 'Lena'], q: 'skyr', ask: 'What still fits today?',
    food: ['Oatmeal with banana', 'Cappuccino', 'Chicken rice bowl', 'Apple', 'Skyr with berries', '1 bowl', '1 cup', '1 serving', '1 piece', '1 cup', 'Running'],
    reply: 'You still have plenty of room for dinner. Three ideas:\n\n1. Salmon with potatoes and broccoli, about 560 kcal, 38 g protein\n2. Omelette with feta and tomatoes, about 480 kcal, 32 g protein\n3. Lentil soup with bread, about 450 kcal, 24 g protein',
    cap: [['Count calories', 'in seconds'], ['Search or scan', 'over 100,000 products'], ['Ask the coach', 'what still fits today'], ['Intermittent fasting', 'with a timer'], ['Stay on track together', 'challenges with friends'], ['See what changes', 'your weight and weeks at a glance']],
  },
};

function seed(l) {
  const x = TX[l], f = x.food, t = NOW.getTime();
  const e = (m, n, a, k, p, c, fat) => ({ m, n, a, k, p, c, f: fat, t });
  const full = [e('b', f[0], f[5], 420, 14, 68, 9), e('b', f[1], f[6], 90, 5, 7, 4), e('l', f[2], f[7], 610, 46, 68, 15), e('s', f[3], f[8], 94, 0.5, 22, 0.4), e('s', f[4], f[9], 165, 18, 16, 1)];
  const data = {
    'mampf:lang': l,
    'mampf:profile': JSON.stringify({ name: x.names[0], sex: 'w', age: 29, h: 170, w: 69.4, act: 1.375, goal: -330, mp: 25, mc: 45, mf: 30, onb: 1, consent: t, tw: 65, spf: 0.5, pro: true, custom: [], recent: [], ai: { d: '', n: 0 },
      weights: [72.4, 72.1, 71.9, 71.2, 71.4, 70.8, 70.5, 70.1, 70.2, 69.8, 69.4].map((kg, i) => ({ d: day(-30 + i * 3), kg })),
      fast: { plan: 16, start: t - 13.4 * 36e5, log: [1, 2, 3, 4].map((n) => ({ s: t - n * 864e5 - 17 * 36e5, e: t - n * 864e5 - 0.5 * 36e5, g: 16 })) } }),
  };
  for (let i = 0; i < 28; i++) {
    const dinner = e('d', f[2], f[7], 430 + ((i * 73) % 260), 34, 40, 14);
    data['mampf:d-' + day(-i)] = JSON.stringify({ e: i ? [...full, dinner] : full, ml: i ? 2250 : 1500, sp: i % 3 === 0 ? [{ n: f[10], min: 30, k: 260, t }] : [] });
  }
  const start = day(-4), ok = (s) => Object.fromEntries([...s].map((c, i) => [day(-4 + i), { kcal: c === '1', water: true, protein: true, log: true, sport: true, perfect: c === '1' }]));
  const shared = {
    challenges: { u1: { owner: 'u1', type: 'kcal', days: 7, start, code: 'MAMPF7', at: t, mode: 'team', theme: 'reise', stake: '' } },
    progress: Object.fromEntries(['11111', '11011', '10111'].map((s, i) => ['u' + (i + 1), { uid: 'u' + (i + 1), joined: 'u1', days: ok(s), nudges: [], jokers: [], mood: 'ok', at: t, name: x.names[i] }])),
  };
  return { data, shared, reply: x.reply };
}

function native({ data, shared, reply }) {
  if (!localStorage.getItem('mampf:profile')) for (const k in data) localStorage.setItem(k, data[k]);
  const snap = (id, d) => ({ id, exists: !!d, data: () => d && JSON.parse(JSON.stringify(d)) });
  const coll = (c) => ({
    doc: (id) => ({ id, get: async () => snap(id, (shared[c] || {})[id]), set: async (v) => { (shared[c] ||= {})[id] = v; }, delete: async () => {} }),
    where: (f, _o, v) => ({ get: async () => ({ docs: Object.entries(shared[c] || {}).filter(([, d]) => d[f] === v).map(([i, d]) => snap(i, d)) }) }),
  });
  window.__mampfShared = { uid: 'u1', db: { collection: coll }, user: { id: async () => 'u1', profiles: async (ids) => Object.fromEntries(ids.map((i) => [i, { name: shared.progress[i]?.name }])) } };
  window.__mampfNative = { platform: 'ios', store: true, apple: true, ios: true, send() {}, call: async () => ({ err: 'x' }) };
  const sample = async (_i, o) => { o?.onText?.({ text: reply }); return { text: reply }; };
  sample.json = async () => ({ items: [] });
  window.claude = { use: async (n) => (n === 'sample' ? sample : null) };
}

const W = 402, H = 812;
const SHOTS = [
  async () => {},
  async (p, x) => { await p.locator('.add[data-meal=d]').click(); await p.fill('#q', x.q); await p.waitForTimeout(500); },
  async (p, x) => { await p.click('.tabs [data-v=coach]'); await p.fill('#cIn', x.ask); await p.click('#cSend'); await p.waitForTimeout(400); },
  async (p) => { await p.click('.tabs [data-v=prog]'); },
  async (p) => { await p.click('.tabs [data-v=friends]'); await p.waitForTimeout(400); },
  async (p) => { await p.click('.tabs [data-v=me]'); await p.click('#meNav [data-me=stats]'); await p.waitForTimeout(300); await p.evaluate(() => window.scrollTo(0, 188)); },
];

const font = readFileSync(join(root, 'assets/www/index.html'), 'utf8').match(/@font-face\{font-family:Jakarta[^}]*\}/)[0];
const frame = (img, [a, b]) => `<!doctype html><meta charset=utf-8><style>${font}
*{box-sizing:border-box}body{margin:0;width:1320px;height:2868px;overflow:hidden;background:#faf6ee;font-family:Jakarta;color:#1b1712;text-align:center}
h1{font-size:112px;line-height:1.08;font-weight:800;letter-spacing:-3px;margin:0;padding:150px 50px 0}p{font-size:58px;font-weight:600;margin:22px 0 0;color:#5c544a}
.ph{position:absolute;left:125px;top:560px;width:1070px;border:18px solid #1b1712;border-radius:150px;overflow:hidden;background:#ffd23f;box-shadow:0 40px 110px rgba(70,45,0,.28)}
.st{height:142px;display:flex;justify-content:space-between;align-items:center;padding:22px 92px 0;font-size:46px;font-weight:700;position:relative;background:#ffd23f}
.st:after{content:"";position:absolute;left:50%;top:34px;width:300px;height:86px;margin-left:-150px;border-radius:50px;background:#1b1712}.st i{width:66px;height:31px;border:4px solid #1b1712;border-radius:10px;background:#1b1712}
img{display:block;width:100%}</style><h1>${a}</h1><p>${b}</p><div class=ph><div class=st><span>18:41</span><i></i></div><img src="data:image/png;base64,${img}"></div>`;

const errors = [];
await Promise.all(Object.keys(TX).map(async (l) => {
  const b = await chromium.launch({ args: ['--lang=' + (l === 'de' ? 'de-DE' : 'en-GB')], env: { ...process.env, LANGUAGE: l === 'de' ? 'de' : 'en_GB', LC_ALL: l === 'de' ? 'de_DE.UTF-8' : 'en_GB.UTF-8' } });
  mkdirSync(join(out, l), { recursive: true });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, timezoneId: 'Europe/Berlin', locale: l === 'de' ? 'de-DE' : 'en-GB' });
  await c.addInitScript(native, seed(l));
  const fc = await b.newContext({ viewport: { width: 1320, height: 2868 }, deviceScaleFactor: 1 });
  for (const [i, act] of SHOTS.entries()) {
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(`${l}/${i + 1}: ${e.message}`));
    await p.clock.setFixedTime(NOW);
    await p.goto(url);
    await p.waitForTimeout(1500);
    await p.addStyleTag({ content: 'input[type=time]{appearance:none;border:0!important;background:#efebe2!important;border-radius:12px!important;padding:8px 12px!important}input[type=time]::-webkit-calendar-picker-indicator{display:none}#toast,.toast{display:none!important}' });
    await p.evaluate(() => window.__mampfPro({ ready: true, active: true, until: null, willRenew: true, year: null, month: null }));
    await p.waitForTimeout(200);
    await act(p, TX[l]);
    await p.waitForTimeout(500);
    const img = (await p.screenshot()).toString('base64');
    await p.close();
    const f = await fc.newPage();
    await f.setContent(frame(img, TX[l].cap[i]));
    await f.evaluate(() => document.fonts.ready);
    await f.screenshot({ path: join(out, l, `${i + 1}.png`) });
    await f.close();
  }
  await b.close();
}));
server.close();
if (errors.length) console.log(errors.join('\n'));
console.log('Fertig: ' + out);
