/* Lado Usuario de Llave Huella. Todo local, sin enviar datos reales. */
(function () {
  "use strict";
  var L = window.LlaveHuella;
  var perfil = L.leerJson(localStorage, L.CLAVE_PERFIL, null);
  var estado = Object.assign(L.estadoInicial(), L.leerJson(localStorage, L.CLAVE_ESTADO, {}));
  var otpClaro = "";
  var bancoOkAcceso = false;
  var bancoOkLlamada = false;
  var bus = L.abrirBus(onMensaje);
  var bancoVisto = 0;
  var temporizador;

  var $ = function (id) { return document.getElementById(id); };

  function guardarEstado() {
    L.escribirJson(localStorage, L.CLAVE_ESTADO, estado);
  }

  function marcarPaso(n) {
    var i;
    for (i = 1; i <= 5; i++) {
      var el = $("paso" + i);
      if (el) el.classList.toggle("on", i <= n);
    }
  }

  function pintarCuenta() {
    var t = [];
    if (L.estaBloqueado(estado)) {
      t.push("Cuenta en bloqueo temporal: espera " + L.segundosRestantes(estado.bloqueadoHasta) + " s.");
    } else {
      t.push("Intentos fallidos: " + (estado.intentosFallidos || 0) + " de " + L.MAX_INTENTOS + ".");
    }
    if (estado.servicioLimitado) t.push("El servicio aparece activo (vista de usuario).");
    $("estadoCuenta").textContent = t.join(" ");
  }

  function mostrarAltaOAcceso() {
    if (!perfil) {
      $("alta").hidden = false;
      $("acceso").hidden = true;
      $("privacidad").hidden = true;
      $("llamadaUsuario").hidden = true;
      var r = L.generarRespaldo();
      $("claveRespaldo").textContent = r;
    } else {
      $("alta").hidden = true;
      $("acceso").hidden = false;
      $("privacidad").hidden = false;
      pintarCuenta();
    }
  }

  $("formAlta").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var err = $("errorAlta");
    err.classList.add("oculto");
    var creado = L.crearPerfil(
      $("palabraBuena").value,
      $("palabraMala").value,
      $("claveRespaldo").textContent,
      L.generarIdDispositivo(),
      Date.now(),
      $("palabraBanco").value
    );
    if (!creado.ok) {
      err.textContent = creado.error;
      err.classList.remove("oculto");
      return;
    }
    perfil = creado.perfil;
    L.escribirJson(localStorage, L.CLAVE_PERFIL, perfil);
    estado = L.estadoInicial();
    guardarEstado();
    bus.enviar({ tipo: "alta", dispositivoId: perfil.dispositivoId });
    mostrarAltaOAcceso();
  });

  $("btnHuella1").addEventListener("click", function () {
    if (!perfil) return;
    otpClaro = L.generarOtp();
    estado = L.registrarOtp(estado, otpClaro);
    bancoOkAcceso = false;
    guardarEstado();
    $("btnHuella1").classList.add("hecha");
    $("notaOtp").hidden = false;
    $("otpVista").hidden = false;
    $("otpVista").textContent = otpClaro;
    marcarPaso(1);
    var hora = new Date();
    $("iaVista").textContent = "IA personal: dispositivo reconocido, hora " +
      hora.toLocaleTimeString("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit" }) +
      " (Europe/Madrid). Falta la segunda puerta.";
    $("btnHuella2").hidden = false;
    marcarPaso(2);
    bus.enviar({ tipo: "estado-huella", paso: 1 });
  });

  $("btnHuella2").addEventListener("click", function () {
    if (!estado.huella1) return;
    estado = L.marcarHuella2(estado);
    guardarEstado();
    $("btnHuella2").classList.add("hecha");
    $("iaVista").textContent = "IA personal: segunda huella recibida. Ahora el banco debe decir su palabra.";
    $("cajaBanco").hidden = false;
    marcarPaso(3);
    bus.enviar({ tipo: "estado-huella", paso: 2 });
  });

  $("btnPedirPalabra").addEventListener("click", function () {
    $("palabraOida").hidden = true;
    var v = $("veredictoBanco");
    v.className = "resultado oculto";
    v.textContent = "";
    bancoOkAcceso = false;
    $("formEntrada").hidden = true;
    bus.enviar({ tipo: "pide-palabra-banco", origen: "acceso", id: L.generarIdSolicitud() });
    $("iaVista").textContent = "Esperando a que el banco diga su palabra…";
  });

  function tratarPalabraBanco(msg) {
    var origen = msg.origen || "acceso";
    var ver = L.verificarPalabraBanco(perfil, msg.palabra);
    var cajaPalabra = origen === "llamada" ? $("palabraLlamada") : $("palabraOida");
    var cajaVer = origen === "llamada" ? $("veredictoLlamada") : $("veredictoBanco");
    if (origen === "llamada") $("llamadaUsuario").hidden = false;
    if (cajaPalabra) {
      cajaPalabra.hidden = false;
      cajaPalabra.textContent = "El banco ha dicho: «" + String(msg.palabra || "") + "»";
    }
    cajaVer.classList.remove("oculto");
    cajaVer.textContent = ver.motivo;
    if (ver.ok) {
      cajaVer.className = "resultado ok";
      if (origen === "llamada") {
        bancoOkLlamada = true;
      } else {
        bancoOkAcceso = true;
        $("formEntrada").hidden = false;
        marcarPaso(4);
      }
      bus.enviar({ tipo: "banco-ok", origen: origen });
    } else {
      cajaVer.className = "resultado mal";
      if (origen === "llamada") bancoOkLlamada = false;
      else {
        bancoOkAcceso = false;
        $("formEntrada").hidden = true;
        $("secreto").value = "";
      }
      bus.enviar({ tipo: "corte-impostor", origen: origen, motivo: L.AVISO_NO_ES_TU_BANCO });
    }
  }

  $("formEntrada").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!bancoOkAcceso) {
      var v = $("veredictoBanco");
      v.className = "resultado mal";
      v.textContent = L.AVISO_NO_ES_TU_BANCO;
      return;
    }
    var solicitud = {
      id: L.generarIdSolicitud(),
      origen: "usuario",
      dispositivoId: perfil.dispositivoId,
      huella1: !!estado.huella1,
      huella2: !!estado.huella2,
      otpHash: estado.otpHash,
      otpExpira: estado.otpExpira,
      otpUsado: !!estado.otpUsado,
      bancoVerificado: true,
      secreto: $("secreto").value,
      contextoHostil: $("contextoHostil").checked
    };
    bus.enviar({ tipo: "solicitud", solicitud: solicitud });
    $("secreto").value = "";
    marcarPaso(5);
  });

  function mostrarRespuesta(vista) {
    var caja = $("resultadoAcceso");
    var saldo = $("saldoVista");
    caja.classList.remove("oculto");
    saldo.classList.add("oculto");
    if (vista.resultado === "corte") {
      caja.className = "resultado mal";
      caja.textContent = vista.motivo;
      $("formEntrada").hidden = true;
      bancoOkAcceso = false;
      return;
    }
    if (vista.resultado === "abierto") {
      caja.className = "resultado ok";
      caja.textContent = vista.motivo;
      saldo.classList.remove("oculto");
      saldo.textContent = "Saldo: " + L.formatoSaldo(vista.saldo);
      otpClaro = "";
      $("otpVista").textContent = "";
      marcarPaso(5);
      return;
    }
    caja.className = "resultado mal";
    caja.textContent = vista.motivo;
  }

  function onMensaje(msg) {
    if (!msg || !msg.tipo) return;
    if (msg.tipo === "presencia" && msg.lado === "banco") {
      bancoVisto = Date.now();
      pintarPresencia();
    }
    if (msg.tipo === "palabra-banco") tratarPalabraBanco(msg);
    if (msg.tipo === "respuesta") {
      estado = Object.assign(L.estadoInicial(), L.leerJson(localStorage, L.CLAVE_ESTADO, estado));
      pintarCuenta();
      mostrarRespuesta(msg.vista || L.respuestaParaUsuario(msg.resolucion || {}));
    }
    if (msg.tipo === "llamada-respuesta") {
      $("llamadaUsuario").hidden = false;
      estado = Object.assign(L.estadoInicial(), L.leerJson(localStorage, L.CLAVE_ESTADO, estado));
      pintarCuenta();
      var caja = $("resultadoLlamadaUser");
      var vista = msg.vista || L.respuestaLlamadaParaUsuario(msg.resolucion || {});
      caja.classList.remove("oculto");
      if (vista.resultado === "corte") {
        caja.className = "resultado mal";
        caja.textContent = vista.motivo;
      } else if (vista.resultado === "restablecido") {
        caja.className = "resultado ok";
        caja.textContent = vista.motivo;
      } else {
        caja.className = "resultado mal";
        caja.textContent = vista.motivo;
      }
    }
    if (msg.tipo === "estado-sync") {
      estado = Object.assign(L.estadoInicial(), L.leerJson(localStorage, L.CLAVE_ESTADO, estado));
      pintarCuenta();
    }
  }

  function pintarPresencia() {
    var on = Date.now() - bancoVisto < L.PRESENCIA_MS;
    $("puntoBanco").className = "punto " + (on ? "on" : "off");
    $("txtBanco").textContent = on
      ? "Banco conectado en vivo."
      : "Banco: no conectado. Ábrelo en otra pestaña de este mismo navegador.";
  }

  $("btnBorrar").addEventListener("click", function () {
    if (!confirm("¿Borrar el alta, las palabras y el registro de este navegador?")) return;
    localStorage.removeItem(L.CLAVE_PERFIL);
    localStorage.removeItem(L.CLAVE_ESTADO);
    localStorage.removeItem(L.CLAVE_REGISTRO);
    localStorage.removeItem(L.CLAVE_BUS);
    perfil = null;
    estado = L.estadoInicial();
    bancoOkAcceso = false;
    location.reload();
  });

  function latido() {
    bus.enviar({ tipo: "presencia", lado: "usuario" });
    estado = Object.assign(estado, L.leerJson(localStorage, L.CLAVE_ESTADO, {}));
    if (perfil) pintarCuenta();
    pintarPresencia();
  }

  mostrarAltaOAcceso();
  latido();
  temporizador = setInterval(latido, 3000);
  window.addEventListener("beforeunload", function () {
    clearInterval(temporizador);
    bus.cerrar();
  });
})();
