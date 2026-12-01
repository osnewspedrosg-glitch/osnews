# Aníbal web · navegador OSNews con MAY

Versión web de Aníbal 2.0: <https://osnewspedrosg-glitch.github.io/osnews/anibal-web/>

- Barra de direcciones y búsqueda con DuckDuckGo (por defecto), Google, Bing, Brave, Wikipedia, noticias y Traducir. Por seguridad, casi ninguna web se deja abrir dentro de otra página (X-Frame-Options), así que cada resultado se abre en una pestaña nueva del navegador.
- Bot MAY por texto o voz (Web Speech API) en 8 idiomas (es, en, fr, de, pt, it, ar, zh). Usa las mismas tablas y textos que la APK (`apk-data.js`, generado desde el código Java de la APK).
- Resumir y preguntar sobre un texto pegado. El resumen es automático (extractivo, con frases copiadas) y no hay IA; si no lo encuentra, lo dice.
- Grok con la cuenta del usuario: `grok.com/?q=` y la pregunta copiada. Enlace para Grok: `…/anibal-web/?q=orden&lang=es` abre la página con la orden ya escrita.
- ¿Es fiable? (Maldita, Newtral, EFE Verifica, AFP Factual, sin veredicto propio), comparar fuentes en las 8 ediciones de Google Noticias, traducir y compartir en OSNews (borrador en X).
- Agenda inteligente, ofertas sin afiliados, guardián del gasto, modo concentración (solo dentro de Aníbal web), ayuda 024/112 y MAY noticias (enlaces a Google Noticias, porque una página web no puede leer su RSS).
- Cuentas locales en `localStorage` (máximo 12, PIN opcional con SHA-256 y sal, exportar, importar y borrar).
- Contador anónimo GoatCounter `osnews-may` (visita + uso `/osnews/anibal-web/uso`).

Pruebas: `node --test anibal-web/logic.test.mjs` y `python3 tests/anibal-web-browser.py` (bloquea GoatCounter).

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.
