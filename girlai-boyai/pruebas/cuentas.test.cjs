#!/usr/bin/env node
"use strict";
const A = require("../js/cuentas.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name + (extra ? " — " + extra : ""));
}

A.borrarTodoLocal({ confirmacion: true });
const a = A.crear({ nombreUsuario: "Pedro", apodo: "Pedro", botNombre: "Lía", personalidad: "cariñosa", tipo: "girlai", pin: "1234" });
ok("crea cuenta GirlAI con PIN", a.tipo === "girlai" && a.pinHash && !/1234/.test(JSON.stringify(a)));
const b = A.crear({ nombreUsuario: "Sam", botNombre: "Leo", tipo: "boyai" });
ok("segunda cuenta BoyAI independiente", b.id !== a.id && b.tipo === "boyai" && A.listar().length === 2);

A.guardarCuenta(Object.assign(A.buscar(a.id), { mensajes: [{ rol: "usuario", texto: "hola", t: 1 }], U: 1 }));
ok("memoria de A no se copia a B", (A.buscar(b.id).mensajes || []).length === 0 && A.buscar(a.id).U === 1);

A.borrarTodoLocal({ confirmacion: true });
const c = A.crear({ nombreUsuario: "Pedro", pin: "4321", tipo: "girlai", botNombre: "Lía" });
A.cerrarSesion(c.id);
try { A.activar(c.id, "0000"); ok("PIN incorrecto falla", false); }
catch (e) { ok("PIN incorrecto falla", e.codigo === "pin"); }
ok("PIN correcto activa", !!A.activar(c.id, "4321"));

const json = A.exportar(c.id);
ok("exporta formato local", /osnews-amorai-cuenta-v1/.test(json));
const d = A.importar(json);
ok("importa como cuenta nueva", d.id !== c.id && d.nombreUsuario === "Pedro");

try { A.borrarCuenta(d.id, {}); ok("borrar sin confirmar falla", false); }
catch (e) { ok("borrar sin confirmar falla", /confirmar/.test(e.message)); }
ok("borrar con confirmación", A.borrarCuenta(d.id, { confirmacion: true, pin: "4321" }) === true);
ok("la otra cuenta sigue", A.buscar(c.id) && !A.buscar(d.id));

process.exit(fails ? 1 : 0);
