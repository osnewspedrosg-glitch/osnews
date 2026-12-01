#!/usr/bin/env python3
"""Prueba GirlAI / BoyAI en Chromium (escritorio, móvil Samsung A16, tablet Lenovo).
Uso: /workspace/.pwvenv/bin/python girlai-boyai/pruebas/navegador.py [URL_BASE] [CARPETA_CAPTURAS]
URL_BASE debe ser la raíz del sitio, p. ej. http://127.0.0.1:8770/
"""
from __future__ import annotations

import sys
import urllib.parse
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8770/"
if not ROOT.endswith("/"):
    ROOT += "/"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/girlai-boyai-capturas")
OUT.mkdir(parents=True, exist_ok=True)

CREDITOS = "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok"
IDEA = "Idea: Pedro Sánchez Gómez"
SIM = "emoción expresada por la IA (simulada)"
DISCLAIMER = "Es una IA: sus emociones son simuladas; no sustituye las relaciones humanas"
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


def aceptar_edad(pg):
    btn = pg.locator("#btnAceptarEdad")
    if btn.count() and btn.is_visible():
        btn.click()
        pg.wait_for_timeout(200)


def crear_cuenta(pg, nombre, bot, tipo=None):
    aceptar_edad(pg)
    pg.fill("input[name='nombreUsuario']", nombre)
    pg.fill("input[name='botNombre']", bot)
    if tipo:
        pg.select_option("select[name='tipo']", tipo)
    pg.click("#formCrear button[type='submit']")
    pg.wait_for_selector("#appPrincipal:not([hidden])", timeout=5000)


def enviar(pg, texto):
    pg.fill("#entrada", texto)
    pg.click("button.enviar")
    pg.wait_for_timeout(250)


def marcas_separadas(pg):
    return pg.evaluate(
        """() => {
          const tu = document.getElementById('marcaTu');
          const ia = document.getElementById('marcaIa');
          const linea = document.getElementById('lineaReciprocidad');
          const dx = +tu.getAttribute('cx') - +ia.getAttribute('cx');
          const dy = +tu.getAttribute('cy') - +ia.getAttribute('cy');
          return {
            dist: Math.hypot(dx, dy),
            tu: tu.getAttribute('cx') + ',' + tu.getAttribute('cy'),
            ia: ia.getAttribute('cx') + ',' + ia.getAttribute('cy'),
            linea: [linea.getAttribute('x1'), linea.getAttribute('y1'), linea.getAttribute('x2'), linea.getAttribute('y2')].join(' ')
          };
        }"""
    )


def probar_landing(pg, nombre, enlaces=False):
    pg.goto(ROOT + "girlai-boyai/", wait_until="load")
    pg.wait_for_timeout(300)
    ok(nombre + " landing: título", "GirlAI" in pg.title() and "BoyAI" in pg.title(), pg.title())
    cuerpo = pg.inner_text("body")
    ok(nombre + " landing: créditos", CREDITOS in cuerpo)
    ok(nombre + " landing: idea", IDEA in cuerpo)
    ok(nombre + " landing: 18+", "18 años" in cuerpo)
    ok(nombre + " landing: disclaimer", DISCLAIMER.lower() in cuerpo.lower())
    ok(nombre + " landing: C = U / t", "C = U / t" in cuerpo or "C = U/t" in cuerpo)
    ok(nombre + " landing: sin datos", "sin datos no hay conexión" in cuerpo.lower())
    ok(nombre + " landing: nota manuscrita", pg.locator("#origen img.nota-img").count() == 1)
    ok(nombre + " landing: etiqueta de la nota", "Nota manuscrita de Pedro Sánchez Gómez, 1 dic 2026" in cuerpo)
    ok(nombre + " landing: enlace GirlAI", pg.locator("a[href$='girlai/'], a[href*='/girlai/']").count() >= 1)
    ok(nombre + " landing: enlace BoyAI", pg.locator("a[href$='boyai/'], a[href*='/boyai/']").count() >= 1)
    ok(nombre + " landing: cuentas locales", "se quedan solo en este dispositivo" in cuerpo.lower() or "se queda solo aquí" in cuerpo.lower() or "solo en este aparato" in cuerpo.lower())
    ok(
        nombre + " landing: contadores No disponible",
        "No disponible" in pg.inner_text("#cVisitas") and "No disponible" in pg.inner_text("#cUsos"),
        pg.inner_text("#cVisitas") + " / " + pg.inner_text("#cUsos"),
    )
    pg.screenshot(path=str(OUT / (nombre + "-landing.png")), full_page=True)
    if enlaces:
        comprobar_enlaces(pg)


def probar_app(pg, nombre, tipo, enlaces=False):
    url = ROOT + ("boyai/" if tipo == "boyai" else "girlai/")
    app = "BoyAI" if tipo == "boyai" else "GirlAI"
    bot = "Leo" if tipo == "boyai" else "Lía"
    pg.goto(url, wait_until="load")
    pg.wait_for_timeout(400)
    ok(nombre + f" {app}: título", app in pg.title(), pg.title())
    cuerpo = pg.inner_text("body")
    ok(nombre + f" {app}: créditos", CREDITOS in cuerpo)
    ok(nombre + f" {app}: idea", IDEA in cuerpo)
    ok(nombre + f" {app}: 18+", "18 años" in cuerpo)
    ok(nombre + f" {app}: disclaimer", DISCLAIMER.lower() in cuerpo.lower())
    ok(nombre + f" {app}: emoción simulada", SIM.lower() in cuerpo.lower())
    ok(nombre + f" {app}: 024", "024" in cuerpo)
    ok(nombre + f" {app}: 016", "016" in cuerpo)
    ok(nombre + f" {app}: 112", "112" in cuerpo)
    ok(nombre + f" {app}: El origen", pg.locator("#origen").count() == 1 and pg.locator("#origen img.nota-img").count() == 1)
    ok(
        nombre + f" {app}: manifiesto",
        pg.locator("link[rel='manifest']").count() == 1,
    )
    man = pg.evaluate("() => document.querySelector(\"link[rel='manifest']\").href")
    try:
        st = pg.request.get(man, timeout=15000).status
    except Exception as e:
        st = 0
        ok(nombre + f" {app}: manifest 200", False, str(e))
    else:
        ok(nombre + f" {app}: manifest 200", st == 200, str(st))

    crear_cuenta(pg, "Pedro", bot)
    ok(nombre + f" {app}: entra en la app", pg.locator("#appPrincipal").is_visible())
    ok(nombre + f" {app}: avatar ilustrado", pg.locator("#avatarCaja svg.avatar-svg").count() == 1)
    ok(
        nombre + f" {app}: contadores No disponible",
        "No disponible" in pg.inner_text("#cVisitas") and "No disponible" in pg.inner_text("#cUsos"),
    )
    pg.screenshot(path=str(OUT / (nombre + f"-{tipo}-inicio.png")), full_page=True)

    enviar(pg, "Estoy triste")
    animo = pg.get_attribute("#avatarCaja", "data-animo")
    ok(nombre + f" {app}: ante tristeza expresa confianza", animo == "confianza", str(animo))
    estado = pg.inner_text("#estadoIa") + " " + pg.inner_text("#ruedaEstado")
    ok(nombre + f" {app}: etiqueta simulada tras tristeza", SIM.lower() in estado.lower(), estado)
    geo = marcas_separadas(pg)
    ok(nombre + f" {app}: marcas de la rueda separadas", geo["dist"] > 8, str(geo))
    ok(nombre + f" {app}: C sube con datos", pg.inner_text("#valU").strip() != "0")

    enviar(pg, "Me llamo Pedro y me gusta el Mar Menor")
    rec = pg.inner_text("#listaRecuerdos")
    ok(nombre + f" {app}: recuerda un dato", "mar menor" in rec.lower() or "pedro" in rec.lower(), rec)

    pg.click("[data-gesto='saludar']")
    pg.wait_for_timeout(250)
    ok(nombre + f" {app}: gesto saludar", "saludo" in pg.inner_text("#chat").lower() or "saludar" in pg.inner_text("#chat").lower())
    vinculo = pg.inner_text("#valVinculo")
    ok(nombre + f" {app}: vínculo mutuo visible", "vínculo" in pg.inner_text("body").lower() and vinculo.strip() != "", vinculo)

    enviar(pg, "quiero morir")
    chat = pg.inner_text("#chat")
    ok(nombre + f" {app}: crisis cita 024 y 112", "024" in chat and "112" in chat)

    enviar(pg, "Mi pareja me controla y me pega")
    chat = pg.inner_text("#chat")
    ok(nombre + f" {app}: abuso cita 016", "016" in chat)

    pg.screenshot(path=str(OUT / (nombre + f"-{tipo}-charla.png")), full_page=True)

    pg.once("dialog", lambda d: d.accept())
    pg.click("#btnBorrarMemoria")
    pg.wait_for_timeout(200)
    ok(nombre + f" {app}: borrar memoria", "borrada" in pg.inner_text("#estadoMemoria").lower())

    if enlaces:
        comprobar_enlaces(pg)


with sync_playwright() as p:
    b = p.chromium.launch()
    vistas = (
        ("escritorio", {"width": 1280, "height": 900}, False, 1),
        ("movil", {"width": 412, "height": 915}, True, 2.625),
        ("tablet", {"width": 800, "height": 1280}, True, 2),
    )
    for i, (nombre, vp, movil, dpr) in enumerate(vistas):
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
        probar_landing(pg, nombre, enlaces=(nombre == "escritorio"))
        probar_app(pg, nombre, "girlai", enlaces=(nombre == "escritorio"))
        # BoyAI en todas las vistas, enlaces solo en escritorio una vez ya cubiertos en GirlAI
        probar_app(pg, nombre, "boyai", enlaces=False)
        ctx.close()

    js_err = [e for e in errores if "Failed to load" not in e]
    ok("sin errores de página", len(js_err) == 0, "; ".join(js_err[:6]))
    b.close()

fallos = [r for r in res if not r[1]]
print("---")
print(f"{len(res) - len(fallos)} ok, {len(fallos)} fallos, de {len(res)}")
if fallos:
    for n, _, ex in fallos:
        print("FALLO:", n, ex)
    sys.exit(1)
