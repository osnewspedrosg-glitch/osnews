// node --test anibal-web/logic.test.mjs — Aníbal web logic, ported from the Aníbal 2.0 APK.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('./apk-data.js');
require('./web-i18n.js');
const L = require('./logic.js');
const day = (y, m, d) => new Date(y, m - 1, d, 12);

test('search engines and address bar', () => {
  assert.equal(L.searchUrl('duckduckgo', 'precio luz'), 'https://duckduckgo.com/?q=precio+luz');
  assert.match(L.searchUrl('google', 'a b'), /^https:\/\/www\.google\.com\/search\?q=a\+b$/);
  assert.match(L.searchUrl('brave', 'x'), /^https:\/\/search\.brave\.com\/search\?q=x$/);
  assert.equal(L.resolveInput('elpais.com', 'duckduckgo'), 'https://elpais.com');
  assert.match(L.resolveInput('qué tiempo hace', 'bing'), /^https:\/\/www\.bing\.com\/search\?q=/);
  assert.equal(L.wikiUrl('fr', 'Mar Menor'), 'https://fr.wikipedia.org/w/index.php?search=Mar+Menor');
  assert.match(L.newsHomeUrl('de'), /hl=de&gl=DE&ceid=DE:de/);
  assert.match(L.translateUrl('zh', 'https://efe.com/a'), /tl=zh-CN&u=https%3A%2F%2Fefe\.com%2Fa/);
  assert.match(L.xIntentUrl('Hola', 'https://e.com'), /^https:\/\/x\.com\/intent\/post\?text=Hola&url=https%3A%2F%2Fe\.com$/);
});

test('bot commands in 8 languages (same tables as the APK)', () => {
  const cases = [
    ['abre una pestaña con EFE', 'NEW_TAB', 'efe'], ['busca precio de la luz', 'SEARCH', 'precio de la luz'], ['resume esta página', 'SUMMARY', ''],
    ['search electricity prices', 'SEARCH', 'electricity prices'], ['cherche prix de l\'électricité', 'SEARCH', null], ['suche Strompreis', 'SEARCH', 'Strompreis'],
    ['pesquisa preço da luz', 'SEARCH', 'preço da luz'], ['riassumi', 'SUMMARY', ''], ['ابحث عن أسعار الكهرباء', 'SEARCH', 'أسعار الكهرباء'],
    ['搜索 电价', 'SEARCH', '电价'], ['新闻', 'NEWS', ''], ['¿es fiable?', 'FACTCHECK', ''], ['noticias', 'NEWS', ''], ['ayuda', 'HELP', ''],
    ['pregunta a grok qué pasa en el Mar Menor', 'GROK', 'qué pasa en el Mar Menor'], ['¿quién ganó el partido?', 'ASK_PAGE', '¿quién ganó el partido?'],
    ['modo concentración', 'FOCUS', ''], ['hola', 'GREETING', ''], ['elpais.com', 'OPEN', 'elpais.com']
  ];
  for (const [s, type, arg] of cases) {
    const c = L.parse(s);
    assert.equal(c.type, type, s);
    if (arg !== null) assert.equal(c.arg, arg, s);
  }
  assert.equal(L.siteUrl('efe'), 'https://efe.com/');
});

test('extractive summary and answers never invent', () => {
  const text = 'El Ayuntamiento de Cartagena aprobó ayer un plan para proteger el Mar Menor. El plan incluye 12 millones de euros para filtros verdes. La oposición criticó que llega tarde y pidió más controles. Los filtros verdes se instalarán en la rambla del Albujón antes de 2027. El alcalde dijo que el Mar Menor es la prioridad del municipio.';
  const s = L.summarize(text, 2);
  assert.equal(s.length, 2);
  for (const x of s) assert.ok(text.includes(x));
  assert.match(L.answer('¿Cuánto dinero incluye el plan?', text, 1)[0], /12 millones/);
  assert.equal(L.answer('¿Quién ganó el mundial de 1930?', text, 1).length, 0);
});

test('agenda: bot ↔ agenda ↔ gift search', () => {
  const ev = L.parseSave('apunta el cumple de mi madre el 12 de marzo', day(2026, 12, 1));
  assert.equal(ev.month, 3); assert.equal(ev.day, 12); assert.equal(ev.year, 0);
  assert.equal(L.searchFor(ev, 'es'), 'regalos para una madre');
  assert.equal(L.searchFor(ev, 'en'), 'gifts for a mother');
  assert.equal(L.daysUntil(ev, day(2027, 3, 9)), 3);
  assert.equal(L.upcoming([ev], day(2027, 3, 9), 7).length, 1);
  assert.ok(L.daysUntil(ev, day(2027, 3, 13)) > 300);
  const en = L.parseSave("note mom's birthday on March 12");
  assert.ok(en && en.month === 3 && en.day === 12);
  assert.equal(L.findDates('El concierto será el 14 de febrero de 2027 y la feria el 2027-05-03.').length, 2);
  assert.equal(L.formatDate('de', 3, 12), '12. März');
});

test('deals: local wish, store search links, no affiliates', () => {
  const w = L.parseWish('quiero comprarme un portátil por menos de 600 €');
  assert.equal(w.query, 'portátil'); assert.equal(w.budget, 600);
  const links = L.dealLinks(w, 'es', 'duckduckgo');
  assert.ok(links.some((l) => l.url.includes('idealo.es')) && links.some((l) => l.url.includes('pccomponentes')));
  for (const l of links) assert.ok(!/tag=|affid|utm_/.test(l.url), l.url);
  const a = L.rotate(w, 'es', 'duckduckgo', 3)[0].url, b = L.rotate(w, 'es', 'duckduckgo', 3)[0].url;
  assert.notEqual(a, b);
  assert.ok(L.isStop('ya está')); assert.ok(!L.isStop('quiero un portátil'));
});

test('guardian, focus, help', () => {
  assert.ok(L.isCheckout('https://tienda.es/checkout'));
  assert.ok(L.isShopping('https://www.amazon.es/s?k=x'));
  assert.ok(!L.isShopping('https://elpais.com/'));
  assert.equal(L.daysUntilPayday(day(2026, 12, 20), 25), 5);
  assert.equal(L.daysUntilPayday(day(2026, 12, 30), 25), 26);
  const sites = L.focusNormalize('https://www.X.com/home, youtube ;tiktok.com');
  assert.equal(sites, 'x.com,youtube.com,tiktok.com');
  assert.ok(L.isBlockedNow(sites, 2000, 'mobile.x.com', 1000));
  assert.ok(!L.isBlockedNow(sites, 2000, 'mobile.x.com', 3000));
  assert.ok(L.isDistress('no quiero vivir')); assert.ok(!L.isDistress('busca recetas'));
});

test('PIN hash and texts in 8 languages', async () => {
  assert.ok(L.validPin('1234') && !L.validPin('12') && !L.validPin('abcd'));
  const h = await L.hashPin('s', '1234');
  assert.equal(h.length, 64); assert.equal(h, await L.hashPin('s', '1234'));
  for (const l of L.LANGS) {
    for (const k of ['title', 'web_help', 'honest', 'bot_hint', 'gift_mother', 'help_text', 'credit']) assert.ok(L.t(l, k) && L.t(l, k) !== k, l + ' ' + k);
  }
  assert.equal(L.fromLocale('pt-BR'), 'pt');
  assert.equal(L.fromLocale('xx'), 'es');
});

test('every text key used by app.js exists', () => {
  const src = fs.readFileSync(new URL('./app.js', import.meta.url), 'utf8');
  const keys = new Set([...src.matchAll(/\btrf?\('([a-z_0-9]+)'/g), ...src.matchAll(/setText\('[^']+', '([a-z_0-9]+)'\)/g)].map((m) => m[1]));
  for (const k of keys) assert.notEqual(L.t('es', k), k, k);
});

test('page: OG tags, GoatCounter, credit, APK 1.3 link', () => {
  const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  assert.match(html, /og:image" content="https:\/\/osnewspedrosg-glitch\.github\.io\/osnews\/anibal-web\/og-anibal-web\.png"/);
  assert.match(html, /twitter:card" content="summary_large_image"/);
  assert.match(html, /data-goatcounter="https:\/\/osnews-may\.goatcounter\.com\/count"/);
  assert.match(html, /contador-osnews\.js" data-uso="\/osnews\/anibal-web\/uso"/);
  assert.match(html, /Autores: Pedro Sánchez Gómez \(Mar Menor\) y su bot de Grok/);
  assert.match(html, /anibal-v1\.3\/Anibal-OSNews-v1\.3\.apk/);
  assert.ok(fs.existsSync(new URL('./og-anibal-web.png', import.meta.url)));
});
