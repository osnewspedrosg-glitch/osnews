# Aníbal · navegador OSNews (Android)

Navegador completo con la WebView del sistema y el bot MAY. La página de inicio es [Aníbal](https://osnewspedrosg-glitch.github.io/osnews/anibal/).

- Barra de direcciones: URL o búsqueda en DuckDuckGo
- Atrás, adelante, recargar e inicio
- Descargas con DownloadManager; `tel:`, `mailto:` e `intent:` se abren en el sistema
- JavaScript y almacenamiento DOM activados
- Novedades 1.2:
  - «Compartir en X»: abre el post oficial de X (`x.com/intent/post`) con el título y el enlace de la página; publica quien lo use. Si no está la app de X, se abre la web de X dentro de Aníbal
  - «Grok»: abre la app de Grok si está instalada o grok.com dentro de Aníbal, con la cuenta de cada usuario. Sin claves ni costes
  - Aníbal aparece como navegador en «Abrir con» para enlaces http/https (también x.com y twitter.com) y acepta enlaces o textos compartidos (ACTION_SEND text/plain)
  - Modo oscuro: según el sistema, claro u oscuro (botón «Tema»), guardado en el móvil. Las páginas de OSNews siguen el tema de Aníbal
  - Marcadores («☆ Marcar», «Marcadores», mantener pulsado para quitar) e historial («Historial», «Borrar historial»), guardados solo en el almacenamiento privado de la app; no se envían a ningún sitio y no hay copia en la nube (`allowBackup=false`)
- Novedades 1.3:
  - Los enlaces de YouTube y de las páginas oficiales de Proton VPN, Psiphon y Tor Browser se abren en la app del sistema o en un navegador externo, no dentro de Aníbal
  - En la página de inicio, sección «Vídeos OSNews» con copias propias en un reproductor HTML5; sección «VPN · acceso libre a la información» (solo enlaces oficiales, con aviso legal; Aníbal no instala ninguna VPN); y sección «TikTok y Facebook» con enlaces públicos a cuentas oficiales de medios, que se abren fuera de Aníbal
- Novedades 2.0 (navegador completo, todo en el dispositivo, sin servidores ni claves):
  - Pestañas con selector, sesión restaurada, incógnito (sin historial ni caché; las cookies las comparte el motor del sistema mientras la app está abierta)
  - Barra de direcciones con URL o búsqueda; buscador en Ajustes: DuckDuckGo (por defecto), Google, Bing o Brave. Barra de motores: DuckDuckGo, Google, Bing, Brave, Wikipedia, noticias y «Traducir página» (translate.google)
  - Atrás, adelante, recargar/parar, barra de progreso, marcadores, historial, descargas (DownloadManager), buscar en la página, versión de escritorio, zoom, compartir, abrir en otra app, subir archivos, vídeo a pantalla completa
  - Bloqueo de anuncios y rastreadores con una lista libre (`assets/blocklist.txt`)
  - Bot MAY en un panel en cada pestaña, por texto o voz: abre y busca webs, resume la página (resumen automático extractivo, etiquetado), responde con frases copiadas de la página, gestiona pestañas y marcadores, y pasa a Grok con la cuenta del usuario. Si no sabe algo, lo dice. Cuentas locales del bot (hasta 12) con PIN opcional (hash SHA-256 con sal), exportar e importar sin PIN, y borrar
  - 8 idiomas (es, en, fr, de, pt, it, ar, zh) con selector y detección del idioma del móvil; voz y lectura en voz alta por idioma
  - «¿Es fiable?»: búsquedas en Maldita, Newtral, EFE Verifica y AFP Factual; Aníbal no da veredictos
  - Agenda inteligente: «apunta el cumple de mi madre el 12 de marzo»; unos días antes, tarjeta en la página de inicio con búsqueda de regalos. Calendario del móvil opcional (READ_CALENDAR, desactivado por defecto, solo lectura en memoria). Añadir al calendario del móvil solo con confirmación (Intent INSERT). Si una página muestra fechas futuras, MAY ofrece guardarlas
  - Buscar ofertas: «quiero comprarme un portátil por menos de 600 €» crea un deseo local; cada pestaña nueva muestra enlaces de búsqueda rotativos (Google Shopping, idealo, PcComponentes, Amazon, MediaMarkt… según idioma) hasta «ya está». Sin afiliados; Aníbal nunca compra
  - MAY noticias (titulares de Google Noticias con fuente y enlace, leídos en voz alta), lectura fácil, comparar fuentes en 8 idiomas, «Compartir en OSNews» (borrador de post en X), Guardián del gasto (pregunta en páginas de pago, días hasta el 25, presupuesto mensual local), modo concentración y ayuda (024 y 112) ante palabras de angustia
  - Accesos OSNews: TV World, debates, Canal Cocina (búsqueda de @Osnewsmaygrok en X), YouTube OSNews y OSNews World, X @Osnewsmaygrok, Eva Robot, GirlAI/BoyAI, Bot Universitario, Ol&e y ChipTriDigital
  - Contador anónimo de uso (GoatCounter osnews-may, una vez al día por acción, desactivable en Ajustes)
- Sin anuncios ni rastreadores
- Permisos: INTERNET, READ_CALENDAR (opcional, se pide solo si se activa) y, solo en Android 8 o anterior, almacenamiento para descargas

Paquete: `com.osnews.anibal` · minSdk 24 · versión 2.0

La APK firmada se publica en [Releases](https://github.com/osnewspedrosg-glitch/osnews/releases/tag/anibal-v2.0) cuando Pedro la apruebe. El almacén de claves no está en este repositorio. `./build.sh test` ejecuta las comprobaciones Java de la lógica sin Android (buscadores, bloqueo, resumen y respuestas, órdenes del bot en 8 idiomas, agenda, ofertas, concentración, guardián, ayuda, noticias e idiomas).

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.
