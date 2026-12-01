#!/usr/bin/env python3
"""Prueba el Bot Universitario Técnico OSNews en Chromium sin pantalla.
Uso: /workspace/.pwvenv/bin/python pruebas/navegador.py [URL_BASE] [CARPETA_CAPTURAS]"""
import os, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8768/bot-universitario/"
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/bot-universitario-capturas"
os.makedirs(OUT, exist_ok=True)
CREDITOS = "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok"
res, errores = [], []

def ok(nombre, cond, extra=""):
    res.append((nombre, bool(cond), extra))
    print(("✓ " if cond else "✗ ") + nombre + (" — " + extra if extra else ""))

def bloquear_contadores(ctx):
    ctx.route("**/gc.zgo.at/**", lambda r: r.abort())
    ctx.route("**/goatcounter.com/count*", lambda r: r.abort())
    ctx.route("**/goatcounter.com/counter/**", lambda r: r.abort())

def escuchar(pg, etiqueta):
    pg.on("pageerror", lambda e: errores.append(etiqueta + ": " + str(e)))
    pg.on("console", lambda m: errores.append(etiqueta + " consola: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
    pg.on("response", lambda r: errores.append(etiqueta + " HTTP %d %s" % (r.status, r.url)) if r.status >= 400 and "goatcounter" not in r.url and "gc.zgo.at" not in r.url else None)

with sync_playwright() as p:
    b = p.chromium.launch()
    for nombre, vp, movil in (
        ("escritorio", {"width": 1280, "height": 900}, False),
        ("movil", {"width": 412, "height": 915}, True),   # Samsung A16 aprox.
        ("tablet", {"width": 800, "height": 1280}, True),  # Lenovo
    ):
        ctx = b.new_context(viewport=vp, device_scale_factor=2 if movil else 1,
                            is_mobile=movil, has_touch=movil, locale="es-ES")
        bloquear_contadores(ctx)
        pg = ctx.new_page()
        escuchar(pg, nombre)
        pg.goto(BASE, wait_until="domcontentloaded", timeout=30000)
        pg.wait_for_selector("#profesiones button")
        cuerpo = pg.inner_text("body")
        ok(nombre + ": título y créditos", "Bot Universitario Técnico OSNews" in cuerpo and CREDITOS in cuerpo)
        ok(nombre + ": menciona la cuenta de Pedro en X", "@awy6969awy" in cuerpo and "https://x.com/awy6969awy" in " ".join(pg.eval_on_selector_all("a", "els => els.map(e => e.href)")))
        ok(nombre + ": aviso de no afiliación", "no está afiliado" in cuerpo.lower() or "no está afiliado" in cuerpo)
        ok(nombre + ": proyectos de Pedro van aparte", "no son material universitario" in cuerpo.lower() or "no es material universitario" in cuerpo.lower())
        ok(nombre + ": contadores en local dicen No disponible", "No disponible" in pg.inner_text("#cVisitas") and "No disponible" in pg.inner_text("#cUsos"), pg.inner_text("#cVisitas") + " / " + pg.inner_text("#cUsos"))
        # Profesión + pregunta
        pg.locator("#profesiones button").filter(has_text="Programación").click()
        pg.fill("#pregunta", "¿Qué es Python?")
        pg.click("#btnPreguntar")
        pg.wait_for_selector("article.ficha")
        txt = pg.inner_text("#respuesta")
        hrefs = " ".join(pg.eval_on_selector_all("#respuesta a", "els => els.map(e => e.href)"))
        ok(nombre + ": responde Python con enlace MIT", "Python" in txt and "6.0001" in txt and "ocw.mit.edu" in hrefs, txt[:180] + " | " + hrefs[:180])
        pg.screenshot(path=os.path.join(OUT, nombre + "-python.png"), full_page=True)
        # Chip físico
        pg.locator("#profesiones button").filter(has_text="Electrónica").click()
        pg.fill("#pregunta", "dibujo de la celda y chip 3D en sándwich")
        pg.click("#btnPreguntar")
        pg.wait_for_selector("article.ficha.osnews img")
        txt = pg.inner_text("#respuesta")
        ok(nombre + ": muestra el diseño físico y la etiqueta OSNews", "sándwich" in txt.lower() or "sanwcih" in txt.lower())
        ok(nombre + ": hay fotos del dibujo y del cubo", pg.locator("#respuesta img").count() >= 3)
        pg.screenshot(path=os.path.join(OUT, nombre + "-chip3d.png"), full_page=True)
        # Tope
        pg.locator("#profesiones button").filter(has_text="Inteligencia artificial").click()
        pg.fill("#pregunta", "si la electrónica ha llegado a su tope")
        pg.click("#btnPreguntar")
        pg.wait_for_function("() => document.querySelector('#respuesta').innerText.includes('silicio')")
        txt = pg.inner_text("#respuesta")
        ok(nombre + ": cita el tope de la electrónica", "ha llegado a su tope" in txt and "inteligencia del software" in txt)
        pg.screenshot(path=os.path.join(OUT, nombre + "-tope.png"), full_page=True)
        # Biogenética + aviso médico
        pg.locator("#profesiones button").filter(has_text="Biogenética").click()
        ok(nombre + ": muestra el aviso de no consejo médico al elegir Biogenética",
           pg.locator("#avisoBio").is_visible() and "no es un consejo médico" in pg.inner_text("#avisoBio").lower())
        pg.fill("#pregunta", "¿Qué es CRISPR?")
        pg.click("#btnPreguntar")
        pg.wait_for_selector("article.ficha")
        txt = pg.inner_text("#respuesta")
        hrefs = " ".join(pg.eval_on_selector_all("#respuesta a", "els => els.map(e => e.href)"))
        ok(nombre + ": responde CRISPR con aviso y fuente real",
           "CRISPR" in txt and "no es un consejo médico" in txt.lower() and ("genome.gov" in hrefs or "ocw.mit.edu" in hrefs),
           txt[:180] + " | " + hrefs[:220])
        pg.screenshot(path=os.path.join(OUT, nombre + "-crispr.png"), full_page=True)
        # Higuera Multifruto (concepto OSNews)
        pg.fill("#pregunta", "higuera injerto multifruto")
        pg.click("#btnPreguntar")
        pg.wait_for_selector("article.ficha.osnews img")
        txt = pg.inner_text("#respuesta")
        ok(nombre + ": muestra la higuera como concepto imaginado",
           "Introducir un fallo genético en una higuera para producir hortalizas" in txt
           and "Higuera Multifruto OSNews – idea de Pedro Sánchez Gómez" in txt
           and "Concepto imaginado" in txt and "no existe hoy" in txt.lower()
           and "Eva ahora biogenetica" in txt and "(corregido tras verificar)" in txt
           and "Síguelos en X" in txt and "@NASA" in txt and "@ETSIAUPCT" in txt)
        srcs = " ".join(pg.eval_on_selector_all("#respuesta img", "els => els.map(e => e.src)"))
        ok(nombre + ": enseña la imagen de la higuera",
           "higuera-multifruto-osnews.jpg" in srcs and pg.locator("#respuesta img").count() >= 1, srcs)
        hrefs = " ".join(pg.eval_on_selector_all("#respuesta a", "els => els.map(e => e.href)"))
        ok(nombre + ": enlaza las cuentas oficiales en X de NASA y ETSIA",
           "x.com/NASA" in hrefs and "x.com/ETSIAUPCT" in hrefs, hrefs)
        pg.screenshot(path=os.path.join(OUT, nombre + "-higuera.png"), full_page=True)
        # Sin encaje
        pg.locator("#profesiones button").filter(has_text="Diseño").click()
        ok(nombre + ": oculta el aviso de Biogenética al cambiar de profesión", pg.locator("#avisoBio").is_hidden())
        pg.fill("#pregunta", "cómo se hace una paella del Mar Menor")
        pg.click("#btnPreguntar")
        pg.wait_for_function("() => document.querySelector('#respuesta').innerText.includes('No he encontrado')")
        ok(nombre + ": dice con honestidad que no encaja", "No he encontrado" in pg.inner_text("#respuesta"))
        pg.screenshot(path=os.path.join(OUT, nombre + "-sin-encaje.png"), full_page=True)
        ctx.close()
    b.close()

print("\nErrores de página:", len(errores))
for e in errores:
    print("  ", e)
fallos = [n for n, c, _ in res if not c]
if fallos or errores:
    print("FALLÓ:", ", ".join(fallos) or "errores de página")
    sys.exit(1)
print("Navegador: todas las comprobaciones pasaron. Capturas en", OUT)
