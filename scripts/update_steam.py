#!/usr/bin/env python3
"""Atualiza data/steam.json com dados públicos da Steam e, opcionalmente, via Steam Web API (STEAM_API_KEY)."""

from __future__ import annotations

import json
import os
import re
import urllib.request
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

STEAM_ID = os.environ.get("STEAM_ID", "76561198978716175")
STEAM_API_KEY = os.environ.get("STEAM_API_KEY", "").strip()
ROOT = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "data" / "steam.json"

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"

FEATURED_DEFAULTS = [
    {
        "appid": 1903340,
        "name": "Clair Obscur: Expedition 33",
        "image": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1903340/be3305b02d4db0dffa3458537118423bf2792d7e/header.jpg",
    },
    {
        "appid": 319630,
        "name": "Life is Strange™",
        "image": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/319630/header.jpg",
    },
    {
        "appid": 532210,
        "name": "Life is Strange 2",
        "image": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/532210/header.jpg",
    },
    {
        "appid": 2344520,
        "name": "Diablo® IV",
        "image": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2344520/80f21a42e378b93e8fbb68ee43103be8ab84891b/header.jpg",
    },
]


def safe_exc(exc: Exception) -> str:
    msg = re.sub(r"([?&]key=)[^&\s\"']+", r"\1REDACTED", str(exc), flags=re.I)
    return f"{type(exc).__name__}: {msg[:240]}"


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read(2_000_000).decode("utf-8", errors="ignore")


def sanitize_game(item: dict) -> dict:
    """Normaliza campos externos antes de publicar em data/steam.json (defesa em profundidade)."""
    aid = int(item.get("appid", 0) or 0)
    name = re.sub(r"[<>\"'`]", "", str(item.get("name", "")))[:120].strip() or f"App {aid}"
    tag = re.sub(r"[<>\"'`]", "", str(item.get("tag", "Steam")))[:40]
    img = str(item.get("image", ""))
    parsed = urllib.parse.urlparse(img)
    if parsed.scheme != "https" or not (parsed.hostname or "").endswith("steamstatic.com"):
        img = f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{aid}/header.jpg"
    hrs = item.get("hoursForever")
    hrs = float(hrs) if isinstance(hrs, (int, float)) else None
    return {"appid": aid, "name": name, "hoursForever": hrs, "image": img, "tag": tag}


def fetch_json(url: str) -> dict:
    return json.loads(fetch_text(url))


def header_url(appid: int, known: dict[int, str] | None = None) -> str:
    if known and appid in known:
        return known[appid]
    try:
        info = fetch_json(f"https://store.steampowered.com/api/appdetails?appids={appid}&filters=basic")
        img = info.get(str(appid), {}).get("data", {}).get("header_image")
        if img:
            return img
    except Exception:
        pass
    return f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{appid}/header.jpg"


def parse_public_profile() -> dict:
    html = fetch_text(f"https://steamcommunity.com/profiles/{STEAM_ID}/?l=english")
    rec_html = fetch_text(f"https://steamcommunity.com/profiles/{STEAM_ID}/recommended/?l=english")

    status_match = re.search(r'<div class="profile_in_game_header">(.*?)</div>', html)
    in_game_match = re.search(r'<div class="profile_in_game_name">(.*?)</div>', html)
    status_text = status_match.group(1).strip() if status_match else "Online"
    current_game = in_game_match.group(1).strip() if in_game_match else ""

    recent = []
    for aid, details, gname in re.findall(
        r'<div class="recent_game">[\s\S]{0,600}?app/(\d+)[\s\S]{0,600}?game_info_details"[^>]*>([\s\S]*?)</div>[\s\S]{0,400}?class="game_name"[^>]*><a[^>]*>(.*?)</a>',
        html,
    ):
        hrs_m = re.search(r"([\d.,]+)\s*hrs\s*on\s*record", details, re.I)
        hrs = float(hrs_m.group(1).replace(",", "")) if hrs_m else None
        recent.append(
            {
                "appid": int(aid),
                "name": gname.strip(),
                "hoursForever": hrs,
                "image": header_url(int(aid)),
                "tag": "Recente",
            }
        )

    reviewed_hours: dict[int, float] = {}
    for m in re.finditer(r"steamcommunity\.com/(?:id/[^/]+|profiles/\d+)/recommended/(\d+)", rec_html):
        aid = int(m.group(1))
        chunk = rec_html[m.start() : m.start() + 1200]
        hrs_m = re.search(r"([\d.,]+)\s*hrs\s*on\s*record", chunk, re.I)
        if hrs_m:
            reviewed_hours[aid] = float(hrs_m.group(1).replace(",", ""))

    return {
        "statusText": status_text,
        "currentGame": current_game,
        "recentPublic": recent,
        "reviewedHours": reviewed_hours,
    }


