/**
 * Private standalone Substack x Obsidian Author Studio served exclusively under /<ADMIN_STUDIO_PATH>.
 * Strict CSP (zero inline script/style, zero innerHTML, zero hints/instructions on lock screen).
 */

export const STARTER_BLOG_POSTS = [
  {
    slug: "por-que-transformei-meu-portfolio-em-caderno-de-campo",
    title: "Por que transformei o slicesec.me em um caderno de campo (e blog técnico)",
    subtitle: "Menos vitrine estática, mais laboratório aberto de ferramentas, código e aprendizados reais.",
    summary: "Portfólio estático mostra só o resultado pronto. Criei essa seção para registrar ferramentas que testo, anotações de cibersegurança/OSINT, código e aprendizados reais do dia a dia.",
    category: "notes",
    tone: "informal",
    lang: "pt",
    font: "sans",
    pinned: true,
    tags: ["blog", "ccomp", "cybersec", "aprendizado"],
    cover: "",
    audio: null,
    attachments: [],
    createdAt: "2026-12-28T19:30:00.000Z",
    updatedAt: "2026-12-28T19:30:00.000Z",
    content: "Um portfólio comum costuma mostrar só o produto final polido: o repositório pronto no GitHub, o certificado emitido ou o projeto fechado.\n\nMas `90%` do que realmente importa em **Ciência da Computação, Red Team e OSINT** acontece no meio do caminho — aquela ferramenta CLI absurda que você descobre às 2h da manhã, um detalhe de protocolo que resolve um bug chato, ou uma mudança de mentalidade estudando.\n\n## O que vou publicar por aqui\n\nA ideia deste espaço é misturar o **formal** e o **informal** sem burocracia:\n\n- **Ferramentas que vi e testei:** utilitários open-source, CLIs em Rust/Python, engines de scraping e automação que valem o tempo.\n- **Cybersec, OSINT & Forense:** notas técnicas de laboratório, metodologia de coleta, validação de evidências e boas práticas.\n- **IA Agêntica & Engenharia:** fluxos reais usando MCP, modelos locais e agentes sem cair em hype vazio.\n- **Notas rápidas de estudo:** aprendizados diretos da graduação em CComp e da preparação para Perito Criminal.\n\n> [!NOTE] Interação simples e sem rastreamento\n> Você não precisa criar conta nem fazer login para ler ou curtir um post. O botão de curtir guarda apenas a contagem anônima.\n\nSe algum post te ajudar ou te apresentar uma ferramenta útil, deixa uma curtida aí embaixo.",
  },
  {
    slug: "stack-web-recon-sem-estourar-ram-http-obscura",
    title: "Recon e Coleta Web sem estourar RAM: HTTP/TLS primeiro + Headless leve",
    subtitle: "Separando curl_cffi/Scrapling de motores headless minimalistas antes de subir um browser inteiro.",
    summary: "Como separo coleta rápida com impersonação TLS (curl_cffi / Scrapling) de motores headless leves como o Obscura antes de abrir um navegador completo.",
    category: "tools",
    tone: "formal",
    lang: "pt",
    font: "sans",
    pinned: false,
    tags: ["obscura", "recon", "scraping", "osint", "python"],
    cover: "",
    audio: null,
    attachments: [],
    createdAt: "2026-12-27T16:15:00.000Z",
    updatedAt: "2026-12-27T16:15:00.000Z",
    content: "Um erro clássico de quem começa a automatizar coleta web ou reconhecimento em fontes abertas é subir uma instância inteira do Chromium/Selenium para **qualquer** página — consumindo `600 MB` a `1.5 GB` de RAM para extrair um JSON que já vinha pronto na rede.\n\nHoje organizo meu fluxo em **3 camadas claras**, subindo de complexidade só quando o alvo realmente exige:\n\n### 1. Camada HTTP / TLS Fingerprint\n\nSe o dado está no HTML estático ou em uma rota JSON de API, cliente HTTP direto com *impersonation* de fingerprint TLS (`JA3/JA4`) resolve em milissegundos:\n\n```python\nfrom curl_cffi import requests\n\nresp = requests.get(\n    \"https://httpbin.org/headers\",\n    impersonate=\"chrome\",\n    timeout=10,\n)\nprint(resp.status_code, resp.json())\n```\n\n### 2. Camada Headless Minimalista (SPAs e Markdown limpo)\n\nQuando a página depende de JavaScript pesado, mas não exige minha sessão pessoal logada, priorizo binários enxutos como o **Obscura** (~30 MB de RAM) para extrair direto em Markdown limpo ou inspecionar chamadas de API:\n\n```powershell\n# Extração direta em Markdown sem lixo visual\nobscura fetch https://example.com --format markdown\n\n# Subir servidor CDP leve para conectar scripts Playwright\nobscura serve --port 9222 --stealth\n```\n\n### 3. Navegador Real Autenticado\n\nSó entro com navegador completo quando o fluxo depende de **sessão real autenticada** ou interação visual manual.\n\n> [!TIP] Regra de bolso\n> Comece sempre inspecionando a aba Network/Assets antes de escrever código de automação de clique. Menos dependências de DOM = scripts muito mais rápidos e resilientes.",
  },
];

export function renderStudioHtml(basePath) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="referrer" content="no-referrer" />
  <title>slicesec // studio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/${basePath}/studio.css" />
</head>
<body data-base="/${basePath}">
  <!-- Acesso restrito (sem dicas ou instruções) -->
  <main id="lock-view" class="lock-shell">
    <section class="lock-card">
      <div class="kicker">SLICESEC // ACESSO RESTRITO</div>
      <form id="auth-form" class="stack" autocomplete="off">
        <input type="password" id="token-input" class="input mono" required minlength="12" placeholder="••••••••••••" aria-label="Chave de acesso" />
        <label class="check-row">
          <input type="checkbox" id="remember-check" />
          <span>Manter sessão neste dispositivo</span>
        </label>
        <div class="row">
          <button type="submit" id="auth-btn" class="btn btn-accent">Entrar</button>
          <span id="auth-status" class="status" role="status" aria-live="polite"></span>
        </div>
      </form>
    </section>
  </main>

  <!-- Estúdio Substack x Obsidian -->
  <div id="studio-view" class="studio-shell hidden">
    <header class="topbar">
      <div class="topbar-left">
        <button type="button" id="toggle-sidebar-btn" class="icon-btn" title="Mostrar/ocultar barra lateral">☰</button>
        <span class="brand-dot"></span>
        <strong class="brand-title">slicesec studio</strong>
        <span id="mode-pill" class="pill">Novo rascunho</span>
        <span id="sub-count-pill" class="pill pill-muted">0 inscritos</span>
        <span id="draft-saved-label" class="muted mono"></span>
      </div>

      <div class="topbar-center">
        <div class="seg-group" role="tablist" aria-label="Modo de visualização">
          <button type="button" id="view-write" class="seg-btn active">Escrever</button>
          <button type="button" id="view-split" class="seg-btn">Dividido</button>
          <button type="button" id="view-preview" class="seg-btn">Preview</button>
        </div>
      </div>

      <div class="topbar-right">
        <button type="button" id="import-md-btn" class="btn" title="Importar arquivo .md ou .txt para o editor">Importar .md</button>
        <button type="button" id="new-btn" class="btn">+ Novo</button>
        <a href="https://slicesec.me/feed.html" target="_blank" rel="noopener noreferrer" class="btn">Feed ↗</a>
        <button type="button" id="publish-top-btn" class="btn btn-accent">Publicar →</button>
        <button type="button" id="logout-btn" class="icon-btn" title="Bloquear sessão">🔒</button>
      </div>
    </header>

    <div class="workspace" id="workspace">
      <!-- Sidebar: Rascunhos + Publicações -->
      <aside id="sidebar" class="sidebar">
        <div class="side-block">
          <div class="side-head">
            <span class="kicker">PUBLICAÇÕES</span>
            <span id="posts-total-badge" class="mono muted">0</span>
          </div>
          <input type="search" id="side-search" class="input input-sm mono" placeholder="Filtrar posts..." />
          <div id="posts-list" class="posts-list"></div>
        </div>

        <div class="side-block">
          <div class="side-head">
            <span class="kicker">CONFIGURAÇÃO DO POST</span>
          </div>
          <div class="side-fields">
            <label class="field">
              <span class="label">SLUG DA URL</span>
              <input type="text" id="f-slug" class="input input-sm mono" maxlength="78" placeholder="gerado-automaticamente" />
            </label>

            <div class="side-row-2">
              <label class="field">
                <span class="label">CATEGORIA</span>
                <select id="f-cat" class="input input-sm">
                  <option value="tools">Ferramentas</option>
                  <option value="cyber">Cybersec &amp; OSINT</option>
                  <option value="ai-dev">IA &amp; Código</option>
                  <option value="notes">Aprendizados</option>
                </select>
              </label>

              <label class="field">
                <span class="label">ESTILO</span>
                <select id="f-tone" class="input input-sm">
                  <option value="informal">Nota Rápida</option>
                  <option value="formal">Artigo Técnico</option>
                </select>
              </label>
            </div>

            <div class="side-row-2">
              <label class="field">
                <span class="label">FONTE DO TEXTO</span>
                <select id="f-font" class="input input-sm">
                  <option value="sans">Sans Moderna</option>
                  <option value="serif">Editorial Serif</option>
                  <option value="mono">Mono Técnico</option>
                </select>
              </label>

              <label class="field">
                <span class="label">IDIOMA</span>
                <select id="f-lang" class="input input-sm">
                  <option value="pt">PT-BR</option>
                  <option value="en">English</option>
                  <option value="both">PT / EN</option>
                </select>
              </label>
            </div>

            <label class="field">
              <span class="label">TAGS (#)</span>
              <input type="text" id="f-tags" class="input input-sm mono" maxlength="140" placeholder="obscura, rust, cli" />
            </label>

            <label class="field">
              <span class="label">SÍNTESE DO CARD (OPCIONAL)</span>
              <textarea id="f-summary" class="input input-sm" rows="3" maxlength="280" placeholder="Breve síntese exibida no feed (se vazio, usa subtítulo/texto)"></textarea>
            </label>

            <label class="check-row">
              <input type="checkbox" id="f-pinned" />
              <span>Fixar no topo do feed</span>
            </label>

            <label class="check-row">
              <input type="checkbox" id="f-notify" checked />
              <span>Notificar inscritos por e-mail</span>
            </label>
          </div>
        </div>
      </aside>

      <!-- Área Principal (Canvas de Escrita + Preview Lado a Lado) -->
      <section class="main-panes mode-write" id="main-panes">
        <div class="editor-pane" id="editor-pane">
          <!-- Barra de Ferramentas Rica (Substack x Obsidian) -->
          <div class="toolbar" id="toolbar">
            <div class="tb-group">
              <button type="button" class="tb-btn" data-md="h1" title="Título H1">H1</button>
              <button type="button" class="tb-btn" data-md="h2" title="Subtítulo H2">H2</button>
              <button type="button" class="tb-btn" data-md="h3" title="Tópico H3">H3</button>
            </div>
            <span class="tb-sep"></span>
            <div class="tb-group">
              <button type="button" class="tb-btn" data-md="bold" title="Negrito"><strong>B</strong></button>
              <button type="button" class="tb-btn" data-md="italic" title="Itálico"><em>I</em></button>
              <button type="button" class="tb-btn" data-md="underline" title="Sublinhado"><u>U</u></button>
              <button type="button" class="tb-btn" data-md="strike" title="Tachado"><s>S</s></button>
              <button type="button" class="tb-btn" data-md="code" title="Código inline">&lt;/&gt;</button>
            </div>
            <span class="tb-sep"></span>
            <div class="tb-group">
              <select id="color-select" class="tb-select" title="Cor do texto">
                <option value="">Cor A▾</option>
                <option value="amber">Âmbar</option>
                <option value="rose">Vermelho / Rosa</option>
                <option value="emerald">Verde</option>
                <option value="sky">Azul / Ciano</option>
                <option value="violet">Roxo</option>
                <option value="muted">Cinza sutil</option>
              </select>
              <select id="hl-select" class="tb-select" title="Marca-texto">
                <option value="">Destaque ▾</option>
                <option value="amber">Marca Âmbar</option>
                <option value="rose">Marca Rosa</option>
                <option value="emerald">Marca Verde</option>
                <option value="sky">Marca Azul</option>
              </select>
            </div>
            <span class="tb-sep"></span>
            <div class="tb-group">
              <button type="button" class="tb-btn" data-md="quote" title="Citação">❝</button>
              <button type="button" class="tb-btn" data-md="tip" title="Callout / Dica">💡</button>
              <button type="button" class="tb-btn" data-md="codeblock" title="Bloco de código">{ }</button>
              <button type="button" class="tb-btn" data-md="list" title="Lista">•</button>
              <button type="button" class="tb-btn" data-md="check" title="Checklist">☑</button>
              <button type="button" class="tb-btn" data-md="hr" title="Divisor">―</button>
              <button type="button" class="tb-btn" data-md="link" title="Link">🔗</button>
            </div>
            <span class="tb-sep"></span>
            <div class="tb-group">
              <button type="button" id="upload-img-btn" class="tb-btn tb-media" title="Subir imagem no texto (ou Ctrl+V / arrastar)">🖼 Imagem</button>
              <button type="button" id="upload-vid-btn" class="tb-btn tb-media" title="Subir vídeo (.mp4 / .webm) no texto">🎬 Vídeo</button>
              <button type="button" id="upload-file-btn" class="tb-btn tb-media" title="Anexar PDF, .md, .txt, .zip ou qualquer arquivo">📎 Anexo</button>
            </div>
            <span class="tb-sep"></span>
            <div class="tb-group" title="Redimensionar imagem/vídeo na linha do cursor">
              <span class="tb-mini-lbl">Tam:</span>
              <button type="button" class="tb-btn tb-size" data-resize="35">35%</button>
              <button type="button" class="tb-btn tb-size" data-resize="65">65%</button>
              <button type="button" class="tb-btn tb-size" data-resize="85">85%</button>
              <button type="button" class="tb-btn tb-size" data-resize="100">100%</button>
            </div>
          </div>

          <!-- Canvas Editorial Limpo -->
          <div class="canvas-scroll" id="canvas-scroll">
            <form id="editor-form" class="canvas-inner font-sans" novalidate>
              <!-- Capa do Post (Upload direto ou URL) -->
              <div class="cover-zone" id="cover-zone">
                <div id="cover-empty" class="cover-empty">
                  <button type="button" id="upload-cover-btn" class="btn">🖼 Subir imagem de capa</button>
                  <input type="url" id="f-cover" class="input input-sm mono cover-url-input" maxlength="360" placeholder="...ou cole URL https://..." />
                </div>
                <div id="cover-preview-wrap" class="cover-preview-wrap hidden">
                  <img id="cover-preview-img" src="" alt="Capa do post" />
                  <div class="cover-overlay-actions">
                    <button type="button" id="change-cover-btn" class="btn">Trocar capa</button>
                    <button type="button" id="remove-cover-btn" class="btn btn-danger">Remover</button>
                  </div>
                </div>
              </div>

              <!-- Título & Subtítulo estilo Substack -->
              <input type="text" id="f-title" class="title-input" maxlength="140" required placeholder="Título da publicação..." />
              <input type="text" id="f-subtitle" class="subtitle-input" maxlength="180" placeholder="Adicione um subtítulo ou breve gancho (opcional)..." />

              <!-- Trilha Sonora / Música do Post -->
              <div class="audio-bar" id="audio-bar">
                <div class="audio-bar-top">
                  <button type="button" id="upload-audio-btn" class="btn">🎵 Subir música (.mp3 / .wav / .ogg)</button>
                  <input type="text" id="f-audio-title" class="input input-sm audio-title-in" maxlength="100" placeholder="Nome da música (ex: Clair de Lune)" />
                  <input type="url" id="f-audio-url" class="input input-sm mono audio-url-in" maxlength="360" placeholder="URL de áudio ou link..." />
                  <button type="button" id="remove-audio-btn" class="btn btn-danger hidden">✕</button>
                </div>
                <audio id="audio-preview-el" class="audio-preview hidden" controls preload="none"></audio>
              </div>

              <!-- Corpo do texto (com suporte a Ctrl+V de imagem e arrastar arquivos) -->
              <div class="drop-area" id="drop-area">
                <textarea id="f-content" class="body-textarea" rows="18" maxlength="48000" required placeholder="Escreva aqui... (dica: cole prints com Ctrl+V ou arraste imagens, vídeos e arquivos direto para esta área)"></textarea>
              </div>

              <!-- Prateleira de Anexos -->
              <div id="attachments-box" class="attachments-box hidden">
                <div class="side-head">
                  <span class="kicker">ARQUIVOS EM ANEXO (PARA DOWNLOAD NO POST)</span>
                  <span id="attachments-count" class="mono muted">0</span>
                </div>
                <div id="attachments-list" class="attachments-list"></div>
              </div>

              <!-- Rodapé de Status -->
              <div class="canvas-footer">
                <span id="char-count" class="mono muted">0 palavras · 0 / 48000</span>
                <div class="row">
                  <span id="editor-status" class="status" role="status" aria-live="polite"></span>
                  <button type="submit" id="save-btn" class="btn btn-accent">Publicar →</button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <!-- Preview ao Vivo (Estilo Leitor Final + Redimensionamento Interativo) -->
        <div class="preview-pane" id="preview-pane">
          <div class="preview-scroll">
            <article id="preview-article" class="preview-article font-sans">
              <div id="pv-cover-wrap" class="pv-cover-wrap hidden"><img id="pv-cover" src="" alt="" /></div>
              <div class="pv-meta mono muted" id="pv-meta"></div>
              <h1 id="pv-title" class="pv-title">Título da publicação</h1>
              <p id="pv-subtitle" class="pv-subtitle hidden"></p>
              <div id="pv-audio-wrap" class="pv-audio-wrap hidden">
                <span class="mono" id="pv-audio-title"></span>
                <audio id="pv-audio" controls preload="none"></audio>
              </div>
              <div id="pv-body" class="prose"></div>
              <div id="pv-attachments" class="pv-attachments hidden"></div>
            </article>
          </div>
        </div>
      </section>
    </div>
  </div>

  <!-- Inputs ocultos para upload real -->
  <input type="file" id="in-cover-file" class="hidden" accept="image/*" />
  <input type="file" id="in-img-file" class="hidden" accept="image/*" />
  <input type="file" id="in-vid-file" class="hidden" accept="video/mp4,video/webm" />
  <input type="file" id="in-audio-file" class="hidden" accept="audio/mpeg,audio/ogg,audio/wav,audio/mp4,audio/webm,.mp3,.wav,.ogg,.m4a" />
  <input type="file" id="in-attach-file" class="hidden" multiple />
  <input type="file" id="in-import-md" class="hidden" accept=".md,.markdown,.txt,text/markdown,text/plain" />

  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  <script src="/${basePath}/studio.js"></script>
</body>
</html>`;
}

export const STUDIO_CSS = `:root {
  --bg: #07070b;
  --panel: #0e0e14;
  --panel-2: #14141d;
  --border: rgba(255,255,255,0.11);
  --border-strong: rgba(255,255,255,0.28);
  --text: #f5f5f7;
  --muted: #9ca3af;
  --accent: #ff6719;
  --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-serif: 'Newsreader', Georgia, serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
*::-webkit-scrollbar { width: 8px; height: 8px; }
*::-webkit-scrollbar-track { background: transparent; }
*::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.16); border-radius: 99px; }
*::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
body {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  line-height: 1.55;
  overflow-x: hidden;
}
.mono { font-family: var(--font-mono); }
.muted { color: var(--muted); font-size: 0.74rem; }
.hidden { display: none !important; }
.stack { display: flex; flex-direction: column; gap: 14px; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }

/* Lock Screen */
.lock-shell { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
.lock-card { width: 100%; max-width: 400px; background: var(--panel); border: 1px solid var(--border); border-radius: 16px; padding: 26px; }
.kicker { font-family: var(--font-mono); font-size: 0.68rem; letter-spacing: 0.14em; color: var(--muted); }

/* Studio Shell */
.studio-shell { display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
.topbar {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
  padding: 10px 16px; background: var(--panel); border-bottom: 1px solid var(--border); flex-shrink: 0;
}
.topbar-left, .topbar-center, .topbar-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.brand-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 10px rgba(255,103,25,0.65); }
.brand-title { font-size: 0.92rem; letter-spacing: 0.03em; }
.pill {
  font-family: var(--font-mono); font-size: 0.68rem; padding: 3px 9px; border-radius: 999px;
  background: rgba(255,255,255,0.08); border: 1px solid var(--border); color: #e5e7eb;
}
.pill-muted { color: var(--muted); background: rgba(255,255,255,0.03); }

.seg-group { display: inline-flex; padding: 3px; border-radius: 999px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); }
.seg-btn {
  border: none; background: transparent; color: var(--muted); padding: 4px 12px; border-radius: 999px;
  font-family: var(--font-mono); font-size: 0.72rem; cursor: pointer; transition: all 0.16s ease;
}
.seg-btn.active { background: #ffffff; color: #07070b; font-weight: 700; }

.btn, .icon-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  padding: 6px 13px; border-radius: 999px; border: 1px solid var(--border);
  background: rgba(255,255,255,0.05); color: var(--text); text-decoration: none;
  font-family: var(--font-mono); font-size: 0.74rem; font-weight: 600; cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.14s ease;
}
.icon-btn { width: 32px; height: 32px; padding: 0; border-radius: 10px; }
.btn:hover, .icon-btn:hover { background: rgba(255,255,255,0.12); border-color: var(--border-strong); }
.btn-accent { background: var(--accent); border-color: var(--accent); color: #ffffff; }
.btn-accent:hover { background: #ff7b38; border-color: #ff7b38; }
.btn-danger { border-color: rgba(248,113,113,0.4); color: #fca5a5; }
.btn-danger:hover { background: #ef4444; border-color: #ef4444; color: #ffffff; }
.btn:disabled { opacity: 0.5; cursor: wait; }

/* Workspace */
.workspace { display: flex; flex: 1; min-height: 0; overflow: hidden; }
.sidebar {
  width: 285px; flex-shrink: 0; background: var(--panel); border-right: 1px solid var(--border);
  overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 18px;
}
.sidebar.collapsed { display: none; }
.side-block { display: flex; flex-direction: column; gap: 9px; }
.side-head { display: flex; justify-content: space-between; align-items: center; }
.side-fields { display: flex; flex-direction: column; gap: 10px; }
.side-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.label { font-family: var(--font-mono); font-size: 0.63rem; letter-spacing: 0.08em; color: var(--muted); }
.input {
  width: 100%; background: #08080d; color: var(--text); border: 1px solid var(--border);
  border-radius: 9px; padding: 8px 11px; font-family: var(--font-sans); font-size: 0.84rem; outline: none;
}
.input-sm { padding: 6px 9px; font-size: 0.78rem; }
.input:focus { border-color: var(--border-strong); }
.input[readonly] { opacity: 0.6; cursor: not-allowed; }
.check-row { display: inline-flex; align-items: center; gap: 8px; font-size: 0.79rem; color: #d1d5db; cursor: pointer; }
.check-row input { accent-color: var(--accent); width: 15px; height: 15px; }

.posts-list { max-height: 230px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }
.post-item {
  padding: 9px 10px; border-radius: 10px; background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07); display: flex; flex-direction: column; gap: 6px;
}
.post-item.active { border-color: rgba(255,103,25,0.55); background: rgba(255,103,25,0.07); }
.post-item-title { font-size: 0.8rem; font-weight: 600; color: #ffffff; line-height: 1.3; }
.post-item-meta { font-family: var(--font-mono); font-size: 0.66rem; color: var(--muted); }
.post-item-acts { display: flex; gap: 5px; }
.mini-btn {
  padding: 3px 8px; border-radius: 6px; border: 1px solid var(--border); background: rgba(255,255,255,0.04);
  color: #e5e7eb; text-decoration: none; font-family: var(--font-mono); font-size: 0.66rem; cursor: pointer;
}
.mini-btn:hover { background: #ffffff; color: #07070b; }
.mini-btn-del { color: #fca5a5; border-color: rgba(248,113,113,0.35); }
.mini-btn-del:hover { background: #ef4444; color: #ffffff; border-color: #ef4444; }

/* Main Panes */
.main-panes { flex: 1; display: grid; min-width: 0; min-height: 0; overflow: hidden; }
.main-panes.mode-write { grid-template-columns: 1fr; }
.main-panes.mode-write .preview-pane { display: none; }
.main-panes.mode-preview { grid-template-columns: 1fr; }
.main-panes.mode-preview .editor-pane { display: none; }
.main-panes.mode-split { grid-template-columns: 1fr 1fr; }
.main-panes.mode-split .preview-pane { border-left: 1px solid var(--border); }

.editor-pane, .preview-pane { display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow: hidden; }

/* Rich Toolbar */
.toolbar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 5px;
  padding: 8px 14px; background: var(--panel-2); border-bottom: 1px solid var(--border); flex-shrink: 0;
}
.tb-group { display: inline-flex; align-items: center; gap: 4px; }
.tb-sep { width: 1px; height: 18px; background: var(--border); margin: 0 3px; }
.tb-btn, .tb-select {
  background: rgba(255,255,255,0.045); border: 1px solid var(--border); color: #e5e7eb;
  border-radius: 7px; padding: 4px 8px; font-family: var(--font-mono); font-size: 0.71rem; cursor: pointer;
}
.tb-btn:hover, .tb-select:hover { background: rgba(255,255,255,0.14); border-color: var(--border-strong); color: #ffffff; }
.tb-select option { background: #0e0e14; color: #f5f5f7; }
.tb-media { border-color: rgba(255,103,25,0.35); color: #fed7aa; }
.tb-media:hover { background: var(--accent); border-color: var(--accent); color: #ffffff; }
.tb-mini-lbl { font-family: var(--font-mono); font-size: 0.66rem; color: var(--muted); }

/* Writing Canvas */
.canvas-scroll, .preview-scroll { flex: 1; overflow-y: auto; padding: 26px 28px 64px; }
.canvas-inner, .preview-article { max-width: 740px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.font-sans { font-family: var(--font-sans); }
.font-serif { font-family: var(--font-serif); }
.font-mono { font-family: var(--font-mono); }

.cover-zone { border: 1px dashed var(--border-strong); border-radius: 14px; background: rgba(255,255,255,0.02); overflow: hidden; }
.cover-empty { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 12px 14px; }
.cover-url-input { flex: 1 1 220px; }
.cover-preview-wrap { position: relative; }
.cover-preview-wrap img { width: 100%; max-height: 290px; object-fit: cover; display: block; }
.cover-overlay-actions { position: absolute; top: 10px; right: 10px; display: flex; gap: 6px; }

.title-input {
  width: 100%; background: transparent; border: none; color: #ffffff; outline: none;
  font-family: inherit; font-size: 2rem; font-weight: 800; line-height: 1.2; padding: 4px 0;
}
.title-input::placeholder { color: rgba(255,255,255,0.24); }
.subtitle-input {
  width: 100%; background: transparent; border: none; border-bottom: 1px solid var(--border);
  color: #cbd5e1; outline: none; font-family: inherit; font-size: 1.08rem; padding: 0 0 12px;
}
.subtitle-input::placeholder { color: rgba(255,255,255,0.28); }

.audio-bar {
  display: flex; flex-direction: column; gap: 8px; padding: 10px 12px;
  border-radius: 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border);
}
.audio-bar-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.audio-title-in { flex: 1 1 160px; }
.audio-url-in { flex: 1 1 190px; }
.audio-preview { width: 100%; height: 38px; }

.drop-area {
  border-radius: 12px; border: 1px solid transparent; transition: border-color 0.16s ease, background 0.16s ease;
}
.drop-area.drag-over { border-color: var(--accent); background: rgba(255,103,25,0.06); }
.body-textarea {
  width: 100%; min-height: 400px; background: transparent; border: none; color: #eceef2; outline: none;
  font-family: inherit; font-size: 1.02rem; line-height: 1.75; resize: vertical; padding: 6px 2px;
}
.body-textarea::placeholder { color: rgba(255,255,255,0.26); }

.attachments-box {
  padding: 12px 14px; border-radius: 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border);
  display: flex; flex-direction: column; gap: 8px;
}
.attachments-list { display: flex; flex-direction: column; gap: 6px; }
.att-row {
  display: flex; justify-content: space-between; align-items: center; gap: 10px;
  padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
}
.att-info { min-width: 0; display: flex; flex-direction: column; }
.att-info strong { font-size: 0.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.att-info span { font-family: var(--font-mono); font-size: 0.68rem; color: var(--muted); }

.canvas-footer {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
  padding-top: 14px; border-top: 1px solid var(--border);
}
.status { font-family: var(--font-mono); font-size: 0.74rem; color: var(--muted); }
.status.ok { color: #86efac; }
.status.err { color: #fca5a5; }

/* Preview Prose + Semantic Colors/Highlights + Resizable Media */
.pv-cover-wrap { border-radius: 14px; overflow: hidden; border: 1px solid var(--border); }
.pv-cover-wrap img { width: 100%; max-height: 360px; object-fit: cover; display: block; }
.pv-title { font-size: 2rem; font-weight: 800; line-height: 1.22; color: #ffffff; }
.pv-subtitle { font-size: 1.12rem; color: #b8c0cc; line-height: 1.5; }
.pv-audio-wrap {
  padding: 12px 14px; border-radius: 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border);
  display: flex; flex-direction: column; gap: 8px; font-size: 0.78rem;
}
.pv-audio-wrap audio { width: 100%; height: 38px; }
.prose { font-size: 1.02rem; line-height: 1.8; color: #e2e6ee; }
.prose > * + * { margin-top: 16px; }
.prose h2 { font-size: 1.4rem; color: #ffffff; margin-top: 26px; padding-bottom: 6px; border-bottom: 1px solid var(--border); }
.prose h3 { font-size: 1.16rem; color: #ffffff; margin-top: 22px; }
.prose h4 { font-size: 1rem; color: #ffffff; }
.prose a { color: #ff9d66; text-decoration: underline; }
.prose ul, .prose ol { padding-left: 24px; display: flex; flex-direction: column; gap: 6px; }
.prose hr { border: none; border-top: 1px solid var(--border); margin: 22px 0; }
.prose code { font-family: var(--font-mono); background: rgba(255,255,255,0.09); padding: 2px 6px; border-radius: 5px; font-size: 0.84em; }
.prose pre { background: #050508; border: 1px solid var(--border); border-radius: 10px; padding: 14px; overflow-x: auto; }
.prose pre code { background: none; padding: 0; }
.prose blockquote { border-left: 3px solid var(--accent); padding: 12px 16px; background: rgba(255,255,255,0.04); border-radius: 9px; }
.prose .c-amber { color: #fbbf24; }
.prose .c-rose { color: #fb7185; }
.prose .c-emerald { color: #34d399; }
.prose .c-sky { color: #38bdf8; }
.prose .c-violet { color: #c084fc; }
.prose .c-muted { color: #9ca3af; }
.prose .hl-amber { background: rgba(251,191,36,0.22); padding: 1px 5px; border-radius: 4px; color: #fef3c7; }
.prose .hl-rose { background: rgba(251,113,133,0.22); padding: 1px 5px; border-radius: 4px; color: #ffe4e6; }
.prose .hl-emerald { background: rgba(52,211,153,0.2); padding: 1px 5px; border-radius: 4px; color: #d1fae5; }
.prose .hl-sky { background: rgba(56,189,248,0.2); padding: 1px 5px; border-radius: 4px; color: #e0f2fe; }
.prose .check-li { list-style: none; margin-left: -18px; }
.prose figure { margin: 18px auto; text-align: center; }
.prose figure img, .prose figure video { max-width: 100%; border-radius: 11px; border: 1px solid var(--border); display: block; margin: 0 auto; }
.prose figcaption { margin-top: 6px; font-family: var(--font-mono); font-size: 0.72rem; color: var(--muted); }
.pv-resize-bar { display: inline-flex; gap: 4px; margin-top: 6px; }
.pv-resize-btn {
  padding: 2px 7px; border-radius: 5px; border: 1px solid var(--border); background: rgba(255,255,255,0.05);
  color: var(--muted); font-family: var(--font-mono); font-size: 0.65rem; cursor: pointer;
}
.pv-resize-btn.active, .pv-resize-btn:hover { background: var(--accent); border-color: var(--accent); color: #ffffff; }
.w-35 { max-width: 35%; }
.w-65 { max-width: 65%; }
.w-85 { max-width: 85%; }
.w-100 { max-width: 100%; }

.pv-attachments { margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }
.toast {
  position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%) translateY(16px);
  background: #ffffff; color: #07070b; padding: 9px 18px; border-radius: 999px;
  font-family: var(--font-mono); font-size: 0.78rem; font-weight: 700; opacity: 0; pointer-events: none; transition: all 0.2s ease; z-index: 99;
}
.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

@media (max-width: 960px) {
  .studio-shell { height: auto; min-height: 100vh; overflow: visible; }
  .workspace { flex-direction: column; overflow: visible; }
  .sidebar { width: 100%; border-right: none; border-bottom: 1px solid var(--border); }
  .main-panes.mode-split { grid-template-columns: 1fr; }
  .canvas-scroll, .preview-scroll { padding: 18px 14px 44px; overflow: visible; }
  .title-input { font-size: 1.5rem; }
}
`;

export const STUDIO_JS = `(() => {
  const BASE = document.body.dataset.base || "";
  const DRAFT_KEY = "slicesec_studio_draft_v2";
  const VALID_COLORS = new Set(["amber", "rose", "emerald", "sky", "violet", "muted"]);
  const VALID_HL = new Set(["amber", "rose", "emerald", "sky"]);

  const $ = (id) => document.getElementById(id);
  const lockView = $("lock-view");
  const studioView = $("studio-view");
  const authForm = $("auth-form");
  const tokenInput = $("token-input");
  const rememberCheck = $("remember-check");
  const authBtn = $("auth-btn");
  const authStatus = $("auth-status");

  const sidebar = $("sidebar");
  const mainPanes = $("main-panes");
  const modePill = $("mode-pill");
  const subCountPill = $("sub-count-pill");
  const draftSavedLabel = $("draft-saved-label");
  const postsTotalBadge = $("posts-total-badge");
  const sideSearch = $("side-search");
  const postsList = $("posts-list");

  const editorForm = $("editor-form");
  const fTitle = $("f-title");
  const fSubtitle = $("f-subtitle");
  const fSlug = $("f-slug");
  const fCat = $("f-cat");
  const fTone = $("f-tone");
  const fFont = $("f-font");
  const fLang = $("f-lang");
  const fTags = $("f-tags");
  const fSummary = $("f-summary");
  const fPinned = $("f-pinned");
  const fNotify = $("f-notify");
  const fCover = $("f-cover");
  const coverEmpty = $("cover-empty");
  const coverPreviewWrap = $("cover-preview-wrap");
  const coverPreviewImg = $("cover-preview-img");

  const fAudioTitle = $("f-audio-title");
  const fAudioUrl = $("f-audio-url");
  const removeAudioBtn = $("remove-audio-btn");
  const audioPreviewEl = $("audio-preview-el");

  const dropArea = $("drop-area");
  const fContent = $("f-content");
  const attachmentsBox = $("attachments-box");
  const attachmentsCount = $("attachments-count");
  const attachmentsList = $("attachments-list");
  const charCount = $("char-count");
  const saveBtn = $("save-btn");
  const publishTopBtn = $("publish-top-btn");
  const editorStatus = $("editor-status");
  const toast = $("toast");

  const viewWrite = $("view-write");
  const viewSplit = $("view-split");
  const viewPreview = $("view-preview");
  const pvArticle = $("preview-article");
  const pvCoverWrap = $("pv-cover-wrap");
  const pvCover = $("pv-cover");
  const pvMeta = $("pv-meta");
  const pvTitle = $("pv-title");
  const pvSubtitle = $("pv-subtitle");
  const pvAudioWrap = $("pv-audio-wrap");
  const pvAudioTitle = $("pv-audio-title");
  const pvAudio = $("pv-audio");
  const pvBody = $("pv-body");
  const pvAttachments = $("pv-attachments");

  const inCoverFile = $("in-cover-file");
  const inImgFile = $("in-img-file");
  const inVidFile = $("in-vid-file");
  const inAudioFile = $("in-audio-file");
  const inAttachFile = $("in-attach-file");
  const inImportMd = $("in-import-md");

  let posts = [];
  let stats = {};
  let attachments = [];
  let editingSlug = null;
  let slugTouched = false;
  let viewMode = "write";
  let toastTimer = null;
  let draftTimer = null;

  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  // Purge any legacy token stored prior to HttpOnly cookie migration
  try {
    sessionStorage.removeItem("slicesec_studio_tok");
    localStorage.removeItem("slicesec_studio_tok");
  } catch {}

  function slugify(raw) {
    return String(raw || "")
      .normalize("NFD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 76);
  }

  function fmtBytes(n) {
    const b = Number(n) || 0;
    if (b < 1024) return b + " B";
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
    return (b / (1024 * 1024)).toFixed(2) + " MB";
  }

  function safeUrl(raw, mediaOnly) {
    const t = String(raw || "").trim();
    if (!t) return "";
    if (/^assets\\/[a-zA-Z0-9_./-]+$/.test(t) && !t.includes("..")) return "https://slicesec.me/" + t;
    try {
      const u = new URL(t);
      if (u.protocol === "https:" || (!mediaOnly && u.protocol === "http:")) return u.href;
    } catch {}
    return "";
  }

  function syncFontClass() {
    const cls = "font-" + (fFont.value || "sans");
    editorForm.className = "canvas-inner " + cls;
    pvArticle.className = "preview-article " + cls;
  }

  function syncCoverUI() {
    const u = safeUrl(fCover.value, true);
    if (u) {
      coverPreviewImg.src = u;
      coverEmpty.classList.add("hidden");
      coverPreviewWrap.classList.remove("hidden");
    } else {
      coverPreviewImg.removeAttribute("src");
      coverEmpty.classList.remove("hidden");
      coverPreviewWrap.classList.add("hidden");
    }
  }

  function syncAudioUI() {
    const u = safeUrl(fAudioUrl.value, true);
    removeAudioBtn.classList.toggle("hidden", !u);
    if (u && /\\.(mp3|wav|ogg|m4a|webm)(\\?|$)|\\/media\\//i.test(u)) {
      audioPreviewEl.src = u;
      audioPreviewEl.classList.remove("hidden");
    } else {
      audioPreviewEl.removeAttribute("src");
      audioPreviewEl.classList.add("hidden");
    }
  }

  function updateCounters() {
    const txt = fContent.value || "";
    const words = txt.trim() ? txt.trim().split(/\\s+/).length : 0;
    charCount.textContent = words + " palavras · " + txt.length + " / 48000";
  }

  function scheduleDraftSave() {
    if (editingSlug) return;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          title: fTitle.value,
          subtitle: fSubtitle.value,
          slug: fSlug.value,
          category: fCat.value,
          tone: fTone.value,
          font: fFont.value,
          lang: fLang.value,
          tags: fTags.value,
          summary: fSummary.value,
          cover: fCover.value,
          audioTitle: fAudioTitle.value,
          audioUrl: fAudioUrl.value,
          pinned: fPinned.checked,
          content: fContent.value,
          attachments,
        }));
        draftSavedLabel.textContent = "rascunho salvo";
      } catch {}
    }, 600);
  }

  function restoreLocalDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || (!d.title && !d.content)) return false;
      fTitle.value = d.title || "";
      fSubtitle.value = d.subtitle || "";
      fSlug.value = d.slug || "";
      fCat.value = d.category || "tools";
      fTone.value = d.tone || "informal";
      fFont.value = d.font || "sans";
      fLang.value = d.lang || "pt";
      fTags.value = d.tags || "";
      fSummary.value = d.summary || "";
      fCover.value = d.cover || "";
      fAudioTitle.value = d.audioTitle || "";
      fAudioUrl.value = d.audioUrl || "";
      fPinned.checked = Boolean(d.pinned);
      fContent.value = d.content || "";
      attachments = Array.isArray(d.attachments) ? d.attachments : [];
      draftSavedLabel.textContent = "rascunho restaurado";
      return true;
    } catch { return false; }
  }

  function appendInline(el, text) {
    const re = /(\`[^\`\\n]+\`|\\*\\*[^*\\n]+\\*\\*|__[^_\\n]+__|~~[^~\\n]+~~|\\*[^*\\n]+\\*|\\[c=([a-z]+)\\]([^\\n]*?)\\[\\/c\\]|\\[hl=([a-z]+)\\]([^\\n]*?)\\[\\/hl\\]|\\[[^\\]\\n]+\\]\\([^)\\s]+\\))/g;
    let last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
      const tk = m[0];
      if (tk.startsWith("\`")) {
        const c = document.createElement("code"); c.textContent = tk.slice(1, -1); el.appendChild(c);
      } else if (tk.startsWith("**")) {
        const s = document.createElement("strong"); s.textContent = tk.slice(2, -2); el.appendChild(s);
      } else if (tk.startsWith("__")) {
        const u = document.createElement("u"); u.textContent = tk.slice(2, -2); el.appendChild(u);
      } else if (tk.startsWith("~~")) {
        const d = document.createElement("del"); d.textContent = tk.slice(2, -2); el.appendChild(d);
      } else if (tk.startsWith("*")) {
        const e = document.createElement("em"); e.textContent = tk.slice(1, -1); el.appendChild(e);
      } else if (m[2] && VALID_COLORS.has(m[2])) {
        const sp = document.createElement("span"); sp.className = "c-" + m[2]; sp.textContent = m[3] || ""; el.appendChild(sp);
      } else if (m[4] && VALID_HL.has(m[4])) {
        const sp = document.createElement("span"); sp.className = "hl-" + m[4]; sp.textContent = m[5] || ""; el.appendChild(sp);
      } else if (tk.startsWith("[")) {
        const i = tk.indexOf("](");
        const lbl = tk.slice(1, i);
        const href = safeUrl(tk.slice(i + 2, -1), false);
        if (href) {
          const a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = lbl; el.appendChild(a);
        } else { el.appendChild(document.createTextNode(lbl)); }
      }
      last = re.lastIndex;
    }
    if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
  }

  function resizeMediaAtLine(lineIndex, pct) {
    const lines = fContent.value.split("\\n");
    const line = lines[lineIndex];
    if (!line) return;
    const updated = line.replace(/^(!(?:video)?\\[)([^\\]|]*)(?:\\|\\d+%?)?(\\]\\([^)\\s]+\\))$/, "$1$2|" + pct + "%$3");
    if (updated !== line) {
      lines[lineIndex] = updated;
      fContent.value = lines.join("\\n");
      updateCounters();
      renderPreview();
      scheduleDraftSave();
    }
  }

  function renderPreview() {
    if (viewMode === "write") return;
    syncFontClass();
    const cov = safeUrl(fCover.value, true);
    if (cov) {
      pvCover.src = cov;
      pvCoverWrap.classList.remove("hidden");
    } else {
      pvCoverWrap.classList.add("hidden");
    }
    pvMeta.textContent = (fCat.options[fCat.selectedIndex]?.text || "") + " · " + (fTone.value === "formal" ? "Artigo Técnico" : "Nota Rápida");
    pvTitle.textContent = fTitle.value.trim() || "Título da publicação";
    const sub = fSubtitle.value.trim();
    pvSubtitle.textContent = sub;
    pvSubtitle.classList.toggle("hidden", !sub);

    const aUrl = safeUrl(fAudioUrl.value, true);
    if (aUrl) {
      pvAudioTitle.textContent = "🎵 " + (fAudioTitle.value.trim() || "Trilha do Post");
      pvAudio.src = aUrl;
      pvAudioWrap.classList.remove("hidden");
    } else {
      pvAudioWrap.classList.add("hidden");
    }

    const frag = document.createDocumentFragment();
    const lines = String(fContent.value || "").replace(/\\r\\n/g, "\\n").split("\\n");
    let i = 0;
    while (i < lines.length) {
      const t = lines[i].trim();
      if (!t) { i++; continue; }
      if (t.startsWith("\`\`\`")) {
        const buf = []; i++;
        while (i < lines.length && !lines[i].trim().startsWith("\`\`\`")) { buf.push(lines[i]); i++; }
        if (i < lines.length) i++;
        const pre = document.createElement("pre");
        const code = document.createElement("code");
        code.textContent = buf.join("\\n");
        pre.appendChild(code);
        frag.appendChild(pre);
        continue;
      }
      if (/^(-{3,}|\\*{3,})$/.test(t)) {
        frag.appendChild(document.createElement("hr")); i++; continue;
      }
      const hm = t.match(/^(#{1,3})\\s+(.+)$/);
      if (hm) {
        const h = document.createElement(hm[1].length === 1 ? "h2" : hm[1].length === 2 ? "h3" : "h4");
        appendInline(h, hm[2]); frag.appendChild(h); i++; continue;
      }
      const mm = t.match(/^!(video)?\\[([^\\]]*)\\]\\(([^)\\s]+)\\)$/);
      if (mm) {
        const lineIdx = i;
        const isVid = Boolean(mm[1]);
        const rawAlt = mm[2] || "";
        const altParts = rawAlt.split("|");
        const caption = (altParts[0] || "").trim();
        const sizeNum = Number.parseInt(altParts[1] || "100", 10);
        const wClass = [35, 65, 85, 100].includes(sizeNum) ? "w-" + sizeNum : "w-100";
        const src = safeUrl(mm[3], true);
        if (src) {
          const fig = document.createElement("figure");
          fig.className = wClass;
          if (isVid) {
            const v = document.createElement("video");
            v.src = src; v.controls = true; v.playsInline = true;
            fig.appendChild(v);
          } else {
            const img = document.createElement("img");
            img.src = src; img.alt = caption || "Mídia";
            fig.appendChild(img);
          }
          if (caption) {
            const cap = document.createElement("figcaption");
            cap.textContent = caption;
            fig.appendChild(cap);
          }
          const bar = document.createElement("div");
          bar.className = "pv-resize-bar";
          [35, 65, 85, 100].forEach((sz) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "pv-resize-btn" + (wClass === "w-" + sz ? " active" : "");
            b.textContent = sz + "%";
            b.addEventListener("click", () => resizeMediaAtLine(lineIdx, sz));
            bar.appendChild(b);
          });
          fig.appendChild(bar);
          frag.appendChild(fig);
        }
        i++; continue;
      }
      if (t.startsWith(">")) {
        const q = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) { q.push(lines[i].trim().replace(/^>\\s?/, "")); i++; }
        const bq = document.createElement("blockquote");
        const p = document.createElement("p");
        appendInline(p, q.join(" ").replace(/^\\[!(NOTE|TIP|IMPORTANT|WARNING)\\]\\s*/i, ""));
        bq.appendChild(p); frag.appendChild(bq); continue;
      }
      if (/^[-*]\\s+/.test(t) || /^\\d+\\.\\s+/.test(t)) {
        const ol = /^\\d+\\.\\s+/.test(t);
        const list = document.createElement(ol ? "ol" : "ul");
        while (i < lines.length) {
          const cur = lines[i].trim();
          const m = ol ? cur.match(/^\\d+\\.\\s+(.+)$/) : cur.match(/^[-*]\\s+(.+)$/);
          if (!m) break;
          const li = document.createElement("li");
          const chk = !ol && m[1].match(/^\\[( |x|X)\\]\\s+(.+)$/);
          if (chk) {
            li.className = "check-li";
            li.appendChild(document.createTextNode(chk[1].toLowerCase() === "x" ? "☑ " : "☐ "));
            appendInline(li, chk[2]);
          } else {
            appendInline(li, m[1]);
          }
          list.appendChild(li); i++;
        }
        frag.appendChild(list); continue;
      }
      const p = document.createElement("p");
      appendInline(p, t);
      frag.appendChild(p);
      i++;
    }
    pvBody.replaceChildren(frag);

    if (attachments.length) {
      pvAttachments.classList.remove("hidden");
      const aFrag = document.createDocumentFragment();
      const h = document.createElement("div");
      h.className = "kicker";
      h.textContent = "ANEXOS (" + attachments.length + ")";
      aFrag.appendChild(h);
      attachments.forEach((a) => {
        const d = document.createElement("div");
        d.className = "att-row";
        const span = document.createElement("span");
        span.textContent = "📎 " + a.name + " (" + fmtBytes(a.size) + ")";
        d.appendChild(span);
        aFrag.appendChild(d);
      });
      pvAttachments.replaceChildren(aFrag);
    } else {
      pvAttachments.classList.add("hidden");
    }
  }

  function setViewMode(mode) {
    viewMode = mode;
    mainPanes.className = "main-panes mode-" + mode;
    viewWrite.classList.toggle("active", mode === "write");
    viewSplit.classList.toggle("active", mode === "split");
    viewPreview.classList.toggle("active", mode === "preview");
    if (mode !== "write") renderPreview();
  }

  function renderAttachments() {
    attachmentsCount.textContent = String(attachments.length);
    attachmentsBox.classList.toggle("hidden", attachments.length === 0);
    const frag = document.createDocumentFragment();
    attachments.forEach((att, idx) => {
      const row = document.createElement("div");
      row.className = "att-row";
      const info = document.createElement("div");
      info.className = "att-info";
      const st = document.createElement("strong");
      st.textContent = "📎 " + att.name;
      const sp = document.createElement("span");
      sp.textContent = fmtBytes(att.size) + " · " + (att.mime || "arquivo");
      info.append(st, sp);

      const acts = document.createElement("div");
      acts.className = "row";
      const insBtn = document.createElement("button");
      insBtn.type = "button";
      insBtn.className = "mini-btn";
      insBtn.textContent = "Link no texto";
      insBtn.addEventListener("click", () => {
        insertAtCursor("\\n[📎 " + att.name + "](" + att.url + ")\\n");
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "mini-btn mini-btn-del";
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        attachments.splice(idx, 1);
        renderAttachments();
        renderPreview();
        scheduleDraftSave();
      });
      acts.append(insBtn, delBtn);
      row.append(info, acts);
      frag.appendChild(row);
    });
    attachmentsList.replaceChildren(frag);
  }

  function insertAtCursor(text, cursorBack = 0) {
    const s = fContent.selectionStart || 0;
    const e = fContent.selectionEnd || 0;
    fContent.setRangeText(text, s, e, "end");
    if (cursorBack > 0) {
      const p = Math.max(0, fContent.selectionEnd - cursorBack);
      fContent.setSelectionRange(p, p);
    }
    fContent.focus();
    updateCounters();
    renderPreview();
    scheduleDraftSave();
  }

  function wrapSelection(prefix, suffix, placeholder) {
    const s = fContent.selectionStart || 0;
    const e = fContent.selectionEnd || 0;
    const sel = fContent.value.slice(s, e) || placeholder;
    insertAtCursor(prefix + sel + suffix, sel === placeholder ? suffix.length : 0);
  }

  async function uploadSingleFile(file) {
    if (!file) return null;
    if (file.size > 15 * 1024 * 1024) {
      showToast("Arquivo maior que 15 MB.");
      return null;
    }
    const fd = new FormData();
    fd.append("file", file);
    showToast("Enviando " + file.name + "...");
    try {
      const res = await fetch(BASE + "/api/upload", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-Studio-Action": "1" },
        body: fd,
      });
      if (res.status === 401 || res.status === 403) { lockOut("Sessão expirada."); return null; }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        showToast(data.error || "Erro no upload.");
        return null;
      }
      showToast("Enviado: " + data.name);
      return data;
    } catch {
      showToast("Falha de rede no upload.");
      return null;
    }
  }

  async function handleDroppedOrPastedFiles(fileList) {
    for (const file of Array.from(fileList || [])) {
      const up = await uploadSingleFile(file);
      if (!up) continue;
      if (up.kind === "image") {
        insertAtCursor("\\n![" + up.name.replace(/\\.[^.]+$/, "") + "|85%](" + up.url + ")\\n");
      } else if (up.kind === "video") {
        insertAtCursor("\\n!video[" + up.name.replace(/\\.[^.]+$/, "") + "|85%](" + up.url + ")\\n");
      } else if (up.kind === "audio") {
        fAudioUrl.value = up.url;
        if (!fAudioTitle.value.trim()) fAudioTitle.value = up.name.replace(/\\.[^.]+$/, "");
        syncAudioUI();
        renderPreview();
      } else {
        attachments.push({ id: up.id, name: up.name, url: up.url, size: up.size, mime: up.mime });
        renderAttachments();
        renderPreview();
      }
      scheduleDraftSave();
    }
  }

  function resetForm(clearDraft = false) {
    editingSlug = null;
    slugTouched = false;
    attachments = [];
    editorForm.reset();
    fSlug.readOnly = false;
    fCat.value = "tools";
    fTone.value = "informal";
    fFont.value = "sans";
    fLang.value = "pt";
    fNotify.checked = true;
    modePill.textContent = "Novo rascunho";
    saveBtn.textContent = "Publicar →";
    publishTopBtn.textContent = "Publicar →";
    editorStatus.textContent = "";
    editorStatus.className = "status";
    draftSavedLabel.textContent = "";
    if (clearDraft) localStorage.removeItem(DRAFT_KEY);
    syncFontClass();
    syncCoverUI();
    syncAudioUI();
    renderAttachments();
    updateCounters();
    renderList();
    renderPreview();
  }

  function loadIntoForm(slug) {
    const p = posts.find((x) => x.slug === slug);
    if (!p) return;
    editingSlug = p.slug;
    slugTouched = true;
    fTitle.value = p.title || "";
    fSubtitle.value = p.subtitle || "";
    fSlug.value = p.slug || "";
    fSlug.readOnly = true;
    fCat.value = p.category || "notes";
    fTone.value = p.tone || "informal";
    fFont.value = p.font || "sans";
    fLang.value = p.lang || "pt";
    fTags.value = (p.tags || []).join(", ");
    fSummary.value = p.summary || "";
    fCover.value = p.cover || "";
    fAudioTitle.value = (p.audio && p.audio.title) || "";
    fAudioUrl.value = (p.audio && p.audio.url) || "";
    fPinned.checked = Boolean(p.pinned);
    fNotify.checked = false;
    fContent.value = p.content || "";
    attachments = Array.isArray(p.attachments) ? p.attachments.map((a) => ({ ...a })) : [];
    modePill.textContent = "Editando";
    saveBtn.textContent = "Salvar Alterações →";
    publishTopBtn.textContent = "Salvar →";
    editorStatus.textContent = "";
    draftSavedLabel.textContent = "";
    syncFontClass();
    syncCoverUI();
    syncAudioUI();
    renderAttachments();
    updateCounters();
    renderList();
    renderPreview();
    fTitle.focus();
  }

  function renderList() {
    const q = (sideSearch.value || "").trim().toLowerCase();
    const filtered = q ? posts.filter((p) => (p.title + " " + p.slug).toLowerCase().includes(q)) : posts;
    postsTotalBadge.textContent = String(posts.length);
    const frag = document.createDocumentFragment();
    filtered.forEach((p) => {
      const st = stats[p.slug] || { views: 0, likes: 0 };
      const item = document.createElement("div");
      item.className = "post-item" + (editingSlug === p.slug ? " active" : "");

      const t = document.createElement("div");
      t.className = "post-item-title";
      t.textContent = (p.pinned ? "★ " : "") + p.title;

      const m = document.createElement("div");
      m.className = "post-item-meta";
      m.textContent = "👁 " + (st.views || 0) + " · ♥ " + (st.likes || 0);

      const acts = document.createElement("div");
      acts.className = "post-item-acts";

      const ver = document.createElement("a");
      ver.className = "mini-btn";
      ver.href = "https://slicesec.me/post.html?p=" + encodeURIComponent(p.slug);
      ver.target = "_blank";
      ver.rel = "noopener noreferrer";
      ver.textContent = "Abrir ↗";

      const ed = document.createElement("button");
      ed.type = "button";
      ed.className = "mini-btn";
      ed.textContent = "Editar";
      ed.addEventListener("click", () => loadIntoForm(p.slug));

      const del = document.createElement("button");
      del.type = "button";
      del.className = "mini-btn mini-btn-del";
      del.textContent = "Excluir";
      let armed = false;
      del.addEventListener("click", async () => {
        if (!armed) {
          armed = true;
          del.textContent = "Confirmar?";
          setTimeout(() => { armed = false; del.textContent = "Excluir"; }, 3000);
          return;
        }
        await deletePost(p.slug);
      });

      acts.append(ver, ed, del);
      item.append(t, m, acts);
      frag.appendChild(item);
    });
    postsList.replaceChildren(frag);
  }

  function lockOut(errMsg) {
    studioView.classList.add("hidden");
    lockView.classList.remove("hidden");
    authStatus.textContent = errMsg || "";
    authStatus.className = errMsg ? "status err" : "status";
    tokenInput.focus();
  }

  async function loadStudioData(silentIfUnauth = false) {
    const res = await fetch(BASE + "/api/posts", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (res.status === 401 || res.status === 403) {
      if (!silentIfUnauth) lockOut("Sessão expirada.");
      else tokenInput.focus();
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    posts = Array.isArray(data.posts) ? data.posts : [];
    stats = data.stats || {};
    const sc = Number(data.subscriberCount) || 0;
    subCountPill.textContent = sc + (sc === 1 ? " inscrito" : " inscritos");
    lockView.classList.add("hidden");
    studioView.classList.remove("hidden");
    if (!editingSlug && !fTitle.value && !fContent.value) {
      restoreLocalDraft();
      syncFontClass();
      syncCoverUI();
      syncAudioUI();
      renderAttachments();
      updateCounters();
    }
    renderList();
  }

  async function deletePost(slug) {
    const res = await fetch(BASE + "/api/posts", {
      method: "DELETE",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Studio-Action": "1" },
      body: JSON.stringify({ slug }),
    });
    if (res.status === 401 || res.status === 403) { lockOut("Não autorizado."); return; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) { showToast(data.error || "Erro ao excluir."); return; }
    posts = Array.isArray(data.posts) ? data.posts : posts.filter((x) => x.slug !== slug);
    delete stats[slug];
    if (editingSlug === slug) resetForm(false);
    renderList();
    showToast("Publicação removida.");
  }

  async function submitPost(e) {
    if (e) e.preventDefault();
    const title = fTitle.value.trim();
    const content = fContent.value.trim();
    const cover = fCover.value.trim();
    const audioUrl = fAudioUrl.value.trim();
    if (title.length < 3 || content.length < 10) {
      editorStatus.textContent = "Preencha título (mín. 3) e texto (mín. 10).";
      editorStatus.className = "status err";
      return;
    }
    if (cover && !safeUrl(cover, true)) {
      editorStatus.textContent = "URL de capa inválida.";
      editorStatus.className = "status err";
      return;
    }
    if (audioUrl && !safeUrl(audioUrl, true)) {
      editorStatus.textContent = "URL de áudio inválida.";
      editorStatus.className = "status err";
      return;
    }

    saveBtn.disabled = true;
    publishTopBtn.disabled = true;
    saveBtn.textContent = "Salvando...";
    publishTopBtn.textContent = "Salvando...";
    editorStatus.textContent = "";

    try {
      const res = await fetch(BASE + "/api/posts", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-Studio-Action": "1" },
        body: JSON.stringify({
          originalSlug: editingSlug || "",
          slug: slugify(fSlug.value || title),
          title,
          subtitle: fSubtitle.value.trim(),
          summary: fSummary.value.trim(),
          category: fCat.value,
          tone: fTone.value,
          font: fFont.value,
          lang: fLang.value,
          tags: fTags.value,
          cover,
          audio: audioUrl ? { url: audioUrl, title: fAudioTitle.value.trim() || "Trilha do Post" } : null,
          attachments,
          pinned: fPinned.checked,
          notifySubscribers: fNotify.checked,
          content,
        }),
      });
      if (res.status === 401 || res.status === 403) { lockOut("Sessão expirada."); return; }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        editorStatus.textContent = data.error || "Erro ao salvar.";
        editorStatus.className = "status err";
      } else {
        posts = Array.isArray(data.posts) ? data.posts : posts;
        let msg = "Publicado no blog!";
        if (data.emailNotify && data.emailNotify.attempted > 0) {
          msg = "Publicado! E-mails: " + data.emailNotify.sent + "/" + data.emailNotify.attempted;
          if (data.emailNotify.note) {
            editorStatus.textContent = data.emailNotify.note;
            editorStatus.className = "status";
          }
        }
        resetForm(true);
        showToast(msg);
      }
    } catch {
      editorStatus.textContent = "Falha de rede.";
      editorStatus.className = "status err";
    } finally {
      saveBtn.disabled = false;
      publishTopBtn.disabled = false;
      saveBtn.textContent = editingSlug ? "Salvar Alterações →" : "Publicar →";
      publishTopBtn.textContent = editingSlug ? "Salvar →" : "Publicar →";
    }
  }

  // Auth
  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const tok = tokenInput.value.trim();
    if (tok.length < 12) {
      authStatus.textContent = "Acesso negado.";
      authStatus.className = "status err";
      return;
    }
    authBtn.disabled = true;
    authStatus.textContent = "...";
    try {
      const res = await fetch(BASE + "/api/verify", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-Studio-Action": "1" },
        body: JSON.stringify({ token: tok, remember: rememberCheck.checked }),
      });
      if (res.status === 429) {
        authStatus.textContent = "Bloqueado temporariamente.";
        authStatus.className = "status err";
      } else if (!res.ok) {
        authStatus.textContent = "Acesso negado.";
        authStatus.className = "status err";
      } else {
        tokenInput.value = "";
        await loadStudioData(false);
        showToast("Autenticado.");
      }
    } catch {
      authStatus.textContent = "Falha de rede.";
      authStatus.className = "status err";
    }
    authBtn.disabled = false;
  });

  // Topbar & Sidebar controls
  $("toggle-sidebar-btn").addEventListener("click", () => sidebar.classList.toggle("collapsed"));
  viewWrite.addEventListener("click", () => setViewMode("write"));
  viewSplit.addEventListener("click", () => setViewMode("split"));
  viewPreview.addEventListener("click", () => setViewMode("preview"));
  $("new-btn").addEventListener("click", () => resetForm(true));
  $("logout-btn").addEventListener("click", async () => {
    try {
      await fetch(BASE + "/api/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-Studio-Action": "1" },
      });
    } catch {}
    lockOut("");
    showToast("Sessão encerrada.");
  });
  publishTopBtn.addEventListener("click", () => submitPost());
  editorForm.addEventListener("submit", submitPost);
  sideSearch.addEventListener("input", renderList);

  // Inputs & Live sync
  fTitle.addEventListener("input", () => {
    if (!slugTouched && !editingSlug) fSlug.value = slugify(fTitle.value);
    renderPreview();
    scheduleDraftSave();
  });
  fSlug.addEventListener("input", () => { slugTouched = Boolean(fSlug.value.trim()); scheduleDraftSave(); });
  [fSubtitle, fSummary, fTags, fCat, fTone, fLang, fPinned].forEach((el) => {
    el.addEventListener("input", () => { renderPreview(); scheduleDraftSave(); });
    el.addEventListener("change", () => { renderPreview(); scheduleDraftSave(); });
  });
  fFont.addEventListener("change", () => { syncFontClass(); renderPreview(); scheduleDraftSave(); });
  fCover.addEventListener("input", () => { syncCoverUI(); renderPreview(); scheduleDraftSave(); });
  fAudioUrl.addEventListener("input", () => { syncAudioUI(); renderPreview(); scheduleDraftSave(); });
  fAudioTitle.addEventListener("input", () => { renderPreview(); scheduleDraftSave(); });
  fContent.addEventListener("input", () => { updateCounters(); renderPreview(); scheduleDraftSave(); });

  // Formatting toolbar
  $("toolbar").querySelectorAll("[data-md]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.md;
      if (k === "h1") insertAtCursor("\\n# Título\\n");
      else if (k === "h2") insertAtCursor("\\n## Subtítulo\\n");
      else if (k === "h3") insertAtCursor("\\n### Tópico\\n");
      else if (k === "bold") wrapSelection("**", "**", "negrito");
      else if (k === "italic") wrapSelection("*", "*", "itálico");
      else if (k === "underline") wrapSelection("__", "__", "sublinhado");
      else if (k === "strike") wrapSelection("~~", "~~", "tachado");
      else if (k === "code") wrapSelection("\`", "\`", "comando");
      else if (k === "quote") insertAtCursor("\\n> Citação em destaque\\n");
      else if (k === "tip") insertAtCursor("\\n> [!TIP] Dica\\n> Observação importante.\\n");
      else if (k === "codeblock") insertAtCursor("\\n\`\`\`python\\n# código aqui\\n\`\`\`\\n");
      else if (k === "list") insertAtCursor("\\n- Item 1\\n- Item 2\\n");
      else if (k === "check") insertAtCursor("\\n- [ ] Tarefa pendente\\n- [x] Tarefa concluída\\n");
      else if (k === "hr") insertAtCursor("\\n---\\n");
      else if (k === "link") wrapSelection("[", "](https://)", "texto do link");
    });
  });

  $("color-select").addEventListener("change", (e) => {
    const c = e.target.value;
    if (c) wrapSelection("[c=" + c + "]", "[/c]", "texto colorido");
    e.target.value = "";
  });
  $("hl-select").addEventListener("change", (e) => {
    const h = e.target.value;
    if (h) wrapSelection("[hl=" + h + "]", "[/hl]", "texto destacado");
    e.target.value = "";
  });

  $("toolbar").querySelectorAll("[data-resize]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pct = btn.dataset.resize;
      const pos = fContent.selectionStart || 0;
      const before = fContent.value.slice(0, pos);
      const lineIdx = before.split("\\n").length - 1;
      resizeMediaAtLine(lineIdx, pct);
    });
  });

  // File Uploads & Drag/Drop & Paste
  $("upload-cover-btn").addEventListener("click", () => inCoverFile.click());
  $("change-cover-btn").addEventListener("click", () => inCoverFile.click());
  $("remove-cover-btn").addEventListener("click", () => { fCover.value = ""; syncCoverUI(); renderPreview(); scheduleDraftSave(); });
  inCoverFile.addEventListener("change", async () => {
    const up = await uploadSingleFile(inCoverFile.files[0]);
    inCoverFile.value = "";
    if (up && up.url) { fCover.value = up.url; syncCoverUI(); renderPreview(); scheduleDraftSave(); }
  });

  $("upload-audio-btn").addEventListener("click", () => inAudioFile.click());
  removeAudioBtn.addEventListener("click", () => { fAudioUrl.value = ""; fAudioTitle.value = ""; syncAudioUI(); renderPreview(); scheduleDraftSave(); });
  inAudioFile.addEventListener("change", async () => {
    const up = await uploadSingleFile(inAudioFile.files[0]);
    inAudioFile.value = "";
    if (up && up.url) {
      fAudioUrl.value = up.url;
      if (!fAudioTitle.value.trim()) fAudioTitle.value = up.name.replace(/\\.[^.]+$/, "");
      syncAudioUI();
      renderPreview();
      scheduleDraftSave();
    }
  });

  $("upload-img-btn").addEventListener("click", () => inImgFile.click());
  inImgFile.addEventListener("change", async () => {
    const up = await uploadSingleFile(inImgFile.files[0]);
    inImgFile.value = "";
    if (up && up.url) insertAtCursor("\\n![" + up.name.replace(/\\.[^.]+$/, "") + "|85%](" + up.url + ")\\n");
  });

  $("upload-vid-btn").addEventListener("click", () => inVidFile.click());
  inVidFile.addEventListener("change", async () => {
    const up = await uploadSingleFile(inVidFile.files[0]);
    inVidFile.value = "";
    if (up && up.url) insertAtCursor("\\n!video[" + up.name.replace(/\\.[^.]+$/, "") + "|85%](" + up.url + ")\\n");
  });

  $("upload-file-btn").addEventListener("click", () => inAttachFile.click());
  inAttachFile.addEventListener("change", async () => {
    for (const f of Array.from(inAttachFile.files || [])) {
      const up = await uploadSingleFile(f);
      if (up && up.url) {
        attachments.push({ id: up.id, name: up.name, url: up.url, size: up.size, mime: up.mime });
      }
    }
    inAttachFile.value = "";
    renderAttachments();
    renderPreview();
    scheduleDraftSave();
  });

  $("import-md-btn").addEventListener("click", () => inImportMd.click());
  inImportMd.addEventListener("change", async () => {
    const f = inImportMd.files[0];
    inImportMd.value = "";
    if (!f) return;
    const text = await f.text();
    const mTitle = text.match(/^#\\s+(.+)$/m);
    if (mTitle && !fTitle.value.trim()) {
      fTitle.value = mTitle[1].trim().slice(0, 140);
      if (!slugTouched && !editingSlug) fSlug.value = slugify(fTitle.value);
    }
    fContent.value = text.slice(0, 48000);
    updateCounters();
    renderPreview();
    scheduleDraftSave();
    showToast("Importado: " + f.name);
  });

  dropArea.addEventListener("dragover", (e) => { e.preventDefault(); dropArea.classList.add("drag-over"); });
  dropArea.addEventListener("dragleave", () => dropArea.classList.remove("drag-over"));
  dropArea.addEventListener("drop", async (e) => {
    e.preventDefault();
    dropArea.classList.remove("drag-over");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      await handleDroppedOrPastedFiles(e.dataTransfer.files);
    }
  });
  fContent.addEventListener("paste", async (e) => {
    const items = e.clipboardData && e.clipboardData.files;
    if (items && items.length) {
      e.preventDefault();
      await handleDroppedOrPastedFiles(items);
    }
  });

  loadStudioData(true);
})();
`;
