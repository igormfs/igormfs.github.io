// === CONFIGURAÇÃO DISCORD PRESENCE (Lanyard API) ===
// ID configurado: 1546318824263909418 (@slicesec)
// Basta entrar 1x em https://discord.gg/lanyard com a conta @slicesec para ativar o status ao vivo.
// ID fixo (sem override por query string para impedir spoof de presença via link)
const DISCORD_USER_ID = "1546318824263909418";
const DISCORD_ID_OK = /^\d{17,20}$/.test(DISCORD_USER_ID);

// === DADOS FALLBACK DA STEAM (caso aberto localmente sem HTTP server; via HTTP usa data/steam.json) ===
const STEAM_FALLBACK = {
  personaName: "ID4RKProducer",
  level: 10,
  onlineState: "Online",
  currentGame: "",
  syncMode: "steam-web-api",
  updatedAt: "2026-12-21T00:25:46Z",
  stats: { games: 90, dlcs: 39, reviews: 4, wishlist: 94 },
  highlights: [
    {
      appid: 1903340,
      name: "Clair Obscur: Expedition 33",
      hoursForever: 25.7,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1903340/be3305b02d4db0dffa3458537118423bf2792d7e/header.jpg?t=1797521634",
      tag: "Destaque"
    },
    {
      appid: 319630,
      name: "Life is Strange™",
      hoursForever: 39.9,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/319630/header.jpg?t=1772725755",
      tag: "Destaque"
    },
    {
      appid: 532210,
      name: "Life is Strange 2",
      hoursForever: 13.5,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/532210/header.jpg?t=1771868183",
      tag: "Destaque"
    },
    {
      appid: 2344520,
      name: "Diablo® IV",
      hoursForever: 61.3,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2344520/80f21a42e378b93e8fbb68ee43103be8ab84891b/header.jpg?t=1796148026",
      tag: "Destaque"
    }
  ],
  recent: [
    {
      appid: 1244090,
      name: "Sea of Stars: Sunset Edition",
      hoursForever: 1.8,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1244090/2e96ccd2714fafb5a8df7ddd97ff01fef2096b29/header.jpg?t=1796951944",
      tag: "Recente"
    },
    {
      appid: 3722330,
      name: "Shift At Midnight",
      hoursForever: 1.7,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3722330/49ecbe3893d5369ffedb17dc3d14a47d702f883a/header_alt_assets_2.jpg?t=1797350071",
      tag: "Recente"
    },
    {
      appid: 1903340,
      name: "Clair Obscur: Expedition 33",
      hoursForever: 25.7,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1903340/be3305b02d4db0dffa3458537118423bf2792d7e/header.jpg?t=1797521634",
      tag: "Recente"
    },
    {
      appid: 1147560,
      name: "Skul: The Hero Slayer",
      hoursForever: 0.8,
      image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1147560/header.jpg?t=1774420210",
      tag: "Recente"
    }
  ]
};

// 23 Certificados (renderizados sob demanda somente ao expandir o acordeão final!)
const CERTIFICATES = [
  { title: "Introdução ao Pentest na Prática", issuer: "Desec Security", date: "29/11/2026", hours: "2h", category: "cyber", image: "assets/certificates/cert_25_desec_introducao_pentest.png" },
  { title: "Potencializando Sua Jornada com IA e Agentes", issuer: "DIO", date: "06/11/2026", hours: "7h", category: "ai", image: "assets/certificates/cert_21_potencializando_sua_jornada_com_intelig_ncia_artif.png" },
  { title: "Building with the Claude API", issuer: "Anthropic (Claude Academy)", date: "05/11/2026", hours: "Badge", category: "ai", image: "assets/certificates/cert_24_claude_academy_badge_building_with_the_claude_api.png" },
  { title: "Imersão Engenharia de Software: Dev na Era da IA", issuer: "Alura", date: "04/11/2026", hours: "4h", category: "ai", image: "assets/certificates/cert_03_alura_imers_o_engenharia_de_software_dev_na_era_da.png" },
  { title: "Por Dentro da Segurança Cibernética", issuer: "SENAI-SP", date: "31/10/2026", hours: "4h", category: "cyber", image: "assets/certificates/cert_06_certificado_por_dentro_da_seguran_a_cibern_tic.png" },
  { title: "Prevenção e Reação aos Incidentes Cibernéticos", issuer: "SENAI-SP", date: "31/10/2026", hours: "4h", category: "cyber", image: "assets/certificates/cert_07_certificado_preven_o_e_rea_o_aos_incidentes_cibern.png" },
  { title: "Regulamentação da LGPD e Atuação da ANPD", issuer: "SENAI-SP", date: "31/10/2026", hours: "4h", category: "cyber", image: "assets/certificates/cert_08_certificado_regulamenta_o_da_lgpd_e_atua_o_da_anp.png" },
  { title: "Cumulus Linux Essentials", issuer: "NVIDIA", date: "25/10/2026", hours: "Badge", category: "net", image: "assets/certificates/cert_19_nvidia_cumulus_linux_essentials.png" },
  { title: "Introduction to Networking", issuer: "NVIDIA", date: "25/10/2026", hours: "Cert.", category: "net", image: "assets/certificates/cert_20_nvidia_introduction_to_networking.png" },
  { title: "CyBR — Princípios de Cibersegurança", issuer: "SENAI-SP", date: "24/10/2026", hours: "8h", category: "cyber", image: "assets/certificates/cert_05_certificado_cybr_princ_pios_de_ciberseguran.png" },
  { title: "Play It Safe: Manage Security Risks", issuer: "Google / Coursera", date: "17/10/2026", hours: "Google", category: "cyber", image: "assets/certificates/cert_15_google_play_it_safe_manage_security_risks.png" },
  { title: "Foundations of Cybersecurity", issuer: "Google / Coursera", date: "12/10/2026", hours: "Google", category: "cyber", image: "assets/certificates/cert_14_google_foundations_of_cybersecurity.png" },
  { title: "Introduction to OSINT", issuer: "Centri / OSINT", date: "03/10/2026", hours: "OSINT", category: "cyber", image: "assets/certificates/cert_17_introduction_to_osint_course.png" },
  { title: "Aceleração Santander — Segurança em Vibe Coding", issuer: "Santander / DIO", date: "16/07/2026", hours: "2h", category: "cyber", image: "assets/certificates/cert_01_acelera_o_santander_boas_pr_tias_de_seguran_a_em_v.png" },
  { title: "Aceleração Santander — Cibersegurança do Zero à Prática", issuer: "Santander / DIO", date: "16/07/2026", hours: "2h", category: "cyber", image: "assets/certificates/cert_02_acelera_o_santander_ciberseguran_a_do_zero_pr_tica.png" },
  { title: "Bootcamp Bradesco — GenAI, Dados & Cyber", issuer: "Bradesco / DIO", date: "11/07/2026", hours: "1h", category: "ai", image: "assets/certificates/cert_04_boas_vindas_ao_bootcamp_bradesco_genai_dados_cyber.png" },
  { title: "Começando com o Cisco Packet Tracer", issuer: "Cisco NetAcad", date: "06/07/2026", hours: "Badge", category: "net", image: "assets/certificates/cert_13_getting_started_with_cisco_packet_tracer_certifica.png" },
  { title: "Hacking para Iniciantes", issuer: "Hacking Club", date: "05/07/2026", hours: "8h", category: "cyber", image: "assets/certificates/cert_16_hacking_para_iniciantes.png" },
  { title: "Qualidade no Atendimento", issuer: "CIEE-RS", date: "01/07/2021", hours: "2h", category: "other", image: "assets/certificates/cert_22_qualidade_no_atendimento.png" },
  { title: "Comunicação: Fator de Crescimento", issuer: "CIEE-RS", date: "21/06/2021", hours: "2h", category: "other", image: "assets/certificates/cert_09_comunica_o.png" },
  { title: "Marketing Pessoal", issuer: "CIEE-RS", date: "21/06/2021", hours: "2h", category: "other", image: "assets/certificates/cert_18_marketing.png" },
  { title: "Informática Básica — Word Módulo III", issuer: "CIEE-RS", date: "21/06/2021", hours: "2h", category: "other", image: "assets/certificates/cert_23_word_b_sico.png" },
  { title: "Curso Design Gráfico Completo", issuer: "Udemy", date: "24/05/2021", hours: "33h", category: "other", image: "assets/certificates/cert_12_design_gr_fico.png" }
];

// Vídeos das 3 Inspirações
const IDOL_VIDEOS = {
  goggins: {
    name: "David Goggins — 3 Vídeos Selecionados",
    videos: [
      { label: "Corte 01 // Goggins", src: "assets/inspiration/goggins 1.mp4", poster: "assets/inspiration/thumb_goggins_1.jpg" },
      { label: "Corte 02 // Goggins", src: "assets/inspiration/goggins 2.mp4", poster: "assets/inspiration/thumb_goggins_2.jpg" },
      { label: "Corte 03 // Goggins", src: "assets/inspiration/goggins 3.mp4", poster: "assets/inspiration/thumb_goggins_3.jpg" }
    ]
  },
  cadar: {
    name: "Major Cadar — 3 Vídeos Selecionados",
    videos: [
      { label: "Corte 01 // Major Cadar", src: "assets/inspiration/cadar 1.mp4", poster: "assets/inspiration/thumb_cadar_1.jpg" },
      { label: "Corte 02 // Major Cadar", src: "assets/inspiration/cadar 2.mp4", poster: "assets/inspiration/thumb_cadar_2.jpg" },
      { label: "Corte 03 // Major Cadar", src: "assets/inspiration/cadar 3.mp4", poster: "assets/inspiration/thumb_cadar_3.jpg" }
    ]
  },
  ernesto: {
    name: "Major Ernesto Reis — 3 Vídeos Selecionados",
    videos: [
      { label: "Corte 01 // Major Ernesto Reis", src: "assets/inspiration/ernesto 1.mp4", poster: "assets/inspiration/thumb_ernesto_1.jpg" },
      { label: "Corte 02 // Major Ernesto Reis", src: "assets/inspiration/ernesto 2.mp4", poster: "assets/inspiration/thumb_ernesto_2.jpg" },
      { label: "Corte 03 // Major Ernesto Reis", src: "assets/inspiration/ernesto 3.mp4", poster: "assets/inspiration/thumb_ernesto_3.jpg" }
    ]
  }
};

// Trabalhos de Design Gráfico em proporção integral
const DESIGN_WORKS = [
  { title: "Cesar MC — Do Morro do Quadro pro Mundo", tag: "Behance • Poster Full", image: "assets/design/full_cesar_full_1.png" },
  { title: "Akashi Cruz — Editorial Flyer", tag: "DeviantArt • Poster Full", image: "assets/design/da_01.jpg" },
  { title: "Pawns — Classroom of the Elite", tag: "DeviantArt • Manipulation", image: "assets/design/da_09.jpg" },
  { title: "More Than 20M of Views", tag: "Behance • Showcase", image: "assets/design/bh_195493541.jpg" },
  { title: "Hikki Incolor — Monochrome Edit", tag: "Behance • Anime Banner", image: "assets/design/full_anime_full_2.png" },
  { title: "Frieren Banner — D4RK Prod", tag: "DeviantArt • 2024", image: "assets/design/da_frieren_2024.jpg" },
  { title: "Sakura Flowers — Yae Miko", tag: "DeviantArt • Anime Edit", image: "assets/design/da_07.jpg" },
  { title: "Kenpachi / Crimson Fury", tag: "Behance • Anime Art", image: "assets/design/full_anime_full_1.png" },
  { title: "Marketing Thumbnails", tag: "Behance • YouTube CTR", image: "assets/design/bh_195099037.png" },
  { title: "The Coffin of Andy & Leyley", tag: "Behance • Cover Art", image: "assets/design/bh_200288779.png" },
  { title: "Fanit Music — Geek Rap Thumb", tag: "Behance • Most Viewed", image: "assets/design/full_most_full_2.png" },
  { title: "Rockstar! — D4RK Prod", tag: "DeviantArt • Poster Art", image: "assets/design/da_08.jpg" }
];

// Galeria Pessoal (6 registros em assets/gallery/)
const GALLERY_PHOTOS = [
  { slot: "01", title: "Serviço Militar", caption: "Disciplina e prontidão", src: "assets/gallery/WhatsApp%20Image%202026-12-12%20at%2008.28.47.jpeg" },
  { slot: "02", title: "Disciplina é Liberdade", caption: "Jocko Willink • Em serviço", src: "assets/gallery/livro.jpeg" },
  { slot: "03", title: "Farda & Terminal", caption: "sudo · Dualidade militar e código", src: "assets/gallery/WhatsApp%20Image%202026-12-12%20at%2008.28.49.jpeg" },
  { slot: "04", title: "Cyber Sigilism Ink", caption: "Arte e identidade", src: "assets/gallery/WhatsApp%20Image%202026-12-12%20at%2008.28.48.jpeg" },
  { slot: "05", title: "Hand Ink & Relógio", caption: "Detalhe", src: "assets/gallery/tatuagem%202.jpeg" },
  { slot: "06", title: "Shape & Treino", caption: "Constância física", src: "assets/gallery/costas.jpeg" }
];

