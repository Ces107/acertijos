// node build.mjs [YYYY-MM-DD] : writes site/ with the riddles already out on that day (without a date, today in Madrid). GitHub runs it every night.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'fs'; import { createHash } from 'crypto';
const R = new URL('./', import.meta.url), rd = (f) => readFileSync(new URL(f, R), 'utf8'), day = process.argv[2] || new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
const D = JSON.parse(rd('data/acertijos.json')), G = JSON.parse(rd('data/dibujos.json')), defs = rd('data/defs.svg'), U = 'https://cesio.es/acertijos/', BOOK = 'https://www.amazon.es/dp/B0HY1WH7JN';
const out = (x) => x.n < 13 ? '2026-12-29' : new Date(Date.UTC(2026, 11, 30 + x.n - 13)).toISOString().slice(0, 10), L = D.filter((x) => out(x) <= day), last = L.at(-1), more = L.length < D.length;
const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), v = createHash('sha1').update(rd('src/estilo.css') + rd('src/acertijos.js')).digest('hex').slice(0, 8);
const svg = (x, small) => `<svg viewBox="${G[x.n].vb}" ${small ? 'aria-hidden="true"' : `role="img" aria-label="${e(G[x.n].alt)}"`}>${small ? G[x.n].svg.replace(/<g class="a">.*?<\/g>/gs, '') : G[x.n].svg}</svg>`;
const wa = (x) => 'https://wa.me/?text=' + encodeURIComponent(`${x.q}\n\n${U}${x.s}/?de=wa`);
const riddle = (x, cab, next, own) => `<section class="ac" data-n="${x.n}" data-s="${x.s}">
<div class="cab">${cab}</div>
<div class="dib">${svg(x)}</div>
<div class="txt">${own ? `<h1 class="tit">${e(x.t)}</h1>` : `<h2 class="tit"><a href="/acertijos/${x.s}/">${e(x.t)}</a></h2>`}
<p class="q">${e(x.q)}</p>
<div class="bot"><details><summary>Ver la respuesta</summary><p class="r1">${e(x.a)}</p>${x.w ? `<p class="r2">${e(x.w)}</p>` : ''}<p class="lib">Más retos con mapas, en papel: <a href="${BOOK}" rel="noopener">Enigmas en el mapa de España</a></p></details>
<a class="env" href="${e(wa(x))}" rel="noopener" aria-label="Enviar este acertijo a alguien, sin la respuesta">Enviar</a><a class="sig" href="${next}">Otro</a></div></div></section>`;
const sheet = (l, h) => `<section class="todos" id="todos"><h2>${h}</h2>${more ? '<p>Cada día sale uno nuevo, hasta el 31 de enero.</p>' : ''}<ul class="hoja">${l.map((x) => `<li><a href="/acertijos/${x.s}/">${svg(x, true)}${e(x.t)}</a></li>`).join('')}</ul></section>`;
const foot = `<footer><p>Los mapas están hechos con los límites oficiales del Instituto Geográfico Nacional (CC BY 4.0 ign.es). Los habitantes son del INE.</p><p>Contamos cuántas veces se abre cada acertijo, sin nombres y sin cookies.</p><p>Acertijos de <a href="https://cesio.es/">Cesio</a>. Si encuentras un error u otra respuesta que valga, escribe a <a href="mailto:cesio@cesio.es">cesio@cesio.es</a>.</p></footer>`;
const page = (o) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${e(o.title)}</title><meta name="description" content="${e(o.desc)}">${o.no ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${o.url}">`}
<meta name="theme-color" content="#5a1a1a"><link rel="icon" href="/acertijos/icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/acertijos/icono.png">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="Cesio"><meta property="og:url" content="${o.url}"><meta property="og:title" content="${e(o.og || o.title)}"><meta property="og:description" content="${e(o.desc)}"><meta property="og:image" content="${U}img/${o.img}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/acertijos/besley.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/acertijos/estilo.css?v=${v}">${o.head || ''}</head>
<body data-n="${o.n}"><svg class="defs" aria-hidden="true"><defs>${defs}</defs></svg>
${o.body}
${foot}<script src="/acertijos/acertijos.js?v=${v}"></script></body></html>
`;
const S = new URL('site/', R), wr = (f, s) => { mkdirSync(new URL('./', new URL(f, S)), { recursive: true }); writeFileSync(new URL(f, S), s); };
if (existsSync(S)) { rmSync(S, { recursive: true }); } mkdirSync(S);
const F = last.n > 12 ? [last, ...L.filter((x) => x !== last)] : L, big = F.slice(0, 13);
const brand = '<a href="https://cesio.es/">Cesio</a>', back = `<a class="volver" href="/acertijos/">Acertijos para adultos</a>`;
wr('index.html', page({ n: -1, url: U, img: 'portada', title: `${L.length} acertijos para adultos con respuesta, nuevos y con el mapa de España`, og: 'Acertijos con el mapa de España', desc: 'Acertijos nuevos para leer en voz alta y pensar con el mapa de España delante. La respuesta sale al tocar, y puedes enviar uno sin ella.',
  body: big.map((x, i) => riddle(x, i ? '' : `<h1>Acertijos para adultos, con respuesta</h1>${brand}`, '#todos')).join('\n') + sheet(L, `Los ${L.length} acertijos`) }));
for (const x of L) {
  const i = L.indexOf(x), nx = L[(i + 1) % L.length];
  wr(x.s + '/index.html', page({ n: x.n, url: U + x.s + '/', img: x.n, title: `${x.t}: acertijo con respuesta`, og: x.t, desc: x.q, body: riddle(x, back + brand, `/acertijos/${nx.s}/`, true) + sheet([...L.slice(i + 1), ...L.slice(0, i)], 'Más acertijos') }));
}
// a wrong address: the riddle whose name has the same words, or the sheet with all of them
const stop = new Set('el la los las de del que a en un una y se por mi me al con cuatro tres cinco dos'.split(' ')), W = L.map((x) => [x.s, x.s.split('-').filter((w) => !stop.has(w))]);
wr('404.html', page({ n: -1, no: true, url: U, img: 'portada', title: 'Ese acertijo no existe', desc: 'La dirección puede estar mal escrita. Estos son los acertijos que hay.', head: `<script>(()=>{const L=${JSON.stringify(W)},t=decodeURIComponent(location.pathname).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').split(/[^a-z0-9]+/).filter(Boolean).slice(1),P=L.map(([s,w])=>[s,t.filter((x)=>w.includes(x)).length]).sort((a,b)=>b[1]-a[1]);if(P[0][1]&&(!P[1]||P[0][1]>P[1][1])&&!location.pathname.includes('/'+P[0][0]+'/')){location.replace('/acertijos/'+P[0][0]+'/'+location.search)}})()</script>`,
  body: `<section class="todos" style="border:0"><h1>Ese acertijo no existe</h1><p>La dirección puede estar mal escrita, o todavía no ha salido.</p></section>` + sheet(L, 'Los que hay') }));
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[['', out(last)], ...L.map((x) => [x.s + '/', out(x)])].map(([u, d]) => `<url><loc>${U}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
for (const f of ['estilo.css', 'acertijos.js', 'besley.woff2', 'icono.svg', 'icono.png']) { if (existsSync(new URL('src/' + f, R))) { cpSync(new URL('src/' + f, R), new URL(f, S)); } }
mkdirSync(new URL('img/', S)); for (const f of ['portada', ...L.map((x) => x.n)]) { if (existsSync(new URL(`img/${f}.png`, R))) { cpSync(new URL(`img/${f}.png`, R), new URL(`img/${f}.png`, S)); } }
cpSync(new URL('OFL.txt', R), new URL('OFL.txt', S)); writeFileSync(new URL('.nojekyll', S), ''); console.log(day, L.length, 'riddles, the last one', last.s);
