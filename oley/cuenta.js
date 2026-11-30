/* Ol&e — cuentas locales (solo este aparato).
   Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
(function (root) {
  "use strict";
  var CLAVE = "oley-cuentas";
  var SESION = "oley-sesion";

  function memoria() {
    var d = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; },
      setItem: function (k, v) { d[k] = String(v); },
      removeItem: function (k) { delete d[k]; }
    };
  }

  function almacen(pref) {
    if (pref) return pref;
    try {
      if (typeof localStorage !== "undefined" && localStorage) {
        localStorage.setItem("oley-ping", "1");
        localStorage.removeItem("oley-ping");
        return localStorage;
      }
    } catch (e) {}
    return memoria();
  }

  function sesionAlmacen() {
    try {
      if (typeof sessionStorage !== "undefined" && sessionStorage) return sessionStorage;
    } catch (e) {}
    return memoria();
  }

  function nuevoId() {
    var c = (typeof crypto !== "undefined" && crypto.getRandomValues) ? crypto : null;
    if (c) {
      var b = new Uint8Array(8);
      c.getRandomValues(b);
      return Array.from(b, function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    }
    return "c" + Date.now().toString(16) + Math.floor(Math.random() * 1e6).toString(16);
  }

  function bytesAHex(buf) {
    return Array.from(new Uint8Array(buf), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  }

  function hashearPin(pin, salt) {
    var enc = new TextEncoder();
    var data = enc.encode("oley|" + salt + "|" + String(pin));
    return crypto.subtle.digest("SHA-256", data).then(bytesAHex);
  }

  function leer(st) {
    var raw = st.getItem(CLAVE);
    if (!raw) return { version: 1, activa: null, cuentas: {} };
    try {
      var d = JSON.parse(raw);
      if (!d || typeof d !== "object") throw 0;
      d.version = 1;
      d.cuentas = d.cuentas || {};
      Object.keys(d.cuentas).forEach(function (k) { completar(d.cuentas[k]); });
      return d;
    } catch (e) {
      return { version: 1, activa: null, cuentas: {} };
    }
  }

  function escribir(st, d) {
    st.setItem(CLAVE, JSON.stringify(d));
  }

  function vacia(id, nombre, ahora) {
    return {
      id: id,
      nombre: nombre,
      pinHash: null,
      pinSalt: null,
      creado: ahora,
      ultimo: ahora,
      historial: [],
      conversacion: [],
      hechos: [],
      notas: [],
      recordatorios: [],
      aciertos: { peticiones: 0, aciertos: 0, aciertosTexto: 0, aciertosIntent: 0 },
      ultimaRecamara: [],
      compras: { senales: {}, lista: [], aciertos: { marcados: 0, aciertos: 0, dudosos: 0 } },
      apuestas: { marcas: {}, aciertos: { marcados: 0, aciertos: 0 } }
    };
  }

  function completar(c) {
    if (!c) return c;
    c.historial = c.historial || [];
    c.conversacion = c.conversacion || [];
    c.hechos = c.hechos || [];
    c.notas = c.notas || [];
    c.recordatorios = c.recordatorios || [];
    c.aciertos = c.aciertos || { peticiones: 0, aciertos: 0, aciertosTexto: 0, aciertosIntent: 0 };
    c.ultimaRecamara = c.ultimaRecamara || [];
    c.compras = c.compras || { senales: {}, lista: [], aciertos: { marcados: 0, aciertos: 0, dudosos: 0 } };
    c.compras.senales = c.compras.senales || {};
    c.compras.lista = c.compras.lista || [];
    c.compras.aciertos = c.compras.aciertos || { marcados: 0, aciertos: 0, dudosos: 0 };
    c.apuestas = c.apuestas || { marcas: {}, aciertos: { marcados: 0, aciertos: 0 } };
    c.apuestas.marcas = c.apuestas.marcas || {};
    c.apuestas.aciertos = c.apuestas.aciertos || { marcados: 0, aciertos: 0 };
    return c;
  }

  function Cuenta(st, se) {
    this.st = almacen(st);
    this.se = se || sesionAlmacen();
  }

  var P = Cuenta.prototype;

  P.listar = function () {
    var d = leer(this.st);
    return Object.keys(d.cuentas).map(function (id) {
      var c = d.cuentas[id];
      return { id: c.id, nombre: c.nombre, tienePin: !!c.pinHash, creado: c.creado, ultimo: c.ultimo, peticiones: (c.historial || []).length };
    }).sort(function (a, b) { return (b.ultimo || 0) - (a.ultimo || 0); });
  };

  P.crear = function (nombre, pin) {
    var self = this;
    nombre = String(nombre || "").trim();
    if (!nombre) return Promise.reject(new Error("Escribe un nombre para la cuenta."));
    if (nombre.length > 40) return Promise.reject(new Error("El nombre es demasiado largo (máximo 40 caracteres)."));
    var d = leer(this.st);
    var existe = Object.keys(d.cuentas).some(function (id) {
      return d.cuentas[id].nombre.toLowerCase() === nombre.toLowerCase();
    });
    if (existe) return Promise.reject(new Error("Ya hay una cuenta con ese nombre en este aparato."));
    var id = nuevoId();
    var ahora = Date.now();
    var c = vacia(id, nombre, ahora);
    var fin = function () {
      d.cuentas[id] = c;
      d.activa = id;
      escribir(self.st, d);
      self.se.setItem(SESION, id);
      return self.copia(c);
    };
    pin = pin == null ? "" : String(pin);
    if (!pin) return Promise.resolve(fin());
    if (pin.length < 4) return Promise.reject(new Error("El PIN, si lo pones, tiene que tener al menos 4 caracteres."));
    c.pinSalt = nuevoId() + nuevoId();
    return hashearPin(pin, c.pinSalt).then(function (h) { c.pinHash = h; return fin(); });
  };

  P.entrar = function (id, pin) {
    var self = this;
    var d = leer(this.st);
    var c = d.cuentas[id];
    if (!c) return Promise.reject(new Error("No encuentro esa cuenta en este aparato."));
    var ok = function () {
      c.ultimo = Date.now();
      d.activa = id;
      escribir(self.st, d);
      self.se.setItem(SESION, id);
      return self.copia(c);
    };
    if (!c.pinHash) return Promise.resolve(ok());
    pin = pin == null ? "" : String(pin);
    if (!pin) return Promise.reject(new Error("Esta cuenta tiene PIN."));
    return hashearPin(pin, c.pinSalt).then(function (h) {
      if (h !== c.pinHash) throw new Error("PIN incorrecto.");
      return ok();
    });
  };

  P.sesionAbierta = function () {
    var id = this.se.getItem(SESION);
    if (!id) return null;
    var d = leer(this.st);
    return d.cuentas[id] ? this.copia(d.cuentas[id]) : null;
  };

  P.salir = function () {
    this.se.removeItem(SESION);
    var d = leer(this.st);
    d.activa = null;
    escribir(this.st, d);
  };

  P.cargar = function (id) {
    var d = leer(this.st);
    var c = d.cuentas[id];
    return c ? this.copia(c) : null;
  };

  P.guardar = function (cuenta) {
    var d = leer(this.st);
    if (!d.cuentas[cuenta.id]) throw new Error("Esa cuenta ya no está en este aparato.");
    var prev = d.cuentas[cuenta.id];
    cuenta.pinHash = prev.pinHash;
    cuenta.pinSalt = prev.pinSalt;
    cuenta.nombre = prev.nombre;
    cuenta.creado = prev.creado;
    cuenta.ultimo = Date.now();
    d.cuentas[cuenta.id] = this.copia(cuenta);
    escribir(this.st, d);
    return this.copia(d.cuentas[cuenta.id]);
  };

  P.cambiarNombre = function (id, nombre) {
    nombre = String(nombre || "").trim();
    if (!nombre) throw new Error("Escribe un nombre.");
    if (nombre.length > 40) throw new Error("El nombre es demasiado largo (máximo 40 caracteres).");
    var d = leer(this.st);
    var c = d.cuentas[id];
    if (!c) throw new Error("No encuentro esa cuenta.");
    var choque = Object.keys(d.cuentas).some(function (k) {
      return k !== id && d.cuentas[k].nombre.toLowerCase() === nombre.toLowerCase();
    });
    if (choque) throw new Error("Ya hay una cuenta con ese nombre en este aparato.");
    c.nombre = nombre;
    c.ultimo = Date.now();
    escribir(this.st, d);
    return this.copia(c);
  };

  P.ponerPin = function (id, pinActual, pinNuevo) {
    var self = this;
    var d = leer(this.st);
    var c = d.cuentas[id];
    if (!c) return Promise.reject(new Error("No encuentro esa cuenta."));
    pinNuevo = pinNuevo == null ? "" : String(pinNuevo);
    var sigue = function () {
      if (!pinNuevo) {
        c.pinHash = null;
        c.pinSalt = null;
        escribir(self.st, d);
        return self.copia(c);
      }
      if (pinNuevo.length < 4) throw new Error("El PIN, si lo pones, tiene que tener al menos 4 caracteres.");
      c.pinSalt = nuevoId() + nuevoId();
      return hashearPin(pinNuevo, c.pinSalt).then(function (h) {
        c.pinHash = h;
        escribir(self.st, d);
        return self.copia(c);
      });
    };
    if (!c.pinHash) return Promise.resolve().then(sigue);
    return hashearPin(String(pinActual || ""), c.pinSalt).then(function (h) {
      if (h !== c.pinHash) throw new Error("PIN actual incorrecto.");
      return sigue();
    });
  };

  P.borrar = function (id) {
    var d = leer(this.st);
    if (!d.cuentas[id]) throw new Error("No encuentro esa cuenta.");
    delete d.cuentas[id];
    if (d.activa === id) d.activa = null;
    if (this.se.getItem(SESION) === id) this.se.removeItem(SESION);
    escribir(this.st, d);
  };

  P.borrarTodas = function () {
    this.st.removeItem(CLAVE);
    this.se.removeItem(SESION);
  };

  P.borrarHistorial = function (id) {
    var d = leer(this.st);
    var c = d.cuentas[id];
    if (!c) throw new Error("No encuentro esa cuenta.");
    c.historial = [];
    c.conversacion = [];
    c.hechos = [];
    c.ultimaRecamara = [];
    c.aciertos = { peticiones: 0, aciertos: 0, aciertosTexto: 0, aciertosIntent: 0 };
    c.compras = { senales: {}, lista: [], aciertos: { marcados: 0, aciertos: 0, dudosos: 0 } };
    c.apuestas = { marcas: {}, aciertos: { marcados: 0, aciertos: 0 } };
    c.ultimo = Date.now();
    escribir(this.st, d);
    return this.copia(c);
  };

  P.copia = function (c) {
    return JSON.parse(JSON.stringify(completar(c)));
  };

  var api = { Cuenta: Cuenta, CLAVE: CLAVE, SESION: SESION, memoria: memoria, hashearPin: hashearPin };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OleyCuenta = api;
})(typeof window !== "undefined" ? window : globalThis);
