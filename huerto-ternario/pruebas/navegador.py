#!/usr/bin/env python3
"""Prueba Huerto Ternario en Chromium (escritorio, móvil Samsung A16, tablet Lenovo).
Uso: /workspace/.pwvenv/bin/python huerto-ternario/pruebas/navegador.py [URL_BASE] [CARPETA_CAPTURAS]
"""
from __future__ import annotations

import sys
import urllib.parse
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8768/huerto-ternario/"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/huerto-ternario-capturas")
OUT.mkdir(parents=True, exist_ok=True)

CREDITOS = "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok"
IDEA = "Idea de Eva · Secretaria (IA de OSNews), creada por iniciativa propia"
AVISO = "Simulación con umbrales orientativos"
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


def decidir(pg, humedad, cultivo, lluvia=""):
    pg.fill("#humedadNum", str(humedad))
    pg.dispatch_event("#humedadNum", "change")
    pg.select_option("#cultivo", cultivo)
    pg.fill("#lluvia", "" if lluvia == "" else str(lluvia))
    pg.wait_for_timeout(80)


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
            status = 0
            fallos_enlace.append(f"{href} ({e})")
            ok("enlace 200: " + href, False, str(e))
            continue
        bien = 200 <= status < 400
        # exigimos 200 exacto según el encargo
        bien = status == 200
        if not bien:
            fallos_enlace.append(f"{href} ({status})")
        ok("enlace 200: " + href, bien, str(status))


with sync_playwright() as p:
    b = p.chromium.launch()
    vistas = (
        ("escritorio", {"width": 1280, "height": 900}, False, 1),
        # Samsung Galaxy A16 (aprox. CSS 412×915, 6,7 pulgadas)
        ("movil", {"width": 412, "height": 915}, True, 2.625),
        # Lenovo tablet habitual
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

        ok(nombre + ": título", pg.title() == "Huerto Ternario · OSNews", pg.title())
        cuerpo = pg.inner_text("body")
        ok(nombre + ": créditos", CREDITOS in cuerpo)
        ok(nombre + ": idea de Eva", IDEA in cuerpo)
        ok(nombre + ": aviso de simulación", AVISO in cuerpo or "umbrales orientativos" in cuerpo)
        ok(nombre + ": código TRINA visible", "segun signo(humedad - humedo):" in cuerpo)
        ok(nombre + ": ChipTriDigital enlazado", "ChipTriDigital" in cuerpo)
        ok(nombre + ": Bot Universitario enlazado", "Bot Universitario" in cuerpo)
        ok(nombre + ": Ley 3/2020 citada", "Ley 3/2020" in cuerpo)
        ok(nombre + ": sensor capacitivo y ESP32", "sensor capacitivo" in cuerpo and "ESP32" in cuerpo)
        ok(nombre + ": sin precios", "€" not in cuerpo and "euro" not in cuerpo.lower())
        ok(nombre + ": gratis / sin claves", "sin claves" in cuerpo.lower() or "Gratis, sin claves" in cuerpo)
        ok(
            nombre + ": contadores locales No disponible",
            "No disponible" in pg.inner_text("#cVisitas") and "No disponible" in pg.inner_text("#cUsos"),
            pg.inner_text("#cVisitas") + " / " + pg.inner_text("#cUsos"),
        )

        decidir(pg, 20, "tomate")
        ok(nombre + ": 20 % tomate es +1 regar", pg.inner_text("#tritGrande") == "+1" and "Regar" in pg.inner_text("#accionGrande"), pg.inner_text("#cajaTrit"))

        decidir(pg, 55, "tomate")
        ok(nombre + ": 55 % tomate es 0 esperar", pg.inner_text("#tritGrande") == "0" and "Esperar" in pg.inner_text("#accionGrande"), pg.inner_text("#cajaTrit"))

        decidir(pg, 80, "tomate")
        ok(nombre + ": 80 % tomate es −1 cortar", pg.inner_text("#tritGrande") == "−1" and "Cortar" in pg.inner_text("#accionGrande"), pg.inner_text("#cajaTrit"))

        decidir(pg, 55, "tomate", 15)
        ok(nombre + ": 55 % y 15 mm es esperar", pg.inner_text("#tritGrande") == "0", pg.inner_text("#cajaTrit"))

        # historial
        pg.evaluate("() => localStorage.removeItem('huerto-ternario-historial-v1')")
        decidir(pg, 20, "tomate")
        pg.click("#btnAnotar")
        decidir(pg, 55, "tomate")
        pg.click("#btnAnotar")
        decidir(pg, 80, "tomate")
        pg.click("#btnAnotar")
        hist = pg.inner_text("#historial").strip()
        ok(nombre + ": historial +1 0 −1", hist == "+1 0 −1", hist)

        # deslizador
        pg.fill("#humedadNum", "40")
        pg.dispatch_event("#humedadNum", "change")
        ok(nombre + ": el número y el valor visible coinciden", pg.inner_text("#humedadVal") == "40")

        # no se sale el trit grande
        caja = pg.locator("#cajaTrit").bounding_box()
        vp_w = vp["width"]
        ok(nombre + ": decisión cabe en el ancho", caja is not None and caja["x"] >= 0 and caja["x"] + caja["width"] <= vp_w + 1, str(caja))

        pg.screenshot(path=str(OUT / f"{nombre}.png"), full_page=True)
        if nombre == "escritorio":
            comprobar_enlaces(pg)
        ctx.close()

    # Tarjeta 1200×675 para X
    ctx = b.new_context(viewport={"width": 1200, "height": 675}, device_scale_factor=1, locale="es-ES")
    pg = ctx.new_page()
    card_url = urllib.parse.urljoin(BASE if BASE.endswith("/") else BASE + "/", "card.html")
    pg.goto(card_url, wait_until="load")
    pg.wait_for_selector("#card")
    caja = pg.locator("#card")
    box = caja.bounding_box()
    ok("tarjeta 1200×675", box is not None and abs(box["width"] - 1200) < 1 and abs(box["height"] - 675) < 1, str(box))
    dest = Path("/workspace/osnews-huerto-repo/huerto-ternario/img/huerto-ternario-x.png")
    dest.parent.mkdir(parents=True, exist_ok=True)
    caja.screenshot(path=str(dest))
    copia = Path("/workspace/huerto-ternario-x-1200x675.png")
    caja.screenshot(path=str(copia))
    ok("imagen de X escrita", dest.is_file() and dest.stat().st_size > 1000, str(dest.stat().st_size if dest.is_file() else 0))
    ctx.close()
    b.close()

print("\nErrores de página/consola:", len(errores))
for e in errores:
    print("  !", e)
    # los de GoatCounter ya se abortan; cualquier pageerror es fallo
    if not any(x in e for x in ("goatcounter", "gc.zgo.at")):
        res.append(("error " + e[:80], False, e))

mal = [r for r in res if not r[1]]
print(f"\n{len(res) - len(mal)} ok, {len(mal)} fallos")
sys.exit(1 if mal else 0)
