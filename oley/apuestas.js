/* Ol&e — Modo apuestas (estimación de juego, no consejo).
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function (root) {
  "use strict";
  var Pred = (typeof module !== "undefined" && module.exports) ? require("./prediccion.js") : (root.OleyPred);
  var TrinaMod = (typeof module !== "undefined" && module.exports) ? require("./trina.js") : (root.Trina);
  var DATOS_EMBEBIDOS = null;
  if (typeof module !== "undefined" && module.exports) {
    DATOS_EMBEBIDOS = require("./datos/apuestas-2026-11-30.json");
  }

  var FUENTE_APUESTAS = [
    "celda puntuar(forma, local, gol_diff):",
    "    sea p = (forma * 2) + local + gol_diff",
    "    devolver p",
    "fin",
    "celda signo_partido(p):",
    "    sea alto = p - 32",
    "    segun signo(alto):",
    "        +1 -> devolver 1",
    "         0 -> devolver 0",
    "        -1 ->",
    "            segun signo(p - 20):",
    "                +1 -> devolver 0",
    "                 0 -> devolver 0",
    "                -1 -> devolver -1",
    "            fin",
    "    fin",
    "fin",
    "sea n = entrada()",
    "segun signo(n):",
    "    +1 ->",
    "        sea i = 0",
    "        mientras i < n hacer",
    "            sea forma = entrada()",
    "            sea local = entrada()",
    "            sea gol_diff = entrada()",
    "            sea confirmado = entrada()",
    "            sea p = puntuar(forma, local, gol_diff)",
    "            sea s = 0",
    "            segun signo(confirmado):",
    "                +1 -> s = signo_partido(p)",
    "                 0 -> s = 0",
    "                -1 -> s = 0",
    "            fin",
    "            salida(i)",
    "            salida(p)",
    "            salida(s)",
    "            i = i + 1",
    "        fin",
    "        salida(n)",
    "     0 ->",
    "        salida(0)",
    "    -1 ->",
    "        salida(0)",
    "fin",
    ""
  ].join("\n");

  var ETIQ = { "1": "gana", "0": "empate", "-1": "pierde" };
  var AVISO = "Estimación de juego, no consejo de apuestas. Si apuestas, hazlo con cabeza; ayuda: jugarbien.es";
  var AYUDA = "https://www.jugarbien.es";
  var EXPLICACION = 'Repartir la apuesta en más partidos reduce la varianza (es menos probable perderlo todo de una vez), pero no aumenta la ganancia esperada: el margen de la casa se aplica en cada apuesta. Las combinadas multiplican las probabilidades, así que la probabilidad de acertar baja (p. ej. 3 pronósticos al 60 % cada uno: 0,6 × 0,6 × 0,6 = 21,6 %).';

  function tope(n, max) { n = +n || 0; if (n < 0) n = 0; if (n > max) n = max; return Math.round(n); }

  function formaDe(equipo) {
    var ult = (equipo.ultimos || []).slice(0, 5);
    var pts = 0, gf = 0, ga = 0, w = 0, d = 0, l = 0;
    var lineas = [];
    ult.forEach(function (m) {
      var nosotrosSomosLocal = m.local === equipo.nombre || (m.donde === "casa");
      // más seguro: según 'donde'
      var golesA = m.donde === "casa" ? m.goles_local : m.goles_visitante;
      var golesB = m.donde === "casa" ? m.goles_visitante : m.goles_local;
      if (typeof m.goles_local !== "number" || typeof m.goles_visitante !== "number") return;
      gf += golesA; ga += golesB;
      var res = golesA > golesB ? "V" : golesA === golesB ? "E" : "D";
      if (res === "V") { pts += 3; w++; } else if (res === "E") { pts += 1; d++; } else l++;
      lineas.push(m);
    });
    return { partidos: ult.length, puntos: pts, gf: gf, ga: ga, gd: gf - ga, v: w, e: d, d: l, rasgoForma: tope(pts, 15), rasgoGd: tope(Math.max(0, gf - ga), 10) };
  }

  function confirmado(p) {
    return !!(p && p.local && p.visitante && p.fecha && p.hora_confirmada !== false && p.competicion);
  }

  function rasgosPartidos(datos) {
    var out = [];
    (datos.equipos || []).forEach(function (eq) {
      var fo = formaDe(eq);
      (eq.proximos || []).slice(0, 3).forEach(function (p) {
        var ok = confirmado(p);
        out.push({
          partido: p,
          equipo: eq,
          forma: fo,
          local: p.donde === "casa" ? 10 : 0,
          gol_diff: fo.rasgoGd,
          confirmado: ok ? 1 : 0,
          noConfirmado: !ok
        });
      });
    });
    return out;
  }

  function confianzaDe(puntos, noConf) {
    if (noConf) return "no confirmado";
    if (puntos >= 40 || puntos <= 14) return "alta";
    if (puntos >= 32 || puntos <= 20) return "media";
    return "baja";
  }

  function predecir(datos, opts) {
    opts = opts || {};
    var T = opts.Trina || TrinaMod;
    var fuente = opts.fuente || FUENTE_APUESTAS;
    datos = datos || DATOS_EMBEBIDOS;
    var rasgos = rasgosPartidos(datos);
    var entrada = [rasgos.length];
    rasgos.forEach(function (r) { entrada.push(r.forma.rasgoForma, r.local, r.gol_diff, r.confirmado); });
    var m = T.ejecutar_fuente(fuente, entrada);
    if (m.error) throw new Error("TRINA apuestas: " + m.error);
    var parsed = Pred.parsearSalida(m.pared_salida, rasgos.length);
    var items = parsed.filas.map(function (f, i) {
      var r = rasgos[f.indice != null ? f.indice : i] || rasgos[i];
      var p = r.partido;
      var noConf = r.noConfirmado;
      var signo = noConf ? null : f.signo;
      if (!noConf && signo !== 1 && signo !== 0 && signo !== -1) signo = 0;
      return {
        id: p.id,
        equipoId: r.equipo.id,
        equipo: r.equipo.nombre,
        rival: p.donde === "casa" ? p.visitante : p.local,
        local: p.local,
        visitante: p.visitante,
        donde: p.donde,
        lugar: p.lugar || "",
        fecha: p.fecha,
        hora: p.hora_confirmada ? p.hora : "no confirmado",
        hora_nota: p.hora_nota || "",
        competicion: p.competicion,
        confirmado: !noConf,
        puntos: f.puntos,
        signo: signo,
        etiqueta: noConf ? "no confirmado" : (ETIQ[String(signo)] || "empate"),
        confianza: confianzaDe(f.puntos, noConf),
        forma: r.forma,
        fuente: p.fuente,
        fuente_nombre: p.fuente_nombre
      };
    });
    return {
      datos_a: datos.datos_a,
      zona: datos.zona,
      aviso: datos.aviso || AVISO,
      ayuda_url: datos.ayuda_url || AYUDA,
      explicacion: datos.explicacion || EXPLICACION,
      modelo: datos.modelo,
      equipos: datos.equipos,
      items: items
    };
  }

  function vacioApuestas() { return { marcas: {}, aciertos: { marcados: 0, aciertos: 0 } }; }

  function estadoDe(cuenta) {
    if (!cuenta.apuestas) cuenta.apuestas = vacioApuestas();
    cuenta.apuestas.marcas = cuenta.apuestas.marcas || {};
    cuenta.apuestas.aciertos = cuenta.apuestas.aciertos || { marcados: 0, aciertos: 0 };
    return cuenta.apuestas;
  }

  function marcar(cuenta, partidoId, resultado, predItem) {
    var st = estadoDe(cuenta);
    var mapa = { gana: 1, empate: 0, pierde: -1 };
    if (!Object.prototype.hasOwnProperty.call(mapa, resultado)) throw new Error("Resultado no válido.");
    var prev = st.marcas[partidoId];
    var signo = predItem && predItem.confirmado ? predItem.signo : null;
    function deshacer(m) {
      if (!m || signo == null) return;
      st.aciertos.marcados = Math.max(0, st.aciertos.marcados - 1);
      if (m.acierto) st.aciertos.aciertos = Math.max(0, st.aciertos.aciertos - 1);
    }
    if (prev && prev.resultado === resultado) return { repetido: true, acierto: prev.acierto };
    if (prev) deshacer(prev);
    var acierto = (signo != null) && (mapa[resultado] === signo);
    if (signo != null) {
      st.aciertos.marcados += 1;
      if (acierto) st.aciertos.aciertos += 1;
    }
    st.marcas[partidoId] = { resultado: resultado, acierto: acierto, ts: Date.now() };
    return { repetido: false, acierto: acierto, signo: signo };
  }

  function resumenAciertos(cuenta) {
    var ac = estadoDe(cuenta).aciertos;
    var pct = ac.marcados ? Math.round(1000 * ac.aciertos / ac.marcados) / 10 : 0;
    return {
      marcados: ac.marcados,
      aciertos: ac.aciertos,
      porcentaje: pct,
      texto: ac.marcados
        ? ("Aciertos de apuestas: " + ac.aciertos + " de " + ac.marcados + " (" + String(pct).replace(".", ",") + " %). Cuento acierto si el resultado real coincide con la estimación (+1 gana, 0 empate, −1 pierde).")
        : "Aciertos de apuestas: todavía no has apuntado un resultado real."
    };
  }

  function textoBloque(pred, cuenta) {
    var lineas = [];
    lineas.push("Modo apuestas · datos a " + pred.datos_a + " (" + pred.zona + ")");
    lineas.push(pred.aviso);
    lineas.push(pred.explicacion || EXPLICACION);
    lineas.push("Modelo: " + pred.modelo);
    var porEq = {};
    (pred.items || []).forEach(function (it) {
      if (!porEq[it.equipoId]) porEq[it.equipoId] = [];
      porEq[it.equipoId].push(it);
    });
    (pred.equipos || []).forEach(function (eq) {
      lineas.push("");
      lineas.push(eq.nombre + " · últimos 5:");
      eq.ultimos.forEach(function (m) {
        lineas.push("  " + m.fecha + " " + m.local + " " + m.goles_local + "-" + m.goles_visitante + " " + m.visitante + " (" + m.competicion + "). Fuente: " + m.fuente);
      });
      var fo = pred.items.filter(function (it) { return it.equipoId === eq.id; })[0];
      if (fo) lineas.push("  Forma: " + fo.forma.v + "V " + fo.forma.e + "E " + fo.forma.d + "D, goles " + fo.forma.gf + "-" + fo.forma.ga + ".");
      lineas.push("  Próximos 3 (estimación, no consejo):");
      (porEq[eq.id] || []).forEach(function (it, i) {
        var hora = it.hora === "no confirmado" ? "hora no confirmada" : it.hora + " " + pred.zona;
        var est = it.confirmado ? ("[" + (it.signo === 1 ? "+1 gana" : it.signo === -1 ? "−1 pierde" : "0 empate") + ", confianza " + it.confianza + ", puntos " + it.puntos + "]") : "[no confirmado]";
        lineas.push("  " + (i + 1) + ". " + it.fecha + " " + hora + " · " + it.local + " – " + it.visitante + " (" + it.competicion + ", " + (it.donde === "casa" ? "casa" : "fuera") + ") " + est + ". Fuente: " + it.fuente);
      });
    });
    if (cuenta) lineas.push(resumenAciertos(cuenta).texto);
    return lineas.join("\n");
  }

  function reset(cuenta) { cuenta.apuestas = vacioApuestas(); return cuenta; }

  var api = {
    AVISO: AVISO, AYUDA: AYUDA, EXPLICACION: EXPLICACION, FUENTE_APUESTAS: FUENTE_APUESTAS, DATOS_EMBEBIDOS: DATOS_EMBEBIDOS,
    formaDe: formaDe, predecir: predecir, rasgosPartidos: rasgosPartidos,
    marcar: marcar, resumenAciertos: resumenAciertos, textoBloque: textoBloque,
    estadoDe: estadoDe, vacioApuestas: vacioApuestas, reset: reset, confirmado: confirmado
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OleyApuestas = api;
})(typeof window !== "undefined" ? window : globalThis);
