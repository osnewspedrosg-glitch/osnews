#!/usr/bin/env node
"use strict";
const E = require("../emotion.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name + (extra ? " — " + extra : ""));
}

const triste = E.detectar("Estoy muy triste hoy");
ok("tristeza detectada", triste.id === "tristeza", JSON.stringify(triste));
const evaT = E.emocionExpresadaEva("tristeza");
ok("ante tristeza Eva expresa serenidad/confianza", evaT.id === "serenidad" && /confianza/.test(evaT.etiqueta) && evaT.simulada);
ok("aviso de emoción simulada", evaT.aviso === "emoción expresada por Eva (simulada)");

const alegre = E.detectar("Estoy feliz y con alegría");
ok("alegría detectada", alegre.id === "alegria", JSON.stringify(alegre));
ok("ante alegría Eva expresa alegría", E.emocionExpresadaEva("alegria").id === "alegria");

const mixto = E.detectar("Estoy triste pero también un poco feliz");
ok("en un mixto lo negativo manda", mixto.id === "tristeza" || mixto.pesoNeg >= mixto.pesoPos, JSON.stringify(mixto));
ok("mixto marcado", mixto.mixto === true, JSON.stringify(mixto));

const crisis = E.responder("quiero morir");
ok("crisis activa", crisis.crisis === true);
ok("crisis incluye 024 y 112", /\b024\b/.test(crisis.text) && /\b112\b/.test(crisis.text), crisis.text);
ok("cara de Eva en crisis es serenidad (compañía)", crisis.eva.id === "serenidad");

const id = E.responder("¿Quién eres?");
ok("identidad de Eva", /solo software|solo programa|robot humanoide/i.test(id.text), id.text);

const form = E.responder("¿Qué es C = U/t?");
ok("explica la fórmula", /C = U \/ t/.test(form.text) && /[Ss]in datos no hay conexión/.test(form.text), form.text);

ok("rueda Huertecica tiene 10 emociones", E.EMOS.length === 10);
ok("crédito de la rueda", /Huertecica/.test(E.CREDITO_RUEDA));
process.exit(fails ? 1 : 0);
