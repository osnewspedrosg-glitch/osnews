/* node chip-ternario/pruebas/comparar.test.js — compara chip.js y trina.js con referencia.json (Python). */
"use strict";
const C = require("../chip.js"), T = require("../trina.js"), K = require("../corrector.js"), ref = require("./referencia.json");
K.prepararDiccionario(require("../diccionario.js"));
let ok = 0, fallos = 0;
function eq(nombre, a, b) {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  if (A === B) ok++; else { fallos++; console.log("FALLO", nombre, "\n  js:", A.slice(0, 300), "\n  py:", B.slice(0, 300)); }
}
function cerca(nombre, a, b, tol) { if (Math.abs(a - b) <= (tol || 1e-9)) ok++; else { fallos++; console.log("FALLO", nombre, a, b); } }
const grupos = {};
function g(n, f) { const o = ok, fa = fallos; f(); grupos[n] = { ok: ok - o, fallos: fallos - fa }; }
g("CTP ida y vuelta", () => ref.ctp.forEach(r => {
  const ty = C.texto_a_ctp(r.texto);
  eq("ctp valores " + r.texto, ty.map(C.a_decimal), r.valores);
  eq("ctp trytes " + r.texto, C.mostrar_trytes(ty), r.trytes);
  eq("ctp vuelta " + r.texto, C.ctp_a_texto(ty), r.vuelta);
}));
g("ALU suma/resta/producto/comparar", () => ref.alu.forEach(r => {
  const A = C.a_trits(r.a), B = C.a_trits(r.b);
  eq("ta", C.texto(A), r.ta); eq("suma " + r.a + "+" + r.b, C.texto(C.sumar(A, B)), r.suma);
  eq("resta", C.texto(C.restar(A, B)), r.resta); eq("producto", C.texto(C.multiplicar(A, B)), r.producto); eq("cmp", C.comparar(A, B), r.cmp);
}));
g("Factorial 1..12", () => ref.factorial.forEach(r => {
  let f = C.a_trits(1); for (let i = 2; i <= r.n; i++) f = C.multiplicar(f, C.a_trits(i));
  eq("fact " + r.n, [C.a_decimal(f), C.texto(f)], [r.f, r.t]);
}));
g("Celda de Pedro", () => { let gu = 0; ref.celda.forEach(r => {
  const c = C.celda_pedro(r.y, 0.3, gu); gu = c.guardado;
  eq("celda " + r.y, [c.rama, c.salida, c.guardado], [r.rama, r.salida, r.guardado]); cerca("llr", c.LLR, r.LLR); cerca("conf", c.confianza, r.confianza);
}); });
g("Impulsos de alterna con ruido (semilla 11)", () => { const trits = C.texto_a_ctp("Hola Eva, soy Pedro de Los Nietos").flat();
  ref.ca.forEach(r => { const s = C.codificar_ca(trits, r.modo, r.ruido, 11);
    cerca("suma " + r.modo + r.ruido, s.reduce((a, b) => a + b, 0), r.suma_senal, 1e-6);
    r.primeras.forEach((v, i) => cerca("muestra", s[i], v, 1e-12));
    eq("dec " + r.modo + " " + r.ruido, C.decodificar_ca(s, r.modo), r.dec); }); });
g("Ascensor", () => { const x = C.controlador_ascensor([["entrada", 2, 16], ["entrada", 1, 4], ["entrada", 2, 4], ["entrada", 0, 4], ["salida", 1, 8], ["todos", null, 2], ["salida", 2, 24]]);
  eq("ascensor", [x.registro, x.ciclos, x.ingenuo, x.apagados], ref.ascensor); });
g("Cubo 3x3x3 y giros", () => ref.cubo.forEach(r => { const rod = C.girar_rodaja(C.rodaja_inicial(), r.giro);
  const o = C.cruzar_cubo(C.texto_a_ctp("P")[0], [r.y, r.z], rod, 1);
  eq("cubo", [o.valor, o.celda, o.nombre, o.op, o.saltos], [r.v, r.celda, r.nombre, r.op, r.saltos]); }));
g("ROM grabada 729 filas", () => { for (let v = -364; v <= 364; v++) eq("rom " + v, C.leer_rom(v).micro, ref.rom[String(v)]); });
g("TRINA: los 5 ejemplos", () => { const fs = require("fs"), path = __dirname + "/../ejemplos/";
  Object.keys(ref.trina).forEach(f => { const src = fs.readFileSync(path + f, "utf8"); const m = T.ejecutar_fuente(src, T.leer_entrada_de_cabecera(src));
    eq("trina " + f, m.lineas.join("\n") + "\n", ref.trina[f].salida); eq("mant " + f, m.mantenidos, ref.trina[f].mantenidos); eq("error " + f, m.error || null, null); }); });
g("TRINA: casos extra (división, listas, CTP)", () => { const src = { div: "sea a = 7 / 2\nsea b = 5 / 2\nsea c = -7 / 2\nsea d = 7 % 3\nsalida(texto(a) + \" \" + texto(b) + \" \" + texto(c) + \" \" + texto(d))\nsalida(texto(1.5 * 2) + \" \" + texto(3 / 2.0))",
  ctp: 'sea v = ctp("¿Mañana, Águilas?")\nsalida(v)\nsalida(de_ctp(v))', lista: "sea l = [3, '+-', -2]\nañadir(l, 9)\npara cada x en l hacer\n salida(ternario(x))\nfin\nsalida(elemento(l, -1))\nsalida(longitud(l))",
  rep: "sea s = 0\nrepetir 5 veces\n s = s + 3\nfin\nsalida(s)\nsalida(no falso)" };
  Object.keys(src).forEach(k => eq("extra " + k, T.ejecutar_fuente(src[k]).lineas.join("\n") + "\n", ref.trina_extra[k])); });
