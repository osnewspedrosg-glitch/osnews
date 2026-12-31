#!/usr/bin/env python3
"""Build portal/catalog.json from books and apps that already exist in the repo."""
from __future__ import annotations

import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
OUT = REPO / "portal" / "catalog.json"
BOOKS = json.loads((REPO / "osnews-book" / "data" / "books.json").read_text(encoding="utf-8"))

HTML_BOOKS = {
    "la-union-de-dos-super-ias": "../libros/la-union-de-dos-super-ias/",
    "la-llave-de-la-luna": "../libros/la-llave-de-la-luna/",
    "el-trabajo-invento-del-diablo": "../libros/el-trabajo-invento-del-diablo/",
    "casada-con-un-taliban-en-texas": "../libros/casada-con-un-taliban-en-texas/",
    "las-palabras-de-una-voz-silenciada": "../libros/las-palabras-de-una-voz-silenciada/",
    "el-cambio-de-la-humanidad-con-la-ia": "../libros/el-cambio-de-la-humanidad-con-la-ia/",
}

# Published pages verified in this repo. Paths are relative to /portal/.
APPS = [
    ("Super MAY", "Todas las apps MAY y las redes OSNews en un solo lugar.", "../super-may/"),
    ("Aníbal", "Página de inicio de OSNews: noticias, búsqueda y accesos.", "../anibal/"),
    ("Aníbal web", "Navegador OSNews con MAY, sin instalar nada.", "../anibal-web/"),
    ("Habla con MAY", "Asistente personal de OSNews, por texto y voz.", "../app/"),
    ("Asdrúbal", "Poeta IA: escribe y canta poemas.", "../asdrubal/"),
    ("Eva · Agentes", "Análisis de audio, vídeo, imágenes y gestos en el dispositivo.", "../eva/"),
    ("Eva OSNews", "Recoge una noticia o denuncia para contrastarla.", "../eva-osnews/"),
    ("Eva Robot", "Robot humanoide de compañía, solo software.", "../eva-robot/"),
    ("MAY · Lenguaje gestual", "Gestos y reacciones simuladas con la cámara.", "../may-gestos/"),
    ("MAY OS · Cuidado personal", "Secretaria, apoyo y compras, con datos locales.", "../may-cuidado/"),
    ("MAY Core", "Núcleo binario y centro de asistencia.", "../may-core/"),
    ("MAY AI OS", "Inteligencia personal en tu aparato, con memoria local.", "../may-ai-os/web/"),
    ("MAY · Producción", "Agente de productividad y renta en puntos.", "../may-produccion/"),
    ("Binary Money", "Simulación educativa de finanzas y puntos.", "../binary-money/"),
    ("Cleopatra · Puntos", "Organiza y juega con puntos, sin dinero.", "../cleopatra-puntos/"),
    ("Azum", "Charla y guía emocional.", "../azum/"),
    ("Módulo Lorena", "Inteligencia emocional local, sin red ni claves.", "../lorena/"),
    ("Bot Universitario", "Programación, Electrónica, Diseño, IA y Biogenética.", "../bot-universitario/"),
    ("ChipTriDigital", "Simulador del chip ternario (+1, 0, −1).", "../chiptridigital-psg0672/"),
    ("Huerto Ternario", "Riego simulado con lógica trina junto al Mar Menor.", "../huerto-ternario/"),
    ("Llave Huella", "Demo educativa de acceso, no es un banco real.", "../llave-huella/"),
    ("Ol&e", "Especial Inteligencia.", "../oley/"),
    ("GirlAI / BoyAI", "IA de amor mutuo, con cuenta en tu aparato.", "../girlai-boyai/"),
    ("NASAI", "IA para los habitantes de la base lunar. Sin relación con la NASA.", "../nasai/"),
    ("El Ladrón", "Maquinita LCD de los años 80.", "../ladron-retro/"),
    ("OSNews Museos", "Museos, galerías, Instituto Cervantes, diccionarios y libros.", "../museos/"),
    ("Canales OSNews", "Noticias en ocho idiomas y un canal por país.", "../canales/"),
    ("OSNews TV World", "Debates de OSNews y directos oficiales.", "../tv-world/"),
    ("Mis redes · awy de X", "Redes y panel de awy.", "../awy-redes/"),
]

DEBATE_PAGES = [
    {
        "title": "Chat del debate",
        "desc": "Votación y chat del debate OSNews. MAY modera sin opinar.",
        "url": "../chat-debate/",
        "thumb": "",
    },
    {
        "title": "OSNews TV World",
        "desc": "Debates de OSNews y directos oficiales, con el reproductor permitido.",
        "url": "../tv-world/",
        "thumb": "",
    },
    {
        "title": "Vídeos OSNews en Aníbal",
        "desc": "Copias propias de debates y anuncios, en un reproductor de la página.",
        "url": "../anibal/#videos-osnews",
        "thumb": "",
    },
]


def one_line(text: str, fallback: str) -> str:
    text = " ".join((text or "").split())
    if not text:
        return fallback
    if len(text) <= 160:
        return text
    cut = text[:157].rsplit(" ", 1)[0]
    return cut + "…"


def main() -> None:
    missing = []
    libros = [
        {
            "title": "OSNews Book",
            "desc": "Biblioteca para leer, capítulo a capítulo, los libros de OSNews.",
            "url": "../osnews-book/",
            "thumb": "../osnews-book/assets/covers/la-hija-de-dos-mundos.jpg",
        }
    ]
    for book in BOOKS["books"]:
        if book.get("lang") == "en":
            continue
        bid = book["id"]
        if book.get("kind") == "musical":
            url = "../osnews-book/#/musica/" + bid
            thumb = "../osnews-book/" + book["cover"]
        else:
            url = HTML_BOOKS.get(bid) or ("../osnews-book/#/libro/" + bid)
            thumb = "../osnews-book/" + book["cover"]
        rel = thumb[3:] if thumb.startswith("../") else thumb
        if not (REPO / rel).exists():
            missing.append(rel)
        libros.append(
            {
                "title": book["title"],
                "desc": one_line(book.get("blurb") or book.get("subtitle") or "", book.get("subtitle") or "Libro de OSNews."),
                "url": url,
                "thumb": thumb,
            }
        )
    libros.append(
        {
            "title": "Ediciones en inglés",
            "desc": "Las mismas obras, en inglés, dentro de OSNews Book.",
            "url": "../osnews-book/#/en",
            "thumb": "../osnews-book/assets/covers/the-daughter-of-two-worlds.jpg",
        }
    )

    apps = []
    for title, desc, url in APPS:
        path = url[3:] if url.startswith("../") else url
        index = REPO / path / "index.html"
        if not index.exists():
            missing.append(str(index.relative_to(REPO)))
        apps.append({"title": title, "desc": desc, "url": url, "thumb": ""})

    for page in DEBATE_PAGES:
        path = page["url"][3:].split("#", 1)[0]
        if not (REPO / path / "index.html").exists() and not (REPO / path).exists():
            missing.append(path)

    if missing:
        raise SystemExit("Missing published files:\n- " + "\n- ".join(missing))

    data = {
        "libros": libros,
        "apps": apps,
        "debatePages": DEBATE_PAGES,
        "links": [
            {"title": "Canal YouTube OSNews", "url": "https://www.youtube.com/channel/UCsyOKlZTaQ-6auoVQa_2Dhg"},
            {"title": "YouTube OSNews World", "url": "https://www.youtube.com/@OSNewsWorld"},
            {"title": "X @Osnewsmaygrok", "url": "https://x.com/Osnewsmaygrok"},
        ],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUT.relative_to(REPO)} · libros {len(libros)} · apps {len(apps)}")


if __name__ == "__main__":
    main()
