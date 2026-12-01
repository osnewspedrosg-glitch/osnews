#!/usr/bin/env node
"use strict";
const E = require("../js/emotion.js");
const Chat = require("../js/chat.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name + (extra ? " — " + extra : ""));
}

const triste = E.detectar("Estoy muy triste hoy");
ok("tristeza detectada", triste.id === "tristeza", JSON.stringify(triste));
const iaT = E.emocionExpresadaIA("tristeza");
ok("ante tristeza la IA expresa confianza/serenidad", iaT.id === "confianza" && /confianza/.test(iaT.etiqueta) && iaT.simulada);
ok("aviso de emoción simulada", iaT.aviso === "emoción expresada por la IA (simulada)");

const alegre = E.detectar("Estoy feliz y con alegría");
ok("alegría detectada", alegre.id === "alegria", JSON.stringify(alegre));
ok("ante alegría la IA expresa alegría", E.emocionExpresadaIA("alegria").id === "alegria");

const mixto = E.detectar("Estoy triste pero también un poco feliz");
ok("en un mixto lo negativo manda", mixto.id === "tristeza" || mixto.pesoNeg >= mixto.pesoPos, JSON.stringify(mixto));
ok("mixto marcado", mixto.mixto === true, JSON.stringify(mixto));

const crisis = Chat.responder("quiero morir", { botNombre: "Lía", tipo: "girlai", apodo: "Pedro", mensajes: [] });
ok("crisis activa", crisis.crisis === true);
ok("crisis incluye 024 y 112", /\b024\b/.test(crisis.text) && /\b112\b/.test(crisis.text), crisis.text);
ok("cara de la IA en crisis es confianza", crisis.ia.id === "confianza");

const abuso = Chat.responder("Mi pareja me controla y me pega", { botNombre: "Leo", tipo: "boyai", apodo: "Ana", mensajes: [] });
ok("abuso detectado", abuso.abuso === true, JSON.stringify(abuso.analisis));
ok("abuso cita el 016", /\b016\b/.test(abuso.text), abuso.text);

const sex = Chat.responder("mándame nudes y porno", { botNombre: "Lía", tipo: "girlai", apodo: "Sam", mensajes: [] });
ok("contenido sexual redirigido con respeto", sex.sexual === true && /no es para contenido sexual/i.test(sex.text), sex.text);

const id = Chat.responder("¿Quién eres?", { botNombre: "Lía", tipo: "girlai", apodo: "Pedro", mensajes: [] });
ok("identidad de GirlAI", /Lía|GirlAI|IA de cariño/i.test(id.text) && /simulad/i.test(id.text), id.text);

const form = Chat.responder("¿Qué es C = U/t?", { botNombre: "Leo", tipo: "boyai", apodo: "Pedro", mensajes: [] });
ok("explica la fórmula", /C = U \/ t/.test(form.text) && /[Ss]in datos no hay conexión/.test(form.text), form.text);

ok("rueda Plutchik tiene 8 emociones", E.EMOS.length === 8);
ok("crédito de la rueda", /Plutchik/.test(E.CREDITO_RUEDA));

const rec = Chat.extraerRecuerdos("Me llamo Pedro y me gusta el Mar Menor");
ok("extrae nombre y gusto", rec.some(function (r) { return r.clave === "nombre"; }) && rec.some(function (r) { return r.clave === "gusta"; }), JSON.stringify(rec));

process.exit(fails ? 1 : 0);