def main() -> None:
    existing = json.loads(OUT_FILE.read_text(encoding="utf-8")) if OUT_FILE.exists() else {}
    known_images: dict[int, str] = {}
    for g in existing.get("highlights", []) + existing.get("recent", []):
        if g.get("image"):
            known_images[int(g["appid"])] = g["image"]

    pub = {
        "statusText": existing.get("onlineState", "Online"),
        "currentGame": existing.get("currentGame", ""),
        "recentPublic": [],
        "reviewedHours": {},
    }

    if not STEAM_API_KEY:
        try:
            pub = parse_public_profile()
        except Exception as exc:
            print("Public profile scrape skipped (non-fatal):", safe_exc(exc))

    owned_by_id: dict[int, dict] = {}
    recent_api: list[dict] = []
    steam_level = existing.get("level", 10)
    mode = "public-profile"

    if STEAM_API_KEY:
        mode = "steam-web-api"
        try:
            summary = fetch_json(
                f"https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key={STEAM_API_KEY}&steamids={STEAM_ID}"
            )
            players = summary.get("response", {}).get("players", [])
            if players:
                p = players[0]
                if p.get("gameextrainfo"):
                    pub["currentGame"] = p["gameextrainfo"]
                    pub["statusText"] = f"Em jogo: {p['gameextrainfo']}"
                elif p.get("personastate", 0) > 0:
                    pub["statusText"] = "Online"
                else:
                    pub["statusText"] = "Offline"
        except Exception as exc:
            print("GetPlayerSummaries warn:", safe_exc(exc))

        try:
            lvl = fetch_json(
                f"https://api.steampowered.com/IPlayerService/GetSteamLevel/v1/?key={STEAM_API_KEY}&steamid={STEAM_ID}"
            )
            if isinstance(lvl.get("response", {}).get("player_level"), int):
                steam_level = lvl["response"]["player_level"]
        except Exception as exc:
            print("GetSteamLevel warn:", safe_exc(exc))

        try:
            owned = fetch_json(
                f"https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key={STEAM_API_KEY}&steamid={STEAM_ID}&include_appinfo=1&include_played_free_games=1"
            )
            for g in owned.get("response", {}).get("games", []):
                aid = int(g["appid"])
                owned_by_id[aid] = {
                    "appid": aid,
                    "name": g.get("name", f"App {aid}"),
                    "hoursForever": round(g.get("playtime_forever", 0) / 60.0, 1),
                    "lastPlayedTs": g.get("rtime_last_played", 0),
                }
        except Exception as exc:
            print("GetOwnedGames warn:", safe_exc(exc))

        try:
            rec = fetch_json(
                f"https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v1/?key={STEAM_API_KEY}&steamid={STEAM_ID}&count=8"
            )
            for g in rec.get("response", {}).get("games", []):
                aid = int(g["appid"])
                recent_api.append(
                    {
                        "appid": aid,
                        "name": g.get("name", f"App {aid}"),
                        "hoursForever": round(g.get("playtime_forever", 0) / 60.0, 1),
                        "image": header_url(aid, known_images),
                        "tag": "Recente",
                    }
                )
        except Exception as exc:
            print("GetRecentlyPlayedGames warn:", safe_exc(exc))

    hours_lookup: dict[int, float] = {}
    for g in existing.get("highlights", []) + existing.get("recent", []):
        if g.get("hoursForever") is not None:
            hours_lookup[int(g["appid"])] = float(g["hoursForever"])
    for aid, h in pub["reviewedHours"].items():
        hours_lookup[aid] = h
    for g in pub["recentPublic"]:
        if g.get("hoursForever") is not None:
            hours_lookup[g["appid"]] = float(g["hoursForever"])
    for aid, g in owned_by_id.items():
        hours_lookup[aid] = g["hoursForever"]

    highlights = []
    for base in existing.get("highlights", FEATURED_DEFAULTS)[:4]:
        aid = int(base["appid"])
        highlights.append(
            {
                "appid": aid,
                "name": base["name"],
                "hoursForever": hours_lookup.get(aid),
                "image": base["image"],
                "tag": "Destaque",
            }
        )

    recent_final: list[dict] = []
    seen_recent: set[int] = set()
    for src_list in (recent_api, pub["recentPublic"]):
        for item in src_list:
            if item["appid"] not in seen_recent:
                seen_recent.add(item["appid"])
                item["image"] = header_url(item["appid"], known_images)
                recent_final.append(item)

    if len(recent_final) < 4 and owned_by_id:
        for g in sorted(owned_by_id.values(), key=lambda x: x.get("lastPlayedTs", 0), reverse=True):
            if g["appid"] not in seen_recent:
                seen_recent.add(g["appid"])
                recent_final.append(
                    {
                        "appid": g["appid"],
                        "name": g["name"],
                        "hoursForever": g["hoursForever"],
                        "image": header_url(g["appid"], known_images),
                        "tag": "Recente",
                    }
                )
            if len(recent_final) >= 4:
                break

    if len(recent_final) < 4:
        for prev in existing.get("recent", []):
            if prev["appid"] not in seen_recent:
                seen_recent.add(prev["appid"])
                if prev["appid"] in hours_lookup:
                    prev["hoursForever"] = hours_lookup[prev["appid"]]
                recent_final.append(prev)
            if len(recent_final) >= 4:
                break

    out_payload = {
        "steamId": STEAM_ID,
        "profileUrl": f"https://steamcommunity.com/profiles/{STEAM_ID}/",
        "personaName": existing.get("personaName", "ID4RKProducer"),
        "realName": existing.get("realName", "Igor"),
        "country": existing.get("country", "Brasil"),
        "level": steam_level,
        "summary": existing.get("summary", "artist, i think."),
        "onlineState": pub["statusText"],
        "currentGame": pub["currentGame"],
        "syncMode": mode,
        "updatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "stats": {
            "games": len(owned_by_id) or existing.get("stats", {}).get("games", 43),
            "dlcs": existing.get("stats", {}).get("dlcs", 39),
            "reviews": existing.get("stats", {}).get("reviews", 4),
            "wishlist": existing.get("stats", {}).get("wishlist", 94),
        },
        "highlights": [sanitize_game(g) for g in highlights[:4]],
        "recent": [sanitize_game(g) for g in recent_final[:4]],
    }

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(out_payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Updated {OUT_FILE} (mode={mode}, highlights={len(out_payload['highlights'])}, recent={len(out_payload['recent'])})")


if __name__ == "__main__":
    main()
