# Eva · Robot humanoide de compañía (versión solo software)

App estática, gratuita y sin claves. Eva es el software y el cerebro de un robot humanoide de compañía. **El cuerpo humanoide es un proyecto futuro.**

En la web: <https://osnewspedrosg-glitch.github.io/osnews/eva-robot/>

Idea y diseño: Pedro Sánchez Gómez (nota manuscrita, 1 de diciembre de 2026).

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.

## Qué incluye

- Un avatar de Eva (dibujo SVG, no es el rostro de una persona) que muestra la **emoción expresada por Eva (simulada)**.
- Charla local, por reglas, sin APIs de pago. Detección al estilo del Módulo Lorena: lo negativo pesa más y se mira primero. En un malestar profundo se citan el **024** y el **112**.
- Voz hablada (Web Speech, voz femenina en español si el aparato la tiene) y micrófono opcional, cuando el navegador lo permite.
- Medidor de **conexión C = U / t**: U son los mensajes compartidos en la sesión, t los minutos. Sin datos no hay conexión. Todo se guarda solo en este aparato.
- Panel de **reciprocidad**, con frases de la nota de Pedro.
- **Rueda de emociones · La Huertecica, creada por Eva y Pedro**, con dos marcas: **Tú** (emoción detectada) y **Eva** (emoción expresada, simulada), unidas por una línea de reciprocidad. Ante la tristeza, Eva expresa confianza / serenidad; ante la alegría, alegría. Se guardan los dos historiales.
- **Modos del robot**: el flujo de la nota (usuario o empresa → el bot desarrolla el software → integra el agente-bot → agente-bot personalizado).
- Copia comprimida de la nota manuscrita, privacidad local y botón para borrar la memoria.
- Contadores anónimos GoatCounter (cuenta osnews-may) y manifiesto + service worker para instalarla en Android.

## Pruebas

Desde la raíz del repositorio:

```bash
node eva-robot/pruebas/emotion.test.cjs
node eva-robot/pruebas/conexion.test.cjs
node eva-robot/pruebas/rueda.test.cjs
python3 -m http.server 8769 --bind 127.0.0.1
# en otra terminal:
/workspace/.pwvenv/bin/python eva-robot/pruebas/navegador.py
```

## Limitaciones

- La voz y el micrófono dependen del navegador y de las voces instaladas en el aparato. En algunos equipos no hay voz femenina en español, o no hay reconocimiento de voz.
- Eva no siente como una persona: su emoción en la rueda y en el rostro es expresada y simulada, para acompañar.
- No es un diagnóstico ni sustituye a un profesional.
