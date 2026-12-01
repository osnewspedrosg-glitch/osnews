/* Eva · robot humanoide de compañía — versión solo software. Sin claves ni APIs de pago. */
(function () {
  "use strict";

  var E = window.EvaEmocion;
  var C = window.EvaConexion;
  var R = window.EvaRueda;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var NA = "No disponible";
  var live = location.hostname === "osnewspedrosg-glitch.github.io";

  var BOCAS = {
    alegria: "M132 168 C148 186 172 186 188 168",
    calma: "M136 170 C150 180 170 180 184 170",
    serenidad: "M136 170 C150 180 170 180 184 170",
    gratitud: "M134 169 C150 184 170 184 186 169",
    esperanza: "M134 168 C150 182 170 182 186 168",
    reflexion: "M138 172 C154 174 166 174 182 170",
    tristeza: "M136 178 C150 168 170 168 184 178",
    enfado: "M138 174 L182 174",
    miedo: "M148 174 C155 186 165 186 172 174",
    nervios: "M140 172 C152 178 168 166 180 172"
  };

  var memoria = { inicio: Date.now(), mensajes: [], histTu: [], histEva: [], voz: false };

  function cargarMemoria() {
    try {
      var raw = localStorage.getItem(C.MEM_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return;
      if (typeof data.inicio === "number") memoria.inicio = data.inicio;
      if (Array.isArray(data.mensajes)) memoria.mensajes = data.mensajes;
      if (Array.isArray(data.histTu)) memoria.histTu = data.histTu;
      if (Array.isArray(data.histEva)) memoria.histEva = data.histEva;
      memoria.voz = !!data.voz;
    } catch (e) {}
  }

  function guardarMemoria() {
    try { localStorage.setItem(C.MEM_KEY, JSON.stringify(memoria)); } catch (e) {}
  }

  var usosLocal = 0;
  try { usosLocal = parseInt(localStorage.getItem(C.USOS_KEY), 10) || 0; } catch (e) {}
  function contarUsoLocal() {
    usosLocal += 1;
    try { localStorage.setItem(C.USOS_KEY, String(usosLocal)); } catch (e) {}
    var el = $("#cLocal");
    if (el) el.textContent = String(usosLocal);
  }
  if ($("#cLocal")) $("#cLocal").textContent = String(usosLocal);

  function leerContador(path) {
    return fetch("https://osnews-may.goatcounter.com/counter/" + encodeURIComponent(path) + ".json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        return (j && typeof j.count === "number") ? j.count : (j && j.count) ? Number(String(j.count).replace(/\D/g, "")) || 0 : 0;
      });
  }

  function cargarContadores() {
    if (!live) {
      $("#cVisitas").textContent = NA;
      $("#cUsos").textContent = NA;
      return;
    }
    leerContador(location.pathname).then(function (n) {
      $("#cVisitas").textContent = n.toLocaleString("es-ES");
    }).catch(function () { $("#cVisitas").textContent = NA; });
    leerContador("eva-robot-uso").then(function (n) {
      $("#cUsos").textContent = n.toLocaleString("es-ES");
    }).catch(function () { $("#cUsos").textContent = NA; });
  }

  function pintarSectores() {
    var g = $("#sectores");
    g.innerHTML = "";
    R.sectores(E.EMOS).forEach(function (s) {
      var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", s.d);
      p.setAttribute("fill", s.color);
      p.setAttribute("fill-opacity", "0.88");
      p.setAttribute("stroke", "#0b1220");
      p.setAttribute("stroke-width", "2");
      p.setAttribute("data-sector", s.id);
      g.appendChild(p);
      var t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", s.labelX.toFixed(1));
      t.setAttribute("y", s.labelY.toFixed(1));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dominant-baseline", "middle");
      t.setAttribute("fill", "#0b1220");
      t.setAttribute("font-size", "10");
      t.setAttribute("font-weight", "700");
      t.setAttribute("font-family", "system-ui,sans-serif");
      t.setAttribute("pointer-events", "none");
      t.textContent = s.nombre;
      g.appendChild(t);
    });
  }

  function moverMarca(circulo, etiq, punto, dy) {
    circulo.setAttribute("cx", punto.x.toFixed(1));
    circulo.setAttribute("cy", punto.y.toFixed(1));
    etiq.setAttribute("x", punto.x.toFixed(1));
    etiq.setAttribute("y", (punto.y + (dy || 3)).toFixed(1));
  }

  function pintarRueda(idTu, idEva, textoEstado) {
    var geo = R.geometria(E.EMOS, idTu || "reflexion", idEva || "serenidad");
    var linea = $("#lineaReciprocidad");
    linea.setAttribute("x1", geo.linea.x1.toFixed(1));
    linea.setAttribute("y1", geo.linea.y1.toFixed(1));
    linea.setAttribute("x2", geo.linea.x2.toFixed(1));
    linea.setAttribute("y2", geo.linea.y2.toFixed(1));
    moverMarca($("#marcaTu"), $("#etiqTu"), geo.tu, 3);
    moverMarca($("#marcaEva"), $("#etiqEva"), geo.eva, 3);
    var tu = E.emoDe(idTu || "reflexion");
    var eva = E.emoDe(idEva || "serenidad");
    var centro = $("#centroVal");
    if (tu) centro.textContent = (tu.val > 0 ? "+1" : tu.val < 0 ? "−1" : "0") + " · " + (eva.val > 0 ? "+1" : eva.val < 0 ? "−1" : "0");
    if (textoEstado) $("#ruedaEstado").textContent = textoEstado;
  }

  function pintarCara(idEva) {
    var caja = $("#robotCaja");
    var animo = idEva || "serenidad";
    caja.setAttribute("data-animo", animo);
    caja.className = "idle animo-" + animo;
    var boca = document.querySelector(".boca");
    if (boca && BOCAS[animo]) boca.setAttribute("d", BOCAS[animo]);
  }

  function pintarHistoriales() {
    function lista(el, arr, simulada) {
      el.innerHTML = "";
      if (!arr.length) {
        var vacio = document.createElement("li");
        vacio.textContent = "Todavía no hay registros.";
        el.appendChild(vacio);
        return;
      }
      arr.slice(-12).reverse().forEach(function (h) {
        var li = document.createElement("li");
        li.textContent = h.etiqueta + (simulada ? " (simulada)" : "") + (h.val > 0 ? " · +1" : h.val < 0 ? " · −1" : " · 0");
        el.appendChild(li);
      });
    }
    lista($("#histTu"), memoria.histTu, false);
    lista($("#histEva"), memoria.histEva, true);
  }

  function añadirMsg(quien, texto, crisis) {
    var d = document.createElement("div");
    d.className = "msg " + quien + (crisis ? " crisis" : "");
    var q = document.createElement("span");
    q.className = "quien";
    q.textContent = quien === "tu" ? "Tú" : "Eva";
    var p = document.createElement("div");
    p.textContent = texto;
    d.appendChild(q);
    d.appendChild(p);
    $("#chat").appendChild(d);
    $("#chat").scrollTop = $("#chat").scrollHeight;
    return d;
  }

  function pintarChat() {
    $("#chat").innerHTML = "";
    if (!memoria.mensajes.length) {
      añadirMsg("eva", "Hola, soy Eva. Soy el software y el cerebro de un robot humanoide de compañía; ahora, solo programa. El cuerpo es un proyecto futuro. En la rueda verás tu emoción y la mía, unidas por una línea de reciprocidad. La mía es una emoción expresada por Eva (simulada): no siento como una persona. Todo se queda en este aparato.");
      return;
    }
    memoria.mensajes.forEach(function (m) {
      añadirMsg(m.quien, m.texto, !!m.crisis);
    });
  }

  function actualizarConexion() {
    var U = memoria.mensajes.filter(function (m) { return m.quien === "tu"; }).length;
    var t = C.minutos(Date.now() - memoria.inicio);
    var r = C.calcular(U, t);
    $("#valU").textContent = String(r.U);
    $("#valT").textContent = C.formatearT(r.t);
    $("#valC").textContent = C.formatearC(r.C);
    $("#explicaC").textContent = r.explicacion;
    var barra = $("#barraC");
    var ancho = 0;
    if (r.C && r.C > 0) ancho = Math.max(4, Math.min(100, r.C * 12));
    barra.style.width = ancho + "%";
  }

  var audioUnlocked = false;
  var queuedSpeak = null;
  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    if (queuedSpeak) { var fn = queuedSpeak; queuedSpeak = null; fn(); }
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, unlockAudio, { passive: true });
  });

  function pickSpokenVoice(lang) {
    if (!window.speechSynthesis) return null;
    var vs = speechSynthesis.getVoices() || [];
    var want = (lang || "es-ES").toLowerCase().replace("_", "-");
    var pref = want.slice(0, 2);
    var best = null, bestS = -1;
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i], n = (v.name || "").toLowerCase(), l = (v.lang || "").toLowerCase().replace("_", "-"), s = 0;
      if (l === want) s += 50;
      else if (l.indexOf(pref) === 0) s += 30;
      else s -= 8;
      if (/female|mujer|femenin|google español|microsoft helena|microsoft sabina|microsoft laura|monica|mónica|lucia|lucía|paulina|conchita|lola|marisol|elena|soledad|sabina|helena|ines|inés|zira|susan|samantha|moira|victoria|kate/.test(n)) s += 25;
      if (/male|hombre|masculin|jorge|pablo|diego|juan|enrique|antonio|david|daniel/.test(n)) s -= 20;
      if (s > bestS) { bestS = s; best = v; }
    }
    return best;
  }
  if (window.speechSynthesis && speechSynthesis.getVoices) {
    try {
      speechSynthesis.getVoices();
      if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", function () {});
    } catch (e) {}
  }

  function hablar(texto) {
    if (!memoria.voz || !window.speechSynthesis) return;
    var clean = String(texto || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    var run = function () {
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(clean);
        u.lang = "es-ES";
        u.rate = 0.98;
        var v = pickSpokenVoice("es-ES");
        if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
        speechSynthesis.speak(u);
      } catch (e) {}
    };
    if (!audioUnlocked) { queuedSpeak = run; return; }
    run();
  }

  function notaVoz() {
    var el = $("#notaVoz");
    var ok = !!window.speechSynthesis;
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var partes = [];
    if (!ok) partes.push("Este navegador no ofrece voz hablada (Web Speech). En el Samsung A16 o en la tablet suele estar, si el sistema tiene voces en español.");
    else partes.push("La voz usa la API de este navegador. Si hay una voz femenina en español, Eva la elige.");
    if (!SR) partes.push("El micrófono no está disponible en este navegador.");
    else partes.push("El micrófono es opcional y pide permiso. Hace falta una conexión segura (https).");
    el.textContent = partes.join(" ");
  }

  function setVozBtn() {
    var b = $("#btnVoz");
    var ok = !!window.speechSynthesis;
    b.disabled = !ok;
    b.setAttribute("aria-pressed", memoria.voz && ok ? "true" : "false");
    b.textContent = ok && memoria.voz ? "🔊" : "🔈";
  }

  function aplicarRespuesta(entrada, res, guardar) {
    pintarCara(res.eva.id);
    $("#estadoEva").textContent = "Eva expresa " + res.eva.etiqueta;
    var estado = "Tú: " + res.usuario.etiqueta + " · Eva: " + res.eva.etiqueta + " — emoción expresada por Eva (simulada). Línea de reciprocidad entre las dos.";
    pintarRueda(res.usuario.sector, res.eva.id, estado);
    if (guardar) {
      memoria.histTu.push({ id: res.usuario.id, etiqueta: res.usuario.etiqueta, val: res.usuario.val, t: Date.now() });
      memoria.histEva.push({ id: res.eva.id, etiqueta: res.eva.etiqueta, val: res.eva.val, t: Date.now() });
      if (memoria.histTu.length > 40) memoria.histTu = memoria.histTu.slice(-40);
      if (memoria.histEva.length > 40) memoria.histEva = memoria.histEva.slice(-40);
      pintarHistoriales();
    }
  }

  function enviar(texto) {
    var raw = String(texto || "").trim();
    if (!raw) return;
    var res = E.responder(raw);
    memoria.mensajes.push({ quien: "tu", texto: raw, t: Date.now() });
    memoria.mensajes.push({ quien: "eva", texto: res.text, t: Date.now(), crisis: res.crisis });
    if (memoria.mensajes.length > 80) memoria.mensajes = memoria.mensajes.slice(-80);
    guardarMemoria();
    añadirMsg("tu", raw, false);
    añadirMsg("eva", res.text, res.crisis);
    aplicarRespuesta(raw, res, true);
    contarUsoLocal();
    actualizarConexion();
    hablar(res.text);
  }

  /* Arranque */
  cargarMemoria();
  pintarSectores();
  pintarChat();
  pintarHistoriales();
  if (memoria.histEva.length) {
    var last = memoria.histEva[memoria.histEva.length - 1];
    var lastTu = memoria.histTu[memoria.histTu.length - 1] || { sector: "reflexion", etiqueta: "Neutra" };
    pintarCara(last.id);
    $("#estadoEva").textContent = "Eva expresa " + last.etiqueta;
    pintarRueda(E.sectorRueda(lastTu.id || "reflexion"), last.id,
      "Tú: " + lastTu.etiqueta + " · Eva: " + last.etiqueta + " — emoción expresada por Eva (simulada).");
  } else {
    pintarCara("serenidad");
    pintarRueda("reflexion", "serenidad", "Aún no hay un mensaje. Cuando escribas, aparecerán tu emoción y la de Eva, unidas por la línea.");
  }
  actualizarConexion();
  setInterval(actualizarConexion, 1000);
  cargarContadores();
  notaVoz();
  setVozBtn();

  $("#formChat").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var t = $("#entrada").value;
    $("#entrada").value = "";
    enviar(t);
  });

  $("#btnVoz").addEventListener("click", function () {
    if (!window.speechSynthesis) return;
    memoria.voz = !memoria.voz;
    guardarMemoria();
    setVozBtn();
    if (!memoria.voz) speechSynthesis.cancel();
    else hablar("Voz activada. Soy Eva.");
  });

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    var mic = $("#btnMic");
    mic.hidden = false;
    var rec = null;
    mic.addEventListener("click", function () {
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      rec = new SR();
      rec.lang = "es-ES";
      rec.interimResults = false;
      mic.setAttribute("aria-pressed", "true");
      rec.onresult = function (e) {
        var s = e.results[0][0].transcript;
        $("#entrada").value = s;
        enviar(s);
      };
      rec.onend = rec.onerror = function () {
        mic.setAttribute("aria-pressed", "false");
        rec = null;
      };
      try { rec.start(); } catch (e) { rec = null; mic.setAttribute("aria-pressed", "false"); }
    });
  }

  var chips = ["Hola, Eva", "Estoy triste", "Estoy feliz", "¿Qué es C = U/t?", "Cuéntame los modos del robot", "¿Sientes algo?"];
  chips.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = s;
    b.addEventListener("click", function () { enviar(s); });
    $("#chips").appendChild(b);
  });

  $$(".paso").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var abierto = btn.getAttribute("aria-expanded") === "true";
      $$(".paso").forEach(function (p) { p.setAttribute("aria-expanded", "false"); });
      btn.setAttribute("aria-expanded", abierto ? "false" : "true");
    });
  });

  $("#btnBorrar").addEventListener("click", function () {
    memoria = { inicio: Date.now(), mensajes: [], histTu: [], histEva: [], voz: false };
    try { localStorage.removeItem(C.MEM_KEY); } catch (e) {}
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
    pintarChat();
    pintarHistoriales();
    pintarCara("serenidad");
    $("#estadoEva").textContent = "Eva expresa serenidad";
    pintarRueda("reflexion", "serenidad", "Memoria borrada en este aparato. Cuando escribas, volverán a verse las dos emociones.");
    actualizarConexion();
    setVozBtn();
    $("#estadoMemoria").textContent = "He borrado la charla y los dos historiales emocionales de este aparato.";
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(function () {});
  }

  var deferredPrompt = null;
  var inst = $("#btnInstalar");
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    inst.hidden = false;
  });
  inst.addEventListener("click", function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.catch(function () {}).then(function () {
      deferredPrompt = null;
      inst.hidden = true;
    });
  });
})();
