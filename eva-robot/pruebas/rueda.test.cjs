#!/usr/bin/env node
"use strict";
const E = require("../emotion.js");
const R = require("../rueda.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name);
}
const g = R.geometria(E.EMOS, "tristeza", "serenidad");
ok("Tú y Eva no coinciden al pixel cuando el sector es distinto", Math.hypot(g.tu.x - g.eva.x, g.tu.y - g.eva.y) > 8);
ok("Tú está en el anillo interior", Math.abs(g.tu.r - R.R_TU) < 0.01);
ok("Eva está en el anillo exterior", Math.abs(g.eva.r - R.R_EVA) < 0.01);
ok("la línea une las dos marcas", g.linea.x1 === g.tu.x && g.linea.y1 === g.tu.y && g.linea.x2 === g.eva.x && g.linea.y2 === g.eva.y);
const mismo = R.geometria(E.EMOS, "alegria", "alegria");
ok("si coinciden en sector, las marcas siguen a distinto radio", mismo.mismoSector && Math.hypot(mismo.tu.x - mismo.eva.x, mismo.tu.y - mismo.eva.y) > 8);
ok("10 sectores", R.sectores(E.EMOS).length === 10);
process.exit(fails ? 1 : 0);
