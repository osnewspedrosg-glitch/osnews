#!/usr/bin/env python3
"""Comprueba con curl (sigue redirecciones) que cada URL de la base devuelve HTTP 200.
Uso: python3 pruebas/verificar-enlaces.py
Sale 0 si todas están en 200; 1 si alguna falla. Escribe pruebas/enlaces-verificados.txt."""
import json, os, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Extrae URLs desde Node para no duplicar la lista.
js = subprocess.check_output(
    ["node", "-e", "const B=require('./conocimientos.js'); process.stdout.write(JSON.stringify(B.todasLasUrls()))"],
    cwd=str(ROOT), text=True,
)
urls = json.loads(js)
UA = "Mozilla/5.0 (compatible; OSNewsBot/1.0; +https://osnewspedrosg-glitch.github.io/osnews/; link-check)"
lineas = []
fallos = []
print("Comprobando %d URLs..." % len(urls))
for i, url in enumerate(urls, 1):
    try:
        out = subprocess.check_output(
            ["curl", "-sS", "-o", "/dev/null", "-w", "%{http_code} %{url_effective}",
             "-L", "--max-redirs", "8", "--max-time", "25", "-A", UA, url],
            text=True, stderr=subprocess.STDOUT,
        ).strip()
    except subprocess.CalledProcessError as e:
        out = (e.output or str(e)).strip()
    code = out.split(" ", 1)[0] if out else "000"
    lineas.append("%s  %s  << %s" % (code, out, url))
    print("%3d/%d  %s  %s" % (i, len(urls), code, url))
    if code != "200":
        fallos.append((url, out))
    time.sleep(0.15)

informe = Path(__file__).resolve().parent / "enlaces-verificados.txt"
informe.write_text(
    "Verificación curl de enlaces del Bot Universitario Técnico OSNews\n"
    "Fecha (Europe/Madrid): " + time.strftime("%Y-%m-%d %H:%M %Z") + "\n"
    "Total: %d. HTTP 200: %d. Fallos: %d\n\n" % (len(urls), len(urls) - len(fallos), len(fallos))
    + "\n".join(lineas) + "\n",
    encoding="utf-8",
)
if fallos:
    print("\nFALLARON:")
    for u, o in fallos:
        print("  ", u, "->", o)
    sys.exit(1)
print("\nTodas las URLs devolvieron HTTP 200. Informe:", informe)
