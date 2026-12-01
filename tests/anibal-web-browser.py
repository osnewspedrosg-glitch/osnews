#!/usr/bin/env python3
"""Browser smoke test for Aníbal web. GoatCounter is blocked so no visit or usage is counted.
Usage: python3 tests/anibal-web-browser.py [base_url]   (default: a local server of this repo)."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BLOCK = ("goatcounter.com", "gc.zgo.at")


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format, *args):
        pass


def main():
    base = sys.argv[1] if len(sys.argv) > 1 else None
    server = None
    if not base:
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = "http://127.0.0.1:%d/anibal-web/" % server.server_address[1]
    errors, blocked, popups = [], [], []
    shots = Path(sys.argv[2]) if len(sys.argv) > 2 else None
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", args=["--no-sandbox", "--disable-dev-shm-usage"])
        for name, vp in (("mobile", {"width": 390, "height": 844}), ("desktop", {"width": 1280, "height": 900})):
            ctx = browser.new_context(viewport=vp, locale="es-ES")
            ctx.route("**/*", lambda r: (blocked.append(r.request.url), r.abort()) if any(b in r.request.url for b in BLOCK) else r.continue_())
            page = ctx.new_page()
            page.on("pageerror", lambda e: errors.append("pageerror: %s" % e))
            page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" and "ERR_FAILED" not in m.text and "goatcounter" not in m.text and "zgo.at" not in m.text else None)
            ctx.on("page", lambda pg: popups.append(pg))
            page.goto(base, wait_until="domcontentloaded")
            page.wait_for_selector("#log .msg.bot")
            def check(cond, what):
                if not cond:
                    errors.append(name + ": " + what)
            check("Aníbal web" in page.title(), "title")
            check(page.locator("#engines button").count() >= 7, "engine buttons")
            check(page.locator("#tiles a").count() >= 14, "OSNews tiles")
            check("Pedro Sánchez Gómez" in page.inner_text("#credit"), "credit")
            # bot: agenda
            page.fill("#may-q", "apunta el cumple de mi madre el 12 de marzo")
            page.click("#may-send")
            page.wait_for_timeout(300)
            check("regalos para una madre" in page.inner_text("#log"), "agenda gift search")
            # bot: wish
            page.fill("#may-q", "quiero comprarme un portátil por menos de 600 €")
            page.click("#may-send")
            page.wait_for_timeout(300)
            check("portátil" in page.inner_text("#cards-body"), "wish card")
            # bot: search opens a new tab
            page.fill("#may-q", "busca precio de la luz")
            with ctx.expect_page(timeout=8000) as info:
                page.click("#may-send")
            pop = info.value
            try:
                pop.wait_for_url("**duckduckgo.com/**", timeout=15000, wait_until="commit")
            except Exception:
                pass
            check("duckduckgo.com" in pop.url, "search opens new tab (%s)" % pop.url)
            for pg in list(popups):
                pg.close()
            # paste-text summary
            page.fill("#text", "El Ayuntamiento de Cartagena aprobó ayer un plan para proteger el Mar Menor. El plan incluye 12 millones de euros para filtros verdes. La oposición criticó que llega tarde y pidió más controles. Los filtros verdes se instalarán en la rambla del Albujón antes de 2027.")
            page.click("#b-sum")
            check("Resumen automático" in page.inner_text("#text-out"), "summary")
            # language switch to Arabic → RTL
            page.select_option("#lang", "ar")
            check(page.evaluate("document.documentElement.dir") == "rtl", "arabic rtl")
            page.select_option("#lang", "es")
            # ?q= link for Grok
            page.goto(base + "?q=noticias&lang=es", wait_until="domcontentloaded")
            page.wait_for_timeout(500)
            check("Google Noticias" in page.inner_text("#log"), "?q=noticias")
            # distress → help dialog with 024
            page.fill("#may-q", "no quiero vivir")
            page.click("#may-send")
            page.wait_for_timeout(300)
            check(page.locator("#dlg[open]").count() == 1 and "024" in page.inner_text("#dlg"), "help 024 dialog")
            if shots:
                page.keyboard.press("Escape")
                page.goto(base, wait_until="domcontentloaded")
                page.wait_for_timeout(600)
                page.screenshot(path=str(shots / ("anibal-web-%s.png" % name)), full_page=False)
            ctx.close()
        browser.close()
    if server:
        server.shutdown()
    print("blocked counter requests:", len(blocked))
    if errors:
        print("FAIL\n" + "\n".join(errors))
        sys.exit(1)
    print("OK anibal-web browser smoke test")


if __name__ == "__main__":
    main()
