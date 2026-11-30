#!/usr/bin/env python3
"""Genera referencia.json con resultados del simulador Python de Pedro, para comparar con chip.js / trina.js."""
import json, os, sys, random, math
BASE = os.environ.get("CHIP_PY", "/workspace/osnews/chip-ternario")
sys.path.insert(0, BASE); sys.path.insert(0, os.path.join(BASE, "lenguaje"))
import simulador as S, trina as T
ref = {}
textos = ["Hola Eva, soy Pedro de Los Nietos", "¿Mañana, Pedro? ¡Sí! (Águilas 2026) 🙂", "pedro", "Mar Menor\nLos Nietos", "Hola Grok", "{[<x>]} 100% €5 @osnews #chip"]
ref["ctp"] = [{"texto": t, "valores": [S.a_decimal(x) for x in S.texto_a_ctp(t)], "trytes": S.mostrar_trytes(S.texto_a_ctp(t)), "vuelta": S.ctp_a_texto(S.texto_a_ctp(t))} for t in textos]
g = random.Random(5)
pares = [(29, 11), (-127, 47), (2026, -1982), (133, -118)] + [(g.randint(-60000, 60000), g.randint(-60000, 60000)) for _ in range(500)]
ref["alu"] = [{"a": a, "b": b, "ta": S.texto(S.a_trits(a)), "suma": S.texto(S.sumar(S.a_trits(a), S.a_trits(b))),
               "resta": S.texto(S.restar(S.a_trits(a), S.a_trits(b))), "producto": S.texto(S.multiplicar(S.a_trits(a), S.a_trits(b))),
               "cmp": S.comparar(S.a_trits(a), S.a_trits(b))} for a, b in pares]
ref["factorial"] = [{"n": n, "f": math.factorial(n), "t": S.texto(S.a_trits(math.factorial(n)))} for n in range(1, 13)]
cel, gu = [], 0
for y in (0.95, 0.20, -0.85, -0.30, 0.05, 0.60, 0.34, -0.34, 0.0):
    r = S.celda_pedro(y, 0.3, gu); gu = r["guardado"]; cel.append({"y": y, **r})
ref["celda"] = cel
frase = "Hola Eva, soy Pedro de Los Nietos"
trits = [d for t in S.texto_a_ctp(frase) for d in t]
ca = []
for modo in ("impulsos", "fase"):
    for ruido in (0.0, 0.5, 0.8, 1.6, 3.0):
        sen = S.codificar_ca(trits, modo, ruido, semilla=11)
        ca.append({"modo": modo, "ruido": ruido, "suma_senal": sum(sen), "primeras": sen[:5], "dec": S.decodificar_ca(sen, modo)})
ref["ca"] = ca
ref["ascensor"] = S.controlador_ascensor([('entrada', 2, 16), ('entrada', 1, 4), ('entrada', 2, 4), ('entrada', 0, 4), ('salida', 1, 8), ('todos', None, 2), ('salida', 2, 24)])
cubo = []
for giro in range(4):
    rod = S.girar_rodaja(S.rodaja_inicial(), giro)
    for y in range(3):
        for z in range(3):
            ts, celda, nombre, op, saltos = S.cruzar_cubo(S.texto_a_ctp("P")[0], (y, z), rod, piso_salida=1)
            cubo.append({"giro": giro, "y": y, "z": z, "v": S.a_decimal(ts), "celda": list(celda), "nombre": nombre, "op": op, "saltos": saltos})
ref["cubo"] = cubo
ref["rom"] = {str(v): S.ROM[v] for v in range(-364, 365)}
ej = {}
d = os.path.join(BASE, "lenguaje", "ejemplos")
import io, contextlib
for f in sorted(os.listdir(d)):
    src = open(os.path.join(d, f), encoding="utf-8").read()
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        m = T.ejecutar_fuente(src, T.leer_entrada_de_cabecera(src))
    ej[f] = {"salida": buf.getvalue(), "mantenidos": m.mantenidos}
ref["trina"] = ej
extra = {"div": "sea a = 7 / 2\nsea b = 5 / 2\nsea c = -7 / 2\nsea d = 7 % 3\nsalida(texto(a) + \" \" + texto(b) + \" \" + texto(c) + \" \" + texto(d))\nsalida(texto(1.5 * 2) + \" \" + texto(3 / 2.0))",
         "ctp": 'sea v = ctp("¿Mañana, Águilas?")\nsalida(v)\nsalida(de_ctp(v))',
         "lista": "sea l = [3, '+-', -2]\nañadir(l, 9)\npara cada x en l hacer\n salida(ternario(x))\nfin\nsalida(elemento(l, -1))\nsalida(longitud(l))",
         "rep": "sea s = 0\nrepetir 5 veces\n s = s + 3\nfin\nsalida(s)\nsalida(no falso)"}
ref["trina_extra"] = {}
for k, src in extra.items():
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        T.ejecutar_fuente(src)
    ref["trina_extra"][k] = buf.getvalue()
json.dump(ref, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "referencia.json"), "w"), ensure_ascii=False, indent=0)
print("referencia.json escrita")
