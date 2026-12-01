/* Cuentas locales de GirlAI / BoyAI.
   Cada persona tiene su cuenta y su bot personalizado en este aparato.
   No hay servidor, ni contraseñas enviadas, ni registro real. */
(function (root) {
  "use strict";

  var STORAGE_KEY = "osnews-amorai-cuentas-v1";
  var SESSION_KEY = "osnews-amorai-sesion-v1";
  var MAYOR_KEY = "osnews-amorai-mayor-edad";
  var MAX_CUENTAS = 12;
  var MAX_MENSAJES = 200;
  var MAX_RECUERDOS = 40;

  function uid() {
    return "c" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function safeJsonParse(raw, fallback) {
    try {
      var v = JSON.parse(raw);
      return v && typeof v === "object" ? v : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function memoryStorage() {
    var map = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
      setItem: function (k, v) { map[k] = String(v); },
      removeItem: function (k) { delete map[k]; }
    };
  }

  var memLocal = memoryStorage();
  var memSession = memoryStorage();

  function getStore() {
    if (typeof localStorage !== "undefined") return localStorage;
    return memLocal;
  }

  function getSession() {
    if (typeof sessionStorage !== "undefined") return sessionStorage;
    return memSession;
  }

  function sha256hex(text) {
    var s = String(text || "");
    if (typeof require === "function") {
      try {
        return require("crypto").createHash("sha256").update(s, "utf8").digest("hex");
      } catch (e) {}
    }
    /* Reserva local (no se envía a ninguna red). */
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    var a = (h >>> 0).toString(16).padStart(8, "0");
    var h2 = 0x811c9dc5;
    for (var j = s.length - 1; j >= 0; j--) {
      h2 ^= s.charCodeAt(j);
      h2 = Math.imul(h2, 16777619);
    }
    var b = (h2 >>> 0).toString(16).padStart(8, "0");
    return "local:" + a + b + a.split("").reverse().join("") + b;
  }

  function hashPin(pin, salt) {
    return sha256hex("amorai-pin-v1:" + salt + ":" + String(pin || ""));
  }

  function estadoVacio() {
    return { version: 1, activaId: null, cuentas: [] };
  }

  function cargar() {
    var store = getStore();
    if (!store) return estadoVacio();
    var raw = null;
    try { raw = store.getItem(STORAGE_KEY); } catch (e) { return estadoVacio(); }
    var data = safeJsonParse(raw, estadoVacio());
    if (!Array.isArray(data.cuentas)) data.cuentas = [];
    data.version = 1;
    return data;
  }

  function guardar(data) {
    var store = getStore();
    if (!store) return false;
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function leerSesion() {
    var s = getSession();
    if (!s) return { desbloqueadas: [], activaId: null };
    var d = safeJsonParse((function () { try { return s.getItem(SESSION_KEY); } catch (e) { return null; } })(), { desbloqueadas: [], activaId: null });
    if (!Array.isArray(d.desbloqueadas)) d.desbloqueadas = [];
    return d;
  }

  function escribirSesion(d) {
    var s = getSession();
    if (!s) return;
    try { s.setItem(SESSION_KEY, JSON.stringify(d)); } catch (e) {}
  }

  function desbloquear(id) {
    var ses = leerSesion();
    if (ses.desbloqueadas.indexOf(id) < 0) ses.desbloqueadas.push(id);
    ses.activaId = id;
    escribirSesion(ses);
  }

  function estaDesbloqueada(id) {
    var ses = leerSesion();
    return ses.desbloqueadas.indexOf(id) >= 0;
  }

  function limpiarTexto(v, max) {
    return String(v || "").replace(/\s+/g, " ").trim().slice(0, max || 40);
  }

  var PERSONALIDADES = ["cariñosa", "serena", "alegre", "reflexiva"];

  function normalizarPersonalidad(p) {
    p = String(p || "").toLowerCase();
    if (p === "carinoso" || p === "cariñoso" || p === "carinosa") p = "cariñosa";
    if (p === "sereno") p = "serena";
    if (p === "reflexivo") p = "reflexiva";
    return PERSONALIDADES.indexOf(p) >= 0 ? p : "cariñosa";
  }

  function normalizarTipo(t) {
    t = String(t || "").toLowerCase();
    return t === "boyai" ? "boyai" : "girlai";
  }

  function cuentaNueva(opts) {
    opts = opts || {};
    var pin = opts.pin != null && String(opts.pin).length ? String(opts.pin) : "";
    var salt = pin ? uid() : null;
    var nombre = limpiarTexto(opts.nombreUsuario || opts.nombre, 40);
    var apodo = limpiarTexto(opts.apodo || nombre, 40);
    var bot = limpiarTexto(opts.botNombre, 40);
    var tipo = normalizarTipo(opts.tipo);
    if (!bot) bot = tipo === "boyai" ? "Leo" : "Lía";
    if (!nombre) throw new Error("Hace falta tu nombre o apodo.");
    if (pin && (pin.length < 4 || pin.length > 8 || !/^\d+$/.test(pin))) {
      throw new Error("El PIN local, si lo pones, es de 4 a 8 cifras. Se queda en este aparato.");
    }
    return {
      id: opts.id || uid(),
      nombreUsuario: nombre,
      apodo: apodo || nombre,
      pinHash: pin ? hashPin(pin, salt) : null,
      pinSalt: salt,
      botNombre: bot,
      personalidad: normalizarPersonalidad(opts.personalidad),
      tipo: tipo,
      creado: nowIso(),
      actualizado: nowIso(),
      mensajes: [],
      recuerdos: [],
      histTu: [],
      histIa: [],
      U: 0,
      t0: null,
      gestos: { saludar: 0, gracias: 0, bueno: 0 },
      voz: true
    };
  }

  function listar() {
    return cargar().cuentas.map(resumen);
  }

  function resumen(c) {
    return {
      id: c.id,
      nombreUsuario: c.nombreUsuario,
      apodo: c.apodo,
      botNombre: c.botNombre,
      personalidad: c.personalidad,
      tipo: c.tipo,
      tienePin: !!c.pinHash,
      creado: c.creado,
      actualizado: c.actualizado,
      mensajes: (c.mensajes || []).length,
      recuerdos: (c.recuerdos || []).length
    };
  }

  function buscar(id, data) {
    data = data || cargar();
    for (var i = 0; i < data.cuentas.length; i++) {
      if (data.cuentas[i].id === id) return data.cuentas[i];
    }
    return null;
  }

  function crear(opts) {
    var data = cargar();
    if (data.cuentas.length >= MAX_CUENTAS) {
      throw new Error("En este aparato caben como máximo " + MAX_CUENTAS + " cuentas locales.");
    }
    var c = cuentaNueva(opts);
    data.cuentas.push(c);
    data.activaId = c.id;
    if (!guardar(data)) throw new Error("No se pudo guardar la cuenta en este aparato.");
    desbloquear(c.id);
    return c;
  }

  function comprobarPin(cuenta, pin) {
    if (!cuenta.pinHash) return true;
    if (pin == null || String(pin) === "") return false;
    return hashPin(String(pin), cuenta.pinSalt) === cuenta.pinHash;
  }

  function activar(id, pin) {
    var data = cargar();
    var c = buscar(id, data);
    if (!c) throw new Error("No encuentro esa cuenta en este aparato.");
    if (c.pinHash && !estaDesbloqueada(id) && !comprobarPin(c, pin)) {
      var err = new Error("El PIN no coincide. Es un candado local de este aparato, no una contraseña de internet.");
      err.codigo = "pin";
      throw err;
    }
    data.activaId = id;
    guardar(data);
    desbloquear(id);
    return c;
  }

  function activa() {
    var data = cargar();
    if (!data.activaId) return null;
    var c = buscar(data.activaId, data);
    if (!c) return null;
    if (c.pinHash && !estaDesbloqueada(c.id)) return { bloqueada: true, resumen: resumen(c) };
    return c;
  }

  function actualizar(id, patch) {
    var data = cargar();
    var c = buscar(id, data);
    if (!c) throw new Error("No encuentro esa cuenta.");
    if (c.pinHash && !estaDesbloqueada(id)) throw new Error("Desbloquea la cuenta para cambiarla.");
    patch = patch || {};
    if (patch.nombreUsuario != null) c.nombreUsuario = limpiarTexto(patch.nombreUsuario, 40) || c.nombreUsuario;
    if (patch.apodo != null) c.apodo = limpiarTexto(patch.apodo, 40) || c.apodo;
    if (patch.botNombre != null) c.botNombre = limpiarTexto(patch.botNombre, 40) || c.botNombre;
    if (patch.personalidad != null) c.personalidad = normalizarPersonalidad(patch.personalidad);
    if (patch.tipo != null) c.tipo = normalizarTipo(patch.tipo);
    if (patch.mensajes) c.mensajes = patch.mensajes.slice(-MAX_MENSAJES);
    if (patch.recuerdos) c.recuerdos = patch.recuerdos.slice(-MAX_RECUERDOS);
    if (patch.histTu) c.histTu = patch.histTu.slice(-20);
    if (patch.histIa) c.histIa = patch.histIa.slice(-20);
    if (patch.U != null) c.U = Math.max(0, Math.floor(Number(patch.U) || 0));
    if (patch.t0 !== undefined) c.t0 = patch.t0;
    if (patch.gestos) c.gestos = {
      saludar: Math.max(0, Math.floor(Number(patch.gestos.saludar) || 0)),
      gracias: Math.max(0, Math.floor(Number(patch.gestos.gracias) || 0)),
      bueno: Math.max(0, Math.floor(Number(patch.gestos.bueno) || 0))
    };
    if (typeof patch.voz === "boolean") c.voz = patch.voz;
    c.actualizado = nowIso();
    guardar(data);
    return c;
  }

  function guardarCuenta(cuenta) {
    var data = cargar();
    var c = buscar(cuenta.id, data);
    if (!c) throw new Error("No encuentro esa cuenta.");
    var i = data.cuentas.indexOf(c);
    cuenta.mensajes = (cuenta.mensajes || []).slice(-MAX_MENSAJES);
    cuenta.recuerdos = (cuenta.recuerdos || []).slice(-MAX_RECUERDOS);
    cuenta.histTu = (cuenta.histTu || []).slice(-20);
    cuenta.histIa = (cuenta.histIa || []).slice(-20);
    cuenta.actualizado = nowIso();
    data.cuentas[i] = cuenta;
    guardar(data);
    return cuenta;
  }

  function borrarMemoria(id) {
    var c = buscar(id);
    if (!c) throw new Error("No encuentro esa cuenta.");
    if (c.pinHash && !estaDesbloqueada(id)) throw new Error("Desbloquea la cuenta para borrar su memoria.");
    c.mensajes = [];
    c.recuerdos = [];
    c.histTu = [];
    c.histIa = [];
    c.U = 0;
    c.t0 = null;
    c.gestos = { saludar: 0, gracias: 0, bueno: 0 };
    return guardarCuenta(c);
  }

  function borrarCuenta(id, opts) {
    opts = opts || {};
    if (!opts.confirmacion) throw new Error("Para borrar la cuenta hay que confirmarlo.");
    var data = cargar();
    var c = buscar(id, data);
    if (!c) throw new Error("No encuentro esa cuenta.");
    if (c.pinHash && !comprobarPin(c, opts.pin) && !estaDesbloqueada(id)) {
      var err = new Error("El PIN no coincide.");
      err.codigo = "pin";
      throw err;
    }
    data.cuentas = data.cuentas.filter(function (x) { return x.id !== id; });
    if (data.activaId === id) data.activaId = data.cuentas[0] ? data.cuentas[0].id : null;
    guardar(data);
    var ses = leerSesion();
    ses.desbloqueadas = ses.desbloqueadas.filter(function (x) { return x !== id; });
    if (ses.activaId === id) ses.activaId = data.activaId;
    escribirSesion(ses);
    return true;
  }

  function exportar(id) {
    var c = buscar(id);
    if (!c) throw new Error("No encuentro esa cuenta.");
    if (c.pinHash && !estaDesbloqueada(id)) throw new Error("Desbloquea la cuenta para exportarla.");
    return JSON.stringify({
      formato: "osnews-amorai-cuenta-v1",
      aviso: "Copia local de una cuenta de GirlAI/BoyAI. No es una cuenta de internet. Los datos viajan solo si tú envías este archivo.",
      exportado: nowIso(),
      cuenta: c
    }, null, 2);
  }

  function importar(json) {
    var data = cargar();
    if (data.cuentas.length >= MAX_CUENTAS) {
      throw new Error("En este aparato caben como máximo " + MAX_CUENTAS + " cuentas locales.");
    }
    var obj = typeof json === "string" ? safeJsonParse(json, null) : json;
    if (!obj || (obj.formato !== "osnews-amorai-cuenta-v1" && !obj.cuenta && !obj.nombreUsuario)) {
      throw new Error("Ese archivo no parece una cuenta de GirlAI/BoyAI.");
    }
    var src = obj.cuenta || obj;
    var c = cuentaNueva({
      nombreUsuario: src.nombreUsuario,
      apodo: src.apodo,
      botNombre: src.botNombre,
      personalidad: src.personalidad,
      tipo: src.tipo
    });
    c.pinHash = src.pinHash || null;
    c.pinSalt = src.pinSalt || null;
    c.mensajes = Array.isArray(src.mensajes) ? src.mensajes.slice(-MAX_MENSAJES) : [];
    c.recuerdos = Array.isArray(src.recuerdos) ? src.recuerdos.slice(-MAX_RECUERDOS) : [];
    c.histTu = Array.isArray(src.histTu) ? src.histTu.slice(-20) : [];
    c.histIa = Array.isArray(src.histIa) ? src.histIa.slice(-20) : [];
    c.U = Math.max(0, Math.floor(Number(src.U) || 0));
    c.t0 = null;
    c.gestos = src.gestos || { saludar: 0, gracias: 0, bueno: 0 };
    c.voz = src.voz !== false;
    data.cuentas.push(c);
    data.activaId = c.id;
    guardar(data);
    if (!c.pinHash) desbloquear(c.id);
    return c;
  }

  function borrarTodoLocal(opts) {
    opts = opts || {};
    if (!opts.confirmacion) throw new Error("Hay que confirmar el borrado de todas las cuentas de este aparato.");
    var store = getStore();
    if (store) {
      try { store.removeItem(STORAGE_KEY); } catch (e) {}
      try { store.removeItem(MAYOR_KEY); } catch (e) {}
    }
    var s = getSession();
    if (s) try { s.removeItem(SESSION_KEY); } catch (e) {}
    return true;
  }

  function cerrarSesion(id) {
    var ses = leerSesion();
    if (id) ses.desbloqueadas = ses.desbloqueadas.filter(function (x) { return x !== id; });
    else { ses.desbloqueadas = []; ses.activaId = null; }
    escribirSesion(ses);
  }

  function mayorEdadAceptada() {
    var store = getStore();
    if (!store) return false;
    try { return store.getItem(MAYOR_KEY) === "si"; } catch (e) { return false; }
  }

  function aceptarMayorEdad() {
    var store = getStore();
    if (!store) return false;
    try { store.setItem(MAYOR_KEY, "si"); return true; } catch (e) { return false; }
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    SESSION_KEY: SESSION_KEY,
    MAYOR_KEY: MAYOR_KEY,
    MAX_CUENTAS: MAX_CUENTAS,
    PERSONALIDADES: PERSONALIDADES,
    hashPin: hashPin,
    cargar: cargar,
    listar: listar,
    resumen: resumen,
    crear: crear,
    activar: activar,
    activa: activa,
    buscar: buscar,
    actualizar: actualizar,
    guardarCuenta: guardarCuenta,
    borrarMemoria: borrarMemoria,
    borrarCuenta: borrarCuenta,
    exportar: exportar,
    importar: importar,
    borrarTodoLocal: borrarTodoLocal,
    comprobarPin: comprobarPin,
    estaDesbloqueada: estaDesbloqueada,
    cerrarSesion: cerrarSesion,
    mayorEdadAceptada: mayorEdadAceptada,
    aceptarMayorEdad: aceptarMayorEdad,
    normalizarTipo: normalizarTipo,
    normalizarPersonalidad: normalizarPersonalidad
  };
  root.AmoraCuentas = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
