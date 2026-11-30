/* Oley · Especial Inteligencia — interfaz.
   Idea de Oley y de la recámara: Pedro Sánchez Gómez.
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function () {
  "use strict";
  var CuentaAPI = window.OleyCuenta, Hab = window.OleyHab, Mem = window.OleyMem, Pred = window.OleyPred, T = window.Trina;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var NA = "No disponible";
  var PRIV = "Tu conversación es solo entre tú y Oley: se guarda en tu dispositivo, nadie más la lee.";
  var AVISO_BORRAR = "Este botón es opcional: Oley no borra nada por su cuenta.\n\nSi continúas, se vacía la recámara y Oley vuelve a aprender desde cero. También se borra el historial de conversaciones, lo que recuerdo de ti y los aciertos. No se borra tu cuenta, el PIN, las notas ni los recordatorios.\n\n¿Borrar el historial?";

  /* ---------------- contadores: NUNCA envían el texto de la conversación ---------------- */
  var HOST_LIVE = "osnewspedrosg-glitch.github.io";
  var live = location.hostname === HOST_LIVE;
  var enviados = {};
  /* path y title son literales fijos (oley-uso-chat / oley-uso-disparo). No se concatena lo que escribe el usuario. */
  function gc(path, title) {
    if (!live || enviados[path]) return;
    enviados[path] = 1;
    var n = 0;
    (function go() {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        try { window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) {}
      } else if (n++ < 10) setTimeout(go, 800);
    })();
  }
  function leerContador(path) {
    return fetch("https://osnews-may.goatcounter.com/counter/" + encodeURIComponent(path) + ".json", { cache: "no-store" })
      .then(function (r) { if (r.status === 404) return { count: "0" }; if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { var n = parseInt(String(j.count).replace(/\D/g, ""), 10); if (isNaN(n)) throw 0; return n; });
  }
  function cargarContadores() {
    if (!live) { $("#cVisitas").textContent = NA; $("#cUsos").textContent = NA; return; }
    leerContador(location.pathname).then(function (n) { $("#cVisitas").textContent = n.toLocaleString("es-ES"); }).catch(function () { $("#cVisitas").textContent = NA; });
    Promise.all([leerContador("oley-uso-chat").catch(function () { return null; }), leerContador("oley-uso-disparo").catch(function () { return null; })])
      .then(function (v) { if (v[0] == null && v[1] == null) throw 0; $("#cUsos").textContent = ((v[0] || 0) + (v[1] || 0)).toLocaleString("es-ES"); })
      .catch(function () { $("#cUsos").textContent = NA; });
  }
  var usosLocal = 0;
  try { usosLocal = parseInt(localStorage.getItem("oley_usos"), 10) || 0; } catch (e) {}
  function uso(que) {
    if (que !== "chat" && que !== "disparo") return;
    usosLocal++;
    try { localStorage.setItem("oley_usos", String(usosLocal)); } catch (e) {}
    if ($("#cLocal")) $("#cLocal").textContent = String(usosLocal);
    gc("oley-uso-" + que, "Oley · uso " + que);
  }

  var gestor = new CuentaAPI.Cuenta();
  var estado = { cuenta: null, camaras: [], pinId: null, fuente: Pred.FUENTE_NUCLEO };

  function err(id, msg) {
    var e = $(id);
    if (!e) return;
    if (!msg) { e.hidden = true; e.textContent = ""; return; }
    e.hidden = false; e.textContent = msg;
  }

  function mostrarLogin() {
    $("#pantallaCuenta").hidden = false;
    $("#pestanasApp").hidden = true;
    $("#app").hidden = true;
    pintarCuentas();
  }

  function pintarCuentas() {
    var box = $("#listaCuentas");
    box.innerHTML = "";
    var lista = gestor.listar();
    if (!lista.length) {
      var p = document.createElement("p");
      p.className = "nota";
      p.textContent = "Aún no hay cuentas en este aparato.";
      box.appendChild(p);
      return;
    }
    lista.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.innerHTML = ""; // no user HTML
      var nom = document.createElement("strong");
      nom.textContent = c.nombre;
      var meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent = (c.tienePin ? "Con PIN · " : "") + c.peticiones + " peticiones guardadas";
      b.appendChild(nom);
      b.appendChild(meta);
      b.addEventListener("click", function () {
        if (c.tienePin) {
          estado.pinId = c.id;
          $("#nombrePin").textContent = c.nombre;
          $("#formEntrarPin").hidden = false;
          $("#pinEntrar").value = "";
          $("#pinEntrar").focus();
        } else {
          gestor.entrar(c.id, "").then(abrirApp).catch(function (e) { err("#errorCuenta", e.message); });
        }
      });
      box.appendChild(b);
    });
  }

  function abrirApp(cuenta) {
    estado.cuenta = cuenta;
    err("#errorCuenta");
    $("#pantallaCuenta").hidden = true;
    $("#pestanasApp").hidden = false;
    $("#app").hidden = false;
    $("#nombreActivo").textContent = cuenta.nombre;
    $("#editarNombre").value = cuenta.nombre;
    refrescarTodo();
    if (!(cuenta.conversacion && cuenta.conversacion.length)) {
      decir("oley", "Hola" + (cuenta.nombre ? ", " + cuenta.nombre : "") + ". " + PRIV, true);
    }
    publicarResultado({});
  }

  function persistir() {
    if (!estado.cuenta) return;
    estado.cuenta = gestor.guardar(estado.cuenta);
  }

  function refrescarRecamara() {
    var rec = Pred.recamara(estado.cuenta.historial || [], { fuente: estado.fuente, Trina: T });
    estado.camaras = Pred.precargarRespuestas(rec.camaras, estado.cuenta, { Trina: T, Mem: Mem });
    estado.cuenta.ultimaRecamara = estado.camaras.map(function (c) {
      return { texto: c.texto, intent: c.intent, canonico: c.canonico, puntos: c.puntos, signo: c.signo, etiqueta: c.etiqueta };
    });
    persistir();
    pintarTambor();
    pintarListaCamaras();
    $("#txtAciertos").textContent = Pred.resumenAciertos(estado.cuenta).texto;
  }

  function pintarTambor() {
    var el = $("#tambor");
    el.innerHTML = "";
    var eje = document.createElement("div");
    eje.className = "eje";
    eje.setAttribute("aria-hidden", "true");
    el.appendChild(eje);
    estado.camaras.forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "camara s" + c.signo;
      b.style.setProperty("--ang", (i * 60) + "deg");
      b.title = c.texto + " (" + etiquetaSigno(c) + ")";
      var sg = document.createElement("b");
      sg.textContent = etiquetaSigno(c);
      var tx = document.createElement("span");
      tx.className = "txt";
      tx.textContent = c.texto;
      b.appendChild(sg);
      b.appendChild(tx);
      b.addEventListener("click", function () { disparar(i); });
      el.appendChild(b);
    });
    el.classList.remove("gira");
    void el.offsetWidth;
    el.classList.add("gira");
  }

  function etiquetaSigno(c) {
    if (c.signo === 1) return "+1 seguro";
    if (c.signo === -1) return "−1 descartado";
    return "0 dudoso";
  }

  function pintarListaCamaras() {
    var ol = $("#listaCamaras");
    ol.innerHTML = "";
    estado.camaras.forEach(function (c, i) {
      var li = document.createElement("li");
      var t = document.createElement("div");
      var sg = document.createElement("span");
      sg.className = "sg s" + c.signo;
      sg.textContent = etiquetaSigno(c);
      t.appendChild(sg);
      t.appendChild(document.createTextNode(" " + (i + 1) + ". " + c.texto + " · " + c.puntos + " puntos"));
      var p = document.createElement("p");
      p.className = "nota";
      p.textContent = "Respuesta lista: " + (c.instantanea ? c.respuesta : "(se calcula al disparar, para no dar una hora atrasada)");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "grande prim";
      btn.textContent = "Disparar esta recámara";
      btn.addEventListener("click", function () { disparar(i); document.getElementById("tabChat").click(); });
      li.appendChild(t);
      li.appendChild(p);
      li.appendChild(btn);
      ol.appendChild(li);
    });
  }

  function pintarRecuerdo() {
    $("#loQueRecuerdo").textContent = Mem.textoPanel(estado.cuenta);
  }

  function pintarChat() {
    var box = $("#chat");
    box.innerHTML = "";
    (estado.cuenta.conversacion || []).forEach(function (m) {
      var d = document.createElement("div");
      d.className = "msg " + (m.rol === "usuario" ? "usuario" : "oley");
      d.textContent = m.texto;
      if (m.enlace) {
        d.textContent = m.texto.split(m.enlace)[0] || m.texto;
        var a = document.createElement("a");
        a.href = m.enlace;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = m.enlace;
        d.appendChild(document.createElement("br"));
        d.appendChild(a);
      }
      box.appendChild(d);
    });
    box.scrollTop = box.scrollHeight;
    box.scrollIntoView({ block: "end", behavior: "smooth" });
  }

  function decir(rol, texto, persist, extra) {
    extra = extra || {};
    estado.cuenta.conversacion = estado.cuenta.conversacion || [];
    estado.cuenta.conversacion.push({ rol: rol, texto: texto, ts: Date.now(), enlace: extra.enlace || null, intent: extra.intent || null });
    if (estado.cuenta.conversacion.length > 500) estado.cuenta.conversacion = estado.cuenta.conversacion.slice(-500);
    if (persist !== false) persistir();
    pintarChat();
    pintarRecuerdo();
  }

  function refrescarTodo() {
    refrescarRecamara();
    pintarChat();
    pintarRecuerdo();
    if ($("#codigo") && !$("#codigo").value) {
      $("#codigo").value = estado.fuente;
      $("#datosTrina").value = "";
    }
  }

  function enviar(texto, origen) {
    texto = String(texto || "").trim();
    if (!texto || !estado.cuenta) return;
    var camarasAntes = estado.camaras.slice();
    decir("usuario", texto, false, {});
    var reg = Pred.registrarPeticion(estado.cuenta, texto, origen || "escrito", camarasAntes);
    var resp = Hab.responder(texto, estado.cuenta, { Trina: T, Mem: Mem });
    if (resp.instantanea === false) resp = Hab.responder(texto, estado.cuenta, { Trina: T, Mem: Mem });
    decir("oley", resp.mensaje, true, { enlace: resp.enlace, intent: resp.intent });
    refrescarRecamara();
    uso(origen === "disparo" ? "disparo" : "chat");
    publicarResultado({ peticion: texto, respuesta: resp.mensaje, evaluacion: reg.evaluacion, origen: origen || "escrito", enlace: resp.enlace });
    return resp;
  }

  function disparar(i) {
    var c = estado.camaras[i];
    if (!c) return;
    enviar(c.texto, "disparo");
  }

  function sembrar(lista) {
    if (!estado.cuenta || !lista || !lista.length) return;
    if ((estado.cuenta.historial || []).length) return; // no pisa conversaciones ya guardadas
    lista.forEach(function (t) {
      t = String(t || "").trim();
      if (!t) return;
      Pred.registrarPeticion(estado.cuenta, t, "semilla", []);
      estado.cuenta.conversacion = estado.cuenta.conversacion || [];
      estado.cuenta.conversacion.push({ rol: "usuario", texto: t, ts: Date.now(), origen: "semilla" });
      var r = Hab.responder(t, estado.cuenta, { Trina: T, Mem: Mem });
      estado.cuenta.conversacion.push({ rol: "oley", texto: r.mensaje, ts: Date.now(), enlace: r.enlace || null });
    });
    persistir();
  }

  function publicarResultado(extra) {
    extra = extra || {};
    var rec = {
      camaras: (estado.camaras || []).map(function (c) {
        return { texto: c.texto, intent: c.intent, puntos: c.puntos, signo: c.signo, etiqueta: c.etiqueta, respuesta: c.respuesta };
      }),
      historialSembrado: extra.historialSembrado || null,
      peticion: extra.peticion || null,
      respuesta: extra.respuesta || null,
      evaluacion: extra.evaluacion || null,
      aciertos: estado.cuenta ? Pred.resumenAciertos(estado.cuenta) : null,
      recuerdo: estado.cuenta ? Mem.resumen(estado.cuenta) : null,
      historial: estado.cuenta ? (estado.cuenta.historial || []).map(function (h) { return { texto: h.texto, intent: h.intent, origen: h.origen }; }) : []
    };
    rec.texto = Pred.textoPlano(rec);
    window.OLEY_RESULTADO = rec;
    var pre = $("#resultado");
    pre.textContent = rec.texto;
    pre.dataset.estado = "listo";
  }

  function pestana(id) {
    $$(".pestanas button").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-panel") === id ? "true" : "false"); });
    $$("main .panel").forEach(function (p) { p.hidden = p.id !== id; });
  }

  /* ---------------- eventos ---------------- */
  $("#formCrear").addEventListener("submit", function (ev) {
    ev.preventDefault();
    err("#errorCuenta");
    gestor.crear($("#nuevoNombre").value, $("#nuevoPin").value).then(function (c) {
      $("#nuevoNombre").value = "";
      $("#nuevoPin").value = "";
      abrirApp(c);
    }).catch(function (e) { err("#errorCuenta", e.message); });
  });
  $("#formEntrarPin").addEventListener("submit", function (ev) {
    ev.preventDefault();
    err("#errorCuenta");
    gestor.entrar(estado.pinId, $("#pinEntrar").value).then(function (c) {
      $("#formEntrarPin").hidden = true;
      $("#pinEntrar").value = "";
      abrirApp(c);
    }).catch(function (e) { err("#errorCuenta", e.message); });
  });
  $("#btnCancelarPin").addEventListener("click", function () { $("#formEntrarPin").hidden = true; estado.pinId = null; });
  $("#formChat").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var t = $("#pide").value;
    $("#pide").value = "";
    enviar(t, "escrito");
  });
  $("#btnNombre").addEventListener("click", function () {
    err("#errorAjuste");
    try {
      estado.cuenta = gestor.cambiarNombre(estado.cuenta.id, $("#editarNombre").value);
      $("#nombreActivo").textContent = estado.cuenta.nombre;
      pintarRecuerdo();
    } catch (e) { err("#errorAjuste", e.message); }
  });
  $("#btnPin").addEventListener("click", function () {
    err("#errorAjuste");
    gestor.ponerPin(estado.cuenta.id, $("#pinActual").value, $("#pinNuevo").value).then(function (c) {
      estado.cuenta = c;
      $("#pinActual").value = "";
      $("#pinNuevo").value = "";
      err("#errorAjuste");
    }).catch(function (e) { err("#errorAjuste", e.message); });
  });
  $("#btnSalir").addEventListener("click", function () {
    gestor.salir();
    estado.cuenta = null;
    estado.camaras = [];
    mostrarLogin();
  });
  $("#btnBorrarHistorial").addEventListener("click", function () {
    if (!confirm(AVISO_BORRAR)) return;
    estado.cuenta = gestor.borrarHistorial(estado.cuenta.id);
    refrescarTodo();
    decir("oley", "He borrado el historial de esta cuenta. La recámara está vacía y vuelvo a aprender desde cero. " + PRIV, true);
    publicarResultado({});
  });
  $("#btnBorrarCuenta").addEventListener("click", function () {
    if (!confirm("¿Borrar esta cuenta y todos sus datos de este aparato? No se puede deshacer.")) return;
    gestor.borrar(estado.cuenta.id);
    estado.cuenta = null;
    mostrarLogin();
  });
  $("#btnBorrarTodo").addEventListener("click", function () {
    if (!confirm("¿Borrar TODAS las cuentas de Oley en este aparato? No se puede deshacer.")) return;
    gestor.borrarTodas();
    estado.cuenta = null;
    mostrarLogin();
  });
  $$("#pestanasApp button").forEach(function (b) {
    b.addEventListener("click", function () { pestana(b.getAttribute("data-panel")); });
  });
  $("#btnCargarNucleo").addEventListener("click", function () {
    $("#codigo").value = estado.fuente;
  });
  $("#btnTrina").addEventListener("click", function () {
    try {
      var ent = T.parsearEntrada($("#datosTrina").value);
      var m = T.ejecutar_fuente($("#codigo").value, ent);
      $("#salidaTrina").textContent = m.error ? ("Error de TRINA: " + m.error) : (m.lineas && m.lineas.length ? m.lineas.join("\n") : "(sin salida)");
    } catch (e) {
      $("#salidaTrina").textContent = "Error de TRINA: " + (e.message || e);
    }
  });

  /* ---------------- parámetros de dirección (para Grok u otra IA) ---------------- */
  function params() {
    var q = new URLSearchParams(location.search);
    var out = {
      historial: q.get("historial"),
      pide: q.get("pide"),
      formato: q.get("formato"),
      cuenta: (q.get("cuenta") || "").trim()
    };
    return out;
  }

  function arrancar() {
    if ($("#cLocal")) $("#cLocal").textContent = String(usosLocal);
    cargarContadores();
    var p = params();
    if (p.formato === "texto") document.body.classList.add("solo-texto");

    var seguir = function (cuenta, sembrado) {
      abrirApp(cuenta);
      if (sembrado && sembrado.length) publicarResultado({ historialSembrado: sembrado });
      if (p.pide) enviar(p.pide, "escrito");
      else publicarResultado({ historialSembrado: sembrado || null });
    };

    if (p.historial || p.pide || p.cuenta) {
      var nombre = p.cuenta || "Grok";
      var lista = gestor.listar();
      var found = lista.filter(function (c) { return c.nombre.toLowerCase() === nombre.toLowerCase() && !c.tienePin; })[0];
      var go = function (c) {
        estado.cuenta = c;
        var semillas = p.historial ? p.historial.split("|").map(function (s) { return s.trim(); }).filter(Boolean) : [];
        sembrar(semillas);
        seguir(gestor.cargar(c.id) || estado.cuenta, semillas);
      };
      if (found) gestor.entrar(found.id, "").then(go).catch(function (e) { err("#errorCuenta", e.message); mostrarLogin(); });
      else gestor.crear(nombre, "").then(go).catch(function (e) {
        // si el nombre existe con PIN, no lo forzamos
        err("#errorCuenta", e.message);
        mostrarLogin();
      });
      return;
    }

    var ses = gestor.sesionAbierta();
    if (ses) abrirApp(ses);
    else mostrarLogin();
  }

  fetch("nucleo/recamara.trina").then(function (r) { return r.ok ? r.text() : ""; }).then(function (src) {
    if (src && src.indexOf("celda puntuar") >= 0) estado.fuente = src;
  }).catch(function () {}).then(arrancar);
})();
