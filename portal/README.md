# Portal OSNews

Página pública, en español y pensada para el móvil:
[https://osnewspedrosg-glitch.github.io/osnews/portal/](https://osnewspedrosg-glitch.github.io/osnews/portal/)

Reúne la música, los libros, las apps y los debates de OSNews. Sin anuncios. El único recuento es GoatCounter, el mismo que ya usa el resto del sitio.

## Listas de YouTube

`videos.json` sale de los títulos del canal. El flujo de GitHub Actions `portal-videos.yml` lo actualiza cada día desde el RSS público:

- OSNews: `https://www.youtube.com/feeds/videos.xml?channel_id=UCsyOKlZTaQ-6auoVQa_2Dhg`
- OSNews World: `https://www.youtube.com/feeds/videos.xml?channel_id=UCjPQZ912GL77GCZBD0mbj9Q`

Para refrescarlo a mano:

```
python3 scripts/actualizar-portal-videos.py
python3 scripts/build-portal-catalog.py
```

Si el RSS no responde, el JSON anterior no se borra.
