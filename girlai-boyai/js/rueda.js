/* Rueda de emociones al estilo Plutchik: dos marcas (tú y la IA) y la línea de reciprocidad. */
(function (root) {
  "use strict";

  var CX = 160;
  var CY = 160;
  var R = 148;
  var R_TU = 78;
  var R_IA = 118;
  var R_INNER = 44;

  function polar(cx, cy, r, ang) {
    return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
  }

  function indiceDe(emos, id) {
    for (var i = 0; i < emos.length; i++) if (emos[i].id === id) return i;
    return -1;
  }

  function anguloMedio(emos, id) {
    var i = indiceDe(emos, id);
    if (i < 0) i = indiceDe(emos, "anticipacion");
    if (i < 0) i = 0;
    var n = emos.length;
    var a0 = -Math.PI / 2 + i * 2 * Math.PI / n;
    return a0 + Math.PI / n;
  }

  function puntoMarca(emos, id, quien) {
    var r = quien === "ia" || quien === "eva" ? R_IA : R_TU;
    var p = polar(CX, CY, r, anguloMedio(emos, id));
    return { x: p.x, y: p.y, r: r, ang: anguloMedio(emos, id), id: id, quien: quien };
  }

  function geometria(emos, idTu, idIa) {
    var tu = puntoMarca(emos, idTu, "tu");
    var ia = puntoMarca(emos, idIa, "ia");
    return {
      cx: CX,
      cy: CY,
      R: R,
      rInner: R_INNER,
      tu: tu,
      ia: ia,
      eva: ia,
      linea: { x1: tu.x, y1: tu.y, x2: ia.x, y2: ia.y },
      mismoSector: idTu === idIa
    };
  }

  function sectores(emos) {
    var n = emos.length;
    return emos.map(function (e, i) {
      var a0 = -Math.PI / 2 + i * 2 * Math.PI / n;
      var a1 = a0 + 2 * Math.PI / n;
      var p0 = polar(CX, CY, R, a0);
      var p1 = polar(CX, CY, R, a1);
      var d = "M " + CX + " " + CY + " L " + p0.x.toFixed(2) + " " + p0.y.toFixed(2) +
        " A " + R + " " + R + " 0 0 1 " + p1.x.toFixed(2) + " " + p1.y.toFixed(2) + " Z";
      var mid = polar(CX, CY, 102, a0 + Math.PI / n);
      return { id: e.id, d: d, color: e.color, nombre: e.nombre, val: e.val, labelX: mid.x, labelY: mid.y };
    });
  }

  var api = {
    CX: CX, CY: CY, R: R, R_TU: R_TU, R_IA: R_IA, R_INNER: R_INNER,
    polar: polar,
    anguloMedio: anguloMedio,
    puntoMarca: puntoMarca,
    geometria: geometria,
    sectores: sectores
  };
  root.AmoraRueda = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
