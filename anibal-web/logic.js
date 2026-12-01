/* Aníbal web · lógica pura, portada de la APK Aníbal 2.0 (Smart, BotBrain, Agenda, Deals, Focus, Guardian, Help, I18n).
   Sin red, sin IA: todo lo que devuelve sale de tablas o del texto que da el usuario. Funciona en el navegador y en Node. */
(function (root) {
  'use strict';
  const D = root.ANIBAL_DATA;
  const W = root.ANIBAL_WEB_TEXT || {};
  const LANGS = ['es', 'en', 'fr', 'de', 'pt', 'it', 'ar', 'zh'];
  const NAMES = ['Español', 'English', 'Français', 'Deutsch', 'Português', 'Italiano', 'العربية', '中文'];
  const SITE = 'https://osnewspedrosg-glitch.github.io/osnews/';

  const idx = (l) => Math.max(0, LANGS.indexOf(l));
  const supported = (l) => LANGS.indexOf(l) >= 0;
  function fromLocale(tag) {
    const l = String(tag || '').toLowerCase().split(/[-_]/)[0];
    return supported(l) ? l : 'es';
  }
  function t(lang, key) {
    const row = W[key] || (D.I18N && D.I18N[key]);
    if (!row) return key;
    const v = row[idx(lang)];
    return v ? v : row[0];
  }
  function f(lang, key) {
    let s = t(lang, key);
    for (let i = 2; i < arguments.length; i++) s = s.split('{' + (i - 2) + '}').join(String(arguments[i]));
    return s;
  }

  // ---------- Smart: folding, sentences, extractive summary and answers
  const STOP = new Set(D.STOP);
  const fold = (s) => (s == null ? '' : String(s).toLowerCase().normalize('NFD').replace(/\p{M}+/gu, ''));
  function foldKeep(s) {
    if (s == null) return '';
    let out = '';
    for (const c of String(s)) {
      const n = c.toLowerCase().normalize('NFD').replace(/\p{M}+/gu, '');
      // keep one UTF-16 unit per input unit so offsets stay valid
      out += n.length ? (n.length === c.length ? n : n[0] + (c.length > 1 ? c.slice(1) : '')) : c;
    }
    return out;
  }
  const isCjk = (c) => c >= '\u4e00' && c <= '\u9fff';
  const countCjk = (s) => { let n = 0; for (const c of s) if (isCjk(c)) n++; return n; };
  function tokens(s) {
    const out = [];
    for (const w of fold(s).split(/[^\p{L}\p{N}]+/u)) {
      if (!w) continue;
      if ([...w].some(isCjk)) {
        const a = [...w];
        for (let i = 0; i + 1 < a.length; i++) if (isCjk(a[i]) && isCjk(a[i + 1])) out.push(a[i] + a[i + 1]);
        continue;
      }
      if (w.length >= 3 && !STOP.has(w)) out.push(w);
    }
    return out;
  }
  const SUF = ['aciones', 'iciones', 'amente', 'mente', 'acion', 'icion', 'ciones', 'cion', 'idades', 'idad', 'ismos', 'ismo', 'istas', 'ista', 'es', 's'];
  function stem(w) {
    for (const x of SUF) if (w.length > x.length + 3 && w.endsWith(x)) return w.slice(0, w.length - x.length);
    return w;
  }
  function sentences(text) {
    const out = [];
    if (!text) return out;
    for (const block of String(text).split(/\n+/)) {
      const b = block.trim().replace(/\s+/g, ' ');
      const cjkBlock = b.length > 0 && countCjk(b) * 3 > b.length;
      if (b.length < (cjkBlock ? 15 : 40)) continue;
      for (const s of b.split(/(?<=[.!?…])\s+(?=[\p{Lu}¿¡"«(\u0600-\u06ff])|(?<=[。！？؟])/u)) {
        const x = s.trim();
        const cjk = countCjk(x) * 3 > x.length;
        if (cjk ? x.length >= 12 && x.length <= 200 : x.length >= 40 && x.length <= 450 && x.split(' ').length >= 6) out.push(x);
      }
    }
    return out;
  }
  function summarize(text, n) {
    const sents = sentences(text);
    if (!sents.length || n <= 0) return [];
    const freq = new Map();
    for (const s of sents) for (const w of tokens(s)) { const k = stem(w); freq.set(k, (freq.get(k) || 0) + 1); }
    const score = sents.map((s, i) => {
      const tk = tokens(s);
      if (!tk.length) return 0;
      let sum = 0;
      for (const w of tk) sum += freq.get(stem(w));
      return (sum / Math.sqrt(tk.length)) * (i < 3 ? 1.25 : i < 8 ? 1.1 : 1.0);
    });
    const order = sents.map((_, i) => i).sort((a, b) => score[b] - score[a] || a - b);
    const pick = [];
    const seen = new Set();
    for (const i of order) {
      if (pick.length >= n) break;
      const k = fold(sents[i]);
      if (seen.has(k)) continue;
      seen.add(k);
      pick.push(i);
    }
    return pick.sort((a, b) => a - b).map((i) => sents[i]);
  }
  function answer(question, text, max) {
    const q = new Set(tokens(question).map(stem));
    if (!q.size) return [];
    const sents = sentences(text);
    const score = sents.map((s) => { const hit = new Set(); for (const w of tokens(s)) { const k = stem(w); if (q.has(k)) hit.add(k); } return hit.size; });
    const need = q.size >= 3 ? 2 : 1;
    return sents.map((_, i) => i).filter((i) => score[i] >= need)
      .sort((a, b) => score[b] - score[a] || a - b).slice(0, max).map((i) => sents[i]);
  }
  function cleanTitle(title) {
    let s = String(title || '').trim().replace(/\s+/g, ' ');
    s = s.replace(/\s+[|·–—-]\s+[^|·–—-]{2,40}$/, '');
    return s.length > 120 ? s.slice(0, 120) : s;
  }

  // ---------- AnibalLogic: engines and address bar
  const ENGINES = { duckduckgo: 'DuckDuckGo', google: 'Google', bing: 'Bing', brave: 'Brave Search' };
  const engineId = (e) => (ENGINES[e] ? e : 'duckduckgo');
  const engineName = (e) => ENGINES[engineId(e)];
  const enc = (s) => encodeURIComponent(s == null ? '' : String(s)).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  const encQ = (s) => enc(String(s || '').trim()).replace(/%20/g, '+');
  function searchUrl(engine, q) {
    const e = engineId(engine), qq = encQ(q);
    if (e === 'google') return 'https://www.google.com/search?q=' + qq;
    if (e === 'bing') return 'https://www.bing.com/search?q=' + qq;
    if (e === 'brave') return 'https://search.brave.com/search?q=' + qq;
    return 'https://duckduckgo.com/?q=' + qq;
  }
  const isWebUrl = (s) => /^https?:\/\//i.test(String(s || '').trim());
  function isBareHost(q) {
    q = String(q || '').trim();
    if (!q || /[\s\\]/.test(q)) return false;
    return /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#].*)?$/i.test(q) || /^(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:[/?#].*)?$/.test(q);
  }
  function resolveInput(q, engine) {
    q = String(q || '').trim();
    if (!q) return null;
    if (isWebUrl(q)) return q;
    if (isBareHost(q)) return 'https://' + q;
    return searchUrl(engine, q);
  }
  function hostOf(url) {
    if (!isWebUrl(url)) return null;
    try { return new URL(String(url).trim()).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return null; }
  }
  const hostMatches = (h, d) => !!h && (h === d || h.endsWith('.' + d));
  const wikiUrl = (lang, q) => 'https://' + LANGS[idx(lang)] + '.wikipedia.org/w/index.php?search=' + encQ(q);
  function newsParams(lang) { const n = D.NEWS[idx(lang)]; return 'hl=' + n[0] + '&gl=' + n[1] + '&ceid=' + n[2]; }
  const newsSearchUrl = (lang, q) => 'https://news.google.com/search?q=' + enc(q) + '&' + newsParams(lang);
  const newsHomeUrl = (lang) => 'https://news.google.com/?' + newsParams(lang);
  const newsEdition = (lang) => NAMES[idx(lang)] + ' · ' + D.NEWS[idx(lang)][3];
  const translateLang = (lang) => (lang === 'zh' ? 'zh-CN' : LANGS[idx(lang)]);
  function translateUrl(lang, urlOrText) {
    const s = String(urlOrText || '').trim();
    if (isWebUrl(s) || isBareHost(s)) return 'https://translate.google.com/translate?sl=auto&tl=' + translateLang(lang) + '&u=' + enc(isWebUrl(s) ? s : 'https://' + s);
    return 'https://translate.google.com/?sl=auto&tl=' + translateLang(lang) + '&text=' + enc(s) + '&op=translate';
  }
  function xIntentUrl(title, url) {
    let s = String(title || '').trim().replace(/\s+/g, ' ');
    if (s.length > 200) s = s.slice(0, 199).trim() + '…';
    if (s === url) s = '';
    let b = 'https://x.com/intent/post?';
    if (s) b += 'text=' + enc(s) + (url ? '&' : '');
    if (url) b += 'url=' + enc(url);
    return b;
  }
  const grokUrl = (q) => 'https://grok.com/?q=' + enc(q);
  const factCheckLinks = (engine, topic) => D.FACT_CHECKERS.map((fc) => ({ name: fc[0], url: searchUrl(engine, 'site:' + fc[1] + ' ' + cleanTitle(topic)) }));
  function compareLinks(lang, topic) {
    const q = cleanTitle(topic);
    const out = LANGS.map((l) => ({ name: '🗞 ' + newsEdition(l), url: newsSearchUrl(l, q) }));
    out.push({ name: '🌐 ' + t(lang, 'translate_title'), url: translateUrl(lang, q) });
    return out;
  }

  // ---------- BotBrain: commands in 8 languages (same tables as the APK)
  const rx = (src) => new RegExp(src, 'u');
  const full = (src) => new RegExp('^(?:' + src + ')$', 'u');
  const RULES = { A: D.RULES_A.map((r) => [r[0], full(r[1])]), B: D.RULES_B.map((r) => [r[0], full(r[1])]), C: D.RULES_C.filter((r) => r[0] !== 'ASK_PAGE').map((r) => [r[0], full(r[1])]) };
  const ASK = D.ASK.map(full);
  const PRE = D.PRE.map((p) => [rx(p[0]), p[1]]);
  const P = {};
  for (const k of ['P_NEW_TAB', 'P_INCOG', 'P_OPEN', 'P_SEARCH', 'P_GROK', 'P_FIND']) P[k] = full(D[k]);
  const TARGET = rx(D.TARGET);
  const PHRASES = D.PHRASES.map((r) => [r[0], r[1].split('|').map(fold)]);
  const PREFIXES = D.PREFIXES.map((r) => [r[0], r[1].split('|').map(fold).filter((x) => x.trim())]);
  const cmd = (type, arg) => ({ type, arg: String(arg == null ? '' : arg).trim() });
  function tail(orig, ft) {
    if (!ft) return '';
    const o = orig.replace(/[.!\s]+$/, '').trim();
    if (o.length >= ft.length) { const c = o.slice(o.length - ft.length); if (fold(c) === ft) return c.trim(); }
    return ft;
  }
  const target = (s) => String(s || '').trim().replace(TARGET, '').trim();
  function multi(tt, orig) {
    for (const [type, list] of PHRASES) {
      for (const ph of list) {
        if (tt === ph || tt === ph + '?' || (/[\u0600-\u06ff\u4e00-\u9fff]/.test(ph) && tt.startsWith(ph) && tt.length <= ph.length + 6)) return cmd(type, '');
      }
    }
    for (const [type, list] of PREFIXES) {
      for (const px of list) {
        if (tt.startsWith(px) && tt.length > px.length) {
          let rest = tail(orig, tt.slice(px.length).trim());
          if (type === 'OPEN' || type === 'NEW_TAB') rest = target(rest);
          return cmd(type, rest);
        }
      }
    }
    return null;
  }
  function parse(raw) {
    let tt = fold(raw).trim();
    for (const [re, rep] of PRE) tt = tt.replace(re, rep);
    tt = tt.trim();
    const orig = String(raw || '').trim();
    if (!tt) return cmd('HELP');
    for (const [type, re] of RULES.A) if (re.test(tt)) return cmd(type);
    let m;
    if ((m = P.P_FIND.exec(tt))) return cmd('FIND', tail(orig, m[1]));
    if ((m = P.P_GROK.exec(tt))) return cmd('GROK', tail(orig, m[1]));
    if ((m = P.P_INCOG.exec(tt))) return cmd('INCOGNITO', target(m[1]));
    if ((m = P.P_NEW_TAB.exec(tt))) return cmd('NEW_TAB', target(m[1] != null ? m[1] : m[2]));
    for (const [type, re] of RULES.B) if (re.test(tt)) return cmd(type);
    const ml = multi(tt, orig);
    if (ml) return ml;
    for (const [type, re] of RULES.C) if (re.test(tt)) return cmd(type);
    if ((m = P.P_SEARCH.exec(tt))) return cmd('SEARCH', tail(orig, m[1]));
    if ((m = P.P_OPEN.exec(tt))) return cmd('OPEN', target(m[1]));
    if (/[?？؟]$/.test(orig) || ASK.some((re) => re.test(tt))) return cmd('ASK_PAGE', orig);
    if (isWebUrl(orig) || isBareHost(orig)) return cmd('OPEN', orig);
    return cmd('UNKNOWN', orig);
  }
  function siteUrl(name) {
    const n = fold(name).trim();
    if (!n) return null;
    if (D.SITES[n]) return D.SITES[n];
    if (isWebUrl(String(name).trim())) return String(name).trim();
    if (isBareHost(n)) return 'https://' + n;
    return null;
  }

  // ---------- Agenda
  const MONTH_ALTS = [];
  D.MONTHS.forEach((lang) => lang.forEach((m, i) => m.split('|').forEach((a) => MONTH_ALTS.push([fold(a), i + 1]))));
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const MON = [...new Set(MONTH_ALTS.map((x) => x[0]))].sort((a, b) => b.length - a.length).map(reEsc).join('|');
  function monthOf(w) {
    const x = fold(w).replace(/\./g, '');
    const hit = MONTH_ALTS.find((m) => m[0] === x);
    return hit ? hit[1] : 0;
  }
  const P_DMY = new RegExp('(?<![\\p{L}\\d])(\\d{1,2})(?:º|er|\\.)?\\s*(?:de\\s+|di\\s+)?(' + MON + ')\\.?(?:\\s*(?:de\\s+|del\\s+|,\\s*)?(\\d{4}))?(?![\\p{L}])', 'gu');
  const P_MDY = new RegExp('(?<![\\p{L}])(' + MON + ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?(?![\\p{L}\\d])', 'gu');
  const P_ZH = /(?:(\d{4})年)?(\d{1,2})月(\d{1,2})[日号]/g;
  const P_NUM = /(?<!\d)(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?!\d)/g;
  const P_ISO = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/g;
  const daysIn = (y, m) => new Date(y || 2024, m, 0).getDate();
  const valid = (y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m) && (y === 0 || (y >= 1900 && y <= 2200));
  function findDates(text) {
    const out = [];
    if (!text) return out;
    const s = foldKeep(text);
    const add = (y, mo, d, st, en) => { const yy = y ? parseInt(y, 10) : 0, dd = parseInt(d, 10); if (valid(yy, mo, dd)) out.push({ year: yy, month: mo, day: dd, start: st, end: en }); };
    for (const m of s.matchAll(P_DMY)) add(m[3], monthOf(m[2]), m[1], m.index, m.index + m[0].length);
    for (const m of s.matchAll(P_MDY)) add(m[3], monthOf(m[1]), m[2], m.index, m.index + m[0].length);
    for (const m of s.matchAll(P_ZH)) add(m[1], parseInt(m[2], 10), m[3], m.index, m.index + m[0].length);
    for (const m of s.matchAll(P_ISO)) add(m[1], parseInt(m[2], 10), m[3], m.index, m.index + m[0].length);
    for (const m of s.matchAll(P_NUM)) add(m[3], parseInt(m[2], 10), m[1], m.index, m.index + m[0].length);
    out.sort((a, b) => a.start - b.start);
    const clean = [];
    let last = -1;
    for (const x of out) if (x.start >= last) { clean.push(x); last = x.end; }
    return clean;
  }
  const noon = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  function daysUntil(e, today) {
    const tday = noon(today || new Date());
    const y = e.year === 0 ? tday.getFullYear() : e.year;
    let d = new Date(y, e.month - 1, Math.min(e.day, daysIn(y, e.month)), 12);
    if (e.year === 0 && d < tday) { const y2 = y + 1; d = new Date(y2, e.month - 1, Math.min(e.day, daysIn(y2, e.month)), 12); }
    const diff = Math.round((d - tday) / 86400000);
    return diff < 0 ? -1 : diff;
  }
  function upcoming(events, today, days) {
    return events.filter((e) => { const n = daysUntil(e, today); return n >= 0 && n <= days; })
      .sort((a, b) => daysUntil(a, today) - daysUntil(b, today));
  }
  function kindOf(title) {
    const s = fold(title);
    if (D.BIRTHDAY.some((k) => s.includes(k))) return 'BIRTHDAY';
    if (D.ANNIV.some((k) => s.includes(k))) return 'ANNIVERSARY';
    return 'OTHER';
  }
  function whoOf(title) {
    const s = ' ' + fold(title) + ' ';
    for (const w of D.WHO) {
      for (let i = 1; i < w.length; i++) {
        const k = w[i];
        const latin = /^[a-z\- ]+$/.test(k);
        if (latin ? new RegExp('(?<![a-z])' + reEsc(k) + '(?![a-z])').test(s) : s.includes(k)) return w[0];
      }
    }
    return '';
  }
  function searchFor(e, lang) {
    const k = kindOf(e.title), who = whoOf(e.title);
    if (k === 'BIRTHDAY') return t(lang, who ? 'gift_' + who : 'gift_generic');
    if (k === 'ANNIVERSARY') return t(lang, 'anniv_ideas');
    return null;
  }
  const P_SAVE = full(D.P_SAVE_VERB.replace(/^\^/, '').replace(/\$$/, ''));
  function newId() {
    const b = new Uint8Array(8);
    (root.crypto || require('crypto').webcrypto).getRandomValues(b);
    return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  function nextYear(month, day, today) {
    const y = (today || new Date()).getFullYear();
    return daysUntil({ year: y, month, day }, today) < 0 ? y + 1 : y;
  }
  function parseSave(text, today) {
    if (!text) return null;
    const raw = String(text).trim();
    const zh = /[\u4e00-\u9fff]/.test(raw);
    const v = P_SAVE.exec(zh ? raw : foldKeep(raw));
    if (!v) return null;
    const rest = raw.slice(raw.length - v[1].length);
    const ds = findDates(rest);
    if (!ds.length) return null;
    const d = ds[0];
    let title = (rest.slice(0, d.start) + ' ' + rest.slice(d.end)).trim();
    title = title.replace(/\s+(?:el|la|le|il|am|on|em|no|في|日)\s*$/iu, '')
      .replace(/^(?:que\s+|el\s+|la\s+|the\s+|le\s+|il\s+|das\s+|den\s+|o\s+|a\s+)/iu, '')
      .replace(/[\s,.:;]+$/, '').trim();
    if (!title) return null;
    const k = kindOf(title);
    let year = k === 'OTHER' ? d.year : 0;
    if (k === 'OTHER' && year === 0) year = nextYear(d.month, d.day, today);
    return { id: newId(), title, year, month: d.month, day: d.day, source: 'anibal' };
  }
  function formatDate(lang, month, day) {
    if (month < 1 || month > 12) return '';
    const l = LANGS[idx(lang)];
    if (l === 'zh') return month + '月' + day + '日';
    if (l === 'en') return D.MONTHS_SHORT[1][month - 1] + ' ' + day;
    if (l === 'de') return day + '. ' + D.MONTHS_SHORT[3][month - 1];
    return day + ' ' + D.MONTHS_SHORT[idx(lang)][month - 1];
  }

  // ---------- Deals (search links only, no affiliates)
  const P_WISH = full(D.P_WISH.replace(/^\^/, '').replace(/\$$/, ''));
  const P_BUDGET = rx(D.P_BUDGET);
  const P_STOP = full(D.P_STOP.replace(/^\^/, '').replace(/\$$/, ''));
  function parseWish(text) {
    if (!text) return null;
    const raw = String(text).trim().replace(/[.!]+$/, '');
    const zh = /[\u4e00-\u9fff]/.test(raw);
    const m = P_WISH.exec(zh ? raw : foldKeep(raw));
    if (!m) return null;
    let rest = m[1], budget = 0;
    const b = P_BUDGET.exec(rest);
    if (b) { budget = parseInt(b[1], 10); rest = (rest.slice(0, b.index) + ' ' + rest.slice(b.index + b[0].length)).trim(); }
    rest = rest.replace(/^(?:un|una|unos|unas|a|an|une|ein|eine|einen|um|uma|uno)\s+/u, '')
      .replace(/[,\s]+(?:por|de|para|for|pour|fur|per)?\s*$/u, '').replace(/\s+/g, ' ').trim();
    if (rest.length < 2 || rest.length > 80) return null;
    if (!zh) { const r = raw.replace(/\s+/g, ' '); const i = foldKeep(r).indexOf(rest); if (i >= 0) rest = r.slice(i, i + rest.length); }
    return { id: newId(), query: rest, budget, rotation: 0, created: Date.now() };
  }
  const isStop = (text) => !!text && P_STOP.test(fold(text).replace(/[.!]+$/, '').trim());
  function dealLinks(w, lang, engine) {
    const q = w.query, e = enc(q);
    const qb = w.budget > 0 ? q + ' ' + f(lang, 'under_budget', w.budget) : q;
    const amz = w.budget > 0 ? '&rh=p_36%3A-' + w.budget * 100 : '';
    const L = (n, u) => ({ name: n, url: u });
    const gs = (tld, hl) => L('Google Shopping', 'https://www.google.' + tld + '/search?tbm=shop&hl=' + hl + '&q=' + enc(qb));
    const sets = {
      en: [gs('com', 'en'), L('idealo.co.uk', 'https://www.idealo.co.uk/mscat.html?q=' + e), L('Amazon.co.uk', 'https://www.amazon.co.uk/s?k=' + e + amz), L('Currys', 'https://www.currys.co.uk/search?q=' + e), L('eBay', 'https://www.ebay.co.uk/sch/i.html?_nkw=' + e + (w.budget > 0 ? '&_udhi=' + w.budget : ''))],
      fr: [gs('fr', 'fr'), L('idealo.fr', 'https://www.idealo.fr/prechcat.html?q=' + e), L('Amazon.fr', 'https://www.amazon.fr/s?k=' + e + amz), L('Fnac', 'https://www.fnac.com/SearchResult/ResultList.aspx?Search=' + e), L('Darty', 'https://www.darty.com/nav/recherche?text=' + e)],
      de: [gs('de', 'de'), L('idealo.de', 'https://www.idealo.de/preisvergleich/MainSearchProductCategory.html?q=' + e), L('geizhals.de', 'https://geizhals.de/?fs=' + e), L('Amazon.de', 'https://www.amazon.de/s?k=' + e + amz), L('MediaMarkt', 'https://www.mediamarkt.de/de/search.html?query=' + e)],
      pt: [gs('pt', 'pt'), L('KuantoKusta', 'https://www.kuantokusta.pt/search?q=' + e), L('Worten', 'https://www.worten.pt/search?query=' + e), L('Fnac.pt', 'https://www.fnac.pt/SearchResult/ResultList.aspx?Search=' + e), L('Amazon.es', 'https://www.amazon.es/s?k=' + e + amz)],
      it: [gs('it', 'it'), L('idealo.it', 'https://www.idealo.it/cerca.html?q=' + e), L('Trovaprezzi', 'https://www.trovaprezzi.it/categoria.aspx?libera=' + e), L('Amazon.it', 'https://www.amazon.it/s?k=' + e + amz), L('MediaWorld', 'https://www.mediaworld.it/it/search.html?query=' + e)],
      ar: [gs('com', 'ar'), L('Amazon.ae', 'https://www.amazon.ae/s?k=' + e + amz), L('Noon', 'https://www.noon.com/uae-en/search/?q=' + e), L('Jumia', 'https://www.jumia.com.eg/catalog/?q=' + e), L('eBay', 'https://www.ebay.com/sch/i.html?_nkw=' + e + (w.budget > 0 ? '&_udhi=' + w.budget : ''))],
      zh: [L('Google 购物', 'https://www.google.com/search?tbm=shop&hl=zh-CN&q=' + enc(qb)), L('京东 JD', 'https://search.jd.com/Search?keyword=' + e), L('淘宝 Taobao', 'https://s.taobao.com/search?q=' + e), L('什么值得买', 'https://search.smzdm.com/?s=' + e), L('AliExpress', 'https://www.aliexpress.com/wholesale?SearchText=' + e)],
      es: [gs('es', 'es'), L('idealo.es', 'https://www.idealo.es/resultados.html?q=' + e), L('PcComponentes', 'https://www.pccomponentes.com/buscar/?query=' + e), L('Amazon.es', 'https://www.amazon.es/s?k=' + e + amz), L('MediaMarkt', 'https://www.mediamarkt.es/es/search.html?query=' + e), L('El Corte Inglés', 'https://www.elcorteingles.es/search/?s=' + e), L('Wallapop', 'https://es.wallapop.com/app/search?keywords=' + e + (w.budget > 0 ? '&max_sale_price=' + w.budget : ''))]
    };
    const out = (sets[lang] || sets.es).slice();
    out.push(L(engineName(engine), searchUrl(engine, t(lang, 'deals_word') + ' ' + qb)));
    return out;
  }
  function rotate(w, lang, engine, n) {
    const all = dealLinks(w, lang, engine);
    const out = [];
    for (let i = 0; i < Math.min(n, all.length); i++) out.push(all[(w.rotation + i) % all.length]);
    w.rotation = (w.rotation + n) % all.length;
    return out;
  }

  // ---------- Help, Guardian, Focus
  const DISTRESS = D.DISTRESS.map(fold);
  const isDistress = (text) => { const s = fold(text); return !!text && DISTRESS.some((k) => s.includes(k)); };
  function isCheckout(url) {
    if (!isWebUrl(url)) return false;
    const u = String(url).toLowerCase();
    const rest = u.slice(u.indexOf('://') + 3);
    const sl = rest.indexOf('/');
    const host = sl >= 0 ? rest.slice(0, sl) : rest;
    let path = sl >= 0 ? rest.slice(sl) : '/';
    if (/^(?:checkout|pay|cart)\./.test(host)) return true;
    try { path = decodeURIComponent(path); } catch (e) { /* keep raw */ }
    return D.CHECKOUT.some((k) => path.includes(k));
  }
  const SHOP_HOSTS = ['amazon.', 'pccomponentes.com', 'mediamarkt.', 'elcorteingles.es', 'wallapop.com', 'idealo.', 'ebay.', 'aliexpress.com', 'fnac.', 'darty.com', 'currys.co.uk', 'worten.pt', 'kuantokusta.pt', 'trovaprezzi.it', 'mediaworld.it', 'geizhals.de', 'noon.com', 'jumia.', 'jd.com', 'taobao.com', 'smzdm.com', 'tbm=shop'];
  const isShopping = (url) => isCheckout(url) || SHOP_HOSTS.some((h) => String(url).toLowerCase().includes(h));
  function daysUntilPayday(now, payday) {
    const d = now.getDate();
    if (d <= payday) return payday - d;
    return daysIn(now.getFullYear(), now.getMonth() + 1) - d + payday;
  }
  function focusNormalize(raw) {
    const out = new Set();
    for (const p of String(raw || '').split(/[,;\s]+/)) {
      let s = p.trim().toLowerCase();
      if (!s) continue;
      if (isWebUrl(s)) s = hostOf(s);
      else { const sl = s.indexOf('/'); if (sl > 0) s = s.slice(0, sl); s = s.replace(/^www\./, ''); if (!s.includes('.') && /^[a-z0-9-]+$/.test(s)) s += '.com'; }
      if (s && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(s)) out.add(s);
    }
    return [...out].join(',');
  }
  function isBlockedNow(sites, until, host, now) {
    if (!sites || !host || now >= until) return false;
    const h = host.toLowerCase().replace(/^www\./, '');
    return sites.split(',').some((s) => s && hostMatches(h, s));
  }

  // ---------- PIN (SHA-256 "anibal:salt:pin", like the APK)
  const validPin = (p) => /^\d{4,8}$/.test(String(p || ''));
  async function hashPin(salt, pin) {
    const c = root.crypto || require('crypto').webcrypto;
    const buf = await c.subtle.digest('SHA-256', new TextEncoder().encode('anibal:' + salt + ':' + pin));
    return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  const api = {
    LANGS, NAMES, SITE, idx, supported, fromLocale, t, f, fold, foldKeep, tokens, sentences, summarize, answer, cleanTitle,
    ENGINES, engineId, engineName, enc, searchUrl, isWebUrl, isBareHost, resolveInput, hostOf, hostMatches, wikiUrl,
    newsSearchUrl, newsHomeUrl, newsEdition, translateUrl, xIntentUrl, grokUrl, factCheckLinks, compareLinks,
    parse, siteUrl, findDates, daysUntil, upcoming, kindOf, whoOf, searchFor, parseSave, formatDate, nextYear, newId,
    parseWish, isStop, dealLinks, rotate, isDistress, isCheckout, isShopping, daysUntilPayday, focusNormalize, isBlockedNow,
    validPin, hashPin, speechTag: (l) => D.SPEECH[idx(l)]
  };
  root.AnibalLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
