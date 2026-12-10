/* OSNews Book — libro musical. Reproductor, índice y páginas dobles (letra + portada con ▶).
   Estático, sin claves y sin rastreadores propios. */
(function () {
  "use strict";

  var MARK_KEY = "osnews-libro-musical-marcadas";
  var cache = {};
  var S = { book: null, queue: [], pos: -1, mode: "", cur: -1 };
  var audio = new Audio();
  audio.preload = "none";
  var bar = null;
  var seeking = false;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmt(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function fmtLong(sec) {
    var h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
    return h + " h " + m + " min";
  }
  function href(book, n) { return "#/musica/" + book.id + (n ? "/" + n : ""); }

  function marked() {
    try { return JSON.parse(localStorage.getItem(MARK_KEY) || "[]"); } catch (e) { return []; }
  }
  function saveMarked(arr) {
    try { localStorage.setItem(MARK_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  /* ---------- Reproductor ---------- */
  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement("div");
    bar.className = "mp-bar";
    bar.hidden = true;
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Reproductor del libro musical");
    bar.innerHTML =
      '<img class="mp-thumb" alt="" width="48" height="48">' +
      '<a class="mp-info" href="#/"><span class="mp-title"></span><span class="mp-sub"></span></a>' +
      '<div class="mp-ctrl">' +
        '<button type="button" class="mp-b" data-act="prev" aria-label="Canción anterior">⏮</button>' +
        '<button type="button" class="mp-b mp-main" data-act="toggle" aria-label="Reproducir o pausar">▶</button>' +
        '<button type="button" class="mp-b" data-act="next" aria-label="Canción siguiente">⏭</button>' +
        '<button type="button" class="mp-b" data-act="stop" aria-label="Cerrar el reproductor">✕</button>' +
      "</div>" +
      '<div class="mp-seek"><span class="mp-t0">0:00</span>' +
        '<input type="range" class="mp-range" min="0" max="1000" value="0" aria-label="Posición de la canción">' +
        '<span class="mp-t1">0:00</span></div>';
    document.body.appendChild(bar);
    var range = bar.querySelector(".mp-range");
    range.addEventListener("input", function () {
      seeking = true;
      if (audio.duration) bar.querySelector(".mp-t0").textContent = fmt(audio.duration * range.value / 1000);
    });
    range.addEventListener("change", function () {
      if (audio.duration) audio.currentTime = audio.duration * range.value / 1000;
      seeking = false;
    });
    return bar;
  }

  function track(i) { return S.book && S.book.tracks[i]; }

  function loadTrack(i) {
    var t = track(i);
    S.cur = i;
    audio.src = t.audio;
    audio.load();
    updateMediaSession(t);
  }

  function play(queue, pos, mode) {
    var prevN = S.cur >= 0 ? S.book.tracks[S.cur].n : 0;
    S.queue = queue;
    S.pos = pos;
    S.mode = mode;
    loadTrack(queue[pos]);
    var p = audio.play();
    if (p && p.catch) p.catch(function () { sync(); });
    sync();
    /* En «Escuchar todo» y «marcadas», la página sigue a la canción que suena */
    if (mode !== "una" && prevN && location.hash === href(S.book, prevN)) {
      location.hash = href(S.book, S.book.tracks[queue[pos]].n);
    }
  }

  function next(auto) {
    var q = S.queue;
    if (S.mode === "una") {
      if (auto) { stop(); return; }
      var ni = S.cur + 1;
      if (ni < S.book.tracks.length) play([ni], 0, "una");
      return;
    }
    if (S.pos + 1 < q.length) play(q, S.pos + 1, S.mode);
    else if (auto) stop();
  }
  function prev() {
    if (audio.currentTime > 4) { audio.currentTime = 0; return; }
    if (S.mode === "una") {
      if (S.cur > 0) play([S.cur - 1], 0, "una");
      return;
    }
    if (S.pos > 0) play(S.queue, S.pos - 1, S.mode);
    else audio.currentTime = 0;
  }
  function stop() {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    S.cur = -1; S.queue = []; S.pos = -1; S.mode = "";
    sync();
  }
  function toggleCurrent() {
    if (S.cur < 0) return;
    if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } else audio.pause();
  }
  function toggleTrack(i) {
    if (S.cur === i) toggleCurrent();
    else play([i], 0, "una");
  }
  function playAll() { play(S.book.tracks.map(function (t, i) { return i; }), 0, "todo"); }
  function playMarked() {
    var set = marked();
    var q = [];
    S.book.tracks.forEach(function (t, i) { if (set.indexOf(t.n) >= 0) q.push(i); });
    if (q.length) play(q, 0, "marcadas");
  }

  audio.addEventListener("ended", function () { next(true); });
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);
  audio.addEventListener("error", function () {
    if (S.cur >= 0 && audio.getAttribute("src")) {
      var sub = bar && bar.querySelector(".mp-sub");
      if (sub) sub.textContent = "No se pudo cargar esta canción";
    }
  });
  audio.addEventListener("timeupdate", function () {
    if (!bar || bar.hidden || seeking) return;
    var d = audio.duration || 0;
    bar.querySelector(".mp-range").value = d ? Math.round(audio.currentTime / d * 1000) : 0;
    bar.querySelector(".mp-t0").textContent = fmt(audio.currentTime);
    bar.querySelector(".mp-t1").textContent = fmt(d);
  });

  function updateMediaSession(t) {
    if (!("mediaSession" in navigator) || !window.MediaMetadata) return;
    try {
      var abs = new URL(t.cover, location.href).href;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.title, artist: "AwyRock", album: S.book.title,
        artwork: [{ src: abs, sizes: "600x600", type: "image/jpeg" }]
      });
      navigator.mediaSession.setActionHandler("play", toggleCurrent);
      navigator.mediaSession.setActionHandler("pause", toggleCurrent);
      navigator.mediaSession.setActionHandler("previoustrack", prev);
      navigator.mediaSession.setActionHandler("nexttrack", function () { next(false); });
    } catch (e) {}
  }

  var MODE = { todo: "Todo el LP", marcadas: "Canciones marcadas", una: "Una canción" };

  function sync() {
    var b = ensureBar();
    var active = S.cur >= 0;
    var playing = active && !audio.paused;
    b.hidden = !active;
    document.body.classList.toggle("mp-on", active);
    if (active) {
      var t = track(S.cur);
      b.querySelector(".mp-thumb").src = t.cover;
      b.querySelector(".mp-title").textContent = t.n + ". " + t.title;
      var info = b.querySelector(".mp-info");
      info.setAttribute("href", href(S.book, t.n));
      var where = S.mode === "una" ? "" : " · " + (S.pos + 1) + " de " + S.queue.length;
      if (!audio.error) b.querySelector(".mp-sub").textContent = (MODE[S.mode] || "") + where + " · " + t.album;
      var m = b.querySelector(".mp-main");
      m.textContent = playing ? "❚❚" : "▶";
      m.setAttribute("aria-label", playing ? "Pausar" : "Reproducir");
    }
    var rows = document.querySelectorAll("[data-row]");
    for (var r = 0; r < rows.length; r++) rows[r].classList.toggle("sonando", active && +rows[r].getAttribute("data-row") === S.book.tracks[S.cur].n);
    var pbs = document.querySelectorAll("[data-pp]");
    for (var k = 0; k < pbs.length; k++) {
      var n = +pbs[k].getAttribute("data-pp");
      var on = active && S.book.tracks[S.cur].n === n && playing;
      pbs[k].classList.toggle("is-playing", on);
      pbs[k].textContent = on ? "❚❚" : "▶";
      var tt = S.book.tracks[n - 1].title;
      pbs[k].setAttribute("aria-label", (on ? "Pausar «" : "Reproducir «") + tt + "»");
      pbs[k].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }


  /* ---------- Karaoke: la línea que suena sobre la portada, sincronizada con el audio ---------- */
  var K = null, raf = 0;
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function wordsOf(line) {
    if (line.w && line.w.length) return line.w;
    var parts = line.t.split(/\s+/).filter(Boolean), tot = 0, i;
    for (i = 0; i < parts.length; i++) tot += parts[i].length + 1;
    var span = Math.max(0.5, line.e - line.s), acc = 0, out = [];
    for (i = 0; i < parts.length; i++) {
      var d = (parts[i].length + 1) / tot * span;
      out.push([parts[i], line.s + acc, line.s + acc + d]); acc += d;
    }
    return out;
  }
  function lineHtml(line, withWords) {
    if (!line) return "";
    if (!withWords) return esc(line.t);
    return wordsOf(line).map(function (w) { return '<span class="kw">' + esc(w[0]) + "</span>"; }).join(" ");
  }
  async function startKaraoke(book, n) {
    K = null;
    var t = book.tracks[n - 1];
    var wrap = document.querySelector(".cover-wrap");
    if (!t.timing || !wrap) return;
    try {
      var data = await load(t.timing);
      var sp = document.querySelector(".spread");
      if (!sp || +sp.getAttribute("data-n") !== n) return;
      K = {
        n: n, lines: data.lines, d: -9, wrap: wrap,
        prev: wrap.querySelector(".kar-prev"), cur: wrap.querySelector(".kar-cur"), next: wrap.querySelector(".kar-next"),
        left: document.querySelectorAll(".letra .ln"), kw: [], pv: []
      };
      wrap.classList.add("kar-ready");
      karFrame();
    } catch (e) { K = null; }
  }
  function karShow(d) {
    var L = K.lines;
    var show = function (el, line) { el.innerHTML = line ? lineHtml(line, false) : ""; };
    show(K.prev, d > 0 ? L[d - 1] : null);
    if (d >= 0) {
      K.cur.innerHTML = lineHtml(L[d], true);
      K.kw = K.cur.querySelectorAll(".kw"); K.pv = [];
      show(K.next, L[d + 1]);
    } else {
      K.cur.innerHTML = '<span class="nota">♪</span>'; K.kw = []; K.pv = [];
      show(K.next, d === -1 ? L[K.nextIdx] : null);
    }
    for (var i = 0; i < K.left.length; i++) K.left[i].classList.toggle("activa", i === d);
    if (d >= 0 && K.left[d] && K.wrap.classList.contains("kar-play")) {
      var r = K.left[d].getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 160) {
        if (window.matchMedia("(min-width: 821px)").matches) K.left[d].scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }
  }
  function karUpdate(tm) {
    var L = K.lines, lo = 0, hi = L.length - 1, idx = -1;
    while (lo <= hi) { var mid = (lo + hi) >> 1; if (L[mid].s - 0.12 <= tm) { idx = mid; lo = mid + 1; } else hi = mid - 1; }
    var d = idx;
    if (idx >= 0 && tm > L[idx].e + 3.5) d = -1;
    if (idx < 0) d = -1;
    K.nextIdx = Math.min(L.length - 1, idx + 1);
    if (d !== K.d) { K.d = d; karShow(d); }
    if (d >= 0 && K.kw.length) {
      var ws = wordsOf(L[d]);
      for (var i = 0; i < K.kw.length && i < ws.length; i++) {
        var p = tm >= ws[i][2] ? 1 : tm <= ws[i][1] ? 0 : (tm - ws[i][1]) / Math.max(0.05, ws[i][2] - ws[i][1]);
        p = Math.round(clamp01(p) * 20) / 20;
        if (K.pv[i] !== p) { K.pv[i] = p; K.kw[i].style.setProperty("--p", p); }
      }
    }
  }
  function karFrame() {
    raf = 0;
    if (!K) return;
    var cur = S.cur >= 0 ? S.book.tracks[S.cur].n : 0;
    var mine = cur === K.n;
    K.wrap.classList.toggle("kar-play", mine);
    if (mine) {
      karUpdate(audio.currentTime);
      if (!audio.paused) raf = window.requestAnimationFrame(karFrame);
    } else if (K.d !== -9) {
      K.d = -9; K.cur.innerHTML = ""; K.prev.innerHTML = ""; K.next.innerHTML = "";
      for (var i = 0; i < K.left.length; i++) K.left[i].classList.remove("activa");
    }
  }
  function karKick() { if (K && !raf) raf = window.requestAnimationFrame(karFrame); }
  audio.addEventListener("play", karKick);
  audio.addEventListener("playing", karKick);
  audio.addEventListener("seeked", karKick);
  audio.addEventListener("pause", karKick);
  audio.addEventListener("emptied", karKick);

  /* ---------- Vistas ---------- */
  function lyricsHtml(t) {
    if (t.tipo === "instrumental") return '<p class="pendiente">Instrumental</p>';
    if (!t.lyrics) return '<p class="pendiente">Letra pendiente</p>';
    var k = 0;
    var html = t.lyrics.map(function (st) {
      var h = "";
      st.forEach(function (l, j) {
        var m = /^\[(.+)\]$/.exec(l.trim());
        if (m) { h += '<span class="marca">' + esc(m[1]) + "</span>"; return; }
        h += '<span class="ln" data-i="' + (k++) + '">' + esc(l) + "</span>";
        if (j < st.length - 1) h += "<br>";
      });
      return "<p>" + h + "</p>";
    }).join("");
    if (t.tipo === "transcrita") html += '<p class="nota-auto">Letra transcrita del audio</p>';
    return html;
  }

  function creditHtml(book) {
    return '<p class="meta libro-credito"><strong>' + esc(book.credit) + "</strong><br>" + esc(book.music) + "</p>";
  }

  function renderIndex(book) {
    var set = marked();
    var last = null, rows = "";
    book.tracks.forEach(function (t) {
      if (t.album !== last) { rows += '<li class="album-h" role="presentation">' + esc(t.album) + "</li>"; last = t.album; }
      rows +=
        '<li class="song" data-row="' + t.n + '">' +
          '<label class="chk"><input type="checkbox" data-mark="' + t.n + '"' + (set.indexOf(t.n) >= 0 ? " checked" : "") +
            ' aria-label="Marcar «' + esc(t.title) + '»"><span class="box" aria-hidden="true"></span></label>' +
          '<a class="song-link" href="' + href(book, t.n) + '"><span class="song-n">' + t.n + '</span>' +
            '<span class="song-t">' + esc(t.title) + '</span><span class="song-d">' + fmt(t.dur) + "</span></a>" +
          '<button type="button" class="pp pp-s" data-act="pp" data-pp="' + t.n + '" aria-label="Reproducir «' + esc(t.title) + '»">▶</button>' +
        "</li>";
    });
    document.getElementById("app").innerHTML =
      '<section class="panel libro-portada">' +
        '<img class="portada-img" src="' + esc(book.cover) + '" alt="Portada de ' + esc(book.title) + '">' +
        '<div class="portada-txt">' +
          '<p class="chapter-kicker">Libro musical · OSNews Book</p>' +
          "<h1>" + esc(book.title) + "</h1>" +
          '<p class="lead">AwyRock · ' + book.tracks.length + " canciones · " + fmtLong(book.total) +
            ". Cada canción tiene su página doble: la letra y su portada, con un ▶ para escucharla.</p>" +
          creditHtml(book) +
          '<div class="toolbar">' +
            '<button type="button" class="btn btn-on" data-act="all">▶ Escuchar todo</button>' +
            '<a class="btn" href="' + href(book, 1) + '">📖 Leer el libreto</a>' +
          "</div>" +
        "</div>" +
      "</section>" +
      '<section class="panel">' +
        "<h2>Índice</h2>" +
        '<div class="toolbar marcar-bar">' +
          '<button type="button" class="btn" data-act="marked" id="btn-marked">▶ Escuchar las marcadas</button>' +
          '<button type="button" class="btn" data-act="markall">Marcar todas</button>' +
          '<button type="button" class="btn" data-act="markno">Quitar marcas</button>' +
        "</div>" +
        '<p class="meta" id="marked-info"></p>' +
        '<ol class="songs">' + rows + "</ol>" +
      "</section>";
    updateMarked();
    document.title = book.title + " · Libro musical · OSNews Book";
    window.scrollTo(0, 0);
    sync();
  }

  function updateMarked() {
    var b = document.getElementById("btn-marked");
    if (!b) return;
    var n = marked().length;
    b.textContent = "▶ Escuchar las marcadas" + (n ? " (" + n + ")" : "");
    b.disabled = !n;
    var info = document.getElementById("marked-info");
    if (info) info.textContent = n ? n + (n === 1 ? " canción marcada" : " canciones marcadas") + ". Se escuchan por orden del disco." : "Marca con la casilla las canciones que quieras escuchar.";
  }

  function renderSpread(book, n) {
    var t = book.tracks[n - 1];
    var total = book.tracks.length;
    var prevL = n > 1 ? '<a href="' + href(book, n - 1) + '" rel="prev">← ' + (n - 1) + ". " + esc(book.tracks[n - 2].title) + "</a>" : '<a href="' + href(book) + '">← Índice</a>';
    var nextL = n < total ? '<a href="' + href(book, n + 1) + '" rel="next">' + (n + 1) + ". " + esc(book.tracks[n].title) + " →</a>" : '<a href="' + href(book) + '">Índice →</a>';
    document.getElementById("app").innerHTML =
      '<article class="spread" data-n="' + n + '">' +
        '<p class="chapter-kicker">' + esc(book.title) + " · canción " + n + " de " + total + "</p>" +
        '<div class="toolbar">' +
          '<a class="btn" href="' + href(book) + '">Índice</a>' +
          '<button type="button" class="btn btn-on pp-top" data-act="pp" data-pp="' + n + '">▶</button>' +
        "</div>" +
        '<div class="pages">' +
          '<section class="page page-letra" aria-label="Letra">' +
            '<p class="page-meta">' + n + " · " + esc(t.album) + "</p>" +
            '<h1 class="song-title">' + esc(t.title) + "</h1>" +
            '<div class="letra">' + lyricsHtml(t) + "</div>" +
          "</section>" +
          '<section class="page page-portada" aria-label="Portada de la canción" style="--fondo:url(\'' + esc(t.cover) + '\')">' +
            '<div class="cover-wrap">' +
              '<img src="' + esc(t.cover) + '" alt="Portada de ' + esc(t.title) + '" width="600" height="600">' +
              '<div class="kar" aria-hidden="true"><div class="kar-prev"></div><div class="kar-cur"></div><div class="kar-next"></div></div>' +
              '<button type="button" class="pp pp-big" data-act="pp" data-pp="' + n + '" aria-label="Reproducir «' + esc(t.title) + '»">▶</button>' +
            "</div>" +
            '<p class="page-meta">AwyRock · ' + fmt(t.dur) + "</p>" +
          "</section>" +
        "</div>" +
        '<div class="pager">' + prevL + nextL + "</div>" +
        creditHtml(book) +
      "</article>";
    document.title = t.title + " · " + book.title + " · OSNews Book";
    window.scrollTo(0, 0);
    sync();
    startKaraoke(book, n);
  }

  async function load(path) {
    if (!cache[path]) {
      var res = await fetch(path, { cache: "no-cache" });
      if (!res.ok) throw new Error("No se pudo cargar el libro musical");
      cache[path] = await res.json();
    }
    return cache[path];
  }

  async function render(state, entry) {
    var book = await load(entry.musicData);
    S.book = book;
    var n = parseInt(state.song, 10);
    if (state.song && n >= 1 && n <= book.tracks.length) renderSpread(book, n);
    else renderIndex(book);
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el || !S.book) return;
    var act = el.getAttribute("data-act");
    if (act === "pp") toggleTrack(+el.getAttribute("data-pp") - 1);
    else if (act === "all") playAll();
    else if (act === "marked") playMarked();
    else if (act === "markall") { saveMarked(S.book.tracks.map(function (t) { return t.n; })); syncChecks(); updateMarked(); }
    else if (act === "markno") { saveMarked([]); syncChecks(); updateMarked(); }
    else if (act === "toggle") toggleCurrent();
    else if (act === "prev") prev();
    else if (act === "next") next(false);
    else if (act === "stop") stop();
  });
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (!el.getAttribute || el.getAttribute("data-mark") === null) return;
    var n = +el.getAttribute("data-mark");
    var set = marked().filter(function (x) { return x !== n; });
    if (el.checked) set.push(n);
    saveMarked(set);
    updateMarked();
  });
  function syncChecks() {
    var set = marked();
    var cs = document.querySelectorAll("[data-mark]");
    for (var i = 0; i < cs.length; i++) cs[i].checked = set.indexOf(+cs[i].getAttribute("data-mark")) >= 0;
  }

  /* Pasar de página: flechas del teclado y deslizar con el dedo */
  function goSpread(delta) {
    var sp = document.querySelector(".spread");
    if (!sp || !S.book) return;
    var n = +sp.getAttribute("data-n") + delta;
    if (n < 1) location.hash = href(S.book);
    else if (n > S.book.tracks.length) location.hash = href(S.book);
    else location.hash = href(S.book, n);
  }
  document.addEventListener("keydown", function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") goSpread(1);
    else if (e.key === "ArrowLeft") goSpread(-1);
  });
  var tx = 0, ty = 0, tt = 0;
  document.addEventListener("touchstart", function (e) {
    if (!e.target.closest || !e.target.closest(".spread") || e.touches.length !== 1) { tt = 0; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = Date.now();
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!tt || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Date.now() - tt < 800 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) goSpread(dx < 0 ? 1 : -1);
    tt = 0;
  }, { passive: true });

  window.OSNewsMusica = { render: render, href: href };
})();
