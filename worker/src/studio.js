/**
 * Private standalone Author Studio assets served exclusively under /<ADMIN_STUDIO_PATH>.
 * Strict CSP (zero inline script/style, zero innerHTML, zero hints/instructions on lock screen).
 */

export const STARTER_BLOG_POSTS = [
  {
    slug: "por-que-transformei-meu-portfolio-em-caderno-de-campo",
    title: "Por que transformei o slicesec.me em um caderno de campo (e blog técnico)",
    summary: "Portfólio estático mostra só o resultado pronto. Criei essa seção para registrar ferramentas que testo, anotações de cibersegurança/OSINT, código e aprendizados reais do dia a dia.",
    category: "notes",
    tone: "informal",
    lang: "pt",
    pinned: true,
    tags: ["blog", "ccomp", "cybersec", "aprendizado"],
    cover: "",
    createdAt: "2026-12-28T19:30:00.000Z",
    updatedAt: "2026-12-28T19:30:00.000Z",
    content: "Um portfólio comum costuma mostrar só o produto final polido: o repositório pronto no GitHub, o certificado emitido ou o projeto fechado.\n\nMas `90%` do que realmente importa em **Ciência da Computação, Red Team e OSINT** acontece no meio do caminho — aquela ferramenta CLI absurda que você descobre às 2h da manhã, um detalhe de protocolo que resolve um bug chato, ou uma mudança de mentalidade estudando.\n\n## O que vou publicar por aqui\n\nA ideia deste espaço é misturar o **formal** e o **informal** sem burocracia:\n\n- **Ferramentas que vi e testei:** utilitários open-source, CLIs em Rust/Python, engines de scraping e automação que valem o tempo.\n- **Cybersec, OSINT & Forense:** notas técnicas de laboratório, metodologia de coleta, validação de evidências e boas práticas.\n- **IA Agêntica & Engenharia:** fluxos reais usando MCP, modelos locais e agentes sem cair em hype vazio.\n- **Notas rápidas de estudo:** aprendizados diretos da graduação em CComp e da preparação para Perito Criminal.\n\n> [!NOTE] Interação simples e sem rastreamento\n> Você não precisa criar conta nem fazer login para ler ou curtir um post. O botão de curtir guarda apenas a contagem anônima.\n\nSe algum post te ajudar ou te apresentar uma ferramenta útil, deixa uma curtida aí embaixo.",
  },
  {
    slug: "stack-web-recon-sem-estourar-ram-http-obscura",
    title: "Recon e Coleta Web sem estourar RAM: HTTP/TLS primeiro + Headless leve",
    summary: "Como separo coleta rápida com impersonação TLS (curl_cffi / Scrapling) de motores headless leves como o Obscura antes de abrir um navegador completo.",
    category: "tools",
    tone: "formal",
    lang: "pt",
    pinned: false,
    tags: ["obscura", "recon", "scraping", "osint", "python"],
    cover: "",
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
  <title>slicesec // console</title>
  <link rel="stylesheet" href="/${basePath}/studio.css" />
</head>
<body data-base="/${basePath}">
  <main class="wrap">
    <!-- Acesso restrito (sem instruções ou dicas) -->
    <section id="lock-view" class="card lock-card">
      <div class="kicker">SLICESEC // ACESSO RESTRITO</div>
      <form id="auth-form" class="stack" autocomplete="off">
        <input type="password" id="token-input" class="input mono" required minlength="12" placeholder="••••••••••••" aria-label="Chave de acesso" />
        <label class="check-row">
          <input type="checkbox" id="remember-check" />
          <span>Manter sessão neste dispositivo</span>
        </label>
        <div class="row">
          <button type="submit" id="auth-btn" class="btn btn-primary">Entrar</button>
          <span id="auth-status" class="status" role="status" aria-live="polite"></span>
        </div>
      </form>
    </section>

    <!-- Estúdio de Publicação -->
    <section id="studio-view" class="stack hidden">
      <header class="card bar">
        <div class="bar-left">
          <span class="dot"></span>
          <strong id="mode-label">Nova Publicação</strong>
        </div>
        <div class="bar-right">
          <a href="https://slicesec.me/blog.html" target="_blank" rel="noopener noreferrer" class="btn">Ver Blog ↗</a>
          <button type="button" id="new-btn" class="btn">+ Novo</button>
          <button type="button" id="logout-btn" class="btn">Bloquear</button>
        </div>
      </header>

      <section class="card stack-sm">
        <div class="kicker">PUBLICAÇÕES</div>
        <div id="posts-list" class="posts-list"></div>
      </section>

      <section class="card">
        <form id="editor-form" class="stack" novalidate>
          <div class="grid-2">
            <label class="field">
              <span class="label">TÍTULO *</span>
              <input type="text" id="f-title" class="input" maxlength="140" required placeholder="Título do post" />
            </label>
            <label class="field">
              <span class="label">SLUG DO LINK</span>
              <input type="text" id="f-slug" class="input mono" maxlength="78" placeholder="gerado-automaticamente" />
            </label>
          </div>

          <div class="grid-3">
            <label class="field">
              <span class="label">CATEGORIA</span>
              <select id="f-cat" class="input">
                <option value="tools">Ferramentas &amp; Descobertas</option>
                <option value="cyber">Cybersec, OSINT &amp; Forense</option>
                <option value="ai-dev">IA Agêntica &amp; Código</option>
                <option value="notes">Aprendizados &amp; Notas</option>
              </select>
            </label>
            <label class="field">
              <span class="label">ESTILO / VIBE</span>
              <select id="f-tone" class="input">
                <option value="informal">Informal · Nota / Descoberta</option>
                <option value="formal">Formal · Artigo Técnico</option>
              </select>
            </label>
            <label class="field">
              <span class="label">IDIOMA</span>
              <select id="f-lang" class="input">
                <option value="pt">PT-BR</option>
                <option value="en">English</option>
                <option value="both">PT / EN</option>
              </select>
            </label>
          </div>

          <div class="grid-2">
            <label class="field">
              <span class="label">TAGS (SEPARADAS POR VÍRGULA)</span>
              <input type="text" id="f-tags" class="input mono" maxlength="140" placeholder="obscura, osint, rust, cli" />
            </label>
            <label class="field">
              <span class="label">CAPA OPCIONAL (HTTPS OU ASSETS/...)</span>
              <input type="url" id="f-cover" class="input mono" maxlength="300" placeholder="https://... ou assets/..." />
            </label>
          </div>

          <label class="field">
            <span class="label">RESUMO CURTO (OPCIONAL — AUTO-GERADO SE VAZIO)</span>
            <input type="text" id="f-summary" class="input" maxlength="280" placeholder="Resumo exibido no card do blog" />
          </label>

          <label class="check-row">
            <input type="checkbox" id="f-pinned" />
            <span>Fixar publicação no topo do blog</span>
          </label>

          <div class="editor-box">
            <div class="editor-head">
              <div class="tabs">
                <button type="button" id="tab-write" class="tab active">Escrever (Markdown)</button>
                <button type="button" id="tab-preview" class="tab">Preview</button>
              </div>
              <span id="char-count" class="mono muted">0 / 48000</span>
            </div>

            <div id="md-bar" class="md-bar">
              <button type="button" class="md-btn" data-md="h2">H2</button>
              <button type="button" class="md-btn" data-md="h3">H3</button>
              <button type="button" class="md-btn" data-md="bold">B</button>
              <button type="button" class="md-btn" data-md="italic">I</button>
              <button type="button" class="md-btn" data-md="code">\`code\`</button>
              <button type="button" class="md-btn" data-md="codeblock">{ } Bloco</button>
              <button type="button" class="md-btn" data-md="tip">Nota</button>
              <button type="button" class="md-btn" data-md="list">Lista</button>
              <button type="button" class="md-btn" data-md="link">Link</button>
              <button type="button" class="md-btn" data-md="img">Img</button>
            </div>

            <textarea id="f-content" class="textarea mono" rows="15" maxlength="48000" required placeholder="Escreva em Markdown..."></textarea>
            <div id="preview-box" class="prose hidden"></div>
          </div>

          <div class="row">
            <button type="submit" id="save-btn" class="btn btn-primary">Publicar</button>
            <span id="editor-status" class="status" role="status" aria-live="polite"></span>
          </div>
        </form>
      </section>
    </section>
  </main>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  <script src="/${basePath}/studio.js"></script>
</body>
</html>`;
}

export const STUDIO_CSS = `:root {
  --bg: #050508;
  --card: #0c0c11;
  --border: rgba(255,255,255,0.14);
  --border-strong: rgba(255,255,255,0.36);
  --text: #f5f5f7;
  --muted: #9ca3af;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  min-height: 100vh;
  background: radial-gradient(circle at 50% 0%, rgba(255,255,255,0.06), transparent 55%), var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  line-height: 1.55;
  padding: 28px 16px 64px;
}
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.muted { color: var(--muted); font-size: 0.74rem; }
.hidden { display: none !important; }
.wrap { max-width: 920px; margin: 0 auto; }
.stack { display: flex; flex-direction: column; gap: 16px; }
.stack-sm { display: flex; flex-direction: column; gap: 10px; }
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 20px 22px;
}
.lock-card { max-width: 420px; margin: 14vh auto 0; }
.kicker {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  color: var(--muted);
  margin-bottom: 12px;
}
.bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
}
.bar-left, .bar-right, .row, .tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 8px #22c55e; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 5px; }
.label { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.68rem; letter-spacing: 0.08em; color: var(--muted); }
.input, .textarea {
  width: 100%;
  background: #06060a;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 9px;
  padding: 9px 12px;
  font-size: 0.88rem;
  outline: none;
}
.input:focus, .textarea:focus { border-color: var(--border-strong); }
.input[readonly] { opacity: 0.6; cursor: not-allowed; }
.check-row { display: inline-flex; align-items: center; gap: 8px; font-size: 0.82rem; color: #d1d5db; cursor: pointer; }
.check-row input { accent-color: #ffffff; width: 15px; height: 15px; }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: rgba(255,255,255,0.05);
  color: var(--text);
  text-decoration: none;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}
.btn:hover { border-color: var(--border-strong); background: rgba(255,255,255,0.12); }
.btn-primary { background: #ffffff; color: #050508; border-color: #ffffff; }
.btn-primary:hover { background: #e5e7eb; border-color: #e5e7eb; }
.btn-danger { border-color: rgba(248,113,113,0.45); color: #fca5a5; }
.btn-danger:hover { background: #ef4444; border-color: #ef4444; color: #ffffff; }
.btn:disabled { opacity: 0.55; cursor: wait; }
.status { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.76rem; color: var(--muted); }
.status.ok { color: #86efac; }
.status.err { color: #fca5a5; }
.posts-list { max-height: 200px; overflow-y: auto; display: flex; flex-direction: column; gap: 7px; }
.post-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 9px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
}
.post-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.post-info strong { font-size: 0.86rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.post-info span { font-size: 0.7rem; color: var(--muted); }
.editor-box { border: 1px solid var(--border); border-radius: 10px; overflow: hidden; background: #06060a; }
.editor-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border);
  background: rgba(255,255,255,0.03);
}
.tab {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--muted);
  border-radius: 999px;
  padding: 4px 11px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.72rem;
  cursor: pointer;
}
.tab.active { background: #ffffff; color: #050508; border-color: #ffffff; font-weight: 700; }
.md-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding: 7px 10px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.md-btn {
  background: rgba(255,255,255,0.05);
  border: 1px solid var(--border);
  color: #e5e7eb;
  border-radius: 6px;
  padding: 3px 9px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.7rem;
  cursor: pointer;
}
.md-btn:hover { background: #ffffff; color: #050508; }
.textarea { border: none; border-radius: 0; resize: vertical; min-height: 290px; line-height: 1.62; font-size: 0.84rem; }
.prose { padding: 18px 20px; min-height: 290px; font-size: 0.94rem; line-height: 1.72; color: #e5e7eb; }
.prose > * + * { margin-top: 14px; }
.prose h2 { font-size: 1.24rem; border-bottom: 1px solid var(--border); padding-bottom: 5px; }
.prose h3 { font-size: 1.08rem; }
.prose ul, .prose ol { padding-left: 22px; }
.prose code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: rgba(255,255,255,0.09); padding: 2px 6px; border-radius: 5px; font-size: 0.85em; }
.prose pre { background: #040406; border: 1px solid var(--border); border-radius: 9px; padding: 12px; overflow-x: auto; }
.prose pre code { background: none; padding: 0; }
.prose blockquote { border-left: 3px solid #ffffff; padding: 10px 14px; background: rgba(255,255,255,0.04); border-radius: 8px; }
.prose img { max-width: 100%; border-radius: 8px; border: 1px solid var(--border); }
.toast {
  position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(16px);
  background: #ffffff; color: #050508; padding: 8px 16px; border-radius: 999px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.78rem; font-weight: 700;
  opacity: 0; pointer-events: none; transition: all 0.2s ease;
}
.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
@media (max-width: 720px) { .grid-2, .grid-3 { grid-template-columns: 1fr; } }
`;

export const STUDIO_JS = `(() => {
  const BASE = document.body.dataset.base || "";
  const lockView = document.getElementById("lock-view");
  const studioView = document.getElementById("studio-view");
  const authForm = document.getElementById("auth-form");
  const tokenInput = document.getElementById("token-input");
  const rememberCheck = document.getElementById("remember-check");
  const authBtn = document.getElementById("auth-btn");
  const authStatus = document.getElementById("auth-status");
  const modeLabel = document.getElementById("mode-label");
  const postsList = document.getElementById("posts-list");
  const editorForm = document.getElementById("editor-form");
  const fTitle = document.getElementById("f-title");
  const fSlug = document.getElementById("f-slug");
  const fCat = document.getElementById("f-cat");
  const fTone = document.getElementById("f-tone");
  const fLang = document.getElementById("f-lang");
  const fTags = document.getElementById("f-tags");
  const fCover = document.getElementById("f-cover");
  const fSummary = document.getElementById("f-summary");
  const fPinned = document.getElementById("f-pinned");
  const fContent = document.getElementById("f-content");
  const charCount = document.getElementById("char-count");
  const tabWrite = document.getElementById("tab-write");
  const tabPreview = document.getElementById("tab-preview");
  const mdBar = document.getElementById("md-bar");
  const previewBox = document.getElementById("preview-box");
  const saveBtn = document.getElementById("save-btn");
  const editorStatus = document.getElementById("editor-status");
  const toast = document.getElementById("toast");

  let posts = [];
  let stats = {};
  let editingSlug = null;
  let slugTouched = false;
  let toastTimer = null;

  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function getToken() {
    return sessionStorage.getItem("slicesec_studio_tok") || localStorage.getItem("slicesec_studio_tok") || "";
  }

  function setToken(tok, remember) {
    sessionStorage.removeItem("slicesec_studio_tok");
    localStorage.removeItem("slicesec_studio_tok");
    if (!tok) return;
    if (remember) localStorage.setItem("slicesec_studio_tok", tok);
    else sessionStorage.setItem("slicesec_studio_tok", tok);
  }

  function slugify(raw) {
    return String(raw || "")
      .normalize("NFD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 76);
  }

  function safeUrl(raw, imgOnly) {
    const t = String(raw || "").trim();
    if (!t) return "";
    if (/^assets\\/[a-zA-Z0-9_./-]+$/.test(t) && !t.includes("..")) return "https://slicesec.me/" + t;
    try {
      const u = new URL(t);
      if (u.protocol === "https:" || (!imgOnly && u.protocol === "http:")) return u.href;
    } catch {}
    return "";
  }

  function appendInline(el, text) {
    const re = /(\`[^\`\\n]+\`|\\*\\*[^*\\n]+\\*\\*|~~[^~\\n]+~~|\\*[^*\\n]+\\*|\\[[^\\]\\n]+\\]\\([^)\\s]+\\))/g;
    let last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
      const tk = m[0];
      if (tk.startsWith("\`")) {
        const c = document.createElement("code"); c.textContent = tk.slice(1, -1); el.appendChild(c);
      } else if (tk.startsWith("**")) {
        const s = document.createElement("strong"); s.textContent = tk.slice(2, -2); el.appendChild(s);
      } else if (tk.startsWith("~~")) {
        const d = document.createElement("del"); d.textContent = tk.slice(2, -2); el.appendChild(d);
      } else if (tk.startsWith("*")) {
        const e = document.createElement("em"); e.textContent = tk.slice(1, -1); el.appendChild(e);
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

  function renderPreview(md) {
    const frag = document.createDocumentFragment();
    const lines = String(md || "").replace(/\\r\\n/g, "\\n").split("\\n");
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
      const hm = t.match(/^(#{1,3})\\s+(.+)$/);
      if (hm) {
        const h = document.createElement(hm[1].length === 1 ? "h2" : hm[1].length === 2 ? "h3" : "h4");
        appendInline(h, hm[2]); frag.appendChild(h); i++; continue;
      }
      const im = t.match(/^!\\[([^\\]]*)\\]\\(([^)\\s]+)\\)$/);
      if (im) {
        const src = safeUrl(im[2], true);
        if (src) { const img = document.createElement("img"); img.src = src; img.alt = im[1]; frag.appendChild(img); }
        i++; continue;
      }
      if (t.startsWith(">")) {
        const q = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) { q.push(lines[i].trim().replace(/^>\\s?/, "")); i++; }
        const bq = document.createElement("blockquote");
        const p = document.createElement("p");
        appendInline(p, q.join(" "));
        bq.appendChild(p); frag.appendChild(bq); continue;
      }
      if (/^[-*]\\s+/.test(t) || /^\\d+\\.\\s+/.test(t)) {
        const ol = /^\\d+\\.\\s+/.test(t);
        const list = document.createElement(ol ? "ol" : "ul");
        while (i < lines.length) {
          const m = ol ? lines[i].trim().match(/^\\d+\\.\\s+(.+)$/) : lines[i].trim().match(/^[-*]\\s+(.+)$/);
          if (!m) break;
          const li = document.createElement("li"); appendInline(li, m[1]); list.appendChild(li); i++;
        }
        frag.appendChild(list); continue;
      }
      const p = document.createElement("p");
      appendInline(p, t);
      frag.appendChild(p);
      i++;
    }
    previewBox.replaceChildren(frag);
  }

  function setTab(mode) {
    const prev = mode === "preview";
    tabWrite.classList.toggle("active", !prev);
    tabPreview.classList.toggle("active", prev);
    fContent.classList.toggle("hidden", prev);
    mdBar.classList.toggle("hidden", prev);
    previewBox.classList.toggle("hidden", !prev);
    if (prev) renderPreview(fContent.value);
  }

  function resetForm() {
    editingSlug = null;
    slugTouched = false;
    editorForm.reset();
    fSlug.readOnly = false;
    fCat.value = "tools";
    fTone.value = "informal";
    fLang.value = "pt";
    charCount.textContent = "0 / 48000";
    modeLabel.textContent = "Nova Publicação";
    saveBtn.textContent = "Publicar";
    editorStatus.textContent = "";
    editorStatus.className = "status";
    setTab("write");
  }

  function loadIntoForm(slug) {
    const p = posts.find((x) => x.slug === slug);
    if (!p) return;
    editingSlug = p.slug;
    slugTouched = true;
    fTitle.value = p.title || "";
    fSlug.value = p.slug || "";
    fSlug.readOnly = true;
    fCat.value = p.category || "notes";
    fTone.value = p.tone || "informal";
    fLang.value = p.lang || "pt";
    fTags.value = (p.tags || []).join(", ");
    fCover.value = p.cover || "";
    fSummary.value = p.summary || "";
    fPinned.checked = Boolean(p.pinned);
    fContent.value = p.content || "";
    charCount.textContent = fContent.value.length + " / 48000";
    modeLabel.textContent = "Editando: " + p.slug;
    saveBtn.textContent = "Salvar Alterações";
    editorStatus.textContent = "";
    editorStatus.className = "status";
    setTab("write");
    fTitle.focus();
  }

  function renderList() {
    const frag = document.createDocumentFragment();
    posts.forEach((p) => {
      const st = stats[p.slug] || { views: 0, likes: 0 };
      const row = document.createElement("div");
      row.className = "post-row";
      const info = document.createElement("div");
      info.className = "post-info";
      const strong = document.createElement("strong");
      strong.textContent = (p.pinned ? "★ " : "") + p.title;
      const sub = document.createElement("span");
      sub.className = "mono";
      sub.textContent = "/" + p.slug + " · 👁 " + (st.views || 0) + " · ♥ " + (st.likes || 0);
      info.append(strong, sub);

      const acts = document.createElement("div");
      acts.className = "row";
      const openA = document.createElement("a");
      openA.className = "btn";
      openA.href = "https://slicesec.me/blog.html#post/" + encodeURIComponent(p.slug);
      openA.target = "_blank";
      openA.rel = "noopener noreferrer";
      openA.textContent = "Ver ↗";

      const editB = document.createElement("button");
      editB.type = "button";
      editB.className = "btn";
      editB.textContent = "Editar";
      editB.addEventListener("click", () => loadIntoForm(p.slug));

      const delB = document.createElement("button");
      delB.type = "button";
      delB.className = "btn btn-danger";
      delB.textContent = "Excluir";
      let armed = false;
      delB.addEventListener("click", async () => {
        if (!armed) {
          armed = true;
          delB.textContent = "Confirmar?";
          setTimeout(() => { armed = false; delB.textContent = "Excluir"; }, 3000);
          return;
        }
        await deletePost(p.slug);
      });

      acts.append(openA, editB, delB);
      row.append(info, acts);
      frag.appendChild(row);
    });
    postsList.replaceChildren(frag);
  }

  function lockOut(errMsg) {
    setToken("", false);
    studioView.classList.add("hidden");
    lockView.classList.remove("hidden");
    authStatus.textContent = errMsg || "";
    authStatus.className = errMsg ? "status err" : "status";
    tokenInput.focus();
  }

  async function loadStudioData() {
    const tok = getToken();
    if (!tok) return;
    const res = await fetch(BASE + "/api/posts", {
      headers: { Authorization: "Bearer " + tok },
      cache: "no-store",
    });
    if (res.status === 401) { lockOut("Sessão expirada."); return; }
    if (!res.ok) return;
    const data = await res.json();
    posts = Array.isArray(data.posts) ? data.posts : [];
    stats = data.stats || {};
    lockView.classList.add("hidden");
    studioView.classList.remove("hidden");
    renderList();
  }

  async function deletePost(slug) {
    const tok = getToken();
    const res = await fetch(BASE + "/api/posts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok },
      body: JSON.stringify({ slug }),
    });
    if (res.status === 401) { lockOut("Não autorizado."); return; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      editorStatus.textContent = data.error || "Erro ao excluir.";
      editorStatus.className = "status err";
      return;
    }
    posts = Array.isArray(data.posts) ? data.posts : posts.filter((x) => x.slug !== slug);
    delete stats[slug];
    if (editingSlug === slug) resetForm();
    renderList();
    showToast("Post removido.");
  }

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
    authStatus.className = "status";
    try {
      const res = await fetch(BASE + "/api/verify", {
        method: "POST",
        headers: { Authorization: "Bearer " + tok },
      });
      if (res.status === 429) {
        authStatus.textContent = "Bloqueado temporariamente.";
        authStatus.className = "status err";
        authBtn.disabled = false;
        return;
      }
      if (!res.ok) {
        authStatus.textContent = "Acesso negado.";
        authStatus.className = "status err";
        authBtn.disabled = false;
        return;
      }
      setToken(tok, rememberCheck.checked);
      tokenInput.value = "";
      await loadStudioData();
      resetForm();
      showToast("Autenticado.");
    } catch {
      authStatus.textContent = "Falha de rede.";
      authStatus.className = "status err";
    }
    authBtn.disabled = false;
  });

  document.getElementById("new-btn").addEventListener("click", resetForm);
  document.getElementById("logout-btn").addEventListener("click", () => {
    lockOut("");
    showToast("Sessão encerrada.");
  });

  fTitle.addEventListener("input", () => {
    if (!slugTouched && !editingSlug) fSlug.value = slugify(fTitle.value);
  });
  fSlug.addEventListener("input", () => { slugTouched = Boolean(fSlug.value.trim()); });
  fContent.addEventListener("input", () => { charCount.textContent = fContent.value.length + " / 48000"; });
  tabWrite.addEventListener("click", () => setTab("write"));
  tabPreview.addEventListener("click", () => setTab("preview"));

  mdBar.querySelectorAll("[data-md]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.md;
      const s = fContent.selectionStart || 0, e = fContent.selectionEnd || 0;
      const sel = fContent.value.slice(s, e);
      let ins = "";
      if (k === "h2") ins = "\\n## " + (sel || "Subtítulo") + "\\n";
      else if (k === "h3") ins = "\\n### " + (sel || "Tópico") + "\\n";
      else if (k === "bold") ins = "**" + (sel || "texto") + "**";
      else if (k === "italic") ins = "*" + (sel || "texto") + "*";
      else if (k === "code") ins = "\`" + (sel || "cmd") + "\`";
      else if (k === "codeblock") ins = "\\n\`\`\`python\\n" + (sel || "# código") + "\\n\`\`\`\\n";
      else if (k === "tip") ins = "\\n> [!TIP] Nota\\n> " + (sel || "Texto aqui.") + "\\n";
      else if (k === "list") ins = "\\n- " + (sel || "Item 1") + "\\n- Item 2\\n";
      else if (k === "link") ins = "[" + (sel || "link") + "](https://)";
      else if (k === "img") ins = "\\n![" + (sel || "legenda") + "](https://)\\n";
      fContent.setRangeText(ins, s, e, "end");
      fContent.focus();
      charCount.textContent = fContent.value.length + " / 48000";
    });
  });

  editorForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const tok = getToken();
    const title = fTitle.value.trim();
    const content = fContent.value.trim();
    const cover = fCover.value.trim();
    if (title.length < 3 || content.length < 10) {
      editorStatus.textContent = "Título (mín. 3) e conteúdo (mín. 10) obrigatórios.";
      editorStatus.className = "status err";
      return;
    }
    if (cover && !safeUrl(cover, true)) {
      editorStatus.textContent = "URL de capa inválida.";
      editorStatus.className = "status err";
      return;
    }
    saveBtn.disabled = true;
    saveBtn.textContent = "Salvando...";
    editorStatus.textContent = "";
    try {
      const res = await fetch(BASE + "/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok },
        body: JSON.stringify({
          originalSlug: editingSlug || "",
          slug: slugify(fSlug.value || title),
          title,
          category: fCat.value,
          tone: fTone.value,
          lang: fLang.value,
          tags: fTags.value,
          cover,
          summary: fSummary.value.trim(),
          pinned: fPinned.checked,
          content,
        }),
      });
      if (res.status === 401) { lockOut("Sessão expirada."); saveBtn.disabled = false; return; }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        editorStatus.textContent = data.error || "Erro ao salvar.";
        editorStatus.className = "status err";
      } else {
        posts = Array.isArray(data.posts) ? data.posts : posts;
        renderList();
        resetForm();
        showToast("Publicado no blog!");
      }
    } catch {
      editorStatus.textContent = "Falha de rede.";
      editorStatus.className = "status err";
    }
    saveBtn.disabled = false;
    saveBtn.textContent = editingSlug ? "Salvar Alterações" : "Publicar";
  });

  if (getToken()) loadStudioData();
  else tokenInput.focus();
})();
`;
