#!/usr/bin/env node
/* Pruebas de la base y del emparejado. Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok. */
var assert = require("assert");
var B = require("../conocimientos.js");
var fallos = 0;
function ok(nombre, cond, extra) {
  if (cond) console.log("✓ " + nombre);
  else { console.log("✗ " + nombre + (extra ? " — " + extra : "")); fallos++; }
}

var cuentas = B.contarPorProfesion();
["programacion", "electronica", "diseno", "ia", "biogenetica"].forEach(function (p) {
  ok(p + " tiene entre 15 y 25 temas universitarios", cuentas[p].universidad >= 15 && cuentas[p].universidad <= 25, String(cuentas[p].universidad));
});
ok("programación tiene el destacado TRINA", cuentas.programacion.osnews >= 1);
ok("electrónica tiene destacados del chip", cuentas.electronica.osnews >= 2);
ok("IA tiene Ol&e y el tope", cuentas.ia.osnews >= 2);

B.TEMAS.forEach(function (t) {
  ok(t.id + " tiene título y explicación", !!(t.titulo && t.explicacion && t.explicacion.length > 40));
  ok(t.id + " tiene al menos una fuente con URL https", t.fuentes && t.fuentes.length && t.fuentes.every(function (f) { return /^https:\/\//.test(f.url) && f.titulo && f.organizacion; }));
  if (t.origen === "osnews") {
    ok(t.id + " está etiquetado como osnews", t.destacado === true);
    ok(t.id + " no se hace pasar por universidad", /no es material universitario/i.test(t.fuentes.map(function (f) { return f.organizacion; }).join(" ")) || t.id === "osnews-tope");
  }
});

var trina = B.buscar("programacion", "qué es segun signo en TRINA");
ok("TRINA aparece al preguntar por segun signo", trina.ok && trina.resultados.some(function (r) { return r.tema.id === "osnews-trina"; }));
ok("la explicación de TRINA menciona segun signo", B.TEMAS.filter(function (t) { return t.id === "osnews-trina"; })[0].explicacion.indexOf("segun signo") !== -1);

var chip = B.buscar("electronica", "dibujo de la celda y chip 3D en sándwich");
ok("el diseño físico aparece al preguntar por el sándwich y la celda", chip.ok && chip.resultados.some(function (r) { return r.tema.id === "osnews-chip-fisico"; }));
var fis = B.TEMAS.filter(function (t) { return t.id === "osnews-chip-fisico"; })[0];
ok("el diseño físico cita las palabras de Pedro sobre el sándwich de la FP", fis.explicacion.indexOf("sanwcih placa base") !== -1);
ok("el diseño físico trae las 3 imágenes reales", fis.imagenes && fis.imagenes.length === 3);

var tope = B.buscar("ia", "si la electrónica ha llegado a su tope se puede aumentar la inteligencia del software");
ok("el tope aparece al preguntar la tesis", tope.ok && tope.resultados.some(function (r) { return r.tema.id === "osnews-tope"; }));
var tt = B.TEMAS.filter(function (t) { return t.id === "osnews-tope"; })[0];
ok("cita literal la pregunta preparada de Pedro", tt.explicacion.indexOf("Si la electrónica del chip ha llegado a su tope, ¿se puede aumentar la inteligencia del software?") !== -1);
ok("cita literal el diálogo de Pedro y Eva", tt.explicacion.indexOf("Pedro: Si la electrónica del chip ha llegado a su tope, ¿se puede aumentar la inteligencia del software?") !== -1 && tt.explicacion.indexOf("Cuando el silicio toca techo se mejora por tres caminos") !== -1 && tt.explicacion.indexOf("La inteligencia pasa al diseño y al software.") !== -1);
ok("incluye la frase de Pedro sobre la ideíca y la IA", tt.explicacion.indexOf("Quien no tiene cerebro necesita una IA") !== -1 && tt.explicacion.indexOf("ideíca") !== -1);
ok("enlaza la prueba de ChipTriDigital y Ol&e", tt.fuentes.some(function (f) { return f.url.indexOf("entrada=Hola%20Grok") !== -1; }) && tt.fuentes.some(function (f) { return /oley/.test(f.url); }));

var oley = B.buscar("ia", "oley recámara predicción en TRINA");
ok("Ol&e aparece", oley.ok && oley.resultados.some(function (r) { return r.tema.id === "osnews-oley"; }));

var py = B.buscar("programacion", "introducción a python");
ok("Python encaja con el curso del MIT", py.ok && py.resultados[0].tema.id === "prog-python");

var miss = B.buscar("diseno", "cómo se hace una paella del Mar Menor");
ok("una pregunta sin encaje se declara sin match", miss.ok === false);
ok("aún así sugiere cursos cercanos", miss.cercanos && miss.cercanos.length >= 1);


var crispr = B.buscar("biogenetica", "qué es CRISPR Cas9 edición genómica");
ok("CRISPR encaja en Biogenética", crispr.ok && crispr.resultados[0].tema.id === "bio-crispr", crispr.ok ? crispr.resultados[0].tema.id : "sin match");
var pcr = B.buscar("biogenetica", "qué es la PCR reacción en cadena de la polimerasa");
ok("PCR encaja en Biogenética", pcr.ok && pcr.resultados[0].tema.id === "bio-pcr", pcr.ok ? pcr.resultados[0].tema.id : "sin match");
var adn = B.buscar("biogenetica", "qué es el ADN y la doble hélice");
ok("ADN encaja en Biogenética", adn.ok && adn.resultados[0].tema.id === "bio-adn", adn.ok ? adn.resultados[0].tema.id : "sin match");
var missb = B.buscar("biogenetica", "cómo se hace una paella del Mar Menor");
ok("una pregunta sin encaje también se declara en Biogenética", missb.ok === false);

var html = require("fs").readFileSync(__dirname + "/../index.html", "utf8");
var appjs = require("fs").readFileSync(__dirname + "/../app.js", "utf8");
ok("la página avisa que Biogenética no es un consejo médico", /no es un consejo médico/i.test(html) && /avisoBio/.test(html));
ok("la respuesta de Biogenética incluye el aviso de no consejo médico", /biogenetica/.test(appjs) && /no es un consejo médico/i.test(appjs));

var app = require("fs").readFileSync(__dirname + "/../app.js", "utf8");
ok("el recuento de usos no envía el texto de la pregunta a goatcounter", !/goatcounter\.count\([^)]*pregunta/.test(app) && !/gc\([^)]*pregunta/.test(app));

var urls = B.todasLasUrls();
ok("hay un buen número de URLs únicas", urls.length >= 40, String(urls.length));

if (fallos) { console.log("\n" + fallos + " fallos"); process.exit(1); }
console.log("\nTodas las pruebas de conocimientos pasaron.");
