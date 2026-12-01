#!/usr/bin/env node
"use strict";
const U = require("../urls.js");
let fails = 0;
function ok(name, cond, extra) {
  if (!cond) { fails += 1; console.log("✗ " + name + (extra ? " — " + extra : "")); }
  else console.log("✓ " + name + (extra ? " — " + extra : ""));
}

const q = "¿Qué pasa con A & B hoy?";
const web = U.urlGrok(q);
ok("usa grok.com y el parámetro q", web.startsWith("https://grok.com/?q="));
ok("codifica & y signos", web.indexOf("&") === -1 || web.indexOf("?q=") === web.lastIndexOf("?") && !/q=.*&(?!q=)/.test(web) );
ok("encodeURIComponent de la pregunta", web === "https://grok.com/?q=" + encodeURIComponent(q));
ok("un & en el texto no abre otro parámetro", web.split("?")[1].startsWith("q=") && web.split("?")[1].indexOf("&") === -1);

const android = U.urlGrokApp(q, "Mozilla/5.0 (Linux; Android 14)");
ok("intent Android apunta a ai.x.grok", android.startsWith("intent://grok.com/?q=") && android.indexOf("package=ai.x.grok") !== -1);
ok("fallback a x.com/i/grok", android.indexOf(encodeURIComponent("https://x.com/i/grok")) !== -1);

const desktop = U.urlGrokApp(q, "Mozilla/5.0 (X11; Linux x86_64) Chrome/120");
ok("en escritorio abre grok.com con q", desktop === U.urlGrok(q));

const tweet = U.urlTweetGrok(q);
ok("intent de X con @grok y la pregunta", tweet.startsWith("https://x.com/intent/tweet?text=") && decodeURIComponent(tweet.split("text=")[1]).indexOf("@grok " + q) === 0);

const prompt = U.construirPrompt("brocoli al vapor", "cocina", "es");
ok("el tema añade un prefijo útil", /cocina/.test(prompt) && /brocoli al vapor/.test(prompt));
ok("salud avisa que no es diagnóstico", /diagnóstico/.test(U.prefijoTema("salud", "es")) || /profesional sanitario/.test(U.prefijoTema("salud", "es")));
ok("hay 8 idiomas de prefijos", ["es","en","fr","de","pt","it","ar","zh"].every(function (l) { return U.PREFIJOS[l] && U.PREFIJOS[l].noticias; }));
ok("tema apps menciona OSNews", /OSNews/.test(U.prefijoTema("apps", "es")));

const larga = "x".repeat(5000);
ok("detecta preguntas demasiado largas para el enlace", U.urlLarga(larga) === true);
ok("una corta no es larga", U.urlLarga("hola") === false);

process.exit(fails ? 1 : 0);
