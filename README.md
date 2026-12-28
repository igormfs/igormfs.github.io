<div align="center">

<img src="assets/frieren/frieren_banner.png" alt="slicesec.me — Frieren Monochrome Banner" width="100%" />

<br />

# `slicesec.me` // 葬送の記録

**Dark Anime Monochrome portfolio, OSINT hub, open-source showcase, and creative archive by Igor (`@slicesec` / `D4RKProd`).**

[![Live Site](https://img.shields.io/badge/LIVE-slicesec.me-141418?style=flat-square&labelColor=0b0b0e&logo=githubpages&logoColor=white)](https://slicesec.me)
[![Discord Lanyard](https://img.shields.io/badge/DISCORD-Lanyard_Live-141418?style=flat-square&labelColor=0b0b0e&logo=discord&logoColor=white)](https://discord.com/users/1546318824263909418)
[![Steam Sync](https://img.shields.io/badge/STEAM-Daily_Web_API-141418?style=flat-square&labelColor=0b0b0e&logo=steam&logoColor=white)](https://steamcommunity.com/profiles/76561198978716175/)
[![Support](https://img.shields.io/badge/SUPPORT-LivePix-141418?style=flat-square&labelColor=0b0b0e&logo=pix&logoColor=white)](https://livepix.gg/d4rkprod)

*"above all, **INTELLIGENCE.**"*

</div>

---

### `01 // OVERVIEW`

Dual-experience static site built with vanilla HTML, CSS, and JavaScript under a **Dark Anime Monochrome** (`Sousou no Frieren`) visual system, hosted on GitHub Pages at **[slicesec.me](https://slicesec.me)**:
- **Formal Portfolio (`/` — `index.html`)**: Professional profile, mission, open-source GitHub showcase, private OSINT intake & quotes, D4RKProd design archive, anonymous Pix support, and 23 verified certificates.
- **Personal Space (`/blog.html`)**: Informal hub linking to the blog alongside workstation setup, AI stack & 24 installed skills, personal gallery, daily Steam sync, and inspirations.
- **Dedicated Blog Feed (`/feed.html`) & Reading View (`/post.html?p=<slug>`)**: Substack-inspired standalone blog feed with cover cards, email subscriptions, anonymous views/likes, LivePix support, resizable media, post audio, and downloadable attachments.

### `02 // FEATURES & INTEGRATIONS`

| Module | Details |
|---|---|
| **Tech Blog & Personal Page** | Dedicated `/blog.html` page with safe zero-`innerHTML` Markdown rendering, 24h SHA-256 deduplicated views, anonymous 1-per-visitor likes, plus Setup, AI Skills, Gallery, Steam, and Inspirations. |
| **Auto i18n (`PT / EN`)** | Detects browser language automatically (`navigator.languages`), persists preference, and allows one-click switching in the HUD. |
| **Command Palette (`Ctrl + K`)** | Keyboard-first search across sections, open-source projects, certificates, and quick actions (audio, Discord, LivePix, language). |
| **Open-Source Showcase** | Daily GitHub Actions sync (`data/github.json`) displaying public repositories (`XAnalytics`, `Osint-Trace`, `x-lite-rust`), releases, and direct support triggers. |
| **Private OSINT Intake** | Methodology overview, demo reel, and structured quote form that forwards to a private Discord Webhook (via optional Cloudflare Worker) with instant clipboard + Discord fallback. |
| **Anonymous Pix Support** | Integrated LivePix (`d4rkprod`) section with crisp local SVG QR code, project selector, note builder, and zero personal name/CPF exposure on receipts. |
| **Live Discord & Steam** | Real-time Lanyard WebSocket presence ring + daily Steam Web API sync (`data/steam.json`). |
| **Audio Player & Lightbox** | Looping *Moonlight Sonata* with Web Audio FFT visualizer (auto-pauses on videos/external links), plus touch-swipe & zoomable Lightbox. |
| **Design (`D4RKProd`) & Archive** | Filterable graphic design masonry, `1080p60` motion showcase, personal gallery, full workstation spec, and 23 lazy-rendered certificates. |

### `03 // ARCHITECTURE`

```text
slicesec.me (GitHub Pages — Static + Strict CSP, zero innerHTML)
  ├── index.html                             # Formal Portfolio (Profile, Mission, GitHub, OSINT, Design, Pix, Certs)
  ├── blog.html                              # Informal / Personal Space (Tech Blog, Setup/Skills, Gallery, Steam, Inspirations)
  ├── styles.css / script.js                 # Shared monochrome glassmorphism UI, auto i18n, cross-page ⌘K, safe DOM Markdown
  ├── 404.html / robots.txt / sitemap.xml    # Custom themed 404 + SEO + PWA manifest
  ├── data/
  │   ├── blog.json                          # Initial seed posts for Field Notes & Tech Blog
  │   ├── portfolio.json                     # Certificates, design works, gallery & clips
  │   ├── github.json                        # Daily GitHub Actions repo snapshot
  │   ├── steam.json                         # Daily Steam Web API snapshot
  │   └── site-config.json                   # Public links & optional Worker API base URL
  ├── scripts/
  │   ├── update_github.py                   # Daily GitHub repo metadata collector
  │   ├── update_steam.py                    # Daily Steam Web API collector
  │   └── no_cache_server.py                 # Local no-cache dev server
  └── worker/                                # Cloudflare Worker (Blog CMS + views/likes, Discord relay, KV visits, LivePix webhook)
```

### `04 // SECURITY & PERFORMANCE`

- Strict Content Security Policy (`default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-src 'none'`, `upgrade-insecure-requests`).
- Zero `innerHTML` usage — all dynamic views are built with DOM APIs and `textContent`.
- All images optimized as WebP (including animated Steam avatar frame) with explicit `width`/`height` dimensions, lazy loading below the fold, and `faststart` MP4 clips.
- Respects `prefers-reduced-motion`, full `:focus-visible` keyboard navigation, and SHA-pinned GitHub Actions workflows.

---

<div align="center">
  <sub><code>slicesec.me</code> • <a href="https://github.com/igormfs">@igormfs</a> • 知性第一</sub>
</div>
