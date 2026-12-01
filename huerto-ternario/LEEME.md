# Huerto Ternario

App estática, gratuita y sin claves, para huertos y campos cerca del Mar Menor (Murcia). El usuario indica la humedad del suelo, el cultivo y, si quiere, la lluvia prevista. La app decide con lógica TRINA:

- **+1** regar
- **0** esperar
- **−1** cortar el agua (sobra; riesgo de lixiviación de nitratos hacia el Mar Menor)

Los umbrales de humedad y el umbral de lluvia (10 mm) son **orientativos de simulación**. No son cifras oficiales de riego.

## Idea

Idea de Eva · Secretaria (IA de OSNews), creada por iniciativa propia, cuando Pedro Sánchez Gómez le pidió que creara algo por sí misma.

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.

En la web: <https://osnewspedrosg-glitch.github.io/osnews/huerto-ternario/>

## Cómo decide

La regla está en `decision.js` y se muestra en la página como código TRINA (`segun signo(...)`):

1. Si la humedad llega o pasa el umbral húmedo del cultivo → **−1**.
2. Si no, y se prevé más de 10 mm de lluvia y el suelo no está bajo el umbral seco → **0**.
3. Si la humedad está bajo el umbral seco → **+1**.
4. En el resto de casos → **0**.

Umbrales de la simulación (no oficiales): lechuga 45 / 75, tomate y pimiento 40 / 70, limón 30 / 65, almendro 25 / 60 (seco / húmedo, en % de la escala de la app).

## Fuentes citadas (enlaces comprobados HTTP 200)

- [Ley 3/2020, de recuperación y protección del Mar Menor](https://www.boe.es/buscar/act.php?id=BOE-A-2020-9793) (BOE). No se cita aquí una cifra de concentración de nitratos.
- [Programa de actuación para zonas vulnerables a nitratos (CARM, transparencia)](https://transparencia.carm.es/-/proyecto-de-orden-de-aprobacion-del-programa-de-actuacion-para-las-zonas-vulnerables-de-la-region-de-murcia-y-para-la-zona-vulnerable-a-la-contaminaci).
- [SIAM · IMIDA](https://www.imida.es/siam), para programas de riego reales. Los umbrales de esta app no salen de esas tablas.
- [Directriz MAPA sobre humedad del suelo (octubre 2023, PDF)](https://www.mapa.gob.es/dam/mapa/contenido/desarrollo-rural/temas/gestion-sostenible-de-regadios/documentos-2023/directriz1_actualizada_oct23.pdf), sobre sensores capacitivos. Sin precios.

## Pruebas

Desde la raíz del repositorio:

```bash
node huerto-ternario/pruebas/decision.test.cjs
python3 -m http.server 8768 --bind 127.0.0.1
# en otra terminal:
/workspace/.pwvenv/bin/python huerto-ternario/pruebas/navegador.py
```
