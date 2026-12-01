#!/usr/bin/env node
"use strict";
const C = require("../conexion.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name);
}
ok("U=0 da C=0 y sin datos", C.calcular(0, 5).C === 0 && /[Ss]in datos no hay conexión/.test(C.calcular(0, 5).explicacion));
ok("U=6 t=2 da C=3", C.calcular(6, 2).C === 3);
ok("t=0 y U>0 no divide", C.calcular(4, 0).C == null && C.calcular(4, 0).estado === "inicio");
ok("minutos 120000 = 2", C.minutos(120000) === 2);
ok("formatearC(3) es 3", C.formatearC(3) === "3");
ok("formatearT(0.5) en segundos", /s/.test(C.formatearT(0.5)));
process.exit(fails ? 1 : 0);
