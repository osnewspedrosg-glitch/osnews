#!/usr/bin/env node
"use strict";
const C = require("../js/conexion.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name);
}
const sin = C.calcular(0, 3);
ok("sin datos C es 0", sin.C === 0 && /Sin datos no hay conexión/.test(sin.explicacion));
const ini = C.calcular(2, 0);
ok("con datos y t=0 C es nula", ini.C == null && ini.estado === "inicio");
const act = C.calcular(4, 2);
ok("C = 4/2 = 2", act.C === 2);
ok("minutos", Math.abs(C.minutos(120000) - 2) < 1e-9);
const v0 = C.vinculo(0, 5, {}, 0);
ok("sin datos no hay vínculo", v0.valor === 0);
const v1 = C.vinculo(6, 2, { saludar: 1, gracias: 1, bueno: 1 }, 2);
ok("el vínculo sube al cuidar", v1.valor > 20 && v1.valor <= 100, String(v1.valor));
process.exit(fails ? 1 : 0);