// === PROJETOS OPEN-SOURCE (dados reais do GitHub @igormfs) ===
const LIVEPIX_URL = "https://livepix.gg/d4rkprod";
const PROJECTS = [
  {
    name: "XAnalytics",
    supportKey: "XAnalytics",
    language: "Python",
    version: "v1.0.0",
    description: "Dashboard local-first de analytics para contas do X, arquivo de mídia, gerenciador de bookmarks e cofre criptografado.",
    topics: ["analytics", "desktop-app", "fastapi", "local-first", "privacy"],
    repoUrl: "https://github.com/igormfs/XAnalytics",
    releaseUrl: "https://github.com/igormfs/XAnalytics/releases/tag/v1.0.0"
  },
  {
    name: "Osint-Trace",
    supportKey: "Osint-Trace",
    language: "Python",
    version: "Open-Source",
    description: "Framework de investigação OSINT focado em coleta estruturada de evidências, análise, verificação de integridade e relatórios.",
    topics: ["osint", "cybersecurity", "digital-forensics", "investigation"],
    repoUrl: "https://github.com/igormfs/Osint-Trace",
    releaseUrl: ""
  },
  {
    name: "x-lite-rust",
    supportKey: "x-lite-rust",
    language: "Rust",
    version: "v0.1.0",
    description: "Wrapper desktop leve para o X (x.com) em Rust + Tauri v2, com system tray e gerenciamento de memória do WebView2 no Windows.",
    topics: ["rust", "tauri-v2", "windows", "lightweight"],
    repoUrl: "https://github.com/igormfs/x-lite-rust",
    releaseUrl: "https://github.com/igormfs/x-lite-rust/releases/tag/v0.1.0"
  }
];

// === 1. PLAYER DE MÚSICA (70% padrão, loop, Mini EQ reativo Web Audio + economia de CPU) ===
const bgMusic = document.getElementById("bg-music");
const musicPill = document.getElementById("music-pill");
const volSlider = document.getElementById("music-volume");
const muteBtn = document.getElementById("music-mute-btn");
const volOnIcon = document.getElementById("vol-icon-on");
const volOffIcon = document.getElementById("vol-icon-off");
const playToggleBtn = document.getElementById("music-toggle-btn");
const musicBtnIcon = document.getElementById("music-btn-icon");
const musicStatusLabel = document.getElementById("music-status-label");
const progressCircle = document.getElementById("music-progress-circle");
const eqBars = Array.from(document.querySelectorAll("#music-eq .eq-bar"));

bgMusic.volume = 0.7;
let lastVolume = 0.7;

let audioCtx = null;
let analyser = null;
let freqData = null;
let eqPhase = 0;
let eqRafId = null;

function ensureAudioAnalyser() {
  if (audioCtx || !window.location.protocol.startsWith("http")) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    const src = audioCtx.createMediaElementSource(bgMusic);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.74;
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
  } catch {
    audioCtx = null;
    analyser = null;
  }
}

function resetEqBars() {
  eqBars.forEach((b) => {
    b.style.height = "4px";
  });
}

function stopEqLoop() {
  if (eqRafId !== null) {
    cancelAnimationFrame(eqRafId);
    eqRafId = null;
  }
  resetEqBars();
}

function startEqLoop() {
  if (eqRafId !== null || document.hidden || bgMusic.paused) return;
  eqRafId = requestAnimationFrame(animateMiniEq);
}

function animateMiniEq() {
  eqRafId = null;
  const playing = !bgMusic.paused;
  const volFactor = bgMusic.muted ? 0 : bgMusic.volume;

  if (document.hidden || !playing || volFactor === 0) {
    resetEqBars();
    return;
  }

  if (analyser && freqData) {
    analyser.getByteFrequencyData(freqData);
    const bandRanges = [[1, 2], [3, 4], [5, 6], [7, 9], [10, 13], [14, 18], [19, 26]];
    const bandGain = [0.68, 0.80, 0.94, 1.08, 1.25, 1.48, 1.85];
    let energySum = 0;

    const heights = bandRanges.map(([start, end], i) => {
      let sum = 0;
      const count = end - start + 1;
      for (let b = start; b <= end; b++) sum += freqData[b] || 0;
      const avg = sum / count;
      energySum += avg;
      const norm = Math.min(1, (avg * bandGain[i]) / 255);
      const shaped = Math.pow(norm, 1.18);
      return Math.max(4, Math.min(22, Math.round(4 + shaped * 17)));
    });

    if (energySum > 0) {
      eqBars.forEach((bar, i) => {
        bar.style.height = `${heights[i]}px`;
      });
      eqRafId = requestAnimationFrame(animateMiniEq);
      return;
    }
  }

  eqPhase += 0.14;
  eqBars.forEach((bar, i) => {
    const wave = 0.45 + 0.45 * Math.sin(eqPhase + i * 0.85) * Math.cos(eqPhase * 0.37 + i);
    const px = Math.max(4, Math.round(4 + wave * 12 * Math.max(0.45, volFactor)));
    bar.style.height = `${px}px`;
  });
  eqRafId = requestAnimationFrame(animateMiniEq);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopEqLoop();
  else if (!bgMusic.paused && !bgMusic.muted && bgMusic.volume > 0) startEqLoop();
});

function syncPlayerUI() {
  const playing = !bgMusic.paused;
  musicPill.classList.toggle("playing", playing);
  musicBtnIcon.textContent = playing ? "❚❚" : "▶";
  musicStatusLabel.textContent = playing ? "Tocando agora · 音楽" : "Pausada · 待機";
  const muted = bgMusic.muted || bgMusic.volume === 0;
  volOnIcon.classList.toggle("hidden", muted);
  volOffIcon.classList.toggle("hidden", !muted);
  if (playing && !muted) startEqLoop();
  else stopEqLoop();
}

function startSiteMusic() {
  ensureAudioAnalyser();
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  bgMusic.play().then(syncPlayerUI).catch(syncPlayerUI);
}

function pauseSiteMusic() {
  if (!bgMusic.paused) {
    bgMusic.pause();
    syncPlayerUI();
  }
}

let resumeMusicAfterVideo = false;
let resumeTimer = null;

function restoreMusicIfWanted() {
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => {
    const anyVideoPlaying = Array.from(document.querySelectorAll("video")).some((v) => !v.paused && !v.ended);
    if (!anyVideoPlaying && resumeMusicAfterVideo) {
      resumeMusicAfterVideo = false;
      startSiteMusic();
    }
  }, 90);
}

