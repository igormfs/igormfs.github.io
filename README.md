<div align="center">

<img src="assets/frieren/frieren_banner.png" alt="slicesec.me — Frieren Monochrome Banner" width="100%" />

<br />

# `slicesec.me` — 葬送のフリーレン // Archive

**Portfólio pessoal, hub OSINT, integrações ao vivo e acervo criativo de Igor (`@slicesec` / `ID4RKProducer`).**

[![Live Site](https://img.shields.io/badge/LIVE-slicesec.me-0b0b0e?style=for-the-badge&logo=githubpages&logoColor=white)](https://slicesec.me)
[![Discord Lanyard](https://img.shields.io/badge/DISCORD-Lanyard_Live-141418?style=for-the-badge&logo=discord&logoColor=white)](https://discord.com/users/1546318824263909418)
[![Steam Sync](https://img.shields.io/badge/STEAM-Daily_Web_API-141418?style=for-the-badge&logo=steam&logoColor=white)](https://steamcommunity.com/profiles/76561198978716175/)
[![X](https://img.shields.io/badge/X-@sliceofsec-141418?style=for-the-badge&logo=x&logoColor=white)](https://x.com/sliceofsec)

*"antes de tudo, **INTELIGÊNCIA.**"*

</div>

---

## Visão Geral

Site estático em estética **Dark Anime Monochrome** (`Sousou no Frieren`) hospedado no GitHub Pages com domínio próprio em **[slicesec.me](https://slicesec.me)**.

### Principais Recursos & Integrações

- **Presença ao Vivo do Discord (`Lanyard REST + WebSocket`)**  
  Indicador dinâmico no avatar (verde quando online, cinza quando offline) e exibição automática de atividades ativas (Spotify, jogos ou status personalizado) em tempo real.
- **Sincronização Diária Automática da Steam (`GitHub Actions + Steam Web API`)**  
  Workflow agendado em [`.github/workflows/update-steam.yml`](.github/workflows/update-steam.yml) executa [`scripts/update_steam.py`](scripts/update_steam.py) todos os dias usando `STEAM_API_KEY` armazenada em *Repository Secrets*, atualizando [`data/steam.json`](data/steam.json) com horas jogadas, jogos em destaque e atividade recente.
- **Player de Áudio Flutuante com Visualizador FFT (`Web Audio API`)**  
  Reprodução em loop de *Moonlight Sonata*, volume padrão em `70%`, pausa automática ao abrir links externos ou iniciar vídeos e retomada inteligente ao pausar/fechar o vídeo.
- **Investigação Particular (OSINT) & Portfólio**  
  Apresentação de metodologia OSINT com vídeo demonstrativo e chamada direta para orçamento via Discord (`@slicesec`).
- **Inspirações, Setup, Galeria & Design (`D4RKProd`)**  
  - Cards de inspirações com player sob demanda (`preload="none"`).  
  - Setup detalhado com stack de IA agêntica, skills e regras de operação.  
  - Galeria e acervo de design gráfico com filtro monocromático em repouso e cor total ao passar o mouse ou ampliar no lightbox, além de showcase motion reel `1080p60`.
- **Certificados & Badges (`Lazy Render`)**  
  Acordeão recolhido por padrão no rodapé da página com 23 certificados (identidade preservada com censura cirúrgica de dados pessoais) renderizados sob demanda.

---

## Estrutura do Projeto

```text
.
├── index.html                          # Estrutura semântica e módulos principais
├── styles.css                          # Tema monocromático glassmorphism & animações GPU
├── script.js                           # Player FFT, Lanyard WS, Steam loader, Galeria & Certs
├── CNAME                               # Domínio customizado (slicesec.me)
├── data/
│   └── steam.json                      # Snapshot sincronizado via Steam Web API
├── scripts/
│   ├── update_steam.py                 # Coletor diário da Steam Web API
│   └── no_cache_server.py              # Servidor local de desenvolvimento sem cache
├── .github/
│   └── workflows/
│       └── update-steam.yml            # Cron diário no GitHub Actions
└── assets/
    ├── audio/                          # Trilha e capa do player
    ├── badges/                         # Badges de certificações
    ├── certificates/                   # 23 certificados em miniatura
    ├── design/                         # Artes Behance/DeviantArt + Motion Showcase MP4
    ├── frieren/                        # Avatares, banner 4:1 e camadas pré-desfocadas
    ├── gallery/                        # Fotos da galeria pessoal
    ├── inspiration/                    # Retratos 4:3 e vídeos das inspirações
    ├── osint/                          # Vídeo portfólio OSINT
    └── steam/                          # Avatar, moldura, prêmios e medalhas Steam
```

---

<div align="center">
  <sub><code>slicesec.me</code> • Igor • 2026</sub>
</div>
