/* ChipTriDigital PSG0672 — interfaz. Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function () {
  "use strict";
  var C = window.Chip, T = window.Trina, K = window.Corrector;
  var $ = function (s) { return document.querySelector(s); };
  var NS = "http://www.w3.org/2000/svg";
  var est = { corrector: true, K: null, modo: "texto", onda: "impulsos", asc: "salida", giro: 0, R: null, paso: 0, firma: "", ondaDesde: 0, timer: null };
  var TOTAL = 9;
  var NA = "No disponible";

  /* ---------------- contadores (GoatCounter osnews-may) ---------------- */
  var HOST_LIVE = "osnewspedrosg-glitch.github.io";
  var live = location.hostname === HOST_LIVE;
  var enviados = {};
  function gc(path, title) {
    if (!live || enviados[path]) return; enviados[path] = 1; var n = 0;
    (function go() {
      if (window.goatcounter && typeof window.goatcounter.count === "function") { try { window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) {} }
      else if (n++ < 10) setTimeout(go, 800);
    })();
  }
  function leerContador(path) {
    return fetch("https://osnews-may.goatcounter.com/counter/" + encodeURIComponent(path) + ".json", { cache: "no-store" })
      .then(function (r) { if (r.status === 404) return { count: "0" }; if (!r.ok) throw 0; return r.json(); })   // 404 = esa ruta aún no tiene cuentas
      .then(function (j) { var n = parseInt(String(j.count).replace(/\D/g, ""), 10); if (isNaN(n)) throw 0; return n; });
  }
  function cargarContadores() {
    if (!live) { $("#cVisitas").textContent = NA; $("#cUsos").textContent = NA; return; }
    leerContador(location.pathname).then(function (n) { $("#cVisitas").textContent = n.toLocaleString("es-ES"); }).catch(function () { $("#cVisitas").textContent = NA; });
    Promise.all([leerContador("chiptridigital-uso-chip").catch(function () { return null; }), leerContador("chiptridigital-uso-trina").catch(function () { return null; })])
      .then(function (v) { if (v[0] == null && v[1] == null) throw 0; $("#cUsos").textContent = ((v[0] || 0) + (v[1] || 0)).toLocaleString("es-ES"); })
      .catch(function () { $("#cUsos").textContent = NA; });
  }
  var usosLocal = 0;
  try { usosLocal = parseInt(localStorage.getItem("chiptridigital_usos"), 10) || 0; } catch (e) {}
  function uso(que) {
    usosLocal++; try { localStorage.setItem("chiptridigital_usos", String(usosLocal)); } catch (e) {}
    $("#cLocal").textContent = String(usosLocal);
    gc("chiptridigital-uso-" + que, "ChipTriDigital PSG0672 · uso " + que);
  }

  /* ---------------- utilidades de dibujo ---------------- */
  function el(tag, attrs, txt) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); });
    if (txt != null) e.textContent = txt;
    return e;
  }
  function sv(tag, attrs, txt) { var e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (txt != null) e.textContent = txt; return e; }
  function vis(c) { return c === " " ? "␣" : c === "\n" ? "↵" : c; }
  function tryteBox(t, etiqueta, mal) {
    var b = el("div", { class: "tryte" + (mal ? " mal" : "") });
    b.appendChild(el("div", { class: "car" }, etiqueta != null ? vis(etiqueta) : ""));
    var p = el("div", { class: "polos", "aria-label": t.polos });
    t.polos.split("").forEach(function (c) { p.appendChild(el("span", { class: "polo " + (c === "0" ? "Z" : c) }, c)); });
    b.appendChild(p);
    b.appendChild(el("div", { class: "val" }, t.tryte + " = " + t.valor));
    return b;
  }
  function filaTrytes(lista, max, marcarMal) {
    var d = el("div", { class: "trytes" });
    lista.slice(0, max).forEach(function (t, i) { d.appendChild(tryteBox(t, t.etiqueta, marcarMal && marcarMal(i))); });
    if (lista.length > max) d.appendChild(el("div", { class: "nota" }, "… y " + (lista.length - max) + " trytes más"));
    return d;
  }
  function p(txt, cls) { return el("p", { class: cls || "" }, txt); }

  /* ---------------- SVG del cubo ---------------- */
  function dibujarCubo(R, resaltar) {
    var s = $("#svgCubo"); s.innerHTML = "";
    var rod = C.girar_rodaja(C.rodaja_inicial(), est.giro);
    var usadas = {};
    if (R) R.cruce.forEach(function (c) { usadas[c.entrada[1] + "," + c.entrada[2]] = (usadas[c.entrada[1] + "," + c.entrada[2]] || 0) + 1; });
    var colOp = { pasar: "#2e7d6b", negar: "#8e3b46", siguiente: "#6a5acd", anterior: "#b7791f" };
    var titulos = ["Pared de entrada", "Rodaja central", "Pared de salida"];
    for (var w = 0; w < 3; w++) {
      var x0 = 10 + w * 118, g = sv("g", w === 1 ? { class: "slice" } : {});
      s.appendChild(sv("text", { x: x0 + 50, y: 14, "text-anchor": "middle", fill: "#a9bccd", "font-size": 10 }, titulos[w]));
      for (var y = 0; y < 3; y++) for (var z = 0; z < 3; z++) {
        var cx = x0 + y * 34, cy = 20 + (2 - z) * 34, k = y + "," + z, on = !!usadas[k] && (resaltar == null || resaltar >= (w === 0 ? 2 : w === 1 ? 4 : 7));
        var fill = w === 1 ? colOp[rod[k][1]] : on ? "#26a69a" : "#1b3450";
        g.appendChild(sv("rect", { x: cx, y: cy, width: 30, height: 30, rx: 5, fill: fill, stroke: on ? "#fff" : "#24415f", "stroke-width": on ? 2 : 1 }));
        var lab = w === 1 ? rod[k][0].split(" ")[0] : (w === 0 ? "E" : "S") + y + z;
        g.appendChild(sv("text", { x: cx + 15, y: cy + 14, "text-anchor": "middle", fill: "#fff", "font-size": 9, "font-weight": 700 }, lab));
        if (w === 1) g.appendChild(sv("text", { x: cx + 15, y: cy + 25, "text-anchor": "middle", fill: "#e0f2f1", "font-size": 7 }, rod[k][1]));
        else if (on) g.appendChild(sv("text", { x: cx + 15, y: cy + 25, "text-anchor": "middle", fill: "#fff", "font-size": 7 }, "×" + usadas[k]));
      }
      s.appendChild(g);
      if (w < 2) s.appendChild(sv("text", { x: x0 + 108, y: 75, "text-anchor": "middle", fill: "#7fd1ff", "font-size": 16 }, "→"));
    }
    s.appendChild(sv("text", { x: 180, y: 160, "text-anchor": "middle", fill: "#a9bccd", "font-size": 9 }, "pisos de abajo arriba: triodos · lógica · MRAM   ·   giro " + est.giro * 90 + "°"));
  }

  /* ---------------- SVG del ascensor ---------------- */
  function dibujarAsc(R, mover) {
    var s = $("#svgAsc"); s.innerHTML = "";
    var nombres = ["0 Energía", "1 Lógica", "2 MRAM", "3 E/S"];
    var activos = R && mover ? R.ascensor.ruta : [];
    for (var i = 0; i < 4; i++) {
      var y = 130 - i * 36, on = activos.indexOf(i) >= 0;
      s.appendChild(sv("rect", { x: 70, y: y, width: 122, height: 30, rx: 5, fill: on ? "#1e5a52" : "#1b3450", stroke: "#24415f" }));
      s.appendChild(sv("text", { x: 131, y: y + 19, "text-anchor": "middle", fill: on ? "#fff" : "#a9bccd", "font-size": 11 }, nombres[i]));
    }
    s.appendChild(sv("rect", { x: 24, y: 22, width: 36, height: 140, rx: 4, fill: "none", stroke: "#24415f", "stroke-dasharray": "3 3" }));
    var destino = 3;
    if (R && mover) destino = R.ascensor.modo === "salida" ? 3 : R.ascensor.modo === "entrada" ? 2 : 0;
    var cab = sv("g", { class: "cabina", style: "transform:translateY(" + ((3 - (mover === "inicio" ? (R.ascensor.modo === "salida" ? 2 : 3) : destino)) * 36) + "px)" });
    cab.appendChild(sv("rect", { x: 28, y: 23, width: 28, height: 28, rx: 4, fill: "#ff8a65" }));
    cab.appendChild(sv("text", { x: 42, y: 41, "text-anchor": "middle", fill: "#0a1622", "font-size": 11, "font-weight": 700 }, R && mover ? (R.ascensor.modo === "todos" ? "∀" : R.ascensor.modo === "entrada" ? "↓" : "↑") : "▢"));
    s.appendChild(cab);
    if (mover === "inicio") requestAnimationFrame(function () { requestAnimationFrame(function () { cab.style.transform = "translateY(" + ((3 - destino) * 36) + "px)"; }); });
    if (R && mover) s.appendChild(sv("text", { x: 100, y: 14, "text-anchor": "middle", fill: "#a9bccd", "font-size": 10 }, "modo " + R.ascensor.modo + " · " + R.ascensor.ciclos + " ciclos"));
  }

  /* ---------------- onda de alterna en canvas ---------------- */
  function dibujarOnda(cv, R, desde) {
    var dpr = window.devicePixelRatio || 1, w = cv.clientWidth || 600, h = cv.clientHeight || 190;
    cv.width = w * dpr; cv.height = h * dpr;
    var x = cv.getContext("2d"); x.scale(dpr, dpr); x.clearRect(0, 0, w, h);
    var n = Math.min(w < 500 ? 12 : 24, R.trits_enviados.length - desde), M = C.MUESTRAS;
    if (n <= 0) return;
    var mid = h / 2 + 8, amp = h * 0.28, paso = w / (n * M);
    for (var i = 0; i < n; i++) {
      var tr = R.trits_recibidos[desde + i], te = R.trits_enviados[desde + i];
      x.fillStyle = tr !== te ? "rgba(239,83,80,.25)" : tr === 1 ? "rgba(255,138,101,.10)" : tr === -1 ? "rgba(100,181,246,.10)" : "rgba(176,190,197,.05)";
      x.fillRect(i * M * paso, 18, M * paso, h - 18);
      x.fillStyle = te === 1 ? "#ff8a65" : te === -1 ? "#64b5f6" : "#b0bec5";
      x.font = "bold 12px sans-serif"; x.textAlign = "center";
      x.fillText(te === 1 ? "+1" : te === -1 ? "−1" : "0", (i + 0.5) * M * paso, 13);
      x.strokeStyle = "#24415f"; x.beginPath(); x.moveTo(i * M * paso, 18); x.lineTo(i * M * paso, h); x.stroke();
    }
    x.strokeStyle = "#37506a"; x.beginPath(); x.moveTo(0, mid); x.lineTo(w, mid); x.stroke();
    var ref = C.onda_referencia(R.opciones.modoCA);
    x.strokeStyle = "rgba(127,209,255,.35)"; x.lineWidth = 2; x.beginPath();
    for (i = 0; i < n * M; i++) { var t = R.trits_enviados[desde + Math.floor(i / M)], v = t * ref[i % M]; if (i === 0) x.moveTo(0, mid - v * amp); else x.lineTo(i * paso, mid - v * amp); }
    x.stroke();
    x.strokeStyle = "#ffd54f"; x.lineWidth = 1.5; x.beginPath();
    for (i = 0; i < n * M; i++) { v = R.senal[desde * M + i]; v = Math.max(-2.5, Math.min(2.5, v)); if (i === 0) x.moveTo(0, mid - v * amp); else x.lineTo(i * paso, mid - v * amp); }
    x.stroke();
  }

  /* ---------------- SVG de la celda de Pedro ---------------- */
  function svgCelda(R) {
    var s = sv("svg", { viewBox: "0 0 340 150", role: "img", "aria-label": "Celda de Pedro" });
    var r = R.celda.ramas, tot = R.trits_recibidos.length || 1;
    s.appendChild(sv("text", { x: 10, y: 78, fill: "#a9bccd", "font-size": 11 }, "entra y"));
    s.appendChild(sv("path", { d: "M50 74 L90 74", stroke: "#7fd1ff", "stroke-width": 2 }));
    // +1: flecha grande
    s.appendChild(sv("path", { class: "rama", d: "M90 18 h150 v-8 l24 22 l-24 22 v-8 h-150 z", fill: "#ff8a65", opacity: 0.35 + 0.65 * r["1"] / tot }));
    s.appendChild(sv("text", { x: 170, y: 37, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#0a1622" }, "+1 directo · " + r["1"]));
    // 0: rectángulo
    s.appendChild(sv("rect", { class: "rama", x: 90, y: 60, width: 170, height: 30, rx: 4, fill: "#b0bec5", opacity: 0.35 + 0.65 * r["0"] / tot }));
    s.appendChild(sv("text", { x: 175, y: 80, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#0a1622" }, "0 mantener · " + r["0"]));
    // -1: rombo
    s.appendChild(sv("path", { class: "rama", d: "M175 98 L245 122 L175 146 L105 122 Z", fill: "#64b5f6", opacity: 0.35 + 0.65 * r["-1"] / tot }));
    s.appendChild(sv("text", { x: 175, y: 126, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#0a1622" }, "−1 IA log · " + r["-1"]));
    s.appendChild(sv("text", { x: 300, y: 78, "text-anchor": "middle", fill: "#a9bccd", "font-size": 11 }, "salida"));
    return s;
  }

  /* ---------------- etapas ---------------- */
  var ETAPAS = [
    ["Código Ternario Pedro y polos magnéticos", function (R) {
      var f = document.createDocumentFragment();
      f.appendChild(p(R.opciones.modo === "numero" ? "El número " + R.numero + " en ternario equilibrado (" + C.texto(C.a_trits(R.numero)) + ") se guarda en 4 trytes de 6 trits, del menos al más significativo." : "Cada carácter son 6 trits (un tryte). Los que no están en la tabla CTP (como los emojis) usan un tryte de escape y dos más con su código."));
      f.appendChild(p("Polos: N = +1 (norte), 0 = neutro, S = −1 (sur). Total: " + R.trytes.length + " trytes = " + R.trytes.length * 6 + " trits.", "nota"));
      f.appendChild(filaTrytes(R.trytes, 48)); return f; }],
    ["Pared de entrada y piso grabado (ROM con triodos)", function (R) {
      var f = document.createDocumentFragment();
      f.appendChild(p("La data entra por la pared de entrada del cubo. El piso grabado de fábrica lee cada tryte como una fila de su ROM de 729 filas, y cada trit de esa fila lo mueve una pareja de triodos (A para +1, B para −1, los dos en corte para 0)."));
      if (R.rom.length) {
        var tb = el("table", { class: "tabla" }), tr = el("tr");
        ["Entra", "Fila", "Qué dice la ROM", "Microcódigo", "Triodos del trit ALU"].forEach(function (h) { tr.appendChild(el("th", null, h)); }); tb.appendChild(tr);
        R.rom.forEach(function (r) { var t = el("tr"); [vis(r.etiqueta), String(r.valor), r.que, r.micro, r.triodos[0].join(", ")].forEach(function (c) { t.appendChild(el("td", null, c)); }); tb.appendChild(t); });
        var sc = el("div", { class: "scroll" }); sc.appendChild(tb); f.appendChild(sc);
      } else f.appendChild(p("Un número no es una fila de caracteres: pasa directo a la pared de entrada.", "nota"));
      var celdas = {}; R.cruce.forEach(function (c) { var k = "(" + c.entrada.join(",") + ")"; celdas[k] = (celdas[k] || 0) + 1; });
      f.appendChild(p("Celdas de entrada usadas: " + Object.keys(celdas).map(function (k) { return k + " ×" + celdas[k]; }).join(", "), "nota"));
      return f; }],
    ["Ascensor entre pisos", function (R) {
      var a = R.ascensor, f = document.createDocumentFragment();
      var txt = { entrada: "Modo entrada: el ascensor baja la data del piso de E/S (3) a la memoria MRAM (piso 2).", salida: "Modo salida: el ascensor sube la data de la MRAM (piso 2) al piso de E/S (3).", todos: "Modo todos: la misma data va a todos los pisos a la vez, en un solo viaje." }[a.modo];
      f.appendChild(p(txt));
      f.appendChild(p(a.palabras + " palabras · " + a.ciclos + " ciclos del modelo" + (a.modo === "todos" ? " (piso a piso serían " + a.sin_agrupar + ")" : "") + " · " + a.apagados + " piso-ciclos apagados para ahorrar energía.", "nota"));
      return f; }],
    ["Rodaja central del cubo (gira como un Rubik)", function (R) {
      var f = document.createDocumentFragment();
      f.appendChild(p("La rodaja central está girada " + R.giro * 90 + "°. Cada dato cruza el bloque que toca en su pasillo: pasar, negar (minúscula ↔ MAYÚSCULA), siguiente o anterior."));
      var res = {}; R.cruce.forEach(function (c) { var k = c.bloque + " → " + c.op; res[k] = (res[k] || []); if (res[k].length < 12) res[k].push(vis(c.etiqueta)); });
      var ul = el("ul"); Object.keys(res).forEach(function (k) { ul.appendChild(el("li", null, k + ": " + res[k].join(" "))); }); f.appendChild(ul);
      f.appendChild(p("Saltos dentro del cubo: " + R.saltos + ". Lo que sale del cubo, sin ruido, sería: «" + R.esperado_texto + "»", "nota"));
      return f; }],
    ["Impulsos de corriente alterna", function (R) {
      var f = document.createDocumentFragment();
      f.appendChild(p(R.opciones.modoCA === "impulsos" ? "Cada trit es un periodo: semionda positiva = +1, negativa = −1, sin impulso = 0." : "Modo fase: ciclo en fase = +1, invertido = −1, sin oscilación = 0."));
      f.appendChild(p("Ruido de la línea: " + R.opciones.ruido.toFixed(1) + " (en unidades de la amplitud). Azul claro: onda limpia; amarillo: lo que llega con ruido; rojo: trit que llega mal.", "nota"));
      var cv = el("canvas", { "aria-label": "Forma de onda" }); f.appendChild(cv);
      var nav = el("div", { class: "navonda" }), a = el("button", { class: "peq" }, "◀"), b = el("button", { class: "peq" }, "▶"), lab = el("span", { class: "nota" });
      nav.appendChild(a); nav.appendChild(b); nav.appendChild(lab); f.appendChild(nav);
      function pinta() { var paso = (cv.clientWidth || 600) < 500 ? 12 : 24; dibujarOnda(cv, R, est.ondaDesde); lab.textContent = "trits " + (est.ondaDesde + 1) + "–" + Math.min(est.ondaDesde + paso, R.trits_enviados.length) + " de " + R.trits_enviados.length; return paso; }
      a.onclick = function () { var paso = (cv.clientWidth || 600) < 500 ? 12 : 24; est.ondaDesde = Math.max(0, est.ondaDesde - paso); pinta(); };
      b.onclick = function () { var paso = (cv.clientWidth || 600) < 500 ? 12 : 24; if (est.ondaDesde + paso < R.trits_enviados.length) est.ondaDesde += paso; pinta(); };
      setTimeout(pinta, 30); est.repintarOnda = pinta;
      return f; }],
    ["Celda de Pedro con la IA logarítmica (LLR)", function (R) {
      var f = document.createDocumentFragment();
      f.appendChild(p("Para cada trit, la celda calcula LLR = 2·y/σ² (σ = " + R.sigma.toFixed(2) + "). Si LLR > 1/σ² sale +1 directo; si LLR < −1/σ² pasa por la IA logarítmica y sale −1 con su confianza; si no, mantiene y sale 0."));
      f.appendChild(svgCelda(R));
      f.appendChild(p("Dudosos cerca del umbral: " + R.celda.dudosos + " de " + R.trits_recibidos.length + ".", "nota"));
      var tb = el("table", { class: "tabla" }), tr = el("tr");
      ["#", "llega y", "LLR", "rama", "confianza log"].forEach(function (h) { tr.appendChild(el("th", null, h)); }); tb.appendChild(tr);
      R.celda.detalle.slice(0, 12).forEach(function (c, i) { var t = el("tr"); [String(i + 1), c.y.toFixed(2), c.LLR.toFixed(1), c.rama, c.confianza.toFixed(2)].forEach(function (v) { t.appendChild(el("td", null, v)); }); tb.appendChild(t); });
      var sc = el("div", { class: "scroll" }); sc.appendChild(tb); f.appendChild(sc);
      return f; }],
    ["Pared de salida", function (R) {
      var f = document.createDocumentFragment();
      f.appendChild(p("Los trits decididos se agrupan otra vez en trytes en la pared de salida. " + (R.errores ? R.errores + " de " + R.trits_enviados.length + " trits han llegado mal (en rojo)." : "Todos los trits han llegado bien.")));
      var esp = []; for (var i = 0; i < R.trits_enviados.length; i += 6) esp.push(R.trits_enviados.slice(i, i + 6).join());
      var lista = R.trytes_salida.map(function (t, i) { var c = C.TABLA[t.valor]; return { valor: t.valor, tryte: t.tryte, polos: t.polos, etiqueta: R.opciones.modo === "numero" ? "" : (c === undefined ? (t.valor === C.ESCAPE ? "esc" : "?") : c) }; });
      f.appendChild(filaTrytes(lista, 48, function (i) { return C.a_trits(lista[i].valor, 6).join() !== esp[i]; }));
      return f; }],
    ["Corrector de la pared de salida", function (R) {
      var f = document.createDocumentFragment(), Kr = est.K;
      f.appendChild(p("Idea del corrector de salida: Pedro Sánchez Gómez (30 nov 2026).", "nota"));
      f.appendChild(p("Cómo funciona: cada palabra que sale se compara con un diccionario de unas 36.000 palabras (español, inglés y nombres), más las palabras que tú metiste. Si la palabra no existe, se cambia por la palabra válida más cercana. Primero se prueba cambiando solo las letras con trits dudosos (los que llegaron cerca del umbral de la celda); si así no se arregla, se prueba con las demás, que cuesta más."));
      f.appendChild(p("Ojo: es un corrector de diccionario. Puede elegir una palabra que existe pero no es la que se envió. Un chip real usaría además un código corrector de errores.", "nota"));
      if (R.opciones.modo !== "texto") { f.appendChild(p("El corrector solo actúa con texto, no con números.")); return f; }
      if (!Kr) { f.appendChild(p("El corrector está apagado. Actívalo en «Ajustes del chip».")); return f; }
      f.appendChild(p("En bruto (subrayadas las letras con trits dudosos):", "nota"));
      var bruto = el("div", { class: "salidaGrande bruto" }), lr = K.leerSalida(R);
      lr.forEach(function (ch) { var sp = el("span", ch.dudoso ? { class: "dudosa" } : null, ch.c); bruto.appendChild(sp); });
      f.appendChild(bruto);
      f.appendChild(p("Corregida (en verde las palabras arregladas):", "nota"));
      var cor = el("div", { class: "salidaGrande", id: "salidaCorregida" });
      Kr.piezas.forEach(function (pz) { if (pz.corregida) { var m = el("mark", { class: "arreglada", title: "antes: " + pz.original }, pz.texto); cor.appendChild(m); } else cor.appendChild(el("span", pz.desconocida ? { class: "desconocida" } : null, pz.texto)); });
      f.appendChild(cor);
      f.appendChild(p(Kr.arreglos + " palabra" + (Kr.arreglos === 1 ? "" : "s") + " arreglada" + (Kr.arreglos === 1 ? "" : "s") + " de " + Kr.palabras + ".", Kr.arreglos ? "ok" : "nota"));
      if (Kr.cambios.length) { var ul = el("ul"); Kr.cambios.forEach(function (c) { ul.appendChild(el("li", null, "«" + c.original + "» → «" + c.nueva + "» (" + c.letras + " letra" + (c.letras === 1 ? "" : "s") + ", coste " + c.coste + ", " + (c.pasada === 1 ? "solo letras dudosas" : "también letras seguras") + ")")); }); f.appendChild(ul); }
      return f; }],
    ["Sale data", function (R) {
      var f = document.createDocumentFragment(), Kr = est.K;
      f.appendChild(p("Entró:", "nota")); f.appendChild(el("div", { class: "salidaGrande" }, R.entrada_original));
      f.appendChild(p(Kr ? "Sale en bruto:" : "Sale:", "nota")); f.appendChild(el("div", { class: "salidaGrande" }, R.salida));
      f.appendChild(p(R.identico ? "✓ En bruto sale exactamente lo que el chip tenía que dar" + (R.esperado_texto !== R.entrada_original ? " (la rodaja la ha transformado)." : ".") : "✗ El ruido ha cambiado " + R.errores + " trits. Sin ruido saldría: «" + R.esperado_texto + "».", R.identico ? "ok" : "mal"));
      if (Kr) {
        f.appendChild(p("Sale con el corrector:", "nota")); f.appendChild(el("div", { class: "salidaGrande" }, Kr.texto));
        f.appendChild(p(Kr.texto === R.esperado_texto ? "✓ El corrector ha recuperado la data" + (Kr.arreglos ? " (" + Kr.arreglos + " arreglos)." : ".") : "El corrector ha hecho " + Kr.arreglos + " arreglos, pero no ha podido recuperarlo todo.", Kr.texto === R.esperado_texto ? "ok" : "mal"));
      }
      return f; }]
  ];

  /* ---------------- control del chip ---------------- */
  function opciones() {
    return { corrector: est.corrector, entrada: $("#entrada").value, modo: est.modo, ruido: parseFloat($("#ruido").value), modoCA: est.onda, ascensor: est.asc, giro: est.giro, celda: $("#celda").value };
  }
  function firma(o) { return JSON.stringify(o); }
  function calcular() {
    var o = opciones(), e = $("#errorChip");
    try { est.R = C.procesar(o); est.K = (o.corrector && est.R.opciones.modo === "texto") ? K.corregir(est.R) : null; e.hidden = true; est.firma = firma(o); return true; }
    catch (x) { est.R = null; e.textContent = x.message; e.hidden = false; return false; }
  }
  function limpiar() {
    if (est.timer) { clearTimeout(est.timer); est.timer = null; }
    est.paso = 0; est.ondaDesde = 0; $("#etapas").innerHTML = ""; $("#estadoPaso").textContent = "Paso 0 de " + TOTAL;
    dibujarCubo(null); dibujarAsc(null);
  }
  function mostrarEtapa(i) {
    var R = est.R, li = el("li", { class: "etapa activa" }), h = el("h3");
    h.appendChild(el("span", { class: "num" }, String(i + 1))); h.appendChild(document.createTextNode(ETAPAS[i][0]));
    li.appendChild(h); li.appendChild(ETAPAS[i][1](R));
    Array.prototype.forEach.call(document.querySelectorAll(".etapa.activa"), function (x) { x.classList.remove("activa"); });
    $("#etapas").appendChild(li);
    $("#estadoPaso").textContent = "Paso " + (i + 1) + " de " + TOTAL + " · " + ETAPAS[i][0];
    if (i >= 1) dibujarCubo(R, i + 1);
    if (i === 2) dibujarAsc(R, "inicio");
    return li;
  }
  function publicar(R) {
    var t = C.resumen_texto(R, est.K), pre = $("#resultado");
    pre.textContent = t; pre.setAttribute("data-estado", "listo");
    var Kr = est.K;
    window.CHIP_RESULTADO = { entrada: R.entrada_original, salida: Kr ? Kr.texto : R.salida, salida_bruta: R.salida, salida_corregida: Kr ? Kr.texto : null,
      corrector: Kr ? { activo: true, arreglos: Kr.arreglos, palabras: Kr.palabras, cambios: Kr.cambios } : { activo: false }, esperada: R.esperado_texto, identico: R.identico, errores: R.errores, trytes: R.trytes.map(function (x) { return x.tryte; }), texto: t };
  }
  function paso() {
    if (!est.R || est.firma !== firma(opciones()) || est.paso >= TOTAL) { limpiar(); if (!calcular()) return; if (est.paso === 0) uso("chip"); }
    var li = mostrarEtapa(est.paso); est.paso++;
    if (est.paso === TOTAL) publicar(est.R);
    li.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function todo(instantaneo) {
    limpiar(); if (!calcular()) { $("#resultado").textContent = "ERROR: " + $("#errorChip").textContent; $("#resultado").setAttribute("data-estado", "error"); return; }
    uso("chip"); publicar(est.R);
    if (instantaneo || matchMedia("(prefers-reduced-motion: reduce)").matches) { for (var i = 0; i < TOTAL; i++) mostrarEtapa(i); est.paso = TOTAL; return; }
    (function sig() { mostrarEtapa(est.paso); est.paso++; if (est.paso < TOTAL) est.timer = setTimeout(sig, 450); else est.timer = null; })();
  }

  /* ---------------- TRINA ---------------- */
  function cargarEjemplo(i) {
    var ex = window.TRINA_EJEMPLOS[i]; if (!ex) return;
    $("#codigo").value = ex.codigo;
    $("#datosTrina").value = T.leer_entrada_de_cabecera(ex.codigo).map(T.a_texto).join(" ");
    Array.prototype.forEach.call(document.querySelectorAll("#ejemplosTrina button"), function (b, j) { b.classList.toggle("on", j === i); });
  }
  var ultimaSalidaTrina = "";
  function ejecutarTrina(contar) {
    var src = $("#codigo").value, out = $("#salidaTrina"), datos;
    try { datos = T.parsearEntrada($("#datosTrina").value); } catch (x) { out.textContent = "Error de TRINA: " + x.message; return; }
    var t0 = performance.now(), m = T.ejecutar_fuente(src, datos), ms = performance.now() - t0;
    var txt = m.lineas.join("\n");
    if (m.error) txt += (txt ? "\n" : "") + "Error de TRINA: " + m.error;
    out.textContent = txt || "(el programa no ha sacado nada por la pared de salida)";
    $("#infoTrina").textContent = "Salidas: " + m.pared_salida.length + " · veces que se mantuvo (rama 0): " + m.mantenidos + " · viajes del ascensor: " + m.registro_ascensor.length + " · " + ms.toFixed(0) + " ms";
    ultimaSalidaTrina = m.pared_salida.map(T.a_texto).join("\n");
    var pre = $("#resultado");
    pre.textContent = "ChipTriDigital PSG0672 · TRINA\nPROGRAMA:\n" + src.trim() + "\nENTRADA: " + ($("#datosTrina").value || "(vacía)") + "\nSALIDA:\n" + (txt || "(nada)") + "\nERROR: " + (m.error || "ninguno");
    pre.setAttribute("data-estado", m.error ? "error" : "listo");
    window.CHIP_RESULTADO = { trina: true, salida: m.lineas, error: m.error || null, mantenidos: m.mantenidos };
    if (contar !== false) uso("trina");
  }

  /* ---------------- pestañas y controles ---------------- */
  function pestana(id) {
    Array.prototype.forEach.call(document.querySelectorAll(".pestanas button"), function (b) {
      var on = b.getAttribute("data-panel") === id; b.setAttribute("aria-selected", on ? "true" : "false"); $("#" + b.getAttribute("data-panel")).hidden = !on;
    });
  }
  function seg(sel, cb) {
    var cont = $(sel);
    cont.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; poner(sel, b.getAttribute("data-v")); cb(b.getAttribute("data-v")); });
  }
  function poner(sel, v) { Array.prototype.forEach.call(document.querySelectorAll(sel + " button"), function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); }); }
  function setModo(m) {
    est.modo = m; poner("#segModo", m);
    $("#lblEntrada").textContent = m === "numero" ? "Escribe un número entero (por ejemplo 2026, −29, o en ternario +0+-)" : "Escribe un texto (con ñ, acentos y emojis)";
    $("#entrada").setAttribute("inputmode", m === "numero" ? "numeric" : "text");
    var rep = $("#celda option[value=repartir]"); rep.disabled = m === "numero"; if (m === "numero" && $("#celda").value === "repartir") $("#celda").value = "1,1";
  }
  function initUI() {
    Array.prototype.forEach.call(document.querySelectorAll(".pestanas button"), function (b) { b.addEventListener("click", function () { pestana(b.getAttribute("data-panel")); }); });
    seg("#segModo", function (v) { setModo(v); limpiar(); });
    seg("#segOnda", function (v) { est.onda = v; });
    seg("#segAsc", function (v) { est.asc = v; });
    $("#corrector").addEventListener("change", function () { est.corrector = this.checked; });
    $("#ruido").addEventListener("input", function () { $("#ruidoVal").textContent = parseFloat(this.value).toFixed(1); });
    $("#btnGirar").addEventListener("click", function () { est.giro = (est.giro + 1) % 4; $("#giroVal").textContent = est.giro * 90 + "°"; var sl = document.querySelector("#svgCubo .slice");
      function redibuja() { dibujarCubo(est.paso ? est.R : null, est.paso ? est.paso : null); }
      if (sl && !matchMedia("(prefers-reduced-motion: reduce)").matches) { sl.style.transform = "rotate(-90deg)"; setTimeout(redibuja, 620); } else redibuja(); });
    $("#rapidos").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; setModo(b.getAttribute("data-m")); $("#entrada").value = b.getAttribute("data-t"); limpiar(); });
    $("#btnTodo").addEventListener("click", function () { todo(false); });
    $("#btnPaso").addEventListener("click", paso);
    $("#btnReset").addEventListener("click", function () { limpiar(); est.R = null; $("#resultado").textContent = "Reiniciado. Mete data y pulsa «Ejecutar todo»."; $("#resultado").setAttribute("data-estado", "vacio"); });
    var cont = $("#ejemplosTrina");
    window.TRINA_EJEMPLOS.forEach(function (ex, i) { var b = el("button", null, (i + 1) + " · " + ex.nombre); b.addEventListener("click", function () { cargarEjemplo(i); }); cont.appendChild(b); });
    $("#btnTrina").addEventListener("click", function () { ejecutarTrina(true); });
    $("#btnTrinaChip").addEventListener("click", function () {
      if (!ultimaSalidaTrina) ejecutarTrina(true);
      var t = ultimaSalidaTrina.split("\n")[0].slice(0, 400);
      if (!t) return;
      setModo("texto"); $("#entrada").value = t; pestana("panelChip"); todo(false);
    });
    window.addEventListener("resize", function () { if (est.repintarOnda) est.repintarOnda(); });
    document.addEventListener("click", function (e) { var a = e.target.closest("[data-ir]"); if (!a) return; e.preventDefault(); pestana(a.getAttribute("data-ir")); try { history.replaceState(null, "", "#trina"); } catch (x) {} window.scrollTo(0, 0); });
    if (location.hash === "#trina") pestana("panelTrina");
    cargarEjemplo(0);
    $("#cLocal").textContent = String(usosLocal);
    dibujarCubo(null); dibujarAsc(null);
  }

  /* ---------------- parámetros de la dirección (para probar desde una IA) ---------------- */
  function leerParametros() {
    var q = new URLSearchParams(location.search), algo = false;
    if (q.get("formato") === "texto") document.body.classList.add("solo-texto");
    var ej = q.get("ejemplo"), tri = q.get("trina");
    if (q.get("modo") === "trina" || tri != null || ej != null) {
      pestana("panelTrina");
      if (ej != null) cargarEjemplo(Math.max(0, Math.min(4, parseInt(ej, 10) - 1 || 0)));
      if (tri != null) { $("#codigo").value = tri; $("#datosTrina").value = T.leer_entrada_de_cabecera(tri).map(T.a_texto).join(" "); }
      if (q.get("datos") != null) $("#datosTrina").value = q.get("datos");
      ejecutarTrina(true); return true;
    }
    if (q.get("modo") === "numero") setModo("numero"); else if (q.get("modo") === "texto") setModo("texto");
    if (q.get("entrada") != null) { $("#entrada").value = q.get("entrada"); algo = true; }
    if (q.get("ruido") != null) { var r = Math.max(0, Math.min(2, parseFloat(q.get("ruido")) || 0)); $("#ruido").value = r; $("#ruidoVal").textContent = r.toFixed(1); }
    if (q.get("onda") === "fase" || q.get("onda") === "impulsos") { est.onda = q.get("onda"); poner("#segOnda", est.onda); }
    if (["entrada", "salida", "todos"].indexOf(q.get("ascensor")) >= 0) { est.asc = q.get("ascensor"); poner("#segAsc", est.asc); }
    if (q.get("giro") != null) { var g = parseInt(q.get("giro"), 10) || 0; if (Math.abs(g) >= 90) g = Math.round(g / 90); est.giro = ((g % 4) + 4) % 4; $("#giroVal").textContent = est.giro * 90 + "°"; }
    if (q.get("celda") != null) { var c = q.get("celda").replace(/\s/g, ""); if ($("#celda option[value='" + c + "']")) $("#celda").value = c; }
    if (q.get("corrector") != null) { est.corrector = !/^(0|no|false|off)$/i.test(q.get("corrector")); $("#corrector").checked = est.corrector; }
    if (algo) { todo(true); return true; }
    return false;
  }

  initUI();
  leerParametros();
  cargarContadores();
})();