playToggleBtn.addEventListener("click", () => {
  resumeMusicAfterVideo = false;
  if (bgMusic.paused) startSiteMusic();
  else pauseSiteMusic();
});

volSlider.addEventListener("input", () => {
  const v = Number(volSlider.value);
  bgMusic.volume = v;
  bgMusic.muted = v === 0;
  if (v > 0) lastVolume = v;
  syncPlayerUI();
});

muteBtn.addEventListener("click", () => {
  if (bgMusic.muted || bgMusic.volume === 0) {
    bgMusic.muted = false;
    bgMusic.volume = lastVolume || 0.7;
    volSlider.value = String(bgMusic.volume);
  } else {
    lastVolume = bgMusic.volume;
    bgMusic.muted = true;
    volSlider.value = "0";
  }
  syncPlayerUI();
});

bgMusic.addEventListener("timeupdate", () => {
  if (!bgMusic.duration) return;
  const pct = bgMusic.currentTime / bgMusic.duration;
  progressCircle.style.strokeDashoffset = String(100.5 * (1 - pct));
});

// Interromper música ao clicar em qualquer link externo ("um dos sites")
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[target="_blank"]');
  if (link) pauseSiteMusic();
});

// Interromper música se algum vídeo começar a tocar e retomar ao pausar/terminar caso estivesse tocando antes
document.addEventListener("play", (e) => {
  if (e.target && e.target.tagName === "VIDEO") {
    clearTimeout(resumeTimer);
    if (!bgMusic.paused) {
      resumeMusicAfterVideo = true;
      pauseSiteMusic();
    }
    document.querySelectorAll("video").forEach((v) => {
      if (v !== e.target && !v.paused) v.pause();
    });
  }
}, true);

["pause", "ended"].forEach((evName) => {
  document.addEventListener(evName, (e) => {
    if (e.target && e.target.tagName === "VIDEO") {
      restoreMusicIfWanted();
    }
  }, true);
});

// === 2. SPLASH SCREEN ===
const enterOverlay = document.getElementById("enter-overlay");
const enterSilentBtn = document.getElementById("enter-silent-btn");
let splashActive = true;
function dismissSplash(withMusic = true) {
  if (!splashActive) return;
  enterOverlay.classList.add("hidden");
  splashActive = false;
  if (withMusic) startSiteMusic();
  else syncPlayerUI();
}
enterSilentBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  dismissSplash(false);
});
enterOverlay.addEventListener("click", () => dismissSplash(true));
enterOverlay.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") dismissSplash(true);
});

// === 3. DISCORD PRESENCE + RICH PRESENCE AO VIVO (Lanyard REST + WebSocket) ===
const discordDotHero = document.getElementById("discord-status-dot");
const discordMiniDot = document.getElementById("discord-mini-dot");
const discordPill = document.getElementById("discord-presence-pill");
const discordTextEl = document.getElementById("discord-presence-text");
const steamOnlineEl = document.getElementById("steam-online-label");

const STATUS_LABELS = {
  online: "Online no Discord",
  idle: "Ausente no Discord",
  dnd: "Não perturbe no Discord",
  offline: "Offline"
};

function setDiscordOfflineUI() {
  discordDotHero.className = "status-dot status-offline";
  discordDotHero.title = "Offline no Discord";
  discordMiniDot.className = "discord-dot-mini offline";
  // Nunca mostrar card escrito Offline; apenas bolinha cinza
  discordPill.classList.add("hidden");
  discordTextEl.textContent = "";
}

function applyDiscordPresence(data) {
  if (!data || !data.discord_status) return;
  const st = data.discord_status;
  if (st === "offline") {
    setDiscordOfflineUI();
    return;
  }

  discordDotHero.className = `status-dot status-${st}`;
  discordDotHero.title = STATUS_LABELS[st] || "Online";
  discordMiniDot.className = `discord-dot-mini ${st}`;

  // Mostrar card de atividade somente se houver atividade real (Spotify, Jogo, App ou Status Customizado)
  let activitySummary = "";
  if (data.listening_to_spotify && data.spotify) {
    activitySummary = `Ouvindo no Spotify: ${data.spotify.song} — ${data.spotify.artist}`;
  } else if (Array.isArray(data.activities) && data.activities.length > 0) {
    const rich = data.activities.find((a) => a.type === 0)
      || data.activities.find((a) => a.type === 2)
      || data.activities.find((a) => a.type === 3)
      || data.activities.find((a) => a.type === 4);

    if (rich) {
      if (rich.type === 4 && (rich.state || rich.emoji)) {
        const em = rich.emoji && !rich.emoji.id ? `${rich.emoji.name} ` : "";
        activitySummary = `${em}${rich.state || ""}`.trim();
      } else if (rich.name) {
        const extra = rich.details || rich.state || "";
        const verb = rich.type === 2 ? "Ouvindo" : rich.type === 3 ? "Assistindo" : "Jogando / Ativo:";
        activitySummary = `${verb} ${rich.name}${extra ? ` · ${extra}` : ""}`;
        if (rich.type === 0 && steamOnlineEl) {
          steamOnlineEl.textContent = `● Em atividade: ${rich.name}`;
          steamOnlineEl.classList.add("in-game");
        }
      }
    }
  }

  if (activitySummary) {
    discordTextEl.textContent = activitySummary;
    discordPill.classList.remove("hidden");
  } else {
    discordPill.classList.add("hidden");
  }
}

