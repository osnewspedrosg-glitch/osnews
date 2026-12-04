/* Lado Banco / Bot de Llave Huella. Todo local, sin enviar datos reales. */
(function () {
  "use strict";
  var L = window.LlaveHuella;
  var perfil = L.leerJson(localStorage, L.CLAVE_PERFIL, null);
  var estado = Object.assign(L.estadoInicial(), L.leerJson(localStorage, L.CLAVE_ESTADO, {}));
  var registro = L.leerJson(localStorage, L.CLAVE_REGISTRO, []);
  var bus = L.abrirBus(onMensaje);
  var usuarioVisto = 0;
  var llamadaAbierta = false;
  var llamadaConfirmada = false;
  var temporizador;
  var $ = function (id) { return document.getElementById(id); };

  function recargarPerfil() {
    perfil = L.leerJson(localStorage, L.CLAVE_PERFIL, null);
    estado = Object.assign(L.estadoInicial(), L.leerJson(localStorage, L.CLAVE_ESTADO, estado));
    registro = L.leerJson(localStorage, L.CLAVE_REGISTRO, registro);
  }

  function guardar() {
    L.escribirJson(localStorage, L.CLAVE_ESTADO, estado);
    L.escribirJson(localStorage, L.CLAVE_REGISTRO, registro);
  }

  function esImpostor() {
    return $("modoImpostor").checked;
  }

  function decir(origen) {
    recargarPerfil();
    var palabra = L.decirPalabraBanco(perfil, esImpostor());
    var texto;
    if (!perfil) texto = "No hay un alta en este navegador. Abre Usuario y crea el acceso primero.";
    else if (esImpostor()) texto = "Palabra dicha (impostor): «" + palabra + "»";
    else texto = "Palabra clave del banco: «" + palabra + "»";
    if (origen === "llamada") $("palabraEnLlamada").textContent = texto;
    else $("palabraDicha").textContent = texto;
    bus.enviar({
      tipo: "palabra-banco",
      origen: origen || "acceso",
      palabra: palabra,
      impostor: esImpostor(),
      id: L.generarIdSolicitud()
    });
    $("estadoAuth").textContent = perfil
      ? "Palabra enviada a la web de Usuario. Esperamos su comprobación."
      : "Sin alta: el usuario no puede reconocernos.";
  }

  $("btnDecirPalabra").addEventListener("click", function () {
    decir("acceso");
  });

  $("btnIniciarLlamada").addEventListener("click", function () {
    recargarPerfil();
    llamadaAbierta = true;
    llamadaConfirmada = false;
    $("panelLlamada").classList.remove("oculto");
    $("formLlamada").hidden = true;
    $("corteLlamada").classList.add("oculto");
    $("resultadoLlamada").classList.add("oculto");
    $("esperaConfirmacion").textContent = "Esperando a que la web de Usuario compruebe la palabra…";
    $("dni").value = L.DNI_EJEMPLO;
    $("nombre").value = L.NOMBRE_EJEMPLO;
    $("palabraLlamada").value = "";
    decir("llamada");
  });

  function confirmarLlamada(ok, motivo) {
    if (!llamadaAbierta) return;
    if (ok) {
      llamadaConfirmada = true;
      $("formLlamada").hidden = false;
      $("corteLlamada").classList.add("oculto");
      $("esperaConfirmacion").textContent = "El usuario ha reconocido al banco. Ahora puede indicar el DNI y el nombre de ejemplo y su palabra.";
    } else {
      llamadaConfirmada = false;
      $("formLlamada").hidden = true;
      $("palabraLlamada").value = "";
      $("corteLlamada").classList.remove("oculto");
      $("corteLlamada").textContent = motivo || L.AVISO_NO_ES_TU_BANCO;
      $("esperaConfirmacion").textContent = "La llamada se ha cortado. No se recogen DNI, nombre ni palabra.";
    }
  }

  $("formLlamada").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!llamadaConfirmada) {
      confirmarLlamada(false, L.AVISO_NO_ES_TU_BANCO);
      return;
    }
    recargarPerfil();
    var resolucion = L.resolverLlamada({
      perfil: perfil,
      estado: estado,
      dni: $("dni").value,
      nombre: $("nombre").value,
      secreto: $("palabraLlamada").value,
      bancoVerificado: true,
      ahora: Date.now()
    });
    aplicarResolucion(resolucion, "llamada");
    $("palabraLlamada").value = "";
    var caja = $("resultadoLlamada");
    caja.classList.remove("oculto");
    if (resolucion.resultado === "corte") {
      caja.className = "resultado mal";
      caja.textContent = resolucion.motivo;
    } else if (resolucion.resultado === "restablecido") {
      caja.className = "resultado ok";
      caja.textContent = resolucion.motivo;
    } else if (resolucion.resultado === "coaccion") {
      caja.className = "resultado coaccion-banco";
      caja.textContent = resolucion.motivo;
    } else {
      caja.className = "resultado mal";
      caja.textContent = resolucion.motivo;
    }
  });

  $("btnAtacante").addEventListener("click", function () {
    recargarPerfil();
    var solicitud = L.intentoAtacante();
    var resolucion = L.resolverAcceso({
      perfil: perfil,
      estado: estado,
      solicitud: solicitud,
      ahora: Date.now()
    });
    aplicarResolucion(resolucion, "atacante");
    var caja = $("resultadoAtacante");
    caja.classList.remove("oculto");
    caja.className = "resultado mal";
    caja.textContent = resolucion.motivo;
  });

  function aplicarResolucion(resolucion, origen) {
    estado = resolucion.estado;
    registro = L.anadirRegistro(registro, resolucion.entradaRegistro);
    guardar();
    pintarRegistro();
    pintarEstado();
    bus.enviar({ tipo: "estado-sync" });
    if (origen === "llamada") {
      bus.enviar({
        tipo: "llamada-respuesta",
        resolucion: {
          resultado: resolucion.resultado,
          motivo: resolucion.motivo,
          saldo: resolucion.saldo,
          avisoUsuario: resolucion.avisoUsuario,
          servicioLimitado: resolucion.servicioLimitado
        },
        vista: L.respuestaLlamadaParaUsuario(resolucion)
      });
    } else if (origen !== "atacante") {
      bus.enviar({
        tipo: "respuesta",
        resolucion: {
          resultado: resolucion.resultado,
          motivo: resolucion.motivo,
          saldo: resolucion.saldo,
          avisoUsuario: resolucion.avisoUsuario
        },
        vista: L.respuestaParaUsuario(resolucion)
      });
    }
  }

  function onMensaje(msg) {
    if (!msg || !msg.tipo) return;
    if (msg.tipo === "presencia" && msg.lado === "usuario") {
      usuarioVisto = Date.now();
      pintarPresencia();
    }
    if (msg.tipo === "alta") {
      recargarPerfil();
      pintarEstado();
    }
    if (msg.tipo === "pide-palabra-banco") decir(msg.origen || "acceso");
    if (msg.tipo === "banco-ok") {
      $("estadoAuth").textContent = "El usuario ha reconocido al banco. Puede seguir.";
      if (msg.origen === "llamada") confirmarLlamada(true);
    }
    if (msg.tipo === "corte-impostor") {
      $("estadoAuth").textContent = L.AVISO_NO_ES_TU_BANCO + " El usuario ha cortado.";
      recargarPerfil();
      registro = L.anadirRegistro(registro, {
        id: L.generarIdSolicitud(),
        ts: Date.now(),
        origen: msg.origen || "acceso",
        resultado: "corte",
        motivo: L.AVISO_NO_ES_TU_BANCO,
        avisoCoaccion: false,
        avisoUsuario: false,
        impostor: true
      });
      guardar();
      pintarRegistro();
      var aviso = $("avisoVivo");
      aviso.className = "resultado mal";
      aviso.textContent = L.AVISO_NO_ES_TU_BANCO + " El usuario ha cortado y no ha enviado secretos.";
      if (msg.origen === "llamada") confirmarLlamada(false, msg.motivo);
    }
    if (msg.tipo === "solicitud") {
      recargarPerfil();
      var resolucion = L.resolverAcceso({
        perfil: perfil,
        estado: estado,
        solicitud: msg.solicitud || {},
        ahora: Date.now()
      });
      aplicarResolucion(resolucion, "acceso");
    }
  }

  function pintarEstado() {
    recargarPerfil();
    var t = [];
    if (!perfil) t.push("No hay un alta en este navegador.");
    else t.push("Hay un acceso registrado en este aparato.");
    if (L.estaBloqueado(estado)) {
      t.push("Bloqueo temporal: quedan " + L.segundosRestantes(estado.bloqueadoHasta) + " s. El usuario ha sido avisado.");
    } else {
      t.push("Intentos fallidos: " + (estado.intentosFallidos || 0) + " de " + L.MAX_INTENTOS + ".");
    }
    if (estado.servicioLimitado) t.push("Servicio limitado (aviso silencioso de coacción activo).");
    $("estadoServicio").textContent = t.join(" ");
    var aviso = $("avisoVivo");
    var ultimo = registro[0];
    if (ultimo && ultimo.avisoCoaccion) {
      aviso.className = "resultado coaccion-banco";
      aviso.textContent = "AVISO SILENCIOSO DE COACCIÓN. El usuario ve un acceso o un restablecimiento aparente, con saldo o servicio limitado.";
    } else if (ultimo && ultimo.resultado === "corte") {
      aviso.className = "resultado mal";
      aviso.textContent = L.AVISO_NO_ES_TU_BANCO;
    } else if (ultimo && ultimo.avisoUsuario) {
      aviso.className = "resultado aviso";
      aviso.textContent = "Aviso al usuario: cuenta en bloqueo temporal.";
    } else if (!ultimo || !ultimo.avisoCoaccion) {
      if (!ultimo || ultimo.resultado !== "corte") aviso.classList.add("oculto");
    }
  }

  function pintarRegistro() {
    var ul = $("registro");
    ul.innerHTML = "";
    if (!registro.length) {
      var vacio = document.createElement("li");
      vacio.textContent = "Aún no hay intentos.";
      ul.appendChild(vacio);
      return;
    }
    registro.forEach(function (item) {
      var li = document.createElement("li");
      if (item.avisoCoaccion) li.className = "coaccion";
      else if (item.resultado === "denegado" || item.resultado === "bloqueado" || item.resultado === "corte") li.className = "mal";
      var time = document.createElement("time");
      time.textContent = L.formatoHora(item.ts) + (item.origen ? " · " + item.origen : "");
      li.appendChild(time);
      var p = document.createElement("p");
      p.style.margin = "0";
      p.textContent = (item.resultado ? item.resultado.toUpperCase() + ": " : "") + (item.motivo || "");
      li.appendChild(p);
      ul.appendChild(li);
    });
  }

  function pintarPresencia() {
    var on = Date.now() - usuarioVisto < L.PRESENCIA_MS;
    $("puntoUsuario").className = "punto " + (on ? "on" : "off");
    $("txtUsuario").textContent = on
      ? "Usuario conectado en vivo."
      : "Usuario: no conectado. Ábrelo en otra pestaña de este mismo navegador.";
  }

  function latido() {
    bus.enviar({ tipo: "presencia", lado: "banco" });
    recargarPerfil();
    pintarEstado();
    pintarPresencia();
  }

  pintarRegistro();
  pintarEstado();
  latido();
  temporizador = setInterval(latido, 3000);
  window.addEventListener("beforeunload", function () {
    clearInterval(temporizador);
    bus.cerrar();
  });
})();
