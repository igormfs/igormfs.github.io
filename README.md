<div align="center">

<img src="assets/frieren/frieren_banner.png" alt="slicesec.me — Frieren Monochrome Banner" width="100%" />

<br />

# `slicesec.me` — 葬送のフリーレン // Archive

**Personal portfolio, OSINT hub, live integrations, and creative archive by Igor (`@slicesec` / `ID4RKProducer`).**

[![Live Site](https://img.shields.io/badge/LIVE-slicesec.me-0b0b0e?style=for-the-badge&logo=githubpages&logoColor=white)](https://slicesec.me)
[![Discord Lanyard](https://img.shields.io/badge/DISCORD-Lanyard_Live-141418?style=for-the-badge&logo=discord&logoColor=white)](https://discord.com/users/1546318824263909418)
[![Steam Sync](https://img.shields.io/badge/STEAM-Daily_Web_API-141418?style=for-the-badge&logo=steam&logoColor=white)](https://steamcommunity.com/profiles/76561198978716175/)
[![X](https://img.shields.io/badge/X-@sliceofsec-141418?style=for-the-badge&logo=x&logoColor=white)](https://x.com/sliceofsec)

*"above all, **INTELLIGENCE.**"*

</div>

---

## Overview

Static portfolio in a **Dark Anime Monochrome** (`Sousou no Frieren`) aesthetic hosted on GitHub Pages with a custom domain at **[slicesec.me](https://slicesec.me)**.

### Key Features & Integrations

- **Live Discord Presence (`Lanyard REST + WebSocket`)**  
  Dynamic avatar status ring (green online, gray offline) and real-time display of active Spotify tracks, games, or custom status.
- **Automated Daily Steam Sync (`GitHub Actions + Steam Web API`)**  
  Scheduled workflow in [`.github/workflows/update-steam.yml`](.github/workflows/update-steam.yml) runs [`scripts/update_steam.py`](scripts/update_steam.py) daily using `STEAM_API_KEY` from *Repository Secrets*, updating [`data/steam.json`](data/steam.json) with playtime, featured titles, and recent activity.
- **Floating Audio Player with FFT Visualizer (`Web Audio API`)**  
  Looping playback of *Moonlight Sonata*, default volume at `70%`, automatic pause when opening external links or playing videos, and smart resume when closing video playback.
- **Private Investigation (OSINT) & Portfolio**  
  OSINT methodology overview with demo showcase and direct inquiry contact via Discord (`@slicesec`).
- **Inspirations, Setup, Gallery & Design (`D4RKProd`)**  
  - Inspiration cards with on-demand playback (`preload="none"`).  
  - Detailed workstation & agentic AI stack overview.  
  - Graphic design archive with monochrome idle filter and full-color hover/lightbox reveal, plus a `1080p60` motion reel.
- **Certificates & Badges (`Lazy Render`)**  
  Collapsed footer accordion holding 23 certificates (with personal details redacted) rendered on demand.

---

## Project Structure

```text
.
├── index.html                          # Semantic layout and main sections
├── styles.css                          # Monochrome glassmorphism theme & GPU animations
├── script.js                           # FFT player, Lanyard WS, Steam loader, gallery & certs
├── CNAME                               # Custom domain (slicesec.me)
├── data/
│   └── steam.json                      # Daily Steam Web API snapshot
├── scripts/
│   ├── update_steam.py                 # Daily Steam Web API collector
│   └── no_cache_server.py              # Local no-cache dev server
├── .github/
│   └── workflows/
│       └── update-steam.yml            # Daily GitHub Actions cron
└── assets/
    ├── audio/                          # Audio track and player cover
    ├── badges/                         # Certification badges
    ├── certificates/                   # 23 certificate thumbnails
    ├── design/                         # Design archive + Motion Showcase MP4
    ├── frieren/                        # Avatars, 4:1 banner, and pre-blurred layers
    ├── gallery/                        # Personal gallery photos
    ├── inspiration/                    # 4:3 portraits and inspiration clips
    ├── osint/                          # OSINT showcase video
    └── steam/                          # Steam avatar, frame, awards, and badges
```

---

<div align="center">
  <sub><code>slicesec.me</code> • Igor • 2026</sub>
</div>
