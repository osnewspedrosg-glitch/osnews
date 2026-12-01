/* Cuentas locales de Pregunta a Grok · OSNews.
   Cada persona tiene su cuenta en este aparato. No hay servidor, ni claves, ni registro en internet. */
(function (root) {
  "use strict";

  var STORAGE_KEY = "osnews-pregunta-grok-cuentas-v1";
  var SESSION_KEY = "osnews-pregunta-grok-sesion-v1";
  var GUEST_KEY = "osnews-pregunta-grok-invitado-v1";
  var LOCAL_USO_KEY = "osnews-pregunta-grok-usos-locales-v1";
  var MAX_CUENTAS = 12;
  var MAX_PREGUNTAS = 100;
  var FORMATO = "osnews-pregunta-grok-cuenta-v1";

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
    return sha256hex("pregunta-grok-pin-v1:" + salt + ":" + String(pin || ""));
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
    if (ses.desbloqueadas.indexOf(id) === -1) ses.desbloqueadas.push(id);
    ses.activaId = id;
    escribirSesion(ses);
  }

  function estaDesbloqueada(id) {
    return leerSesion().desbloqueadas.indexOf(id) !== -1;
  }

  function limpiarTexto(v, max) {
    return String(v || "").replace(/\s+/g, " ").trim().slice(0, max || 40);
  }

  function limpiarPreguntas(lista) {
    if (!Array.isArray(lista)) return [];
    return lista.filter(function (p) {
      return p && typeof p === "object" && typeof p.texto === "string" && p.texto.trim();
    }).map(function (p) {
      return {
        id: p.id || uid(),
        texto: String(p.texto).slice(0, 4000),
        tema: p.tema ? String(p.tema).slice(0, 40) : "",
        t: p.t || Date.now(),
        via: p.via ? String(p.via).slice(0, 40) : ""
      };
    }).slice(-MAX_PREGUNTAS);
  }

  function cuentaNueva(opts) {
    opts = opts || {};
    var pin = opts.pin != null && String(opts.pin).length ? String(opts.pin) : "";
    var salt = pin ? uid() : null;
    var nombre = limpiarTexto(opts.nombreUsuario || opts.nombre, 40);
    if (!nombre) throw new Error("Hace falta tu nombre o apodo.");
    if (pin && (pin.length < 4 || pin.length > 8 || !/^\d+$/.test(pin))) {
      throw new Error("El PIN local, si lo pones, es de 4 a 8 cifras. Se queda en este aparato.");
    }
    return {
      id: opts.id || uid(),
      nombreUsuario: nombre,
      pinHash: pin ? hashPin(pin, salt) : null,
      pinSalt: salt,
      creado: nowIso(),
      actualizado: nowIso(),
      preguntas: limpiarPreguntas(opts.preguntas)
    };
  }

  function listar() {
    return cargar().cuentas.map(resumen);
  }

  function resumen(c) {
    return {
      id: c.id,
      nombreUsuario: c.nombreUsuario,
      tienePin: !!c.pinHash,
      creado: c.creado,
      actualizado: c.actualizado,
      preguntas: (c.preguntas || []).length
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
    var inv = leerInvitado();
    if (inv.length && !(c.preguntas || []).length) {
      c.preguntas = limpiarPreguntas(inv);
      escribirInvitado([]);
    }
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


  function elegir(id) {
    var data = cargar();
    var c = buscar(id, data);
    if (!c) throw new Error("No encuentro esa cuenta en este aparato.");
    data.activaId = id;
    if (!guardar(data)) throw new Error("No se pudo guardar la cuenta en este aparato.");
    return c;
  }

  function usarInvitado() {
    var data = cargar();
    data.activaId = null;
    guardar(data);
  }

  function guardarCuenta(cuenta) {
    var data = cargar();
    var c = buscar(cuenta.id, data);
    if (!c) throw new Error("No encuentro esa cuenta.");
    var i = data.cuentas.indexOf(c);
    cuenta.preguntas = limpiarPreguntas(cuenta.preguntas);
    cuenta.actualizado = nowIso();
    data.cuentas[i] = cuenta;
    if (!guardar(data)) throw new Error("No se pudo guardar la cuenta en este aparato.");
    return cuenta;
  }

  function leerInvitado() {
    var store = getStore();
    var raw = null;
    try { raw = store.getItem(GUEST_KEY); } catch (e) { return []; }
    var d = safeJsonParse(raw, { preguntas: [] });
    return limpiarPreguntas(d.preguntas);
  }

  function escribirInvitado(preguntas) {
    var store = getStore();
    try {
      store.setItem(GUEST_KEY, JSON.stringify({ preguntas: limpiarPreguntas(preguntas) }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function historial() {
    var c = activa();
    if (c && !c.bloqueada) return limpiarPreguntas(c.preguntas);
    return leerInvitado();
  }

  function anadirPregunta(texto, meta) {
    meta = meta || {};
    var item = {
      id: uid(),
      texto: String(texto || "").trim().slice(0, 4000),
      tema: meta.tema ? String(meta.tema).slice(0, 40) : "",
      t: Date.now(),
      via: meta.via ? String(meta.via).slice(0, 40) : ""
    };
    if (!item.texto) throw new Error("Escribe una pregunta antes de guardarla.");
    var c = activa();
    if (c && !c.bloqueada) {
      c.preguntas = limpiarPreguntas((c.preguntas || []).concat([item]));
      guardarCuenta(c);
    } else {
      escribirInvitado(leerInvitado().concat([item]));
    }
    return item;
  }

  function borrarHistorial(opts) {
    opts = opts || {};
    if (!opts.confirmacion) throw new Error("Para borrar el historial hay que confirmarlo.");
    var c = activa();
    if (c && !c.bloqueada) {
      c.preguntas = [];
      guardarCuenta(c);
      return true;
    }
    escribirInvitado([]);
    return true;
  }

  function exportarHistorial() {
    return JSON.stringify({
      formato: "osnews-pregunta-grok-historial-v1",
      aviso: "Solo son las preguntas que escribiste tú. OSNews no guarda las respuestas de Grok porque no las ve.",
      exportado: nowIso(),
      preguntas: historial()
    }, null, 2);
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
    if (data.activaId === id) data.activaId = null;
    guardar(data);
    var ses = leerSesion();
    ses.desbloqueadas = ses.desbloqueadas.filter(function (x) { return x !== id; });
    if (ses.activaId === id) ses.activaId = null;
    escribirSesion(ses);
    return true;
  }

  function exportar(id) {
    var c = buscar(id);
    if (!c) throw new Error("No encuentro esa cuenta.");
    if (c.pinHash && !estaDesbloqueada(id)) throw new Error("Desbloquea la cuenta para exportarla.");
    return JSON.stringify({
      formato: FORMATO,
      aviso: "Copia local de una cuenta de Pregunta a Grok · OSNews. No es una cuenta de internet. Los datos viajan solo si tú envías este archivo.",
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
    if (!obj || (obj.formato !== FORMATO && !obj.cuenta && !obj.nombreUsuario)) {
      throw new Error("Ese archivo no parece una cuenta de Pregunta a Grok · OSNews.");
    }
    var src = obj.cuenta || obj;
    var c = cuentaNueva({
      nombreUsuario: src.nombreUsuario || src.nombre
    });
    c.pinHash = src.pinHash || null;
    c.pinSalt = src.pinSalt || null;
    c.preguntas = limpiarPreguntas(src.preguntas);
    data.cuentas.push(c);
    data.activaId = c.id;
    if (!guardar(data)) throw new Error("No se pudo guardar la cuenta importada.");
    if (!c.pinHash) desbloquear(c.id);
    return c;
  }

  function borrarTodoLocal(opts) {
    opts = opts || {};
    if (!opts.confirmacion) throw new Error("Para borrar todas las cuentas hay que confirmarlo.");
    var store = getStore();
    try {
      store.removeItem(STORAGE_KEY);
      store.removeItem(GUEST_KEY);
    } catch (e) {}
    escribirSesion({ desbloqueadas: [], activaId: null });
    return true;
  }

  function cerrarSesion(id) {
    var ses = leerSesion();
    if (id) ses.desbloqueadas = ses.desbloqueadas.filter(function (x) { return x !== id; });
    else { ses.desbloqueadas = []; ses.activaId = null; }
    escribirSesion(ses);
  }

  function usosLocales() {
    var store = getStore();
    try { return Math.max(0, parseInt(store.getItem(LOCAL_USO_KEY) || "0", 10) || 0); } catch (e) { return 0; }
  }

  function sumarUsoLocal() {
    var n = usosLocales() + 1;
    try { getStore().setItem(LOCAL_USO_KEY, String(n)); } catch (e) {}
    return n;
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    SESSION_KEY: SESSION_KEY,
    GUEST_KEY: GUEST_KEY,
    LOCAL_USO_KEY: LOCAL_USO_KEY,
    MAX_CUENTAS: MAX_CUENTAS,
    MAX_PREGUNTAS: MAX_PREGUNTAS,
    FORMATO: FORMATO,
    hashPin: hashPin,
    cargar: cargar,
    listar: listar,
    resumen: resumen,
    crear: crear,
    activar: activar,
    activa: activa,
    buscar: buscar,
    elegir: elegir,
    usarInvitado: usarInvitado,
    guardarCuenta: guardarCuenta,
    historial: historial,
    anadirPregunta: anadirPregunta,
    borrarHistorial: borrarHistorial,
    exportarHistorial: exportarHistorial,
    borrarCuenta: borrarCuenta,
    exportar: exportar,
    importar: importar,
    borrarTodoLocal: borrarTodoLocal,
    comprobarPin: comprobarPin,
    estaDesbloqueada: estaDesbloqueada,
    cerrarSesion: cerrarSesion,
    usosLocales: usosLocales,
    sumarUsoLocal: sumarUsoLocal
  };
  root.PreguntaGrokCuentas = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
