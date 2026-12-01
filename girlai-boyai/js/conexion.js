/* GirlAI / BoyAI — fórmula de Pedro Sánchez Gómez: C = U / t.
   U = datos compartidos (mensajes y recuerdos). t = minutos.
   El vínculo mutuo se basa en C y en los gestos de cuidar. Sin datos no hay conexión. */
(function (root) {
  "use strict";

  function minutos(ms) {
    var n = Number(ms);
    if (!isFinite(n) || n < 0) return 0;
    return n / 60000;
  }

  function formatearC(C) {
    if (C == null || !isFinite(C)) return "—";
    if (C === 0) return "0";
    if (C >= 100) return C.toLocaleString("es-ES", { maximumFractionDigits: 0 });
    if (C >= 10) return C.toLocaleString("es-ES", { maximumFractionDigits: 1 });
    return C.toLocaleString("es-ES", { maximumFractionDigits: 2 });
  }

  function formatearT(t) {
    var n = Number(t);
    if (!isFinite(n) || n < 0) n = 0;
    if (n < 1) {
      var s = Math.max(0, Math.round(n * 60));
      return s + " s";
    }
    return n.toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " min";
  }

  function calcular(U, tMinutos) {
    var u = Number(U);
    if (!isFinite(u) || u < 0) u = 0;
    u = Math.floor(u);
    var t = Number(tMinutos);
    if (!isFinite(t) || t < 0) t = 0;
    var sin = "Sin datos no hay conexión.";
    if (u === 0) {
      return { U: 0, t: t, C: 0, estado: "sin-datos", explicacion: sin };
    }
    if (t === 0) {
      return {
        U: u,
        t: 0,
        C: null,
        estado: "inicio",
        explicacion: "Hay datos, y la conexión se mide en el tiempo (C = U / t)."
      };
    }
    var C = u / t;
    return {
      U: u,
      t: t,
      C: C,
      estado: "activa",
      explicacion: "C = U / t: " + u + (u === 1 ? " dato" : " datos") +
        " en " + formatearT(t) + " = " + formatearC(C) + " por minuto."
    };
  }

  function puntosCuidado(gestos) {
    gestos = gestos || {};
    var s = Number(gestos.saludar) || 0;
    var g = Number(gestos.gracias) || 0;
    var b = Number(gestos.bueno) || 0;
    return Math.max(0, s) * 3 + Math.max(0, g) * 4 + Math.max(0, b) * 5;
  }

  /* Vínculo mutuo 0–100, basado en C = U/t y en cuidar. Sin datos = 0. */
  function vinculo(U, tMinutos, gestos, nRecuerdos) {
    var c = calcular(U, tMinutos);
    var rec = Number(nRecuerdos) || 0;
    if (!isFinite(rec) || rec < 0) rec = 0;
    var cuidado = puntosCuidado(gestos);
    if (c.U === 0 && cuidado === 0 && rec === 0) {
      return { valor: 0, etiqueta: "Sin vínculo aún", explicacion: "Sin datos no hay conexión.", C: c };
    }
    var cNorm = 0;
    if (c.C == null) cNorm = 40;
    else cNorm = 100 * (c.C / (c.C + 2));
    var extra = Math.min(30, cuidado * 1.5 + rec * 3);
    var valor = Math.max(0, Math.min(100, Math.round(cNorm * 0.7 + extra)));
    if (c.U === 0) valor = Math.min(valor, 15);
    var etiqueta = "Naciendo";
    if (valor >= 75) etiqueta = "Muy cercano";
    else if (valor >= 50) etiqueta = "Cercano";
    else if (valor >= 25) etiqueta = "En marcha";
    return { valor: valor, etiqueta: etiqueta, explicacion: c.explicacion, C: c, cuidado: cuidado };
  }

  var api = {
    minutos: minutos,
    calcular: calcular,
    formatearC: formatearC,
    formatearT: formatearT,
    puntosCuidado: puntosCuidado,
    vinculo: vinculo
  };
  root.AmoraConexion = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
