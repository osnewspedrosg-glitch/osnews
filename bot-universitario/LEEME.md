# Bot Universitario Técnico OSNews

Prototipo web gratuito: eliges una profesión (Programación, Electrónica, Diseño, Inteligencia artificial o Biogenética), preguntas, y el bot responde con una explicación breve original y el enlace real al material universitario abierto. Si no encaja ningún tema, lo dice y sugiere lo más cercano.

App estática (sin servidor, sin claves, sin coste). Todo se calcula en el navegador.

## Profesiones y temas

Además de las tres profesiones que pidió Pedro al inicio (Programación, Electrónica y Diseño), el prototipo incluye Inteligencia artificial (para situar Ol&e y el texto sobre el tope de la electrónica) y Biogenética (biotecnología y genética), que Pedro pidió después.

En la base hay solo material comprobado (curl, HTTP 200), de MIT OpenCourseWare, OCW de la UPM (EN ABIERTO), TU Delft OCW, el informe CS2023 de ACM/IEEE-CS/AAAI, el plan oficial de Ingeniería Electrónica de Comunicaciones de la UPM, los portales UPV OCW, UNED Abierta e ÍEDRA, y fichas educativas de instituciones públicas de EE. UU. (NHGRI, MedlinePlus Genetics de la NLM/NIH y, en terapia génica, una página educativa de la FDA).

OpenLearn (The Open University) se dejó fuera: al comprobar las URLs, el servidor respondía 403 (Cloudflare), no 200.

No se inventan asignaturas concretas de la UPV o de la UNED cuando no se ha podido abrir una ficha de curso con HTTP 200.

La sección de Biogenética es solo informativa: no es un consejo médico ni un diagnóstico. El aviso aparece al elegir esa profesión y también en cada respuesta. Hay 18 temas universitarios (ADN, genética mendeliana, CRISPR, PCR, secuenciación, bioinformática, genética de poblaciones, epigenética, terapia génica, bioética, y otros afines). El Curso cero de Fundamentos de Biología para Psicólogos de UNED Abierta se cita solo como refuerzo de biología básica (incluye nucleótidos y ácidos nucleicos), no como un curso de genética.

## Proyectos de Pedro (aparte, no son material universitario)

Van etiquetados con claridad:

- **TRINA**, su lenguaje ternario (`segun signo`), comprobable en ChipTriDigital.
- **ChipTriDigital PSG0672**, simulador didáctico del chip ternario (no es un chip físico).
- **Diseño físico del chip 3D ternario**: sándwich de pisos, dibujo original de la celda, versión limpia y esquema del cubo 3×3×3. Las imágenes están en `img/` y salen de `/workspace/osnews/chip-ternario/`.
- **El tope de la electrónica y la inteligencia del software**: diálogo literal de Pedro y Eva del 30 de noviembre de 2026 (hora de Madrid), y la frase de Pedro «Quien no tiene cerebro necesita una IA…». Enlace de prueba: `chiptridigital-psg0672/?entrada=Hola%20Grok&modo=texto`.
- **Ol&e**, IA predictiva escrita en TRINA.
- **Introducir un fallo genético en una higuera para producir hortalizas** (subtítulo: Higuera Multifruto OSNews – idea de Pedro Sánchez Gómez; en Biogenética): concepto imaginado de Pedro — no existe hoy. La imagen está en `img/higuera-multifruto-osnews.jpg`. Incluye el diálogo completo de Pedro y Eva del 1 de diciembre de 2026 (02:00–02:15, hora de Madrid), con las frases de Pedro tal como las escribió. El texto distingue lo real (injerto entre parientes cercanos; en un injerto el ADN no se mezcla) de la ciencia ficción, y cita pares de cromosomas solo cuando hay una fuente abierta comprobada: higuera 13 pares, 2n=26 (corregido tras verificar; no 14 pares ni un recuento de genes no comprobado); tomate 12; berenjena 12; pepino 7. En la ficha: «Síguelos en X» con las cuentas oficiales @NASA y @ETSIAUPCT (esta última, de la ETSIA de la UPCT, enlazada en agronomos.upct.es).

## Contadores

GoatCounter `osnews-may`: visita automática al cargar; evento `bot-universitario-uso-consulta` (uno por uso, sin el texto de la pregunta). Los números visibles salen de `https://osnews-may.goatcounter.com/counter/<ruta>.json`. Si falla, o fuera de la web pública, ponen «No disponible». Si la ruta aún no tiene cuentas, pone 0. Los usos de este aparato se guardan solo en localStorage.

## Probar desde una dirección

- `?profesion=programacion&q=Python`
- `?profesion=electronica&q=chip%203D`
- `?profesion=ia&q=tope%20de%20la%20electronica`
- `?profesion=diseno&q=ergonomia`
- `?profesion=biogenetica&q=CRISPR`
- `?profesion=biogenetica&q=higuera`

El resultado queda también en `window.BOT_UNI_RESULTADO`.

## Pruebas

- `node pruebas/conocimientos.test.js`
- `python3 pruebas/verificar-enlaces.py`
- `/workspace/.pwvenv/bin/python pruebas/navegador.py` (Chromium sin pantalla; hay que servir la carpeta del repo).

En el pie: «Sígueme en X: [@awy6969awy](https://x.com/awy6969awy)».

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok
