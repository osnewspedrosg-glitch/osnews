/* Huerto Ternario — interfaz. Sin claves, sin servidor, sin facturación. */
(function () {
  "use strict";

  var HT = window.HuertoTernario;
  var $ = function (s) { return document.querySelector(s); };
  var NA = "No disponible";
  var live = location.hostname === "osnewspedrosg-glitch.github.io";

  function leerContador(path) {
    return fetch("https://osnews-may.goatcounter.com/counter/" + encodeURIComponent(path) + ".json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { return (j && typeof j.count === "number") ? j.count : (j && j.count) ? Number(String(j.count).replace(/\D/g, "")) || 0 : 0; });
  }

  function cargarContadores() {
    if (!live) { $("#cVisitas").textContent = NA; $("#cUsos").textContent = NA; return; }
    leerContador(location.pathname).then(function (n) {
      $("#cVisitas").textContent = n.toLocaleString("es-ES");
    }).catch(function () { $("#cVisitas").textContent = NA; });
    leerContador("huerto-ternario-uso").then(function (n) {
      $("#cUsos").textContent = n.toLocaleString("es-ES");
    }).catch(function () { $("#cUsos").textContent = NA; });
  }

  var usosLocal = 0;
  try { usosLocal = parseInt(localStorage.getItem(HT.USOS_KEY), 10) || 0; } catch (e) {}
  $("#cLocal").textContent = String(usosLocal);

  function contarUsoLocal() {
    usosLocal += 1;
    try { localStorage.setItem(HT.USOS_KEY, String(usosLocal)); } catch (e) {}
    $("#cLocal").textContent = String(usosLocal);
  }

  function leerHistorial() {
    try {
      var raw = localStorage.getItem(HT.HIST_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function guardarHistorial(arr) {
    try { localStorage.setItem(HT.HIST_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function pintarHistorial() {
    var arr = leerHistorial();
    var el = $("#historial");
    if (!arr.length) {
      el.textContent = "Todavía no hay decisiones anotadas.";
      return;
    }
    el.textContent = arr.map(function (t) { return HT.tritTexto(t); }).join(" ");
  }

  function leido() {
    var h = $("#humedad").value;
    var lluvia = $("#lluvia").value;
    return HT.decidir({
      humedad: h,
      cultivo: $("#cultivo").value,
      lluvia: lluvia === "" ? "" : lluvia
    });
  }

  function pintar() {
    var d = leido();
    var caja = $("#cajaTrit");
    caja.className = "caja-trit " + (d.trit === 1 ? "trit-mas" : d.trit === -1 ? "trit-menos" : "trit-0");
    $("#tritGrande").textContent = d.tritTexto;
    $("#accionGrande").textContent = d.accion;
    $("#motivo").textContent = d.motivo;
    var c = d.cultivo;
    $("#notaUmbrales").textContent = "Umbrales orientativos (simulación) para " + c.nombre.toLowerCase() +
      ": seco por debajo de " + c.seco + " %, húmedo a partir de " + c.humedo +
      " %. Lluvia prevista: esperar a partir de " + d.umbrales.lluviaMm +
      " mm si el suelo no está muy seco. No son cifras oficiales.";
    $("#humedadVal").textContent = String(d.humedad);
    $("#humedad").setAttribute("aria-valuenow", String(d.humedad));
    return d;
  }

  function syncHumedad(desdeRango) {
    if (desdeRango) $("#humedadNum").value = $("#humedad").value;
    else {
      var n = Number($("#humedadNum").value);
      if (!isFinite(n)) n = 0;
      if (n < 0) n = 0;
      if (n > 100) n = 100;
      $("#humedadNum").value = String(n);
      $("#humedad").value = String(Math.round(n));
    }
    pintar();
  }

  $("#humedad").addEventListener("input", function () { syncHumedad(true); });
  $("#humedadNum").addEventListener("input", function () { syncHumedad(false); });
  $("#humedadNum").addEventListener("change", function () { syncHumedad(false); });
  $("#cultivo").addEventListener("change", pintar);
  $("#lluvia").addEventListener("input", pintar);

  $("#btnAnotar").addEventListener("click", function () {
    var d = pintar();
    var arr = leerHistorial();
    arr.push(d.trit);
    if (arr.length > HT.HIST_MAX) arr = arr.slice(arr.length - HT.HIST_MAX);
    guardarHistorial(arr);
    pintarHistorial();
    contarUsoLocal();
  });

  $("#btnBorrar").addEventListener("click", function () {
    guardarHistorial([]);
    pintarHistorial();
  });

  pintar();
  pintarHistorial();
  cargarContadores();
})();
