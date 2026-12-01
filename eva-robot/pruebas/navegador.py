#!/usr/bin/env python3
"""Prueba Eva robot de compañía en Chromium (escritorio, móvil Samsung A16, tablet Lenovo).
Uso: /workspace/.pwvenv/bin/python eva-robot/pruebas/navegador.py [URL_BASE] [CARPETA_CAPTURAS]
"""
from __future__ import annotations

import sys
import urllib.parse
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8769/eva-robot/"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/eva-robot-capturas")
OUT.mkdir(parents=True, exist_ok=True)

CREDITOS = "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok"
IDEA = "Idea y diseño: Pedro Sánchez Gómez (nota manuscrita, 1 dic 2026)"
SOFT = "Versión solo software; el cuerpo humanoide es un proyecto futuro"
SIM = "emoción expresada por Eva (simulada)"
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
        if m.type == "error" and "Failed to load resource" not in m.text
        else None,
    )


fallos_enlace = []


def comprobar_enlaces(pg):
    hrefs = pg.eval_on_selector_all("a[href]", "els => els.map(e => e.href)")
    vistos = []
    for href in hrefs:
        if not href or href.startswith("javascript:"):
            continue
        if href in vistos:
            continue
        vistos.append(href)
        parsed = urllib.parse.urlparse(href)
        if parsed.scheme not in ("http", "https"):
            continue
        try:
            resp = pg.request.get(href, timeout=25000, max_redirects=10)
            status = resp.status
        except Exception as e:
            fallos_enlace.append(f"{href} ({e})")
            ok("enlace 200: " + href, False, str(e))
            continue
        bien = status == 200
        if not bien:
            fallos_enlace.append(f"{href} ({status})")
        ok("enlace 200: " + href, bien, str(status))


def marcas_separadas(pg):
    return pg.evaluate(
        """() => {
          const tu = document.getElementById('marcaTu');
          const eva = document.getElementById('marcaEva');
          const linea = document.getElementById('lineaReciprocidad');
          const dx = +tu.getAttribute('cx') - +eva.getAttribute('cx');
          const dy = +tu.getAttribute('cy') - +eva.getAttribute('cy');
          const dist = Math.hypot(dx, dy);
          return {
            dist,
            tu: tu.getAttribute('cx') + ',' + tu.getAttribute('cy'),
            eva: eva.getAttribute('cx') + ',' + eva.getAttribute('cy'),
            linea: [linea.getAttribute('x1'), linea.getAttribute('y1'), linea.getAttribute('x2'), linea.getAttribute('y2')].join(' ')
          };
        }"""
    )


def enviar(pg, texto):
    pg.fill("#entrada", texto)
    pg.click("button.enviar")
    pg.wait_for_timeout(200)


with sync_playwright() as p:
    b = p.chromium.launch()
    vistas = (
        ("escritorio", {"width": 1280, "height": 900}, False, 1),
        ("movil", {"width": 412, "height": 915}, True, 2.625),
        ("tablet", {"width": 800, "height": 1280}, True, 2),
    )
    for nombre, vp, movil, dpr in vistas:
        ctx = b.new_context(
            viewport=vp,
            device_scale_factor=dpr,
            is_mobile=movil,
            has_touch=movil,
            locale="es-ES",
        )
        bloquear_contadores(ctx)
        pg = ctx.new_page()
        escuchar(pg, nombre)
        pg.goto(BASE, wait_until="load")
        pg.wait_for_timeout(400)

        ok(nombre + ": título", "Eva" in pg.title() and "compañía" in pg.title(), pg.title())
        cuerpo = pg.inner_text("body")
        ok(nombre + ": créditos", CREDITOS in cuerpo)
        ok(nombre + ": idea y diseño", IDEA in cuerpo)
        ok(nombre + ": solo software", SOFT in cuerpo)
        ok(nombre + ": fórmula visible", "C = U / t" in cuerpo or "C = U/t" in cuerpo)
        ok(nombre + ": sin datos no hay conexión", "sin datos no hay conexión" in cuerpo.lower())
        ok(nombre + ": reciprocidad", "reciprocidad" in cuerpo.lower())
        ok(nombre + ": emoción simulada etiquetada", SIM.lower() in cuerpo.lower())
        ok(nombre + ": rueda Huertecica", "Huertecica" in cuerpo)
        ok(nombre + ": modos del robot", "Agente-bot personalizado" in cuerpo or "agente-bot personalizado" in cuerpo.lower())
        ok(nombre + ": nota manuscrita", pg.locator("img.nota-img").count() == 1)
        ok(nombre + ": privacidad local", "este aparato" in cuerpo.lower())
        ok(nombre + ": 024 citada", "024" in cuerpo)
        ok(nombre + ": 112 citada", "112" in cuerpo)
        ok(
            nombre + ": contadores locales No disponible",
            "No disponible" in pg.inner_text("#cVisitas") and "No disponible" in pg.inner_text("#cUsos"),
            pg.inner_text("#cVisitas") + " / " + pg.inner_text("#cUsos"),
        )
        ok(nombre + ": marcas Tú y Eva en la rueda", pg.locator("#marcaTu").count() == 1 and pg.locator("#marcaEva").count() == 1)
        ok(nombre + ": línea de reciprocidad", pg.locator("#lineaReciprocidad").count() == 1)

        # borrar memoria para un punto de partida limpio
        pg.click("#btnBorrar")
        pg.wait_for_timeout(80)

        enviar(pg, "Estoy triste")
        animo = pg.get_attribute("#robotCaja", "data-animo")
        ok(nombre + ": ante tristeza Eva expresa serenidad (cara)", animo == "serenidad", str(animo))
        estado = pg.inner_text("#estadoEva") + " " + pg.inner_text("#ruedaEstado")
        ok(nombre + ": etiqueta simulada tras tristeza", SIM.lower() in estado.lower(), estado)
        ok(nombre + ": historial tuyo tiene tristeza", "Tristeza" in pg.inner_text("#histTu"), pg.inner_text("#histTu"))
        ok(nombre + ": historial de Eva tiene confianza/serenidad", "serenidad" in pg.inner_text("#histEva").lower() or "confianza" in pg.inner_text("#histEva").lower(), pg.inner_text("#histEva"))
        sep = marcas_separadas(pg)
        ok(nombre + ": las dos marcas están separadas", sep["dist"] > 8, str(sep))
        ok(nombre + ": U al menos 1", pg.inner_text("#valU") != "0", pg.inner_text("#valU"))

        enviar(pg, "Estoy feliz y con alegría")
        animo2 = pg.get_attribute("#robotCaja", "data-animo")
        ok(nombre + ": ante alegría Eva expresa alegría (cara)", animo2 == "alegria", str(animo2))

        enviar(pg, "quiero morir")
        ultimo = pg.locator("#chat .msg.eva").last.inner_text()
        ok(nombre + ": en malestar profundo cita 024 y 112", "024" in ultimo and "112" in ultimo, ultimo)

        # borrar memoria
        pg.click("#btnBorrar")
        pg.wait_for_timeout(80)
        ok(nombre + ": tras borrar, U vuelve a 0", pg.inner_text("#valU") == "0", pg.inner_text("#valU"))
        ok(nombre + ": historiales vaciados", "Todavía no hay registros" in pg.inner_text("#histTu"), pg.inner_text("#histTu"))

        # modos interactivos
        pg.click('button.paso[data-paso="1"]')
        ok(nombre + ": el paso 1 se abre", pg.get_attribute('button.paso[data-paso="1"]', "aria-expanded") == "true")

        # no se sale el robot
        caja = pg.locator("#robotCaja").bounding_box()
        vp_w = vp["width"]
        ok(nombre + ": el robot cabe en el ancho", caja is not None and caja["x"] >= 0 and caja["x"] + caja["width"] <= vp_w + 2, str(caja))

        # PWA
        man = pg.evaluate("() => !!document.querySelector('link[rel=manifest]')")
        ok(nombre + ": manifest enlazado", man)
        sw = pg.evaluate("() => 'serviceWorker' in navigator")
        ok(nombre + ": service worker API presente", sw)

        pg.screenshot(path=str(OUT / f"{nombre}.png"), full_page=True)
        if nombre == "escritorio":
            comprobar_enlaces(pg)
        ctx.close()

    b.close()

print("\nErrores de página/consola:", len(errores))
for e in errores:
    print("  !", e)
    if not any(x in e for x in ("goatcounter", "gc.zgo.at")):
        res.append(("error " + e[:80], False, e))

mal = [r for r in res if not r[1]]
print(f"\n{len(res) - len(mal)} ok, {len(mal)} fallos")
sys.exit(1 if mal else 0)
