#!/usr/bin/env node
/* node llave-huella/pruebas/llave-huella.test.js */
"use strict";
const L = require("../comun.js");

let ok = 0, fallos = 0;
const fallosL = [];
function verdad(nombre, c, extra) {
  if (c) { ok++; console.log("✓ " + nombre); }
  else { fallos++; fallosL.push(nombre); console.log("✗ " + nombre + (extra ? " — " + extra : "")); }
}

verdad("normaliza espacios y mayúsculas", L.normalizarPalabra("  Sol  Lindo  ") === "sol lindo");
verdad("rechaza palabras iguales", !L.validarPalabras("lago", "lago").ok);
verdad("rechaza palabra corta", !L.validarPalabras("ok", "playa").ok);
verdad("acepta dos palabras distintas", L.validarPalabras("aurora", "nubegris").ok);

const v = L.validarPalabras("Aurora", "NubeGris");
const respaldo = "RB-TESTCLAVE";
const palabraBanco = "mareazul";
verdad("rechaza palabra del banco igual que la buena", !L.validarPalabraBanco("aurora", "aurora", "nubegris").ok);
verdad("acepta palabra del banco distinta", L.validarPalabraBanco(palabraBanco, "aurora", "nubegris").ok);
verdad("sin palabra del banco no hay alta", !L.crearPerfil(v.buena, v.mala, respaldo, "dev-pedro", 1_000_000).ok);
const creado = L.crearPerfil(v.buena, v.mala, respaldo, "dev-pedro", 1_000_000, palabraBanco);
verdad("crea perfil", creado.ok);
const perfil = creado.perfil;
verdad("el perfil no guarda en claro la palabra buena ni la de coacción",
  JSON.stringify(perfil).indexOf("aurora") < 0 && JSON.stringify(perfil).indexOf("nubegris") < 0);
verdad("el banco genuino puede decir la palabra registrada", perfil.palabraBanco === "mareazul" && perfil.hashBanco === L.resumir("mareazul"));
verdad("los hashes de usuario y banco son distintos",
  perfil.hashBuena !== perfil.hashMala && perfil.hashBuena !== perfil.hashRespaldo && perfil.hashMala !== perfil.hashRespaldo && perfil.hashBanco !== perfil.hashBuena);
verdad("verificar palabra del banco correcta", L.verificarPalabraBanco(perfil, "MareAzul").ok && L.verificarPalabraBanco(perfil, "MareAzul").esTuBanco);
const impostor = L.verificarPalabraBanco(perfil, L.PALABRA_IMPOSTOR);
verdad("palabra de impostor corta con el aviso", impostor.cortar === true && impostor.motivo === L.AVISO_NO_ES_TU_BANCO);
verdad("decirPalabraBanco genuina", L.decirPalabraBanco(perfil, false) === "mareazul");
verdad("decirPalabraBanco impostor", L.decirPalabraBanco(perfil, true) === L.PALABRA_IMPOSTOR);

const t0 = 2_000_000;
let estado = L.registrarOtp(L.estadoInicial(), "LH-ABCDE12345", t0);
estado = L.marcarHuella2(estado);
const solOk = {
  id: "sol-ok",
  origen: "usuario",
  dispositivoId: "dev-pedro",
  huella1: true,
  huella2: true,
  otpHash: estado.otpHash,
  otpExpira: estado.otpExpira,
  otpUsado: false,
  bancoVerificado: true,
  secreto: "aurora"
};

const sinAuth = L.resolverAcceso({
  perfil, estado, solicitud: Object.assign({}, solOk, { id: "sol-sin-banco", bancoVerificado: false }), ahora: t0 + 1000
});
verdad("sin autenticar al banco no abre, aunque la palabra buena vaya en la petición",
  sinAuth.resultado === "corte" && sinAuth.motivo === L.AVISO_NO_ES_TU_BANCO, sinAuth.motivo);
verdad("un corte por impostor no gasta intentos ni la clave",
  sinAuth.estado.intentosFallidos === (estado.intentosFallidos || 0) && sinAuth.estado.otpUsado === estado.otpUsado);

