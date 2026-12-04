/* Llave Huella · lógica compartida (navegador y Node).
   Demo educativa: no es un banco real. Sin claves ni secretos de producción. */
(function (raiz, fabrica) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.LlaveHuella = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var CANAL = "osnews-llave-huella-v1";
  var CLAVE_PERFIL = "osnews-llave-huella-perfil-v1";
  var CLAVE_ESTADO = "osnews-llave-huella-estado-v1";
  var CLAVE_REGISTRO = "osnews-llave-huella-registro-v1";
  var CLAVE_BUS = "osnews-llave-huella-bus-v1";
  var PIMIENTA = "osnews-llave-huella-demo";
  var MAX_INTENTOS = 3;
  var BLOQUEO_MS = 2 * 60 * 1000;
  var OTP_TTL_MS = 60 * 1000;
  var SALDO_DEMO = 1250;
  var SALDO_FALSO = 12.4;
  var DNI_EJEMPLO = "00000000A";
  var NOMBRE_EJEMPLO = "Ana Ejemplo";
  var AVISO_NO_ES_TU_BANCO = "¡No es tu banco, no sigas!";
  var PALABRA_IMPOSTOR = "caja-falsa";
  var REGISTRO_MAX = 80;
  var PRESENCIA_MS = 8000;

  function ahoraMs(ahora) {
    if (typeof ahora === "number" && isFinite(ahora)) return ahora;
    return Date.now();
  }

  function normalizarPalabra(texto) {
    var s = String(texto == null ? "" : texto);
    if (s.normalize) s = s.normalize("NFKC");
    return s.trim().replace(/\s+/g, " ").toLowerCase();
  }

  function validarPalabras(buena, mala) {
    var b = normalizarPalabra(buena);
    var m = normalizarPalabra(mala);
    if (b.length < 3 || m.length < 3) {
      return { ok: false, error: "Elige palabras de al menos 3 letras, fáciles de recordar." };
    }
    if (b.length > 32 || m.length > 32) {
      return { ok: false, error: "Que no pasen de 32 caracteres." };
    }
    if (b === m) {
      return { ok: false, error: "La palabra buena y la de coacción tienen que ser distintas." };
    }
    return { ok: true, buena: b, mala: m };
  }

  function validarPalabraBanco(banco, buena, mala) {
    var p = normalizarPalabra(banco);
    var b = normalizarPalabra(buena);
    var m = normalizarPalabra(mala);
    if (p.length < 3) {
      return { ok: false, error: "Elige una palabra del banco de al menos 3 letras, fácil de recordar." };
    }
    if (p.length > 32) {
      return { ok: false, error: "La palabra del banco no debe pasar de 32 caracteres." };
    }
    if (p === b || p === m) {
      return { ok: false, error: "La palabra del banco tiene que ser distinta de la buena y de la de coacción." };
    }
    return { ok: true, banco: p };
  }

  function verificarPalabraBanco(perfil, palabraDicha) {
    var dicha = normalizarPalabra(palabraDicha);
    if (!perfil || !perfil.hashBanco || !dicha) {
      return { ok: false, esTuBanco: false, cortar: true, motivo: AVISO_NO_ES_TU_BANCO };
    }
    if (resumir(dicha) === perfil.hashBanco) {
      return { ok: true, esTuBanco: true, cortar: false, motivo: "Es tu banco: puedes seguir." };
    }
    return { ok: false, esTuBanco: false, cortar: true, motivo: AVISO_NO_ES_TU_BANCO };
  }

  function decirPalabraBanco(perfil, impostor) {
    if (impostor) return PALABRA_IMPOSTOR;
    if (perfil && perfil.palabraBanco) return perfil.palabraBanco;
    return "";
  }

  function resumir(texto) {
    var s = PIMIENTA + "\n" + String(texto == null ? "" : texto);
    var h1 = 2166136261;
    var h2 = 0x811c9dc5;
    var i;
    for (i = 0; i < s.length; i++) {
      h1 ^= s.charCodeAt(i);
      h1 = Math.imul(h1, 16777619);
    }
    for (i = s.length - 1; i >= 0; i--) {
      h2 ^= s.charCodeAt(i);
      h2 = Math.imul(h2, 16777619);
    }
    return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
  }

  function bytes(n) {
    var a = new Uint8Array(n);
    var c = typeof crypto !== "undefined" ? crypto : null;
    if (c && typeof c.getRandomValues === "function") c.getRandomValues(a);
    else if (typeof require === "function") require("crypto").randomFillSync(a);
    else {
      var i;
      for (i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
    }
    return a;
  }

  function hexDe(arr) {
    var s = "";
    var i;
    for (i = 0; i < arr.length; i++) s += arr[i].toString(16).padStart(2, "0");
    return s;
  }

  function generarId(prefijo, n) {
    return (prefijo || "") + hexDe(bytes(n || 8));
  }

  function generarOtp() {
    return "LH-" + hexDe(bytes(5)).toUpperCase();
  }

  function generarRespaldo() {
    var alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var a = bytes(10);
    var s = "RB-";
    var i;
    for (i = 0; i < a.length; i++) s += alfabeto[a[i] % alfabeto.length];
    return s;
  }

  function generarIdDispositivo() {
    return generarId("dev-", 8);
  }

  function generarIdSolicitud() {
    return generarId("sol-", 8);
  }

  function estadoInicial() {
    return {
      intentosFallidos: 0,
      bloqueadoHasta: 0,
      otpHash: "",
      otpExpira: 0,
      otpUsado: false,
      huella1: false,
      huella2: false
    };
  }

  function estaBloqueado(estado, ahora) {
    estado = estado || estadoInicial();
    ahora = ahoraMs(ahora);
    return typeof estado.bloqueadoHasta === "number" && estado.bloqueadoHasta > ahora;
  }

  function segundosRestantes(hasta, ahora) {
    ahora = ahoraMs(ahora);
    return Math.max(0, Math.ceil((hasta - ahora) / 1000));
  }

  function registrarOtp(estado, otp, ahora) {
    var sig = Object.assign(estadoInicial(), estado || {});
    ahora = ahoraMs(ahora);
    sig.otpHash = resumir(otp);
    sig.otpExpira = ahora + OTP_TTL_MS;
    sig.otpUsado = false;
    sig.huella1 = true;
    sig.huella2 = false;
    return sig;
  }

  function marcarHuella2(estado) {
    var sig = Object.assign(estadoInicial(), estado || {});
    sig.huella2 = true;
    return sig;
  }

  function evaluarIA(solicitud, perfil, estado, ahora) {
    var motivos = [];
    ahora = ahoraMs(ahora);
    solicitud = solicitud || {};
    perfil = perfil || null;
    estado = estado || estadoInicial();

    if (!perfil || !perfil.dispositivoId) {
      motivos.push("no hay una cuenta registrada en este aparato");
    }
    if (!solicitud.huella1 || !solicitud.huella2) {
      motivos.push("sin huella válida");
    }
    if (!solicitud.otpHash || solicitud.otpUsado) {
      motivos.push("clave caducada");
    } else if (!estado.otpHash || solicitud.otpHash !== estado.otpHash) {
      motivos.push("clave caducada");
    } else if (!estado.otpExpira || estado.otpExpira <= ahora || (solicitud.otpExpira && solicitud.otpExpira <= ahora)) {
      motivos.push("clave caducada");
    }
    if (perfil && solicitud.dispositivoId && solicitud.dispositivoId !== perfil.dispositivoId) {
      motivos.push("IA detecta intento ajeno");
    }
    if (solicitud.contextoHostil || (solicitud.contexto && solicitud.contexto.hostil)) {
      motivos.push("la IA personal ve un contexto que no encaja");
    }
    if (solicitud.atacante) {
      if (motivos.indexOf("sin huella válida") < 0) motivos.push("sin huella válida");
      if (motivos.indexOf("clave caducada") < 0) motivos.push("clave caducada");
      if (motivos.indexOf("IA detecta intento ajeno") < 0) motivos.push("IA detecta intento ajeno");
    }

    var unicos = [];
    var i;
    for (i = 0; i < motivos.length; i++) {
      if (unicos.indexOf(motivos[i]) < 0) unicos.push(motivos[i]);
    }
    return { ok: unicos.length === 0, motivos: unicos };
  }

  function textoMotivos(motivos) {
    if (!motivos || !motivos.length) return "acceso no permitido";
    if (motivos.length === 1) return motivos[0];
    return motivos.slice(0, -1).join(", ") + " y " + motivos[motivos.length - 1];
  }

  function registrarFallo(estado, ahora) {
    var sig = Object.assign(estadoInicial(), estado || {});
    ahora = ahoraMs(ahora);
    sig.intentosFallidos = (sig.intentosFallidos || 0) + 1;
    if (sig.intentosFallidos >= MAX_INTENTOS) {
      sig.bloqueadoHasta = ahora + BLOQUEO_MS;
    }
    sig.otpUsado = true;
    return sig;
  }

  function registrarExito(estado) {
    var sig = Object.assign(estadoInicial(), estado || {});
    sig.intentosFallidos = 0;
    sig.bloqueadoHasta = 0;
    sig.otpUsado = true;
    sig.huella1 = false;
    sig.huella2 = false;
    sig.otpHash = "";
    sig.otpExpira = 0;
    return sig;
  }

  function resolverAcceso(entrada) {
    entrada = entrada || {};
    var perfil = entrada.perfil || null;
    var estado = Object.assign(estadoInicial(), entrada.estado || {});
    var solicitud = entrada.solicitud || {};
    var ahora = ahoraMs(entrada.ahora);
    var entradaRegistro;
    var resultado;
    var motivo;
    var ia;
    var secreto;
    var hashSecreto;

    if (!solicitud.bancoVerificado && !solicitud.atacante) {
      resultado = "corte";
      motivo = AVISO_NO_ES_TU_BANCO;
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { impostor: true });
      return paquete(resultado, motivo, [motivo], null, false, false, false, estado, entradaRegistro);
    }

    if (estaBloqueado(estado, ahora)) {
      resultado = "bloqueado";
      motivo = "bloqueo temporal: espera " + segundosRestantes(estado.bloqueadoHasta, ahora) + " s y te llega un aviso";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { avisoUsuario: true });
      return paquete(resultado, motivo, [motivo], null, false, false, true, estado, entradaRegistro);
    }

    ia = evaluarIA(solicitud, perfil, estado, ahora);
    if (!ia.ok) {
      estado = registrarFallo(estado, ahora);
      resultado = estaBloqueado(estado, ahora) ? "bloqueado" : "denegado";
      motivo = "ACCESO NO PERMITIDO: " + textoMotivos(ia.motivos);
      if (resultado === "bloqueado") {
        motivo += ". Cuenta bloqueada un tiempo y aviso al usuario.";
      }
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, {
        avisoUsuario: resultado === "bloqueado",
        motivos: ia.motivos
      });
      return paquete(resultado, motivo, ia.motivos, null, false, false, resultado === "bloqueado", estado, entradaRegistro);
    }

    secreto = normalizarPalabra(solicitud.secreto || "");
    if (!secreto) {
      estado = registrarFallo(estado, ahora);
      resultado = estaBloqueado(estado, ahora) ? "bloqueado" : "denegado";
      motivo = "ACCESO NO PERMITIDO: falta la palabra o la clave de respaldo";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { avisoUsuario: resultado === "bloqueado" });
      return paquete(resultado, motivo, ["falta la palabra o la clave de respaldo"], null, false, false, resultado === "bloqueado", estado, entradaRegistro);
    }

    hashSecreto = resumir(secreto);
    if (perfil && hashSecreto === perfil.hashBuena) {
      estado = registrarExito(estado);
      resultado = "abierto";
      motivo = "Acceso abierto. La segunda puerta y la palabra buena coinciden.";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { saldo: SALDO_DEMO });
      return paquete(resultado, motivo, [], SALDO_DEMO, false, false, false, estado, entradaRegistro);
    }
    if (perfil && hashSecreto === perfil.hashMala) {
      estado = registrarExito(estado);
      resultado = "coaccion";
      motivo = "Aviso silencioso de coacción. La cuenta parece abierta, con saldo limitado y falso.";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, {
        avisoCoaccion: true,
        saldo: SALDO_FALSO,
        saldoFalso: true
      });
      return paquete(resultado, motivo, [], SALDO_FALSO, true, true, false, estado, entradaRegistro);
    }
    if (perfil && hashSecreto === perfil.hashRespaldo) {
      estado = registrarExito(estado);
      resultado = "abierto";
      motivo = "Acceso abierto con la clave de respaldo.";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { saldo: SALDO_DEMO, respaldo: true });
      return paquete(resultado, motivo, [], SALDO_DEMO, false, false, false, estado, entradaRegistro);
    }

    estado = registrarFallo(estado, ahora);
    resultado = estaBloqueado(estado, ahora) ? "bloqueado" : "denegado";
    motivo = "ACCESO NO PERMITIDO: la palabra o la clave de respaldo no coinciden";
    if (resultado === "bloqueado") motivo += ". Cuenta bloqueada un tiempo y aviso al usuario.";
    entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { avisoUsuario: resultado === "bloqueado" });
    return paquete(resultado, motivo, ["la palabra o la clave de respaldo no coinciden"], null, false, false, resultado === "bloqueado", estado, entradaRegistro);
  }

  function paquete(resultado, motivo, motivos, saldo, saldoFalso, avisoCoaccion, avisoUsuario, estado, entradaRegistro) {
    return {
      resultado: resultado,
      motivo: motivo,
      motivos: motivos || [],
      saldo: saldo,
      saldoFalso: !!saldoFalso,
      avisoCoaccion: !!avisoCoaccion,
      avisoUsuario: !!avisoUsuario,
      estado: estado,
      entradaRegistro: entradaRegistro,
      denegadoVisible: resultado === "denegado" || resultado === "bloqueado",
      servicioLimitado: false
    };
  }

  function hojaRegistro(solicitud, resultado, motivo, ahora, extra) {
    extra = extra || {};
    return {
      id: (solicitud && solicitud.id) || generarIdSolicitud(),
      ts: ahora,
      origen: (solicitud && solicitud.origen) || "usuario",
      resultado: resultado,
      motivo: motivo,
      motivos: extra.motivos || [],
      avisoCoaccion: !!extra.avisoCoaccion,
      avisoUsuario: !!extra.avisoUsuario,
      saldo: extra.saldo == null ? null : extra.saldo,
      saldoFalso: !!extra.saldoFalso,
      respaldo: !!extra.respaldo,
      atacante: !!(solicitud && solicitud.atacante),
      llamada: !!extra.llamada,
      servicioLimitado: !!extra.servicioLimitado,
      impostor: !!extra.impostor
    };
  }

  function intentoAtacante(ahora) {
    ahora = ahoraMs(ahora);
    return {
      id: generarIdSolicitud(),
      ts: ahora,
      origen: "grok-atacante",
      atacante: true,
      dispositivoId: "dev-ajeno-" + hexDe(bytes(3)),
      huella1: false,
      huella2: false,
      otpHash: "",
      otpExpira: ahora - 1000,
      otpUsado: false,
      secreto: "",
      contextoHostil: true,
      contexto: { hostil: true, nota: "intento sin huella ni claves" }
    };
  }


  function validarDatosLlamada(dni, nombre) {
    var d = String(dni == null ? "" : dni).trim();
    var n = String(nombre == null ? "" : nombre).trim();
    if (!d || !n) {
      return { ok: false, error: "Indica un DNI y un nombre de ejemplo. No uses datos reales." };
    }
    return { ok: true, dni: d, nombre: n };
  }

  function restablecerEstado(estado, limitado) {
    var sig = Object.assign(estadoInicial(), estado || {});
    sig.intentosFallidos = 0;
    sig.bloqueadoHasta = 0;
    sig.otpHash = "";
    sig.otpExpira = 0;
    sig.otpUsado = false;
    sig.huella1 = false;
    sig.huella2 = false;
    sig.servicioLimitado = !!limitado;
    return sig;
  }

  function resolverLlamada(entrada) {
    entrada = entrada || {};
    var perfil = entrada.perfil || null;
    var estado = Object.assign(estadoInicial(), entrada.estado || {});
    var ahora = ahoraMs(entrada.ahora);
    var datos = validarDatosLlamada(entrada.dni, entrada.nombre);
    var secreto = normalizarPalabra(entrada.secreto || "");
    var solicitud = {
      id: entrada.id || generarIdSolicitud(),
      origen: "llamada",
      dispositivoId: perfil && perfil.dispositivoId,
      dniInformado: true,
      nombreInformado: true
    };
    var hashSecreto;
    var resultado;
    var motivo;
    var entradaRegistro;

    if (!entrada.bancoVerificado) {
      resultado = "corte";
      motivo = AVISO_NO_ES_TU_BANCO;
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { llamada: true, impostor: true });
      return paquete(resultado, motivo, [motivo], null, false, false, false, estado, entradaRegistro);
    }

    if (!datos.ok) {
      resultado = "denegado";
      motivo = "ACCESO NO PERMITIDO: " + datos.error;
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, {});
      return paquete(resultado, motivo, [datos.error], null, false, false, false, estado, entradaRegistro);
    }

    if (!perfil) {
      resultado = "denegado";
      motivo = "ACCESO NO PERMITIDO: no hay una cuenta registrada. El DNI y el nombre, solos, no bastan.";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, {});
      return paquete(resultado, motivo, ["no hay una cuenta registrada"], null, false, false, false, estado, entradaRegistro);
    }

    if (!secreto) {
      estado = registrarFallo(estado, ahora);
      resultado = estaBloqueado(estado, ahora) ? "bloqueado" : "denegado";
      motivo = "ACCESO NO PERMITIDO: el DNI y el nombre no bastan; hace falta la palabra clave";
      if (resultado === "bloqueado") motivo += ". Cuenta bloqueada un tiempo y aviso al usuario.";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { avisoUsuario: resultado === "bloqueado", llamada: true });
      return paquete(resultado, motivo, ["el DNI y el nombre no bastan"], null, false, false, resultado === "bloqueado", estado, entradaRegistro);
    }

    hashSecreto = resumir(secreto);
    if (hashSecreto === perfil.hashBuena) {
      estado = restablecerEstado(estado, false);
      resultado = "restablecido";
      motivo = "Servicio restablecido por llamada. La palabra buena coincide. (En un sistema real, lo seguro es además devolver la llamada al número registrado.)";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { llamada: true, saldo: SALDO_DEMO });
      var pack = paquete(resultado, motivo, [], SALDO_DEMO, false, false, false, estado, entradaRegistro);
      pack.servicioLimitado = false;
      return pack;
    }
    if (hashSecreto === perfil.hashMala) {
      estado = restablecerEstado(estado, true);
      resultado = "coaccion";
      motivo = "Aviso silencioso de coacción en la llamada. El servicio parece restablecido, pero queda limitado.";
      entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, {
        avisoCoaccion: true,
        llamada: true,
        saldo: SALDO_FALSO,
        saldoFalso: true,
        servicioLimitado: true
      });
      pack = paquete(resultado, motivo, [], SALDO_FALSO, true, true, false, estado, entradaRegistro);
      pack.servicioLimitado = true;
      return pack;
    }

    estado = registrarFallo(estado, ahora);
    resultado = estaBloqueado(estado, ahora) ? "bloqueado" : "denegado";
    motivo = "ACCESO NO PERMITIDO: la palabra clave no coincide. El DNI y el nombre no bastan por sí solos.";
    if (resultado === "bloqueado") motivo += ". Cuenta bloqueada un tiempo y aviso al usuario.";
    entradaRegistro = hojaRegistro(solicitud, resultado, motivo, ahora, { avisoUsuario: resultado === "bloqueado", llamada: true });
    pack = paquete(resultado, motivo, ["la palabra clave no coincide"], null, false, false, resultado === "bloqueado", estado, entradaRegistro);
    pack.servicioLimitado = !!estado.servicioLimitado;
    return pack;
  }

  function respuestaLlamadaParaUsuario(resolucion) {
    if (resolucion.resultado === "corte") {
      return {
        resultado: "corte",
        motivo: AVISO_NO_ES_TU_BANCO,
        aparente: false,
        servicioLimitado: false,
        saldo: null,
        cortar: true
      };
    }
    if (resolucion.resultado === "coaccion") {
      return {
        resultado: "restablecido",
        motivo: "Servicio restablecido por llamada.",
        aparente: true,
        servicioLimitado: true,
        saldo: resolucion.saldo
      };
    }
    if (resolucion.resultado === "restablecido") {
      return {
        resultado: "restablecido",
        motivo: "Servicio restablecido por llamada.",
        aparente: false,
        servicioLimitado: false,
        saldo: resolucion.saldo
      };
    }
    return {
      resultado: resolucion.resultado,
      motivo: resolucion.motivo,
      aparente: false,
      servicioLimitado: !!resolucion.servicioLimitado,
      saldo: null,
      avisoUsuario: resolucion.avisoUsuario
    };
  }

  function crearPerfil(buena, mala, respaldo, dispositivoId, ahora, palabraBanco) {
    var v = validarPalabras(buena, mala);
    if (!v.ok) return { ok: false, error: v.error };
    var vb = validarPalabraBanco(palabraBanco, v.buena, v.mala);
    if (!vb.ok) return { ok: false, error: vb.error };
    var r = String(respaldo || "").trim();
    if (!r) return { ok: false, error: "Falta la clave de respaldo." };
    return {
      ok: true,
      perfil: {
        dispositivoId: dispositivoId || generarIdDispositivo(),
        hashBuena: resumir(v.buena),
        hashMala: resumir(v.mala),
        hashRespaldo: resumir(normalizarPalabra(r)),
        hashBanco: resumir(vb.banco),
        palabraBanco: vb.banco,
        creadoEn: ahoraMs(ahora)
      }
    };
  }

  function respuestaParaUsuario(resolucion) {
    if (resolucion.resultado === "corte") {
      return {
        resultado: "corte",
        motivo: AVISO_NO_ES_TU_BANCO,
        saldo: null,
        saldoFalso: false,
        aparente: false,
        cortar: true
      };
    }
    if (resolucion.resultado === "coaccion") {
      return {
        resultado: "abierto",
        motivo: "Acceso abierto.",
        saldo: resolucion.saldo,
        saldoFalso: true,
        aparente: true
      };
    }
    if (resolucion.resultado === "abierto") {
      return {
        resultado: "abierto",
        motivo: resolucion.motivo,
        saldo: resolucion.saldo,
        saldoFalso: false,
        aparente: false
      };
    }
    return {
      resultado: resolucion.resultado,
      motivo: resolucion.motivo,
      saldo: null,
      saldoFalso: false,
      aparente: false,
      avisoUsuario: resolucion.avisoUsuario
    };
  }

  function formatoSaldo(n) {
    if (typeof n !== "number") return "—";
    var partes = n.toFixed(2).split(".");
    var ent = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return ent + "," + partes[1] + " €";
  }

  function formatoHora(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return "—";
    try {
      return new Intl.DateTimeFormat("es-ES", {
        timeZone: "Europe/Madrid",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(d) + " (Europe/Madrid)";
    } catch (e) {
      return d.toISOString();
    }
  }

  function anadirRegistro(lista, entrada) {
    var sig = [entrada].concat(Array.isArray(lista) ? lista : []);
    if (sig.length > REGISTRO_MAX) sig = sig.slice(0, REGISTRO_MAX);
    return sig;
  }

  function leerJson(almacen, clave, recambio) {
    if (!almacen) return recambio;
    try {
      var raw = almacen.getItem(clave);
      if (!raw) return recambio;
      return JSON.parse(raw);
    } catch (e) {
      return recambio;
    }
  }

  function escribirJson(almacen, clave, valor) {
    if (!almacen) return;
    almacen.setItem(clave, JSON.stringify(valor));
  }

  function abrirBus(manejador) {
    var canal = null;
    var cerrado = false;
    if (typeof BroadcastChannel === "function") {
      try { canal = new BroadcastChannel(CANAL); } catch (e) { canal = null; }
    }
    function onMsg(ev) {
      if (cerrado) return;
      var datos = ev && ev.data;
      if (datos && manejador) manejador(datos, "canal");
    }
    function onStorage(ev) {
      if (cerrado || !ev || ev.key !== CLAVE_BUS) return;
      if (!ev.newValue) return;
      try {
        var datos = JSON.parse(ev.newValue);
        if (datos && datos._mensaje && manejador) manejador(datos._mensaje, "almacen");
      } catch (e) {}
    }
    if (canal) canal.addEventListener("message", onMsg);
    if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
    return {
      enviar: function (mensaje) {
        if (cerrado || !mensaje) return;
        mensaje.tsEnvio = ahoraMs();
        if (canal) {
          try { canal.postMessage(mensaje); } catch (e) {}
        }
        if (typeof localStorage !== "undefined") {
          escribirJson(localStorage, CLAVE_BUS, { _mensaje: mensaje, ts: mensaje.tsEnvio });
        }
      },
      cerrar: function () {
        cerrado = true;
        if (canal) {
          try { canal.close(); } catch (e) {}
        }
        if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      }
    };
  }

  return {
    CANAL: CANAL,
    CLAVE_PERFIL: CLAVE_PERFIL,
    CLAVE_ESTADO: CLAVE_ESTADO,
    CLAVE_REGISTRO: CLAVE_REGISTRO,
    CLAVE_BUS: CLAVE_BUS,
    MAX_INTENTOS: MAX_INTENTOS,
    BLOQUEO_MS: BLOQUEO_MS,
    OTP_TTL_MS: OTP_TTL_MS,
    SALDO_DEMO: SALDO_DEMO,
    SALDO_FALSO: SALDO_FALSO,
    DNI_EJEMPLO: DNI_EJEMPLO,
    NOMBRE_EJEMPLO: NOMBRE_EJEMPLO,
    AVISO_NO_ES_TU_BANCO: AVISO_NO_ES_TU_BANCO,
    PALABRA_IMPOSTOR: PALABRA_IMPOSTOR,
    PRESENCIA_MS: PRESENCIA_MS,
    normalizarPalabra: normalizarPalabra,
    validarPalabras: validarPalabras,
    validarPalabraBanco: validarPalabraBanco,
    verificarPalabraBanco: verificarPalabraBanco,
    decirPalabraBanco: decirPalabraBanco,
    resumir: resumir,
    generarOtp: generarOtp,
    generarRespaldo: generarRespaldo,
    generarIdDispositivo: generarIdDispositivo,
    generarIdSolicitud: generarIdSolicitud,
    estadoInicial: estadoInicial,
    estaBloqueado: estaBloqueado,
    segundosRestantes: segundosRestantes,
    registrarOtp: registrarOtp,
    marcarHuella2: marcarHuella2,
    evaluarIA: evaluarIA,
    textoMotivos: textoMotivos,
    registrarFallo: registrarFallo,
    registrarExito: registrarExito,
    resolverAcceso: resolverAcceso,
    intentoAtacante: intentoAtacante,
    validarDatosLlamada: validarDatosLlamada,
    restablecerEstado: restablecerEstado,
    resolverLlamada: resolverLlamada,
    respuestaLlamadaParaUsuario: respuestaLlamadaParaUsuario,
    crearPerfil: crearPerfil,
    respuestaParaUsuario: respuestaParaUsuario,
    formatoSaldo: formatoSaldo,
    formatoHora: formatoHora,
    anadirRegistro: anadirRegistro,
    leerJson: leerJson,
    escribirJson: escribirJson,
    abrirBus: abrirBus
  };
});
