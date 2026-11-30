/* Ol&e — habilidades libres, todo en el navegador.
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function (root) {
  "use strict";
  var TZ = "Europe/Madrid";
  var CHIP = "https://osnewspedrosg-glitch.github.io/osnews/chiptridigital-psg0672/";

  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  function partesFecha(d) {
    d = d || new Date();
    var fmt = new Intl.DateTimeFormat("es-ES", {
      timeZone: TZ, year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric", hour12: false
    });
    var p = {};
    fmt.formatToParts(d).forEach(function (x) { if (x.type !== "literal") p[x.type] = x.value; });
    return {
      year: +p.year, month: +p.month, day: +p.day,
      weekday: +p.weekday, // not always present as number
      hour: +p.hour, minute: +p.minute, second: +p.second,
      date: d
    };
  }

  function ahoraMadrid(d) {
    var x = partesConSemana(d);
    var hh = String(x.hour).padStart(2, "0");
    var mm = String(x.minute).padStart(2, "0");
    var ss = String(x.second).padStart(2, "0");
    return { texto: hh + ":" + mm + ":" + ss, corto: hh + ":" + mm, ...x };
  }

  function partesConSemana(d) {
    d = d || new Date();
    // weekday via a known formatter
    var wd = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" }).format(d);
    var mapa = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var p = partesFecha(d);
    p.weekday = mapa[wd] != null ? mapa[wd] : 0;
    p.dowNombre = DIAS[p.weekday];
    p.mesNombre = MESES[p.month - 1];
    return p;
  }

  function fechaTexto(d) {
    var x = partesConSemana(d);
    return x.dowNombre + ", " + x.day + " de " + x.mesNombre + " de " + x.year;
  }

  function franjaDe(d) {
    var h = partesConSemana(d).hour;
    if (h < 6) return "madrugada";
    if (h < 12) return "mañana";
    if (h < 18) return "tarde";
    return "noche";
  }

  function quitarAcentos(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function normalizar(s) {
    return quitarAcentos(s).toLowerCase().replace(/[¿?¡!.,;:()«»"']/g, " ").replace(/\s+/g, " ").trim();
  }

  /* ---------- clasificador ---------- */
  var INTENCIONES = [
    { id: "saludo", canonico: "Hola", re: /^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|saludos|que tal)(\s|$)/ },
    { id: "hora", canonico: "Qué hora es", re: /\b(que hora|hora es|hora tienes|dime la hora|me das la hora|hora actual)\b/ },
    { id: "fecha", canonico: "Qué fecha es hoy", re: /\b(que dia|que fecha|fecha de hoy|fecha es|a que dia|dia es hoy|hoy es que)\b/ },
    { id: "aciertos", canonico: "Cómo van tus aciertos", re: /\b(aciertos|como vas|tu prediccion|tasa de acierto|como aciertas)\b/ },
    { id: "recuerdo", canonico: "Qué recuerdas de mí", re: /\b(que recuerdas|lo que recuerdas|que sabes de mi|que recuerdas de mi|lo que sabes de mi)\b/ },
    { id: "presentacion", canonico: "Me llamo …", re: /\b(me llamo|mi nombre es|me gusta(?:n)?)\b/ },
    { id: "ayuda", canonico: "Ayuda", re: /^(ayuda|ayudame)$|\b(que sabes|que puedes|que haces|tus habilidades|que sabes hacer)\b/ },
    { id: "notas", canonico: "Mis notas", re: /\b(mis notas|lista de notas|ensen[a]me las notas|ver notas|mostrar notas)\b/ },
    { id: "nota", canonico: "Anota …", re: /\b(anota|apunta|guarda nota|nueva nota|apuntame|borra la nota|borra nota)\b/ },
    { id: "recordatorios", canonico: "Mis recordatorios", re: /\b(mis recordatorios|lista de recordatorios|ver recordatorios)\b/ },
    { id: "recordatorio", canonico: "Recuérdame …", re: /\b(recuerdame|recordatorio|avisame|recuerdame que)\b/ },
    { id: "convertir", canonico: "Convierte 10 km a millas", re: /\b(convierte|conversion|pasar .+ a |en millas|en kilos|en fahrenheit|en celsius|a grados)\b/ },
    { id: "calcular", canonico: "Calcula 12 * 8", re: /\b(calcula|cuanto es|cuánto es|suma|resta |multiplica|divide )\b|^=|^\s*-?\d+[\d\s.,+\-*/%()]+$/ },
    { id: "trina", canonico: "Ejecuta TRINA", re: /\b(trina|ejecuta (el )?programa|corre trina|programa trina)\b/ },
    { id: "chip", canonico: "Pásalo por el chip", re: /\b(chiptridigital|pasalo por el chip|pasar por el chip|por el chip|chip ternario)\b/ }
  ];

  function clasificar(texto) {
    var orig = String(texto || "").trim();
    var n = normalizar(orig);
    if (!n) return { intent: "vacio", canonico: "", texto: orig, slots: {}, normalizado: "" };
    // expresión matemática suelta
    if (/^[\d\s.,+\-*/%()]+$/.test(n) && /[+\-*/%]/.test(n)) {
      return { intent: "calcular", canonico: "Calcula " + orig, texto: orig, slots: { expr: orig }, normalizado: n };
    }
    for (var i = 0; i < INTENCIONES.length; i++) {
      var it = INTENCIONES[i];
      if (it.re.test(n)) {
        return { intent: it.id, canonico: it.canonico, texto: orig, slots: extraerSlots(it.id, orig, n), normalizado: n };
      }
    }
    // conversión del tipo "10 km a millas" sin el verbo
    if (detectarConversion(n)) {
      return { intent: "convertir", canonico: "Convierte 10 km a millas", texto: orig, slots: detectarConversion(n), normalizado: n };
    }
    return { intent: "libre", canonico: orig, texto: orig, slots: {}, normalizado: n };
  }

  function extraerSlots(id, orig, n) {
    if (id === "nota") {
      var m = n.match(/^(anota|apunta|guarda nota|nueva nota|apuntame)\s+(.+)/);
      if (m) return { texto: orig.trim().replace(/^(anota|apunta|guarda nota|nueva nota|apúntame|apuntame)\s+/i, "") };
      var b = n.match(/borra(?:r)?(?: la)? nota(?:s)?\s*(\d+)?/);
      if (/\bborra/.test(n)) return { borrar: b && b[1] ? +b[1] : true };
      return {};
    }
    if (id === "recordatorio") {
      var r = orig.trim().replace(/^(recuérdame|recuerdame|avísame|avisame|recordatorio)\s*/i, "");
      return { texto: r, cuando: parsearCuando(r) };
    }
    if (id === "calcular") {
      var e = orig.replace(/^(calcula|cuánto es|cuanto es|cuánto da|cuanto da)\s*/i, "");
      return { expr: e };
    }
    if (id === "convertir") return detectarConversion(n) || {};
    if (id === "trina") {
      var t = orig.replace(/^(ejecuta(?:\s+trina)?|trina|corre trina|programa trina)\s*[:.]?\s*/i, "");
      return { codigo: t };
    }
    if (id === "chip") {
      var c = orig.replace(/^.*(pásalo por el chip|pasalo por el chip|pasar por el chip|por el chip|chiptridigital)\s*[:.]?\s*/i, "");
      if (c === orig) c = "";
      return { texto: c };
    }
    return {};
  }

  /* ---------- calculadora segura ---------- */
  function calcular(expr) {
    var s = String(expr || "").trim().toLowerCase();
    s = quitarAcentos(s);
    s = s.replace(/,/g, ".");
    s = s.replace(/\bpor ciento\b/g, "%");
    s = s.replace(/\bmas\b/g, "+").replace(/\bmenos\b/g, "-");
    s = s.replace(/\bpor\b/g, "*").replace(/\bentre\b/g, "/");
    s = s.replace(/\belevado a\b|\bpotencia\b/g, "^");
    s = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/:/g, "/");
    s = s.replace(/\s+/g, "");
    if (!s) throw new Error("No veo ninguna cuenta que hacer.");
    if (!/^[-+0-9.()*/%^]+$/.test(s)) throw new Error("Solo puedo calcular con números y + − × ÷ % ^ y paréntesis. No uso datos de internet.");
    var i = 0;
    function peek() { return s[i] || ""; }
    function eat(c) { if (peek() === c) { i++; return true; } return false; }
    function num() {
      var m = /^[0-9]+(?:\.[0-9]+)?/.exec(s.slice(i));
      if (!m) throw new Error("Número esperado.");
      i += m[0].length;
      return parseFloat(m[0]);
    }
    function factor() {
      if (eat("+")) return factor();
      if (eat("-")) return -factor();
      if (eat("(")) { var v = exprL(); if (!eat(")")) throw new Error("Falta un paréntesis de cierre."); return v; }
      return num();
    }
    function pot() {
      var a = factor();
      if (eat("^")) {
        var b = pot();
        if (a === 0 && b < 0) throw new Error("No puedo hacer 0 elevado a un negativo.");
        var r = Math.pow(a, b);
        if (!isFinite(r)) throw new Error("El resultado se sale de lo que puedo calcular.");
        return r;
      }
      return a;
    }
    function term() {
      var a = pot();
      for (;;) {
        if (eat("*")) a = a * pot();
        else if (eat("/")) { var b = pot(); if (b === 0) throw new Error("División por cero."); a = a / b; }
        else if (eat("%")) { var c = pot(); if (c === 0) throw new Error("División por cero."); a = a % c; }
        else break;
        if (!isFinite(a)) throw new Error("El resultado se sale de lo que puedo calcular.");
      }
      return a;
    }
    function exprL() {
      var a = term();
      for (;;) {
        if (eat("+")) a = a + term();
        else if (eat("-")) a = a - term();
        else break;
      }
      return a;
    }
    var r = exprL();
    if (i !== s.length) throw new Error("No entiendo esta parte: " + s.slice(i));
    if (!isFinite(r)) throw new Error("El resultado se sale de lo que puedo calcular.");
    return r;
  }

  function fmtNum(n) {
    if (Number.isInteger(n) || Math.abs(n - Math.round(n)) < 1e-10) return String(Math.round(n));
    var t = n.toPrecision(12).replace(/\.?0+$/, "");
    if (t.indexOf("e") >= 0) return String(n);
    return t;
  }

  /* ---------- conversor de unidades ---------- */
  var UNIDADES = {
    // longitud → metros
    km: 1000, kilometro: 1000, kilometros: 1000,
    m: 1, metro: 1, metros: 1,
    cm: 0.01, centimetro: 0.01, centimetros: 0.01,
    mm: 0.001, milimetro: 0.001, milimetros: 0.001,
    milla: 1609.344, millas: 1609.344, mi: 1609.344,
    yarda: 0.9144, yardas: 0.9144,
    pie: 0.3048, pies: 0.3048, ft: 0.3048,
    pulgada: 0.0254, pulgadas: 0.0254, inch: 0.0254, in: 0.0254,
    // masa → gramos
    kg: 1000, kilo: 1000, kilos: 1000, kilogramo: 1000, kilogramos: 1000,
    g: 1, gramo: 1, gramos: 1,
    mg: 0.001, miligramo: 0.001, miligramos: 0.001,
    libra: 453.59237, libras: 453.59237, lb: 453.59237,
    onza: 28.349523125, onzas: 28.349523125, oz: 28.349523125,
    // volumen → litros
    l: 1, litro: 1, litros: 1,
    ml: 0.001, mililitro: 0.001, mililitros: 0.001,
    galon: 3.785411784, galones: 3.785411784, gallon: 3.785411784,
    // temperatura (especial)
    c: "C", celsius: "C", centigrados: "C", centigrado: "C",
    f: "F", fahrenheit: "F",
    k: "K", kelvin: "K"
  };
  var FAMILIA = {
    km: "L", kilometro: "L", kilometros: "L", m: "L", metro: "L", metros: "L", cm: "L", centimetro: "L", centimetros: "L",
    mm: "L", milimetro: "L", milimetros: "L", milla: "L", millas: "L", mi: "L", yarda: "L", yardas: "L",
    pie: "L", pies: "L", ft: "L", pulgada: "L", pulgadas: "L", inch: "L", in: "L",
    kg: "M", kilo: "M", kilos: "M", kilogramo: "M", kilogramos: "M", g: "M", gramo: "M", gramos: "M",
    mg: "M", miligramo: "M", miligramos: "M", libra: "M", libras: "M", lb: "M", onza: "M", onzas: "M", oz: "M",
    l: "V", litro: "V", litros: "V", ml: "V", mililitro: "V", mililitros: "V", galon: "V", galones: "V", gallon: "V",
    c: "T", celsius: "T", centigrados: "T", centigrado: "T", f: "T", fahrenheit: "T", k: "T", kelvin: "T"
  };
  var NOMBRE = { km: "km", m: "m", cm: "cm", mm: "mm", millas: "millas", mi: "millas", yardas: "yardas", pies: "pies", pulgadas: "pulgadas",
    kg: "kg", g: "g", mg: "mg", libras: "libras", lb: "libras", onzas: "onzas", l: "l", ml: "ml", galones: "galones",
    c: "°C", f: "°F", k: "K", celsius: "°C", fahrenheit: "°F", kelvin: "K" };

  function detectarConversion(n) {
    var m = n.match(/(-?\d+(?:[.,]\d+)?)\s*([a-z°]+)\s+(?:a|en|to)\s+([a-z°]+)/);
    if (!m) return null;
    var de = m[2].replace("°", "").replace("grados", "");
    var a = m[3].replace("°", "").replace("grados", "");
    if (!FAMILIA[de] || !FAMILIA[a]) return null;
    return { valor: parseFloat(m[1].replace(",", ".")), de: de, a: a };
  }

  function convertir(valor, de, a) {
    de = normalizar(de).replace("°", "");
    a = normalizar(a).replace("°", "");
    if (!FAMILIA[de] || !FAMILIA[a]) throw new Error("No conozco esas unidades. Manejo longitud, masa, volumen y temperatura (sin monedas: no tengo precios al día).");
    if (FAMILIA[de] !== FAMILIA[a]) throw new Error("No puedo pasar de " + de + " a " + a + " porque no son la misma magnitud.");
    var r;
    if (FAMILIA[de] === "T") {
      var c;
      if (UNIDADES[de] === "C") c = valor;
      else if (UNIDADES[de] === "F") c = (valor - 32) * 5 / 9;
      else c = valor - 273.15;
      if (UNIDADES[a] === "C") r = c;
      else if (UNIDADES[a] === "F") r = c * 9 / 5 + 32;
      else r = c + 273.15;
    } else {
      r = valor * UNIDADES[de] / UNIDADES[a];
    }
    return { valor: r, de: NOMBRE[de] || de, a: NOMBRE[a] || a, origen: valor };
  }

  /* ---------- fechas relativas para recordatorios ---------- */
  function parsearCuando(texto) {
    var n = normalizar(texto);
    var now = new Date();
    var base = partesConSemana(now);
    var dest = null;
    var mH = n.match(/\ba las?\s+(\d{1,2})(?::(\d{2}))?\b/) || n.match(/\b(\d{1,2}):(\d{2})\b/);
    var hh = null, mm = 0;
    if (mH) { hh = +mH[1]; mm = +(mH[2] || 0); if (hh > 23 || mm > 59) hh = null; }
    function ymd(y, mo, d, h, mi) {
      var s = y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0") + "T" + String(h || 9).padStart(2, "0") + ":" + String(mi || 0).padStart(2, "0") + ":00+01:00";
      // Better: construct via Madrid parts using a search — keep simple Date in local box TZ (already Europe/Madrid).
      var dt = new Date(y, mo - 1, d, h == null ? 9 : h, mi || 0, 0);
      return dt;
    }
    if (/\bpasado manana\b/.test(n)) dest = ymd(base.year, base.month, base.day + 1, hh, mm), dest = new Date(dest.getTime() + 86400000);
    else if (/\bmanana\b/.test(n)) dest = ymd(base.year, base.month, base.day + 1, hh, mm);
    else if (/\bhoy\b/.test(n)) dest = ymd(base.year, base.month, base.day, hh, mm);
    else {
      var dias = { lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6, domingo: 0 };
      for (var k in dias) {
        if (n.indexOf(k) >= 0) {
          var delta = (dias[k] - base.weekday + 7) % 7;
          if (delta === 0) delta = 7;
          dest = new Date(ymd(base.year, base.month, base.day, hh, mm).getTime() + delta * 86400000);
          break;
        }
      }
    }
    if (!dest && hh != null && /\ba las?\b/.test(n)) dest = ymd(base.year, base.month, base.day, hh, mm);
    var mEn = n.match(/\ben\s+(\d+)\s+(minuto|minutos|hora|horas|dia|dias)\b/);
    if (mEn) {
      var q = +mEn[1], u = mEn[2];
      var ms = /minuto/.test(u) ? 60000 : /hora/.test(u) ? 3600000 : 86400000;
      dest = new Date(now.getTime() + q * ms);
    }
    return dest ? dest.getTime() : null;
  }

  /* ---------- respuestas ---------- */
  function idCorto() { return Date.now().toString(16) + Math.floor(Math.random() * 1000).toString(16); }

  function responder(texto, cuenta, opts) {
    opts = opts || {};
    var T = (opts.Trina || (typeof Trina !== "undefined" ? Trina : (typeof root !== "undefined" ? root.Trina : null)));
    var Mem = opts.Mem || (typeof OleyMem !== "undefined" ? OleyMem : (root && root.OleyMem));
    var cl = clasificar(texto);
    if (Mem && cl.texto) Mem.aplicarTexto(cuenta, cl.texto);
    var r = { intent: cl.intent, texto: cl.texto, canonico: cl.canonico, slots: cl.slots, mensaje: "", html: null, enlace: null, instantanea: true };
    cuenta = cuenta || { notas: [], recordatorios: [], aciertos: { peticiones: 0, aciertos: 0 } };

    if (cl.intent === "vacio") {
      r.mensaje = "Escríbeme lo que necesitas, o dispara una recámara. No invento hechos: si no sé hacerlo, te lo digo.";
      return r;
    }
    if (cl.intent === "saludo") {
      var h = partesConSemana();
      var sal = h.hour < 12 ? "Buenos días" : h.hour < 20 ? "Buenas tardes" : "Buenas noches";
      var nom = cuenta.nombre ? ", " + cuenta.nombre : "";
      var extra = Mem && Mem.saludoExtra ? Mem.saludoExtra(cuenta) : "";
      r.mensaje = sal + nom + ". Soy Ol&e, una IA predictiva escrita en TRINA (un prototipo, no una súper IA). Arriba tienes 6 recámaras, como las balas de un revólver, con lo que creo que vas a pedir." + extra + " Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee. ¿En qué te ayudo?";
      return r;
    }
    if (cl.intent === "hora") {
      var a = ahoraMadrid();
      r.mensaje = "Son las " + a.texto + " en Europe/Madrid (" + a.dowNombre + ").";
      r.instantanea = false; // se recalcula al disparar, para no dar una hora vieja
      return r;
    }
    if (cl.intent === "fecha") {
      r.mensaje = "Hoy es " + fechaTexto() + " (Europe/Madrid).";
      r.instantanea = false;
      return r;
    }
    if (cl.intent === "ayuda") {
      r.mensaje = [
        "Soy Ol&e, una IA predictiva escrita en TRINA, el lenguaje del chip de Pedro. Soy un prototipo, no una súper IA, y no invento hechos ni busco en internet.",
        "Lo que sí puedo hacer aquí, en tu aparato y sin coste:",
        "· Decirte la hora y la fecha (Europe/Madrid).",
        "· Calcular (por ejemplo: «Calcula 12 * 8 + 3»).",
        "· Convertir unidades de longitud, masa, volumen y temperatura (no monedas: no tengo precios al día).",
        "· Guardar notas y recordatorios, solo en este aparato.",
        "· Ejecutar un programa TRINA.",
        "· Prepararte el enlace para pasar un texto por ChipTriDigital PSG0672.",
        "La recámara de 6 disparos se adelanta a lo que sueles pedir. Si acierto, lo cuento; si fallo, también.",
        "Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee.",
        "Puedes pedir «Qué recuerdas de mí». Borrar el historial es opcional (no lo borro yo solo): si lo haces, se vacía la recámara y vuelvo a aprender desde cero."
      ].join("\n");
      return r;
    }
    if (cl.intent === "recuerdo") {
      r.mensaje = Mem && Mem.textoPanel ? Mem.textoPanel(cuenta) : "Aún no tengo conversaciones anteriores en esta cuenta.";
      return r;
    }
    if (cl.intent === "presentacion") {
      var hecho = Mem && Mem.extraerFrase ? Mem.extraerFrase(cl.texto) : null;
      if (hecho && hecho.tipo === "nombre") r.mensaje = "Encantado, " + hecho.valor + ". Lo apunto en «Lo que recuerdo de ti», solo en esta cuenta y en este aparato. Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee.";
      else if (hecho && hecho.tipo === "gusto") r.mensaje = "Lo apunto: te gusta " + hecho.valor + ". Queda en «Lo que recuerdo de ti», solo en este aparato.";
      else r.mensaje = "Dime «Me llamo …» o «Me gusta …» y lo guardaré solo en este aparato.";
      r.mutado = !!hecho;
      return r;
    }
    if (cl.intent === "aciertos") {
      var ac = cuenta.aciertos || { peticiones: 0, aciertos: 0 };
      if (!ac.peticiones) r.mensaje = "Todavía no hay aciertos que contar: pide algo o dispara una recámara y empezaré a llevar la cuenta con honestidad.";
      else {
        var pct = Math.round(1000 * ac.aciertos / ac.peticiones) / 10;
        r.mensaje = "Aciertos de predicción: " + ac.aciertos + " de " + ac.peticiones + " peticiones (" + pct.toString().replace(".", ",") + " %). Cuento acierto si lo que pediste (o disparaste) ya estaba en las 6 recámaras: mismo texto o misma habilidad. No redondeo a favor.";
      }
      return r;
    }
    if (cl.intent === "notas") {
      if (!cuenta.notas || !cuenta.notas.length) r.mensaje = "No tienes notas guardadas en esta cuenta.";
      else r.mensaje = "Tus notas:\n" + cuenta.notas.map(function (n, i) { return (i + 1) + ". " + n.texto; }).join("\n");
      return r;
    }
    if (cl.intent === "nota") {
      if (cl.slots.borrar) {
        if (!cuenta.notas || !cuenta.notas.length) { r.mensaje = "No hay notas que borrar."; return r; }
        if (cl.slots.borrar === true) { r.mensaje = "Dime el número de la nota: «borra la nota 2». Así no borro de más."; return r; }
        var idx = cl.slots.borrar - 1;
        if (idx < 0 || idx >= cuenta.notas.length) { r.mensaje = "No hay una nota número " + cl.slots.borrar + "."; return r; }
        var quit = cuenta.notas.splice(idx, 1)[0];
        r.mensaje = "He borrado la nota: «" + quit.texto + "».";
        r.mutado = true;
        return r;
      }
      if (!cl.slots.texto) { r.mensaje = "Dime qué anoto, por ejemplo: «Anota comprar pan»."; return r; }
      cuenta.notas = cuenta.notas || [];
      cuenta.notas.push({ id: idCorto(), texto: cl.slots.texto, ts: Date.now() });
      r.mensaje = "Anotado: «" + cl.slots.texto + "». Lo guardo solo en este aparato, en tu cuenta. Para verlas, pide «Mis notas».";
      r.mutado = true;
      return r;
    }
    if (cl.intent === "recordatorios") {
      var recs = (cuenta.recordatorios || []).filter(function (x) { return !x.hecho; });
      if (!recs.length) r.mensaje = "No tienes recordatorios pendientes en esta cuenta. No te avisaré si cierras la página: solo los guardo aquí.";
      else r.mensaje = "Tus recordatorios (solo en este aparato; no hay aviso si no tienes la app abierta):\n" + recs.map(function (n, i) {
        var cuando = n.cuando ? " — " + fechaTexto(new Date(n.cuando)) + " " + ahoraMadrid(new Date(n.cuando)).corto : " — sin hora concreta";
        return (i + 1) + ". " + n.texto + cuando;
      }).join("\n");
      return r;
    }
    if (cl.intent === "recordatorio") {
      if (!cl.slots.texto) { r.mensaje = "Dime qué te recuerdo, por ejemplo: «Recuérdame mañana a las 18:00 llamar a Eva»."; return r; }
      cuenta.recordatorios = cuenta.recordatorios || [];
      cuenta.recordatorios.push({ id: idCorto(), texto: cl.slots.texto, cuando: cl.slots.cuando, hecho: false, ts: Date.now() });
      var extra = cl.slots.cuando ? " para el " + fechaTexto(new Date(cl.slots.cuando)) + " a las " + ahoraMadrid(new Date(cl.slots.cuando)).corto : " (no he entendido una hora concreta, lo dejo apuntado igual)";
      r.mensaje = "Recordatorio guardado" + extra + ". Solo vive en este aparato: no te llamaré ni te enviaré un aviso si cierras la página.";
      r.mutado = true;
      return r;
    }
    if (cl.intent === "calcular") {
      try {
        var val = calcular(cl.slots.expr || cl.texto);
        r.mensaje = "Resultado: " + fmtNum(val);
      } catch (e) {
        r.mensaje = e.message || "No he podido calcularlo.";
      }
      return r;
    }
    if (cl.intent === "convertir") {
      var sl = cl.slots || {};
      if (sl.valor == null || !sl.de || !sl.a) {
        r.mensaje = "Dime algo como «Convierte 10 km a millas» o «100 °C a Fahrenheit». No convierto monedas: no tengo precios al día.";
        return r;
      }
      try {
        var cv = convertir(sl.valor, sl.de, sl.a);
        r.mensaje = fmtNum(cv.origen) + " " + cv.de + " = " + fmtNum(cv.valor) + " " + cv.a + ".";
      } catch (e) {
        r.mensaje = e.message;
      }
      return r;
    }
    if (cl.intent === "trina") {
      var codigo = (cl.slots.codigo || "").trim();
      if (!codigo || codigo.toLowerCase() === "ejecuta trina" || codigo.toLowerCase() === "trina") {
        r.mensaje = "Pásame el programa TRINA, por ejemplo:\nEjecuta TRINA: salida(1 + 2)\nO ábrelo en la pestaña TRINA.";
        return r;
      }
      if (!T || typeof T.ejecutar_fuente !== "function") {
        r.mensaje = "No tengo a mano el intérprete de TRINA en este momento.";
        return r;
      }
      try {
        var m = T.ejecutar_fuente(codigo, []);
        if (m.error) r.mensaje = "Error de TRINA: " + m.error;
        else r.mensaje = m.lineas && m.lineas.length ? m.lineas.join("\n") : "(el programa no escribió nada en la pared de salida)";
      } catch (e) {
        r.mensaje = "Error de TRINA: " + (e.message || e);
      }
      return r;
    }
    if (cl.intent === "chip") {
      var ent = (cl.slots.texto || "").trim();
      if (!ent) {
        r.mensaje = "Dime el texto que quieres pasar por ChipTriDigital, por ejemplo: «Pásalo por el chip: Hola Pedro». Te preparo el enlace; la simulación se abre en esa otra app.";
        return r;
      }
      r.enlace = CHIP + "?entrada=" + encodeURIComponent(ent) + "&modo=texto";
      r.mensaje = "Listo: he preparado el enlace para pasar «" + ent + "» por ChipTriDigital PSG0672 (simulador didáctico, no un chip real):\n" + r.enlace;
      return r;
    }
    // libre: no inventar
    r.mensaje = "No tengo una habilidad para «" + cl.texto + "» y no voy a inventar una respuesta. Puedo dar la hora y la fecha, calcular, convertir unidades, guardar notas y recordatorios, ejecutar TRINA o prepararte el enlace de ChipTriDigital. Escribe «Ayuda» para ver la lista. Si lo pides varias veces, lo guardaré en la recámara por si acaso lo vuelves a querer.";
    return r;
  }

  var api = {
    TZ: TZ, CHIP: CHIP, clasificar: clasificar, normalizar: normalizar, quitarAcentos: quitarAcentos,
    ahoraMadrid: ahoraMadrid, fechaTexto: fechaTexto, franjaDe: franjaDe, partesConSemana: partesConSemana,
    calcular: calcular, fmtNum: fmtNum, convertir: convertir, detectarConversion: detectarConversion,
    parsearCuando: parsearCuando, responder: responder, INTENCIONES: INTENCIONES
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OleyHab = api;
})(typeof window !== "undefined" ? window : globalThis);
