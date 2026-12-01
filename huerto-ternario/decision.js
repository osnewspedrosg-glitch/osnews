/* Huerto Ternario — regla de decisión en lógica TRINA (+1, 0, −1).
   Umbrales orientativos de simulación: no son cifras oficiales de riego. */
(function (root) {
  "use strict";

  var CULTIVOS = {
    lechuga: { id: "lechuga", nombre: "Lechuga", seco: 45, humedo: 75 },
    tomate: { id: "tomate", nombre: "Tomate", seco: 40, humedo: 70 },
    pimiento: { id: "pimiento", nombre: "Pimiento", seco: 40, humedo: 70 },
    limon: { id: "limon", nombre: "Limón", seco: 30, humedo: 65 },
    almendro: { id: "almendro", nombre: "Almendro", seco: 25, humedo: 60 }
  };

  /* mm de lluvia prevista a partir de los cuales la simulación espera, si el suelo no está muy seco. Orientativo. */
  var LLUVIA_UMBRAL = 10;
  var HIST_MAX = 16;
  var HIST_KEY = "huerto-ternario-historial-v1";
  var USOS_KEY = "huerto-ternario_usos";

  function signo(x) {
    if (x > 0) return 1;
    if (x < 0) return -1;
    return 0;
  }

  function tritTexto(t) {
    if (t === 1) return "+1";
    if (t === -1) return "−1";
    return "0";
  }

  function decidir(opts) {
    opts = opts || {};
    var humedad = Number(opts.humedad);
    var lluviaRaw = opts.lluvia;
    var hayLluvia = !(lluviaRaw === null || lluviaRaw === undefined || lluviaRaw === "");
    var lluvia = hayLluvia ? Number(lluviaRaw) : 0;
    var cultivo = CULTIVOS[opts.cultivo] || CULTIVOS.tomate;

    if (!isFinite(humedad)) humedad = 0;
    if (humedad < 0) humedad = 0;
    if (humedad > 100) humedad = 100;
    if (!isFinite(lluvia) || lluvia < 0) lluvia = 0;

    var seco = cultivo.seco;
    var humedo = cultivo.humedo;
    var trit, accion, motivo;
    var sHum = signo(humedad - humedo);

    /* segun signo(humedad - humedo): +1 o 0 → cortar; −1 → mirar lluvia y umbral seco */
    if (sHum >= 0) {
      trit = -1;
      accion = "Cortar el agua";
      motivo = "La humedad (" + humedad + " %) llega o pasa el umbral húmedo orientativo de " +
        cultivo.nombre.toLowerCase() + " (" + humedo + " %). Sobra agua y aumenta el riesgo de lixiviación de nitratos hacia el Mar Menor.";
    } else {
      var sLluvia = signo(lluvia - LLUVIA_UMBRAL);
      var sSeco = signo(humedad - seco);
      if (sLluvia > 0 && sSeco >= 0) {
        trit = 0;
        accion = "Esperar";
        motivo = "Se prevé lluvia por encima del umbral orientativo de " + LLUVIA_UMBRAL +
          " mm (" + lluvia + " mm) y el suelo no está en el umbral seco. Conviene esperar.";
      } else if (sSeco < 0) {
        trit = 1;
        accion = "Regar";
        motivo = "La humedad (" + humedad + " %) está por debajo del umbral seco orientativo de " +
          cultivo.nombre.toLowerCase() + " (" + seco + " %).";
        if (sLluvia > 0) {
          motivo += " Aunque se prevé lluvia (" + lluvia + " mm), el suelo está muy seco: la simulación sugiere regar con cautela.";
        }
      } else {
        trit = 0;
        accion = "Esperar";
        motivo = "La humedad (" + humedad + " %) está entre los umbrales seco (" + seco +
          " %) y húmedo (" + humedo + " %) de " + cultivo.nombre.toLowerCase() + ". No hace falta regar ahora.";
      }
    }

    return {
      trit: trit,
      tritTexto: tritTexto(trit),
      accion: accion,
      motivo: motivo,
      cultivo: cultivo,
      humedad: humedad,
      lluvia: lluvia,
      hayLluvia: hayLluvia,
      umbrales: { seco: seco, humedo: humedo, lluviaMm: LLUVIA_UMBRAL },
      simulacion: true
    };
  }

  var api = {
    CULTIVOS: CULTIVOS,
    LLUVIA_UMBRAL: LLUVIA_UMBRAL,
    HIST_MAX: HIST_MAX,
    HIST_KEY: HIST_KEY,
    USOS_KEY: USOS_KEY,
    signo: signo,
    tritTexto: tritTexto,
    decidir: decidir
  };
  root.HuertoTernario = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