function initDiscordPresence() {
  if (!DISCORD_ID_OK) {
    setDiscordOfflineUI();
    return;
  }

  fetch(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`, { cache: "no-store" })
    .then((r) => r.json())
    .then((j) => {
      if (j && j.success && j.data) {
        applyDiscordPresence(j.data);
      } else {
        setDiscordOfflineUI();
      }
    })
    .catch(() => {
      setDiscordOfflineUI();
    });

  let ws;
  let hbTimer;
  function connectWs() {
    try {
      ws = new WebSocket("wss://api.lanyard.rest/socket");
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.op === 1) {
          const interval = (msg.d && msg.d.heartbeat_interval) || 30000;
          clearInterval(hbTimer);
          hbTimer = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ op: 3 }));
          }, interval);
          ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_USER_ID } }));
        } else if (msg.op === 0 && (msg.t === "INIT_STATE" || msg.t === "PRESENCE_UPDATE")) {
          if (msg.d && msg.d.discord_status) applyDiscordPresence(msg.d);
        }
      };
      ws.onclose = () => {
        clearInterval(hbTimer);
        setTimeout(connectWs, 10000);
      };
    } catch {
      setDiscordOfflineUI();
    }
  }
  connectWs();
}
initDiscordPresence();

// === 4. STEAM DASHBOARD DINÂMICO (data/steam.json atualizado diariamente + 4 Destaques + 4 Recentes) ===
function renderSteamGameCard(game) {
  const hrsText =
    typeof game.hoursForever === "number" && !Number.isNaN(game.hoursForever)
      ? `${game.hoursForever.toFixed(1)} hrs jogadas`
      : "Horas via API";

  // Construção 100% via DOM + textContent (sem innerHTML com dados externos)
  const appid = Number.parseInt(game.appid, 10);
  const name = String(game.name || "Steam").slice(0, 120);
  const tag = String(game.tag || "Steam").slice(0, 40);

  const a = document.createElement("a");
  a.className = "game-card";
  a.href = Number.isSafeInteger(appid) && appid > 0
    ? `https://store.steampowered.com/app/${appid}/`
    : "https://store.steampowered.com/";
  a.target = "_blank";
  a.rel = "noopener noreferrer";

  const img = document.createElement("img");
  img.src = safeSteamImage(game.image, appid);
  img.alt = name;
  img.loading = "lazy";
  img.decoding = "async";

  const info = document.createElement("div");
  info.className = "game-info";
  const h4 = document.createElement("h4");
  h4.textContent = name;
  const row = document.createElement("div");
  row.className = "game-hours-row";
  const tagEl = document.createElement("span");
  tagEl.textContent = tag;
  const hrsEl = document.createElement("span");
  hrsEl.className = "game-hours-badge";
  hrsEl.textContent = hrsText;

  row.append(tagEl, hrsEl);
  info.append(h4, row);
  a.append(img, info);
  return a;
}

// Aceita somente imagens HTTPS de CDNs oficiais da Steam
function safeSteamImage(url, appid) {
  try {
    const u = new URL(String(url));
    if (u.protocol === "https:" && /(^|\.)steamstatic\.com$/i.test(u.hostname)) return u.href;
  } catch {
    /* fallback abaixo */
  }
  return Number.isSafeInteger(appid) && appid > 0
    ? `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`
    : "assets/noise.png";
}

function applySteamPayload(data) {
  if (!data) return;
  document.getElementById("steam-level-pill").textContent = `NÍVEL ${data.level || 10}`;
  if (data.stats) {
    document.getElementById("steam-stat-games").textContent = data.stats.games ?? 43;
    document.getElementById("steam-stat-dlcs").textContent = data.stats.dlcs ?? 39;
    document.getElementById("steam-stat-reviews").textContent = data.stats.reviews ?? 4;
    document.getElementById("steam-stat-wishlist").textContent = data.stats.wishlist ?? 94;
  }

  if (data.currentGame) {
    steamOnlineEl.textContent = `● Em jogo: ${data.currentGame}`;
    steamOnlineEl.classList.add("in-game");
  } else {
    steamOnlineEl.textContent = `● ${data.onlineState || "Online"}`;
  }

  const syncMetaEl = document.getElementById("steam-sync-meta");
  if (data.updatedAt) {
    const dt = new Date(data.updatedAt);
    const fmt = Number.isNaN(dt.getTime()) ? data.updatedAt : dt.toLocaleDateString("pt-BR");
    syncMetaEl.textContent = `Último sync Steam: ${fmt} (${data.syncMode === "steam-web-api" ? "API Oficial" : "Perfil Público"})`;
  }

  const hGrid = document.getElementById("steam-highlights-grid");
  const rGrid = document.getElementById("steam-recent-grid");
  hGrid.replaceChildren();
  rGrid.replaceChildren();
  (data.highlights || []).slice(0, 4).forEach((g) => hGrid.appendChild(renderSteamGameCard(g)));
  (data.recent || []).slice(0, 4).forEach((g) => rGrid.appendChild(renderSteamGameCard(g)));
}

async function loadSteamData() {
  if (!window.location.protocol.startsWith("http")) {
    applySteamPayload(STEAM_FALLBACK);
    return;
  }
  try {
    const res = await fetch("data/steam.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Steam JSON HTTP " + res.status);
    const json = await res.json();
    applySteamPayload(json);
  } catch {
    applySteamPayload(STEAM_FALLBACK);
  }
}
loadSteamData();

// === 5. CONTADOR DE VISUALIZAÇÕES (Persistente global + proteção contra F5 repetido) ===
const visitCountEl = document.getElementById("visit-count");
async function updateVisitCounter() {
  const sessionKey = "slicesec_visited_session";
  const alreadyHit = sessionStorage.getItem(sessionKey) === "1";
  const endpoint = alreadyHit
    ? "https://countapi.mileshilliard.com/api/v1/get/slicesec_me_visits"
    : "https://countapi.mileshilliard.com/api/v1/hit/slicesec_me_visits";

  try {
    const res = await fetch(endpoint, { cache: "no-store" });
    if (!res.ok) throw new Error("Counter HTTP " + res.status);
    const data = await res.json();
    if (typeof data.value !== "undefined") {
      visitCountEl.textContent = Number(data.value).toLocaleString("pt-BR");
      sessionStorage.setItem(sessionKey, "1");
      localStorage.setItem("slicesec_visits_cache", String(data.value));
      return;
    }
  } catch {
    let localCount = Number(localStorage.getItem("slicesec_visits_cache") || "0");
    if (!alreadyHit) {
      localCount += 1;
      localStorage.setItem("slicesec_visits_cache", String(localCount));
      sessionStorage.setItem(sessionKey, "1");
    }
    visitCountEl.textContent = Math.max(1, localCount).toLocaleString("pt-BR");
  }
}
updateVisitCounter();

// === 6. TOAST & COPIAR DISCORD ===
const toast = document.getElementById("toast");
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

async function copyDiscordHandle() {
  try {
    await navigator.clipboard.writeText("slicesec");
    showToast("Discord copiado: @slicesec");
  } catch {
    showToast("Discord: @slicesec");
  }
}
document.getElementById("copy-discord").addEventListener("click", copyDiscordHandle);
document.getElementById("osint-discord-cta").addEventListener("click", copyDiscordHandle);

// === 7. MODAL LIGHTBOX (com navegação ← → e contador) ===
const modal = document.getElementById("media-modal");
const modalImg = document.getElementById("modal-img");
const modalTitle = document.getElementById("modal-title");
const modalSub = document.getElementById("modal-sub");
const modalPrev = document.getElementById("modal-prev");
const modalNext = document.getElementById("modal-next");
const modalCounter = document.getElementById("modal-counter");

let modalItems = [];
let modalIndex = 0;

function renderModalCurrent() {
  const item = modalItems[modalIndex];
  if (!item) return;
  modalImg.src = item.src;
  modalImg.alt = item.title || "Visualização ampliada";
  modalTitle.textContent = item.title || "";
  modalSub.textContent = item.sub || "";
  const multi = modalItems.length > 1;
  modalPrev.classList.toggle("hidden", !multi);
  modalNext.classList.toggle("hidden", !multi);
  modalCounter.classList.toggle("hidden", !multi);
  if (multi) {
    modalCounter.textContent = `${modalIndex + 1} / ${modalItems.length}`;
  }
}

function openModal(imgSrc, title, sub, items = null, startIndex = 0) {
  if (Array.isArray(items) && items.length > 0) {
    modalItems = items;
    modalIndex = Math.max(0, Math.min(items.length - 1, startIndex));
  } else {
    modalItems = [{ src: imgSrc, title, sub }];
    modalIndex = 0;
  }
  renderModalCurrent();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function stepModal(delta) {
  if (modalItems.length <= 1) return;
  modalIndex = (modalIndex + delta + modalItems.length) % modalItems.length;
  renderModalCurrent();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

modalPrev.addEventListener("click", () => stepModal(-1));
modalNext.addEventListener("click", () => stepModal(1));
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-close-bg").addEventListener("click", closeModal);
document.addEventListener("keydown", (e) => {
  if (!modal.classList.contains("open")) return;
  if (e.key === "Escape") closeModal();
  else if (e.key === "ArrowLeft") stepModal(-1);
  else if (e.key === "ArrowRight") stepModal(1);
});

const certModalItems = CERTIFICATES.map((c) => ({
  src: c.image,
  title: c.title,
  sub: `${c.issuer} • ${c.date} • ${c.hours}`
}));

document.querySelectorAll(".cred-badge[data-cert-idx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.certIdx);
    const c = CERTIFICATES[idx];
    if (c) openModal(c.image, c.title, `${c.issuer} • ${c.date} • ${c.hours}`, certModalItems, idx);
  });
});