const abierto = L.resolverAcceso({ perfil, estado, solicitud: solOk, ahora: t0 + 1000 });
verdad("palabra buena abre", abierto.resultado === "abierto", abierto.motivo);
verdad("saldo demo real", abierto.saldo === L.SALDO_DEMO && !abierto.saldoFalso);
verdad("al abrir se consume la clave y se reinician intentos",
  abierto.estado.otpUsado === true && abierto.estado.intentosFallidos === 0 && !abierto.estado.otpHash);

estado = L.marcarHuella2(L.registrarOtp(L.estadoInicial(), "LH-SECUNDO000", t0));
const solMala = Object.assign({}, solOk, {
  id: "sol-mala",
  otpHash: estado.otpHash,
  otpExpira: estado.otpExpira,
  secreto: "nubegris"
});
const coac = L.resolverAcceso({ perfil, estado, solicitud: solMala, ahora: t0 + 1000 });
verdad("palabra de coacción deja aviso silencioso", coac.resultado === "coaccion" && coac.avisoCoaccion);
verdad("saldo limitado y falso en coacción", coac.saldo === L.SALDO_FALSO && coac.saldoFalso);
const vista = L.respuestaParaUsuario(coac);
verdad("el usuario ve un acceso aparentemente abierto",
  vista.resultado === "abierto" && vista.aparente === true && vista.saldo === L.SALDO_FALSO);
verdad("la vista del usuario no menciona la coacción",
  String(vista.motivo).toLowerCase().indexOf("coacción") < 0 && String(vista.motivo).toLowerCase().indexOf("coaccion") < 0);

estado = L.marcarHuella2(L.registrarOtp(L.estadoInicial(), "LH-RESPALDO01", t0));
const solRes = Object.assign({}, solOk, {
  id: "sol-res",
  otpHash: estado.otpHash,
  otpExpira: estado.otpExpira,
  secreto: respaldo
});
const conRes = L.resolverAcceso({ perfil, estado, solicitud: solRes, ahora: t0 + 1000 });
verdad("la clave de respaldo abre", conRes.resultado === "abierto" && conRes.entradaRegistro.respaldo, conRes.motivo);

estado = L.marcarHuella2(L.registrarOtp(L.estadoInicial(), "LH-CADUCA0001", t0));
const solCad = Object.assign({}, solOk, {
  id: "sol-cad",
  otpHash: estado.otpHash,
  otpExpira: estado.otpExpira,
  secreto: "aurora"
});
const caduca = L.resolverAcceso({ perfil, estado, solicitud: solCad, ahora: t0 + L.OTP_TTL_MS + 5 });
verdad("clave caducada se deniega", caduca.denegadoVisible && /clave caducada/.test(caduca.motivo), caduca.motivo);

estado = L.estadoInicial();
const sinHuella = L.resolverAcceso({
  perfil,
  estado,
  solicitud: { id: "sol-sh", dispositivoId: "dev-pedro", huella1: false, huella2: false, otpHash: "", bancoVerificado: true, secreto: "aurora" },
  ahora: t0
});
verdad("sin huella: acceso no permitido", sinHuella.denegadoVisible && /sin huella válida/.test(sinHuella.motivo), sinHuella.motivo);

estado = L.marcarHuella2(L.registrarOtp(L.estadoInicial(), "LH-AJENO00001", t0));
const ajeno = L.resolverAcceso({
  perfil,
  estado,
  solicitud: Object.assign({}, solOk, {
    id: "sol-ajeno",
    dispositivoId: "dev-otro",
    otpHash: estado.otpHash,
    otpExpira: estado.otpExpira,
    secreto: "aurora"
  }),
  ahora: t0 + 10
});
verdad("dispositivo ajeno: la IA cierra", /intento ajeno/.test(ajeno.motivo), ajeno.motivo);

estado = L.marcarHuella2(L.registrarOtp(L.estadoInicial(), "LH-CONTEXTO01", t0));
const hostil = L.resolverAcceso({
  perfil,
  estado,
  solicitud: Object.assign({}, solOk, {
    id: "sol-hostil",
    otpHash: estado.otpHash,
    otpExpira: estado.otpExpira,
    contextoHostil: true,
    secreto: "aurora"
  }),
  ahora: t0 + 10
});
verdad("aunque la huella sea buena, un contexto raro cierra la puerta",
  hostil.denegadoVisible && /no encaja/.test(hostil.motivo), hostil.motivo);

let est = L.estadoInicial();
let i;
let ultimo;
for (i = 1; i <= 3; i++) {
  est = L.marcarHuella2(L.registrarOtp(est, "LH-FALLO" + i, t0 + i * 1000));
  ultimo = L.resolverAcceso({
    perfil,
    estado: est,
    solicitud: Object.assign({}, solOk, {
      id: "sol-fallo-" + i,
      otpHash: est.otpHash,
      otpExpira: est.otpExpira,
      secreto: "palabra-incorrecta"
    }),
    ahora: t0 + i * 1000
  });
  est = ultimo.estado;
}
verdad("al tercer fallo hay bloqueo temporal", ultimo.resultado === "bloqueado" && L.estaBloqueado(est, t0 + 3000), ultimo.motivo);
verdad("el bloqueo avisa al usuario", ultimo.avisoUsuario === true);

est = L.marcarHuella2(L.registrarOtp(est, "LH-DURANTEBLK", t0 + 4000));
const durante = L.resolverAcceso({
  perfil,
  estado: est,
  solicitud: Object.assign({}, solOk, {
    id: "sol-bloqueo",
    otpHash: est.otpHash,
    otpExpira: est.otpExpira,
    secreto: "aurora"
  }),
  ahora: t0 + 4000
});
verdad("durante el bloqueo ni la palabra buena abre", durante.resultado === "bloqueado", durante.motivo);

const tLibre = t0 + L.BLOQUEO_MS + 5000;
est = L.marcarHuella2(L.registrarOtp(est, "LH-DESPUES0001", tLibre));
const despues = L.resolverAcceso({
  perfil,
  estado: est,
  solicitud: Object.assign({}, solOk, {
    id: "sol-despues",
    otpHash: est.otpHash,
    otpExpira: est.otpExpira,
    secreto: "aurora"
  }),
  ahora: tLibre
});
verdad("pasado el bloqueo se puede volver a intentar (y abrir si todo cuadra)",
  despues.resultado === "abierto", despues.motivo);

const atqSol = L.intentoAtacante(t0);
const atq = L.resolverAcceso({ perfil, estado: L.estadoInicial(), solicitud: atqSol, ahora: t0 });
verdad("el intento de Grok / atacante siempre se deniega", atq.denegadoVisible, atq.motivo);
verdad("motivo: sin huella válida", atq.motivos.indexOf("sin huella válida") >= 0, JSON.stringify(atq.motivos));
verdad("motivo: clave caducada", atq.motivos.indexOf("clave caducada") >= 0, JSON.stringify(atq.motivos));
verdad("motivo: IA detecta intento ajeno", atq.motivos.indexOf("IA detecta intento ajeno") >= 0, JSON.stringify(atq.motivos));
verdad("el texto dice ACCESO NO PERMITIDO", /ACCESO NO PERMITIDO/.test(atq.motivo), atq.motivo);


/* --- Restablecer por llamada de teléfono (simulado) --- */
verdad("DNI y nombre de ejemplo están definidos", L.DNI_EJEMPLO === "00000000A" && L.NOMBRE_EJEMPLO === "Ana Ejemplo");
verdad("llamada sin DNI o nombre se rechaza", !L.validarDatosLlamada("", "Ana Ejemplo").ok);

let estLlam = L.estadoInicial();
estLlam.intentosFallidos = 3;
estLlam.bloqueadoHasta = t0 + L.BLOQUEO_MS;


const llamSinBanco = L.resolverLlamada({
  bancoVerificado: false, perfil, estado: estLlam, dni: L.DNI_EJEMPLO, nombre: L.NOMBRE_EJEMPLO, secreto: "aurora", ahora: t0 + 5
});
verdad("en la llamada, si el banco no se autentica, se corta y no se recogen DNI ni palabra",
  llamSinBanco.resultado === "corte" && llamSinBanco.motivo === L.AVISO_NO_ES_TU_BANCO, llamSinBanco.motivo);
verdad("el corte de la llamada no restablece ni gasta el bloqueo como un fallo de palabra",
  L.estaBloqueado(llamSinBanco.estado, t0 + 5) === L.estaBloqueado(estLlam, t0 + 5) && llamSinBanco.estado.intentosFallidos === (estLlam.intentosFallidos || 0));
verdad("la vista de la llamada por impostor muestra el aviso y corta",
  L.respuestaLlamadaParaUsuario(llamSinBanco).cortar === true && L.respuestaLlamadaParaUsuario(llamSinBanco).motivo === L.AVISO_NO_ES_TU_BANCO);

const soloDatos = L.resolverLlamada({
  bancoVerificado: true, perfil, estado: estLlam, dni: L.DNI_EJEMPLO, nombre: L.NOMBRE_EJEMPLO, secreto: "", ahora: t0 + 10
});
verdad("DNI y nombre solos no restablecen", soloDatos.denegadoVisible && /no bastan/.test(soloDatos.motivo), soloDatos.motivo);
verdad("sin palabra, el bloqueo puede seguir o agravarse", L.estaBloqueado(soloDatos.estado, t0 + 10) || soloDatos.resultado === "denegado");

const llamBuena = L.resolverLlamada({
  bancoVerificado: true, perfil, estado: estLlam, dni: "11111111B", nombre: "Persona de Ejemplo", secreto: "aurora", ahora: t0 + 20
});
verdad("palabra buena restablece aunque estuviera bloqueado", llamBuena.resultado === "restablecido", llamBuena.motivo);
verdad("tras restablecer no hay bloqueo ni límite", !L.estaBloqueado(llamBuena.estado, t0 + 20) && llamBuena.estado.intentosFallidos === 0 && !llamBuena.servicioLimitado);
verdad("cualquier DNI de ejemplo vale: lo que cuenta es la palabra", llamBuena.resultado === "restablecido");

estLlam = Object.assign(L.estadoInicial(), { intentosFallidos: 3, bloqueadoHasta: t0 + L.BLOQUEO_MS });
const llamMala = L.resolverLlamada({
  bancoVerificado: true, perfil, estado: estLlam, dni: L.DNI_EJEMPLO, nombre: L.NOMBRE_EJEMPLO, secreto: "nubegris", ahora: t0 + 30
});
verdad("palabra de coacción en la llamada avisa en silencio", llamMala.resultado === "coaccion" && llamMala.avisoCoaccion, llamMala.motivo);
verdad("parece restablecido para el usuario, pero queda limitado",
  L.respuestaLlamadaParaUsuario(llamMala).resultado === "restablecido" &&
  L.respuestaLlamadaParaUsuario(llamMala).aparente === true &&
  llamMala.servicioLimitado === true && llamMala.estado.servicioLimitado === true);
verdad("la vista de la llamada no menciona la coacción",
  String(L.respuestaLlamadaParaUsuario(llamMala).motivo).toLowerCase().indexOf("coacción") < 0);

estLlam = L.estadoInicial();
let ultimoLlam;
for (i = 1; i <= 3; i++) {
  ultimoLlam = L.resolverLlamada({
    bancoVerificado: true, perfil, estado: estLlam, dni: L.DNI_EJEMPLO, nombre: L.NOMBRE_EJEMPLO, secreto: "palabra-incorrecta", ahora: t0 + i * 100
  });
  estLlam = ultimoLlam.estado;
}
verdad("tres llamadas fallidas bloquean", ultimoLlam.resultado === "bloqueado" && L.estaBloqueado(estLlam, t0 + 400), ultimoLlam.motivo);

const sinCuenta = L.resolverLlamada({
  bancoVerificado: true, perfil: null, estado: L.estadoInicial(), dni: L.DNI_EJEMPLO, nombre: L.NOMBRE_EJEMPLO, secreto: "aurora", ahora: t0
});
verdad("sin cuenta, DNI y nombre no abren nada", sinCuenta.denegadoVisible, sinCuenta.motivo);

const otp1 = L.generarOtp();
const otp2 = L.generarOtp();
verdad("las claves de un solo uso tienen prefijo LH-", /^LH-[0-9A-F]+$/.test(otp1) && /^LH-[0-9A-F]+$/.test(otp2));
verdad("dos claves de un solo uso no son iguales", otp1 !== otp2);
verdad("formato de saldo demo", L.formatoSaldo(1250) === "1.250,00 €");
verdad("formato de saldo falso", L.formatoSaldo(12.4) === "12,40 €");

const lista = L.anadirRegistro([], { id: "a" });
verdad("el registro añade al principio", lista[0].id === "a");

console.log("\n" + ok + " bien, " + fallos + " fallos");
if (fallos) {
  console.log("Fallos:", fallosL.join("; "));
  process.exit(1);
}
process.exit(0);
