#!/usr/bin/env python3
"""Refresh portal/videos.json from the public YouTube RSS feeds of OSNews.

Classifies each video as music or debate from its title. Does not invent
videos. If a feed cannot be read, the previous JSON is left unchanged.
No secrets and no paid services.
"""
from __future__ import annotations

import json
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
OUT = REPO / "portal" / "videos.json"

CHANNELS = [
    {
        "id": "UCsyOKlZTaQ-6auoVQa_2Dhg",
        "name": "OSNews",
        "url": "https://www.youtube.com/channel/UCsyOKlZTaQ-6auoVQa_2Dhg",
        "rss": "https://www.youtube.com/feeds/videos.xml?channel_id=UCsyOKlZTaQ-6auoVQa_2Dhg",
    },
    {
        "id": "UCjPQZ912GL77GCZBD0mbj9Q",
        "name": "OSNews World",
        "url": "https://www.youtube.com/@OSNewsWorld",
        "rss": "https://www.youtube.com/feeds/videos.xml?channel_id=UCjPQZ912GL77GCZBD0mbj9Q",
    },
]

NS = {
    "a": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
}

# Titles already published on Aníbal / TV World as OSNews debates, even when
# the YouTube title is only a date.
KNOWN_DEBATE_IDS = {
    "fUAyHmiS-c8",
    "WIaD2qZXLiQ",
    "W4b2P5QOd04",
    "Bw1rZjuRQ7k",
    "Pq5bYcQL4zM",
    "gmZrgWFEFwE",
    "W4oij-Mdaws",
}

KNOWN_DEBATE_TITLES = {
    "gmZrgWFEFwE": "Ceuta y Canarias: datos, gestión migratoria y responsabilidades",
    "W4oij-Mdaws": "Cómo una realidad tiene dos verdades: la de Sánchez y la de la derecha",
}

MUSIC_RE = re.compile(
    r"awyrock|osnews music|\bevanom\b|\bevnom\b|videoclip|"
    r"lp virtual|·\s*lp\b|\blp\s*\||álbum completo|album completo|"
    r"mini cd|mini lp|cd virtual|concierto|rock fenicio|"
    r"balada rock|son cubano|habanera",
    re.I,
)
DEBATE_RE = re.compile(
    r"debate|mesa de debate|mesas de debate|open day|mesa de la libertad",
    re.I,
)
BOOK_RE = re.compile(
    r"alianza 4a|4a alliance|the 4a\b|la 4a\b|osnews book|audiolibro|audiobook|"
    r"serie osnews book|basada en los libros|código y corazón|codigo y corazon|"
    r"libre como el viento|free as the wind|^ep\.\s*\d",
    re.I,
)

