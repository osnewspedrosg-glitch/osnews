/* Corrector de la pared de salida de ChipTriDigital PSG0672.
   Idea del corrector de salida: Pedro Sánchez Gómez. Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.
   Compara cada palabra que sale del chip con un diccionario (más las palabras que entraron) y, si no existe,
   la cambia por la palabra válida más cercana. La distancia se mide en trits y pesa la duda de cada trit:
   cambiar un trit que llegó dudoso (su LLR cerca del umbral) cuesta poco; cambiar uno seguro cuesta mucho.
   Primero prueba cambiando solo letras dudosas; si no hay arreglo, prueba con cualquier letra (más caro).
   Es un corrector de diccionario: puede elegir una palabra válida pero equivocada. */
(function (root) {
  "use strict";
  var S = (typeof module !== "undefined" && module.exports) ? require("./chip.js") : root.Chip;
  var PUNT_INI = { "¿": 1, "¡": 1, "(": 1, "«": 1, '"': 1, "[": 1, "{": 1, "'": 1 };
  var PUNT_FIN = { ".": 1, ",": 1, ";": 1, ":": 1, "?": 1, "!": 1, ")": 1, "»": 1, '"': 1, "]": 1, "}": 1, "'": 1 };
  var LETRA = /^[a-zñáéíóúüA-ZÑÁÉÍÓÚÜ]$/;
  var MAX_PASADA1 = 2.6, MAX_PASADA2 = 2.2, POR_LETRA = 0.9;

  var indice = null, rango = null;
  function prepararDiccionario(lista) {
    indice = {}; rango = {};
    lista.forEach(function (w, i) { if (rango[w] !== undefined) return; rango[w] = i; (indice[w.length] = indice[w.length] || []).push(w); });
  }
  var cacheTr = {};
  function tritsDe(c) { if (cacheTr[c] !== undefined) return cacheTr[c]; var v = S.INVERSA[c]; cacheTr[c] = v === undefined ? null : S.tryte(v); return cacheTr[c]; }
  function variantes(w) { var cap = w.charAt(0).toUpperCase() + w.slice(1); return [w, cap, w.toUpperCase()]; }

  /* Lee la pared de salida: caracteres con sus trytes y la duda de cada trit. */
  function leerSalida(R) {
    var vals = R.trytes_salida.map(function (t) { return t.valor; }), chars = [], i = 0, tau = R.tau;
    function peso(k) { var L = R.llr_trits[k]; return Math.max(0.1, Math.min(1, Math.abs(Math.abs(L) - tau) / tau)); }
    function dudoso(k) { var L = R.llr_trits[k]; return Math.abs(Math.abs(L) - tau) < 0.5 * tau; }
    while (i < vals.length) {
      var n = 1, c;
      if (vals[i] === S.ESCAPE && i + 2 < vals.length) { n = 3; c = S.valores_a_texto(vals.slice(i, i + 3), true); }
      else { c = S.TABLA[vals[i]]; if (c === undefined) c = "?"; }
      var tr = [], pesos = [], dud = false, minPeso = 1;
      for (var k = i * 6; k < (i + n) * 6; k++) { tr.push(R.trits_recibidos[k]); var p = peso(k); pesos.push(p); if (p < minPeso) minPeso = p; if (dudoso(k)) dud = true; }
      chars.push({ c: c, escape: n === 3, fuera: n === 1 && S.TABLA[vals[i]] === undefined, trits: tr, pesos: pesos, dudoso: dud, minPeso: minPeso });
      i += n;
    }
    return chars;
  }
  /* coste de que en esa posición llegara la letra «c»: suma de los trits que habría que cambiar, pesados por su duda */
  function costeLetra(ch, c) {
    if (ch.escape) return 3;
    var t = tritsDe(c); if (!t) return Infinity;
    var s = 0;
    for (var k = 0; k < 6; k++) { var d = Math.abs(t[k] - ch.trits[k]); if (d) s += ch.pesos[k] + (d === 2 ? 1 : 0); }
    return s;
  }
  function mejor(seg, candidatos, soloDudosas, validosEntrada) {
    var best = null, n = seg.length;
    for (var a = 0; a < candidatos.length; a++) {
      var w = candidatos[a], vs = variantes(w);
      for (var v = 0; v < vs.length; v++) {
        var cand = vs[v], coste = 0, ok = true, cambios = 0;
        if (Array.from(cand).length !== n) continue;
        var letras = Array.from(cand);
        for (var j = 0; j < n && ok; j++) {
          if (letras[j] === seg[j].c) continue;
          if (soloDudosas && !seg[j].dudoso) { ok = false; break; }
          coste += costeLetra(seg[j], letras[j]); cambios++;
          if (coste > (soloDudosas ? MAX_PASADA1 : MAX_PASADA2)) ok = false;
        }
        if (!ok || !cambios) continue;
        var pref = validosEntrada[w] ? 0 : 1, r = rango[w] === undefined ? 1e6 : rango[w];
        if (!best || coste < best.coste - 1e-9 || (Math.abs(coste - best.coste) < 1e-9 && (pref < best.pref || (pref === best.pref && r < best.r))))
          best = { palabra: cand, coste: coste, pref: pref, r: r, cambios: cambios };
      }
    }
    return best;
  }
  function corregir(R, opciones) {
    opciones = opciones || {};
    if (!indice) prepararDiccionario(opciones.diccionario || root.CHIP_DICCIONARIO || []);
    var chars = leerSalida(R), validosEntrada = {}, usarEntrada = opciones.usarEntrada !== false;
    if (usarEntrada && R.opciones.modo === "texto") String(R.entrada_original).toLowerCase().split(/[^a-zñáéíóúü]+/).forEach(function (w) { if (w) validosEntrada[w] = 1; });
    var out = [], cambios = [], palabras = 0, i = 0;
    while (i < chars.length) {
      if (chars[i].c === " " || chars[i].c === "\n") { out.push({ texto: chars[i].c }); i++; continue; }
      var j = i; while (j < chars.length && chars[j].c !== " " && chars[j].c !== "\n") j++;
      var tok = chars.slice(i, j); palabras++;
      var a = 0, b = tok.length;
      while (a < b && PUNT_INI[tok[a].c] && !tok[a].fuera) a++;
      while (b > a && PUNT_FIN[tok[b - 1].c] && !tok[b - 1].fuera) b--;
      var nucleo = tok.slice(a, b), txt = tok.map(function (x) { return x.c; }).join(""), ntxt = nucleo.map(function (x) { return x.c; }).join("");
      var lower = ntxt.toLowerCase(), valida = !ntxt || rango[lower] !== undefined || validosEntrada[lower] || /\d/.test(ntxt) ||
        nucleo.some(function (x) { return x.escape; });
      var dudosa = nucleo.some(function (x) { return x.minPeso < 0.75 || x.fuera; });
      var res = null;
      if (!valida && dudosa && nucleo.length <= 16) {
        var cands = (indice[nucleo.length] || []).concat(Object.keys(validosEntrada).filter(function (w) { return Array.from(w).length === nucleo.length && rango[w] === undefined; }));
        res = mejor(nucleo, cands, true, validosEntrada); if (res) res.pasada = 1;
        if (!res) { res = mejor(nucleo, cands, false, validosEntrada); if (res) res.pasada = 2; }
        if (res && res.coste > POR_LETRA * nucleo.length + 0.5) res = null;
      }
      if (res) {
        var nuevo = tok.slice(0, a).map(function (x) { return x.c; }).join("") + res.palabra + tok.slice(b).map(function (x) { return x.c; }).join("");
        out.push({ texto: nuevo, original: txt, corregida: true });
        cambios.push({ original: txt, nueva: nuevo, coste: Math.round(res.coste * 100) / 100, pasada: res.pasada, letras: res.cambios });
      } else out.push({ texto: txt, dudosa: !valida && dudosa, desconocida: !valida });
      i = j;
    }
    return { texto: out.map(function (x) { return x.texto; }).join(""), piezas: out, cambios: cambios, arreglos: cambios.length, palabras: palabras,
      dudosos: chars.map(function (x) { return x.dudoso; }) };
  }
  var api = { corregir: corregir, prepararDiccionario: prepararDiccionario, leerSalida: leerSalida };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Corrector = api;
})(typeof window !== "undefined" ? window : this);
