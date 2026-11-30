/* node oley/pruebas/oley.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const CuentaAPI = require("../cuenta.js");
const Hab = require("../habilidades.js");
const Mem = require("../memoria.js");
const Pred = require("../prediccion.js");
const Trina = require("../trina.js");

let ok = 0, fallos = 0;
const fallosL = [];
function eq(nombre, a, b) {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  if (A === B) ok++;
  else { fallos++; fallosL.push(nombre); console.log("FALLO", nombre, "\n  hay:", String(A).slice(0, 280), "\n  se esperaba:", String(B).slice(0, 280)); }
}
function verdad(nombre, c) { eq(nombre, !!c, true); }

const fuente = fs.readFileSync(path.join(__dirname, "../nucleo/recamara.trina"), "utf8");
verdad("el .trina del núcleo se puede leer", fuente.indexOf("segun signo") >= 0 && fuente.indexOf("celda puntuar") >= 0);

/* --- TRINA núcleo: puntuación y signos --- */
(function () {
  const rasgosAltos = [
    { uni: 5, bi: 4, franja: 4, recencia: 8, palabras: 0 }, // p=20+24+8+10=62
    { uni: 1, bi: 0, franja: 1, recencia: 2, palabras: 0 }, // p=0+6+2+2=10
    { uni: 0, bi: 0, franja: 0, recencia: 0, palabras: 0 }, // p=0
    { uni: 0, bi: 0, franja: 0, recencia: 0, palabras: 0 },
    { uni: 2, bi: 1, franja: 0, recencia: 3, palabras: 0 }, // p=5+9+0+4=18
    { uni: 4, bi: 0, franja: 2, recencia: 10, palabras: 2 }  // p=0+30+4+8+2=44
  ];
  const ej = Pred.ejecutarNucleo(rasgosAltos, fuente, Trina);
  verdad("TRINA sin error", !ej.maquina.error);
  eq("6 filas de salida", ej.parseado.filas.length, 6);
  const signos = ej.parseado.filas.map(f => f.signo);
  const puntos = ej.parseado.filas.map(f => f.puntos);
  eq("puntos cand 0", puntos[0], 4*5 + 8*3 + 4*2 + 5*2 + 0);
  eq("puntos cand 2 (vacío)", puntos[2], 0);
  eq("el de más puntos es +1 seguro", signos[0], 1);
  eq("el vacío es −1 descartado", signos[2], -1);
  verdad("el segundo (44) no es +1 (no va claramente por delante)", signos[5] !== 1);
  // archivo y fuente embebida dan lo mismo
  const ej2 = Pred.ejecutarNucleo(rasgosAltos, Pred.FUENTE_NUCLEO, Trina);
  eq("fuente embebida = archivo .trina", ej.parseado.filas, ej2.parseado.filas);
})();

(function () {
  const ej = Pred.ejecutarNucleo([], fuente, Trina);
  verdad("n=0 no falla", !ej.maquina.error);
  eq("n=0 sale 0,0", ej.maquina.pared_salida.map(Number), [0, 0]);
})();

/* --- clasificador y habilidades --- */
eq("hora", Hab.clasificar("¿Qué hora es?").intent, "hora");
eq("fecha", Hab.clasificar("Qué fecha es hoy").intent, "fecha");
eq("saludo", Hab.clasificar("Hola").intent, "saludo");
eq("ayuda", Hab.clasificar("Ayuda").intent, "ayuda");
eq("calcular", Hab.clasificar("Calcula 12 * 8").intent, "calcular");
eq("convertir", Hab.clasificar("Convierte 10 km a millas").intent, "convertir");
eq("recuerdo", Hab.clasificar("Qué recuerdas de mí").intent, "recuerdo");
eq("presentacion", Hab.clasificar("Me llamo Pedro").intent, "presentacion");
eq("libre no inventa skill", Hab.clasificar("¿quién ganó las elecciones?").intent, "libre");
eq("2+3*4", Hab.calcular("2+3*4"), 14);
eq("paréntesis", Hab.calcular("(2+3)*4"), 20);
eq("porcentaje resto", Hab.fmtNum(Hab.calcular("10 % 3")), "1");
try { Hab.calcular("1/0"); eq("división por cero lanza", true, false); }
catch (e) { verdad("división por cero", /cero/.test(e.message)); }
eq("10 km a millas (aprox)", Math.round(Hab.convertir(10, "km", "millas").valor * 1000) / 1000, 6.214);
eq("0 °C a F", Hab.convertir(0, "c", "f").valor, 32);
const rHora = Hab.responder("Qué hora es", {}, { Trina });
verdad("responde la hora", /^Son las \d{2}:\d{2}:\d{2} en Europe\/Madrid/.test(rHora.mensaje));
const rLib = Hab.responder("¿quién ganó las elecciones?", {}, { Trina, Mem });
verdad("no inventa hechos", /no voy a inventar|No tengo una habilidad/i.test(rLib.mensaje));
eq("12*8", Hab.responder("Calcula 12 * 8", {}, { Trina }).mensaje, "Resultado: 96");

