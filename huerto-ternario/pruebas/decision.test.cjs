#!/usr/bin/env node
/* regla TRINA */
"use strict";
const path = require("path");
const HT = require(path.join(__dirname, "..", "decision.js"));
let fallos = 0;

function igual(nombre, a, b) {
  const ok = Object.is(a, b) || a === b;
  if (!ok) {
    fallos += 1;
    console.error("✗ " + nombre + " — esperado " + b + ", obtenido " + a);
  } else {
    console.log("✓ " + nombre);
  }
}

function trit(opts) {
  return HT.decidir(opts).trit;
}

// Tomate: seco 40, húmedo 70
igual("tomate 20 % → +1", trit({ humedad: 20, cultivo: "tomate" }), 1);
igual("tomate 39 % → +1", trit({ humedad: 39, cultivo: "tomate" }), 1);
igual("tomate 40 % → 0 (en el umbral seco)", trit({ humedad: 40, cultivo: "tomate" }), 0);
igual("tomate 55 % → 0", trit({ humedad: 55, cultivo: "tomate" }), 0);
igual("tomate 69 % → 0", trit({ humedad: 69, cultivo: "tomate" }), 0);
igual("tomate 70 % → −1", trit({ humedad: 70, cultivo: "tomate" }), -1);
igual("tomate 90 % → −1", trit({ humedad: 90, cultivo: "tomate" }), -1);

// Lluvia: esperar si > 10 mm y no está muy seco
igual("tomate 55 % y 12 mm → 0", trit({ humedad: 55, cultivo: "tomate", lluvia: 12 }), 0);
igual("tomate 20 % y 12 mm → +1 (muy seco)", trit({ humedad: 20, cultivo: "tomate", lluvia: 12 }), 1);
igual("tomate 55 % y 10 mm → 0 (no supera el umbral de lluvia)", trit({ humedad: 55, cultivo: "tomate", lluvia: 10 }), 0);
igual("tomate 55 % y 9 mm → 0", trit({ humedad: 55, cultivo: "tomate", lluvia: 9 }), 0);
igual("tomate 80 % y 30 mm → −1 (húmedo manda)", trit({ humedad: 80, cultivo: "tomate", lluvia: 30 }), -1);

// Lechuga umbrales 45 / 75
igual("lechuga 44 % → +1", trit({ humedad: 44, cultivo: "lechuga" }), 1);
igual("lechuga 45 % → 0", trit({ humedad: 45, cultivo: "lechuga" }), 0);
igual("lechuga 75 % → −1", trit({ humedad: 75, cultivo: "lechuga" }), -1);

// Limón 30 / 65 y almendro 25 / 60
igual("limón 29 % → +1", trit({ humedad: 29, cultivo: "limon" }), 1);
igual("limón 65 % → −1", trit({ humedad: 65, cultivo: "limon" }), -1);
igual("almendro 24 % → +1", trit({ humedad: 24, cultivo: "almendro" }), 1);
igual("almendro 50 % → 0", trit({ humedad: 50, cultivo: "almendro" }), 0);
igual("almendro 60 % → −1", trit({ humedad: 60, cultivo: "almendro" }), -1);
igual("pimiento igual que tomate en 40", trit({ humedad: 40, cultivo: "pimiento" }), 0);

// Límites y texto
igual("humedad 0 → +1", trit({ humedad: 0, cultivo: "tomate" }), 1);
igual("humedad 100 → −1", trit({ humedad: 100, cultivo: "tomate" }), -1);
igual("tritTexto −1 usa signo tipográfico", HT.tritTexto(-1), "−1");
igual("acción de −1", HT.decidir({ humedad: 80, cultivo: "tomate" }).accion, "Cortar el agua");
igual("acción de +1", HT.decidir({ humedad: 10, cultivo: "tomate" }).accion, "Regar");
igual("acción de 0", HT.decidir({ humedad: 50, cultivo: "tomate" }).accion, "Esperar");
igual("marca simulacion", HT.decidir({ humedad: 50, cultivo: "tomate" }).simulacion, true);

const recorte = HT.decidir({ humedad: 150, cultivo: "tomate" });
igual("recorta humedad a 100", recorte.humedad, 100);
igual("cultivo desconocido cae a tomate", HT.decidir({ humedad: 50, cultivo: "sandia" }).cultivo.id, "tomate");
igual("lluvia vacía cuenta como 0", HT.decidir({ humedad: 50, cultivo: "tomate", lluvia: "" }).lluvia, 0);

if (fallos) {
  console.error("\n" + fallos + " fallos");
  process.exit(1);
}
console.log("\nTodas las comprobaciones de la regla TRINA han pasado.");
