/* Ol&e · Especial Inteligencia — interfaz.
   Idea de Ol&e y de la recámara: Pedro Sánchez Gómez.
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function () {
  "use strict";
  var CuentaAPI = window.OleyCuenta, Hab = window.OleyHab, Mem = window.OleyMem, Pred = window.OleyPred, Comp = window.OleyCompras, Apu = window.OleyApuestas, T = window.Trina;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var NA = "No disponible";
  var PRIV = "Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee.";
  var AVISO_BORRAR = "Este botón es opcional: Ol&e no borra nada por su cuenta.\n\nSi continúas, se vacía la recámara y Ol&e vuelve a aprender desde cero. También se borra el historial de conversaciones, lo que recuerdo de ti, las señales del modo compras, las marcas de apuestas y los aciertos. No se borra tu cuenta, el PIN, las notas ni los recordatorios.\n\n¿Borrar el historial?";

  /* ---------------- contadores: NUNCA envían el texto de la conversación ---------------- */
  var HOST_LIVE = "osnewspedrosg-glitch.github.io";
  var live = location.hostname === HOST_LIVE;
  var enviados = {};
  /* path y title son literales fijos (oley-uso-chat / oley-uso-disparo / oley-uso-compras / oley-uso-apuestas). No se concatena lo que escribe el usuario ni el nombre de un producto. */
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
    Promise.all([
      leerContador("oley-uso-chat").catch(function () { return null; }),
      leerContador("oley-uso-disparo").catch(function () { return null; }),
      leerContador("oley-uso-compras").catch(function () { return null; }),
      leerContador("oley-uso-apuestas").catch(function () { return null; })
    ]).then(function (v) { if (v[0] == null && v[1] == null && v[2] == null && v[3] == null) throw 0; $("#cUsos").textContent = ((v[0] || 0) + (v[1] || 0) + (v[2] || 0) + (v[3] || 0)).toLocaleString("es-ES"); })
      .catch(function () { $("#cUsos").textContent = NA; });
  }
  var usosLocal = 0;
  try { usosLocal = parseInt(localStorage.getItem("oley_usos"), 10) || 0; } catch (e) {}
  function uso(que) {
    if (que !== "chat" && que !== "disparo" && que !== "compras" && que !== "apuestas") return;
    usosLocal++;
    try { localStorage.setItem("oley_usos", String(usosLocal)); } catch (e) {}
    if ($("#cLocal")) $("#cLocal").textContent = String(usosLocal);
    gc("oley-uso-" + que, "Oley · uso " + que);
  }

  var gestor = new CuentaAPI.Cuenta();
  var estado = { cuenta: null, camaras: [], pinId: null, fuente: Pred.FUENTE_NUCLEO, fuenteCompras: Comp.FUENTE_COMPRAS, fuenteApuestas: Apu.FUENTE_APUESTAS, datosApuestas: null, predApuestas: null, predCompras: null, mirando: null, comprasUso: false, apuestasUso: false };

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
    pintarCompras();
    pintarApuestas();
    if ($("#codigo") && !$("#codigo").value) {
      $("#codigo").value = estado.fuente;
      $("#datosTrina").value = "";
    }
  }

  function etiquetaCompra(c) {
    if (c.signo === 1) return "+1 comprará";
    if (c.signo === -1) return "−1 no";
    return "0 duda";
  }

  function cerrarMirada() {
    if (!estado.mirando || !estado.cuenta) return;
    var segs = (Date.now() - estado.mirando.desde) / 1000;
    if (segs >= 1) Comp.sumarTiempo(estado.cuenta, estado.mirando.id, segs);
    estado.mirando = null;
    persistir();
  }

  function pintarCompras() {
    if (!estado.cuenta || !$("#catalogoCompras")) return;
    estado.predCompras = Comp.predecir(estado.cuenta, { Trina: T, fuente: estado.fuenteCompras });
    var pred = estado.predCompras;
    $("#txtAciertosCompras").textContent = pred.aciertos.texto;
    var porId = {};
    pred.items.forEach(function (it) { porId[it.id] = it; });
    var cat = $("#catalogoCompras");
    cat.innerHTML = "";
    Comp.PRODUCTOS.forEach(function (p) {
      var it = porId[p.id];
      var b = document.createElement("button");
      b.type = "button";
      b.className = "prod";
      b.setAttribute("data-id", p.id);
      var catEl = document.createElement("span"); catEl.className = "cat"; catEl.textContent = p.categoria;
      var nm = document.createElement("strong"); nm.textContent = p.nombre;
      var ej = document.createElement("span"); ej.className = "ej"; ej.textContent = "Datos de ejemplo · precio de ejemplo (no real)";
      var pr = document.createElement("span"); pr.className = "pred sg s" + (it ? it.signo : 0);
      pr.textContent = it ? (etiquetaCompra(it) + " · " + it.puntos + " pts") : "0 duda";
      b.appendChild(catEl); b.appendChild(nm); b.appendChild(ej); b.appendChild(pr);
      b.addEventListener("click", function () { abrirFicha(p.id); });
      cat.appendChild(b);
    });
    var tamb = $("#tamborCompras");
    tamb.innerHTML = "";
    var eje = document.createElement("div"); eje.className = "eje"; eje.setAttribute("aria-hidden", "true");
    tamb.appendChild(eje);
    pred.recamara.forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "camara s" + c.signo;
      b.style.setProperty("--ang", (i * 60) + "deg");
      b.title = c.nombre + " (" + etiquetaCompra(c) + ")";
      var sg = document.createElement("b"); sg.textContent = etiquetaCompra(c);
      var tx = document.createElement("span"); tx.className = "txt"; tx.textContent = c.nombre;
      b.appendChild(sg); b.appendChild(tx);
      b.addEventListener("click", function () { abrirFicha(c.id); });
      tamb.appendChild(b);
    });
    tamb.classList.remove("gira"); void tamb.offsetWidth; tamb.classList.add("gira");
    var pre = $("#precargaCompras");
    if (pred.precargada) {
      pre.textContent = "Precargada: " + pred.precargada.nombre + " · " + etiquetaCompra(pred.precargada) + " · " + pred.precargada.puntos + " puntos. Tócala para ver la ficha (sigue siendo un dato de ejemplo).";
    } else pre.textContent = "";
  }


  function etiquetaApu(it) {
    if (!it.confirmado) return "no confirmado";
    if (it.signo === 1) return "+1 gana";
    if (it.signo === -1) return "−1 pierde";
    return "0 empate";
  }

  function pintarApuestas() {
    if (!estado.datosApuestas || !$("#listaApuestas") || !estado.cuenta) return;
    var pred = Apu.predecir(estado.datosApuestas, { Trina: T, fuente: estado.fuenteApuestas });
    estado.predApuestas = pred;
    $("#datosApuestas").textContent = "Datos a " + pred.datos_a + " (" + pred.zona + "). Consultados el 30 nov 2026.";
    $("#modeloApuestas").textContent = pred.modelo;
    $("#txtAciertosApuestas").textContent = Apu.resumenAciertos(estado.cuenta).texto;
    var box = $("#listaApuestas");
    box.innerHTML = "";
    var marcas = Apu.estadoDe(estado.cuenta).marcas;
    pred.equipos.forEach(function (eq) {
      var tar = document.createElement("div");
      tar.className = "tarjeta";
      var h = document.createElement("h3");
      h.textContent = eq.nombre;
      tar.appendChild(h);
      var fo = pred.items.filter(function (it) { return it.equipoId === eq.id; })[0];
      if (fo) {
        var f = document.createElement("p");
        f.className = "nota";
        f.textContent = "Últimos 5: " + fo.forma.v + "V " + fo.forma.e + "E " + fo.forma.d + "D · goles " + fo.forma.gf + "-" + fo.forma.ga + " (dif. " + fo.forma.gd + ").";
        tar.appendChild(f);
      }
      (eq.ultimos || []).forEach(function (m) {
        var p = document.createElement("p");
        p.className = "tiny";
        var a = document.createElement("a");
        a.href = m.fuente; a.target = "_blank"; a.rel = "noopener";
        a.textContent = m.fuente_nombre;
        p.appendChild(document.createTextNode(m.fecha + " · " + m.local + " " + m.goles_local + "–" + m.goles_visitante + " " + m.visitante + " (" + m.competicion + "). Fuente: "));
        p.appendChild(a);
        p.appendChild(document.createTextNode(" · " + m.fuente));
        tar.appendChild(p);
      });
      pred.items.filter(function (it) { return it.equipoId === eq.id; }).forEach(function (it) {
        var card = document.createElement("div");
        card.className = "tarjeta-partido";
        card.setAttribute("data-id", it.id);
        var tit = document.createElement("p");
        var sg = document.createElement("span");
        sg.className = "sg s" + (it.confirmado ? it.signo : "0");
        sg.textContent = etiquetaApu(it) + (it.confirmado ? (" · confianza " + it.confianza) : "");
        tit.appendChild(sg);
        tit.appendChild(document.createTextNode(" · " + it.local + " – " + it.visitante));
        card.appendChild(tit);
        var det = document.createElement("p");
        det.className = "nota";
        var hora = it.hora === "no confirmado" ? "hora no confirmada" : (it.hora + " " + pred.zona);
        det.textContent = it.fecha + " · " + hora + " · " + it.competicion + " · " + (it.donde === "casa" ? "casa" : "fuera") + (it.lugar ? (" · " + it.lugar) : "") + (it.hora_nota ? (" · " + it.hora_nota) : "") + (it.confirmado ? (" · puntos del modelo " + it.puntos) : "");
        card.appendChild(det);
        var fu = document.createElement("p");
        fu.className = "fu";
        var la = document.createElement("a");
        la.href = it.fuente; la.target = "_blank"; la.rel = "noopener";
        la.textContent = it.fuente_nombre;
        fu.appendChild(document.createTextNode("Fuente: "));
        fu.appendChild(la);
        fu.appendChild(document.createTextNode(" · " + it.fuente));
        card.appendChild(fu);
        var acc = document.createElement("div");
        acc.className = "acciones";
        ["gana", "empate", "pierde"].forEach(function (r) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "grande" + (marcas[it.id] && marcas[it.id].resultado === r ? " prim" : " sec");
          b.textContent = r === "gana" ? "Ganó" : r === "empate" ? "Empató" : "Perdió";
          b.addEventListener("click", function () {
            Apu.marcar(estado.cuenta, it.id, r, it);
            persistir();
            if (!estado.apuestasUso) { estado.apuestasUso = true; uso("apuestas"); }
            pintarApuestas();
            publicarResultado({});
          });
          acc.appendChild(b);
        });
        card.appendChild(acc);
        if (marcas[it.id]) {
          var m = document.createElement("p");
          m.className = "nota";
          m.textContent = "Apuntaste: " + marcas[it.id].resultado + (marcas[it.id].acierto ? " · acierto" : " · no coincidió con la estimación");
          card.appendChild(m);
        }
        tar.appendChild(card);
      });
      box.appendChild(tar);
    });
  }

  function abrirFicha(id) {
    cerrarMirada();
    var p = Comp.producto(id);
    if (!p || !estado.cuenta) return;
    Comp.mirar(estado.cuenta, id);
    estado.mirando = { id: id, desde: Date.now() };
    if (!estado.comprasUso) { estado.comprasUso = true; uso("compras"); }
    persistir();
    pintarCompras();
    pintarApuestas();
    var it = null;
    estado.predCompras.items.forEach(function (x) { if (x.id === id) it = x; });
    var box = $("#fichaCompras");
    box.hidden = false;
    box.innerHTML = "";
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    box.appendChild(el("p", "ej", "Datos de ejemplo — no es una tienda real."));
    box.appendChild(el("p", "cat", p.categoria));
    box.appendChild(el("h3", "", p.nombre));
    box.appendChild(el("p", "nota", p.detalle));
    var precio = el("p", it && it.consultasPrecio ? "" : "precio-oculto", "Precio de ejemplo (no es un precio real): " + p.precioEjemplo);
    precio.id = "precioFicha";
    box.appendChild(precio);
    box.appendChild(el("p", "pred sg s" + (it ? it.signo : 0), it ? ("Predicción: " + etiquetaCompra(it) + " (" + it.puntos + " puntos)") : ""));
    box.appendChild(el("p", "tiny", "Vistas: " + (it ? it.vistas : 0) + " · tiempo mirando: " + (it ? it.segundos : 0) + " s · en lista: " + (it && it.enLista ? "sí" : "no")));
    var acc = el("div", "acciones");
    function btn(txt, cls, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "grande " + (cls || ""); b.textContent = txt; b.addEventListener("click", fn); acc.appendChild(b); }
    btn(it && it.consultasPrecio ? "Precio de ejemplo ya visto" : "Consultar precio de ejemplo", "prim", function () {
      Comp.consultarPrecio(estado.cuenta, id);
      persistir();
      abrirFicha(id);
    });
    btn(it && it.enLista ? "Quitar de la lista" : "Añadir a la lista", "", function () {
      Comp.ponerLista(estado.cuenta, id, !(it && it.enLista));
      persistir();
      abrirFicha(id);
    });
    btn("Lo compraría (ejemplo)", "prim", function () { marcarCompra(id, true); });
    btn("No lo compraría", "sec", function () { marcarCompra(id, false); });
    btn("Cerrar ficha", "sec", function () { cerrarMirada(); pintarCompras(); box.hidden = true; box.innerHTML = ""; publicarResultado({}); });
    box.appendChild(acc);
    var marca = el("p", "nota", "");
    if (it && it.comprado === true) marca.textContent = "Marcaste que lo comprarías (ejemplo).";
    if (it && it.comprado === false) marca.textContent = "Marcaste que no lo comprarías.";
    box.appendChild(marca);
    pestana("panelCompras");
    box.scrollIntoView({ block: "nearest", behavior: "smooth" });
    publicarResultado({});
  }

  function marcarCompra(id, si) {
    cerrarMirada();
    var pred = Comp.predecir(estado.cuenta, { Trina: T, fuente: estado.fuenteCompras });
    var r = Comp.marcar(estado.cuenta, id, si, pred);
    persistir();
    abrirFicha(id);
    var msg = document.createElement("p");
    msg.className = "nota";
    if (r.signo === 0) msg.textContent = "Queda apuntado. La predicción era 0 (duda), así que no cuenta ni como acierto ni como fallo.";
    else if (r.acierto) msg.textContent = "Acierto: tu marca coincide con la predicción (" + (r.signo === 1 ? "+1 comprará" : "−1 no") + ").";
    else msg.textContent = "No coincidió con la predicción (" + (r.signo === 1 ? "+1 comprará" : "−1 no") + "). Lo cuento con honestidad.";
    $("#fichaCompras").appendChild(msg);
    publicarResultado({});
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
    var prev = window.OLEY_RESULTADO || {};
    function tomar(k) {
      return Object.prototype.hasOwnProperty.call(extra, k) ? (extra[k] || null) : (prev[k] || null);
    }
    var rec = {
      camaras: (estado.camaras || []).map(function (c) {
        return { texto: c.texto, intent: c.intent, puntos: c.puntos, signo: c.signo, etiqueta: c.etiqueta, respuesta: c.respuesta };
      }),
      historialSembrado: tomar("historialSembrado"),
      peticion: tomar("peticion"),
      respuesta: tomar("respuesta"),
      evaluacion: tomar("evaluacion"),
      origen: tomar("origen"),
      enlace: tomar("enlace"),
      aciertos: estado.cuenta ? Pred.resumenAciertos(estado.cuenta) : null,
      recuerdo: estado.cuenta ? Mem.resumen(estado.cuenta) : null,
      historial: estado.cuenta ? (estado.cuenta.historial || []).map(function (h) { return { texto: h.texto, intent: h.intent, origen: h.origen }; }) : []
    };
    if (estado.cuenta && Comp) {
      rec.compras = Comp.predecir(estado.cuenta, { Trina: T, fuente: estado.fuenteCompras });
      rec.comprasSembrado = extra.comprasSembrado || null;
      rec.comprasTexto = Comp.textoBloque(rec.compras, rec.comprasSembrado);
    }
    if (estado.datosApuestas && Apu) {
      rec.apuestas = Apu.predecir(estado.datosApuestas, { Trina: T, fuente: estado.fuenteApuestas });
      rec.apuestasTexto = Apu.textoBloque(rec.apuestas, estado.cuenta);
    }
    rec.texto = Pred.textoPlano(rec);
    window.OLEY_RESULTADO = rec;
    var pre = $("#resultado");
    pre.textContent = rec.texto;
    pre.dataset.estado = "listo";
  }

  function pestana(id) {
    if (id !== "panelCompras") cerrarMirada();
    $$(".pestanas button").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-panel") === id ? "true" : "false"); });
    $$("main .panel").forEach(function (p) { p.hidden = p.id !== id; });
    if (id === "panelApuestas" && !estado.apuestasUso) { estado.apuestasUso = true; uso("apuestas"); }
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
    if (!confirm("¿Borrar TODAS las cuentas de Ol&e en este aparato? No se puede deshacer.")) return;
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
      cuenta: (q.get("cuenta") || "").trim(),
      compras: q.get("compras"),
      apuestas: q.get("apuestas")
    };
    return out;
  }

  function arrancar() {
    if ($("#cLocal")) $("#cLocal").textContent = String(usosLocal);
    cargarContadores();
    var p = params();
    if (p.formato === "texto") document.body.classList.add("solo-texto");

    var seguir = function (cuenta, sembrado, comprasSembrado) {
      abrirApp(cuenta);
      if (p.pide) enviar(p.pide, "escrito");
      publicarResultado({ historialSembrado: sembrado || null, comprasSembrado: comprasSembrado || null });
      if (p.apuestas && p.formato !== "texto") pestana("panelApuestas");
      else if (p.compras && p.formato !== "texto") pestana("panelCompras");
    };

    if (p.historial || p.pide || p.cuenta || p.compras || p.apuestas) {
      var nombre = p.cuenta || "Grok";
      var lista = gestor.listar();
      var found = lista.filter(function (c) { return c.nombre.toLowerCase() === nombre.toLowerCase() && !c.tienePin; })[0];
      var go = function (c) {
        estado.cuenta = c;
        var semillas = p.historial ? p.historial.split("|").map(function (s) { return s.trim(); }).filter(Boolean) : [];
        sembrar(semillas);
        var comprasSembrado = null;
        if (p.compras) {
          var sem = Comp.sembrar(estado.cuenta, p.compras);
          comprasSembrado = p.compras;
          persistir();
        }
        seguir(gestor.cargar(c.id) || estado.cuenta, semillas, comprasSembrado);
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

  Promise.all([
    fetch("nucleo/recamara.trina").then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; }),
    fetch("nucleo/compras.trina").then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; }),
    fetch("nucleo/apuestas.trina").then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; }),
    fetch("datos/apuestas-2026-11-30.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (srcs) {
    if (srcs[0] && srcs[0].indexOf("celda puntuar") >= 0) estado.fuente = srcs[0];
    if (srcs[1] && srcs[1].indexOf("celda puntuar") >= 0) estado.fuenteCompras = srcs[1];
    if (srcs[2] && srcs[2].indexOf("signo_partido") >= 0) estado.fuenteApuestas = srcs[2];
    if (srcs[3] && srcs[3].equipos) estado.datosApuestas = srcs[3];
  }).then(arrancar);
})();
