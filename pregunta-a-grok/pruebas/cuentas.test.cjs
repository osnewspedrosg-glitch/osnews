#!/usr/bin/env node
"use strict";
const A = require("../cuentas.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name + (extra ? " — " + extra : ""));
}

A.borrarTodoLocal({ confirmacion: true });
ok("empieza vacío", A.listar().length === 0 && A.historial().length === 0);

const a = A.crear({ nombre: "Pedro", pin: "1234" });
ok("crea cuenta con PIN y no guarda el PIN en claro", a.nombreUsuario === "Pedro" && a.pinHash && !/1234/.test(JSON.stringify(a)));
const b = A.crear({ nombre: "Sam" });
ok("segunda cuenta independiente", b.id !== a.id && A.listar().length === 2 && !b.pinHash);

A.anadirPregunta("¿Qué es un quark?", { tema: "ciencia", via: "web" });
ok("la pregunta va a la cuenta activa (Sam)", A.buscar(b.id).preguntas.length === 1 && A.buscar(a.id).preguntas.length === 0);

A.activar(a.id, "1234");
A.anadirPregunta("Noticia del día", { tema: "noticias", via: "web" });
ok("el historial de Pedro no se mezcla con Sam", A.buscar(a.id).preguntas.length === 1 && A.buscar(b.id).preguntas.length === 1);

A.cerrarSesion(a.id);
try { A.activar(a.id, "0000"); ok("PIN incorrecto falla", false); }
catch (e) { ok("PIN incorrecto falla", e.codigo === "pin"); }
ok("PIN correcto activa", !!A.activar(a.id, "1234"));

const json = A.exportar(a.id);
ok("exporta formato local", /osnews-pregunta-grok-cuenta-v1/.test(json) && /Noticia del día/.test(json));
const d = A.importar(json);
ok("importa como cuenta nueva", d.id !== a.id && d.nombreUsuario === "Pedro" && (d.preguntas || []).length === 1);

try { A.borrarCuenta(d.id, {}); ok("borrar sin confirmar falla", false); }
catch (e) { ok("borrar sin confirmar falla", /confirmar/.test(e.message)); }
ok("borrar con confirmación", A.borrarCuenta(d.id, { confirmacion: true, pin: "1234" }) === true);
ok("la otra cuenta sigue", A.buscar(a.id) && !A.buscar(d.id));

A.usarInvitado();
A.anadirPregunta("Pregunta de invitado", { via: "web" });
ok("historial de invitado no entra en cuentas", A.historial().length === 1 && A.buscar(a.id).preguntas.length === 1);

const hist = A.exportarHistorial();
ok("exporta solo preguntas, no respuestas", /osnews-pregunta-grok-historial-v1/.test(hist) && /Pregunta de invitado/.test(hist) && !/respuesta de Grok/i.test(hist));

ok("máximo 12", A.MAX_CUENTAS === 12);
A.borrarTodoLocal({ confirmacion: true });
for (let i = 0; i < 12; i++) A.crear({ nombre: "U" + i });
try { A.crear({ nombre: "extra" }); ok("la 13.ª cuenta falla", false); }
catch (e) { ok("la 13.ª cuenta falla", /12/.test(e.message)); }


A.borrarTodoLocal({ confirmacion: true });
A.anadirPregunta("Del invitado", { via: "web" });
const g = A.crear({ nombre: "Nueva" });
ok("al crear una cuenta se pasa el historial de invitado", (g.preguntas || []).length === 1 && g.preguntas[0].texto === "Del invitado");
ok("sigue en el historial de la cuenta nueva", A.historial().length === 1 && A.historial()[0].texto === "Del invitado");

process.exit(fails ? 1 : 0);

