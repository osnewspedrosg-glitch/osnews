/* TRINA — el lenguaje del chip ternario de Pedro (TRIt + Nietos + Analítica).
   Port a JavaScript de lenguaje/trina.py. Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function (root) {
  "use strict";
  var S = (typeof module !== "undefined" && module.exports) ? require("./chip.js") : root.Chip;

  function ErrorTrina(msg) { this.message = msg; this.name = "ErrorTrina"; }
  ErrorTrina.prototype = Object.create(Error.prototype);
  function Flt(v) { this.v = v; }                 // número con decimales (float de Python)
  function Confianza(valor, llr, confianza) { this.valor = valor; this.llr = llr; this.confianza = confianza; }
  function esInt(v) { return typeof v === "number"; }
  function esNum(v) { return typeof v === "number" || v instanceof Flt; }
  function num(v) { return v instanceof Flt ? v.v : v; }
  function fmtTrit(t) { return t === 1 ? "+1" : t === -1 ? "-1" : "0"; }
  function fixed(x, n) { var s = x.toFixed(n); if (/^-0\.?0*$/.test(s)) s = s; return s; }
  function signed(x, n) { var s = fixed(x, n); return s[0] === "-" ? s : "+" + s; }
  function reprConf(c) { return "confianza(valor " + fmtTrit(c.valor) + ", LLR " + signed(c.llr, 1) + ", conf " + fixed(c.confianza, 2) + ")"; }
  function a_texto(v) {
    if (esInt(v)) return String(v);
    if (v instanceof Flt) return fixed(v.v, 2);
    if (Array.isArray(v)) return "[" + v.map(a_texto).join(", ") + "]";
    if (v instanceof Confianza) return reprConf(v);
    return String(v);
  }
  function roundEven(x) { var r = Math.round(x); if (Math.abs(x % 1) === 0.5 && r % 2 !== 0) r -= 1; return r; }

  /* ---------------- léxico ---------------- */
  var PALABRAS = ["celda", "fin", "devolver", "sea", "segun", "signo", "mientras", "hacer", "repetir", "veces", "para", "cada", "en", "y", "o", "no", "ascensor", "modo", "piso", "mantener", "verdadero", "falso", "desconocido"];
  var LETRA = /[\p{L}_]/u, ALNUM = /[\p{L}\p{N}_]/u;
  function lexico(src) {
    var toks = [], i = 0, linea = 1;
    while (i < src.length) {
      var c = src[i];
      if (c === "#") { while (i < src.length && src[i] !== "\n") i++; continue; }
      if (c === "\n") { toks.push(["NL", null, linea]); linea++; i++; continue; }
      if (c === " " || c === "\t" || c === "\r") { i++; continue; }
      if (c === "'") {
        var j = src.indexOf("'", i + 1);
        if (j < 0) throw new ErrorTrina("línea " + linea + ": falta la comilla de cierre del número ternario");
        var cuerpo = src.slice(i + 1, j);
        if (!cuerpo || /[^+0-]/.test(cuerpo)) throw new ErrorTrina("línea " + linea + ": número ternario mal escrito '" + cuerpo + "'");
        var val = 0; for (var k = 0; k < cuerpo.length; k++) val = val * 3 + (cuerpo[k] === "+" ? 1 : cuerpo[k] === "-" ? -1 : 0);
        toks.push(["NUM", val, linea]); i = j + 1; continue;
      }
      if (c === '"') {
        j = src.indexOf('"', i + 1);
        if (j < 0) throw new ErrorTrina("línea " + linea + ": falta la comilla de cierre del texto");
        toks.push(["TXT", src.slice(i + 1, j), linea]); i = j + 1; continue;
      }
      if (/[0-9]/.test(c)) {
        j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++;
        var s = src.slice(i, j);
        if (s.indexOf(".") >= 0) { if (!/^\d+\.\d*$/.test(s)) throw new ErrorTrina("línea " + linea + ": número mal escrito " + s); toks.push(["NUM", new Flt(parseFloat(s)), linea]); }
        else toks.push(["NUM", parseInt(s, 10), linea]);
        i = j; continue;
      }
      if (LETRA.test(c)) {
        j = i; while (j < src.length && ALNUM.test(src[j])) j++;
        var w = src.slice(i, j);
        toks.push([PALABRAS.indexOf(w) >= 0 ? "PAL" : "ID", w, linea]); i = j; continue;
      }
      var dos = src.slice(i, i + 2);
      if (["->", "==", "!=", "<=", ">="].indexOf(dos) >= 0) { toks.push(["OP", dos, linea]); i += 2; continue; }
      if ("+-*/<>=(),:[]%".indexOf(c) >= 0) { toks.push(["OP", c, linea]); i++; continue; }
      throw new ErrorTrina("línea " + linea + ": carácter inesperado '" + c + "'");
    }
    toks.push(["NL", null, linea]); toks.push(["FIN", null, linea]);
    return toks;
  }

  /* ---------------- sintaxis ---------------- */
  function Parser(t) { this.t = t; this.p = 0; }
  var P = Parser.prototype;
  P.ver = function (k) { return this.t[Math.min(this.p + (k || 0), this.t.length - 1)]; };
  P.es = function (tipo, valor, k) { var t = this.ver(k); return t[0] === tipo && (valor == null || t[1] === valor); };
  P.tomar = function (tipo, valor) {
    var t = this.ver();
    if (!this.es(tipo, valor)) throw new ErrorTrina("línea " + t[2] + ": se esperaba " + (valor || tipo) + ", hay " + (t[1] == null ? "fin de línea" : "'" + a_texto(t[1]) + "'"));
    this.p++; return t;
  };
  P.saltar_nl = function () { while (this.es("NL")) this.p++; };
  P.programa = function () { var c = []; this.saltar_nl(); while (!this.es("FIN")) { c.push(this.sentencia()); this.saltar_nl(); } return c; };
  P.bloque = function () {
    var c = []; this.saltar_nl();
    while (!(this.ver()[0] === "PAL" && this.ver()[1] === "fin") && !this.es_caso()) {
      if (this.es("FIN")) throw new ErrorTrina("falta 'fin'");
      c.push(this.sentencia()); this.saltar_nl();
    }
    return c;
  };
  P.es_caso = function () {
    var k = 0;
    if (this.es("OP", "+") || this.es("OP", "-")) { k = 1; if (this.es("OP", "->", 1)) return true; }
    var t = this.ver(k);
    return t[0] === "NUM" && (num(t[1]) === 0 || num(t[1]) === 1) && this.es("OP", "->", k + 1);
  };
  P.sentencia = function () {
    var t = this.ver(), n, e;
    if (this.es("PAL", "celda")) {
      this.p++; var nombre = this.tomar("ID")[1]; this.tomar("OP", "(");
      var params = [];
      while (!this.es("OP", ")")) { params.push(this.tomar("ID")[1]); if (this.es("OP", ",")) this.p++; }
      this.tomar("OP", ")"); this.tomar("OP", ":");
      var cuerpo = this.bloque(); this.tomar("PAL", "fin");
      return ["celda", nombre, params, cuerpo, t[2]];
    }
    if (this.es("PAL", "sea")) { this.p++; n = this.tomar("ID")[1]; this.tomar("OP", "="); return ["asignar", n, this.expr(), t[2]]; }
    if (this.es("ID") && this.es("OP", "=", 1)) { n = this.tomar("ID")[1]; this.tomar("OP", "="); return ["asignar", n, this.expr(), t[2]]; }
    if (this.es("PAL", "devolver")) { this.p++; return ["devolver", this.expr(), t[2]]; }
    if (this.es("PAL", "mantener")) { this.p++; if (this.es("OP", "(")) { this.tomar("OP", "("); this.tomar("OP", ")"); } return ["mantener", t[2]]; }
    if (this.es("PAL", "segun")) {
      this.p++; this.tomar("PAL", "signo"); this.tomar("OP", "(");
      e = this.expr(); this.tomar("OP", ")"); this.tomar("OP", ":");
      var casos = {}; this.saltar_nl();
      while (!this.es("PAL", "fin")) {
        if (this.es("FIN")) throw new ErrorTrina("falta 'fin'");
        var sg = 1, v;
        if (this.es("OP", "+")) this.p++; else if (this.es("OP", "-")) { this.p++; sg = -1; }
        if (this.es("NUM")) v = sg * num(this.tomar("NUM")[1]); else v = sg;
        if (v !== -1 && v !== 0 && v !== 1) throw new ErrorTrina("línea " + t[2] + ": un caso de 'segun' solo puede ser +1, 0 o -1");
        this.tomar("OP", "->");
        casos[v] = this.es("NL") ? this.bloque() : [this.sentencia()];
        this.saltar_nl();
      }
      this.tomar("PAL", "fin");
      return ["segun", e, casos, t[2]];
    }
    if (this.es("PAL", "mientras")) { this.p++; var c = this.expr(); this.tomar("PAL", "hacer"); var cu = this.bloque(); this.tomar("PAL", "fin"); return ["mientras", c, cu, t[2]]; }
    if (this.es("PAL", "repetir")) { this.p++; n = this.expr(); this.tomar("PAL", "veces"); cu = this.bloque(); this.tomar("PAL", "fin"); return ["repetir", n, cu, t[2]]; }
    if (this.es("PAL", "para")) {
      this.p++; this.tomar("PAL", "cada"); var vn = this.tomar("ID")[1]; this.tomar("PAL", "en");
      var lista = this.expr(); this.tomar("PAL", "hacer"); cu = this.bloque(); this.tomar("PAL", "fin");
      return ["para", vn, lista, cu, t[2]];
    }
    if (this.es("PAL", "ascensor")) {
      this.p++; this.tomar("PAL", "modo"); var modo = this.tomar("ID")[1];
      if (["entrada", "salida", "todos"].indexOf(modo) < 0) throw new ErrorTrina("línea " + t[2] + ": el ascensor solo tiene modo entrada, salida o todos");
      var piso = null, pal = null;
      if (this.es("PAL", "piso")) { this.p++; piso = this.expr(); }
      if (this.es("ID", "palabras")) { this.p++; pal = this.expr(); }
      return ["ascensor", modo, piso, pal, t[2]];
    }
    return ["expr", this.expr(), t[2]];
  };
  P.expr = function () { var a = this.y_(); while (this.es("PAL", "o")) { this.p++; a = ["bin", "o", a, this.y_()]; } return a; };
  P.y_ = function () { var a = this.no_(); while (this.es("PAL", "y")) { this.p++; a = ["bin", "y", a, this.no_()]; } return a; };
  P.no_ = function () { if (this.es("PAL", "no")) { this.p++; return ["no", this.no_()]; } return this.comp(); };
  P.comp = function () { var a = this.suma(); while (this.ver()[0] === "OP" && ["==", "!=", "<", ">", "<=", ">="].indexOf(this.ver()[1]) >= 0) { var op = this.tomar("OP")[1]; a = ["bin", op, a, this.suma()]; } return a; };
  P.suma = function () { var a = this.prod(); while (this.ver()[0] === "OP" && (this.ver()[1] === "+" || this.ver()[1] === "-")) { var op = this.tomar("OP")[1]; a = ["bin", op, a, this.prod()]; } return a; };
  P.prod = function () { var a = this.unario(); while (this.ver()[0] === "OP" && ["*", "/", "%"].indexOf(this.ver()[1]) >= 0) { var op = this.tomar("OP")[1]; a = ["bin", op, a, this.unario()]; } return a; };
  P.unario = function () { if (this.es("OP", "-")) { this.p++; return ["neg", this.unario()]; } if (this.es("OP", "+")) { this.p++; return this.unario(); } return this.primario(); };
  P.primario = function () {
    var t = this.ver(), e;
    if (t[0] === "NUM" || t[0] === "TXT") { this.p++; return ["lit", t[1]]; }
    if (this.es("PAL", "verdadero")) { this.p++; return ["lit", 1]; }
    if (this.es("PAL", "falso")) { this.p++; return ["lit", -1]; }
    if (this.es("PAL", "desconocido")) { this.p++; return ["lit", 0]; }
    if (this.es("PAL", "signo")) { this.p++; this.tomar("OP", "("); e = this.expr(); this.tomar("OP", ")"); return ["llamar", "signo", [e], t[2]]; }
    if (this.es("OP", "(")) { this.p++; e = this.expr(); this.tomar("OP", ")"); return e; }
    if (this.es("OP", "[")) {
      this.p++; var items = [];
      while (!this.es("OP", "]")) { if (this.es("FIN")) throw new ErrorTrina("falta ']'"); items.push(this.expr()); if (this.es("OP", ",")) this.p++; }
      this.tomar("OP", "]"); return ["lista", items];
    }
    if (t[0] === "ID") {
      this.p++;
      if (this.es("OP", "(")) {
        this.p++; var args = [];
        while (!this.es("OP", ")")) { if (this.es("FIN")) throw new ErrorTrina("falta ')'"); args.push(this.expr()); if (this.es("OP", ",")) this.p++; }
        this.tomar("OP", ")"); return ["llamar", t[1], args, t[2]];
      }
      return ["var", t[1]];
    }
    throw new ErrorTrina("línea " + t[2] + ": expresión inesperada " + (t[1] == null ? "(fin de línea)" : "'" + a_texto(t[1]) + "'"));
  };

  /* ---------------- ejecución ---------------- */
  function Devolver(v) { this.v = v; }
  function signo_de(v) {
    if (v instanceof Confianza) return v.valor;
    if (esNum(v)) { var x = num(v); return x > 0 ? 1 : x < 0 ? -1 : 0; }
    throw new ErrorTrina("signo() necesita un número, una señal o una confianza");
  }
  var LIM = 5230176601;
  function alu(op, a, b) {
    try {
      var A = S.a_trits(a);
      if (op === "neg") return S.a_decimal(S.negar(A));
      var B = S.a_trits(b);
      if (op === "+") return S.a_decimal(S.sumar(A, B));
      if (op === "-") return S.a_decimal(S.restar(A, B));
      if (op === "*") return S.a_decimal(S.multiplicar(A, B));
      if (op === "cmp") return S.comparar(A, B);
    } catch (e) {
      if (e instanceof RangeError) throw new ErrorTrina("desbordamiento: el resultado no cabe en 21 trits (±5.230.176.601)");
      throw e;
    }
  }
  function Maquina(entrada, semilla, eco) {
    this.globales = {}; this.celdas = {}; this.pared_entrada = (entrada || []).slice(); this.pared_salida = [];
    this.registro_ascensor = []; this.mantenidos = 0; this.azar = new S.MT(semilla == null ? 29 : semilla);
    this.lineas = []; this.pasos = 0; this.profundidad = 0;
  }
  var M = Maquina.prototype;
  M.ejecutar = function (prog) { for (var i = 0; i < prog.length; i++) this.sent(prog[i], this.globales); };
  M.bloque = function (c, amb) { for (var i = 0; i < c.length; i++) this.sent(c[i], amb); };
  M.tic = function () { if (++this.pasos > 2000000) throw new ErrorTrina("el programa tarda demasiado (más de 2 millones de pasos)"); };
  M.sent = function (s, amb) {
    this.tic();
    var k = s[0];
    if (k === "celda") this.celdas[s[1]] = [s[2], s[3]];
    else if (k === "asignar") amb[s[1]] = this.ev(s[2], amb);
    else if (k === "devolver") throw new Devolver(this.ev(s[1], amb));
    else if (k === "mantener") this.mantenidos++;
    else if (k === "segun") { var v = signo_de(this.ev(s[1], amb)); this.bloque(s[2][v] || [], amb); }
    else if (k === "mientras") {
      var vueltas = 0;
      while (this.verdad(this.ev(s[1], amb))) { this.bloque(s[2], amb); if (++vueltas > 100000) throw new ErrorTrina("línea " + s[3] + ": bucle sin fin"); }
    } else if (k === "repetir") { var n = Math.trunc(num(this.ev(s[1], amb))); for (var i = 0; i < n; i++) this.bloque(s[2], amb); }
    else if (k === "para") {
      var l = this.ev(s[2], amb); if (typeof l === "string") l = Array.from(l);
      if (!Array.isArray(l)) throw new ErrorTrina("línea " + s[4] + ": 'para cada' necesita una lista o un texto");
      for (i = 0; i < l.length; i++) { amb[s[1]] = l[i]; this.bloque(s[3], amb); }
    } else if (k === "ascensor") {
      var modo = s[1];
      var piso = s[2] != null ? Math.trunc(num(this.ev(s[2], amb))) : (modo === "todos" ? 0 : 2);
      var pal = s[3] != null ? Math.trunc(num(this.ev(s[3], amb))) : 1;
      var r = S.controlador_ascensor([[modo, modo !== "todos" ? piso : null, pal]]);
      var txt = "ascensor modo " + modo + " piso " + (modo === "todos" ? "todos" : piso) + ": " + pal + " palabras, " + r.ciclos + " ciclos, " + r.apagados + " piso-ciclos apagados";
      this.registro_ascensor.push(txt); this.lineas.push("  [" + txt + "]");
    } else if (k === "expr") this.ev(s[1], amb);
  };
  M.verdad = function (v) { return signo_de(v) === 1; };
  M.ev = function (e, amb) {
    var k = e[0], v, a, b;
    if (k === "lit") return e[1];
    if (k === "lista") { var self = this; return e[1].map(function (x) { return self.ev(x, amb); }); }
    if (k === "var") {
      if (Object.prototype.hasOwnProperty.call(amb, e[1])) return amb[e[1]];
      if (Object.prototype.hasOwnProperty.call(this.globales, e[1])) return this.globales[e[1]];
      throw new ErrorTrina("variable sin valor: " + e[1]);
    }
    if (k === "neg") { v = this.ev(e[1], amb); if (esInt(v)) return alu("neg", v); if (v instanceof Flt) return new Flt(-v.v); throw new ErrorTrina("no se puede cambiar de signo " + a_texto(v)); }
    if (k === "no") return -signo_de(this.ev(e[1], amb)) || 0;
    if (k === "bin") {
      var op = e[1]; a = this.ev(e[2], amb); b = this.ev(e[3], amb);
      if (op === "y") return Math.min(signo_de(a), signo_de(b));
      if (op === "o") return Math.max(signo_de(a), signo_de(b));
      if (typeof a === "string" || typeof b === "string") {
        if (op === "+") return a_texto(a) + a_texto(b);
        if (op === "==") return a === b ? 1 : -1;
        throw new ErrorTrina("con texto solo vale + y ==");
      }
      if (!esNum(a) || !esNum(b)) throw new ErrorTrina("la operación " + op + " necesita números");
      if (["==", "!=", "<", ">", "<=", ">="].indexOf(op) >= 0) {
        var c = (esInt(a) && esInt(b)) ? alu("cmp", a, b) : (num(a) > num(b) ? 1 : 0) - (num(a) < num(b) ? 1 : 0);
        var res = { "==": c === 0, "!=": c !== 0, "<": c < 0, ">": c > 0, "<=": c <= 0, ">=": c >= 0 }[op];
        return res ? 1 : -1;
      }
      if (esInt(a) && esInt(b) && "+-*".indexOf(op) >= 0) return alu(op, a, b);
      var x = num(a), y = num(b);
      if (op === "/") {
        if (y === 0) throw new ErrorTrina("división por cero");
        if (esInt(a) && esInt(b)) return roundEven(x / y);
        return new Flt(x / y);
      }
      if (op === "%") {
        if (y === 0) throw new ErrorTrina("división por cero");
        var m = x - y * roundEven(x / y);
        return (esInt(a) && esInt(b)) ? m : new Flt(m);
      }
      return new Flt(op === "+" ? x + y : op === "-" ? x - y : x * y);
    }
    if (k === "llamar") { var me = this; return this.llamar(e[1], e[2].map(function (x) { return me.ev(x, amb); }), e[3]); }
    throw new ErrorTrina("expresión desconocida");
  };
  M.llamar = function (f, args, linea) {
    if (Object.prototype.hasOwnProperty.call(this.celdas, f)) {
      var d = this.celdas[f];
      if (d[0].length !== args.length) throw new ErrorTrina("línea " + linea + ": la celda " + f + " espera " + d[0].length + " datos");
      var amb = {}; d[0].forEach(function (p, i) { amb[p] = args[i]; });
      if (++this.profundidad > 2000) throw new ErrorTrina("línea " + linea + ": demasiadas llamadas anidadas");
      try { this.bloque(d[1], amb); }
      catch (x) { if (x instanceof Devolver) return x.v; throw x; }
      finally { this.profundidad--; }
      return 0;
    }
    function need(n) { if (args.length < n) throw new ErrorTrina("línea " + linea + ": " + f + " necesita " + n + " dato(s)"); }
    switch (f) {
      case "signo": need(1); return signo_de(args[0]);
      case "salida": need(1); this.pared_salida.push(args[0]); this.lineas.push(a_texto(args[0])); return 0;
      case "entrada": return this.pared_entrada.length ? this.pared_entrada.shift() : 0;
      case "mantenidos": return this.mantenidos;
      case "hay_entrada": return this.pared_entrada.length ? 1 : -1;
      case "ternario": need(1); if (!esInt(args[0])) throw new ErrorTrina("línea " + linea + ": ternario() necesita un número entero");
        try { return S.texto(S.a_trits(args[0])); } catch (x) { throw new ErrorTrina("desbordamiento: el número no cabe en 21 trits"); }
      case "trytes": need(1); return S.mostrar_trytes(S.texto_a_ctp(a_texto(args[0])));
      case "ctp": need(1); return S.texto_a_valores(a_texto(args[0]));
      case "de_ctp": need(1); var vals = Array.isArray(args[0]) ? args[0] : [args[0]];
        try { return S.valores_a_texto(vals.map(function (v) { return S.a_decimal(S.tryte(num(v))); })); }
        catch (x) { throw new ErrorTrina("línea " + linea + ": de_ctp: " + x.message); }
      case "longitud": need(1); if (typeof args[0] === "string") return Array.from(args[0]).length; if (Array.isArray(args[0])) return args[0].length;
        throw new ErrorTrina("línea " + linea + ": longitud() necesita un texto o una lista");
      case "elemento": need(2); var L = typeof args[0] === "string" ? Array.from(args[0]) : args[0], i = Math.trunc(num(args[1]));
        if (i < 0) i += L.length; if (!L || i < 0 || i >= L.length) throw new ErrorTrina("línea " + linea + ": elemento fuera de la lista"); return L[i];
      case "ruido": need(2); return new Flt(num(args[0]) + this.azar.gauss(0, num(args[1])));
      case "ia_log": need(1); var y = num(args[0]), sigma = args.length > 1 ? num(args[1]) : 0.3;
        if (typeof y !== "number") throw new ErrorTrina("línea " + linea + ": ia_log necesita un número");
        var Lr = S.llr(y, sigma); return new Confianza(S.trit_suave(y, sigma), Lr, Math.log10(1 + Math.abs(Lr)));
      case "valor": need(1); return args[0].valor;
      case "llr": need(1); return new Flt(args[0].llr);
      case "confianza": need(1); return new Flt(args[0].confianza);
      case "texto": need(1); return a_texto(args[0]);
      case "añadir": need(2); args[0].push(args[1]); return args[0];
    }
    throw new ErrorTrina("línea " + linea + ": celda desconocida " + f);
  };
  function leer_entrada_de_cabecera(src) {
    var ls = src.split(/\r?\n/);
    for (var i = 0; i < ls.length; i++) if (ls[i].indexOf("#! entrada:") === 0)
      return ls[i].split(":").slice(1).join(":").trim().split(/\s+/).filter(Boolean).map(function (x) { return x.indexOf(".") >= 0 ? new Flt(parseFloat(x)) : parseInt(x, 10); });
    return [];
  }
  function parsearEntrada(txt) {
    return String(txt || "").trim().split(/[\s,;]+/).filter(Boolean).map(function (x) {
      if (/^-?\d+$/.test(x)) return parseInt(x, 10);
      if (/^-?\d*\.\d+$/.test(x) || /^-?\d+\.\d*$/.test(x)) return new Flt(parseFloat(x));
      throw new ErrorTrina("valor de entrada no válido: " + x);
    });
  }
  function ejecutar_fuente(src, entrada) {
    var m = new Maquina(entrada);
    try { m.ejecutar(new Parser(lexico(src)).programa()); }
    catch (x) {
      if (x instanceof Devolver) return m;
      if (x instanceof ErrorTrina) { m.error = x.message; return m; }
      if (x instanceof RangeError) { m.error = "demasiadas llamadas anidadas (la pila se ha llenado)"; return m; }
      throw x;
    }
    return m;
  }
  var api = { lexico: lexico, Parser: Parser, Maquina: Maquina, ejecutar_fuente: ejecutar_fuente, leer_entrada_de_cabecera: leer_entrada_de_cabecera,
    parsearEntrada: parsearEntrada, a_texto: a_texto, ErrorTrina: ErrorTrina, Flt: Flt, Confianza: Confianza };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Trina = api;
})(typeof window !== "undefined" ? window : this);
