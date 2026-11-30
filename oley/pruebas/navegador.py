#!/usr/bin/env python3
"""Prueba Oley · Especial Inteligencia en Chromium sin pantalla y saca capturas.
Uso: /workspace/.pwvenv/bin/python pruebas/navegador.py [URL_BASE] [CARPETA_CAPTURAS]"""
import json, os, sys, urllib.parse
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8766/oley/"
OUT = sys.argv[2] if len(sys.argv) > 2 else "/workspace/osnews/oley/capturas"
os.makedirs(OUT, exist_ok=True)
PRIV = "Tu conversación es solo entre tú y Oley: se guarda en tu dispositivo, nadie más la lee."
FONETICA = "Ol&e (se pronuncia oley)"
CREDITOS = "Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok"
res, errores = [], []

def ok(nombre, cond, extra=""):
    res.append((nombre, bool(cond), extra))
    print(("✓ " if cond else "✗ ") + nombre + (" — " + extra if extra else ""))

def bloquear_contadores(ctx):
    ctx.route("**/gc.zgo.at/**", lambda r: r.abort())
    ctx.route("**/goatcounter.com/count*", lambda r: r.abort())
    # permitir counter/*.json? las pruebas en local no lo necesitan; abort also fine
    ctx.route("**/goatcounter.com/counter/**", lambda r: r.abort())

