#!/usr/bin/env node
"use strict";
const R = require("../js/rueda.js");
const E = require("../js/emotion.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name);
}
const secs = R.sectores(E.EMOS);
ok("8 sectores", secs.length === 8);
const g = R.geometria(E.EMOS, "tristeza", "confianza");
const dist = Math.hypot(g.tu.x - g.ia.x, g.tu.y - g.ia.y);
ok("marcas de tú y la IA no coinciden", dist > 10, String(dist));
ok("línea une las dos marcas", g.linea.x1 === g.tu.x && g.linea.x2 === g.ia.x);
process.exit(fails ? 1 : 0);