g("TRINA: errores controlados", () => { eq("desb", !!T.ejecutar_fuente("sea x = 100000 * 100000").error, true);
  eq("caso", !!T.ejecutar_fuente("segun signo(1):\n 2 -> salida(1)\nfin").error, true);
  eq("bucle", /bucle sin fin/.test(T.ejecutar_fuente("mientras verdadero hacer\n sea a = 1\nfin").error || ""), true); });
g("Chip de punta a punta = demo_chip_ctp de Python", () => {
  // Valores impresos por simulador.py (demo_chip_ctp, semilla 11): ruido -> [trits erróneos, cerca del umbral, texto]
  const py = { 0: [0, 0, "Hola Eva, soy Pedro de Los Nietos"], 0.5: [0, 11, "Hola Eva, soy Pedro de Los Nietos"],
    0.8: [5, 36, "aola Hva, s?y Ped?o de Los Nieto?"], 1.6: [36, 66, "do?a?rvY,zp??IS?ó??zd? Lo? ??U?o?"] };
  Object.keys(py).forEach(r => { const R = C.procesar({ entrada: "Hola Eva, soy Pedro de Los Nietos", ruido: Number(r) });
    eq("chip ruido " + r, [R.errores, R.celda.dudosos, R.salida], py[r]); eq("ascensor 33 palabras", [R.ascensor.ciclos, R.ascensor.apagados], [6, 12]); });
  const N = C.procesar({ entrada: "2026", modo: "numero" }); eq("numero 2026", N.salida, "2026");
  const E = C.procesar({ entrada: "¿Mañana, Pedro? ¡Sí! (Águilas 2026) 🙂" }); eq("emoji ida y vuelta", E.salida, "¿Mañana, Pedro? ¡Sí! (Águilas 2026) 🙂");
  const G = C.procesar({ entrada: "pedro", celda: "0,1" }); eq("bloque negar = mayúsculas", G.salida, "PEDRO");
});
g("Corrector de la pared de salida", () => {
  const frases = ["Hola Eva, soy Pedro de Los Nietos", "El chip ternario funciona con tres estados", "Mañana vamos a la playa del Mar Menor",
    "La memoria guarda los datos en polos magnéticos", "Hoy hace un día muy bonito en Cartagena", "Quiero que el ordenador piense mejor que antes"];
  const R8 = C.procesar({ entrada: frases[0], ruido: 0.8 }), K8 = K.corregir(R8);
  eq("frase de Pedro a ruido 0.8: bruto", R8.salida, "aola Hva, s?y Ped?o de Los Nieto?");
  eq("frase de Pedro a ruido 0.8: corregida", [K8.texto, K8.arreglos], [frases[0], 5]);
  eq("solo diccionario también la recupera", K.corregir(R8, { usarEntrada: false }).texto, frases[0]);
  frases.forEach(f => { const R = C.procesar({ entrada: f }); eq("sin ruido no toca nada: " + f, [K.corregir(R).arreglos, K.corregir(R).texto], [0, f]); });
  eq("con la rodaja transformando y sin ruido no toca nada", K.corregir(C.procesar({ entrada: "pedro", celda: "2,1" })).arreglos, 0);
  const stats = {};
  [0.5, 0.8, 1.0].forEach(ruido => [true, false].forEach(usar => { let tot = 0, bruto = 0, cor = 0, rompe = 0, malas = 0;
    frases.forEach(f => { for (let s = 1; s <= 20; s++) { const R = C.procesar({ entrada: f, ruido, semilla: s }), k = K.corregir(R, { usarEntrada: usar });
      const a = f.split(" "), b = R.salida.split(" "), c = k.texto.split(" ");
      a.forEach((w, i) => { tot++; if (b[i] === w) bruto++; if (c[i] === w) cor++; if (b[i] === w && c[i] !== w) rompe++; if (b[i] !== c[i] && c[i] !== w) malas++; }); } });
    stats[ruido + (usar ? " dicc+entrada" : " solo dicc")] = { palabras: tot, bien_en_bruto: bruto, bien_corregidas: cor, cambios_a_palabra_equivocada: malas, buenas_estropeadas: rompe };
    if (ruido >= 0.8) eq("ruido " + ruido + (usar ? "" : " solo dicc") + ": el corrector recupera más palabras", cor > bruto, true);
    else eq("ruido " + ruido + ": nada que arreglar, nada se estropea", cor, bruto);
    eq("ruido " + ruido + ": no estropea palabras buenas", rompe, 0); }));
  require("fs").writeFileSync(__dirname + "/corrector-estadisticas.json", JSON.stringify(stats, null, 1));
  console.log("  estadísticas del corrector:", JSON.stringify(stats));
});
g("MT19937 = random.Random de Python", () => { const m = new C.MT(29); cerca("rnd", m.random(), 0.5481190538116991, 0); cerca("gauss", m.gauss(0, 1), -1.0934188782422416, 1e-15); });
Object.keys(grupos).forEach(k => console.log((grupos[k].fallos ? "✗ " : "✓ ") + k + ": " + grupos[k].ok + " comprobaciones correctas" + (grupos[k].fallos ? ", " + grupos[k].fallos + " fallos" : "")));
console.log("TOTAL: " + ok + " correctas, " + fallos + " fallos");
process.exit(fallos ? 1 : 0);
