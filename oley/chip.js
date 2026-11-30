/* Chip ternario de Pedro — núcleo del simulador (port fiel de simulador.py).
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.
   Funciona en el navegador (window.Chip) y en Node (module.exports) para las pruebas. */
(function (root) {
  "use strict";
  var ANCHO = 21, TRYTE = 6, MAX_TRYTE = 364, ESCAPE = -364, MUESTRAS = 32;

  /* ---------- Mersenne Twister igual que random.Random(semilla) de Python ---------- */
  function MT(seed) {
    this.mt = new Array(624); this.i = 625; this.gnext = null;
    this.initGenrand(19650218);
    var key = [];
    var s = Math.abs(Math.floor(seed || 0));
    do { key.push(s % 4294967296); s = Math.floor(s / 4294967296); } while (s > 0);
    var mt = this.mt, i = 1, j = 0, k = Math.max(624, key.length);
    for (; k; k--) {
      var p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ ((((p >>> 16) * 1664525) << 16) + (p & 0xffff) * 1664525)) + key[j] + j) >>> 0;
      i++; j++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
      if (j >= key.length) j = 0;
    }
    for (k = 623; k; k--) {
      p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ ((((p >>> 16) * 1566083941) << 16) + (p & 0xffff) * 1566083941)) - i) >>> 0;
      i++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
    }
    mt[0] = 0x80000000;
  }
  MT.prototype.initGenrand = function (s) {
    var mt = this.mt; mt[0] = s >>> 0;
    for (var i = 1; i < 624; i++) {
      var p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((((p >>> 16) * 1812433253) << 16) + (p & 0xffff) * 1812433253 + i) >>> 0;
    }
    this.i = 624;
  };
  MT.prototype.int32 = function () {
    var mt = this.mt, y, k;
    if (this.i >= 624) {
      for (k = 0; k < 624; k++) {
        y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff);
        mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ ((y & 1) ? 0x9908b0df : 0);
      }
      this.i = 0;
    }
    y = mt[this.i++];
    y ^= (y >>> 11); y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= (y >>> 18);
    return y >>> 0;
  };
  MT.prototype.random = function () {
    var a = this.int32() >>> 5, b = this.int32() >>> 6;
    return (a * 67108864 + b) / 9007199254740992;
  };
  MT.prototype.gauss = function (mu, sigma) {
    var z = this.gnext; this.gnext = null;
    if (z === null) {
      var x2pi = this.random() * 2 * Math.PI;
      var g2rad = Math.sqrt(-2 * Math.log(1 - this.random()));
      z = Math.cos(x2pi) * g2rad; this.gnext = Math.sin(x2pi) * g2rad;
    }
    return mu + z * sigma;
  };

  /* ---------- aritmética ternaria equilibrada (trits LSB primero) ---------- */
  function a_trits(n, ancho) {
    ancho = ancho || ANCHO; var t = [];
    while (n !== 0) { var r = ((n % 3) + 3) % 3; if (r === 2) r = -1; t.push(r); n = (n - r) / 3; }
    if (t.length > ancho) throw new RangeError("no cabe en " + ancho + " trits");
    while (t.length < ancho) t.push(0);
    return t;
  }
  function a_decimal(t) { var s = 0, p = 1; for (var i = 0; i < t.length; i++) { s += t[i] * p; p *= 3; } return s; }
  var SIM = { "1": "+", "0": "0", "-1": "-" };
  function texto(t) { var s = t.slice().reverse().map(function (d) { return SIM[d]; }).join("").replace(/^0+/, ""); return s || "0"; }
  function sumador_completo(a, b, c) { var s = a + b + c, ac = 0; if (s > 1) { s -= 3; ac = 1; } else if (s < -1) { s += 3; ac = -1; } return [s, ac]; }
  function sumar(x, y) { var r = [], c = 0; for (var i = 0; i < Math.min(x.length, y.length); i++) { var o = sumador_completo(x[i], y[i], c); r.push(o[0]); c = o[1]; } if (c !== 0) throw new RangeError("desbordamiento"); return r; }
  function negar(x) { return x.map(function (d) { return d === 0 ? 0 : -d; }); }
  function restar(x, y) { return sumar(x, negar(y)); }
  function multiplicar(x, y) {
    var acc = x.map(function () { return 0; });
    for (var i = 0; i < y.length; i++) {
      var d = y[i]; if (d === 0) continue;
      var parcial = new Array(i).fill(0).concat(d === 1 ? x : negar(x));
      if (parcial.slice(x.length).some(function (v) { return v !== 0; })) throw new RangeError("desbordamiento");
      acc = sumar(acc, parcial.slice(0, x.length));
    }
    return acc;
  }
  function comparar(x, y) { for (var i = x.length - 1; i >= 0; i--) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1; return 0; }

  /* ---------- ascensor ---------- */
  var PISOS = { 0: "Energía (condensadores)", 1: "Lógica ternaria de espín", 2: "Memoria MRAM", 3: "Entrada/salida" };
  var ANCHO_BUS = 8;
  function viaje(o, d, pal) { return Math.abs(o - d) + Math.ceil(pal / ANCHO_BUS); }
  function controlador_ascensor(peticiones) {
    var reg = [], tot = 0, ing = 0, apag = 0, pend = peticiones.slice();
    while (pend.length) {
      var pt = pend.shift(), modo = pt[0], piso = pt[1], pal = pt[2], c, usados;
      if (modo === "entrada") {
        var mismos = pend.filter(function (p) { return p[0] === "entrada" && p[2] === pal; });
        if (mismos.length >= 2) {
          mismos.forEach(function (m) { pend.splice(pend.indexOf(m), 1); });
          var ds = [piso].concat(mismos.map(function (m) { return m[1]; }));
          ds = ds.filter(function (v, i) { return ds.indexOf(v) === i; }).sort();
          c = Math.max.apply(null, ds.map(function (d) { return viaje(3, d, pal); }));
          reg.push(["todos", ds, pal, c]); tot += c; ing += ds.reduce(function (s, d) { return s + viaje(3, d, pal); }, 0);
          continue;
        }
        c = viaje(3, piso, pal); usados = piso === 3 ? 1 : 2;
      } else if (modo === "salida") {
        c = viaje(piso, 3, pal); usados = piso === 3 ? 1 : 2;
      } else {
        c = Math.max(viaje(3, 0, pal), viaje(3, 1, pal), viaje(3, 2, pal));
        reg.push(["todos", [0, 1, 2], pal, c]); tot += c; ing += viaje(3, 0, pal) + viaje(3, 1, pal) + viaje(3, 2, pal);
        continue;
      }
      apag += (4 - usados) * c; reg.push([modo, [piso], pal, c]); tot += c; ing += c;
    }
    return { registro: reg, ciclos: tot, ingenuo: ing, apagados: apag };
  }

  /* ---------- impulsos de corriente alterna ---------- */
  function onda_referencia(modo) {
    var r = [];
    for (var k = 0; k < MUESTRAS; k++) r.push(modo === "impulsos" ? Math.sin(Math.PI * k / MUESTRAS) : Math.sin(2 * Math.PI * k / MUESTRAS));
    return r;
  }
  function codificar_ca(trits, modo, ruido, semilla) {
    var ref = onda_referencia(modo || "impulsos"), g = new MT(semilla == null ? 0 : semilla), s = [];
    trits.forEach(function (t) { ref.forEach(function (v) { s.push(t * v + (ruido ? g.gauss(0, ruido) : 0)); }); });
    return s;
  }
  function energia(modo) { return onda_referencia(modo).reduce(function (a, v) { return a + v * v; }, 0); }
  function correlar(senal, modo) {
    var ref = onda_referencia(modo), e = energia(modo), ys = [];
    for (var i = 0; i < senal.length; i += MUESTRAS) {
      var c = 0; for (var k = 0; k < MUESTRAS && i + k < senal.length; k++) c += senal[i + k] * ref[k];
      ys.push(c / e);
    }
    return ys;
  }
  function decodificar_ca(senal, modo, umbral) {
    umbral = umbral == null ? 0.5 : umbral;
    return correlar(senal, modo).map(function (c) { return c > umbral ? 1 : c < -umbral ? -1 : 0; });
  }

  /* ---------- Código Ternario Pedro (CTP) ---------- */
  var TABLA = {};
  (function () {
    TABLA[0] = " ";
    var l = "abcdefghijklmnñopqrstuvwxyz";
    for (var i = 0; i < l.length; i++) { TABLA[i + 1] = l[i]; TABLA[-(i + 1)] = l[i].toUpperCase(); }
    var a = "áéíóúü";
    for (i = 0; i < a.length; i++) { TABLA[28 + i] = a[i]; TABLA[-(28 + i)] = a[i].toUpperCase(); }
    for (i = 0; i < 10; i++) TABLA[40 + i] = String(i);
    var sg = { 50: ".", 51: ",", 52: ";", 53: ":", 54: "?", "-54": "¿", 55: "!", "-55": "¡", 56: ")", "-56": "(", 57: "»", "-57": "«", 58: '"', 59: "'", 60: "-", 61: "/", 62: "@", 63: "#", 64: "%", 65: "&", 66: "*", 67: "+", 68: "=", 69: "_", 70: "\n", 71: "€", 72: "$", 73: "]", "-73": "[", 74: "}", "-74": "{", 75: ">", "-75": "<" };
    for (var k in sg) TABLA[k] = sg[k];
  })();
  var INVERSA = {}; Object.keys(TABLA).forEach(function (k) { INVERSA[TABLA[k]] = Number(k); });
  function tryte(v) { return a_trits(v, TRYTE); }
  function texto_a_valores(s) {
    var vals = [];
    Array.from(s).forEach(function (c) {
      if (Object.prototype.hasOwnProperty.call(INVERSA, c)) vals.push(INVERSA[c]);
      else { var cod = a_trits(c.codePointAt(0), 2 * TRYTE); vals.push(ESCAPE, a_decimal(cod.slice(0, TRYTE)), a_decimal(cod.slice(TRYTE))); }
    });
    return vals;
  }
  function texto_a_ctp(s) { return texto_a_valores(s).map(tryte); }
  function valores_a_texto(vals, tolerante) {
    var out = "", i = 0;
    while (i < vals.length) {
      if (vals[i] === ESCAPE && i + 2 < vals.length) {
        var cp = vals[i + 1] + vals[i + 2] * 729;
        try { out += (cp > 0 && cp <= 0x10ffff) ? String.fromCodePoint(cp) : "?"; } catch (e) { out += "?"; }
        i += 3;
      } else {
        var c = TABLA[vals[i]];
        if (c === undefined) { if (!tolerante) throw new Error("tryte fuera de tabla: " + vals[i]); c = "?"; }
        out += c; i++;
      }
    }
    return out;
  }
  function ctp_a_texto(trytes, tolerante) { return valores_a_texto(trytes.map(a_decimal), tolerante); }
  function mostrar_tryte(t) { return t.slice().reverse().map(function (d) { return SIM[d]; }).join(""); }
  function mostrar_trytes(ts) { return ts.map(mostrar_tryte).join(" "); }
  var POLO = { "1": "N", "0": "0", "-1": "S" };
  function polos(t) { return t.slice().reverse().map(function (d) { return POLO[d]; }).join(""); }

  /* ---------- capa probabilística y celda de Pedro ---------- */
  function llr(y, sigma) { return 2 * y / (sigma * sigma); }
  function trit_suave(y, sigma, tau) { if (tau == null) tau = 1 / (sigma * sigma); var L = llr(y, sigma); return L > tau ? 1 : L < -tau ? -1 : 0; }
  function celda_pedro(y, sigma, guardado) {
    guardado = guardado || 0;
    var L = llr(y, sigma), tau = 1 / (sigma * sigma), conf = Math.log10(1 + Math.abs(L));
    if (L > tau) return { rama: "+1 directa", salida: 1, guardado: 1, LLR: L, confianza: conf };
    if (L < -tau) return { rama: "-1 por la unidad logarítmica", salida: -1, guardado: -1, LLR: L, confianza: conf };
    return { rama: "0 neutra (mantiene)", salida: 0, guardado: guardado, LLR: L, confianza: conf };
  }

  /* ---------- ROM grabada y triodos ---------- */
  var ORDENES = { 100: ["TADD sumar", [1, 0, 0, 0, 0, -1]], 101: ["TNEG negar", [-1, 0, 0, 0, 0, -1]], 102: ["TCMP comparar", [0, 0, 0, 0, 1, -1]], 103: ["TLD leer MRAM", [0, 1, 0, 0, 0, -1]], 104: ["TST escribir MRAM", [0, -1, 0, 0, 0, -1]], 105: ["ELEV salida", [0, 1, 1, 0, 0, -1]], 106: ["ELEV entrada", [0, -1, -1, 0, 0, -1]], 107: ["ELEV todos", [0, 0, 1, 1, 0, -1]] };
  function leer_rom(v) {
    if (ORDENES[v]) return { que: "orden " + ORDENES[v][0], micro: ORDENES[v][1] };
    if (TABLA[v] !== undefined) return { que: "carácter «" + (TABLA[v] === "\n" ? "↵" : TABLA[v]) + "»", micro: [0, -1, 0, 0, 0, 1] };
    return { que: "fila vacía", micro: [0, 0, 0, 0, 0, 0] };
  }
  function triodos(t) { return t === 1 ? ["A conduce", "B corte"] : t === -1 ? ["A corte", "B conduce"] : ["A corte", "B corte"]; }

  /* ---------- cubo 3x3x3 ---------- */
  var OPS = { pasar: function (v) { return v; }, negar: function (v) { return -v; }, siguiente: function (v) { return v + 1; }, anterior: function (v) { return v - 1; } };
  function rodaja_inicial() {
    return { "0,0": ["T0 triodos", "pasar"], "1,0": ["T1 triodos", "pasar"], "2,0": ["T2 triodos", "pasar"],
      "0,1": ["L0 lógica", "negar"], "1,1": ["L1 lógica", "pasar"], "2,1": ["L2 lógica", "siguiente"],
      "0,2": ["M0 MRAM", "anterior"], "1,2": ["M1 MRAM", "pasar"], "2,2": ["M2 MRAM", "pasar"] };
  }
  function girar_rodaja(r, veces) {
    for (var n = 0; n < (veces || 0); n++) {
      var nr = {}; Object.keys(r).forEach(function (k) { var yz = k.split(",").map(Number); nr[(2 - yz[1]) + "," + yz[0]] = r[k]; }); r = nr;
    }
    return r;
  }
  function cruzar_cubo(t, entrada, rodaja, piso_salida) {
    var y = entrada[0], z = entrada[1], b = rodaja[y + "," + z], v = OPS[b[1]](a_decimal(t)), saltos = 2, zs = z;
    if (piso_salida != null && piso_salida !== z) { saltos += Math.abs(piso_salida - z); zs = piso_salida; }
    return { tryte: tryte(v), valor: v, celda: [2, y, zs], nombre: b[0], op: b[1], saltos: saltos };
  }


  /* ---------- el chip completo: metes data y sale data ---------- */
  var CELDAS_PARED = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
  var LIM_NUM = 5230176601;          // 21 trits, como la ALU
  function leer_numero(s) {
    s = String(s).trim().replace(/\s+/g, "");
    if (/^'?[+0-]+'?$/.test(s) && /[+-]/.test(s) && !/^-?\d+$/.test(s)) {   // número escrito en ternario: +0+-
      var b = s.replace(/'/g, ""), v = 0; for (var i = 0; i < b.length; i++) v = v * 3 + (b[i] === "+" ? 1 : b[i] === "-" ? -1 : 0); return v;
    }
    s = s.replace(/\./g, "");
    if (!/^[+-]?\d+$/.test(s)) throw new Error("Escribe un número entero (por ejemplo 2026, -29 o en ternario +0+-).");
    var n = parseInt(s, 10);
    if (Math.abs(n) > LIM_NUM) throw new Error("El número no cabe en 21 trits (máximo ±5.230.176.601).");
    return n;
  }
  function procesar(op) {
    op = op || {};
    var modo = op.modo === "numero" ? "numero" : "texto", ruido = Math.max(0, Number(op.ruido) || 0);
    var modoCA = op.modoCA === "fase" ? "fase" : "impulsos", asc = ["entrada", "salida", "todos"].indexOf(op.ascensor) >= 0 ? op.ascensor : "salida";
    var giro = ((Math.trunc(Number(op.giro) || 0) % 4) + 4) % 4, semilla = op.semilla == null ? 11 : op.semilla;
    var celda = op.celda == null ? "1,1" : String(op.celda);
    var R = { opciones: { modo: modo, ruido: ruido, modoCA: modoCA, ascensor: asc, giro: giro, celda: celda, semilla: semilla } };
    var paquetes = [];   // cada paquete = lo que cruza el cubo junto: {trytes, etiqueta, esEscape}
    if (modo === "numero") {
      var n = leer_numero(op.entrada);
      R.numero = n;
      var t24 = a_trits(n, 24);
      paquetes.push({ trytes: [t24.slice(0, 6), t24.slice(6, 12), t24.slice(12, 18), t24.slice(18, 24)], etiqueta: String(n), numero: true });
    } else {
      var txt = String(op.entrada == null ? "" : op.entrada);
      if (!txt.length) throw new Error("Escribe algo para meter en el chip.");
      if (Array.from(txt).length > 400) throw new Error("Máximo 400 caracteres por viaje.");
      Array.from(txt).forEach(function (c) {
        var vals = texto_a_valores(c);
        paquetes.push({ trytes: vals.map(tryte), etiqueta: c, esEscape: vals.length > 1 });
      });
    }
    // 1) CTP y polos magnéticos
    R.trytes = []; paquetes.forEach(function (p) { p.trytes.forEach(function (t) { R.trytes.push({ etiqueta: p.etiqueta, valor: a_decimal(t), tryte: mostrar_tryte(t), polos: polos(t) }); }); });
    // 2) pared de entrada: qué celda (y, z) usa cada paquete
    var rod = girar_rodaja(rodaja_inicial(), giro), k = 0;
    paquetes.forEach(function (p) {
      var c;
      if (celda === "repartir") c = p.esEscape ? [1, 1] : CELDAS_PARED[k++ % 9];
      else c = celda.split(",").map(Number);
      if (p.esEscape) c = [1, 1];          // los caracteres de escape van por el pasillo central para no romper su código
      p.entrada = c;
    });
    // 3) piso grabado (ROM): qué dice cada fila
    R.rom = paquetes.filter(function (p) { return !p.numero; }).slice(0, 12).map(function (p) { var v = a_decimal(p.trytes[0]); var r = leer_rom(v); return { etiqueta: p.etiqueta, valor: v, que: r.que, micro: mostrar_tryte(r.micro.slice().reverse()), triodos: r.micro.map(triodos) }; });
    // 4) ascensor
    var palabras = R.trytes.length;
    var a = controlador_ascensor([[asc, asc === "todos" ? null : 2, palabras]]);
    R.ascensor = { modo: asc, palabras: palabras, ciclos: a.ciclos, sin_agrupar: a.ingenuo, apagados: a.apagados,
      ruta: asc === "entrada" ? [3, 2] : asc === "salida" ? [2, 3] : [3, 0, 1, 2] };
    // 5) rodaja central girada y cruce del cubo
    R.rodaja = rod; R.giro = giro;
    var trits = [], esperado = [], saltos = 0;
    R.cruce = paquetes.map(function (p) {
      var b = rod[p.entrada[0] + "," + p.entrada[1]], opn = p.esEscape ? "pasar" : b[1], vals;
      if (p.numero) {
        var v = OPS[opn](R.numero);
        if (Math.abs(v) > LIM_NUM) { opn = "pasar"; v = R.numero; }
        var t = a_trits(v, 24); vals = [t.slice(0, 6), t.slice(6, 12), t.slice(12, 18), t.slice(18, 24)]; p.valorSalida = v;
      } else {
        vals = p.trytes.map(function (t) { var v = OPS[opn](a_decimal(t)); if (Math.abs(v) > MAX_TRYTE) v = a_decimal(t); return tryte(v); });
      }
      saltos += 2;
      vals.forEach(function (t) { esperado.push(t); trits = trits.concat(t); });
      return { etiqueta: p.etiqueta, entrada: [0, p.entrada[0], p.entrada[1]], bloque: b[0], op: opn, salida: [2, p.entrada[0], p.entrada[1]] };
    });
    R.saltos = saltos;
    R.esperado_texto = modo === "numero" ? String(paquetes[0].valorSalida) : valores_a_texto(esperado.map(a_decimal), true);
    // 6) impulsos de corriente alterna
    var senal = codificar_ca(trits, modoCA, ruido, semilla), e = energia(modoCA);
    R.trits_enviados = trits; R.senal = senal;
    var ys = correlar(senal, modoCA), sigma = Math.max(ruido / Math.sqrt(e), 0.05);
    R.sigma = sigma; R.recibidos = ys;
    // 7) celda de Pedro: +1 directo, 0 mantener, -1 IA logarítmica
    var tau = 1 / (sigma * sigma); R.tau = tau; R.llr_trits = ys.map(function (y) { return llr(y, sigma); });
    var gu = 0, dec = [], ramas = { "1": 0, "0": 0, "-1": 0 }, dudosos = 0, celdas = [];
    ys.forEach(function (y, i) {
      var c = celda_pedro(y, sigma, gu); gu = c.guardado; dec.push(c.salida); ramas[c.salida]++;
      if (Math.abs(Math.abs(llr(y, sigma)) - 1 / (sigma * sigma)) < 0.5 / (sigma * sigma)) dudosos++;
      if (i < 600) celdas.push({ y: y, LLR: c.LLR, rama: c.rama, salida: c.salida, confianza: c.confianza });
    });
    R.celda = { ramas: ramas, dudosos: dudosos, detalle: celdas };
    R.trits_recibidos = dec;
    var err = 0; for (var i = 0; i < trits.length; i++) if (trits[i] !== dec[i]) err++;
    R.errores = err;
    // 8) pared de salida y data de salida
    var ts = []; for (i = 0; i < dec.length; i += TRYTE) ts.push(dec.slice(i, i + TRYTE));
    R.trytes_salida = ts.map(function (t) { return { valor: a_decimal(t), tryte: mostrar_tryte(t), polos: polos(t) }; });
    if (modo === "numero") R.salida = String(a_decimal(dec));
    else R.salida = valores_a_texto(ts.map(a_decimal), true);
    R.identico = R.salida === R.esperado_texto;
    R.entrada_original = modo === "numero" ? String(R.numero) : String(op.entrada);
    return R;
  }
  function resumen_texto(R, K) {
    var L = [];
    L.push("ChipTriDigital PSG0672 · resultado");
    L.push("modo: " + R.opciones.modo + " | ruido: " + R.opciones.ruido + " | onda: " + R.opciones.modoCA + " | ascensor: " + R.opciones.ascensor + " | giro rodaja: " + (R.giro * 90) + "° | celda de entrada: " + R.opciones.celda + " | corrector: " + (K ? "sí" : "no"));
    L.push("ENTRADA: " + R.entrada_original);
    L.push("CTP (" + R.trytes.length + " trytes, " + R.trytes.length * 6 + " trits): " + R.trytes.slice(0, 40).map(function (t) { return t.tryte; }).join(" ") + (R.trytes.length > 40 ? " …" : ""));
    L.push("POLOS (N=+1, 0, S=-1): " + R.trytes.slice(0, 40).map(function (t) { return t.polos; }).join(" ") + (R.trytes.length > 40 ? " …" : ""));
    L.push("ASCENSOR: modo " + R.ascensor.modo + ", " + R.ascensor.palabras + " palabras, " + R.ascensor.ciclos + " ciclos, " + R.ascensor.apagados + " piso-ciclos apagados");
    var ops = {}; R.cruce.forEach(function (c) { ops[c.bloque + " [" + c.op + "]"] = (ops[c.bloque + " [" + c.op + "]"] || 0) + 1; });
    L.push("CUBO: " + Object.keys(ops).map(function (k) { return k + " x" + ops[k]; }).join(", ") + "; " + R.saltos + " saltos");
    L.push("CELDA DE PEDRO: +1 directo " + R.celda.ramas["1"] + ", 0 mantener " + R.celda.ramas["0"] + ", -1 IA log " + R.celda.ramas["-1"] + "; dudosos cerca del umbral " + R.celda.dudosos + "; sigma " + R.sigma.toFixed(2));
    L.push("ERRORES: " + R.errores + " de " + R.trits_enviados.length + " trits");
    L.push("SALIDA ESPERADA (sin ruido): " + R.esperado_texto);
    L.push("SALIDA EN BRUTO: " + R.salida);
    L.push("IDENTICO EN BRUTO: " + (R.identico ? "sí" : "no"));
    if (K) {
      L.push("CORRECTOR DE SALIDA (diccionario): " + K.arreglos + " palabras arregladas de " + K.palabras + (K.cambios.length ? " — " + K.cambios.map(function (c) { return c.original + " → " + c.nueva; }).join(", ") : ""));
      L.push("SALIDA CORREGIDA: " + K.texto);
      L.push("IDENTICO CORREGIDA: " + (K.texto === R.esperado_texto ? "sí" : "no"));
    } else L.push("CORRECTOR DE SALIDA: apagado" + (R.opciones.modo === "numero" ? " (solo actúa con texto)" : ""));
    L.push("SALIDA: " + (K ? K.texto : R.salida));
    return L.join("\n");
  }

  var api = { procesar: procesar, resumen_texto: resumen_texto, leer_numero: leer_numero, CELDAS_PARED: CELDAS_PARED, ANCHO: ANCHO, TRYTE: TRYTE, MAX_TRYTE: MAX_TRYTE, ESCAPE: ESCAPE, MUESTRAS: MUESTRAS, MT: MT,
    a_trits: a_trits, a_decimal: a_decimal, texto: texto, sumar: sumar, restar: restar, negar: negar, multiplicar: multiplicar, comparar: comparar,
    PISOS: PISOS, viaje: viaje, controlador_ascensor: controlador_ascensor,
    onda_referencia: onda_referencia, codificar_ca: codificar_ca, decodificar_ca: decodificar_ca, correlar: correlar, energia: energia,
    TABLA: TABLA, INVERSA: INVERSA, tryte: tryte, texto_a_valores: texto_a_valores, texto_a_ctp: texto_a_ctp, valores_a_texto: valores_a_texto, ctp_a_texto: ctp_a_texto,
    mostrar_tryte: mostrar_tryte, mostrar_trytes: mostrar_trytes, polos: polos, POLO: POLO,
    llr: llr, trit_suave: trit_suave, celda_pedro: celda_pedro, ORDENES: ORDENES, leer_rom: leer_rom, triodos: triodos,
    OPS: OPS, rodaja_inicial: rodaja_inicial, girar_rodaja: girar_rodaja, cruzar_cubo: cruzar_cubo };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Chip = api;
})(typeof window !== "undefined" ? window : this);
