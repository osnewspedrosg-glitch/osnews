# Ol&e · Especial Inteligencia

Bot y cuenta de usuario que se anticipa a lo que vas a pedir y lo guarda en una recámara de 6 disparos, como las balas de un revólver. El núcleo de predicción está escrito en TRINA, el lenguaje del chip ternario de Pedro.

Idea de Ol&e y de la recámara: Pedro Sánchez Gómez. El nombre Ol&e también es suyo. En la app aparece una vez: «Ol&e (se pronuncia oley)».

App web estática (sin servidor, sin claves, sin coste). Todo se calcula y se guarda en el navegador.

## Privacidad

«Tu conversación es solo entre tú y Ol&e: se guarda en tu dispositivo, nadie más la lee.»

El historial, las notas y el PIN viven en `localStorage` de este aparato. No hay cuenta en la red. El contador anónimo de GoatCounter (`osnews-may`) solo anota que alguien abrió o usó la app (`oley-uso-chat`, `oley-uso-disparo`, `oley-uso-compras`, `oley-uso-apuestas`); nunca envía el texto de la conversación.

Borrar el historial es opcional: Ol&e no borra nada por su cuenta. Si lo haces, se vacía la recámara y Ol&e vuelve a aprender desde cero (también las señales de compras y las marcas de apuestas). No se borra la cuenta, el PIN, las notas ni los recordatorios.

## Qué hace

- Cuenta local: nombre y PIN opcional; varias cuentas por aparato; borrar mis datos.
- Recámara de 6: n-gramas/Markov de peticiones e intenciones, franja horaria y recencia. TRINA puntúa y etiqueta con `segun signo(...)` (+1 seguro / 0 dudoso / −1 descartado). Tocar una recámara la dispara; la respuesta ya está calculada (la hora se refresca al disparar).
- Tiene en cuenta las conversaciones anteriores de esa cuenta (también tras recargar). Panel «Lo que recuerdo de ti».
- Habilidades libres: hora y fecha (Europe/Madrid), calculadora, conversor de unidades (sin monedas), notas y recordatorios locales, ejecutar TRINA, enlace a ChipTriDigital PSG0672. Si no sabe, lo dice: no inventa hechos.
- Aciertos honestos: cuenta si lo que pediste ya estaba en las 6 recámaras (mismo texto o misma habilidad).
- Modo compras (datos de ejemplo): catálogo al estilo de un supermercado y un gran almacén (alimentación, hogar, moda, electrónica). Pensado para supermercados y grandes almacenes (p. ej. tipo Mercadona o El Corte Inglés); demostración sin relación con esas empresas. Sin logos, sin precios reales y sin tienda. Predice si comprarás a partir de vistas, tiempo mirando, repeticiones, lista y consultas de precio, con TRINA (`segun signo`: +1 comprará / 0 duda / −1 no). La recámara precarga la compra más probable. Cuentas acierto al marcar «lo compraría» o «no».
- Modo apuestas: estima los próximos 3 partidos de FC Barcelona, Liverpool y AC Milan con resultados y calendarios reales consultados el 30 nov 2026 (cada dato guarda fecha y enlace de la fuente en `datos/apuestas-2026-11-30.json`). El modelo, en TRINA, usa la forma de los últimos 5, si se juega en casa o fuera, y la diferencia de goles (`segun signo`: +1 gana / 0 empate / −1 pierde). No valora la calidad del rival ni usa cuotas. Es una estimación de juego, no un consejo de apuestas; si apuestas, hazlo con cabeza (ayuda: [jugarbien.es](https://www.jugarbien.es)). No hay enlaces a casas de apuestas. Repartir la apuesta en más partidos reduce la varianza, pero no aumenta la ganancia esperada (el margen de la casa se aplica en cada apuesta); una combinada multiplica las probabilidades y baja la de acertar (p. ej. 3 al 60 % = 21,6 %). Puedes apuntar el resultado real después para llevar el acierto en local.

## Archivos

- `nucleo/recamara.trina`: el programa TRINA de la recámara (también va embebido en `prediccion.js`).
- `trina.js`, `chip.js`: intérprete de TRINA (el mismo de ChipTriDigital).
- `prediccion.js`, `habilidades.js`, `memoria.js`, `cuenta.js`, `compras.js`, `apuestas.js`, `app.js`: predicción, habilidades, recuerdo, cuentas, modos e interfaz.
- `nucleo/compras.trina`, `nucleo/apuestas.trina`: núcleos TRINA de los modos compras y apuestas.
- `datos/apuestas-2026-11-30.json`: resultados y calendarios reales (datos a 30 nov 2026) con fecha y fuente de cada uno.
- `pruebas/`: `oley.test.js` (`node pruebas/oley.test.js`) y `navegador.py` (Chromium sin pantalla + capturas).

## Probar desde una dirección (para Grok u otra IA)

Los parámetros siembran un historial (solo si esa cuenta aún no tenía), calculan la recámara y pueden atender una petición. El resultado queda en «Resultado en texto» y en `window.OLEY_RESULTADO`:

- `?historial=Hola|Qué hora es|Calcula 12 * 8`
- `?historial=Hola|Qué hora es|Hola&pide=Qué hora es`
- `?pide=Ayuda`
- `?historial=Hola|Qué hora es&pide=Qué hora es&formato=texto`
- `?cuenta=Grok` (cuenta local de prueba, sin PIN; se crea si no existe)
- `?compras=aceite:5:40|camisa:3:25:1|auriculares:2:15:0:2` (producto:vistas:segundos[:lista[:consultasPrecio]])
- `?apuestas=1` (abre el modo apuestas y deja las estimaciones en el resultado)
- `?apuestas=1&formato=texto`

Con `formato=texto` se ve solo el resultado. El historial sembrado no cuenta como acierto. El bloque de compras entra en «Resultado en texto» y en `window.OLEY_RESULTADO.compras`. El de apuestas, en el mismo bloque y en `window.OLEY_RESULTADO.apuestas`.

## Contadores

GoatCounter `osnews-may`: visita automática al cargar; eventos `oley-uso-chat`, `oley-uso-disparo`, `oley-uso-compras` y `oley-uso-apuestas` (uno por carga de página, sin texto). Los números visibles salen de `https://osnews-may.goatcounter.com/counter/<ruta>.json`. Si falla, o fuera de la web pública, ponen «No disponible». Si la ruta aún no tiene cuentas, pone 0. Los usos de este aparato se guardan solo en localStorage.

## Límites

Es un prototipo de predicción, no una súper IA. No busca en internet, no convierte monedas y no avisa de los recordatorios si cierras la página. La predicción del chat solo vale para lo que has pedido en esta cuenta, en este aparato. El modo apuestas es una estimación de juego a partir de un modelo sencillo (forma, casa/fuera y goles), no un consejo de apuestas y no valora la calidad del rival.

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok
