#!/usr/bin/env python3
"""Syncs public GitHub repositories for igormfs into data/github.json."""

from __future__ import annotations

import json
import os
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

OWNER = os.environ.get("GITHUB_OWNER", "igormfs").strip() or "igormfs"
TOKEN = os.environ.get("GITHUB_TOKEN", "").strip()
ROOT = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "data" / "github.json"

FEATURED_ORDER = ["XAnalytics", "Osint-Trace", "x-lite-rust"]
EXCLUDED = {OWNER, f"{OWNER}.github.io"}

PT_DESCRIPTIONS = {
    "XAnalytics": "Dashboard local-first de analytics para contas do X, arquivo de mídia, gerenciador de bookmarks e cofre criptografado.",
    "Osint-Trace": "Framework de investigação OSINT focado em coleta estruturada de evidências, análise, verificação de integridade e relatórios.",
    "x-lite-rust": "Wrapper desktop leve para o X (x.com) em Rust + Tauri v2, com system tray e gerenciamento de memória do WebView2 no Windows.",
}

EN_DESCRIPTIONS = {
    "XAnalytics": "Local-first X account analytics dashboard, media archive, bookmarks manager, and encrypted vault.",
    "Osint-Trace": "Open-source intelligence investigation framework focused on structured evidence collection, analysis, integrity verification and reporting.",
    "x-lite-rust": "Lightweight unofficial X (x.com) desktop wrapper in Rust + Tauri v2, with system tray and Windows WebView2 memory management.",
}

FALLBACK_TOPICS = {
    "x-lite-rust": ["rust", "tauri-v2", "windows", "lightweight"],
}


def gh_json(url: str) -> object:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "slicesec-portfolio-sync/1.0",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if TOKEN:
        headers["Authorization"] = f"Bearer {TOKEN}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read(2_000_000).decode("utf-8"))


def clean_str(val: object, limit: int = 240) -> str:
    return re.sub(r"[<>\"'`]", "", str(val or "")).strip()[:limit]


def fetch_latest_release(owner: str, repo_name: str) -> tuple[str, str]:
    try:
        rel = gh_json(f"https://api.github.com/repos/{owner}/{repo_name}/releases/latest")
        if isinstance(rel, dict) and rel.get("tag_name") and rel.get("html_url"):
            url = str(rel["html_url"])
            if url.startswith("https://github.com/"):
                return clean_str(rel["tag_name"], 32), url
    except Exception:
        pass
    return "", ""


def main() -> None:
    repos_raw = gh_json(f"https://api.github.com/users/{OWNER}/repos?type=owner&sort=updated&per_page=30")
    if not isinstance(repos_raw, list):
        raise RuntimeError("Unexpected GitHub API response")

    by_name: dict[str, dict] = {}
    for r in repos_raw:
        if not isinstance(r, dict) or r.get("private") or r.get("fork") or r.get("archived"):
            continue
        name = str(r.get("name") or "")
        if not name or name in EXCLUDED:
            continue
        by_name[name] = r

    ordered_names = [n for n in FEATURED_ORDER if n in by_name]
    for n in sorted(by_name.keys(), key=lambda k: by_name[k].get("pushed_at") or "", reverse=True):
        if n not in ordered_names:
            ordered_names.append(n)

    projects = []
    for name in ordered_names[:6]:
        r = by_name[name]
        tag, rel_url = fetch_latest_release(OWNER, name)
        topics = [clean_str(t, 28) for t in (r.get("topics") or [])[:5] if clean_str(t, 28)]
        if not topics and name in FALLBACK_TOPICS:
            topics = FALLBACK_TOPICS[name]
        desc_en = clean_str(EN_DESCRIPTIONS.get(name) or r.get("description") or "", 260)
        desc_pt = clean_str(PT_DESCRIPTIONS.get(name) or desc_en, 260)
        repo_url = str(r.get("html_url") or f"https://github.com/{OWNER}/{name}")
        if not repo_url.startswith("https://github.com/"):
            repo_url = f"https://github.com/{OWNER}/{name}"

        projects.append(
            {
                "name": clean_str(name, 64),
                "supportKey": clean_str(name, 64),
                "language": clean_str(r.get("language") or "Code", 32),
                "version": tag or "Open-Source",
                "stars": int(r.get("stargazers_count") or 0),
                "forks": int(r.get("forks_count") or 0),
                "pushedAt": clean_str(r.get("pushed_at") or "", 32),
                "description": {"pt": desc_pt, "en": desc_en},
                "topics": topics,
                "repoUrl": repo_url,
                "releaseUrl": rel_url,
            }
        )

    payload = {
        "owner": OWNER,
        "updatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "projects": projects,
    }
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Updated {OUT_FILE} with {len(projects)} projects")


if __name__ == "__main__":
    main()