// === 7.5 PROJETOS OPEN-SOURCE & APOIO LIVEPIX ===
let supportTarget = "Geral / Red Team";
let supportAmount = "R$ 15";
const supportPanel = document.getElementById("support-panel");
const supportTargetChips = Array.from(document.querySelectorAll("#support-target-chips .support-chip"));
const supportAmountChips = Array.from(document.querySelectorAll("#support-amount-chips .support-chip"));
const supportNoteInput = document.getElementById("support-note-input");
const supportNoteCount = document.getElementById("support-note-count");
const supportPreview = document.getElementById("support-preview");

function buildSupportMessage() {
  const raw = (supportNoteInput.value || "").trim();
  const valPart = supportAmount && supportAmount !== "Livre" ? ` · ${supportAmount}` : "";
  if (raw) return `[${supportTarget}${valPart}] ${raw}`;
  return `[${supportTarget}${valPart}] Apoio via slicesec.me`;
}

function updateSupportUI() {
  supportTargetChips.forEach((btn) => btn.classList.toggle("active", btn.dataset.target === supportTarget));
  supportAmountChips.forEach((btn) => btn.classList.toggle("active", btn.dataset.amount === supportAmount));
  supportNoteCount.textContent = `${supportNoteInput.value.length} / 160`;
  supportPreview.textContent = `Recado pronto: ${buildSupportMessage()}`;
}

function jumpToSupport(targetName) {
  if (targetName) {
    supportTarget = targetName;
    updateSupportUI();
  }
  const sec = document.getElementById("apoiar");
  if (sec) {
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
    supportPanel.classList.remove("support-pulse");
    void supportPanel.offsetWidth;
    supportPanel.classList.add("support-pulse");
    setTimeout(() => supportPanel.classList.remove("support-pulse"), 1800);
  }
}

supportTargetChips.forEach((btn) => {
  btn.addEventListener("click", () => {
    supportTarget = btn.dataset.target || "Geral / Red Team";
    updateSupportUI();
  });
});

supportAmountChips.forEach((btn) => {
  btn.addEventListener("click", () => {
    supportAmount = btn.dataset.amount || "R$ 15";
    updateSupportUI();
  });
});

supportNoteInput.addEventListener("input", updateSupportUI);

async function copyText(value, successMsg) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(successMsg);
  } catch {
    showToast(value.slice(0, 60));
  }
}

document.getElementById("support-copy-note-btn").addEventListener("click", () => {
  copyText(buildSupportMessage(), "Recado copiado — cole no LivePix!");
});
document.getElementById("support-copy-link-btn").addEventListener("click", () => {
  copyText(LIVEPIX_URL, "Link copiado: livepix.gg/d4rkprod");
});
document.getElementById("support-open-btn").addEventListener("click", () => {
  if ((supportNoteInput.value || "").trim()) {
    navigator.clipboard?.writeText(buildSupportMessage()).catch(() => {});
    showToast("Recado copiado — abrindo LivePix...");
  }
});

document.querySelectorAll("[data-support-target]").forEach((btn) => {
  btn.addEventListener("click", () => jumpToSupport(btn.dataset.supportTarget));
});

updateSupportUI();

const projectsGrid = document.getElementById("projects-grid");
if (projectsGrid) {
  const frag = document.createDocumentFragment();
  PROJECTS.forEach((proj) => {
    const card = document.createElement("article");
    card.className = "glass-panel hud-corners project-card";

    const top = document.createElement("div");
    top.className = "project-card-top";
    const langBadge = document.createElement("span");
    langBadge.className = "project-lang-badge";
    const dot = document.createElement("span");
    dot.className = "project-lang-dot";
    langBadge.append(dot, document.createTextNode(proj.language));
    const ver = document.createElement("span");
    ver.className = "project-version";
    ver.textContent = proj.version;
    top.append(langBadge, ver);

    const h3 = document.createElement("h3");
    h3.textContent = proj.name;

    const p = document.createElement("p");
    p.textContent = proj.description;

    const topics = document.createElement("div");
    topics.className = "project-topics";
    proj.topics.forEach((t) => {
      const span = document.createElement("span");
      span.className = "project-topic";
      span.textContent = `#${t}`;
      topics.appendChild(span);
    });

    const actions = document.createElement("div");
    actions.className = "project-actions";
    const repoLink = document.createElement("a");
    repoLink.className = "project-btn project-btn-repo";
    repoLink.href = proj.repoUrl;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "GitHub ↗";
    actions.appendChild(repoLink);

    if (proj.releaseUrl) {
      const relLink = document.createElement("a");
      relLink.className = "project-btn project-btn-alt";
      relLink.href = proj.releaseUrl;
      relLink.target = "_blank";
      relLink.rel = "noopener noreferrer";
      relLink.textContent = "Release";
      actions.appendChild(relLink);
    }

    const supportBtn = document.createElement("button");
    supportBtn.type = "button";
    supportBtn.className = "project-btn project-btn-support";
    supportBtn.textContent = "Apoiar ♥";
    supportBtn.addEventListener("click", () => jumpToSupport(proj.supportKey));
    actions.appendChild(supportBtn);

    card.append(top, h3, p, topics, actions);
    frag.appendChild(card);
  });
  projectsGrid.replaceChildren(frag);
}

