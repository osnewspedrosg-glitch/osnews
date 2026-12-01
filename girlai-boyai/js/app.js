/* GirlAI / BoyAI — interfaz compartida. tipo = "girlai" | "boyai" en body[data-tipo]. */
(function () {
  "use strict";

  var Cuentas = window.AmoraCuentas;
  var Chat = window.AmoraChat;
  var Emo = window.AmoraEmocion;
  var Rueda = window.AmoraRueda;
  var Conexion = window.AmoraConexion;

  var tipoApp = (document.body.getAttribute("data-tipo") || "girlai").toLowerCase();
  if (tipoApp !== "boyai") tipoApp = "girlai";
  var nombreApp = tipoApp === "boyai" ? "BoyAI" : "GirlAI";
  var vozGenero = tipoApp === "boyai" ? "male" : "female";
  var USOS_KEY = "osnews-" + tipoApp + "_usos";
  var NA = "No disponible";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var cuenta = null;
  var usosLocal = 0;
  var audioUnlocked = false;
  var queuedSpeak = null;
  var live = location.hostname === "osnewspedrosg-glitch.github.io";

  try { usosLocal = parseInt(localStorage.getItem(USOS_KEY), 10) || 0; } catch (e) {}
  function sumarUso() {
    usosLocal += 1;
    try { localStorage.setItem(USOS_KEY, String(usosLocal)); } catch (e) {}
    var el = $("#cLocal");
    if (el) el.textContent = String(usosLocal);
  }
  if ($("#cLocal")) $("#cLocal").textContent = String(usosLocal);

  function leerContador(path) {
    return fetch("https://osnews-may.goatcounter.com/counter/" + encodeURIComponent(path) + ".json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        return (j && typeof j.count === "number") ? j.count : (j && j.count) ? Number(String(j.count).replace(/\D/g, "")) || 0 : 0;
      });
  }

  function cargarContadores() {
    if (!live) {
      if ($("#cVisitas")) $("#cVisitas").textContent = NA;
      if ($("#cUsos")) $("#cUsos").textContent = NA;
      return;
    }
    if ($("#cVisitas")) {
      leerContador(location.pathname).then(function (n) {
        $("#cVisitas").textContent = n.toLocaleString("es-ES");
      }).catch(function () { $("#cVisitas").textContent = NA; });
    }
    if ($("#cUsos")) {
      leerContador(tipoApp + "-uso").then(function (n) {
        $("#cUsos").textContent = n.toLocaleString("es-ES");
      }).catch(function () { $("#cUsos").textContent = NA; });
    }
  }

  function pintarSectores() {
    var g = $("#sectores");
    if (!g || !Rueda) return;
    g.innerHTML = "";
    Rueda.sectores(Emo.EMOS).forEach(function (s) {
      var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", s.d);
      p.setAttribute("fill", s.color);
      p.setAttribute("stroke", "rgba(40,20,20,.25)");
      p.setAttribute("stroke-width", "1");
      g.appendChild(p);
      var tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
      tx.setAttribute("x", s.labelX.toFixed(1));
      tx.setAttribute("y", s.labelY.toFixed(1));
      tx.setAttribute("text-anchor", "middle");
      tx.setAttribute("dominant-baseline", "middle");
      tx.setAttribute("font-size", "9");
      tx.setAttribute("font-weight", "700");
      tx.setAttribute("font-family", "system-ui,sans-serif");
      tx.setAttribute("fill", "#2a1d12");
      tx.textContent = s.nombre;
      g.appendChild(tx);
    });
  }

  function actualizarRueda(idTu, idIa) {
    if (!cuenta) return;
    var geo = Rueda.geometria(Emo.EMOS, idTu || "anticipacion", idIa || "confianza");
    $("#marcaTu").setAttribute("cx", geo.tu.x.toFixed(2));
    $("#marcaTu").setAttribute("cy", geo.tu.y.toFixed(2));
    $("#etiqTu").setAttribute("x", geo.tu.x.toFixed(2));
    $("#etiqTu").setAttribute("y", (geo.tu.y + 3).toFixed(2));
    $("#marcaIa").setAttribute("cx", geo.ia.x.toFixed(2));
    $("#marcaIa").setAttribute("cy", geo.ia.y.toFixed(2));
    $("#etiqIa").setAttribute("x", geo.ia.x.toFixed(2));
    $("#etiqIa").setAttribute("y", (geo.ia.y + 3).toFixed(2));
    var ln = $("#lineaReciprocidad");
    ln.setAttribute("x1", geo.linea.x1.toFixed(2));
    ln.setAttribute("y1", geo.linea.y1.toFixed(2));
    ln.setAttribute("x2", geo.linea.x2.toFixed(2));
    ln.setAttribute("y2", geo.linea.y2.toFixed(2));
  }

  function pintarHistorial(el, lista) {
    if (!el) return;
    el.innerHTML = "";
    (lista || []).slice().reverse().forEach(function (h) {
      var li = document.createElement("li");
      li.textContent = h.etiqueta || h.id;
      el.appendChild(li);
    });
  }

  function metro() {
    if (!cuenta) return;
    if (!cuenta.t0 && cuenta.U > 0) cuenta.t0 = Date.now();
    var t = cuenta.t0 ? Conexion.minutos(Date.now() - cuenta.t0) : 0;
    var c = Conexion.calcular(cuenta.U, t);
    var v = Conexion.vinculo(cuenta.U, t, cuenta.gestos, (cuenta.recuerdos || []).length);
    $("#valU").textContent = String(c.U);
    $("#valT").textContent = Conexion.formatearT(c.t);
    $("#valC").textContent = Conexion.formatearC(c.C);
    $("#explicaC").textContent = c.explicacion;
    var pc = c.C == null ? 8 : Math.max(2, Math.min(100, 100 * (c.C / (c.C + 4))));
    if (c.U === 0) pc = 0;
    $("#barraC").style.width = pc + "%";
    $("#valVinculo").textContent = v.valor + " · " + v.etiqueta;
    $("#barraVinculo").style.width = v.valor + "%";
    $("#barraVinculo").parentElement.setAttribute("aria-valuenow", String(v.valor));
  }

  function setAnimo(id) {
    var caja = $("#avatarCaja");
    var animo = Emo.sectorRueda(id);
    caja.setAttribute("data-animo", animo);
    caja.className = "idle animo-" + animo;
    var nombre = cuenta && cuenta.botNombre ? cuenta.botNombre : nombreApp;
    $("#estadoIa").textContent = nombre + " expresa " + (Emo.nombreDe(animo) || animo);
  }

  function burbuja(rol, texto, extra) {
    var div = document.createElement("div");
    div.className = "msg " + rol;
    var p = document.createElement("p");
    p.textContent = texto;
    div.appendChild(p);
    if (extra) {
      var s = document.createElement("p");
      s.className = "msg-meta";
      s.textContent = extra;
      div.appendChild(s);
    }
    $("#chat").appendChild(div);
    $("#chat").scrollTop = $("#chat").scrollHeight;
  }

  function persistir() {
    if (!cuenta) return;
    try { Cuentas.guardarCuenta(cuenta); } catch (e) {}
  }

  function aplicarRespuesta(resp, textoUsuario, gesto) {
    if (textoUsuario) {
      cuenta.mensajes.push({ rol: "usuario", texto: textoUsuario, t: Date.now() });
      cuenta.U = (cuenta.U || 0) + 1;
      if (!cuenta.t0) cuenta.t0 = Date.now();
    }
    if (gesto) {
      cuenta.gestos = cuenta.gestos || { saludar: 0, gracias: 0, bueno: 0 };
      cuenta.gestos[gesto] = (cuenta.gestos[gesto] || 0) + 1;
      cuenta.U = (cuenta.U || 0) + 1;
      if (!cuenta.t0) cuenta.t0 = Date.now();
    }
    if (resp.recuerdosNuevos && resp.recuerdosNuevos.length) {
      cuenta.recuerdos = Chat.fusionarRecuerdos(cuenta.recuerdos, resp.recuerdosNuevos);
      pintarRecuerdos();
    }
    cuenta.histTu = (cuenta.histTu || []).concat([{ id: resp.usuario.sector || resp.usuario.id, etiqueta: resp.usuario.etiqueta, t: Date.now() }]).slice(-20);
    cuenta.histIa = (cuenta.histIa || []).concat([{ id: resp.ia.id, etiqueta: resp.ia.etiqueta, t: Date.now() }]).slice(-20);
    cuenta.mensajes.push({ rol: "ia", texto: resp.text, t: Date.now() });
    burbuja("ia", resp.text, resp.ia.aviso);
    setAnimo(resp.ia.id);
    actualizarRueda(resp.usuario.sector, resp.ia.id);
    var rs = $("#ruedaEstado");
    rs.textContent = "Tú: " + resp.usuario.etiqueta + ". " + (cuenta.botNombre || nombreApp) + ": " + resp.ia.etiqueta + " (" + resp.ia.aviso + ").";
    pintarHistorial($("#histTu"), cuenta.histTu);
    pintarHistorial($("#histIa"), cuenta.histIa);
    metro();
    persistir();
    if (cuenta.voz) hablar(resp.text);
  }

  function enviar(texto, gesto) {
    if (!cuenta) return;
    texto = String(texto || "").trim();
    if (!gesto && !texto) return;
    if (texto) burbuja("tu", texto);
    var resp = Chat.responder(texto || (gesto === "saludar" ? "hola" : gesto === "gracias" ? "gracias" : "quiero contar algo bueno"), cuenta, gesto || null);
    aplicarRespuesta(resp, gesto ? "" : texto, gesto || null);
  }

  function pintarRecuerdos() {
    var ul = $("#listaRecuerdos");
    if (!ul) return;
    ul.innerHTML = "";
    (cuenta.recuerdos || []).forEach(function (r) {
      var li = document.createElement("li");
      li.textContent = r.clave + ": " + r.valor;
      ul.appendChild(li);
    });
    if (!(cuenta.recuerdos || []).length) {
      var vacio = document.createElement("li");
      vacio.textContent = "Aún no hay recuerdos. Si me cuentas algo de ti, lo guardo solo en tu cuenta de este aparato.";
      ul.appendChild(vacio);
    }
  }

  function pintarChat() {
    $("#chat").innerHTML = "";
    (cuenta.mensajes || []).forEach(function (m) {
      burbuja(m.rol === "usuario" || m.rol === "tu" ? "tu" : "ia", m.texto, m.rol === "ia" ? Emo.AVISO_SIM : "");
    });
    if (!(cuenta.mensajes || []).length) {
      burbuja("ia", "Hola, " + (cuenta.apodo || cuenta.nombreUsuario) + ". Soy " + cuenta.botNombre + ", tu compañia de " + nombreApp + ". Puedes escribirme, cuidarme con un gesto o contarme algo de ti. Todo se queda en este aparato. No soy una persona: mis emociones son simuladas y no sustituyo las relaciones humanas.", Emo.AVISO_SIM);
    }
  }

  /* Voz */
  function unlockAudio() {
    audioUnlocked = true;
    if (queuedSpeak) { var fn = queuedSpeak; queuedSpeak = null; fn(); }
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, unlockAudio, { passive: true });
  });

  function pickSpokenVoice(lang) {
    if (!window.speechSynthesis) return null;
    var vs = speechSynthesis.getVoices() || [];
    var want = (lang || "es-ES").toLowerCase().replace("_", "-");
    var pref = want.slice(0, 2);
    var best = null, bestS = -1;
    var fem = /female|mujer|femenin|google español|microsoft helena|microsoft sabina|microsoft laura|monica|mónica|lucia|lucía|paulina|conchita|lola|marisol|elena|soledad|sabina|helena|ines|inés|zira|susan|samantha|moira|victoria|kate|google español de/;
    var masc = /male|hombre|masculin|jorge|pablo|diego|juan|enrique|antonio|david|daniel|microsoft pablo|microsoft alvaro|álvaro|alvaro|google español 2/;
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i], n = (v.name || "").toLowerCase(), l = (v.lang || "").toLowerCase().replace("_", "-"), s = 0;
      if (l === want) s += 50;
      else if (l.indexOf(pref) === 0) s += 30;
      else s -= 8;
      if (vozGenero === "female") {
        if (fem.test(n)) s += 25;
        if (masc.test(n)) s -= 20;
      } else {
        if (masc.test(n)) s += 25;
        if (fem.test(n)) s -= 20;
      }
      if (s > bestS) { bestS = s; best = v; }
    }
    return best;
  }
  if (window.speechSynthesis && speechSynthesis.getVoices) {
    try {
      speechSynthesis.getVoices();
      if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", function () {});
    } catch (e) {}
  }

  function hablar(texto) {
    if (!cuenta || !cuenta.voz || !window.speechSynthesis) return;
    var clean = String(texto || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    var run = function () {
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(clean);
        u.lang = "es-ES";
        u.rate = 0.98;
        var v = pickSpokenVoice("es-ES");
        if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
        speechSynthesis.speak(u);
      } catch (e) {}
    };
    if (!audioUnlocked) { queuedSpeak = run; return; }
    run();
  }

  function notaVoz() {
    var el = $("#notaVoz");
    if (!el) return;
    var ok = !!window.speechSynthesis;
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var partes = [];
    var g = vozGenero === "boyai" || vozGenero === "male" ? "masculina" : "femenina";
    if (!ok) partes.push("Este navegador no ofrece voz hablada (Web Speech). En el Samsung A16 o en la tablet suele estar, si el sistema tiene voces en español.");
    else partes.push("La voz usa la API de este navegador. Si hay una voz " + g + " en español, " + nombreApp + " la elige.");
    if (!SR) partes.push("El micrófono no está disponible en este navegador.");
    else partes.push("El micrófono es opcional y pide permiso. Hace falta una conexión segura (https).");
    el.textContent = partes.join(" ");
  }

  function setVozBtn() {
    var b = $("#btnVoz");
    if (!b) return;
    var ok = !!window.speechSynthesis;
    b.disabled = !ok;
    var on = cuenta && cuenta.voz && ok;
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.textContent = on ? "🔊" : "🔈";
  }

  /* Cuentas UI */
  function irAcompanante(tipo) {
    if (tipo === tipoApp) return;
    var dest = tipo === "boyai" ? "../boyai/" : "../girlai/";
    location.href = dest;
  }

  function pintarListaCuentas() {
    var ul = $("#listaCuentas");
    if (!ul) return;
    ul.innerHTML = "";
    var lista = Cuentas.listar();
    if (!lista.length) {
      var vacio = document.createElement("li");
      vacio.className = "cuenta-vacia";
      vacio.textContent = "Aún no hay cuentas en este aparato. Crea la tuya: es gratis y se queda aquí.";
      ul.appendChild(vacio);
      return;
    }
    lista.forEach(function (r) {
      var li = document.createElement("li");
      li.className = "cuenta-item" + (r.tipo !== tipoApp ? " otra" : "");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cuenta-abrir";
      btn.textContent = r.apodo + " · " + r.botNombre + " (" + (r.tipo === "boyai" ? "BoyAI" : "GirlAI") + (r.tienePin ? ", PIN local" : "") + ")";
      btn.addEventListener("click", function () {
        if (r.tipo !== tipoApp) {
          try { Cuentas.activar(r.id); } catch (e) {}
          irAcompanante(r.tipo);
          return;
        }
        if (r.tienePin && !Cuentas.estaDesbloqueada(r.id)) {
          abrirPin(r.id);
          return;
        }
        try {
          cuenta = Cuentas.activar(r.id);
          entrarApp();
        } catch (e) {
          alert(e.message);
        }
      });
      li.appendChild(btn);
      ul.appendChild(li);
    });
  }

  function mostrarCuentas() {
    $("#pantallaCuentas").hidden = false;
    $("#appPrincipal").hidden = true;
    pintarListaCuentas();
  }

  function entrarApp() {
    if (!cuenta || cuenta.bloqueada) {
      mostrarCuentas();
      return;
    }
    if (cuenta.tipo && cuenta.tipo !== tipoApp) {
      irAcompanante(cuenta.tipo);
      return;
    }
    $("#pantallaCuentas").hidden = true;
    $("#appPrincipal").hidden = false;
    $("#nombreUsuarioVista").textContent = cuenta.apodo || cuenta.nombreUsuario;
    $("#nombreBotVista").textContent = cuenta.botNombre;
    $("#tituloBot").textContent = cuenta.botNombre + " · " + nombreApp;
    pintarChat();
    pintarRecuerdos();
    pintarHistorial($("#histTu"), cuenta.histTu);
    pintarHistorial($("#histIa"), cuenta.histIa);
    var lastU = (cuenta.histTu || [])[cuenta.histTu.length - 1];
    var lastI = (cuenta.histIa || [])[cuenta.histIa.length - 1];
    actualizarRueda(lastU ? lastU.id : "anticipacion", lastI ? lastI.id : "confianza");
    setAnimo(lastI ? lastI.id : "confianza");
    metro();
    setVozBtn();
    notaVoz();
  }

  function abrirPin(id) {
    var dlg = $("#dlgPin");
    $("#pinCuentaId").value = id;
    $("#pinValor").value = "";
    $("#pinError").textContent = "";
    if (dlg.showModal) dlg.showModal();
    else dlg.setAttribute("open", "");
  }

  function edadOK() {
    return Cuentas.mayorEdadAceptada();
  }

  function mostrarEdad() {
    var dlg = $("#dlgEdad");
    if (dlg.showModal) dlg.showModal();
    else dlg.setAttribute("open", "");
  }

  function iniciarFlujos() {
    pintarSectores();
    cargarContadores();
    notaVoz();

    $("#btnAceptarEdad").addEventListener("click", function () {
      Cuentas.aceptarMayorEdad();
      var dlg = $("#dlgEdad");
      if (dlg.close) dlg.close();
      else dlg.removeAttribute("open");
    });

    $("#formCrear").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var fd = new FormData($("#formCrear"));
      try {
        var tipoElegido = Cuentas.normalizarTipo(fd.get("tipo") || tipoApp);
        cuenta = Cuentas.crear({
          nombreUsuario: fd.get("nombreUsuario"),
          apodo: fd.get("apodo"),
          pin: fd.get("pin"),
          botNombre: fd.get("botNombre"),
          personalidad: fd.get("personalidad"),
          tipo: tipoElegido
        });
        sumarUso();
        if (tipoElegido !== tipoApp) {
          irAcompanante(tipoElegido);
          return;
        }
        entrarApp();
      } catch (e) {
        $("#crearError").textContent = e.message;
      }
    });

    $("#formPin").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var id = $("#pinCuentaId").value;
      try {
        cuenta = Cuentas.activar(id, $("#pinValor").value);
        var dlg = $("#dlgPin");
        if (dlg.close) dlg.close();
        else dlg.removeAttribute("open");
        if (cuenta.tipo && cuenta.tipo !== tipoApp) {
          irAcompanante(cuenta.tipo);
          return;
        }
        entrarApp();
      } catch (e) {
        $("#pinError").textContent = e.message;
      }
    });

    $("#formChat").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var t = $("#entrada").value;
      $("#entrada").value = "";
      enviar(t);
    });

    $all("[data-gesto]").forEach(function (b) {
      b.addEventListener("click", function () { enviar("", b.getAttribute("data-gesto")); });
    });

    $("#btnVoz").addEventListener("click", function () {
      if (!cuenta) return;
      cuenta.voz = !cuenta.voz;
      if (!cuenta.voz && window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
      setVozBtn();
      persistir();
    });

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var btnMic = $("#btnMic");
    if (!SR) btnMic.hidden = true;
    else {
      btnMic.hidden = false;
      var rec = null;
      btnMic.addEventListener("click", function () {
        if (rec) { try { rec.stop(); } catch (e) {} rec = null; return; }
        rec = new SR();
        rec.lang = "es-ES";
        rec.onresult = function (e) {
          var t = (e.results[0] && e.results[0][0] && e.results[0][0].transcript) || "";
          if (t) { $("#entrada").value = t; enviar(t); }
        };
        rec.onend = function () { rec = null; };
        try { rec.start(); } catch (e) {}
      });
    }

    $("#btnCambiarCuenta").addEventListener("click", function () {
      cuenta = null;
      mostrarCuentas();
    });

    $("#btnBorrarMemoria").addEventListener("click", function () {
      if (!cuenta) return;
      if (!confirm("¿Borrar la memoria de esta cuenta (charla, recuerdos y vínculo) en este aparato? La cuenta no se elimina.")) return;
      cuenta = Cuentas.borrarMemoria(cuenta.id);
      if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
      $("#estadoMemoria").textContent = "Memoria de esta cuenta borrada en este aparato.";
      pintarChat();
      pintarRecuerdos();
      pintarHistorial($("#histTu"), []);
      pintarHistorial($("#histIa"), []);
      actualizarRueda("anticipacion", "confianza");
      setAnimo("confianza");
      metro();
    });

    $("#btnExportar").addEventListener("click", function () {
      if (!cuenta) return;
      try {
        var json = Cuentas.exportar(cuenta.id);
        var blob = new Blob([json], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "cuenta-" + (cuenta.apodo || "amorai") + ".json";
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        $("#estadoMemoria").textContent = "Archivo de tu cuenta listo. Viaja solo si tú lo envías.";
      } catch (e) {
        $("#estadoMemoria").textContent = e.message;
      }
    });

    $("#btnImportar").addEventListener("click", function () { $("#inputImportar").click(); });
    $("#inputImportar").addEventListener("change", function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var c = Cuentas.importar(String(reader.result || ""));
          if (c.tipo && c.tipo !== tipoApp) {
            irAcompanante(c.tipo);
            return;
          }
          if (c.pinHash && !Cuentas.estaDesbloqueada(c.id)) {
            mostrarCuentas();
            abrirPin(c.id);
            return;
          }
          cuenta = Cuentas.activar(c.id);
          entrarApp();
        } catch (e) {
          alert(e.message);
        }
      };
      reader.readAsText(f, "utf-8");
      this.value = "";
    });

    $("#btnBorrarCuenta").addEventListener("click", function () {
      if (!cuenta) return;
      if (!confirm("¿Borrar por completo esta cuenta y su bot personalizado de este aparato? No se puede deshacer, salvo que hayas exportado una copia.")) return;
      var pin = cuenta.pinHash ? prompt("Si pusiste un PIN local, escríbelo para confirmar. Si esta sesión ya está desbloqueada, puedes dejarlo en blanco.") : "";
      try {
        Cuentas.borrarCuenta(cuenta.id, { confirmacion: true, pin: pin });
        cuenta = null;
        $("#estadoMemoria").textContent = "Cuenta borrada de este aparato.";
        mostrarCuentas();
      } catch (e) {
        $("#estadoMemoria").textContent = e.message;
      }
    });

    setInterval(function () { if (cuenta && !$("#appPrincipal").hidden) metro(); }, 5000);

    var deferred = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferred = e;
      $("#btnInstalar").hidden = false;
    });
    $("#btnInstalar").addEventListener("click", function () {
      if (!deferred) return;
      deferred.prompt();
      deferred = null;
      $("#btnInstalar").hidden = true;
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }

    if (!edadOK()) mostrarEdad();
    var act = Cuentas.activa();
    if (act && !act.bloqueada && act.tipo === tipoApp) {
      cuenta = act;
      entrarApp();
    } else if (act && act.bloqueada && act.resumen && act.resumen.tipo === tipoApp) {
      mostrarCuentas();
      abrirPin(act.resumen.id);
    } else {
      mostrarCuentas();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarFlujos);
  else iniciarFlujos();
})();
