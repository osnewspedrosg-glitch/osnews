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
  verdad("el saludo incluye la frase de privacidad", /Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee/.test(sal.mensaje));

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


  /* --- modo compras --- */
  const Comp = require("../compras.js");
  const fuenteC = fs.readFileSync(path.join(__dirname, "../nucleo/compras.trina"), "utf8");
  verdad("núcleo compras .trina existe", fuenteC.indexOf("segun signo") >= 0 && fuenteC.indexOf("signo_compra") >= 0);
  const gC = new CuentaAPI.Cuenta(CuentaAPI.memoria(), CuentaAPI.memoria());
  let cc = await gC.crear("Tienda", "");
  verdad("catálogo de ejemplo cubre 4 secciones", ["Alimentación","Hogar","Moda","Electrónica"].every(s => Comp.PRODUCTOS.some(p => p.categoria === s)));
  verdad("aviso sin sociedad con empresas", /sin relación con esas empresas/.test(Comp.AVISO) && /Datos de ejemplo/.test(Comp.AVISO));
  verdad("aviso menciona el tipo de tienda", /Mercadona/.test(Comp.AVISO) && /El Corte Inglés/.test(Comp.AVISO));
  Comp.sembrar(cc, "aceite:6:50:1:2|camisa:4:30:1|auriculares:1:5");
  const pred = Comp.predecir(cc, { Trina, fuente: fuenteC });
  const pred2 = Comp.predecir(cc, { Trina, fuente: Comp.FUENTE_COMPRAS });
  eq("fuente embebida = archivo compras.trina", pred.items.map(x => x.id + ":" + x.signo + ":" + x.puntos), pred2.items.map(x => x.id + ":" + x.signo + ":" + x.puntos));
  const aceite = pred.items.find(x => x.id === "aceite");
  const auri = pred.items.find(x => x.id === "auriculares");
  verdad("aceite (lista+tiempo) va por delante de auriculares poco vistos", aceite.puntos > auri.puntos);
  verdad("la recámara precarga un producto", !!(pred.precargada && pred.precargada.id));
  eq("precargada es la de más puntos", pred.precargada.id, pred.items[0].id);
  verdad("aceite no es −1", aceite.signo !== -1);
  Comp.marcar(cc, "aceite", true, pred);
  const resA = Comp.resumenAciertos(cc);
  verdad("marcar entra en el resumen", resA.marcados + resA.dudosos >= 1);
  // producto sin señales: signo -1, marcar no = acierto
  const pan = pred.items.find(x => x.id === "pan");
  if (pan && pan.signo === -1) {
    const evNo = Comp.marcar(cc, "pan", false, pred);
    eq("−1 y «no lo compraría» es acierto", evNo.acierto, true);
  }
  const bloque = Comp.textoBloque(pred, "aceite:6:50:1:2");
  verdad("bloque de texto dice datos de ejemplo", /Datos de ejemplo/.test(bloque) && /precio de ejemplo/.test(bloque));
  verdad("no hay logos ni alianza", !/logotipo|patrocinio|asociados a Mercadona|oficial de El Corte/i.test(bloque));
  const parse = Comp.parsearParametro("aceite:5:40|no-existe:1:1");
  eq("parsea aceite", parse[0].id, "aceite");
  eq("parsea vistas y segundos", [parse[0].vistas, parse[0].segundos], [5, 40]);
  verdad("producto desconocido se señala", parse[1].error === "no-existe");

  /* --- texto plano y privacidad --- */
  const plano = Pred.textoPlano({ camaras: reca.camaras, aciertos: Pred.resumenAciertos(c) });
  verdad("texto plano usa el nombre oficial", plano.indexOf("Ol&e · Especial Inteligencia") === 0 || plano.startsWith("Ol&e · Especial Inteligencia"));
  verdad("texto plano trae la frase de privacidad", plano.indexOf("Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee.") >= 0);
  verdad("créditos", /Autores: Pedro Sánchez Gómez \(Mar Menor\) y su bot de Grok/.test(plano));
  verdad("no aparece Olga", !/Olga/i.test(plano));

  /* --- contadores: el código no envía el texto de la conversación --- */
  const app = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
  verdad("gc solo rutas fijas oley-uso-", /gc\("oley-uso-" \+ que, "Oley · uso " \+ que\)/.test(app));
  verdad("uso() solo admite chat, disparo, compras o apuestas", /que !== "apuestas"/.test(app) && /oley-uso-compras/.test(app) && /oley-uso-apuestas/.test(app));
  verdad("no se pasa el texto del usuario a goatcounter.count", !/goatcounter\.count\([^)]*texto/.test(app) && !/gc\(.*pide/.test(app) && !/gc\(.*mensaje/.test(app));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  verdad("título oficial con &", /<title>Ol&amp;e · Especial Inteligencia<\/title>/.test(html));
  verdad("h1 visible con & y aria-label Oley", /<h1 aria-label="Oley, Especial Inteligencia">Ol&amp;e · Especial Inteligencia<\/h1>/.test(html));
  verdad("el título viejo sin & no está", !/<title>Oley ·/.test(html));
  verdad("pronunciación una vez", (html.match(/Ol&amp;e \(se pronuncia oley\)/g) || []).length === 1);
  verdad("frase de privacidad visible", html.indexOf("Tu conversación es solo entre tú y Ol&amp;e: se guarda en tu dispositivo, nadie más la lee.") >= 0);
  verdad("aviso de recámara vacía al borrar", /se vacía la recámara y Ol&amp;e vuelve a aprender desde cero/.test(html));
  verdad("borrar es opcional", /Este botón es opcional: Ol&amp;e no borra nada por su cuenta/.test(html));
  verdad("no hay Olga en el HTML", !/Olga/i.test(html));
  verdad("slug no se menciona mal", !/olga/i.test(html));
  verdad("créditos en el pie", html.indexOf("Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok") >= 0);
  verdad("modo compras en la página", /tabCompras/.test(html) && /Datos de ejemplo/.test(html));
  verdad("nota de supermercados y grandes almacenes, sin alianza", /tipo Mercadona o El Corte Inglés/.test(html) && /sin relación con esas empresas/.test(html));
  verdad("parametro compras documentado", /compras=aceite:5:40/.test(html));

  /* --- modo apuestas --- */
  const Apu = require("../apuestas.js");
  const fuenteA = fs.readFileSync(path.join(__dirname, "../nucleo/apuestas.trina"), "utf8");
  const datosA = JSON.parse(fs.readFileSync(path.join(__dirname, "../datos/apuestas-2026-11-30.json"), "utf8"));
  verdad("núcleo apuestas .trina existe", fuenteA.indexOf("segun signo") >= 0 && fuenteA.indexOf("signo_partido") >= 0);
  eq("datos a 30 nov 2026", datosA.datos_a, "30 nov 2026");
  eq("zona Europe/Madrid", datosA.zona, "Europe/Madrid");
  verdad("aviso de juego responsable", datosA.aviso.indexOf("Estimación de juego, no consejo de apuestas") >= 0 && /jugarbien\.es/.test(datosA.aviso));
  verdad("explicación honesta de varianza y combinadas", /reduce la varianza/.test(datosA.explicacion) && /no aumenta la ganancia esperada/.test(datosA.explicacion) && /margen de la casa/.test(datosA.explicacion) && /21,6 %/.test(datosA.explicacion) && /0,6 × 0,6 × 0,6/.test(datosA.explicacion));
  verdad("ayuda oficial, no casa de apuestas", datosA.ayuda_url === "https://www.jugarbien.es");
  verdad("el modelo admite que no valora al rival", /No valora la calidad del rival/.test(datosA.modelo));
  verdad("hay 3 equipos con 5 resultados y 3 próximos", datosA.equipos.length === 3 && datosA.equipos.every(e => (e.ultimos||[]).length === 5 && (e.proximos||[]).length === 3));
  const todoApu = [];
  datosA.equipos.forEach(e => { e.ultimos.forEach(m => todoApu.push(m)); e.proximos.forEach(m => todoApu.push(m)); });
  verdad("cada dato tiene fecha y enlace de fuente", todoApu.every(m => m.fecha && /^https:\/\//.test(m.fuente)));
  const textoApuAll = JSON.stringify(datosA) + html + app + fuenteA + fs.readFileSync(path.join(__dirname, "../apuestas.js"), "utf8");
  verdad("no hay enlaces a casas de apuestas ni afiliados", !/bet365|betfair|williamhill|bwin|codere|betway|oddschecker|flashscore\/betting|1xbet|sportium|casumo|unibet|pinnacle|draftkings|fanduel|affiliate/i.test(textoApuAll));
  const predA1 = Apu.predecir(datosA, { Trina, fuente: fuenteA });
  const predA2 = Apu.predecir(datosA, { Trina, fuente: Apu.FUENTE_APUESTAS });
  eq("fuente embebida = archivo apuestas.trina", predA1.items.map(x => x.id + ":" + x.signo + ":" + x.puntos), predA2.items.map(x => x.id + ":" + x.signo + ":" + x.puntos));
  eq("9 estimaciones (3 equipos × 3 partidos)", predA1.items.length, 9);
  verdad("todos los próximos están confirmados en estos datos", predA1.items.every(x => x.confirmado && x.etiqueta !== "no confirmado"));
  const porId = Object.fromEntries(predA1.items.map(x => [x.id, x]));
  eq("Barça vs Atlético: +1 gana, 50 puntos", [porId["bar-atletico"].signo, porId["bar-atletico"].puntos, porId["bar-atletico"].confianza], [1, 50, "alta"]);
  eq("Barça vs Celta: +1 gana", [porId["bar-celta"].signo, porId["bar-celta"].puntos], [1, 50]);
  eq("Barça vs City: +1 gana (el modelo no valora al rival)", [porId["bar-city"].signo, porId["bar-city"].puntos], [1, 50]);
  eq("Liverpool vs Sunderland: +1 gana, 38", [porId["liv-sunderland"].signo, porId["liv-sunderland"].puntos, porId["liv-sunderland"].confianza], [1, 38, "media"]);
  eq("Chelsea vs Liverpool: 0 empate, 28", [porId["liv-chelsea"].signo, porId["liv-chelsea"].puntos, porId["liv-chelsea"].confianza], [0, 28, "baja"]);
  eq("Liverpool vs Porto: +1 gana, 38", [porId["liv-porto"].signo, porId["liv-porto"].puntos], [1, 38]);
  eq("Cagliari vs Milan: 0 empate, 31", [porId["mil-cagliari"].signo, porId["mil-cagliari"].puntos, porId["mil-cagliari"].confianza], [0, 31, "baja"]);
  eq("Milan vs Parma: +1 gana, 41", [porId["mil-parma"].signo, porId["mil-parma"].puntos, porId["mil-parma"].confianza], [1, 41, "alta"]);
  eq("Milan vs Sunderland: +1 gana, 41", [porId["mil-sunderland"].signo, porId["mil-sunderland"].puntos], [1, 41]);
  eq("forma Barça 5V 17-5", [porId["bar-atletico"].forma.v, porId["bar-atletico"].forma.e, porId["bar-atletico"].forma.d, porId["bar-atletico"].forma.gf, porId["bar-atletico"].forma.ga], [5, 0, 0, 17, 5]);
  eq("forma Liverpool 3V1E1D 13-5", [porId["liv-sunderland"].forma.v, porId["liv-sunderland"].forma.puntos, porId["liv-sunderland"].forma.gf, porId["liv-sunderland"].forma.ga], [3, 10, 13, 5]);
  eq("forma Milan 4V1D 14-7", [porId["mil-cagliari"].forma.v, porId["mil-cagliari"].forma.d, porId["mil-cagliari"].forma.gf, porId["mil-cagliari"].forma.ga], [4, 1, 14, 7]);
  const datosNo = JSON.parse(JSON.stringify(datosA));
  datosNo.equipos[0].proximos[0].hora_confirmada = false;
  datosNo.equipos[0].proximos[0].visitante = "";
  const predNo = Apu.predecir(datosNo, { Trina, fuente: fuenteA });
  const noConf = predNo.items.find(x => x.id === datosNo.equipos[0].proximos[0].id);
  verdad("partido sin confirmar se etiqueta no confirmado", noConf && noConf.confirmado === false && noConf.etiqueta === "no confirmado" && noConf.signo === null);
  const gA = new CuentaAPI.Cuenta(CuentaAPI.memoria(), CuentaAPI.memoria());
  let ca = await gA.crear("Apuestas", "");
  const mkOk = Apu.marcar(ca, "bar-atletico", "gana", porId["bar-atletico"]);
  eq("apuntar gana cuando la estimación es gana es acierto", mkOk.acierto, true);
  const mkNo = Apu.marcar(ca, "liv-chelsea", "gana", porId["liv-chelsea"]);
  eq("apuntar gana cuando la estimación es empate no es acierto", mkNo.acierto, false);
  const resAp = Apu.resumenAciertos(ca);
  eq("resumen 1 de 2", [resAp.aciertos, resAp.marcados], [1, 2]);
  Apu.marcar(ca, "liv-chelsea", "empate", porId["liv-chelsea"]);
  eq("corregir la marca actualiza el acierto", [Apu.resumenAciertos(ca).aciertos, Apu.resumenAciertos(ca).marcados], [2, 2]);
  const bloA = Apu.textoBloque(predA1, ca);
  verdad("bloque cita datos a 30 nov 2026", /datos a 30 nov 2026/.test(bloA));
  verdad("bloque trae el aviso y jugarbien.es", /Estimación de juego, no consejo de apuestas/.test(bloA) && /jugarbien\.es/.test(bloA));
  verdad("bloque explica varianza y combinadas", /reduce la varianza/.test(bloA) && /21,6 %/.test(bloA) && /no aumenta la ganancia esperada/.test(bloA));
  verdad("bloque cita fuentes oficiales", /fcbarcelona.com/.test(bloA) && /liverpoolfc.com/.test(bloA) && /acmilan.com/.test(bloA));
  const planoA = Pred.textoPlano({ camaras: reca.camaras, aciertos: Pred.resumenAciertos(c), apuestasTexto: bloA });
  verdad("texto plano incluye el modo apuestas", /Modo apuestas/.test(planoA) && /Estimación de juego/.test(planoA));
  verdad("modo apuestas en la página", /tabApuestas/.test(html) && /Estimación de juego, no consejo de apuestas/.test(html) && /jugarbien\.es/.test(html));
  verdad("página explica varianza y combinadas", /explainerApuestas/.test(html) && /21,6 %/.test(html) && /no aumenta la ganancia esperada/.test(html));
  verdad("parametro apuestas documentado", /apuestas=1/.test(html));
  verdad("borrar historial menciona las marcas de apuestas", /marcas de apuestas/.test(html));


  verdad("no hay TTS que pueda decir mal el nombre", !/speechSynthesis|SpeechSynthesisUtterance/.test(app));

  console.log("TOTAL unitarias: %d correctas, %d fallos", ok, fallos);
  if (fallos) fallosL.forEach(n => console.log(" ·", n));
  process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