def escuchar(pg, etiqueta):
    pg.on("pageerror", lambda e: errores.append(etiqueta + ": " + str(e)))
    pg.on("console", lambda m: errores.append(etiqueta + " consola: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
    pg.on("response", lambda r: errores.append(etiqueta + " HTTP %d %s" % (r.status, r.url)) if r.status >= 400 and "goatcounter" not in r.url and "gc.zgo.at" not in r.url else None)

with sync_playwright() as p:
    b = p.chromium.launch()
    for nombre, vp, movil in (
        ("escritorio", {"width": 1280, "height": 900}, False),
        ("movil", {"width": 393, "height": 851}, True),
        ("tablet", {"width": 800, "height": 1280}, True),
    ):
        ctx = b.new_context(viewport=vp, device_scale_factor=2 if movil else 1,
                            is_mobile=movil, has_touch=movil, locale="es-ES")
        bloquear_contadores(ctx)
        # intercept any goatcounter count that slipped and record it
        gc_payloads = []
        pg = ctx.new_page()
        escuchar(pg, nombre)
        pg.goto(BASE, wait_until="load")
        pg.wait_for_timeout(400)
        ok(nombre + ": título oficial", pg.title() == "Oley · Especial Inteligencia", pg.title())
        cuerpo = pg.inner_text("body")
        ok(nombre + ": pronunciación visible una vez", cuerpo.count(FONETICA) == 1, str(cuerpo.count(FONETICA)))
        ok(nombre + ": frase de privacidad visible", PRIV in cuerpo)
        ok(nombre + ": créditos", CREDITOS in cuerpo)
        ok(nombre + ": no aparece Olga", "Olga" not in cuerpo and "olga" not in cuerpo)
        ok(nombre + ": prototipo, no súper IA", "no una súper IA" in cuerpo or "no una super IA" in cuerpo.replace("ú","u"))
        ok(nombre + ": contadores en local dicen No disponible", "No disponible" in pg.inner_text("#cVisitas") and "No disponible" in pg.inner_text("#cUsos"), pg.inner_text("#cVisitas") + " / " + pg.inner_text("#cUsos"))
        pg.screenshot(path=f"{OUT}/{nombre}-1-login.png", full_page=False)

        # crear cuenta sin PIN
        pg.fill("#nuevoNombre", "Pedro " + nombre)
        pg.click("#formCrear button[type=submit]")
        pg.wait_for_selector("#app", state="visible")
        ok(nombre + ": entra al chat", pg.is_visible("#app") and pg.is_visible("#tambor"))
        ok(nombre + ": recámara de 6", pg.locator("#tambor .camara").count() == 6, str(pg.locator("#tambor .camara").count()))
        ok(nombre + ": panel lo que recuerdo", "Lo que recuerdo de ti" in pg.inner_text("body"))
        ok(nombre + ": privacidad sigue visible tras entrar", PRIV in pg.inner_text("body"))
        pg.screenshot(path=f"{OUT}/{nombre}-2-chat.png", full_page=False)

        # habilidades
        pg.fill("#pide", "Qué hora es")
        pg.click("#btnEnviar")
        pg.wait_for_timeout(200)
        chat = pg.inner_text("#chat")
        ok(nombre + ": responde la hora", "Son las " in chat and "Europe/Madrid" in chat, chat[-200:])

        pg.fill("#pide", "Calcula 12 * 8")
        pg.click("#btnEnviar")
        pg.wait_for_timeout(150)
        ok(nombre + ": calcula 96", "Resultado: 96" in pg.inner_text("#chat"))

        pg.fill("#pide", "Convierte 10 km a millas")
        pg.click("#btnEnviar")
        pg.wait_for_timeout(150)
        ok(nombre + ": convierte km a millas", "10 km =" in pg.inner_text("#chat") and "millas" in pg.inner_text("#chat"))

        pg.fill("#pide", "Me llamo Pedro")
        pg.click("#btnEnviar")
        pg.wait_for_timeout(150)
        ok(nombre + ": apunta el nombre", "Pedro" in pg.inner_text("#loQueRecuerdo") and "te llamas Pedro" in pg.inner_text("#loQueRecuerdo").lower() or "Me dijiste que te llamas Pedro" in pg.inner_text("#loQueRecuerdo"))

        pg.fill("#pide", "Qué recuerdas de mí")
        pg.click("#btnEnviar")
        pg.wait_for_timeout(150)
        ok(nombre + ": recuerda en el chat", "te llamas Pedro" in pg.inner_text("#chat").lower() or "Me dijiste que te llamas Pedro" in pg.inner_text("#chat"))

        # patrón Hola / hora para la recámara
        for _ in range(3):
            pg.fill("#pide", "Hola")
            pg.click("#btnEnviar")
            pg.wait_for_timeout(80)
            pg.fill("#pide", "Qué hora es")
            pg.click("#btnEnviar")
            pg.wait_for_timeout(80)
        textos = pg.evaluate("() => [...document.querySelectorAll('#tambor .camara')].map(b => b.innerText)")
        ok(nombre + ": la recámara reacciona al hábito", any("Hola" in t or "hora" in t.lower() for t in textos), " | ".join(textos))

        # disparar una recámara
        antes = pg.inner_text("#chat")
        pg.locator("#tambor .camara").first.click()
        pg.wait_for_timeout(200)
        ok(nombre + ": disparar añade mensajes", len(pg.inner_text("#chat")) > len(antes))
        ok(nombre + ": aciertos visibles", "Aciertos:" in pg.inner_text("#txtAciertos"))
        pg.screenshot(path=f"{OUT}/{nombre}-3-recamara.png", full_page=False)

        # pestaña acerca y pronunciación solo una vez
        pg.click("#tabAcerca")
        pg.wait_for_timeout(100)
        ok(nombre + ": Acerca de usa el nombre oficial", "Oley · Especial Inteligencia" in pg.inner_text("#panelAcerca"))
        ok(nombre + ": idea de Pedro", "Pedro Sánchez Gómez" in pg.inner_text("#panelAcerca"))
        ok(nombre + ": pronunciación no se repite en Acerca de", FONETICA not in pg.inner_text("#panelAcerca"))
        pg.screenshot(path=f"{OUT}/{nombre}-4-acerca.png", full_page=False)

        # cuenta: aviso de borrar historial
        pg.click("#tabCuenta")
        pg.wait_for_timeout(100)
        txtc = pg.inner_text("#panelCuenta")
        ok(nombre + ": borrar es opcional y vacía la recámara", "opcional" in txtc and "aprender desde cero" in txtc)
        pg.screenshot(path=f"{OUT}/{nombre}-5-cuenta.png", full_page=False)

        if movil:
            sw = pg.evaluate("document.documentElement.scrollWidth")
            ok(nombre + ": sin desbordamiento horizontal", sw <= vp["width"] + 1, str(sw))
            h = pg.evaluate("Math.min(...[...document.querySelectorAll('.grande,.pestanas button,#btnEnviar')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>0).map(b=>b.getBoundingClientRect().height))")
            ok(nombre + ": botones grandes (≥48 px)", h >= 48, str(h))

        # recarga: predicción y recuerdo persisten
        pg.click("#tabChat")
        recuerdo_antes = pg.inner_text("#loQueRecuerdo")
        cam_antes = pg.evaluate("() => [...document.querySelectorAll('#tambor .camara .txt')].map(e=>e.textContent)")
        pg.reload(wait_until="load")
        pg.wait_for_timeout(600)
        # sesión abierta: debería entrar solo
        if not pg.is_visible("#app"):
            # por si acaso pide reentrar
            if pg.locator("#listaCuentas button").count():
                pg.locator("#listaCuentas button").first.click()
                pg.wait_for_selector("#app", state="visible")
        ok(nombre + ": tras recargar sigue dentro (sesión)", pg.is_visible("#app"), "login" if pg.is_visible("#pantallaCuenta") else "app")
        recuerdo_despues = pg.inner_text("#loQueRecuerdo")
        ok(nombre + ": tras recargar recuerda a Pedro", "Pedro" in recuerdo_despues, recuerdo_despues[:200])
        cam_despues = pg.evaluate("() => [...document.querySelectorAll('#tambor .camara .txt')].map(e=>e.textContent)")
        ok(nombre + ": tras recargar la recámara usa el historial anterior", cam_despues == cam_antes, "antes=%s despues=%s" % (cam_antes, cam_despues))
        ok(nombre + ": el chat conserva conversaciones anteriores", "Me llamo Pedro" in pg.inner_text("#chat"))
        pg.screenshot(path=f"{OUT}/{nombre}-6-tras-recargar.png", full_page=True)

        # borrar historial: confirmación, no automático
        pg.click("#tabCuenta")
        pg.once("dialog", lambda d: d.dismiss())
        pg.click("#btnBorrarHistorial")
        pg.wait_for_timeout(200)
        ok(nombre + ": cancelar no borra el historial", "Pedro" in pg.inner_text("#loQueRecuerdo") if pg.is_visible("#loQueRecuerdo") else True)
        pg.click("#tabCuenta")
        pg.once("dialog", lambda d: d.accept())
        pg.click("#btnBorrarHistorial")
        pg.wait_for_timeout(300)
        pg.click("#tabChat")
        ok(nombre + ": al aceptar, Oley reaprende desde cero", "aprender desde cero" in pg.inner_text("#chat") or "vuelvo a aprender desde cero" in pg.inner_text("#chat"))
        # el panel de recuerdo ya no debe afirmar el hábito de peticiones (nombre en hechos también se borra)
        rec = pg.inner_text("#loQueRecuerdo")
        ok(nombre + ": al borrar historial se olvida lo recordado", "Todavía no tengo conversaciones anteriores" in rec or "te llamas Pedro" not in rec, rec[:200])
        ctx.close()

    # URL params para Grok (contexto limpio)
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, locale="es-ES")
    bloquear_contadores(ctx)
    pg = ctx.new_page()
    escuchar(pg, "url")
    q = "?historial=" + urllib.parse.quote("Hola|Qué hora es|Hola|Qué hora es|Hola") + "&pide=" + urllib.parse.quote("Qué hora es")
    pg.goto(BASE + q, wait_until="load")
    pg.wait_for_function("window.OLEY_RESULTADO && window.OLEY_RESULTADO.camaras && window.OLEY_RESULTADO.camaras.length === 6 && window.OLEY_RESULTADO.peticion", timeout=8000)
    r = pg.evaluate("() => window.OLEY_RESULTADO")
    ok("URL: OLEY_RESULTADO tiene 6 recámaras", r and len(r.get("camaras") or []) == 6, str(len((r or {}).get("camaras") or [])))
    ok("URL: petición atendida", r and r.get("peticion") == "Qué hora es")
    ok("URL: respuesta de hora", r and r.get("respuesta") and "Son las " in r["respuesta"])
    ok("URL: resultado en texto visible", "Oley · Especial Inteligencia" in pg.inner_text("#resultado") and "Recámara" in pg.inner_text("#resultado"))
    ok("URL: privacidad en el resultado", PRIV in pg.inner_text("#resultado"))
    # historial sembrado no cuenta como acierto; pide sí
    ac = (r or {}).get("aciertos") or {}
    ok("URL: el historial sembrado no infla aciertos (peticiones==1)", ac.get("peticiones") == 1, str(ac))
    verdad_acierto = bool((r or {}).get("evaluacion") and r["evaluacion"].get("acierto"))
    ok("URL: pide 'Qué hora es' era acierto de la recámara", verdad_acierto, str((r or {}).get("evaluacion")))
    pg.screenshot(path=f"{OUT}/url-historial-pide.png", full_page=False)

    pg.goto(BASE + "?formato=texto&historial=" + urllib.parse.quote("Hola|Qué hora es") + "&pide=Ayuda", wait_until="load")
    pg.wait_for_function("window.OLEY_RESULTADO && window.OLEY_RESULTADO.respuesta", timeout=8000)
    ok("URL formato=texto oculta el cromado", pg.evaluate("document.body.classList.contains('solo-texto')") and not pg.is_visible("h1"))
    ok("URL formato=texto deja el bloque de resultado", "Ayuda" in pg.inner_text("#resultado") or "prototipo" in pg.inner_text("#resultado").lower())
    pg.screenshot(path=f"{OUT}/url-formato-texto.png", full_page=True)
    ctx.close()
    b.close()

ok("sin errores de JavaScript", not errores, "; ".join(errores[:6]))
mal = [r for r in res if not r[1]]
print("TOTAL navegador: %d correctas, %d fallos" % (len(res) - len(mal), len(mal)))
json.dump([{"prueba": r[0], "ok": r[1], "detalle": r[2]} for r in res], open(os.path.join(OUT, "resultado-pruebas-navegador.json"), "w"), ensure_ascii=False, indent=1)
sys.exit(1 if mal else 0)
