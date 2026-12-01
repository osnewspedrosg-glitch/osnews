/* Aníbal web · interfaz. Todo se guarda en localStorage de este navegador; nada se envía a servidores
   (salvo el contador anónimo GoatCounter de la página). Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function () {
  'use strict';
  const L = window.AnibalLogic;
  const $ = (id) => document.getElementById(id);
  const K = 'anibal-web:';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(K + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  };
  const params = new URLSearchParams(location.search);
  let lang = L.supported(params.get('lang')) ? params.get('lang') : store.get('lang', '') || L.fromLocale(navigator.language);
  let engine = L.engineId(store.get('engine', 'duckduckgo'));
  let agenda = store.get('agenda', []);
  let wishes = store.get('wishes', []);
  let recent = store.get('recent', []);
  let accounts = store.get('accounts', []);
  let activeId = store.get('active', '');
  let unlocked = {};
  const tr = (k) => L.t(lang, k);
  const trf = (k, ...a) => L.f(lang, k, ...a);

  // ---------------------------------------------------------------- accounts
  const MAX_ACCOUNTS = 12, MAX_CHAT = 60;
  const active = () => accounts.find((a) => a.id === activeId) || null;
  const userName = () => (active() ? active().name : tr('guest'));
  const botName = () => (active() && active().bot ? active().bot : 'MAY');
  function saveAccounts() { store.set('accounts', accounts); store.set('active', activeId); }
  function chat() { const a = active(); return a ? (a.chat = a.chat || []) : (guestChat); }
  const guestChat = [];
  function remember(who, text) {
    const c = chat();
    c.push({ who, text: String(text).slice(0, 2000), at: Date.now() });
    while (c.length > MAX_CHAT) c.shift();
    if (active()) saveAccounts();
  }

  // ---------------------------------------------------------------- opening links
  function addRecent(url, title) {
    recent = recent.filter((r) => r.url !== url);
    recent.unshift({ url, title: title || url, at: Date.now() });
    recent = recent.slice(0, 50);
    store.set('recent', recent);
    renderRecent();
  }
  function focusBlocks(url) {
    const fo = store.get('focus', { sites: '', until: 0 });
    return L.isBlockedNow(fo.sites, fo.until, L.hostOf(url), Date.now()) ? Math.ceil((fo.until - Date.now()) / 60000) : 0;
  }
  function reallyOpen(url, title) {
    addRecent(url, title);
    const w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* cross-origin */ } return true; }
    say(tr('popup_blocked'), [[title || url, 'open:' + url]], false);
    return false;
  }
  function open(url, title) {
    if (!url) return;
    if (url.startsWith('tel:')) { location.href = url; return; }
    const left = focusBlocks(url);
    if (left) {
      showDialog('🎯 ' + tr('focus_title'), trf('focus_blocked', L.hostOf(url), left), [[tr('ok'), null]]);
      return;
    }
    if (store.get('guard', true) && L.isShopping(url)) {
      const g = guardState();
      let msg = tr('guard_q') + '\n\n' + trf('guard_days', L.daysUntilPayday(new Date(), 25));
      msg += '\n' + (g.budget > 0 ? trf('guard_budget', g.budget, g.spent, Math.max(0, g.budget - g.spent)) : tr('guard_set_budget'));
      showDialog('💶 ' + tr('guardian'), msg, [[tr('guard_need'), () => reallyOpen(url, title)], [tr('guard_whim'), () => toast(tr('guard_saved'))]]);
      return;
    }
    reallyOpen(url, title);
  }

  // ---------------------------------------------------------------- dialog / toast
  function showDialog(title, text, actions, bodyNode) {
    const dlg = $('dlg');
    $('dlg-title').textContent = title;
    const body = $('dlg-body');
    body.textContent = '';
    if (text) { const p = document.createElement('p'); p.className = 'pre'; p.textContent = text; body.appendChild(p); }
    if (bodyNode) body.appendChild(bodyNode);
    const row = $('dlg-actions');
    row.textContent = '';
    (actions || [[tr('ok'), null]]).forEach(([label, fn]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', () => { dlg.close(); if (fn) fn(); });
      row.appendChild(b);
    });
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  let toastTimer = 0;
  function toast(msg) {
    let el = $('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg;
    el.className = 'show';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = ''; }, 3200);
  }

  // ---------------------------------------------------------------- speech
  function speak(text) {
    if (!('speechSynthesis' in window)) { toast(tr('no_tts')); return; }
    speechSynthesis.cancel();
    const chunks = String(text).match(/[^.!?。！？؟\n]{1,220}[.!?。！？؟\n]?/g) || [String(text)];
    const tag = L.speechTag(lang);
    const voice = speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith(tag.slice(0, 2)));
    chunks.forEach((c) => { const u = new SpeechSynthesisUtterance(c); u.lang = tag; if (voice) u.voice = voice; speechSynthesis.speak(u); });
  }
  function listen(onText) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(tr('no_voice_web')); return; }
    const r = new SR();
    r.lang = L.speechTag(lang);
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => onText(e.results[0][0].transcript);
    r.onerror = () => toast(tr('no_voice_web'));
    try { r.start(); } catch (e) { toast(tr('no_voice_web')); }
  }

  // ---------------------------------------------------------------- bot
  function bubble(who, text, actions) {
    const d = document.createElement('div');
    d.className = 'msg ' + who;
    const p = document.createElement('div');
    p.className = 'pre';
    p.textContent = text;
    d.appendChild(p);
    if (actions && actions.length) {
      const row = document.createElement('div');
      row.className = 'acts';
      actions.forEach(([label, act]) => {
        const isUrl = act.startsWith('open:');
        const b = document.createElement(isUrl ? 'a' : 'button');
        if (isUrl) { b.href = act.slice(5); b.target = '_blank'; b.rel = 'noopener noreferrer'; b.addEventListener('click', (e) => { e.preventDefault(); open(act.slice(5), label); }); } else b.type = 'button';
        b.textContent = label;
        if (!isUrl) b.addEventListener('click', () => runAction(act));
        row.appendChild(b);
      });
      d.appendChild(row);
    }
    const log = $('log');
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }
  function say(text, actions, keep) {
    bubble('bot', text, actions);
    if (keep !== false) remember('bot', text);
    if ($('may-voice').checked) speak(text);
  }
  const linkActs = (links) => links.map((l) => [l.name, 'open:' + l.url]);
  function runAction(act) {
    const [k, ...rest] = act.split(':');
    const v = rest.join(':');
    if (k === 'bot') handle(v, true);
    else if (k === 'help') showHelp();
    else if (k === 'tool') { const d = $(v); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
    else if (k === 'speak') speak(v);
    else if (k === 'cal') { const e = agenda.find((x) => x.id === v); if (e) askCalendar(e); }
    else if (k === 'wishstop') stopWish(v);
  }
  function showHelp() {
    showDialog(tr('help_title'), tr('help_text'), [[tr('call_024'), () => { location.href = 'tel:024'; }], [tr('call_112'), () => { location.href = 'tel:112'; }], [tr('continue'), null]]);
  }
  function pastedText() { return $('text').value.trim(); }

  function handle(raw, gesture) {
    const text = String(raw || '').trim();
    if (!text) return;
    bubble('me', text);
    remember('me', text);
    if (L.isDistress(text)) {
      say(tr('help_text'), [[tr('call_024'), 'open:tel:024'], [tr('call_112'), 'open:tel:112']]);
      showHelp();
      return;
    }
    if (L.isStop(text) && wishes.length) {
      const w = wishes.shift();
      store.set('wishes', wishes);
      renderWishes(); renderCards();
      say(trf('wish_stopped', w.query));
      return;
    }
    const ev = L.parseSave(text, new Date());
    if (ev) {
      agenda.push(ev);
      store.set('agenda', agenda);
      renderAgenda(); renderCards();
      const acts = [[tr('cal_google'), 'cal:' + ev.id], [tr('agenda'), 'tool:d-agenda']];
      const q = L.searchFor(ev, lang);
      if (q) acts.unshift(['🎁 ' + q, 'open:' + L.searchUrl(engine, q)]);
      say(trf('saved_event', ev.title, L.formatDate(lang, ev.month, ev.day)) + (ev.year === 0 ? ' (' + tr('every_year') + ')' : ' ' + ev.year) + '\n' + tr('local_only'), acts);
      return;
    }
    const wish = L.parseWish(text);
    if (wish) {
      wishes.push(wish);
      const links = L.rotate(wish, lang, engine, 4);
      store.set('wishes', wishes);
      renderWishes(); renderCards();
      const acts = linkActs(links);
      acts.push(['✋ ' + tr('wish_stop'), 'wishstop:' + wish.id]);
      say(trf('wish_saved', wish.query + (wish.budget > 0 ? ' (≤ ' + wish.budget + ' €)' : '')) + '\n' + tr('wish_note'), acts);
      return;
    }
    const c = L.parse(text);
    const go = (url, title) => { if (gesture) open(url, title); };
    switch (c.type) {
      case 'GREETING': say(trf('hello', userName())); break;
      case 'THANKS': say(tr('you_welcome')); break;
      case 'WHO': say(trf('who', botName(), userName())); break;
      case 'HELP': say(tr('web_help')); break;
      case 'SEARCH': case 'FIND': {
        const url = L.searchUrl(engine, c.arg);
        say(trf('searching', c.arg, L.engineName(engine)), [[L.engineName(engine), 'open:' + url], ['Wikipedia', 'open:' + L.wikiUrl(lang, c.arg)], [tr('news_btn'), 'open:' + L.newsSearchUrl(lang, c.arg)]]);
        go(url, c.arg);
        break;
      }
      case 'OPEN': case 'NEW_TAB': case 'INCOGNITO': {
        if (!c.arg) { say(tr('web_help')); break; }
        const url = L.siteUrl(c.arg) || L.searchUrl(engine, c.arg);
        say(trf('opening', c.arg), [[c.arg, 'open:' + url]]);
        go(url, c.arg);
        break;
      }
      case 'HOME': say(tr('start_page'), [[tr('start_page'), 'open:' + L.SITE + 'anibal/']]); break;
      case 'GROK': {
        const q = c.arg || tr('grok_default_q');
        copy(q);
        say(tr('grok_note'), [[tr('open_grok'), 'open:' + L.grokUrl(q)]]);
        go(L.grokUrl(q), 'Grok');
        break;
      }
      case 'FACTCHECK': {
        const topic = c.arg || $('topic').value.trim();
        if (!topic) { say(tr('need_topic'), [[tr('is_reliable'), 'tool:d-topic']]); break; }
        say(tr('factcheck_note'), linkActs(L.factCheckLinks(engine, topic)));
        break;
      }
      case 'COMPARE': {
        const topic = c.arg || $('topic').value.trim();
        if (!topic) { say(tr('need_topic'), [[tr('compare_sources'), 'tool:d-topic']]); break; }
        say(tr('compare_sources'), linkActs(L.compareLinks(lang, topic)));
        break;
      }
      case 'TRANSLATE': {
        const s = c.arg || $('topic').value.trim();
        if (!s) { say(tr('need_topic'), [[tr('translate_page'), 'tool:d-topic']]); break; }
        say(tr('translate_page'), [[tr('translate_page'), 'open:' + L.translateUrl(lang, s)]]);
        break;
      }
      case 'SHARE': {
        const s = $('topic').value.trim();
        say(tr('x_you_post'), [[tr('share_osnews'), 'open:' + shareUrl(s)]]);
        break;
      }
      case 'NEWS': newsAnswer(); break;
      case 'SUMMARY': {
        const tx = pastedText();
        if (!tx) { say(tr('need_text'), [[tr('paste_title'), 'tool:d-text']]); break; }
        const s = L.summarize(tx, 3);
        say(s.length ? tr('summary_label') + '\n• ' + s.join('\n• ') : tr('summary_none'), s.length ? [[tr('read_aloud'), 'speak:' + s.join(' ')]] : null);
        break;
      }
      case 'ASK_PAGE': {
        const tx = pastedText();
        const q = c.arg || text;
        const ans = tx ? L.answer(q, tx, 3) : [];
        if (ans.length) say(tr('answer_label') + '\n• ' + ans.join('\n• '));
        else say(tr('answer_none'), [[tr('search_web'), 'open:' + L.searchUrl(engine, q)], [tr('ask_grok'), 'open:' + L.grokUrl(q)]]);
        break;
      }
      case 'READ': { const tx = pastedText(); if (!tx) say(tr('need_text'), [[tr('paste_title'), 'tool:d-text']]); else { say(tr('reading')); speak(tx); } break; }
      case 'STOP_READING': if ('speechSynthesis' in window) speechSynthesis.cancel(); say(tr('stopped'), null, false); break;
      case 'READER': { const tx = pastedText(); if (!tx) say(tr('need_text'), [[tr('paste_title'), 'tool:d-text']]); else easyRead(tx); break; }
      case 'AGENDA': case 'DATES': agendaAnswer(); break;
      case 'WISHES': wishesAnswer(); break;
      case 'FOCUS': say(tr('focus_explain') + '\n' + tr('focus_web'), [[tr('focus_mode'), 'tool:d-focus']]); break;
      case 'SETTINGS': case 'DOWNLOADS': case 'DESKTOP': case 'TABS': case 'CLOSE_TAB': case 'BACK': case 'FORWARD': case 'RELOAD':
        say(tr('honest')); break;
      case 'HISTORY': case 'BOOKMARKS': case 'BOOKMARK': say(tr('recent'), [[tr('recent'), 'tool:d-recent']]); break;
      case 'SUGGEST': say(tr('osnews_title'), tiles().slice(0, 6).map((x) => [x[0], 'open:' + x[1]])); break;
      default: {
        const q = c.arg || text;
        say(tr('unknown'), [[tr('search_web'), 'open:' + L.searchUrl(engine, q)], [tr('ask_grok'), 'open:' + L.grokUrl(q)], [tr('help'), 'bot:' + tr('help')]]);
      }
    }
  }
  function newsAnswer() {
    const links = [[tr('news_btn') + ' · ' + L.newsEdition(lang), 'open:' + L.newsHomeUrl(lang)], ['OSNews TV World', 'open:' + L.SITE + 'tv-world/'], ['Canales OSNews', 'open:' + L.SITE + 'canales/'], ['X @Osnewsmaygrok', 'open:https://x.com/Osnewsmaygrok']];
    say(trf('news_links', L.newsEdition(lang)), links);
  }
  function agendaAnswer() {
    if (!agenda.length) { say(tr('agenda_empty'), [[tr('agenda'), 'tool:d-agenda']]); return; }
    const up = agenda.slice().sort((a, b) => L.daysUntil(a, new Date()) - L.daysUntil(b, new Date()));
    say(up.slice(0, 8).map(eventLine).join('\n'), [[tr('agenda'), 'tool:d-agenda']]);
  }
  function wishesAnswer() {
    if (!wishes.length) { say(tr('wishes_empty'), [[tr('my_wishes'), 'tool:d-wishes']]); return; }
    const w = wishes[0];
    const acts = linkActs(L.rotate(w, lang, engine, 4));
    store.set('wishes', wishes);
    acts.push(['✋ ' + tr('wish_stop'), 'wishstop:' + w.id]);
    say(trf('wish_card', w.query + (w.budget > 0 ? ' (≤ ' + w.budget + ' €)' : '')), acts);
  }
  function eventLine(e) {
    const n = L.daysUntil(e, new Date());
    const when = n === 0 ? tr('today') : n === 1 ? tr('tomorrow') : n > 0 ? trf('in_days', n) : '';
    return '📅 ' + L.formatDate(lang, e.month, e.day) + (e.year ? ' ' + e.year : '') + ' · ' + e.title + (when ? ' — ' + when : '');
  }
  function shareUrl(s) {
    const v = String(s || '').trim();
    if (L.isWebUrl(v)) return L.xIntentUrl('', v);
    return L.xIntentUrl((v ? v + ' ' : '') + '#OSNews @Osnewsmaygrok', v ? '' : L.SITE + 'anibal-web/');
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
  }

  // ---------------------------------------------------------------- easy reading
  function easyRead(text) {
    $('easy-text').textContent = text;
    $('easy').hidden = false;
    $('easy-close').focus();
  }

  // ---------------------------------------------------------------- agenda
  function askCalendar(e) {
    const y = e.year || L.nextYear(e.month, e.day, new Date());
    const d = String(y) + String(e.month).padStart(2, '0') + String(e.day).padStart(2, '0');
    const next = new Date(y, e.month - 1, e.day + 1);
    const d2 = String(next.getFullYear()) + String(next.getMonth() + 1).padStart(2, '0') + String(next.getDate()).padStart(2, '0');
    const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + L.enc(e.title) + '&dates=' + d + '/' + d2 + (e.year === 0 ? '&recur=' + L.enc('RRULE:FREQ=YEARLY') : '');
    showDialog(tr('agenda'), trf('cal_q', e.title, L.formatDate(lang, e.month, e.day)), [[tr('yes'), () => open(url, e.title)], [tr('no'), null]]);
  }
  function renderAgenda() {
    const ul = $('ev-list');
    ul.textContent = '';
    if (!agenda.length) { const li = document.createElement('li'); li.className = 'note'; li.textContent = tr('agenda_empty'); ul.appendChild(li); return; }
    agenda.slice().sort((a, b) => L.daysUntil(a, new Date()) - L.daysUntil(b, new Date())).forEach((e) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.textContent = eventLine(e) + (e.year === 0 ? ' (' + tr('every_year') + ')' : '');
      li.appendChild(span);
      const q = L.searchFor(e, lang);
      if (q) li.appendChild(btn('🎁', () => open(L.searchUrl(engine, q), q), q));
      li.appendChild(btn('📆', () => askCalendar(e), tr('cal_google')));
      li.appendChild(btn('✏️', () => editEvent(e), tr('edit')));
      li.appendChild(btn('🗑', () => showDialog(tr('delete'), trf('delete_event_q', e.title), [[tr('delete'), () => { agenda = agenda.filter((x) => x.id !== e.id); store.set('agenda', agenda); renderAgenda(); renderCards(); }], [tr('cancel'), null]]), tr('delete')));
      ul.appendChild(li);
    });
  }
  function editEvent(e) {
    const box = document.createElement('div');
    box.className = 'row';
    const ti = document.createElement('input'); ti.value = e.title; ti.setAttribute('aria-label', tr('event_title_hint'));
    const da = document.createElement('input'); da.type = 'date';
    const y = e.year || L.nextYear(e.month, e.day, new Date());
    da.value = y + '-' + String(e.month).padStart(2, '0') + '-' + String(e.day).padStart(2, '0');
    box.appendChild(ti); box.appendChild(da);
    showDialog(tr('edit'), '', [[tr('save'), () => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(da.value);
      if (ti.value.trim()) e.title = ti.value.trim();
      if (m) { e.month = +m[2]; e.day = +m[3]; if (e.year) e.year = +m[1]; }
      store.set('agenda', agenda); renderAgenda(); renderCards();
    }], [tr('cancel'), null]], box);
  }
  function btn(label, fn, title) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.className = 'mini';
    if (title) { b.title = title; b.setAttribute('aria-label', title); }
    b.addEventListener('click', fn);
    return b;
  }

  // ---------------------------------------------------------------- wishes
  function stopWish(id) {
    const w = wishes.find((x) => x.id === id);
    wishes = wishes.filter((x) => x.id !== id);
    store.set('wishes', wishes);
    renderWishes(); renderCards();
    if (w) say(trf('wish_stopped', w.query));
  }
  function renderWishes() {
    const ul = $('wish-list');
    ul.textContent = '';
    if (!wishes.length) { const li = document.createElement('li'); li.className = 'note'; li.textContent = tr('wishes_empty'); ul.appendChild(li); return; }
    wishes.forEach((w) => {
      const li = document.createElement('li');
      const s = document.createElement('span');
      s.textContent = '🏷 ' + w.query + (w.budget > 0 ? ' (≤ ' + w.budget + ' €)' : '');
      li.appendChild(s);
      L.dealLinks(w, lang, engine).forEach((l) => { const a = document.createElement('a'); a.href = l.url; a.textContent = l.name; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.addEventListener('click', (ev) => { ev.preventDefault(); open(l.url, l.name); }); li.appendChild(a); });
      li.appendChild(btn('✋ ' + tr('wish_stop'), () => stopWish(w.id)));
      ul.appendChild(li);
    });
  }

  // ---------------------------------------------------------------- cards on the start page
  function renderCards() {
    const body = $('cards-body');
    body.textContent = '';
    const add = (text, links) => {
      const p = document.createElement('p'); p.textContent = text; body.appendChild(p);
      const r = document.createElement('div'); r.className = 'acts';
      links.forEach(([n, u]) => { const a = document.createElement('a'); a.href = u; a.textContent = n; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.addEventListener('click', (ev) => { ev.preventDefault(); open(u, n); }); r.appendChild(a); });
      body.appendChild(r);
    };
    L.upcoming(agenda, new Date(), 14).slice(0, 4).forEach((e) => {
      const q = L.searchFor(e, lang);
      add(eventLine(e) + (q ? ' — ' + trf('gift_q', q) : ''), q ? [['🎁 ' + q, L.searchUrl(engine, q)]] : []);
    });
    wishes.forEach((w) => {
      add('🏷 ' + trf('wish_card', w.query + (w.budget > 0 ? ' (≤ ' + w.budget + ' €)' : '')), L.rotate(w, lang, engine, 3).map((l) => ['🛒 ' + l.name, l.url]));
    });
    if (wishes.length) store.set('wishes', wishes);
    if (!body.childNodes.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = tr('cards_empty'); body.appendChild(p); }
    else { const p = document.createElement('p'); p.className = 'note'; p.textContent = tr('cards_note'); body.appendChild(p); }
  }

  // ---------------------------------------------------------------- guardian / focus / recent
  function guardState() {
    const month = new Date().toISOString().slice(0, 7);
    const g = store.get('guardian', { budget: 0, spent: 0, month });
    if (g.month !== month) { g.month = month; g.spent = 0; store.set('guardian', g); }
    return g;
  }
  function renderGuard() {
    const g = guardState();
    $('guard-status').textContent = trf('guard_days', L.daysUntilPayday(new Date(), 25)) + ' · ' +
      (g.budget > 0 ? trf('guard_budget', g.budget, g.spent, Math.max(0, g.budget - g.spent)) : trf('guard_spent', g.spent));
    $('guard-budget').value = g.budget || '';
    $('guard-on').checked = store.get('guard', true);
  }
  function renderFocus() {
    const fo = store.get('focus', { sites: '', until: 0 });
    $('focus-sites').value = fo.sites.replace(/,/g, ', ');
    const left = Math.ceil((fo.until - Date.now()) / 60000);
    $('focus-status').textContent = left > 0 ? trf('focus_active', left) + ' · ' + fo.sites.replace(/,/g, ', ') : '';
  }
  function renderRecent() {
    const ul = $('recent');
    ul.textContent = '';
    if (!recent.length) { const li = document.createElement('li'); li.className = 'note'; li.textContent = tr('recent_empty'); ul.appendChild(li); return; }
    recent.slice(0, 20).forEach((r) => {
      const li = document.createElement('li');
      const a = document.createElement('a'); a.href = r.url; a.textContent = r.title; a.target = '_blank'; a.rel = 'noopener noreferrer';
      li.appendChild(a); ul.appendChild(li);
    });
  }

  // ---------------------------------------------------------------- accounts UI
  async function switchTo(a) {
    if (a && a.pin && !unlocked[a.id]) {
      const inp = document.createElement('input'); inp.type = 'password'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'PIN');
      showDialog(trf('pin_enter', a.name), tr('locked'), [[tr('ok'), async () => {
        if ((await L.hashPin(a.salt, inp.value)) === a.pin) { unlocked[a.id] = true; switchTo(a); } else toast(tr('pin_wrong'));
      }], [tr('cancel'), null]], inp);
      return;
    }
    activeId = a ? a.id : '';
    saveAccounts();
    renderAccount();
    $('log').textContent = '';
    chat().slice(-12).forEach((m) => bubble(m.who === 'me' ? 'me' : 'bot', m.text));
    say(trf('greeting', userName(), botName()), [[tr('help'), 'bot:' + tr('help')]], false);
  }
  function renderAccount() { $('acct-name').textContent = userName(); $('h-may').textContent = botName() + ' · ' + userName(); }
  function accountsDialog() {
    const box = document.createElement('div');
    const note = document.createElement('p'); note.className = 'note'; note.textContent = tr('account_privacy') + ' ' + tr('account_web'); box.appendChild(note);
    const ul = document.createElement('ul'); ul.className = 'list';
    const guest = document.createElement('li'); guest.appendChild(btn('👤 ' + tr('guest'), () => { $('dlg').close(); switchTo(null); })); ul.appendChild(guest);
    accounts.forEach((a) => {
      const li = document.createElement('li');
      li.appendChild(btn((a.pin ? '🔒 ' : '👤 ') + a.name + ' · ' + (a.bot || 'MAY'), () => { $('dlg').close(); switchTo(a); }));
      li.appendChild(btn('⬇', () => exportAccount(a), tr('export')));
      li.appendChild(btn('🗑', () => { $('dlg').close(); showDialog(tr('delete_account'), trf('delete_account_q', a.name), [[tr('delete'), () => { accounts = accounts.filter((x) => x.id !== a.id); if (activeId === a.id) activeId = ''; saveAccounts(); renderAccount(); toast(tr('deleted')); }], [tr('cancel'), null]]); }, tr('delete_account')));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    const name = document.createElement('input'); name.placeholder = tr('your_name'); name.maxLength = 40;
    const bot = document.createElement('input'); bot.placeholder = tr('bot_name'); bot.maxLength = 40;
    const pin = document.createElement('input'); pin.type = 'password'; pin.inputMode = 'numeric'; pin.placeholder = tr('pin_optional'); pin.maxLength = 8;
    const file = document.createElement('input'); file.type = 'file'; file.accept = 'application/json,.json'; file.setAttribute('aria-label', tr('import'));
    [name, bot, pin].forEach((x) => box.appendChild(x));
    const imp = document.createElement('label'); imp.className = 'note'; imp.textContent = tr('import') + ': '; imp.appendChild(file); box.appendChild(imp);
    file.addEventListener('change', () => importAccount(file.files[0]));
    showDialog(tr('accounts'), '', [[tr('create'), async () => {
      if (accounts.length >= MAX_ACCOUNTS) { toast(trf('max_accounts', MAX_ACCOUNTS)); return; }
      const n = name.value.trim();
      if (!n) return;
      if (pin.value && !L.validPin(pin.value)) { toast(tr('pin_rule')); return; }
      const a = { id: L.newId(), name: n, bot: bot.value.trim() || 'MAY', salt: L.newId(), pin: '', created: Date.now(), chat: [] };
      if (pin.value) a.pin = await L.hashPin(a.salt, pin.value);
      accounts.push(a); unlocked[a.id] = true; saveAccounts(); switchTo(a);
    }], [tr('close'), null]], box);
  }
  function exportAccount(a) {
    const data = { type: 'anibal-bot-account', version: 1, name: a.name, bot: a.bot, created: a.created, chat: a.chat || [], agenda, wishes };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'anibal-cuenta-' + a.name.replace(/[^\p{L}\p{N}]+/gu, '-') + '.json';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast(tr('exported'));
  }
  function importAccount(f) {
    if (!f) return;
    f.text().then((txt) => {
      const o = JSON.parse(txt);
      if (o.type !== 'anibal-bot-account' || !o.name || accounts.length >= MAX_ACCOUNTS) throw new Error('bad');
      const a = { id: L.newId(), name: String(o.name).slice(0, 40), bot: String(o.bot || 'MAY').slice(0, 40), salt: L.newId(), pin: '', created: o.created || Date.now(), chat: Array.isArray(o.chat) ? o.chat.slice(-MAX_CHAT) : [] };
      accounts.push(a); saveAccounts();
      $('dlg').close();
      toast(trf('imported', a.name));
      switchTo(a);
    }).catch(() => toast(tr('import_bad')));
  }

  // ---------------------------------------------------------------- tiles
  function tiles() {
    const S = L.SITE;
    return [
      ['OSNews TV World', S + 'tv-world/'], [tr('debates'), S + 'chat-debate/'], [tr('cocina'), 'https://x.com/search?q=from%3AOsnewsmaygrok%20cocina&f=live'],
      ['YouTube OSNews', 'https://www.youtube.com/channel/UCsyOKlZTaQ-6auoVQa_2Dhg'], ['YouTube OSNews World', 'https://www.youtube.com/@OSNewsWorld'],
      ['X @Osnewsmaygrok', 'https://x.com/Osnewsmaygrok'], ['Eva Robot', S + 'eva-robot/'], ['GirlAI / BoyAI', S + 'girlai-boyai/'],
      [tr('uni'), S + 'bot-universitario/'], ['Ol&e', S + 'oley/'], ['ChipTriDigital', S + 'chiptridigital-psg0672/'],
      ['Azum', S + 'azum/'], ['Canales OSNews', S + 'canales/'], [tr('museums'), S + 'museos/'], ['Aníbal', S + 'anibal/'], ['Grok', 'https://grok.com/']
    ];
  }

  // ---------------------------------------------------------------- texts
  function setText(id, key) { const el = $(id); if (el) el.textContent = tr(key); }
  function applyTexts() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = tr('title');
    setText('tagline', 'tagline'); setText('honest', 'honest');
    $('q').placeholder = tr('url_hint'); $('q-go').textContent = tr('go');
    setText('h-cards', 'home_cards');
    $('may-q').placeholder = tr('bot_hint'); setText('may-send', 'send'); setText('may-voice-l', 'bot_voice');
    setText('h-tools', 'tools'); setText('s-text', 'paste_title');
    $('text').placeholder = tr('paste_hint'); $('text-q').placeholder = tr('ask_hint');
    setText('b-sum', 'summary_short'); setText('b-ask', 'ask'); setText('b-read', 'read_aloud'); setText('b-easy', 'easy_read');
    $('b-grok-text').textContent = '✨ ' + tr('ask_grok');
    $('s-topic').textContent = tr('is_reliable') + ' · ' + tr('compare_sources') + ' · ' + tr('translate_page') + ' · ' + tr('share_osnews');
    $('topic').placeholder = tr('topic_hint');
    $('b-fact').textContent = '🔎 ' + tr('is_reliable'); $('b-compare').textContent = '🗞 ' + tr('compare_sources');
    $('b-translate').textContent = '🌐 ' + tr('translate_page'); $('b-share').textContent = '𝕏 ' + tr('share_osnews'); $('b-grok').textContent = '✨ ' + tr('ask_grok');
    $('s-agenda').textContent = '📅 ' + tr('agenda'); $('ev-title').placeholder = tr('event_title_hint'); setText('ev-yearly-l', 'every_year'); setText('b-ev-add', 'add_event');
    $('s-wishes').textContent = '🏷 ' + tr('my_wishes'); $('wish-q').placeholder = 'portátil, móvil, bici…'; setText('b-wish-add', 'add'); setText('wish-note', 'wish_note');
    $('s-guard').textContent = '💶 ' + tr('guardian'); $('guard-explain').textContent = tr('guard_explain') + ' ' + tr('guard_web');
    $('guard-budget').placeholder = tr('guard_budget_hint'); setText('b-guard-save', 'save'); $('guard-amount').placeholder = tr('guard_amount_hint');
    setText('b-guard-add', 'add'); setText('b-guard-reset', 'guard_reset'); setText('guard-on-l', 'guardian');
    $('s-focus').textContent = '🎯 ' + tr('focus_mode'); $('focus-explain').textContent = tr('focus_explain') + ' ' + tr('focus_web');
    $('focus-sites').placeholder = tr('focus_sites_hint'); $('focus-min').setAttribute('aria-label', tr('focus_minutes'));
    setText('b-focus-start', 'start'); setText('b-focus-stop', 'stop');
    $('s-recent').textContent = '🕘 ' + tr('recent'); setText('b-recent-clear', 'recent_clear');
    $('s-grok-link').textContent = '🔗 ' + tr('grok_link'); setText('grok-link-note', 'grok_link_note'); setText('b-grok-link', 'copy_link');
    $('s-help').textContent = '🆘 ' + tr('help_title'); setText('help-text', 'help_text'); setText('a-024', 'call_024'); setText('a-112', 'call_112');
    setText('h-osnews', 'osnews_title'); setText('privacy', 'privacy'); setText('apk', 'apk_version'); setText('back-anibal', 'back_anibal');
    $('easy-read').textContent = '🔊 ' + tr('read_aloud');
    $('credit').innerHTML = '';
    const st = document.createElement('strong'); st.textContent = tr('credit') + '.'; $('credit').appendChild(st);
    renderEngines(); renderTiles(); renderAccount(); renderCards(); renderAgenda(); renderWishes(); renderGuard(); renderFocus(); renderRecent(); updateGrokLink();
  }
  function renderEngines() {
    const box = $('engines');
    box.textContent = '';
    const lab = document.createElement('span'); lab.className = 'note'; lab.textContent = tr('engines') + ':'; box.appendChild(lab);
    const q = () => $('q').value.trim();
    const items = [
      ...Object.keys(L.ENGINES).map((id) => [L.ENGINES[id].replace(' Search', ''), () => L.searchUrl(id, q()), id]),
      ['Wikipedia', () => L.wikiUrl(lang, q())], [tr('news_btn'), () => (q() ? L.newsSearchUrl(lang, q()) : L.newsHomeUrl(lang))],
      [tr('translate_query'), () => L.translateUrl(lang, q())]
    ];
    items.forEach(([name, url, id]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = name; b.className = 'eng' + (id === engine ? ' on' : '');
      if (id) b.setAttribute('aria-pressed', id === engine ? 'true' : 'false');
      b.addEventListener('click', () => {
        if (id) { engine = id; store.set('engine', engine); renderEngines(); }
        if (!q() && name !== tr('news_btn')) { $('q').focus(); return; }
        if (L.isDistress(q())) showHelp();
        open(url(), q() || name);
      });
      box.appendChild(b);
    });
  }
  function renderTiles() {
    const box = $('tiles');
    box.textContent = '';
    tiles().forEach(([n, u]) => { const a = document.createElement('a'); a.className = 'tile'; a.href = u; a.textContent = n; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.addEventListener('click', (e) => { e.preventDefault(); open(u, n); }); box.appendChild(a); });
  }
  function updateGrokLink() {
    const q = $('may-q').value.trim() || $('q').value.trim();
    $('grok-link').value = L.SITE + 'anibal-web/?' + (q ? 'q=' + L.enc(q) + '&' : '') + 'lang=' + lang;
  }
  function renderChips() {
    const box = $('chips');
    box.textContent = '';
    const summary = () => {
      const tx = pastedText();
      if (!tx) { say(tr('need_text'), [[tr('paste_title'), 'tool:d-text']]); return; }
      const s = L.summarize(tx, 3);
      say(s.length ? tr('summary_label') + '\n• ' + s.join('\n• ') : tr('summary_none'));
    };
    [['❓ ' + tr('help'), () => say(tr('web_help'))], ['📰 ' + tr('may_news'), newsAnswer], ['📅 ' + tr('agenda'), agendaAnswer],
      ['🏷 ' + tr('my_wishes'), wishesAnswer], ['📝 ' + tr('summary_short'), summary], ['🆘 ' + tr('help_title'), showHelp]].forEach(([label, fn]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); box.appendChild(b);
    });
  }

  // ---------------------------------------------------------------- wiring
  function init() {
    const sel = $('lang');
    L.LANGS.forEach((id, i) => { const o = document.createElement('option'); o.value = id; o.textContent = L.NAMES[i]; sel.appendChild(o); });
    sel.value = lang;
    sel.addEventListener('change', () => { lang = sel.value; store.set('lang', lang); applyTexts(); renderChips(); });
    $('bar').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('q').value.trim();
      if (!v) return;
      if (L.isDistress(v)) showHelp();
      const c = L.parse(v);
      if (/^(?:SEARCH|OPEN|NEW_TAB|UNKNOWN|ASK_PAGE|INCOGNITO)$/.test(c.type) || L.isWebUrl(v) || L.isBareHost(v)) open(L.resolveInput(v, engine), v);
      else handle(v, true);
    });
    $('q').addEventListener('input', updateGrokLink);
    $('q-mic').addEventListener('click', () => listen((tx) => { $('q').value = tx; updateGrokLink(); }));
    $('may-form').addEventListener('submit', (e) => { e.preventDefault(); const v = $('may-q').value; $('may-q').value = ''; handle(v, true); updateGrokLink(); });
    $('may-q').addEventListener('input', updateGrokLink);
    $('may-mic').addEventListener('click', () => listen((tx) => handle(tx, false)));
    $('may-voice').checked = store.get('voice', false);
    $('may-voice').addEventListener('change', () => { store.set('voice', $('may-voice').checked); toast(tr($('may-voice').checked ? 'voice_on' : 'voice_off')); });
    $('acct-btn').addEventListener('click', accountsDialog);
    $('b-sum').addEventListener('click', () => {
      const tx = pastedText();
      if (!tx) { toast(tr('need_text')); return; }
      const sm = L.summarize(tx, 3);
      const out = $('text-out'); out.textContent = '';
      const p = document.createElement('p'); p.className = 'pre'; p.textContent = sm.length ? tr('summary_label') + '\n• ' + sm.join('\n• ') : tr('summary_none'); out.appendChild(p);
    });
    $('b-ask').addEventListener('click', () => {
      const q = $('text-q').value.trim(); const tx = pastedText();
      if (!tx) { toast(tr('need_text')); return; }
      if (!q) { $('text-q').focus(); return; }
      const ans = L.answer(q, tx, 3);
      const out = $('text-out'); out.textContent = '';
      const p = document.createElement('p'); p.className = 'pre'; p.textContent = ans.length ? tr('answer_label') + '\n• ' + ans.join('\n• ') : tr('answer_none'); out.appendChild(p);
    });
    $('b-read').addEventListener('click', () => { const tx = pastedText(); if (tx) speak(tx); else toast(tr('need_text')); });
    $('b-easy').addEventListener('click', () => { const tx = pastedText(); if (tx) easyRead(tx); else toast(tr('need_text')); });
    $('b-grok-text').addEventListener('click', () => {
      const tx = pastedText(); const q = $('text-q').value.trim() || tr('grok_summary_q');
      const prompt = q + (tx ? '\n\n' + tx.slice(0, 3000) : '');
      copy(prompt); open(L.grokUrl(prompt), 'Grok'); toast(tr('grok_pasted'));
    });
    const topicOr = (fn) => () => { const v = $('topic').value.trim(); if (!v) { toast(tr('need_topic')); $('topic').focus(); return; } fn(v); };
    const showLinks = (title, links, note) => {
      const out = $('topic-out'); out.textContent = '';
      if (note) { const p = document.createElement('p'); p.className = 'note'; p.textContent = note; out.appendChild(p); }
      const r = document.createElement('div'); r.className = 'acts';
      links.forEach((l) => { const a = document.createElement('a'); a.href = l.url; a.textContent = l.name; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.addEventListener('click', (e) => { e.preventDefault(); open(l.url, l.name); }); r.appendChild(a); });
      out.appendChild(r);
    };
    $('b-fact').addEventListener('click', topicOr((v) => showLinks(tr('is_reliable'), L.factCheckLinks(engine, v), tr('factcheck_note'))));
    $('b-compare').addEventListener('click', topicOr((v) => showLinks(tr('compare_sources'), L.compareLinks(lang, v))));
    $('b-translate').addEventListener('click', topicOr((v) => open(L.translateUrl(lang, v), tr('translate_page'))));
    $('b-share').addEventListener('click', () => { toast(tr('x_you_post')); open(shareUrl($('topic').value), 'X'); });
    $('b-grok').addEventListener('click', topicOr((v) => { const p = tr('grok_default_q') + ': ' + v; copy(p); open(L.grokUrl(p), 'Grok'); toast(tr('grok_pasted')); }));
    $('b-ev-add').addEventListener('click', () => {
      const ti = $('ev-title').value.trim(); const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec($('ev-date').value);
      if (!ti || !m) { toast(tr('event_title_hint') + ' · ' + tr('date')); return; }
      agenda.push({ id: L.newId(), title: ti, year: $('ev-yearly').checked ? 0 : +m[1], month: +m[2], day: +m[3], source: 'anibal' });
      store.set('agenda', agenda); $('ev-title').value = ''; renderAgenda(); renderCards(); toast(tr('saved'));
    });
    $('b-wish-add').addEventListener('click', () => {
      const q = $('wish-q').value.trim(); if (!q) return;
      wishes.push({ id: L.newId(), query: q.slice(0, 80), budget: Math.max(0, parseInt($('wish-b').value, 10) || 0), rotation: 0, created: Date.now() });
      store.set('wishes', wishes); $('wish-q').value = ''; $('wish-b').value = ''; renderWishes(); renderCards(); toast(tr('saved'));
    });
    $('b-guard-save').addEventListener('click', () => { const g = guardState(); g.budget = Math.max(0, parseInt($('guard-budget').value, 10) || 0); store.set('guardian', g); renderGuard(); toast(tr('saved')); });
    $('b-guard-add').addEventListener('click', () => { const g = guardState(); const v = parseInt($('guard-amount').value, 10) || 0; if (v > 0 && v < 1e6) { g.spent += v; store.set('guardian', g); } $('guard-amount').value = ''; renderGuard(); });
    $('b-guard-reset').addEventListener('click', () => { const g = guardState(); g.spent = 0; store.set('guardian', g); renderGuard(); });
    $('guard-on').addEventListener('change', () => store.set('guard', $('guard-on').checked));
    $('b-focus-start').addEventListener('click', () => {
      const m = Math.max(1, Math.min(1440, parseInt($('focus-min').value, 10) || 30));
      store.set('focus', { sites: L.focusNormalize($('focus-sites').value), until: Date.now() + m * 60000 });
      renderFocus(); toast(trf('focus_started', m));
    });
    $('b-focus-stop').addEventListener('click', () => { const fo = store.get('focus', { sites: '', until: 0 }); fo.until = 0; store.set('focus', fo); renderFocus(); toast(tr('focus_stopped')); });
    $('b-recent-clear').addEventListener('click', () => { recent = []; store.set('recent', recent); renderRecent(); });
    $('b-grok-link').addEventListener('click', () => { copy($('grok-link').value); $('grok-link').select(); toast(tr('copied')); });
    $('easy-close').addEventListener('click', () => { $('easy').hidden = true; if ('speechSynthesis' in window) speechSynthesis.cancel(); });
    $('easy-read').addEventListener('click', () => speak($('easy-text').textContent));

    applyTexts();
    renderChips();
    const a = active();
    if (a && a.pin) activeId = '';
    renderAccount();
    say(trf('greeting', userName(), botName()), [[tr('help'), 'bot:' + tr('help')]], false);
    const q = (params.get('q') || '').slice(0, 300);
    if (q) { $('q').value = q; handle(q, false); updateGrokLink(); }
  }
  init();
})();
