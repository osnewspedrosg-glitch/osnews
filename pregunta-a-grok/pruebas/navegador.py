#!/usr/bin/env python3
"""Prueba de humo de Pregunta a Grok · OSNews. No infla GoatCounter.
Uso: /workspace/.pwvenv/bin/python pregunta-a-grok/pruebas/navegador.py [URL_BASE] [CARPETA_CAPTURAS]
URL_BASE es la raíz del sitio, p. ej. http://127.0.0.1:8770/
"""
from __future__ import annotations

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8770/"
if not ROOT.endswith("/"):
    ROOT += "/"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/pregunta-a-grok-capturas")
OUT.mkdir(parents=True, exist_ok=True)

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
    pg.on(
        "console",
        lambda m: errores.append(etiqueta + " consola: " + m.text)
        if m.type == "error" and "Failed to load resource" not in m.text and "net::ERR_FAILED" not in m.text
        else None,
    )


def probar(pg, nombre):
    pg.goto(ROOT + "pregunta-a-grok/", wait_until="load")
    pg.wait_for_timeout(300)
    ok(nombre + " título", "Pregunta a Grok" in pg.title(), pg.title())
    cuerpo = pg.inner_text("body")
    ok(nombre + " créditos", CREDITOS in cuerpo)
    ok(nombre + " 024", "024" in cuerpo)
    ok(nombre + " 112", "112" in cuerpo)
    ok(nombre + " MAY da la bienvenida", "MAY" in cuerpo and ("Hola" in cuerpo or "Hello" in cuerpo or "Bonjour" in cuerpo))
    ok(
        nombre + " no inventa respuestas de Grok",
        "no muestra respuestas de Grok" in cuerpo.lower() or "no las recibe" in cuerpo.lower() or "does not show grok" in cuerpo.lower() or "never receives them" in cuerpo.lower(),
    )
    ok(nombre + " avisa de la cuenta propia", "tu cuenta" in cuerpo.lower() or "tu propia cuenta" in cuerpo.lower() or "your account" in cuerpo.lower() or "your own account" in cuerpo.lower())
    ok(
        nombre + " contadores No disponible",
        pg.inner_text("#cVisitas") in ("No disponible", "Not available") and pg.inner_text("#cUsos") in ("No disponible", "Not available"),
        pg.inner_text("#cVisitas") + " / " + pg.inner_text("#cUsos"),
    )
    ok(nombre + " GoatCounter en la página", pg.evaluate("() => !!document.querySelector(\"script[data-goatcounter*='osnews-may']\")"))
    ok(nombre + " og:image", pg.locator("meta[property='og:image'][content*='og-pregunta-a-grok.png']").count() == 1)
    ok(nombre + " 8 idiomas", pg.locator("#langs button").count() == 8)

    pg.fill("#pregunta", "¿Qué es un quark?")
    urls = pg.evaluate(
        """() => {
          const q = window.PreguntaGrokUrls.construirPrompt(document.getElementById('pregunta').value, '', 'es');
          return {
            web: window.PreguntaGrokUrls.urlGrok(q),
            app: window.PreguntaGrokUrls.urlGrokApp(q, 'Mozilla/5.0 (Linux; Android 14)'),
            x: window.PreguntaGrokUrls.urlTweetGrok(q)
          };
        }"""
    )
    ok(nombre + " enlace grok.com/?q=", urls["web"].startswith("https://grok.com/?q=") and "quark" in urls["web"].lower())
    ok(nombre + " intent Android ai.x.grok", "package=ai.x.grok" in urls["app"] and "intent://grok.com/" in urls["app"])
    ok(nombre + " tweet @grok", urls["x"].startswith("https://x.com/intent/tweet?text=") and "%40grok" in urls["x"])

    popups = []
    pg.on("popup", lambda p: popups.append(p.url))
    pg.evaluate("() => { window.open = (url) => { window.__abierto = url; return { close(){} }; }; }")
    pg.click("#btnAsk")
    pg.wait_for_timeout(200)
    abierto = pg.evaluate("() => window.__abierto || ''")
    ok(nombre + " Preguntar en Grok abre grok.com/?q=", abierto.startswith("https://grok.com/?q="), abierto[:80])
    ok(nombre + " guarda historial local", "quark" in pg.inner_text("#historial").lower())
    ok(nombre + " no pinta una respuesta de Grok", "Grok dice" not in pg.inner_text("body") and pg.locator("#respuestaGrok").count() == 0)
    msg = pg.inner_text("#msg")
    ok(nombre + " avisa de que la respuesta está en Grok", "no aquí" in msg.lower() or "no la ve" in msg.lower() or "not here" in msg.lower() or "cannot see" in msg.lower(), msg)

    if not pg.locator("#formCrear").is_visible():
        pg.click("#btnCrearToggle")
    pg.fill("#nombreNuevo", "Pedro")
    pg.fill("#pinNuevo", "1234")
    pg.click("#formCrear button[type='submit']")
    pg.wait_for_timeout(200)
    ok(nombre + " crea cuenta local", "Pedro" in pg.inner_text("#listaCuentas") or "Pedro" in pg.inner_text("#estadoCuenta"), pg.inner_text("#estadoCuenta"))

    # idioma inglés
    pg.locator("#langs button", has_text="English").click()
    pg.wait_for_timeout(150)
    ok(nombre + " cambia a inglés", "Ask Grok" in pg.title() or "Ask Grok" in pg.inner_text("h1"), pg.title())

    # árabe RTL
    pg.locator("#langs button", has_text="العربية").click()
    pg.wait_for_timeout(150)
    ok(nombre + " árabe RTL", pg.evaluate("() => document.documentElement.dir") == "rtl")

    pg.screenshot(path=str(OUT / (nombre + ".png")), full_page=True)


def probar_hub(pg, nombre):
    pg.goto(ROOT + "app/", wait_until="load")
    pg.wait_for_timeout(200)
    hrefs = pg.eval_on_selector_all("a[href]", "els => els.map(e => e.getAttribute('href'))")
    ok(nombre + " hub enlaza Pregunta a Grok", any(h and "pregunta-a-grok" in h for h in hrefs), str(hrefs[-6:]))


with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(locale='es-ES')
    bloquear_contadores(ctx)
    pg = ctx.new_page()
    escuchar(pg, "app")
    probar(pg, "escritorio")
    probar_hub(pg, "hub")
    ctx.close()
    mobile = browser.new_context(
        locale="es-ES",
        **p.devices["Galaxy S9+"]
    )
    bloquear_contadores(mobile)
    pm = mobile.new_page()
    escuchar(pm, "movil")
    probar(pm, "movil")
    mobile.close()
    browser.close()

js = [e for e in errores]
ok("sin errores de página", not js, "; ".join(js[:8]))
fallos = [n for n, c, _ in res if not c]
print("\n%d pruebas, %d fallos" % (len(res), len(fallos)))
sys.exit(1 if fallos else 0)