// Acordeão de Regras Globais & Skills no Setup
const setupDetailsToggle = document.getElementById("setup-details-toggle");
const setupDetailsPanel = document.getElementById("setup-details-panel");
const setupDetailsHint = document.getElementById("setup-details-hint");
if (setupDetailsToggle && setupDetailsPanel && setupDetailsHint) {
  setupDetailsToggle.addEventListener("click", () => {
    const next = setupDetailsToggle.getAttribute("aria-expanded") !== "true";
    setupDetailsToggle.setAttribute("aria-expanded", String(next));
    setupDetailsPanel.classList.toggle("hidden", !next);
    setupDetailsHint.textContent = next ? "Ocultar detalhes" : "Expandir detalhes";
    requestAnimationFrame(updateScrollFocus);
  });
}

// === 8. INSPIRAÇÕES ===
const idolCards = Array.from(document.querySelectorAll(".idol-card"));
const idolDrawer = document.getElementById("idol-videos-drawer");
const idolDrawerTitle = document.getElementById("idol-drawer-title");
const idolVideosGrid = document.getElementById("idol-videos-grid");
let activeIdolKey = null;

function closeIdolDrawer() {
  idolVideosGrid.querySelectorAll("video").forEach((v) => v.pause());
  idolDrawer.classList.add("hidden");
  idolCards.forEach((c) => c.classList.remove("active"));
  activeIdolKey = null;
  restoreMusicIfWanted();
}

function openIdolVideos(key) {
  if (activeIdolKey === key) {
    closeIdolDrawer();
    return;
  }
  const info = IDOL_VIDEOS[key];
  if (!info) return;

  idolVideosGrid.querySelectorAll("video").forEach((v) => v.pause());
  activeIdolKey = key;
  idolCards.forEach((c) => c.classList.toggle("active", c.dataset.idol === key));
  idolDrawerTitle.textContent = info.name;
  idolVideosGrid.replaceChildren();

  info.videos.forEach((vid) => {
    const card = document.createElement("div");
    card.className = "idol-video-card";

    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = vid.poster;
    const source = document.createElement("source");
    source.src = vid.src;
    source.type = "video/mp4";
    video.appendChild(source);

    const meta = document.createElement("div");
    meta.className = "idol-video-meta";
    meta.textContent = vid.label;

    card.append(video, meta);
    idolVideosGrid.appendChild(card);
  });

  idolDrawer.classList.remove("hidden");
  idolDrawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

idolCards.forEach((card) => {
  card.addEventListener("click", () => openIdolVideos(card.dataset.idol));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openIdolVideos(card.dataset.idol);
    }
  });
});
document.getElementById("close-idol-drawer").addEventListener("click", closeIdolDrawer);

// === 9. GALERIA & DESIGN ===
const galleryGrid = document.getElementById("gallery-grid");
const galleryModalItems = GALLERY_PHOTOS.filter((i) => i.src).map((i) => ({
  src: i.src,
  title: i.title,
  sub: i.caption || "Galeria Pessoal"
}));

GALLERY_PHOTOS.forEach((item, idx) => {
  const slot = document.createElement("article");
  if (item.src) {
    slot.className = "gallery-slot filled";
    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.title;
    img.loading = "lazy";
    img.decoding = "async";
    slot.appendChild(img);
    slot.addEventListener("click", () => openModal(item.src, item.title, item.caption || "Galeria Pessoal", galleryModalItems, idx));
  } else {
    slot.className = "gallery-slot";
    const idxEl = document.createElement("span");
    idxEl.className = "slot-index";
    idxEl.textContent = `FEED // ${item.slot}`;
    const plus = document.createElement("span");
    plus.className = "slot-plus";
    plus.textContent = "+";
    const lbl = document.createElement("span");
    lbl.className = "slot-label";
    lbl.textContent = item.caption;
    slot.append(idxEl, plus, lbl);
  }
  galleryGrid.appendChild(slot);
});

const designGrid = document.getElementById("design-grid");
const designModalItems = DESIGN_WORKS.map((art) => ({
  src: art.image,
  title: art.title,
  sub: `${art.tag} • D4RKProd Archive`
}));

DESIGN_WORKS.forEach((art, idx) => {
  const card = document.createElement("article");
  card.className = "design-card";

  const img = document.createElement("img");
  img.src = art.image;
  img.alt = art.title;
  img.loading = "lazy";
  img.decoding = "async";

  const meta = document.createElement("div");
  meta.className = "design-card-meta";
  const h4 = document.createElement("h4");
  h4.textContent = art.title;
  const span = document.createElement("span");
  span.textContent = art.tag;
  meta.append(h4, span);

  card.append(img, meta);
  card.addEventListener("click", () => openModal(art.image, art.title, `${art.tag} • D4RKProd Archive`, designModalItems, idx));
  designGrid.appendChild(card);
});

// === 10. CERTIFICADOS (Minimizado por padrão + Lazy render) ===
const certsToggle = document.getElementById("certs-toggle");
const certsCollapsible = document.getElementById("certs-collapsible");
const certsToggleHint = document.getElementById("certs-toggle-hint");
const certsGrid = document.getElementById("certs-grid");
let certsRendered = false;

function renderCerts(filter = "all") {
  const list = filter === "all" ? CERTIFICATES : CERTIFICATES.filter((c) => c.category === filter);
  const filteredModalItems = list.map((c) => ({
    src: c.image,
    title: c.title,
    sub: `${c.issuer} • ${c.date} • ${c.hours}`
  }));
  const frag = document.createDocumentFragment();
  list.forEach((cert, idx) => {
    const card = document.createElement("article");
    card.className = "cert-mini-card";

    const img = document.createElement("img");
    img.className = "cert-mini-thumb";
    img.src = cert.image;
    img.alt = cert.title;
    img.loading = "lazy";
    img.decoding = "async";

    const body = document.createElement("div");
    body.className = "cert-mini-body";

    const meta = document.createElement("div");
    meta.className = "cert-mini-meta";
    const dateEl = document.createElement("span");
    dateEl.className = "cert-mini-date";
    dateEl.textContent = cert.date;
    const hoursEl = document.createElement("span");
    hoursEl.textContent = cert.hours;
    meta.append(dateEl, hoursEl);

    const titleEl = document.createElement("h3");
    titleEl.className = "cert-mini-title";
    titleEl.textContent = cert.title;

    const issuerEl = document.createElement("div");
    issuerEl.className = "cert-mini-issuer";
    issuerEl.textContent = cert.issuer;

    body.append(meta, titleEl, issuerEl);
    card.append(img, body);
    card.addEventListener("click", () => openModal(cert.image, cert.title, `${cert.issuer} • ${cert.date} • ${cert.hours}`, filteredModalItems, idx));
    frag.appendChild(card);
  });
  certsGrid.replaceChildren(frag);
  certsRendered = true;
}

