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
ok("Biogenética tiene el destacado de la higuera", cuentas.biogenetica.osnews >= 1);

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


var hig = B.buscar("biogenetica", "higuera injerto multifruto quimera");
ok("la higuera aparece al preguntar por injerto y multifruto", hig.ok && hig.resultados.some(function (r) { return r.tema.id === "osnews-higuera"; }));
var ht = B.TEMAS.filter(function (x) { return x.id === "osnews-higuera"; })[0];
ok("el título de la higuera es el pedido por Pedro", ht.titulo === "Introducir un fallo genético en una higuera para producir hortalizas");
ok("el subtítulo Higuera Multifruto queda en el texto", ht.explicacion.indexOf("Higuera Multifruto OSNews – idea de Pedro Sánchez Gómez") !== -1);
ok("la higuera está etiquetada como concepto imaginado", ht.explicacion.indexOf("Concepto imaginado – no existe hoy") !== -1);
ok("la higuera cita 13 pares y 2n=26 de Ficus carica", ht.explicacion.indexOf("13 pares") !== -1 && ht.explicacion.indexOf("2n = 2x = 26") !== -1);
ok("corrige los 14 pares y los ~25.000 genes tras verificar", ht.explicacion.indexOf("(corregido tras verificar)") !== -1 && ht.explicacion.indexOf("14 pares") !== -1 && ht.explicacion.indexOf("25.000") !== -1 && ht.explicacion.indexOf("No se afirma un número de genes") !== -1);
ok("marca la secuencia como inventada y la compatibilidad como ciencia ficción", ht.explicacion.indexOf("Secuencia de ejemplo inventada, no real") !== -1 && ht.explicacion.indexOf("ciencia ficción") !== -1);
ok("incluye el diálogo completo de Pedro, en orden y en sus palabras", ht.explicacion.indexOf("Eva ahora biogenetica") !== -1 && ht.explicacion.indexOf("injertos d euan naranjo") !== -1 && ht.explicacion.indexOf("cuincidiria mpara modifica rel adn del -1") !== -1 && ht.explicacion.indexOf("Prepara como seria la higuera modificada como te he dicho digitalmente") !== -1 && ht.explicacion.indexOf("Como seria el ADN") !== -1 && ht.explicacion.indexOf("Como seria la cadena ADN en la higuera y su modificacion") !== -1 && ht.explicacion.indexOf("Eva ahora biogenetica") < ht.explicacion.indexOf("injertos d euan naranjo") && ht.explicacion.indexOf("injertos d euan naranjo") < ht.explicacion.indexOf("Prepara como seria la higuera") && ht.explicacion.indexOf("Como seria el ADN") < ht.explicacion.indexOf("Como seria la cadena ADN en la higuera y su modificacion"));
ok("el diálogo queda datado el 1 de diciembre de 2026, 02:00-02:15 hora de Madrid", ht.explicacion.indexOf("1 de diciembre de 2026") !== -1 && ht.explicacion.indexOf("02:00") !== -1 && ht.explicacion.indexOf("02:15") !== -1 && /hora de Madrid/.test(ht.explicacion));
ok("incluye Síguelos en X con @NASA y @ETSIAUPCT", ht.explicacion.indexOf("Síguelos en X") !== -1 && ht.explicacion.indexOf("@NASA") !== -1 && ht.explicacion.indexOf("@ETSIAUPCT") !== -1 && ht.fuentes.some(function (f) { return f.url === "https://x.com/NASA" && /Síguelos en X: @NASA/.test(f.titulo); }) && ht.fuentes.some(function (f) { return f.url === "https://x.com/ETSIAUPCT" && /Síguelos en X: @ETSIAUPCT/.test(f.titulo); }));
ok("incluye el crédito de autores y la imagen", ht.explicacion.indexOf("Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok") !== -1 && ht.imagenes && ht.imagenes[0].src.indexOf("higuera-multifruto-osnews.jpg") !== -1);
["higuera", "injerto", "injertos", "multifruto", "quimera", "fallo genético", "hortalizas"].forEach(function (w) {
  ok("la palabra «" + w + "» dispara la higuera", B.buscar("biogenetica", w).ok && B.buscar("biogenetica", w).resultados.some(function (r) { return r.tema.id === "osnews-higuera"; }));
});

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
