/* Ol&e — Modo compras (demostración local, datos de ejemplo).
   Pensado para supermercados y grandes almacenes (p. ej. tipo Mercadona o El Corte Inglés);
   demostración sin relación con esas empresas. Sin logos, sin precios reales, sin tienda.
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function (root) {
  "use strict";
  var Pred = (typeof module !== "undefined" && module.exports) ? require("./prediccion.js") : (root.OleyPred);
  var TrinaMod = (typeof module !== "undefined" && module.exports) ? require("./trina.js") : (root.Trina);

  var AVISO = "Datos de ejemplo. Pensado para supermercados y grandes almacenes (p. ej. tipo Mercadona o El Corte Inglés); demostración sin relación con esas empresas. No hay tienda real, no usamos sus logos ni sus precios, y no se puede comprar aquí.";

  var FUENTE_COMPRAS = [
    "# Núcleo de Modo compras de Ol&e (TRINA)",
    "celda puntuar(vistas, segundos, repeticiones, lista, precio):",
    "    sea p = (lista * 8) + (segundos * 3) + (repeticiones * 3) + (precio * 4) + (vistas * 2)",
    "    devolver p",
    "fin",
    "celda signo_compra(p, segundo):",
    "    sea margen = p - segundo",
    "    sea alto = p - 14",
    "    sea claro = margen - 3",
    "    segun signo(alto):",
    "        +1 ->",
    "            segun signo(claro):",
    "                +1 -> devolver 1",
    "                 0 -> devolver 0",
    "                -1 -> devolver 0",
    "            fin",
    "         0 -> devolver 0",
    "        -1 ->",
    "            segun signo(p - 5):",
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
    "            sea vistas = entrada()",
    "            sea segundos = entrada()",
    "            sea repeticiones = entrada()",
    "            sea lista = entrada()",
    "            sea precio = entrada()",
    "            añadir(puntos, puntuar(vistas, segundos, repeticiones, lista, precio))",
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
    "            sea s = signo_compra(p, segundo)",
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

  /* Catálogo de demostración: supermercado + grandes almacenes. Precios inventados, no reales. */
  var PRODUCTOS = [
    { id: "aceite", categoria: "Alimentación", nombre: "Aceite de oliva virgen extra 1 L", precioEjemplo: "9,90 €", detalle: "Botella de 1 L. Dato de ejemplo." },
    { id: "tomates", categoria: "Alimentación", nombre: "Tomates pera 1 kg", precioEjemplo: "2,15 €", detalle: "Bandeja de 1 kg. Dato de ejemplo." },
    { id: "leche", categoria: "Alimentación", nombre: "Leche entera 1 L", precioEjemplo: "1,10 €", detalle: "Brik de 1 L. Dato de ejemplo." },
    { id: "pan", categoria: "Alimentación", nombre: "Pan de pueblo", precioEjemplo: "1,25 €", detalle: "Barra del día. Dato de ejemplo." },
    { id: "sabanas", categoria: "Hogar", nombre: "Juego de sábanas 150", precioEjemplo: "29,90 €", detalle: "Algodón, cama de 150. Dato de ejemplo." },
    { id: "toalla", categoria: "Hogar", nombre: "Toalla de baño", precioEjemplo: "12,50 €", detalle: "Algodón 70×140. Dato de ejemplo." },
    { id: "lampara", categoria: "Hogar", nombre: "Lámpara de mesa", precioEjemplo: "24,90 €", detalle: "Pantalla de tela, bombilla no incluida. Dato de ejemplo." },
    { id: "camisa", categoria: "Moda", nombre: "Camisa de algodón", precioEjemplo: "22,90 €", detalle: "Manga larga, talla M de ejemplo. Dato de ejemplo." },
    { id: "zapatillas", categoria: "Moda", nombre: "Zapatillas urbanas", precioEjemplo: "34,90 €", detalle: "Talla 42 de ejemplo. Dato de ejemplo." },
    { id: "jersey", categoria: "Moda", nombre: "Jersey de punto", precioEjemplo: "27,90 €", detalle: "Cuello redondo, talla M de ejemplo. Dato de ejemplo." },
    { id: "auriculares", categoria: "Electrónica", nombre: "Auriculares inalámbricos", precioEjemplo: "39,90 €", detalle: "Estuche de carga incluido. Dato de ejemplo." },
    { id: "cargador", categoria: "Electrónica", nombre: "Cargador USB-C", precioEjemplo: "14,90 €", detalle: "Carga de 30 W de ejemplo. Dato de ejemplo." }
  ];

  var ETIQ = { "1": "comprará", "0": "duda", "-1": "no" };

  function tope(n, max) { n = +n || 0; if (n < 0) n = 0; if (n > max) n = max; return Math.round(n); }

  function vacioCompras() {
    return { senales: {}, lista: [], aciertos: { marcados: 0, aciertos: 0, dudosos: 0 } };
  }

  function estadoDe(cuenta) {
    if (!cuenta.compras) cuenta.compras = vacioCompras();
    cuenta.compras.senales = cuenta.compras.senales || {};
    cuenta.compras.lista = cuenta.compras.lista || [];
    cuenta.compras.aciertos = cuenta.compras.aciertos || { marcados: 0, aciertos: 0, dudosos: 0 };
    return cuenta.compras;
  }

  function senalDe(cuenta, id) {
    var st = estadoDe(cuenta);
    if (!st.senales[id]) st.senales[id] = { vistas: 0, segundos: 0, repeticiones: 0, consultasPrecio: 0, comprado: null };
    return st.senales[id];
  }

  function producto(id) {
    for (var i = 0; i < PRODUCTOS.length; i++) if (PRODUCTOS[i].id === id) return PRODUCTOS[i];
    return null;
  }

  function buscar(ref) {
    var n = String(ref || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    if (!n) return null;
    var exact = producto(n);
    if (exact) return exact;
    for (var i = 0; i < PRODUCTOS.length; i++) {
      var p = PRODUCTOS[i];
      var nom = p.nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (nom.indexOf(n) >= 0 || n.indexOf(p.id) >= 0) return p;
    }
    return null;
  }

  function rasgoSegundos(s) { return tope(Math.floor((+s || 0) / 5), 10); }

  function rasgosDe(cuenta) {
    var st = estadoDe(cuenta);
    return PRODUCTOS.map(function (p) {
      var s = st.senales[p.id] || { vistas: 0, segundos: 0, repeticiones: 0, consultasPrecio: 0 };
      var enLista = st.lista.indexOf(p.id) >= 0;
      return {
        producto: p,
        vistas: tope(s.vistas, 10),
        segundos: rasgoSegundos(s.segundos),
        repeticiones: tope(s.repeticiones || Math.max(0, (s.vistas || 0) - 1), 10),
        lista: enLista ? 10 : 0,
        precio: tope(s.consultasPrecio, 10),
        crudo: s,
        enLista: enLista
      };
    });
  }

  function predecir(cuenta, opts) {
    opts = opts || {};
    var T = opts.Trina || TrinaMod;
    var fuente = opts.fuente || FUENTE_COMPRAS;
    var rasgos = rasgosDe(cuenta);
    var entrada = [rasgos.length];
    rasgos.forEach(function (r) { entrada.push(r.vistas, r.segundos, r.repeticiones, r.lista, r.precio); });
    var m = T.ejecutar_fuente(fuente, entrada);
    if (m.error) throw new Error("TRINA compras: " + m.error);
    var parsed = Pred.parsearSalida(m.pared_salida, rasgos.length);
    var items = parsed.filas.map(function (f, i) {
      var r = rasgos[f.indice != null ? f.indice : i] || rasgos[i];
      var signo = f.signo;
      if (signo !== 1 && signo !== 0 && signo !== -1) signo = 0;
      return {
        id: r.producto.id,
        nombre: r.producto.nombre,
        categoria: r.producto.categoria,
        precioEjemplo: r.producto.precioEjemplo,
        detalle: r.producto.detalle,
        puntos: f.puntos,
        signo: signo,
        etiqueta: ETIQ[String(signo)] || "duda",
        rasgos: { vistas: r.vistas, segundos: r.segundos, repeticiones: r.repeticiones, lista: r.lista, precio: r.precio },
        enLista: r.enLista,
        comprado: r.crudo.comprado,
        vistas: r.crudo.vistas || 0,
        segundos: r.crudo.segundos || 0,
        consultasPrecio: r.crudo.consultasPrecio || 0
      };
    });
    items.sort(function (a, b) {
      if (b.puntos !== a.puntos) return b.puntos - a.puntos;
      if (b.signo !== a.signo) return b.signo - a.signo;
      return a.nombre.localeCompare(b.nombre, "es");
    });
    var recamara = items.slice(0, 6);
    var precargada = recamara[0] || null;
    return {
      items: items,
      recamara: recamara,
      precargada: precargada,
      mejor: parsed.mejor,
      aviso: AVISO,
      aciertos: resumenAciertos(cuenta)
    };
  }

  function mirar(cuenta, id) {
    var s = senalDe(cuenta, id);
    s.vistas = (s.vistas || 0) + 1;
    if (s.vistas > 1) s.repeticiones = (s.repeticiones || 0) + 1;
    s.ultimoMirado = Date.now();
    return s;
  }

  function sumarTiempo(cuenta, id, segundos) {
    var s = senalDe(cuenta, id);
    s.segundos = (s.segundos || 0) + Math.max(0, Math.round(+segundos || 0));
    return s;
  }

  function consultarPrecio(cuenta, id) {
    var s = senalDe(cuenta, id);
    s.consultasPrecio = (s.consultasPrecio || 0) + 1;
    return s;
  }

  function ponerLista(cuenta, id, enLista) {
    var st = estadoDe(cuenta);
    senalDe(cuenta, id);
    var i = st.lista.indexOf(id);
    if (enLista && i < 0) st.lista.push(id);
    if (!enLista && i >= 0) st.lista.splice(i, 1);
    return st;
  }

  function marcar(cuenta, id, comprado, prediccion) {
    var s = senalDe(cuenta, id);
    var st = estadoDe(cuenta);
    var item = null;
    if (prediccion && prediccion.items) {
      for (var i = 0; i < prediccion.items.length; i++) if (prediccion.items[i].id === id) item = prediccion.items[i];
    }
    var signo = item ? item.signo : 0;
    var ya = s.comprado;
    if (ya === true || ya === false) {
      // no recuenta si ya estaba marcado; permite cambiar la marca ajustando
      if (ya === comprado) return { cuenta: cuenta, acierto: null, signo: signo, repetido: true };
      // deshacer el recuento anterior
      st.aciertos.marcados = Math.max(0, st.aciertos.marcados - (signo === 0 ? 0 : 1));
      if (signo === 0) st.aciertos.dudosos = Math.max(0, (st.aciertos.dudosos || 0) - 1);
      else if ((signo === 1 && ya === true) || (signo === -1 && ya === false)) st.aciertos.aciertos = Math.max(0, st.aciertos.aciertos - 1);
    }
    s.comprado = !!comprado;
    var acierto = null;
    if (signo === 0) {
      st.aciertos.dudosos = (st.aciertos.dudosos || 0) + 1;
    } else {
      st.aciertos.marcados += 1;
      acierto = (signo === 1 && comprado) || (signo === -1 && !comprado);
      if (acierto) st.aciertos.aciertos += 1;
    }
    return { cuenta: cuenta, acierto: acierto, signo: signo, repetido: false };
  }

  function resumenAciertos(cuenta) {
    var ac = estadoDe(cuenta).aciertos;
    var pct = ac.marcados ? Math.round(1000 * ac.aciertos / ac.marcados) / 10 : 0;
    return {
      marcados: ac.marcados,
      aciertos: ac.aciertos,
      dudosos: ac.dudosos || 0,
      porcentaje: pct,
      texto: ac.marcados
        ? ("Aciertos de compras: " + ac.aciertos + " de " + ac.marcados + " (" + String(pct).replace(".", ",") + " %). Cuento acierto si marcaste «lo compraría» y la predicción era +1, o «no lo compraría» y era −1. Los 0 (duda) no se cuentan.")
        : "Aciertos de compras: todavía no has marcado si lo comprarías o no."
    };
  }

  function parsearParametro(txt) {
    return String(txt || "").split("|").map(function (parte) {
      parte = parte.trim();
      if (!parte) return null;
      var bits = parte.split(":");
      var prod = buscar(bits[0]);
      if (!prod) return { error: bits[0] };
      return {
        id: prod.id,
        vistas: Math.max(0, parseInt(bits[1], 10) || 0),
        segundos: Math.max(0, parseInt(bits[2], 10) || 0),
        lista: bits[3] != null && bits[3] !== "" ? +bits[3] : 0,
        precio: bits[4] != null && bits[4] !== "" ? +bits[4] : 0,
        repeticiones: bits[5] != null && bits[5] !== "" ? +bits[5] : 0
      };
    }).filter(Boolean);
  }

  function sembrar(cuenta, txt) {
    var filas = parsearParametro(txt);
    var ok = [];
    var fallos = [];
    filas.forEach(function (f) {
      if (f.error) { fallos.push(f.error); return; }
      var s = senalDe(cuenta, f.id);
      s.vistas = f.vistas;
      s.segundos = f.segundos;
      s.consultasPrecio = f.precio;
      s.repeticiones = f.repeticiones || Math.max(0, f.vistas - 1);
      ponerLista(cuenta, f.id, !!f.lista);
      ok.push(f.id + ":" + f.vistas + ":" + f.segundos);
    });
    return { ok: ok, fallos: fallos, crudo: txt };
  }

  function reset(cuenta) {
    cuenta.compras = vacioCompras();
    return cuenta;
  }

  function textoBloque(pred, sembrado) {
    var lineas = [];
    lineas.push("Modo compras (datos de ejemplo)");
    lineas.push(AVISO);
    if (sembrado) lineas.push("Señales sembradas: " + sembrado);
    if (pred.precargada) {
      lineas.push("Recámara precargada (compra más probable): [" + (pred.precargada.signo === 1 ? "+1 comprará" : pred.precargada.signo === -1 ? "−1 no" : "0 duda") + "] " + pred.precargada.nombre + " (puntos " + pred.precargada.puntos + ", " + pred.precargada.categoria + ", precio de ejemplo " + pred.precargada.precioEjemplo + ")");
    }
    lineas.push("Predicción por producto:");
    (pred.items || []).forEach(function (it, i) {
      var sg = it.signo === 1 ? "+1 comprará" : it.signo === -1 ? "−1 no" : "0 duda";
      lineas.push((i + 1) + ". [" + sg + "] " + it.nombre + " · " + it.categoria + " · precio de ejemplo " + it.precioEjemplo + " (puntos " + it.puntos + "; vistas " + it.vistas + ", " + it.segundos + " s, lista " + (it.enLista ? "sí" : "no") + ", precio consultado " + it.consultasPrecio + ")");
    });
    if (pred.aciertos) lineas.push(pred.aciertos.texto);
    return lineas.join("\n");
  }

  var api = {
    AVISO: AVISO, PRODUCTOS: PRODUCTOS, FUENTE_COMPRAS: FUENTE_COMPRAS, ETIQ: ETIQ,
    vacioCompras: vacioCompras, estadoDe: estadoDe, producto: producto, buscar: buscar,
    predecir: predecir, mirar: mirar, sumarTiempo: sumarTiempo, consultarPrecio: consultarPrecio,
    ponerLista: ponerLista, marcar: marcar, resumenAciertos: resumenAciertos,
    parsearParametro: parsearParametro, sembrar: sembrar, reset: reset, textoBloque: textoBloque,
    rasgosDe: rasgosDe
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OleyCompras = api;
})(typeof window !== "undefined" ? window : globalThis);