function toggleCertificates() {
  const isOpen = certsToggle.getAttribute("aria-expanded") === "true";
  const next = !isOpen;
  certsToggle.setAttribute("aria-expanded", String(next));
  certsCollapsible.classList.toggle("hidden", !next);
  certsToggleHint.textContent = next ? "Clique para minimizar" : "Clique para expandir";
  if (next && !certsRendered) {
    renderCerts("all");
  }
  requestAnimationFrame(updateScrollFocus);
}

certsToggle.addEventListener("click", toggleCertificates);
certsToggle.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggleCertificates();
  }
});

document.querySelector('.hud-link[data-nav="certificados"]').addEventListener("click", () => {
  if (certsToggle.getAttribute("aria-expanded") !== "true") {
    toggleCertificates();
  }
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderCerts(btn.dataset.filter);
    requestAnimationFrame(updateScrollFocus);
  });
});

// === 11. SCROLL RACK-FOCUS, PROGRESSO, VOLTAR AO TOPO & PARALLAX GPU ===
const depthSections = Array.from(document.querySelectorAll(".depth-section"));
const navLinks = Array.from(document.querySelectorAll(".hud-link"));
const depthImgs = Array.from(document.querySelectorAll(".depth-blur-img"));
const scrollProgressBar = document.getElementById("scroll-progress-bar");
const backToTopBtn = document.getElementById("back-to-top");

if (backToTopBtn) {
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function updateScrollFocus() {
  const vh = window.innerHeight;
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  if (scrollProgressBar) {
    scrollProgressBar.style.width = `${Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)).toFixed(2)}%`;
  }
  if (backToTopBtn) {
    backToTopBtn.classList.toggle("visible", scrollY > 520);
  }

  depthImgs.forEach((el, idx) => {
    const speed = (idx + 1) * 0.06;
    el.style.transform = `translate3d(0, ${-(scrollY * speed)}px, 0)`;
  });

  let activeId = "perfil";
  let bestScore = -1;

  depthSections.forEach((sec) => {
    const rect = sec.getBoundingClientRect();
    const visibleTop = Math.max(rect.top, 0);
    const visibleBottom = Math.min(rect.bottom, vh);
    const visiblePx = Math.max(0, visibleBottom - visibleTop);
    const ratioOfViewport = visiblePx / vh;
    const ratioOfElement = rect.height > 0 ? visiblePx / rect.height : 0;
    const crossesCenter = rect.top <= vh * 0.62 && rect.bottom >= vh * 0.28;

    const inFocus = crossesCenter || ratioOfViewport > 0.22 || ratioOfElement > 0.45;
    sec.classList.toggle("in-focus", inFocus);
    sec.classList.toggle("out-of-focus", !inFocus);

    const secId = sec.dataset.section;
    if (secId && visiblePx > bestScore) {
      bestScore = visiblePx;
      activeId = secId;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === activeId);
  });
}

let scrollTick = false;
window.addEventListener("scroll", () => {
  if (!scrollTick) {
    requestAnimationFrame(() => {
      updateScrollFocus();
      scrollTick = false;
    });
    scrollTick = true;
  }
}, { passive: true });
window.addEventListener("resize", updateScrollFocus, { passive: true });
updateScrollFocus();

// === 12. PARTÍCULAS OTIMIZADAS (Sprites em cache) ===
function createButterflySprite() {
  const off = document.createElement("canvas");
  off.width = 32;
  off.height = 32;
  const oc = off.getContext("2d");
  oc.translate(16, 16);
  oc.shadowColor = "rgba(255, 255, 255, 0.85)";
  oc.shadowBlur = 7;
  oc.fillStyle = "#ffffff";
  oc.beginPath();
  oc.ellipse(-5, -1, 5.5, 3.6, -0.35, 0, Math.PI * 2);
  oc.ellipse(5, -1, 5.5, 3.6, 0.35, 0, Math.PI * 2);
  oc.fill();
  return off;
}
const butterflySprite = createButterflySprite();

function createParticleLayer(canvasId, count, speedScale, butterflyModulo, maxAlpha, minSize, maxSize) {
  const cvs = document.getElementById(canvasId);
  const c = cvs.getContext("2d", { alpha: true });
  let w, h;
  const pts = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    w = window.innerWidth;
    h = window.innerHeight;
    cvs.width = Math.floor(w * dpr);
    cvs.height = Math.floor(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  for (let i = 0; i < count; i++) {
    pts.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * (maxSize - minSize) + minSize,
      vy: -(Math.random() * 0.36 + 0.14) * speedScale,
      vx: (Math.random() - 0.5) * 0.25 * speedScale,
      alpha: Math.random() * maxAlpha + 0.08,
      phase: Math.random() * Math.PI * 2,
      isButterfly: i % butterflyModulo === 0
    });
  }

  let lastTs = 0;
  function step(ts) {
    requestAnimationFrame(step);
    if (document.hidden || (splashActive && canvasId === "fg-particles")) return;
    if (ts - lastTs < 20) return;
    lastTs = ts;

    c.clearRect(0, 0, w, h);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.phase += 0.045;
      p.x += p.vx + Math.sin(p.phase * 0.5) * 0.12;
      p.y += p.vy;
      if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;

      c.globalAlpha = p.alpha;
      if (p.isButterfly) {
        const s = p.r * 7.5;
        const flap = Math.max(0.42, Math.abs(Math.cos(p.phase)));
        c.drawImage(butterflySprite, p.x - (s * flap) / 2, p.y - s / 2, s * flap, s);
      } else {
        c.fillStyle = "#ffffff";
        c.fillRect(p.x, p.y, p.r * 1.6, p.r * 1.6);
      }
    }
    c.globalAlpha = 1;
  }
  requestAnimationFrame(step);
}

createParticleLayer("bg-particles", 32, 0.85, 6, 0.40, 0.8, 1.9);
createParticleLayer("fg-particles", 9, 1.25, 3, 0.22, 1.1, 2.2);
