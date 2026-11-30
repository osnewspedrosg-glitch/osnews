/* Oley — recuerdo de conversaciones anteriores (solo esta cuenta, en este aparato).
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function (root) {
  "use strict";
  var Hab = (typeof module !== "undefined" && module.exports)
    ? require("./habilidades.js")
    : (root.OleyHab);

  function cap(s) {
    s = String(s || "").trim();
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function extraerFrase(texto) {
    var orig = String(texto || "").trim();
    if (!orig) return null;
    var m = orig.match(/\bme llamo\s+([A-ZÁÉÍÓÚÑÜa-záéíóúñü][\wáéíóúñü'’\-]{1,40})/i)
      || orig.match(/\bmi nombre es\s+([A-ZÁÉÍÓÚÑÜa-záéíóúñü][\wáéíóúñü'’\-]{1,40})/i);
    if (m) return { tipo: "nombre", valor: cap(m[1]), fuente: orig };
    m = orig.match(/\bme gusta(?:n)?\s+(.+?)(?:[.!?]|$)(?:\s|$)/i);
    if (m) {
      var g = m[1].trim().replace(/[.,;:]+$/, "").trim();
      if (g.length >= 2 && g.length <= 80) return { tipo: "gusto", valor: g, fuente: orig };
    }
    return null;
  }

  function guardarHecho(cuenta, hecho) {
    if (!cuenta || !hecho) return cuenta;
    cuenta.hechos = cuenta.hechos || [];
    var hay = cuenta.hechos.some(function (h) {
      return h.tipo === hecho.tipo && Hab.normalizar(h.valor) === Hab.normalizar(hecho.valor);
    });
    if (!hay) {
      cuenta.hechos = cuenta.hechos.concat([{ tipo: hecho.tipo, valor: hecho.valor, fuente: hecho.fuente, ts: Date.now() }]);
    }
    return cuenta;
  }

  function aplicarTexto(cuenta, texto) {
    var h = extraerFrase(texto);
    if (h) guardarHecho(cuenta, h);
    return h;
  }

  function nombreDicho(cuenta) {
    var hs = ((cuenta && cuenta.hechos) || []).filter(function (h) { return h.tipo === "nombre"; });
    return hs.length ? hs[hs.length - 1].valor : null;
  }

  function gustos(cuenta) {
    var seen = {}, out = [];
    ((cuenta && cuenta.hechos) || []).forEach(function (h) {
      if (h.tipo !== "gusto") return;
      var k = Hab.normalizar(h.valor);
      if (seen[k]) return;
      seen[k] = 1;
      out.push(h.valor);
    });
    return out;
  }

  function frecuentes(cuenta, n) {
    n = n || 4;
    var hist = (cuenta && cuenta.historial) || [];
    var map = {};
    hist.forEach(function (h) {
      if (!h || h.intent === "vacio") return;
      var k = h.intent && h.intent !== "libre" ? "i:" + h.intent : "t:" + Hab.normalizar(h.texto || "");
      if (!k || k === "t:") return;
      if (!map[k]) map[k] = { n: 0, texto: h.canonico || h.texto, intent: h.intent };
      map[k].n += 1;
      map[k].texto = h.canonico || h.texto;
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return b.n - a.n; })
      .slice(0, n);
  }

  function temasLibres(cuenta, n) {
    n = n || 5;
    var seen = {}, out = [];
    var msgs = ((cuenta && cuenta.conversacion) || []).concat(
      ((cuenta && cuenta.historial) || []).map(function (h) { return { rol: "usuario", texto: h.texto }; })
    );
    msgs.forEach(function (m) {
      if (!m || m.rol === "oley") return;
      var cl = Hab.clasificar(m.texto || "");
      if (cl.intent !== "libre") return;
      if (extraerFrase(cl.texto)) return;
      var k = cl.normalizado;
      if (!k || k.length < 3 || seen[k]) return;
      seen[k] = 1;
      out.push(cl.texto);
    });
    return out.slice(-n);
  }

  function ultimaPeticion(cuenta) {
    var h = (cuenta && cuenta.historial) || [];
    if (!h.length) return null;
    return h[h.length - 1];
  }

  function resumen(cuenta) {
    var nom = nombreDicho(cuenta);
    var g = gustos(cuenta);
    var fr = frecuentes(cuenta);
    var temas = temasLibres(cuenta);
    var ult = ultimaPeticion(cuenta);
    var notas = (cuenta && cuenta.notas) || [];
    var recs = ((cuenta && cuenta.recordatorios) || []).filter(function (x) { return !x.hecho; });
    var conv = (cuenta && cuenta.conversacion) || [];
    var lineas = [];
    if (cuenta && cuenta.nombre) lineas.push("Tu cuenta se llama " + cuenta.nombre + ".");
    if (nom) lineas.push("Me dijiste que te llamas " + nom + ".");
    if (g.length) lineas.push("Te gusta" + (g.length > 1 ? "n" : "") + ": " + g.join("; ") + ".");
    if (fr.length) {
      lineas.push("Sueles pedirme: " + fr.map(function (x) { return "«" + x.texto + "» (" + x.n + ")"; }).join(", ") + ".");
    }
    if (temas.length) lineas.push("Temas que has sacado: " + temas.map(function (t) { return "«" + t + "»"; }).join(", ") + ".");
    if (ult) lineas.push("La última vez me pediste: «" + ult.texto + "».");
    if (notas.length) lineas.push("Tienes " + notas.length + " nota" + (notas.length === 1 ? "" : "s") + " guardada" + (notas.length === 1 ? "" : "s") + ".");
    if (recs.length) lineas.push("Tienes " + recs.length + " recordatorio" + (recs.length === 1 ? "" : "s") + " pendiente" + (recs.length === 1 ? "" : "s") + ".");
    if (conv.length) lineas.push("Guardo " + conv.length + " mensajes de conversaciones anteriores en este aparato.");
    if (lineas.length <= 1 && !(cuenta && cuenta.nombre && lineas.length === 1 && !nom && !fr.length && !ult)) {
      // if only account name or nothing meaningful
    }
    var vacio = !nom && !g.length && !fr.length && !temas.length && !ult && !notas.length && !recs.length && !conv.length;
    return {
      nombre: nom,
      cuenta: cuenta && cuenta.nombre,
      gustos: g,
      frecuentes: fr,
      temas: temas,
      ultima: ult,
      notas: notas.length,
      recordatorios: recs.length,
      mensajes: conv.length,
      vacio: vacio,
      lineas: vacio
        ? ["Todavía no tengo conversaciones anteriores en esta cuenta. Lo que hablemos se quedará en este aparato para la próxima vez."]
        : lineas
    };
  }

  function textoPanel(cuenta) { return resumen(cuenta).lineas.join("\n"); }

  function saludoExtra(cuenta) {
    var r = resumen(cuenta);
    var bits = [];
    if (r.nombre) bits.push("Me dijiste que te llamas " + r.nombre);
    if (r.ultima) bits.push("la última vez me pediste «" + r.ultima.texto + "»");
    else if (r.frecuentes.length) bits.push("sueles pedirme «" + r.frecuentes[0].texto + "»");
    if (!bits.length) return "";
    return " " + bits.join("; ") + ".";
  }

  var api = {
    extraerFrase: extraerFrase, guardarHecho: guardarHecho, aplicarTexto: aplicarTexto,
    nombreDicho: nombreDicho, gustos: gustos, frecuentes: frecuentes, temasLibres: temasLibres,
    ultimaPeticion: ultimaPeticion, resumen: resumen, textoPanel: textoPanel, saludoExtra: saludoExtra
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OleyMem = api;
})(typeof window !== "undefined" ? window : globalThis);
