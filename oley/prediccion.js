/* Ol&e — núcleo de predicción: rasgos en JS, puntuación y signo en TRINA.
   Idea de la recámara (como las balas de un revólver): Pedro Sánchez Gómez.
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function (root) {
  "use strict";
  var Hab = (typeof module !== "undefined" && module.exports)
    ? require("./habilidades.js")
    : (root.OleyHab || root.RecamaraHab);
  var TrinaMod = (typeof module !== "undefined" && module.exports)
    ? require("./trina.js")
    : (root.Trina);

  var FUENTE_NUCLEO = [
    "# Núcleo predictivo de Ol&e (recámara de 6 disparos, TRINA)",
    "# Idea de la recámara (como las balas de un revólver): Pedro Sánchez Gómez.",
    "# Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.",
    "# Pared de entrada: n, y para cada candidata uni, bi, franja, recencia, palabras.",
    "# Pared de salida: indice, puntuacion, signo (+1 seguro / 0 dudoso / −1 descartado), mejor, n.",
    "celda puntuar(uni, bi, franja, recencia, palabras):",
    "    sea p = (bi * 5) + (recencia * 3) + (franja * 2) + (uni * 2) + palabras",
    "    devolver p",
    "fin",
    "celda signo_confianza(p, segundo):",
    "    sea margen = p - segundo",
    "    sea alto = p - 12",
    "    sea claro = margen - 4",
    "    segun signo(alto):",
    "        +1 ->",
    "            segun signo(claro):",
    "                +1 -> devolver 1",
    "                 0 -> devolver 0",
    "                -1 -> devolver 0",
    "            fin",
    "         0 -> devolver 0",
    "        -1 ->",
    "            segun signo(p - 4):",
    "                +1 -> devolver 0",
    "                 0 -> devolver 0",
    "                -1 -> devolver -1",
    "            fin",
    "    fin",
    "fin",
    "sea n = entrada()",
    "segun signo(n):",
    "    +1 ->",
    "        sea puntos = []",
    "        sea i = 0",
    "        mientras i < n hacer",
    "            sea uni = entrada()",
    "            sea bi = entrada()",
    "            sea franja = entrada()",
    "            sea recencia = entrada()",
    "            sea palabras = entrada()",
    "            añadir(puntos, puntuar(uni, bi, franja, recencia, palabras))",
    "            i = i + 1",
    "        fin",
    "        sea mejor = 0",
    "        sea segundo = 0",
    "        i = 0",
    "        mientras i < n hacer",
    "            sea p = elemento(puntos, i)",
    "            segun signo(p - mejor):",
    "                +1 ->",
    "                    segundo = mejor",
    "                    mejor = p",
    "                 0 ->",
    "                    segundo = p",
    "                -1 ->",
    "                    segun signo(p - segundo):",
    "                        +1 -> segundo = p",
    "                    fin",
    "            fin",
    "            i = i + 1",
    "        fin",
    "        i = 0",
    "        mientras i < n hacer",
    "            sea p = elemento(puntos, i)",
    "            sea s = signo_confianza(p, segundo)",
    "            salida(i)",
    "            salida(p)",
    "            salida(s)",
    "            i = i + 1",
    "        fin",
    "        salida(mejor)",
    "        salida(n)",
    "     0 ->",
    "        salida(0)",
    "        salida(0)",
    "    -1 ->",
    "        salida(0)",
    "        salida(0)",
    "fin",
    ""
  ].join("\n");

  var SUGERENCIAS = [
    "Hola",
    "Qué hora es",
    "Qué fecha es hoy",
    "Ayuda",
    "Mis notas",
    "Convierte 10 km a millas",
    "Calcula 12 * 8",
    "Cómo van tus aciertos"
  ];

  var ETIQ = { "1": "seguro", "0": "dudoso", "-1": "descartado" };

  function tope(n, max) { n = +n || 0; if (n < 0) n = 0; if (n > max) n = max; return Math.round(n); }

  function palabrasDe(t) {
    return Hab.normalizar(t).split(" ").filter(function (w) { return w.length > 1; });
  }

  function solape(a, b) {
    if (!a.length || !b.length) return 0;
    var set = {};
    a.forEach(function (w) { set[w] = 1; });
    var n = 0;
    b.forEach(function (w) { if (set[w]) n++; });
    return tope((n / Math.max(a.length, b.length)) * 10, 10);
  }

  function clave(item) {
    var cl = Hab.clasificar(item.texto || item);
    if (cl.intent && cl.intent !== "libre" && cl.intent !== "vacio") return "i:" + cl.intent;
    return "t:" + (cl.normalizado || Hab.normalizar(item.texto || item));
  }

  function textoCanonico(item) {
    if (typeof item === "string") {
      var cl = Hab.clasificar(item);
      return (cl.intent !== "libre" && cl.intent !== "vacio") ? cl.canonico : String(item).trim();
    }
    return item.textoMostrar || item.texto || item.canonico;
  }

  function candidatos(historial) {
    var seen = {}, lista = [];
    function add(texto, origen) {
      var cl = Hab.clasificar(texto);
      if (cl.intent === "vacio") return;
      var k = clave(cl);
      if (seen[k]) {
        if (origen === "historial" && seen[k].origen !== "historial") {
          seen[k].texto = String(texto).trim();
          seen[k].origen = "historial";
        }
        return;
      }
      var c = { texto: String(texto).trim() || cl.canonico, intent: cl.intent, canonico: cl.canonico, normalizado: cl.normalizado, clave: k, origen: origen };
      seen[k] = c;
      lista.push(c);
    }
    (historial || []).forEach(function (h) { add(h.texto, "historial"); });
    SUGERENCIAS.forEach(function (s) { add(s, "sugerencia"); });
    return lista;
  }

  function rasgosDe(cands, historial, cuando) {
    historial = historial || [];
    var franja = Hab.franjaDe(cuando);
    var last = historial.length ? historial[historial.length - 1] : null;
    var lastClave = last ? clave(last) : null;
    var lastPal = last ? palabrasDe(last.texto) : [];
    var uni = {}, bi = {}, fran = {}, ultima = {};
    historial.forEach(function (h, i) {
      var k = clave(h);
      uni[k] = (uni[k] || 0) + 1;
      if (h.franja === franja) fran[k] = (fran[k] || 0) + 1;
      if (i > 0) {
        var prev = clave(historial[i - 1]);
        var bk = prev + ">" + k;
        bi[bk] = (bi[bk] || 0) + 1;
      }
      ultima[k] = i;
    });
    return cands.map(function (c) {
      var rec = 0;
      if (ultima[c.clave] != null) {
        var atras = historial.length - 1 - ultima[c.clave];
        rec = atras === 0 ? 10 : tope(10 - atras, 10);
      }
      return {
        cand: c,
        uni: tope(uni[c.clave] || 0, 10),
        bi: tope((lastClave && bi[lastClave + ">" + c.clave]) || 0, 10),
        franja: tope(fran[c.clave] || 0, 10),
        recencia: rec,
        palabras: solape(lastPal, palabrasDe(c.texto))
      };
    });
  }

  function entradaDe(rasgos) {
    var e = [rasgos.length];
    rasgos.forEach(function (r) {
      e.push(r.uni, r.bi, r.franja, r.recencia, r.palabras);
    });
    return e;
  }

  function parsearSalida(pared, n) {
    var nums = (pared || []).map(function (x) {
      if (typeof x === "number") return x;
      if (x && typeof x.v === "number") return x.v;
      return Number(x);
    });
    if (!n) {
      if (nums.length >= 2 && nums.length % 3 === 2) n = nums[nums.length - 1];
      else n = 0;
    }
    var out = [];
    for (var i = 0; i < n; i++) {
      var base = i * 3;
      out.push({ indice: nums[base], puntos: nums[base + 1], signo: nums[base + 2] });
    }
    var mejor = n ? nums[n * 3] : (nums[0] || 0);
    return { filas: out, mejor: mejor, n: n };
  }

  function ejecutarNucleo(rasgos, fuente, T) {
    T = T || TrinaMod;
    fuente = fuente || FUENTE_NUCLEO;
    if (!T || typeof T.ejecutar_fuente !== "function") throw new Error("No está el intérprete de TRINA.");
    var m = T.ejecutar_fuente(fuente, entradaDe(rasgos));
    if (m.error) throw new Error("TRINA: " + m.error);
    return { maquina: m, parseado: parsearSalida(m.pared_salida, rasgos.length) };
  }

  function recamara(historial, opts) {
    opts = opts || {};
    var cuando = opts.cuando || new Date();
    var fuente = opts.fuente || FUENTE_NUCLEO;
    var T = opts.Trina || TrinaMod;
    var cands = candidatos(historial);
    var rasgos = rasgosDe(cands, historial, cuando);
    var ej = ejecutarNucleo(rasgos, fuente, T);
    var filas = ej.parseado.filas.map(function (f, i) {
      var r = rasgos[f.indice != null ? f.indice : i] || rasgos[i];
      var signo = f.signo;
      if (signo !== 1 && signo !== 0 && signo !== -1) signo = 0;
      return {
        texto: r.cand.texto,
        intent: r.cand.intent,
        canonico: r.cand.canonico,
        origen: r.cand.origen,
        puntos: f.puntos,
        signo: signo,
        etiqueta: ETIQ[String(signo)] || "dudoso",
        rasgos: { uni: r.uni, bi: r.bi, franja: r.franja, recencia: r.recencia, palabras: r.palabras }
      };
    });
    filas.sort(function (a, b) {
      if (b.puntos !== a.puntos) return b.puntos - a.puntos;
      if (b.signo !== a.signo) return b.signo - a.signo;
      return a.texto.localeCompare(b.texto, "es");
    });
    var camaras = filas.slice(0, 6);
    while (camaras.length < 6) {
      camaras.push({
        texto: SUGERENCIAS[camaras.length] || "Ayuda",
        intent: "ayuda",
        canonico: "Ayuda",
        origen: "sugerencia",
        puntos: 0,
        signo: -1,
        etiqueta: "descartado",
        rasgos: { uni: 0, bi: 0, franja: 0, recencia: 0, palabras: 0 }
      });
    }
    return {
      camaras: camaras,
      todas: filas,
      mejor: ej.parseado.mejor,
      n: ej.parseado.n,
      fuente: fuente,
      pared: ej.maquina.pared_salida
    };
  }

  function precargarRespuestas(camaras, cuenta, opts) {
    return camaras.map(function (c) {
      var r = Hab.responder(c.texto, cuenta, opts);
      var copia = Object.assign({}, c);
      copia.respuesta = r.mensaje;
      copia.enlace = r.enlace || null;
      copia.instantanea = r.instantanea !== false;
      return copia;
    });
  }

  function coincide(peticion, camara) {
    var cl = typeof peticion === "string" ? Hab.clasificar(peticion) : peticion;
    var textoOk = Hab.normalizar(cl.texto || cl.normalizado) === Hab.normalizar(camara.texto)
      || Hab.normalizar(cl.canonico || "") === Hab.normalizar(camara.canonico || camara.texto);
    var intentOk = cl.intent && cl.intent !== "libre" && cl.intent !== "vacio" && cl.intent === camara.intent;
    return { texto: !!textoOk, intent: !!intentOk, ok: !!(textoOk || intentOk) };
  }

  function evaluarAciertos(peticion, camaras) {
    var hits = (camaras || []).map(function (c, i) {
      var m = coincide(peticion, c);
      return Object.assign({ i: i, signo: c.signo }, m);
    }).filter(function (h) { return h.ok; });
    return {
      acierto: hits.length > 0,
      aciertoTexto: hits.some(function (h) { return h.texto; }),
      aciertoIntent: hits.some(function (h) { return h.intent; }),
      posicion: hits.length ? hits[0].i + 1 : null,
      signo: hits.length ? hits[0].signo : null,
      hits: hits
    };
  }

  function registrarPeticion(cuenta, texto, origen, camaras) {
    cuenta = cuenta || {};
    cuenta.historial = cuenta.historial || [];
    cuenta.aciertos = cuenta.aciertos || { peticiones: 0, aciertos: 0, aciertosTexto: 0, aciertosIntent: 0 };
    var cl = Hab.clasificar(texto);
    var ev = evaluarAciertos(cl, camaras || cuenta.ultimaRecamara || []);
    var evito = origen === "semilla"; // el historial sembrado no cuenta como acierto (aún no había predicción honesta)
    if (!evito && cl.intent !== "vacio") {
      cuenta.aciertos.peticiones += 1;
      if (ev.acierto) cuenta.aciertos.aciertos += 1;
      if (ev.aciertoTexto) cuenta.aciertos.aciertosTexto += 1;
      if (ev.aciertoIntent) cuenta.aciertos.aciertosIntent += 1;
    }
    var ahora = new Date();
    var evItem = {
      texto: String(texto || "").trim(),
      intent: cl.intent,
      canonico: cl.canonico,
      ts: ahora.getTime(),
      franja: Hab.franjaDe(ahora),
      origen: origen || "escrito",
      acierto: evito ? null : ev.acierto,
      posicion: evito ? null : ev.posicion
    };
    cuenta.historial.push(evItem);
    if (cuenta.historial.length > 500) cuenta.historial = cuenta.historial.slice(-500);
    return { cuenta: cuenta, clasificado: cl, evaluacion: ev, evito: evito };
  }

  function resumenAciertos(cuenta) {
    var ac = (cuenta && cuenta.aciertos) || { peticiones: 0, aciertos: 0, aciertosTexto: 0, aciertosIntent: 0 };
    var pct = ac.peticiones ? Math.round(1000 * ac.aciertos / ac.peticiones) / 10 : 0;
    return {
      peticiones: ac.peticiones,
      aciertos: ac.aciertos,
      aciertosTexto: ac.aciertosTexto || 0,
      aciertosIntent: ac.aciertosIntent || 0,
      porcentaje: pct,
      texto: ac.peticiones
        ? ("Aciertos: " + ac.aciertos + " de " + ac.peticiones + " (" + String(pct).replace(".", ",") + " %). Cuento acierto si lo que pediste ya estaba en las 6 recámaras (mismo texto o misma habilidad).")
        : "Aciertos: todavía ninguna petición que contar."
    };
  }

  function textoPlano(res) {
    var lineas = [];
    lineas.push("Ol&e · Especial Inteligencia");
    lineas.push("Prototipo de predicción, no una súper IA. No inventa hechos.");
    lineas.push("Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee.");
    if (res.historialSembrado && res.historialSembrado.length) {
      lineas.push("Historial sembrado: " + res.historialSembrado.join(" | "));
    }
    lineas.push("");
    lineas.push("Recámara (6 disparos):");
    (res.camaras || []).forEach(function (c, i) {
      var sg = c.signo === 1 ? "+1 seguro" : c.signo === -1 ? "−1 descartado" : "0 dudoso";
      lineas.push((i + 1) + ". [" + sg + "] " + c.texto + " (puntos " + c.puntos + ")");
      if (c.respuesta) lineas.push("   Respuesta: " + String(c.respuesta).replace(/\n/g, " / "));
    });
    if (res.peticion) {
      lineas.push("");
      lineas.push("Petición: " + res.peticion);
      if (res.evaluacion) {
        lineas.push("¿Estaba en la recámara?: " + (res.evaluacion.acierto ? ("sí, posición " + res.evaluacion.posicion) : "no"));
      }
      if (res.respuesta) {
        lineas.push("Respuesta:");
        lineas.push(res.respuesta);
      }
    }
    if (res.aciertos) {
      lineas.push("");
      lineas.push(res.aciertos.texto);
    }
    if (res.comprasTexto) {
      lineas.push("");
      lineas.push(res.comprasTexto);
    }
    if (res.apuestasTexto) {
      lineas.push("");
      lineas.push(res.apuestasTexto);
    }
    lineas.push("");
    lineas.push("Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok");
    return lineas.join("\n");
  }

  var api = {
    FUENTE_NUCLEO: FUENTE_NUCLEO, SUGERENCIAS: SUGERENCIAS,
    candidatos: candidatos, rasgosDe: rasgosDe, entradaDe: entradaDe,
    ejecutarNucleo: ejecutarNucleo, parsearSalida: parsearSalida,
    recamara: recamara, precargarRespuestas: precargarRespuestas,
    coincide: coincide, evaluarAciertos: evaluarAciertos,
    registrarPeticion: registrarPeticion, resumenAciertos: resumenAciertos,
    textoPlano: textoPlano, clave: clave
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OleyPred = api;
})(typeof window !== "undefined" ? window : globalThis);
