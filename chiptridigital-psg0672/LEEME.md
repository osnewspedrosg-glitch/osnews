# ChipTriDigital PSG0672

Simulador web del chip ternario de Pedro: «el bot hace de chip: metes data y sale data».
App web estática (sin servidor, sin claves, sin coste). Todo se calcula en el navegador.

## Qué hace
Texto o número → Código Ternario Pedro (trytes de 6 trits, polos N/0/S) → pared de entrada del cubo 3×3×3
y piso grabado (ROM + parejas de triodos) → ascensor (entrada / salida / todos) → rodaja central que gira
90° como un Rubik (pasar, negar, siguiente, anterior) → impulsos de corriente alterna con ruido opcional →
decodificación suave con la celda de Pedro (+1 directo, 0 mantener, −1 IA logarítmica con LLR) →
pared de salida → data de salida. Botones «Ejecutar todo» y «Paso a paso» (8 pasos).
Corrector de la pared de salida (30 nov 2026, idea de Pedro Sánchez Gómez): compara cada palabra con un diccionario
(`diccionario.js`: 30.000 palabras en español y 6.000 en inglés de FrequencyWords, Hermit Dave, licencia MIT, más nombres)
y con las palabras de la entrada; si no existe, la cambia por la válida más cercana en trits, pesando la duda (LLR) de cada trit,
primero solo letras dudosas. Puede elegir una palabra válida pero equivocada. Se apaga con la casilla o `&corrector=0`.
Pestaña TRINA: el lenguaje de Pedro, con sus 5 ejemplos.

## Archivos
- `chip.js`: núcleo, port fiel de `simulador.py` (incluye un Mersenne Twister igual que `random.Random` de Python, para que el ruido con semilla dé exactamente lo mismo).
- `trina.js`: intérprete de TRINA, port de `lenguaje/trina.py`.
- `ejemplos/`, `ejemplos.js`: los 5 programas de ejemplo.
- `app.js`, `index.html`, `style.css`, `icon.svg`, `manifest.webmanifest`: la interfaz.
- `pruebas/`: `referencia_python.py` (genera `referencia.json` con el simulador Python), `comparar.test.js` (`node pruebas/comparar.test.js`), `navegador.py` (Chromium sin pantalla + capturas).

## Probar desde una dirección (para Grok u otra IA)
Los parámetros ejecutan el chip solo y dejan el resultado en texto en «Resultado en texto» (`#resultado`, y `window.CHIP_RESULTADO`):
- `?entrada=Hola%20Grok&modo=texto`
- `?entrada=Hola%20Eva,%20soy%20Pedro%20de%20Los%20Nietos&ruido=0.8` (bruto y corregida; `&corrector=0` lo apaga)
- `?entrada=2026&modo=numero&ruido=0.8`
- `?entrada=pedro&celda=0,1&giro=1&ascensor=todos&onda=fase`
- `?ejemplo=3` (TRINA, ejemplos 1 a 5)
- `?trina=<programa codificado>&datos=0.9%20-0.4`
- `&formato=texto` para ver solo el resultado.
Necesita un navegador que ejecute JavaScript: quien solo descargue el HTML no verá el resultado.

## Contadores
GoatCounter `osnews-may`: visita automática al cargar; eventos `chiptridigital-uso-chip` y `chiptridigital-uso-trina`
(uno por carga de página). Los números visibles salen de `https://osnews-may.goatcounter.com/counter/<ruta>.json`;
si falla, o fuera de la web pública, ponen «No disponible». Los usos de este aparato se guardan solo en localStorage.

## Límites
Es un modelo didáctico, no un chip real: ciclos y saltos son unidades del modelo. Máximo 400 caracteres por viaje;
números de ±5.230.176.601 (21 trits). Sin corrección de errores: con ruido fuerte salen letras cambiadas.

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok
