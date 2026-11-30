#!/usr/bin/env python3
"""Prueba ChipTriDigital PSG0672 en Chromium sin pantalla y saca capturas.
Uso: /workspace/.pwvenv/bin/python pruebas/navegador.py [URL_BASE] [CARPETA_CAPTURAS]"""
import sys, os, json, urllib.parse
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/chiptridigital-psg0672/"
OUT = sys.argv[2] if len(sys.argv) > 2 else "/workspace/osnews/chip-ternario/app/capturas"
os.makedirs(OUT, exist_ok=True)
EJ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ejemplos")
ESPERADO = open("/workspace/osnews/chip-ternario/lenguaje/salida-ejemplos.txt", encoding="utf-8").read() if os.path.exists("/workspace/osnews/chip-ternario/lenguaje/salida-ejemplos.txt") else ""
res, errores = [], []
def ok(nombre, cond, extra=""):
    res.append((nombre, bool(cond), extra)); print(("✓ " if cond else "✗ ") + nombre + (" — " + extra if extra else ""))
def esperado_ejemplo(f):
    bloques = ESPERADO.split("=== ejemplos/")
    for b in bloques:
        if b.startswith(f):
            return b.split("\n", 1)[1].rstrip("\n")
with sync_playwright() as p:
    b = p.chromium.launch()
    for nombre, vp, movil in (("escritorio", {"width": 1280, "height": 900}, False), ("movil", {"width": 393, "height": 851}, True), ("tablet", {"width": 800, "height": 1280}, True)):
        ctx = b.new_context(viewport=vp, device_scale_factor=2 if movil else 1, is_mobile=movil, has_touch=movil, locale="es-ES")
        ctx.route("**/gc.zgo.at/**", lambda r: r.abort())          # las pruebas no cuentan como visitas
        ctx.route("**/goatcounter.com/count*", lambda r: r.abort())
        pg = ctx.new_page()
        pg.on("pageerror", lambda e, n=nombre: errores.append(n + ": " + str(e)))
        pg.on("console", lambda m, n=nombre: errores.append(n + " consola: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        pg.on("response", lambda r, n=nombre: errores.append(n + " HTTP %d %s" % (r.status, r.url)) if r.status >= 400 and "goatcounter" not in r.url else None)
        pg.goto(BASE, wait_until="load")
        ok(nombre + ": título", pg.title() == "ChipTriDigital PSG0672", pg.title())
        ok(nombre + ": cabecera", pg.inner_text("h1") == "ChipTriDigital PSG0672")
        ok(nombre + ": créditos", "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok" in pg.inner_text("footer"))
        pg.screenshot(path=f"{OUT}/{nombre}-1-inicio.png", full_page=False)
        # paso a paso
        pg.fill("#entrada", "Hola Grok")
        for i in range(3):
            pg.click("#btnPaso")
        ok(nombre + ": paso a paso llega al paso 3", "Paso 3 de 9" in pg.inner_text("#estadoPaso"))
        pg.wait_for_timeout(900)
        pg.locator("#svgCubo").scroll_into_view_if_needed()
        pg.screenshot(path=f"{OUT}/{nombre}-2-paso-a-paso.png", full_page=False)
        for i in range(6):
            pg.click("#btnPaso")
        pg.wait_for_timeout(300)
        ok(nombre + ": paso a paso termina", "SALIDA: Hola Grok" in pg.inner_text("#resultado"))
        # ejecutar todo con ruido
        pg.click("#rapidos button:nth-child(2)")
        pg.eval_on_selector("#ruido", "e => { e.value = 0.8; e.dispatchEvent(new Event('input')); }")
        pg.click("#btnTodo")
        pg.wait_for_timeout(4800)
        t = pg.inner_text("#resultado")
        ok(nombre + ": ruido 0.8 = Python (5 errores)", "ERRORES: 5 de 198 trits" in t and "SALIDA EN BRUTO: aola Hva, s?y Ped?o de Los Nieto?" in t)
        ok(nombre + ": corrector recupera la frase (5 arreglos)", "SALIDA CORREGIDA: Hola Eva, soy Pedro de Los Nietos" in t and "5 palabras arregladas de 7" in t)
        ok(nombre + ": CHIP_RESULTADO trae bruto y corregida", pg.evaluate("CHIP_RESULTADO.salida_bruta === 'aola Hva, s?y Ped?o de Los Nieto?' && CHIP_RESULTADO.salida_corregida === 'Hola Eva, soy Pedro de Los Nietos' && CHIP_RESULTADO.corrector.arreglos === 5"))
        ok(nombre + ": etapa del corrector con palabras resaltadas", pg.locator("mark.arreglada").count() == 5 and "Idea del corrector de salida: Pedro Sánchez Gómez" in pg.inner_text("#etapas"))
        pg.locator(".etapa").nth(7).scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{nombre}-7-corrector.png", full_page=False)
        pg.uncheck("#corrector"); pg.click("#btnTodo"); pg.wait_for_timeout(4800)
        t2 = pg.inner_text("#resultado")
        ok(nombre + ": corrector apagado deja la salida en bruto", "CORRECTOR DE SALIDA: apagado" in t2 and "SALIDA: aola Hva" in t2)
        pg.check("#corrector")
        pg.locator(".etapa").nth(4).scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{nombre}-3-onda-ruido.png", full_page=False)
        pg.locator(".etapa").nth(5).scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{nombre}-4-celda-pedro.png", full_page=False)
        pg.screenshot(path=f"{OUT}/{nombre}-5-pagina-completa.png", full_page=True)
        # número
        pg.click("#segModo button[data-v=numero]"); pg.fill("#entrada", "2026")
        pg.eval_on_selector("#ruido", "e => { e.value = 0; e.dispatchEvent(new Event('input')); }")
        pg.click("#btnTodo"); pg.wait_for_timeout(4800)
        ok(nombre + ": número 2026 sale 2026", "SALIDA: 2026" in pg.inner_text("#resultado"))
        # girar rodaja y celda negar
        pg.click("#segModo button[data-v=texto]"); pg.fill("#entrada", "pedro"); pg.select_option("#celda", "0,1")
        pg.click("#btnTodo"); pg.wait_for_timeout(4800)
        ok(nombre + ": bloque negar da PEDRO", "SALIDA: PEDRO" in pg.inner_text("#resultado"))
        pg.click("#btnGirar"); pg.wait_for_timeout(900)
        pg.click("#btnTodo"); pg.wait_for_timeout(4800)
        t = pg.inner_text("#resultado")
        ok(nombre + ": tras girar 90° cambia el bloque", "giro rodaja: 90°" in t and "SALIDA: PEDRO" not in t, t.split("SALIDA: ")[-1].split("\n")[0])
        # TRINA
        pg.click("#tabTrina")
        for i in range(5):
            pg.click(f"#ejemplosTrina button:nth-child({i+1})"); pg.click("#btnTrina"); pg.wait_for_timeout(150)
            f = sorted(os.listdir(EJ))[i]
            got = pg.inner_text("#salidaTrina").rstrip("\n")
            ok(f"{nombre}: TRINA {f} = Python", got == esperado_ejemplo(f), "" if got == esperado_ejemplo(f) else got[:120])
        pg.click("#ejemplosTrina button:nth-child(3)"); pg.click("#btnTrina")
        pg.screenshot(path=f"{OUT}/{nombre}-6-trina.png", full_page=False)
        pg.click("#tabAcerca"); pg.wait_for_timeout(100)
        ok(nombre + ": Cambios 30 nov 2026 en Acerca de", "30 nov 2026 · Corrector de la pared de salida" in pg.inner_text("#panelAcerca") and "Idea del corrector de salida: Pedro Sánchez Gómez" in pg.inner_text("#panelAcerca"))
        ok(nombre + ": párrafo de TRINA en Cambios", "TRINA, el lenguaje del chip" in pg.inner_text("#panelAcerca") and "segun signo(x):" in pg.inner_text("#panelAcerca"))
        pg.click("a[data-ir=panelTrina]"); pg.wait_for_timeout(150)
        ok(nombre + ": enlace lleva a la pestaña TRINA", pg.is_visible("#panelTrina") and not pg.is_visible("#panelAcerca"))
        pg.click("#tabAcerca"); pg.wait_for_timeout(100)
        ok(nombre + ": línea de la Rueda en Acerca de", "La idea del +1, 0 y −1 nace de la Rueda de emociones · La Huertecica, creada por Eva y Pedro." in pg.inner_text("#panelAcerca"))
        ok(nombre + ": contadores ('No disponible' en local, número en la web pública)", (pg.inner_text("#cVisitas") == "No disponible") if "github.io" not in BASE else pg.inner_text("#cVisitas").replace(".", "").isdigit(), pg.inner_text("#cVisitas") + " / " + pg.inner_text("#cUsos"))
        if movil:
            sw = pg.evaluate("document.documentElement.scrollWidth"); ok(nombre + ": sin desbordamiento horizontal", sw <= vp["width"] + 1, str(sw))
            pg.click("#tabChip")
            h = pg.evaluate("Math.min(...[...document.querySelectorAll('#btnTodo,#btnPaso,#btnReset,.pestanas button')].map(b=>b.getBoundingClientRect().height))")
            ok(nombre + ": botones grandes (≥48 px)", h >= 48, str(h))
        ctx.close()
    # parámetros de dirección
    ctx = b.new_context(viewport={"width": 1280, "height": 900}); ctx.route("**/gc.zgo.at/**", lambda r: r.abort()); pg = ctx.new_page()
    pg.on("pageerror", lambda e: errores.append("url: " + str(e)))
    casos = [("?entrada=Hola%20Grok&modo=texto", "SALIDA: Hola Grok"), ("?entrada=2026&modo=numero&ruido=0", "SALIDA: 2026"),
             ("?entrada=pedro&celda=0,1", "SALIDA: PEDRO"), ("?ejemplo=3", "12! = 479001600"),
             ("?trina=" + urllib.parse.quote('salida("hola " + ternario(29))'), "hola +0+-"),
             ("?trina=" + urllib.parse.quote("celda c(d):\n segun signo(ia_log(d, 0.3)):\n  +1 -> salida(\"+1\")\n   0 -> mantener()\n  -1 -> salida(\"-1\")\n fin\nfin\nmientras hay_entrada() hacer\n c(entrada())\nfin\nsalida(mantenidos())") + "&datos=0.9%20-0.8%200.1", "+1\n-1\n1"),
             ("?entrada=Hola%20Grok&formato=texto", "IDENTICO EN BRUTO: sí"),
             ("?entrada=Hola%20Eva,%20soy%20Pedro%20de%20Los%20Nietos&ruido=0.8", "SALIDA CORREGIDA: Hola Eva, soy Pedro de Los Nietos"),
             ("?entrada=Hola%20Eva,%20soy%20Pedro%20de%20Los%20Nietos&ruido=0.8&corrector=0", "SALIDA: aola Hva, s?y Ped?o de Los Nieto?")]
    for q, esp in casos:
        pg.goto(BASE + q, wait_until="load"); pg.wait_for_function("document.querySelector('#resultado').dataset.estado !== 'vacio'", timeout=5000)
        t = pg.inner_text("#resultado"); ok("URL " + urllib.parse.unquote(q)[:60].replace("\n", "⏎"), esp in t, "" if esp in t else t[:200])
    pg.goto(BASE + "?entrada=Hola%20Eva,%20soy%20Pedro%20de%20Los%20Nietos&ruido=0.8&formato=texto"); pg.wait_for_timeout(500)
    pg.screenshot(path=f"{OUT}/url-formato-texto.png")
    ctx.close(); b.close()
ok("sin errores de JavaScript", not errores, "; ".join(errores[:5]))
mal = [r for r in res if not r[1]]
print("TOTAL navegador: %d correctas, %d fallos" % (len(res) - len(mal), len(mal)))
json.dump([{"prueba": r[0], "ok": r[1], "detalle": r[2]} for r in res], open(os.path.join(OUT, "resultado-pruebas-navegador.json"), "w"), ensure_ascii=False, indent=1)
sys.exit(1 if mal else 0)
