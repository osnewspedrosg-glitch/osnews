# Pregunta a Grok · OSNews

App web gratuita para que cada persona pregunte a Grok **con su propia cuenta** de Grok o de X.

Dirección prevista: https://osnewspedrosg-glitch.github.io/osnews/pregunta-a-grok/

## Qué hace

- MAY te da la bienvenida y te explica el funcionamiento.
- Escribes o dictas la pregunta (reconocimiento de voz del navegador, si está disponible).
- Puedes usar una ayuda de tema (noticias, ciencia, cocina, tecnología, salud general, ayuda con apps) para formular mejor.
- **Preguntar en Grok** abre `https://grok.com/?q=` con la pregunta codificada (ese parámetro es el que honra grok.com) y copia el texto al portapapeles por si no se rellena.
- **Abrir app Grok** usa un intent de Android hacia la app oficial (`ai.x.grok`) y, si no está, cae en `https://x.com/i/grok`. En otros aparatos abre Grok en la web.
- **Preguntar a @grok en X** abre el borrador de X con el texto `@grok` y tu pregunta. Lo publicas tú, si quieres.
- Historial local de **tus** preguntas (exportar o borrar). Esta app **nunca** muestra ni guarda respuestas de Grok, porque no las recibe.
- Cuentas locales en el aparato (máximo 12, PIN opcional), como en GirlAI: exportar, importar o borrar.
- Ocho idiomas: español, inglés, francés, alemán, portugués, italiano, árabe y chino.
- Contador anónimo GoatCounter (`osnews-may`) de visitas y de uso, sin cookies ni el texto de la pregunta.
- Línea de ayuda 024 y 112. Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.

## Qué no hace

- No usa la API de Grok, ni claves, ni servidor, ni tiene coste para OSNews.
- No inventa ni enseña respuestas de Grok.
- No publica en X por ti.
- El dictado depende del navegador y del permiso del micrófono.

## Pruebas

```bash
node pregunta-a-grok/pruebas/cuentas.test.cjs
node pregunta-a-grok/pruebas/urls.test.cjs
# Con un servidor estático en la raíz del sitio, por ejemplo el puerto 8770:
/workspace/.pwvenv/bin/python pregunta-a-grok/pruebas/navegador.py http://127.0.0.1:8770/
```

Las pruebas del navegador cortan GoatCounter para no inflar las cifras.