UA = "OSNewsPortal/1.0 (+https://osnewspedrosg-glitch.github.io/osnews/portal/)"


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/atom+xml,application/xml,text/xml,*/*"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def parse_feed(xml_bytes: bytes, channel: dict) -> list[dict]:
    root = ET.fromstring(xml_bytes)
    items = []
    for entry in root.findall("a:entry", NS):
        vid_el = entry.find("yt:videoId", NS)
        title_el = entry.find("a:title", NS)
        pub_el = entry.find("a:published", NS)
        if vid_el is None or not (vid_el.text or "").strip():
            continue
        vid = vid_el.text.strip()
        title = (title_el.text or "").strip() if title_el is not None else ""
        published = (pub_el.text or "").strip() if pub_el is not None else ""
        items.append(
            {
                "id": vid,
                "title": title,
                "published": published,
                "channel": channel["name"],
                "channelId": channel["id"],
            }
        )
    return items


def classify(item: dict) -> str | None:
    title = item.get("title") or ""
    vid = item.get("id") or ""
    if vid in KNOWN_DEBATE_IDS or DEBATE_RE.search(title):
        return "debates"
    if BOOK_RE.search(title):
        return "libros"
    if MUSIC_RE.search(title):
        return "musica"
    return None


def describe(kind: str, item: dict) -> str:
    title = item.get("title") or ""
    channel = item.get("channel") or "OSNews"
    if kind == "musica":
        if re.search(r"awyrock", title, re.I):
            return f"Vídeo musical de AwyRock en el canal {channel}."
        if re.search(r"evnom|evanom", title, re.I):
            return f"Videoclip de Evnom en el canal {channel}."
        return f"Vídeo musical del canal {channel}."
    if kind == "debates":
        return f"Debate publicado en el canal {channel}."
    if kind == "libros":
        return f"Vídeo de los libros de OSNews en el canal {channel}."
    return f"Vídeo del canal {channel}."


def decorate(kind: str, item: dict) -> dict:
    vid = item["id"]
    title = KNOWN_DEBATE_TITLES.get(vid) or item["title"]
    return {
        "id": vid,
        "title": title,
        "desc": describe(kind, {**item, "title": title}),
        "url": f"https://youtu.be/{vid}",
        "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
        "published": item.get("published") or "",
        "channel": item.get("channel") or "OSNews",
    }


def load_previous() -> dict:
    if OUT.exists():
        try:
            return json.loads(OUT.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return {}
    return {}


def build_from_items(items: list[dict], source: str, errors: list[str]) -> dict:
    seen = set()
    buckets = {"musica": [], "debates": [], "libros": []}
    for item in items:
        vid = item["id"]
        if vid in seen:
            continue
        seen.add(vid)
        kind = classify(item)
        if not kind:
            continue
        buckets[kind].append(decorate(kind, item))
    return {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": source,
        "errors": errors,
        "channels": [
            {"id": c["id"], "name": c["name"], "url": c["url"]} for c in CHANNELS
        ],
        "musica": buckets["musica"],
        "debates": buckets["debates"],
        "librosVideos": buckets["libros"],
    }


def refresh_from_rss() -> dict:
    items: list[dict] = []
    errors: list[str] = []
    ok = 0
    for channel in CHANNELS:
        try:
            xml_bytes = fetch(channel["rss"])
            parsed = parse_feed(xml_bytes, channel)
            items.extend(parsed)
            ok += 1
        except (urllib.error.URLError, TimeoutError, ET.ParseError, ValueError) as exc:
            errors.append(f"{channel['name']}: {exc}")
    if ok == 0:
        raise RuntimeError("No se pudo leer ningún RSS de YouTube: " + "; ".join(errors))
    return build_from_items(items, "youtube-rss", errors)


def main(argv: list[str]) -> int:
    seed_path = None
    if "--from-json" in argv:
        idx = argv.index("--from-json")
        seed_path = Path(argv[idx + 1])

    previous = load_previous()
    try:
        if seed_path:
            seed = json.loads(seed_path.read_text(encoding="utf-8"))
            items = []
            for raw in seed.get("osnews", []):
                items.append(
                    {
                        "id": raw["id"],
                        "title": raw["title"],
                        "published": raw.get("meta") or "",
                        "channel": "OSNews",
                        "channelId": CHANNELS[0]["id"],
                    }
                )
            for raw in seed.get("world", []):
                items.append(
                    {
                        "id": raw["id"],
                        "title": raw["title"],
                        "published": raw.get("meta") or "",
                        "channel": "OSNews World",
                        "channelId": CHANNELS[1]["id"],
                    }
                )
            data = build_from_items(items, "channel-videos-verified", [])
        else:
            data = refresh_from_rss()
    except Exception as exc:
        print(f"Refresh failed: {exc}", file=sys.stderr)
        if previous.get("musica") or previous.get("debates"):
            print("Keeping previous portal/videos.json", file=sys.stderr)
            return 0
        return 1

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"Wrote {OUT.relative_to(REPO)} · música {len(data['musica'])} · "
        f"debates {len(data['debates'])} · libros {len(data['librosVideos'])}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