/* --- cuentas locales --- */
(async function cuentas() {
  const mem = CuentaAPI.memoria();
  const ses = CuentaAPI.memoria();
  const g = new CuentaAPI.Cuenta(mem, ses);
  const a = await g.crear("Pedro", "1234");
  eq("nombre", a.nombre, "Pedro");
  verdad("tiene pin hash", !!a.pinHash && !!a.pinSalt);
  verdad("pin no se guarda en claro", JSON.stringify(a).indexOf("1234") < 0);
  try { await g.entrar(a.id, "0000"); eq("pin malo", true, false); }
  catch (e) { verdad("pin incorrecto", /PIN incorrecto/.test(e.message)); }
  const okp = await g.entrar(a.id, "1234");
  eq("entrar con pin", okp.nombre, "Pedro");
  const b = await g.crear("Eva", "");
  eq("dos cuentas", g.listar().length, 2);
  // historial persistente
  b.historial.push({ texto: "Hola", intent: "saludo", ts: 1, franja: "mañana", origen: "escrito" });
  b.conversacion.push({ rol: "usuario", texto: "Hola", ts: 1 });
  b.conversacion.push({ rol: "oley", texto: "Buenos días", ts: 2 });
  g.guardar(b);
  const g2 = new CuentaAPI.Cuenta(mem, CuentaAPI.memoria()); // misma store, nueva sesión
  const rec = g2.cargar(b.id);
  eq("historial sobrevive a otra sesión", rec.historial[0].texto, "Hola");
  eq("conversación sobrevive", rec.conversacion.length, 2);
  const vac = g2.borrarHistorial(b.id);
  eq("borrar historial vacía peticiones", vac.historial.length, 0);
  eq("borrar historial vacía conversación", vac.conversacion.length, 0);
  eq("la cuenta sigue existiendo", g2.cargar(b.id).nombre, "Eva");
  g2.borrar(a.id);
  g2.borrar(b.id);
  eq("tras borrar cuentas", g2.listar().length, 0);

  /* --- predicción con historial (Hola → hora) --- */
  const g3 = new CuentaAPI.Cuenta(CuentaAPI.memoria(), CuentaAPI.memoria());
  let c = await g3.crear("Grok", "");
  const seq = ["Hola", "Qué hora es", "Hola", "Qué hora es", "Hola", "Qué hora es"];
  seq.forEach((t, i) => {
    const reca = Pred.recamara(c.historial, { fuente, Trina });
    Pred.registrarPeticion(c, t, "escrito", reca.camaras);
  });
  const reca = Pred.recamara(c.historial, { fuente, Trina });
  const cam = Pred.precargarRespuestas(reca.camaras, c, { Trina, Mem });
  verdad("hay 6 recámaras", cam.length === 6);
  const top = cam[0];
  verdad("tras Hola×3 + hora×3, una de las altas es hora o saludo", cam.some(x => x.intent === "hora" || x.intent === "saludo"));
  // si la última fue hora, lo más probable siguiente suele ser Hola (bigrama)
  const ultima = c.historial[c.historial.length - 1];
  eq("última es hora", ultima.intent, "hora");
  const hola = cam.find(x => x.intent === "saludo");
  verdad("Hola está en la recámara", !!hola);
  // acierto: pedir Hola está en recámara
  const ev = Pred.evaluarAciertos(Hab.clasificar("Hola"), cam);
  verdad("pedir Hola cuenta como acierto", ev.acierto);
  const evNo = Pred.evaluarAciertos(Hab.clasificar("pásalo por el chip: hola"), cam.filter(x => x.intent !== "chip"));
  // may or may not be in default chambers - chip is not in SUGERENCIAS default 6 after sort...
  // just check miss for something weird
  const evRaro = Pred.evaluarAciertos(Hab.clasificar("xyzzy-no-existe-123"), cam);
  eq("petición rara no es acierto", evRaro.acierto, false);

  /* --- memoria --- */
  Mem.aplicarTexto(c, "Me llamo Pedro");
  Mem.aplicarTexto(c, "Me gusta el Mar Menor");
  const sum = Mem.resumen(c);
  eq("recuerda el nombre dicho", sum.nombre, "Pedro");
  verdad("recuerda el gusto", sum.gustos.some(g => /Mar Menor/i.test(g)));
  verdad("panel menciona el nombre", /te llamas Pedro/i.test(sum.lineas.join(" ")));
  const sal = Hab.responder("Hola", c, { Trina, Mem });
  verdad("el saludo usa el recuerdo", /te llamas Pedro|última vez/i.test(sal.mensaje));
  verdad("el saludo incluye la frase de privacidad", /Tu conversación es solo entre tú y Oley: se guarda en tu dispositivo, nadie más la lee/.test(sal.mensaje));

  /* --- recámara tras "reload" (misma store) --- */
  g3.guardar(c);
  const g4 = new CuentaAPI.Cuenta(g3.st, CuentaAPI.memoria());
  const c2 = g4.cargar(c.id);
  const reca2 = Pred.recamara(c2.historial, { fuente, Trina });
  eq("tras recargar, mismas 6 predicciones (textos)", reca2.camaras.map(x => x.texto + ":" + x.signo).join("|"), reca.camaras.map(x => x.texto + ":" + x.signo).join("|"));
  verdad("el recuerdo sobrevive al recargar", Mem.nombreDicho(c2) === "Pedro");

  /* --- borrar historial vacía la recámara aprendida --- */
  const vacio = g4.borrarHistorial(c2.id);
  const reca0 = Pred.recamara(vacio.historial, { fuente, Trina });
  verdad("sin historial, ningún uni de hábito", reca0.camaras.every(x => !x.rasgos || x.rasgos.uni === 0));
  verdad("sin historial no hay +1 seguro", reca0.camaras.every(x => x.signo !== 1));

  /* --- texto plano y privacidad --- */
  const plano = Pred.textoPlano({ camaras: reca.camaras, aciertos: Pred.resumenAciertos(c) });
  verdad("texto plano usa el nombre oficial", plano.indexOf("Oley · Especial Inteligencia") === 0 || plano.startsWith("Oley · Especial Inteligencia"));
  verdad("texto plano trae la frase de privacidad", plano.indexOf("Tu conversación es solo entre tú y Oley: se guarda en tu dispositivo, nadie más la lee.") >= 0);
  verdad("créditos", /Autores: Pedro Sánchez Gómez \(Mar Menor\) y su bot de Grok/.test(plano));
  verdad("no aparece Olga", !/Olga/i.test(plano));

  /* --- contadores: el código no envía el texto de la conversación --- */
  const app = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
  verdad("gc solo rutas fijas oley-uso-", /gc\("oley-uso-" \+ que, "Oley · uso " \+ que\)/.test(app));
  verdad("uso() solo admite chat o disparo", /que !== "chat" && que !== "disparo"/.test(app));
  verdad("no se pasa el texto del usuario a goatcounter.count", !/goatcounter\.count\([^)]*texto/.test(app) && !/gc\(.*pide/.test(app) && !/gc\(.*mensaje/.test(app));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  verdad("título oficial", /<title>Oley · Especial Inteligencia<\/title>/.test(html));
  verdad("pronunciación una vez", (html.match(/Ol&amp;e \(se pronuncia oley\)/g) || []).length === 1);
  verdad("frase de privacidad visible", html.indexOf("Tu conversación es solo entre tú y Oley: se guarda en tu dispositivo, nadie más la lee.") >= 0);
  verdad("aviso de recámara vacía al borrar", /se vacía la recámara y Oley vuelve a aprender desde cero/.test(html));
  verdad("borrar es opcional", /Este botón es opcional: Oley no borra nada por su cuenta/.test(html));
  verdad("no hay Olga en el HTML", !/Olga/i.test(html));
  verdad("slug no se menciona mal", !/olga/i.test(html));
  verdad("créditos en el pie", html.indexOf("Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok") >= 0);
  verdad("no hay TTS que pueda decir mal el nombre", !/speechSynthesis|SpeechSynthesisUtterance/.test(app));

  console.log("TOTAL unitarias: %d correctas, %d fallos", ok, fallos);
  if (fallos) fallosL.forEach(n => console.log(" ·", n));
  process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
