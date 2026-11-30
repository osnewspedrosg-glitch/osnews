# Oley · Especial Inteligencia

Bot y cuenta de usuario que se anticipa a lo que vas a pedir y lo guarda en una recámara de 6 disparos, como las balas de un revólver. El núcleo de predicción está escrito en TRINA, el lenguaje del chip ternario de Pedro.

Idea de Oley y de la recámara: Pedro Sánchez Gómez. El nombre Oley también es suyo. En la app aparece una vez: «Ol&e (se pronuncia oley)».

App web estática (sin servidor, sin claves, sin coste). Todo se calcula y se guarda en el navegador.

## Privacidad

«Tu conversación es solo entre tú y Oley: se guarda en tu dispositivo, nadie más la lee.»

El historial, las notas y el PIN viven en `localStorage` de este aparato. No hay cuenta en la red. El contador anónimo de GoatCounter (`osnews-may`) solo anota que alguien abrió o usó la app (`oley-uso-chat`, `oley-uso-disparo`); nunca envía el texto de la conversación.

Borrar el historial es opcional: Oley no borra nada por su cuenta. Si lo haces, se vacía la recámara y Oley vuelve a aprender desde cero. No se borra la cuenta, el PIN, las notas ni los recordatorios.

## Qué hace

- Cuenta local: nombre y PIN opcional; varias cuentas por aparato; borrar mis datos.
- Recámara de 6: n-gramas/Markov de peticiones e intenciones, franja horaria y recencia. TRINA puntúa y etiqueta con `segun signo(...)` (+1 seguro / 0 dudoso / −1 descartado). Tocar una recámara la dispara; la respuesta ya está calculada (la hora se refresca al disparar).
- Tiene en cuenta las conversaciones anteriores de esa cuenta (también tras recargar). Panel «Lo que recuerdo de ti».
- Habilidades libres: hora y fecha (Europe/Madrid), calculadora, conversor de unidades (sin monedas), notas y recordatorios locales, ejecutar TRINA, enlace a ChipTriDigital PSG0672. Si no sabe, lo dice: no inventa hechos.
- Aciertos honestos: cuenta si lo que pediste ya estaba en las 6 recámaras (mismo texto o misma habilidad).

## Archivos

- `nucleo/recamara.trina`: el programa TRINA de la recámara (también va embebido en `prediccion.js`).
- `trina.js`, `chip.js`: intérprete de TRINA (el mismo de ChipTriDigital).
- `prediccion.js`, `habilidades.js`, `memoria.js`, `cuenta.js`, `app.js`: predicción, habilidades, recuerdo, cuentas e interfaz.
- `pruebas/`: `oley.test.js` (`node pruebas/oley.test.js`) y `navegador.py` (Chromium sin pantalla + capturas).

## Probar desde una dirección (para Grok u otra IA)

Los parámetros siembran un historial (solo si esa cuenta aún no tenía), calculan la recámara y pueden atender una petición. El resultado queda en «Resultado en texto» y en `window.OLEY_RESULTADO`:

- `?historial=Hola|Qué hora es|Calcula 12 * 8`
- `?historial=Hola|Qué hora es|Hola&pide=Qué hora es`
- `?pide=Ayuda`
- `?historial=Hola|Qué hora es&pide=Qué hora es&formato=texto`
- `?cuenta=Grok` (cuenta local de prueba, sin PIN; se crea si no existe)

Con `formato=texto` se ve solo el resultado. El historial sembrado no cuenta como acierto.

## Contadores

GoatCounter `osnews-may`: visita automática al cargar; eventos `oley-uso-chat` y `oley-uso-disparo` (uno por carga de página, sin texto). Los números visibles salen de `https://osnews-may.goatcounter.com/counter/<ruta>.json`. Si falla, o fuera de la web pública, ponen «No disponible». Si la ruta aún no tiene cuentas, pone 0. Los usos de este aparato se guardan solo en localStorage.

## Límites

Es un prototipo de predicción, no una súper IA. No busca en internet, no convierte monedas y no avisa de los recordatorios si cierras la página. La predicción solo vale para lo que has pedido en esta cuenta, en este aparato.

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok
