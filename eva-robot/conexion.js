/* Eva · robot de compañía — fórmula de Pedro: C = U / t.
   U = mensajes o datos que el usuario comparte en la sesión.
   t = minutos de la sesión. Sin datos no hay conexión. */
(function (root) {
  "use strict";

  var MEM_KEY = "eva-robot-memoria-v1";
  var USOS_KEY = "eva-robot_usos";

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
      explicacion: "C = U / t: " + u + (u === 1 ? " mensaje" : " mensajes") +
        " en " + formatearT(t) + " = " + formatearC(C) + " mensajes por minuto."
    };
  }

  var api = {
    MEM_KEY: MEM_KEY,
    USOS_KEY: USOS_KEY,
    minutos: minutos,
    calcular: calcular,
    formatearC: formatearC,
    formatearT: formatearT
  };
  root.EvaConexion = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
