/**
 * Cloudflare Worker backend for slicesec.me
 * Public endpoints:
 *   GET  /api/visits            - Read global visit count
 *   POST /api/visits            - Increment visit count (daily SHA-256 deduplicated, no raw IP stored)
 *   POST /api/osint-inquiry     - Forward OSINT quote request to private Discord Webhook / Resend email
 *   GET  /api/supporters        - Return approved public LivePix supporter notes
 *   POST /api/webhooks/livepix  - Receive LivePix webhook (secret-checked), notify Discord & store note
 *   GET  /api/blog/posts        - Return published blog posts + anonymous views/likes counters
 *   POST /api/blog/view         - Increment post view count (24h SHA-256 deduplicated per slug)
 *   POST /api/blog/like         - Toggle anonymous post like/unlike (1 per visitor hash per slug)
 *   POST /api/blog/subscribe    - Double opt-in email subscription (anti-enumeration + daily cap)
 *   GET  /api/blog/confirm      - Confirm pending double opt-in token
 *   GET  /api/blog/unsubscribe  - 1-click tokenized unsubscribe
 *
 * Private Author Console (mounted ONLY at /<ADMIN_STUDIO_PATH>, never exposed on slicesec.me):
 *   GET    /<ADMIN_STUDIO_PATH>            - Standalone private console UI (noindex, strict CSP)
 *   POST   /<ADMIN_STUDIO_PATH>/api/verify - Constant-time token auth -> HttpOnly KV session cookie
 *   POST   /<ADMIN_STUDIO_PATH>/api/logout - Server-side session revocation + cookie clear
 *   POST   /<ADMIN_STUDIO_PATH>/api/upload - Authenticated upload (magic-byte verified)
 *   GET    /<ADMIN_STUDIO_PATH>/api/posts  - Authenticated list of posts + stats
 *   POST   /<ADMIN_STUDIO_PATH>/api/posts  - Authenticated create/update post + batch Resend notify
 *   DELETE /<ADMIN_STUDIO_PATH>/api/posts  - Authenticated delete post + stats & orphan media cleanup
 */

import { STARTER_BLOG_POSTS, STUDIO_CSS, STUDIO_JS, renderStudioHtml } from "./studio.js";

const MAX_BODY_BYTES = 12_000;
const MAX_BLOG_ADMIN_BYTES = 80_000;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/;
const MEDIA_ID_RE = /^[a-f0-9]{12,24}$/;
const STUDIO_PATH_RE = /^[a-zA-Z0-9._/-]{8,128}$/;
const SESSION_ID_RE = /^[a-f0-9]{64}$/;
const CONFIRM_TOKEN_RE = /^[a-f0-9]{48}$/;
const EMAIL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const VALID_BLOG_CATS = new Set(["tools", "cyber", "ai-dev", "notes"]);
const VALID_BLOG_TONES = new Set(["formal", "informal"]);
const VALID_BLOG_LANGS = new Set(["pt", "en", "both"]);
const VALID_BLOG_FONTS = new Set(["sans", "serif", "mono"]);
const INLINE_SAFE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/mp4",
  "audio/webm",
]);
const SEED_BLOG_SLUGS = new Set(STARTER_BLOG_POSTS.map((p) => p.slug));

function normalizeStudioPath(raw) {
  let s = String(raw || "").trim();
  if (/^https?:\/\//i.test(s)) {
    try {
      s = new URL(s).pathname;
    } catch {
      return "";
    }
  }
  s = s.replace(/^\/+|\/+$/g, "");
  if (!STUDIO_PATH_RE.test(s) || s.includes("..") || s.includes("//")) return "";
  return s;
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = env.ALLOWED_ORIGIN || "https://slicesec.me";
  const allowLocal = env.ALLOW_LOCAL_CORS === "true";
  const okOrigin =
    origin === allowed ||
    origin === "https://www.slicesec.me" ||
    (allowLocal && (/^http:\/\/127\.0\.0\.1:\d+$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin)))
      ? origin
      : allowed;
  return {
    "Access-Control-Allow-Origin": okOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  };
}

function privateSecurityHeaders(contentType) {
  return {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Strict-Transport-Security": "max-age=31536000",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; img-src 'self' https: data: blob:; media-src 'self' https: blob:; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
  };
}

function randomHex(byteLen = 8) {
  const arr = new Uint8Array(byteLen);
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function sanitizeFilename(rawName) {
  const base = String(rawName || "file")
    .split(/[\\/]/)
    .pop()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 80);
  return base || "arquivo.bin";
}

function inferMimeFromExt(filename, rawMime) {
  const m = String(rawMime || "").split(";")[0].trim().toLowerCase();
  const ext = (filename.split(".").pop() || "").toLowerCase();
  const map = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    avif: "image/avif",
    mp4: "video/mp4",
    webm: "video/webm",
    mp3: "audio/mpeg",
    ogg: "audio/ogg",
    wav: "audio/wav",
    m4a: "audio/mp4",
    pdf: "application/pdf",
    md: "text/markdown",
    txt: "text/plain",
    json: "application/json",
    zip: "application/zip",
    csv: "text/csv",
  };
  if (map[ext]) return map[ext];
  if (INLINE_SAFE_MIMES.has(m)) return m;
  return "application/octet-stream";
}

function verifyInlineMagicBytes(claimedMime, headBytes) {
  if (!headBytes || headBytes.length < 4) return false;
  const b = headBytes;
  const ascii4 = (off) =>
    b.length >= off + 4
      ? String.fromCharCode(b[off], b[off + 1], b[off + 2], b[off + 3])
      : "";

  if (claimedMime === "image/png") {
    return b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
      b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a;
  }
  if (claimedMime === "image/jpeg") {
    return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  }
  if (claimedMime === "image/gif") {
    const g = ascii4(0);
    return g === "GIF8" && b.length >= 6 && (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61;
  }
  if (claimedMime === "image/webp") {
    return b.length >= 12 && ascii4(0) === "RIFF" && ascii4(8) === "WEBP";
  }
  if (claimedMime === "image/avif") {
    if (b.length < 12 || ascii4(4) !== "ftyp") return false;
    const brand = ascii4(8);
    return brand === "avif" || brand === "avis" || brand === "mif1" || brand === "msf1";
  }
  if (claimedMime === "video/mp4" || claimedMime === "audio/mp4") {
    return b.length >= 8 && ascii4(4) === "ftyp";
  }
  if (claimedMime === "video/webm" || claimedMime === "audio/webm") {
    return b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3;
  }
  if (claimedMime === "audio/mpeg") {
    return (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);
  }
  if (claimedMime === "audio/ogg") {
    return ascii4(0) === "OggS";
  }
  if (claimedMime === "audio/wav") {
    return b.length >= 12 && ascii4(0) === "RIFF" && ascii4(8) === "WAVE";
  }
  return false;
}

function mediaKindFromMime(mime) {
  if (mime.startsWith("image/") && INLINE_SAFE_MIMES.has(mime)) return "image";
  if (mime.startsWith("video/") && INLINE_SAFE_MIMES.has(mime)) return "video";
  if (mime.startsWith("audio/") && INLINE_SAFE_MIMES.has(mime)) return "audio";
  return "file";
}

function extractMediaIdsFromPost(post) {
  const ids = new Set();
  if (!post || typeof post !== "object") return ids;
  const scan = (str) => {
    const s = String(str || "");
    const re = /\/media\/([a-f0-9]{12,24})(?:\/|\b)/gi;
    let m;
    while ((m = re.exec(s)) !== null) ids.add(m[1].toLowerCase());
  };
  scan(post.cover);
  if (post.audio && post.audio.url) scan(post.audio.url);
  if (Array.isArray(post.attachments)) {
    for (const a of post.attachments) {
      if (a && a.url) scan(a.url);
      if (a && a.id && MEDIA_ID_RE.test(String(a.id))) ids.add(String(a.id).toLowerCase());
    }
  }
  scan(post.content);
  return ids;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function subscriberEmailHash(email, env) {
  const salt = env.IP_HASH_SALT || "slicesec-daily-salt";
  return (await sha256Hex(`sub:${String(email || "").toLowerCase()}:${salt}`)).slice(0, 32);
}

async function getLegacySubscribersList(env) {
  if (!env.SLICESEC_KV) return [];
  try {
    const raw = await env.SLICESEC_KV.get("blog:subscribers");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function getSubscribersList(env) {
  if (!env.SLICESEC_KV) return [];
  const byEmail = new Map();

  // 1. Legacy array compatibility (seamless zero-data-loss migration)
  const legacy = await getLegacySubscribersList(env);
  for (const s of legacy) {
    if (s && s.email && s.token) byEmail.set(String(s.email).toLowerCase(), s);
  }

  // 2. Atomic per-subscriber KV keys: blog:sub:<hash>
  try {
    let cursor;
    const keys = [];
    for (let page = 0; page < 4; page += 1) {
      const res = await env.SLICESEC_KV.list({ prefix: "blog:sub:", cursor, limit: 500 });
      for (const k of res.keys || []) keys.push(k.name);
      if (res.list_complete || !res.cursor) break;
      cursor = res.cursor;
    }
    for (let i = 0; i < keys.length; i += 25) {
      const batch = keys.slice(i, i + 25);
      const values = await Promise.all(batch.map((k) => env.SLICESEC_KV.get(k)));
      for (const raw of values) {
        if (!raw) continue;
        try {
          const rec = JSON.parse(raw);
          if (rec && rec.email && rec.token) {
            byEmail.set(String(rec.email).toLowerCase(), rec);
          }
        } catch {}
      }
    }
  } catch {}

  return Array.from(byEmail.values());
}

async function sendBlogEmailViaResend(env, { to, subject, text, html, headers }) {
  if (!env.RESEND_API_KEY || !to) return { ok: false, error: "RESEND_API_KEY missing" };
  const from = env.RESEND_FROM || "slicesec.me <onboarding@resend.dev>";
  try {
    const payload = { from, to: [to], subject, text, html };
    if (headers && typeof headers === "object") payload.headers = headers;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => "");
      return { ok: false, status: res.status, error: errTxt.slice(0, 180) };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err || "network error") };
  }
}

async function notifySubscribersNewPost(env, workerOrigin, post) {
  const subs = await getSubscribersList(env);
  if (!subs.length) return { attempted: 0, sent: 0, failed: 0 };
  if (!env.RESEND_API_KEY) return { attempted: subs.length, sent: 0, failed: subs.length, note: "RESEND_API_KEY not configured" };

  const from = env.RESEND_FROM || "slicesec.me <onboarding@resend.dev>";
  const postUrl = `https://slicesec.me/post.html?p=${encodeURIComponent(post.slug)}`;
  const livepixUrl = "https://livepix.gg/d4rkprod";
  const subject = `[slicesec] ${post.title}`;
  const desc = post.subtitle || post.summary || "";

  const payloads = [];
  for (const sub of subs.slice(0, 500)) {
    if (!sub || !sub.email || !sub.token) continue;
    const unsubUrl = `${workerOrigin}/api/blog/unsubscribe?email=${encodeURIComponent(sub.email)}&token=${encodeURIComponent(sub.token)}`;
    const text = [
      `Nova publicação no blog slicesec.me`,
      ``,
      post.title,
      desc ? `\n${desc}` : "",
      ``,
      `Ler agora: ${postUrl}`,
      `Apoiar o blog (Pix): ${livepixUrl}`,
      ``,
      `---`,
      `Cancelar inscrição: ${unsubUrl}`,
    ].join("\n");

    const html = `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#050508;color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
      <div style="max-width:560px;margin:0 auto;background:#0d0d13;border:1px solid #262630;border-radius:14px;padding:28px;">
        <div style="font-family:monospace;font-size:11px;letter-spacing:2px;color:#9ca3af;margin-bottom:10px;">SLICESEC.ME // NOVA PUBLICAÇÃO</div>
        <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#ffffff;">${escapeHtml(post.title)}</h1>
        ${desc ? `<p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#d1d5db;">${escapeHtml(desc)}</p>` : ""}
        <a href="${escapeHtml(postUrl)}" style="display:inline-block;padding:11px 20px;border-radius:999px;background:#ffffff;color:#050508;text-decoration:none;font-weight:700;font-size:14px;">Ler publicação completa →</a>
        <p style="margin:22px 0 0;font-size:12px;color:#9ca3af;">Curtiu o projeto? Você também pode <a href="${escapeHtml(livepixUrl)}" style="color:#ffffff;">apoiar via LivePix</a>.</p>
        <hr style="border:none;border-top:1px solid #23232c;margin:22px 0;" />
        <p style="margin:0;font-size:11px;color:#71717a;">Você recebeu este e-mail porque se inscreveu no blog slicesec.me. <a href="${escapeHtml(unsubUrl)}" style="color:#a1a1aa;">Cancelar inscrição</a></p>
      </div>
    </body></html>`;

    payloads.push({
      from,
      to: [sub.email],
      subject,
      text,
      html,
      headers: { "List-Unsubscribe": `<${unsubUrl}>` },
    });
  }

  let sent = 0;
  let failed = 0;
  let lastErr = "";

  // Resend /emails/batch sends up to 100 personalized emails in 1 subrequest
  for (let i = 0; i < payloads.length; i += 100) {
    const chunk = payloads.slice(i, i + 100);
    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(chunk),
      });
      if (res.ok) {
        sent += chunk.length;
      } else {
        failed += chunk.length;
        const errTxt = await res.text().catch(() => "");
        if (errTxt) lastErr = errTxt.slice(0, 160);
      }
    } catch (err) {
      failed += chunk.length;
      lastErr = String(err || "network error").slice(0, 160);
    }
  }

  const domainHint = !env.RESEND_FROM || env.RESEND_FROM.includes("resend.dev");
  return {
    attempted: sent + failed,
    sent,
    failed,
    ...(failed > 0 && domainHint
      ? { note: "Configure RESEND_FROM com domínio verificado no Resend para entregar para terceiros." }
      : lastErr && failed > 0
        ? { note: lastErr.slice(0, 120) }
        : {}),
  };
}

function privateJsonResp(data, status, extraHeaders = null) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...privateSecurityHeaders("application/json; charset=utf-8"),
      ...(extraHeaders || {}),
    },
  });
}

function jsonResp(data, status, request, env, extraHeaders = null) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(request, env),
      ...(extraHeaders || {}),
    },
  });
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function cleanText(val, maxLen) {
  return String(val ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function cleanMarkdown(val, maxLen) {
  return String(val ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function slugify(raw) {
  const base = String(raw ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 76);
  if (base.length >= 3) return base;
  return `post-${Date.now().toString(36)}`;
}

async function readJsonSafe(request, maxBytes = MAX_BODY_BYTES) {
  const cl = Number.parseInt(request.headers.get("Content-Length") || "0", 10);
  if (Number.isFinite(cl) && cl > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");
  const text = await request.text();
  if (text.length > maxBytes || new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new Error("PAYLOAD_TOO_LARGE");
  }
  return JSON.parse(text || "{}");
}

async function timingSafeEqualStr(a, b) {
  const enc = new TextEncoder();
  const ha = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(a || ""))));
  const hb = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(String(b || ""))));
  let diff = 0;
  for (let i = 0; i < ha.length; i += 1) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

function extractBearerToken(request) {
  const auth = request.headers.get("Authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return "";
}

function getCookieValue(request, name) {
  const raw = request.headers.get("Cookie") || "";
  if (!raw) return "";
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === name) return part.slice(idx + 1).trim();
  }
  return "";
}

function buildStudioSessionCookie(studioPath, sid, maxAgeSec) {
  return `slicesec_sid=${sid}; HttpOnly; Secure; SameSite=Strict; Path=/${studioPath}; Max-Age=${maxAgeSec}`;
}

async function studioSessionKey(sid, env) {
  const salt = env.IP_HASH_SALT || "slicesec-daily-salt";
  return `studio:sess:${await sha256Hex(`sess:${sid}:${salt}`)}`;
}

async function verifyBlogAdmin(request, env, providedOverride = "") {
  const expected = String(env.BLOG_ADMIN_TOKEN || "").trim();
  if (expected.length < 12) {
    return { ok: false, status: 503, error: "BLOG_ADMIN_TOKEN not configured on Worker (min 12 chars)" };
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const bucket = Math.floor(Date.now() / (15 * 60 * 1000));
  const hourBucket = new Date().toISOString().slice(0, 13);
  const salt = env.IP_HASH_SALT || "slicesec-daily-salt";
  const failKey = `rl:blog_auth:${bucket}:${(await sha256Hex(`auth:${bucket}:${ip}:${salt}`)).slice(0, 22)}`;
  const globalFailKey = `rl:blog_auth_global:${hourBucket}`;

  if (env.SLICESEC_KV) {
    const [rawFails, rawGlobalFails] = await Promise.all([
      env.SLICESEC_KV.get(failKey),
      env.SLICESEC_KV.get(globalFailKey),
    ]);
    const fails = Number.parseInt(rawFails || "0", 10) || 0;
    const globalFails = Number.parseInt(rawGlobalFails || "0", 10) || 0;
    if (fails >= 5 || globalFails >= 20) {
      return { ok: false, status: 429, error: "Too many failed attempts. Try again later." };
    }
  }

  const provided = String(providedOverride || extractBearerToken(request)).trim();
  const valid = Boolean(provided) && (await timingSafeEqualStr(provided, expected));
  if (!valid) {
    if (env.SLICESEC_KV) {
      const [rawFails, rawGlobalFails] = await Promise.all([
        env.SLICESEC_KV.get(failKey),
        env.SLICESEC_KV.get(globalFailKey),
      ]);
      const nextFails = (Number.parseInt(rawFails || "0", 10) || 0) + 1;
      const nextGlobal = (Number.parseInt(rawGlobalFails || "0", 10) || 0) + 1;
      await Promise.all([
        env.SLICESEC_KV.put(failKey, String(nextFails), { expirationTtl: 900 }),
        env.SLICESEC_KV.put(globalFailKey, String(nextGlobal), { expirationTtl: 3600 }),
      ]);
      if (nextGlobal === 10 || nextGlobal === 20) {
        await sendDiscordEmbed(env, {
          title: "⚠️ Alerta de Segurança — Tentativas Falhas no Studio",
          color: 0xef4444,
          fields: [
            { name: "Falhas na hora (global)", value: String(nextGlobal), inline: true },
            { name: "Ação", value: nextGlobal >= 20 ? "Bloqueio global temporário ativado" : "Monitoramento ativo", inline: true },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: "slicesec.me • Auth Guard" },
        }).catch(() => {});
      }
    }
    return { ok: false, status: 401, error: "Invalid author token" };
  }

  return { ok: true };
}

async function verifyStudioAuth(request, env, url) {
  const sid = getCookieValue(request, "slicesec_sid");
  if (sid && SESSION_ID_RE.test(sid) && env.SLICESEC_KV) {
    const key = await studioSessionKey(sid, env);
    const active = await env.SLICESEC_KV.get(key);
    if (active) {
      // Defense-in-depth CSRF check for mutating requests authenticated by cookie
      if (request.method !== "GET" && request.method !== "HEAD") {
        const origin = request.headers.get("Origin");
        if (origin && origin !== url.origin) {
          return { ok: false, status: 403, error: "Cross-origin blocked" };
        }
        if (request.headers.get("X-Studio-Action") !== "1") {
          return { ok: false, status: 403, error: "Missing action header" };
        }
      }
      return { ok: true, method: "cookie", sessKey: key };
    }
  }
  // Fallback for direct CLI/API Bearer usage
  if (extractBearerToken(request)) {
    return verifyBlogAdmin(request, env);
  }
  return { ok: false, status: 401, error: "Unauthorized" };
}

async function getBlogStatsMap(env) {
  if (!env.SLICESEC_KV) return {};
  try {
    const raw = await env.SLICESEC_KV.get("blog:stats");
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

async function syncBlogSlugStats(env, slug, views, likes) {
  if (!env.SLICESEC_KV) return;
  const stats = await getBlogStatsMap(env);
  stats[slug] = {
    views: Math.max(0, Number(views) || 0),
    likes: Math.max(0, Number(likes) || 0),
  };
  await env.SLICESEC_KV.put("blog:stats", JSON.stringify(stats));
}

async function removeBlogSlugStats(env, slug) {
  if (!env.SLICESEC_KV) return;
  const stats = await getBlogStatsMap(env);
  const ops = [
    env.SLICESEC_KV.delete(`blog:views:${slug}`),
    env.SLICESEC_KV.delete(`blog:likes:${slug}`),
  ];
  if (Object.prototype.hasOwnProperty.call(stats, slug)) {
    delete stats[slug];
    ops.push(env.SLICESEC_KV.put("blog:stats", JSON.stringify(stats)));
  }
  await Promise.all(ops);
}

async function isPublishedBlogSlug(env, slug) {
  if (!env.SLICESEC_KV || !SLUG_RE.test(slug)) return false;
  const rawPosts = await env.SLICESEC_KV.get("blog:posts");
  if (rawPosts === null) {
    return SEED_BLOG_SLUGS.has(slug);
  }
  try {
    const parsed = JSON.parse(rawPosts);
    return Array.isArray(parsed) && parsed.some((p) => p && p.slug === slug);
  } catch {
    return false;
  }
}

function sanitizePostInput(raw, existingPost = null) {
  const title = cleanText(raw.title, 140);
  const content = cleanMarkdown(raw.content, 48_000);
  if (title.length < 3 || content.length < 10) {
    return { error: "Title (min 3 chars) and content (min 10 chars) are required." };
  }

  const requestedSlug = cleanText(raw.slug, 80).toLowerCase();
  const slug = existingPost
    ? existingPost.slug
    : SLUG_RE.test(requestedSlug)
      ? requestedSlug
      : slugify(requestedSlug || title);

  if (!SLUG_RE.test(slug)) {
    return { error: "Invalid post slug." };
  }

  const category = VALID_BLOG_CATS.has(raw.category) ? raw.category : "notes";
  const tone = VALID_BLOG_TONES.has(raw.tone) ? raw.tone : "informal";
  const lang = VALID_BLOG_LANGS.has(raw.lang) ? raw.lang : "pt";
  const font = VALID_BLOG_FONTS.has(raw.font) ? raw.font : "sans";
  const pinned = Boolean(raw.pinned);
  const subtitle = cleanText(raw.subtitle, 180);

  let summary = cleanText(raw.summary, 280);
  if (!summary) {
    summary = subtitle || content
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/\[(?:c|hl)=[^\]]+\]|\[\/(?:c|hl)\]/g, " ")
      .replace(/[#>*_`~\[\]()!-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 200);
    if (summary.length === 200) summary += "…";
  }

  const rawTags = Array.isArray(raw.tags)
    ? raw.tags
    : String(raw.tags || "")
        .split(",")
        .map((s) => s.trim());
  const tags = Array.from(
    new Set(
      rawTags
        .map((tag) => cleanText(tag, 28).replace(/^#+/, "").toLowerCase())
        .filter((tag) => tag.length >= 2)
    )
  ).slice(0, 6);

  const isSafeAssetUrl = (u) =>
    Boolean(u) && !u.includes("..") && (/^https:\/\/[^\s"'<>]+$/i.test(u) || /^assets\/[a-zA-Z0-9_./-]+$/.test(u));

  const safeCover = cleanText(raw.cover, 360);
  const cover = isSafeAssetUrl(safeCover) ? safeCover : "";

  let audio = null;
  if (raw.audio && typeof raw.audio === "object") {
    const aUrl = cleanText(raw.audio.url, 360);
    const aTitle = cleanText(raw.audio.title, 100);
    if (isSafeAssetUrl(aUrl)) {
      audio = { url: aUrl, title: aTitle || "Trilha do Post" };
    }
  } else if (typeof raw.audioUrl === "string" && isSafeAssetUrl(cleanText(raw.audioUrl, 360))) {
    audio = {
      url: cleanText(raw.audioUrl, 360),
      title: cleanText(raw.audioTitle, 100) || "Trilha do Post",
    };
  }

  const attachments = [];
  if (Array.isArray(raw.attachments)) {
    for (const item of raw.attachments.slice(0, 12)) {
      if (!item || typeof item !== "object") continue;
      const aUrl = cleanText(item.url, 360);
      if (!isSafeAssetUrl(aUrl)) continue;
      attachments.push({
        id: cleanText(item.id, 32),
        name: sanitizeFilename(item.name || "anexo"),
        url: aUrl,
        size: Math.max(0, Math.min(MAX_UPLOAD_BYTES, Number(item.size) || 0)),
        mime: cleanText(item.mime, 80) || "application/octet-stream",
      });
    }
  }

  const nowIso = new Date().toISOString();
  const createdAt =
    (existingPost && existingPost.createdAt) ||
    (raw.createdAt && !Number.isNaN(Date.parse(raw.createdAt)) ? new Date(raw.createdAt).toISOString() : nowIso);

  return {
    post: {
      slug,
      title,
      subtitle,
      summary,
      content,
      category,
      tone,
      lang,
      font,
      tags,
      cover,
      audio,
      attachments,
      pinned,
      createdAt,
      updatedAt: nowIso,
    },
  };
}

function sortPosts(posts) {
  return [...posts].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });
}

function formatBrlFromCents(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return "Pix";
  return `R$ ${(n / 100).toFixed(2).replace(".", ",")}`;
}

async function getLivePixToken(env) {
  if (!env.LIVEPIX_CLIENT_ID || !env.LIVEPIX_CLIENT_SECRET) return null;
  if (env.SLICESEC_KV) {
    const cached = await env.SLICESEC_KV.get("livepix:oauth_token");
    if (cached) return cached;
  }
  const form = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: env.LIVEPIX_CLIENT_ID,
    client_secret: env.LIVEPIX_CLIENT_SECRET,
    scope: "messages:read payments:read",
  });
  const res = await fetch("https://oauth.livepix.gg/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const token = data && data.access_token ? String(data.access_token) : null;
  if (token && env.SLICESEC_KV) {
    const ttl = Math.max(60, Math.min(3600, Number(data.expires_in || 1800) - 120));
    await env.SLICESEC_KV.put("livepix:oauth_token", token, { expirationTtl: ttl });
  }
  return token;
}

async function fetchLivePixResource(env, type, resourceId) {
  if (!resourceId || (type !== "message" && type !== "payment")) return null;
  const token = await getLivePixToken(env);
  if (!token) return null;
  const path = type === "message" ? "messages" : "payments";
  const res = await fetch(`https://api.livepix.gg/v2/${path}/${encodeURIComponent(resourceId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json && json.data ? json.data : json;
}

async function sendDiscordEmbed(env, embed) {
  if (!env.DISCORD_WEBHOOK_URL) return false;
  const res = await fetch(env.DISCORD_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "slicesec.me // Relay",
      embeds: [embed],
    }),
  });
  return res.ok;
}

async function sendPrivateEmail(env, { name, channel, contact, scope, urgency, details, lang }) {
  if (!env.RESEND_API_KEY || !env.CONTACT_EMAIL) return false;
  const from = env.RESEND_FROM || "slicesec.me <onboarding@resend.dev>";
  const isEmail = channel === "email" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const subject = `[slicesec.me] Pedido OSINT (${channel.toUpperCase()}) — ${name}`;
  const text = [
    "Novo pedido recebido pelo portfólio slicesec.me",
    "------------------------------------------------",
    `Identificação: ${name}`,
    `Canal preferido: ${channel === "email" ? "E-mail" : "Discord"}`,
    `Contato: ${contact}`,
    `Tipo: ${scope || "Não especificado"}`,
    `Urgência: ${urgency || "Normal"}`,
    `Idioma do visitante: ${(lang || "pt").toUpperCase()}`,
    "",
    "Briefing do caso:",
    details,
  ].join("\n");

  const payload = {
    from,
    to: [env.CONTACT_EMAIL],
    subject,
    text,
  };
  if (isEmail) payload.reply_to = contact;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    // 0. Public Media & Attachment Serving (XSS-proof MIME allowlist + Range support for audio/video)
    if (url.pathname.startsWith("/media/") && (request.method === "GET" || request.method === "HEAD")) {
      if (!env.SLICESEC_KV) {
        return new Response("Storage unavailable", { status: 503 });
      }
      const parts = url.pathname.slice(7).split("/");
      const mediaId = parts[0] || "";
      if (!MEDIA_ID_RE.test(mediaId)) {
        return new Response("Not found", { status: 404 });
      }
      const result = await env.SLICESEC_KV.getWithMetadata(`media:bin:${mediaId}`, { type: "arrayBuffer" });
      if (!result || !result.value) {
        return new Response("Not found", { status: 404 });
      }
      const meta = result.metadata || {};
      const filename = sanitizeFilename(meta.name || parts[1] || "file");
      const mime = meta.mime ? String(meta.mime).toLowerCase() : inferMimeFromExt(filename, "");
      const headBytes = new Uint8Array(result.value.slice(0, 16));
      const isInlineSafe = INLINE_SAFE_MIMES.has(mime) && verifyInlineMagicBytes(mime, headBytes);
      const forceDownload = url.searchParams.get("dl") === "1" || !isInlineSafe;
      const totalBytes = result.value.byteLength;

      const baseHeaders = {
        "Content-Type": isInlineSafe ? mime : mime === "application/pdf" ? "application/pdf" : "application/octet-stream",
        "Content-Disposition": forceDownload
          ? `attachment; filename="${filename}"`
          : `inline; filename="${filename}"`,
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Cross-Origin-Resource-Policy": "cross-origin",
        "Accept-Ranges": "bytes",
        ...(forceDownload ? { "Content-Security-Policy": "default-src 'none'; sandbox" } : {}),
      };

      const rangeHeader = request.headers.get("Range");
      if (isInlineSafe && rangeHeader && /^bytes=(\d*-\d*)$/i.test(rangeHeader.trim())) {
        const [, rangeSpec] = rangeHeader.trim().split("=");
        const [startRaw, endRaw] = rangeSpec.split("-");
        let start;
        let end;
        if (!startRaw && endRaw) {
          const suffix = Number.parseInt(endRaw, 10);
          if (!Number.isFinite(suffix) || suffix <= 0) {
            return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${totalBytes}` } });
          }
          start = Math.max(0, totalBytes - suffix);
          end = totalBytes - 1;
        } else {
          start = startRaw ? Number.parseInt(startRaw, 10) : 0;
          end = endRaw ? Math.min(totalBytes - 1, Number.parseInt(endRaw, 10)) : totalBytes - 1;
        }
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalBytes || start > end) {
          return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${totalBytes}` } });
        }
        const chunk = result.value.slice(start, end + 1);
        return new Response(request.method === "HEAD" ? null : chunk, {
          status: 206,
          headers: {
            ...baseHeaders,
            "Content-Range": `bytes ${start}-${end}/${totalBytes}`,
            "Content-Length": String(chunk.byteLength),
          },
        });
      }

      return new Response(request.method === "HEAD" ? null : result.value, {
        status: 200,
        headers: {
          ...baseHeaders,
          "Content-Length": String(totalBytes),
        },
      });
    }

    // 1. Visit counter
    if (url.pathname === "/api/visits") {
      if (!env.SLICESEC_KV) {
        return jsonResp({ error: "KV not configured" }, 503, request, env);
      }
      const raw = await env.SLICESEC_KV.get("visits:total");
      let total = Number.parseInt(raw || "0", 10) || 0;

      if (request.method === "POST") {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const day = new Date().toISOString().slice(0, 10);
        const salt = env.IP_HASH_SALT || "slicesec-daily-salt";
        const hash = await sha256Hex(`${day}:${ip}:${salt}`);
        const seenKey = `visits:seen:${day}:${hash.slice(0, 24)}`;
        const seen = await env.SLICESEC_KV.get(seenKey);
        if (!seen) {
          total += 1;
          await env.SLICESEC_KV.put("visits:total", String(total));
          await env.SLICESEC_KV.put(seenKey, "1", { expirationTtl: 86_400 });
        }
      }
      return jsonResp({ value: total }, 200, request, env);
    }

    // 2. Blog Public Read (posts + anonymous stats)
    if (url.pathname === "/api/blog/posts" && request.method === "GET") {
      if (!env.SLICESEC_KV) {
        return jsonResp({ initialized: false, posts: [], stats: {} }, 200, request, env);
      }
      const [rawPosts, stats] = await Promise.all([
        env.SLICESEC_KV.get("blog:posts"),
        getBlogStatsMap(env),
      ]);
      if (rawPosts === null) {
        return jsonResp({ initialized: false, posts: [], stats }, 200, request, env);
      }
      let posts = [];
      try {
        const parsed = JSON.parse(rawPosts);
        posts = Array.isArray(parsed) ? sortPosts(parsed) : [];
      } catch {
        posts = [];
      }
      return jsonResp({ initialized: true, posts, stats }, 200, request, env);
    }

    // 3. Blog Post View Counter (24h SHA-256 deduplicated per slug, zero raw IP stored)
    if (url.pathname === "/api/blog/view" && request.method === "POST") {
      if (!env.SLICESEC_KV) {
        return jsonResp({ ok: false, error: "KV not configured" }, 503, request, env);
      }
      let body;
      try {
        body = await readJsonSafe(request);
      } catch {
        return jsonResp({ ok: false, error: "Invalid payload" }, 400, request, env);
      }
      const slug = cleanText(body.slug, 80).toLowerCase();
      if (!SLUG_RE.test(slug)) {
        return jsonResp({ ok: false, error: "Invalid slug" }, 400, request, env);
      }
      if (!(await isPublishedBlogSlug(env, slug))) {
        return jsonResp({ ok: false, error: "Post not found" }, 404, request, env);
      }

      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const day = new Date().toISOString().slice(0, 10);
      const salt = env.IP_HASH_SALT || "slicesec-daily-salt";

      // Rate limit: max 40 view hits per IP hash per 10 minutes
      const tenMin = Math.floor(Date.now() / (10 * 60 * 1000));
      const rlViewKey = `rl:blog_view:${tenMin}:${(await sha256Hex(`rl_view:${tenMin}:${ip}:${salt}`)).slice(0, 20)}`;
      const rlViewCur = Number.parseInt((await env.SLICESEC_KV.get(rlViewKey)) || "0", 10) || 0;
      if (rlViewCur >= 40) {
        return jsonResp({ ok: false, error: "Rate limit exceeded" }, 429, request, env, { "Retry-After": "600" });
      }

      const hash = await sha256Hex(`view:${day}:${slug}:${ip}:${salt}`);
      const seenKey = `blog:seen:${day}:${slug}:${hash.slice(0, 22)}`;

      const [seen, rawViews, rawLikes] = await Promise.all([
        env.SLICESEC_KV.get(seenKey),
        env.SLICESEC_KV.get(`blog:views:${slug}`),
        env.SLICESEC_KV.get(`blog:likes:${slug}`),
      ]);

      let views = Math.max(0, Number.parseInt(rawViews || "0", 10) || 0);
      const likes = Math.max(0, Number.parseInt(rawLikes || "0", 10) || 0);

      if (!seen) {
        views += 1;
        await Promise.all([
          env.SLICESEC_KV.put(rlViewKey, String(rlViewCur + 1), { expirationTtl: 600 }),
          env.SLICESEC_KV.put(`blog:views:${slug}`, String(views)),
          env.SLICESEC_KV.put(seenKey, "1", { expirationTtl: 86_400 }),
          syncBlogSlugStats(env, slug, views, likes),
        ]);
      }

      return jsonResp({ ok: true, slug, views, likes }, 200, request, env);
    }

    // 4. Blog Anonymous Like / Unlike Toggle (1 like per visitor hash per slug, anti-spam)
    if (url.pathname === "/api/blog/like" && request.method === "POST") {
      if (!env.SLICESEC_KV) {
        return jsonResp({ ok: false, error: "KV not configured" }, 503, request, env);
      }
      let body;
      try {
        body = await readJsonSafe(request);
      } catch {
        return jsonResp({ ok: false, error: "Invalid payload" }, 400, request, env);
      }

      const slug = cleanText(body.slug, 80).toLowerCase();
      const action = body.action === "unlike" ? "unlike" : "like";
      if (!SLUG_RE.test(slug)) {
        return jsonResp({ ok: false, error: "Invalid slug" }, 400, request, env);
      }
      if (!(await isPublishedBlogSlug(env, slug))) {
        return jsonResp({ ok: false, error: "Post not found" }, 404, request, env);
      }

      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const salt = env.IP_HASH_SALT || "slicesec-daily-salt";

      // Rate limit: max 25 like toggles per IP hash per 10 minutes
      const tenMin = Math.floor(Date.now() / (10 * 60 * 1000));
      const rlKey = `rl:blog_like:${tenMin}:${(await sha256Hex(`rl_like:${tenMin}:${ip}:${salt}`)).slice(0, 20)}`;
      const rlCur = Number.parseInt((await env.SLICESEC_KV.get(rlKey)) || "0", 10) || 0;
      if (rlCur >= 25) {
        return jsonResp({ ok: false, error: "Rate limit exceeded" }, 429, request, env, { "Retry-After": "600" });
      }
      await env.SLICESEC_KV.put(rlKey, String(rlCur + 1), { expirationTtl: 600 });

      const voterHash = (await sha256Hex(`voter:${slug}:${ip}:${salt}`)).slice(0, 26);
      const voterKey = `blog:liked:${slug}:${voterHash}`;

      const [alreadyLiked, rawLikes, rawViews] = await Promise.all([
        env.SLICESEC_KV.get(voterKey),
        env.SLICESEC_KV.get(`blog:likes:${slug}`),
        env.SLICESEC_KV.get(`blog:views:${slug}`),
      ]);

      let likes = Math.max(0, Number.parseInt(rawLikes || "0", 10) || 0);
      const views = Math.max(0, Number.parseInt(rawViews || "0", 10) || 0);
      let liked = Boolean(alreadyLiked);

      if (action === "like" && !alreadyLiked) {
        likes += 1;
        liked = true;
        await Promise.all([
          env.SLICESEC_KV.put(voterKey, "1", { expirationTtl: 31_536_000 }),
          env.SLICESEC_KV.put(`blog:likes:${slug}`, String(likes)),
          syncBlogSlugStats(env, slug, views, likes),
        ]);
      } else if (action === "unlike" && alreadyLiked) {
        likes = Math.max(0, likes - 1);
        liked = false;
        await Promise.all([
          env.SLICESEC_KV.delete(voterKey),
          env.SLICESEC_KV.put(`blog:likes:${slug}`, String(likes)),
          syncBlogSlugStats(env, slug, views, likes),
        ]);
      }

      return jsonResp({ ok: true, slug, liked, likes, views }, 200, request, env);
    }

    // 4-B. Blog Email Subscribe (Double Opt-In + anti-enumeration + per-IP, per-email & global daily limits)
    if (url.pathname === "/api/blog/subscribe" && request.method === "POST") {
      if (!env.SLICESEC_KV) {
        return jsonResp({ ok: false, error: "KV not configured" }, 503, request, env);
      }
      let body;
      try {
        body = await readJsonSafe(request);
      } catch {
        return jsonResp({ ok: false, error: "Invalid payload" }, 400, request, env);
      }
      if (cleanText(body.website, 60)) {
        return jsonResp({ ok: true }, 200, request, env);
      }
      const email = cleanText(body.email, 120).toLowerCase();
      if (!EMAIL_RE.test(email)) {
        return jsonResp({ ok: false, error: "Invalid email address" }, 400, request, env);
      }

      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const hour = new Date().toISOString().slice(0, 13);
      const day = new Date().toISOString().slice(0, 10);
      const salt = env.IP_HASH_SALT || "slicesec-daily-salt";
      const rlKey = `rl:blog_sub:${hour}:${(await sha256Hex(`sub:${hour}:${ip}:${salt}`)).slice(0, 20)}`;
      const globalDayKey = `rl:blog_sub_global:${day}`;
      const [rlRaw, globalRaw] = await Promise.all([
        env.SLICESEC_KV.get(rlKey),
        env.SLICESEC_KV.get(globalDayKey),
      ]);
      const rlCur = Number.parseInt(rlRaw || "0", 10) || 0;
      const globalCur = Number.parseInt(globalRaw || "0", 10) || 0;
      if (rlCur >= 5 || globalCur >= 40) {
        return jsonResp({ ok: false, error: "Rate limit exceeded" }, 429, request, env, { "Retry-After": "3600" });
      }
      await env.SLICESEC_KV.put(rlKey, String(rlCur + 1), { expirationTtl: 3600 });

      const emailHash = await subscriberEmailHash(email, env);
      const emailCooldownKey = `rl:sub_email:${emailHash}`;
      const [existingNew, legacySubs, recentlySent] = await Promise.all([
        env.SLICESEC_KV.get(`blog:sub:${emailHash}`),
        getLegacySubscribersList(env),
        env.SLICESEC_KV.get(emailCooldownKey),
      ]);
      const alreadyActive = Boolean(existingNew) || legacySubs.some((s) => s && String(s.email || "").toLowerCase() === email);
      // Anti-enumeration & anti-email-bombing: return uniform neutral 200 without re-sending
      if (alreadyActive || recentlySent) {
        return jsonResp({ ok: true }, 200, request, env);
      }

      const confirmToken = randomHex(24);
      const confirmHash = await sha256Hex(`confirm:${confirmToken}`);
      const unsubToken = randomHex(16);
      await Promise.all([
        env.SLICESEC_KV.put(
          `blog:sub_pending:${confirmHash}`,
          JSON.stringify({ email, emailHash, token: unsubToken, requestedAt: new Date().toISOString() }),
          { expirationTtl: 86_400 }
        ),
        env.SLICESEC_KV.put(emailCooldownKey, "1", { expirationTtl: 3600 }),
        env.SLICESEC_KV.put(globalDayKey, String(globalCur + 1), { expirationTtl: 86_400 }),
      ]);

      const confirmUrl = `${url.origin}/api/blog/confirm?token=${encodeURIComponent(confirmToken)}`;
      await sendBlogEmailViaResend(env, {
        to: email,
        subject: "Confirme sua inscrição — Blog slicesec.me",
        text: `Confirme sua inscrição no blog slicesec.me:\n\n${confirmUrl}\n\nEste link expira em 24 horas. Se você não solicitou, basta ignorar este e-mail.`,
        html: `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#050508;color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;"><div style="max-width:520px;margin:0 auto;background:#0d0d13;border:1px solid #262630;border-radius:14px;padding:26px;"><div style="font-family:monospace;font-size:11px;letter-spacing:2px;color:#9ca3af;margin-bottom:8px;">SLICESEC.ME // BLOG</div><h2 style="margin:0 0 10px;color:#fff;">Confirme sua inscrição</h2><p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#d1d5db;">Clique no botão abaixo para confirmar que deseja receber avisos por e-mail quando novas publicações saírem no blog slicesec.me.</p><a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:11px 20px;border-radius:999px;background:#ff6719;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;">Confirmar inscrição →</a><hr style="border:none;border-top:1px solid #23232c;margin:20px 0;" /><p style="margin:0;font-size:11px;color:#71717a;">O link expira em 24h. Se você não pediu esta inscrição, ignore este e-mail com segurança.</p></div></body></html>`,
      }).catch(() => {});

      return jsonResp({ ok: true }, 200, request, env);
    }

    // 4-B2. Blog Email Confirm (Double Opt-In completion)
    if (url.pathname === "/api/blog/confirm" && request.method === "GET") {
      const token = cleanText(url.searchParams.get("token"), 64).toLowerCase();
      let confirmed = false;
      if (env.SLICESEC_KV && CONFIRM_TOKEN_RE.test(token)) {
        const pendingKey = `blog:sub_pending:${await sha256Hex(`confirm:${token}`)}`;
        const rawPending = await env.SLICESEC_KV.get(pendingKey);
        if (rawPending) {
          await env.SLICESEC_KV.delete(pendingKey);
          try {
            const p = JSON.parse(rawPending);
            if (p && p.email && p.emailHash && p.token) {
              const allSubs = await getSubscribersList(env);
              if (allSubs.length < 2000) {
                await env.SLICESEC_KV.put(
                  `blog:sub:${p.emailHash}`,
                  JSON.stringify({ email: p.email, token: p.token, subscribedAt: new Date().toISOString() })
                );
                confirmed = true;
                await sendDiscordEmbed(env, {
                  title: "Novo inscrito confirmado no Blog — slicesec.me",
                  color: 0xffffff,
                  fields: [{ name: "Total de inscritos", value: String(allSubs.length + 1), inline: true }],
                  timestamp: new Date().toISOString(),
                  footer: { text: "slicesec.me • Blog Newsletter (Double Opt-In)" },
                }).catch(() => {});
              }
            }
          } catch {}
        }
      }
      const msg = confirmed
        ? "Inscrição confirmada! Você receberá um aviso por e-mail sempre que sair uma nova publicação no blog."
        : "Link de confirmação inválido ou expirado. Tente se inscrever novamente no blog.";
      return new Response(
        `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>slicesec.me</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#050508;color:#f5f5f7;font-family:system-ui,sans-serif;padding:24px;"><div style="max-width:440px;background:#0d0d13;border:1px solid rgba(255,255,255,0.16);border-radius:14px;padding:28px;text-align:center;"><h1 style="font-size:18px;margin:0 0 10px;">slicesec.me // Blog</h1><p style="font-size:14px;color:#d1d5db;line-height:1.6;margin:0 0 18px;">${escapeHtml(msg)}</p><a href="https://slicesec.me/feed.html" style="display:inline-block;padding:9px 18px;border-radius:999px;background:#ffffff;color:#050508;text-decoration:none;font-weight:700;font-size:13px;">Abrir Blog</a></div></body></html>`,
        {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "X-Robots-Tag": "noindex, nofollow",
            "X-Frame-Options": "DENY",
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "no-referrer",
            "Cache-Control": "no-store",
            "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
          },
        }
      );
    }

    // 4-C. Blog Email Unsubscribe (1-click tokenized, supports both atomic keys & legacy list)
    if (url.pathname === "/api/blog/unsubscribe" && request.method === "GET") {
      const email = cleanText(url.searchParams.get("email"), 120).toLowerCase();
      const token = cleanText(url.searchParams.get("token"), 64);
      let removed = false;
      if (env.SLICESEC_KV && email && token) {
        const emailHash = await subscriberEmailHash(email, env);
        const subKey = `blog:sub:${emailHash}`;
        const rawNew = await env.SLICESEC_KV.get(subKey);
        if (rawNew) {
          try {
            const rec = JSON.parse(rawNew);
            if (rec && rec.token && (await timingSafeEqualStr(token, rec.token))) {
              await env.SLICESEC_KV.delete(subKey);
              removed = true;
            }
          } catch {}
        }
        const legacySubs = await getLegacySubscribersList(env);
        const legacyTarget = legacySubs.find((s) => s && String(s.email || "").toLowerCase() === email);
        if (legacyTarget && (await timingSafeEqualStr(token, legacyTarget.token))) {
          const next = legacySubs.filter((s) => s && String(s.email || "").toLowerCase() !== email);
          await env.SLICESEC_KV.put("blog:subscribers", JSON.stringify(next));
          removed = true;
        }
      }
      const msg = removed
        ? "Sua inscrição foi cancelada. Você não receberá mais notificações do blog."
        : "Link de cancelamento inválido ou já utilizado.";
      return new Response(
        `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>slicesec.me</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#050508;color:#f5f5f7;font-family:system-ui,sans-serif;padding:24px;"><div style="max-width:440px;background:#0d0d13;border:1px solid rgba(255,255,255,0.16);border-radius:14px;padding:28px;text-align:center;"><h1 style="font-size:18px;margin:0 0 10px;">slicesec.me // Blog</h1><p style="font-size:14px;color:#d1d5db;line-height:1.6;margin:0 0 18px;">${escapeHtml(msg)}</p><a href="https://slicesec.me/feed.html" style="display:inline-block;padding:9px 18px;border-radius:999px;background:#ffffff;color:#050508;text-decoration:none;font-weight:700;font-size:13px;">Voltar ao Blog</a></div></body></html>`,
        {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "X-Robots-Tag": "noindex, nofollow",
            "X-Frame-Options": "DENY",
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "no-referrer",
            "Cache-Control": "no-store",
            "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
          },
        }
      );
    }

    // 5. Private Author Console & API — mounted ONLY under secret /<ADMIN_STUDIO_PATH>
    const studioPath = normalizeStudioPath(env.ADMIN_STUDIO_PATH);
    if (studioPath) {
      const reqPath = url.pathname.replace(/^\/+|\/+$/g, "");
      const studioSegs = studioPath.split("/");
      const reqSegs = reqPath ? reqPath.split("/") : [];
      const prefixCandidate = reqSegs.slice(0, studioSegs.length).join("/");
      const pathMatched =
        reqSegs.length >= studioSegs.length && (await timingSafeEqualStr(prefixCandidate, studioPath));

      if (pathMatched) {
        const subPath = reqSegs.slice(studioSegs.length).join("/");

        if (request.method === "GET" && subPath === "") {
          return new Response(renderStudioHtml(studioPath), {
            status: 200,
            headers: privateSecurityHeaders("text/html; charset=utf-8"),
          });
        }
        if (request.method === "GET" && subPath === "studio.css") {
          return new Response(STUDIO_CSS, {
            status: 200,
            headers: privateSecurityHeaders("text/css; charset=utf-8"),
          });
        }
        if (request.method === "GET" && subPath === "studio.js") {
          return new Response(STUDIO_JS, {
            status: 200,
            headers: privateSecurityHeaders("application/javascript; charset=utf-8"),
          });
        }

        if (subPath === "api/verify" && request.method === "POST") {
          const origin = request.headers.get("Origin");
          if (origin && origin !== url.origin) {
            return privateJsonResp({ ok: false, error: "Forbidden" }, 403);
          }
          let body = {};
          try {
            body = await readJsonSafe(request, 2048);
          } catch {}
          const auth = await verifyBlogAdmin(request, env, cleanText(body.token, 256));
          if (!auth.ok) {
            return privateJsonResp(
              { ok: false, error: auth.status === 429 ? "Rate limit exceeded" : "Unauthorized" },
              auth.status,
              auth.status === 429 ? { "Retry-After": "900" } : null
            );
          }
          if (!env.SLICESEC_KV) {
            return privateJsonResp({ ok: false, error: "Storage unavailable" }, 503);
          }
          const remember = Boolean(body.remember);
          const ttlSec = remember ? 604_800 : 43_200; // 7 days or 12 hours, server-side revocable
          const sid = randomHex(32);
          const sessKey = await studioSessionKey(sid, env);
          await env.SLICESEC_KV.put(
            sessKey,
            JSON.stringify({ createdAt: new Date().toISOString() }),
            { expirationTtl: ttlSec }
          );
          return privateJsonResp(
            { ok: true },
            200,
            { "Set-Cookie": buildStudioSessionCookie(studioPath, sid, ttlSec) }
          );
        }

        if (subPath === "api/logout" && request.method === "POST") {
          const sid = getCookieValue(request, "slicesec_sid");
          if (sid && SESSION_ID_RE.test(sid) && env.SLICESEC_KV) {
            await env.SLICESEC_KV.delete(await studioSessionKey(sid, env));
          }
          return privateJsonResp(
            { ok: true },
            200,
            { "Set-Cookie": buildStudioSessionCookie(studioPath, "", 0) }
          );
        }

        if (subPath === "api/upload" && request.method === "POST") {
          if (!env.SLICESEC_KV) {
            return privateJsonResp({ ok: false, error: "Storage unavailable" }, 503);
          }
          const auth = await verifyStudioAuth(request, env, url);
          if (!auth.ok) {
            return privateJsonResp(
              { ok: false, error: auth.status === 429 ? "Rate limit exceeded" : "Unauthorized" },
              auth.status,
              auth.status === 429 ? { "Retry-After": "900" } : null
            );
          }
          const cl = Number.parseInt(request.headers.get("Content-Length") || "0", 10);
          if (Number.isFinite(cl) && cl > MAX_UPLOAD_BYTES + 262_144) {
            return privateJsonResp({ ok: false, error: "File exceeds 15 MB limit" }, 413);
          }

          let form;
          try {
            form = await request.formData();
          } catch {
            return privateJsonResp({ ok: false, error: "Invalid multipart form" }, 400);
          }
          const file = form.get("file");
          if (!file || typeof file.arrayBuffer !== "function") {
            return privateJsonResp({ ok: false, error: "Missing file field" }, 400);
          }
          const buf = await file.arrayBuffer();
          if (buf.byteLength === 0 || buf.byteLength > MAX_UPLOAD_BYTES) {
            return privateJsonResp({ ok: false, error: "File must be between 1 B and 15 MB" }, 400);
          }

          const filename = sanitizeFilename(file.name || "upload.bin");
          let mime = inferMimeFromExt(filename, file.type);
          if (INLINE_SAFE_MIMES.has(mime)) {
            const headBytes = new Uint8Array(buf.slice(0, 16));
            if (!verifyInlineMagicBytes(mime, headBytes)) {
              mime = "application/octet-stream";
            }
          }
          const id = randomHex(8);
          await env.SLICESEC_KV.put(`media:bin:${id}`, buf, {
            metadata: {
              name: filename,
              mime,
              size: buf.byteLength,
              uploadedAt: new Date().toISOString(),
            },
          });

          const fileUrl = `${url.origin}/media/${id}/${encodeURIComponent(filename)}`;
          return privateJsonResp(
            {
              ok: true,
              id,
              name: filename,
              size: buf.byteLength,
              mime,
              kind: mediaKindFromMime(mime),
              url: fileUrl,
            },
            200
          );
        }

        if (subPath === "api/posts" && (request.method === "GET" || request.method === "POST" || request.method === "DELETE")) {
          if (!env.SLICESEC_KV) {
            return privateJsonResp({ ok: false, error: "Storage unavailable" }, 503);
          }
          const auth = await verifyStudioAuth(request, env, url);
          if (!auth.ok) {
            return privateJsonResp(
              { ok: false, error: auth.status === 429 ? "Rate limit exceeded" : "Unauthorized" },
              auth.status,
              auth.status === 429 ? { "Retry-After": "900" } : null
            );
          }

          const rawExisting = await env.SLICESEC_KV.get("blog:posts");
          let posts = [];
          if (rawExisting !== null) {
            try {
              const parsed = JSON.parse(rawExisting);
              if (Array.isArray(parsed)) posts = parsed;
            } catch {
              posts = [];
            }
          } else {
            posts = STARTER_BLOG_POSTS.map((p) => ({ ...p }));
          }

          if (request.method === "GET") {
            const [stats, subs] = await Promise.all([
              getBlogStatsMap(env),
              getSubscribersList(env),
            ]);
            return privateJsonResp(
              {
                ok: true,
                posts: sortPosts(posts),
                stats,
                subscriberCount: subs.length,
                resendConfigured: Boolean(env.RESEND_API_KEY),
              },
              200
            );
          }

          let body;
          try {
            body = await readJsonSafe(request, MAX_BLOG_ADMIN_BYTES);
          } catch (err) {
            const msg = err && err.message === "PAYLOAD_TOO_LARGE" ? "Payload exceeds 80 KB limit" : "Invalid JSON";
            return privateJsonResp({ ok: false, error: msg }, 400);
          }

          if (request.method === "DELETE") {
            const slug = cleanText(body.slug, 80).toLowerCase();
            if (!SLUG_RE.test(slug)) {
              return privateJsonResp({ ok: false, error: "Invalid slug" }, 400);
            }
            const targetPost = posts.find((p) => p.slug === slug);
            const nextPosts = sortPosts(posts.filter((p) => p.slug !== slug));

            // Garbage-collect media blobs referenced exclusively by the deleted post
            const orphanOps = [];
            if (targetPost) {
              const deletedIds = extractMediaIdsFromPost(targetPost);
              if (deletedIds.size > 0) {
                const stillUsed = new Set();
                for (const p of nextPosts) {
                  for (const id of extractMediaIdsFromPost(p)) stillUsed.add(id);
                }
                for (const id of deletedIds) {
                  if (!stillUsed.has(id)) {
                    orphanOps.push(env.SLICESEC_KV.delete(`media:bin:${id}`));
                  }
                }
              }
            }

            await Promise.all([
              env.SLICESEC_KV.put("blog:posts", JSON.stringify(nextPosts)),
              removeBlogSlugStats(env, slug),
              ...orphanOps,
            ]);
            return privateJsonResp({ ok: true, deleted: slug, cleanedMedia: orphanOps.length, posts: nextPosts }, 200);
          }

          const originalSlug = cleanText(body.originalSlug || body.slug, 80).toLowerCase();
          const existingIdx = posts.findIndex((p) => p.slug === originalSlug);
          const existingPost = existingIdx >= 0 ? posts[existingIdx] : null;

          const validated = sanitizePostInput(body, existingPost);
          if (validated.error) {
            return privateJsonResp({ ok: false, error: validated.error }, 400);
          }

          const savedPost = validated.post;
          if (!existingPost && posts.some((p) => p.slug === savedPost.slug)) {
            savedPost.slug = `${savedPost.slug.slice(0, 70)}-${Date.now().toString(36).slice(-4)}`;
          }

          if (existingIdx >= 0) {
            posts[existingIdx] = savedPost;
          } else {
            posts.unshift(savedPost);
          }

          const sorted = sortPosts(posts).slice(0, 200);
          await env.SLICESEC_KV.put("blog:posts", JSON.stringify(sorted));

          let emailNotify = null;
          if (Boolean(body.notifySubscribers)) {
            emailNotify = await notifySubscribersNewPost(env, url.origin, savedPost);
          }

          return privateJsonResp({ ok: true, post: savedPost, posts: sorted, emailNotify }, 200);
        }

        return privateJsonResp({ error: "Not found" }, 404);
      }
    }

    // 7. OSINT Quote / Inquiry -> Private Discord Webhook
    if (url.pathname === "/api/osint-inquiry" && request.method === "POST") {
      let body;
      try {
        body = await readJsonSafe(request);
      } catch {
        return jsonResp({ ok: false, error: "Invalid payload" }, 400, request, env);
      }

      // Silent honeypot drop for bots
      if (cleanText(body.website, 60)) {
        return jsonResp({ ok: true }, 200, request, env);
      }

      const name = cleanText(body.name, 80);
      const channel = cleanText(body.channel, 16).toLowerCase() === "email" ? "email" : "discord";
      const contact = cleanText(body.contact, 100);
      const scope = cleanText(body.scope, 80);
      const urgency = cleanText(body.urgency, 40);
      const details = cleanText(body.details, 1200);
      const lang = cleanText(body.lang, 10) || "pt";

      if (!name || !contact || details.length < 15) {
        return jsonResp({ ok: false, error: "Missing required fields" }, 400, request, env);
      }
      if (channel === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        return jsonResp({ ok: false, error: "Invalid email address" }, 400, request, env);
      }

      // Rate limit: max 3 inquiries per salted IP hash per hour
      if (env.SLICESEC_KV) {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const hour = new Date().toISOString().slice(0, 13);
        const salt = env.IP_HASH_SALT || "slicesec-daily-salt";
        const rlKey = `rl:osint:${hour}:${(await sha256Hex(`osint:${hour}:${ip}:${salt}`)).slice(0, 20)}`;
        const cur = Number.parseInt((await env.SLICESEC_KV.get(rlKey)) || "0", 10) || 0;
        if (cur >= 3) {
          return jsonResp({ ok: false, error: "Rate limit exceeded" }, 429, request, env);
        }
        await env.SLICESEC_KV.put(rlKey, String(cur + 1), { expirationTtl: 3600 });
      }

      const discordSent = await sendDiscordEmbed(env, {
        title: `Novo Pedido de Contato / OSINT — ${channel === "email" ? "Retorno via E-mail" : "Retorno via Discord"}`,
        color: channel === "email" ? 0x38bdf8 : 0xffffff,
        fields: [
          { name: "Identificação", value: name, inline: true },
          { name: "Canal Preferido", value: channel === "email" ? "E-mail" : "Discord", inline: true },
          { name: channel === "email" ? "E-mail do Solicitante" : "@ do Discord", value: contact, inline: true },
          { name: "Tipo de Investigação", value: scope || "Não especificado", inline: true },
          { name: "Urgência / Idioma", value: `${urgency || "Normal"} • ${lang.toUpperCase()}`, inline: true },
          { name: "Briefing do Caso", value: details },
        ],
        timestamp: new Date().toISOString(),
        footer: { text: "slicesec.me • Private Intake" },
      });

      const emailSent = channel === "email"
        ? await sendPrivateEmail(env, { name, channel, contact, scope, urgency, details, lang })
        : false;

      if (!discordSent && !emailSent) {
        return jsonResp({ ok: false, error: "Delivery failed" }, 502, request, env);
      }
      return jsonResp({ ok: true, discordSent, emailSent }, 200, request, env);
    }

    // 8. Public Supporters Wall (approved notes only)
    if (url.pathname === "/api/supporters" && request.method === "GET") {
      if (!env.SLICESEC_KV) {
        return jsonResp({ supporters: [] }, 200, request, env);
      }
      const raw = await env.SLICESEC_KV.get("supporters:approved");
      const list = raw ? JSON.parse(raw) : [];
      return jsonResp({ supporters: Array.isArray(list) ? list.slice(0, 12) : [] }, 200, request, env);
    }

    // 9. LivePix Webhook receiver -> Same private Discord webhook + optional OAuth2 enrichment & moderated KV list
    if (url.pathname === "/api/webhooks/livepix" && request.method === "POST") {
      const expected = env.LIVEPIX_WEBHOOK_SECRET || "";
      const provided = request.headers.get("X-Webhook-Secret") || "";
      if (!expected || !provided || !(await timingSafeEqualStr(provided, expected))) {
        return jsonResp({ ok: false, error: "Unauthorized" }, 401, request, env);
      }

      let body;
      try {
        body = await readJsonSafe(request);
      } catch {
        return jsonResp({ ok: false, error: "Invalid JSON" }, 400, request, env);
      }

      if (env.LIVEPIX_CLIENT_ID && body.clientId && String(body.clientId) !== String(env.LIVEPIX_CLIENT_ID)) {
        return jsonResp({ ok: false, error: "Invalid clientId" }, 401, request, env);
      }

      const eventName = cleanText(body.event || "new", 32) || "new";
      const resource = body.resource || body.data || body;
      const resourceId = cleanText(resource.id || "", 80);
      const resourceType = cleanText(resource.type || "", 32).toLowerCase();
      const reference = cleanText(resource.reference || "", 80);

      // Idempotency against LivePix retries
      const seenKey = resourceId ? `livepix:seen:${eventName}:${resourceId}` : "";
      if (env.SLICESEC_KV && seenKey) {
        const already = await env.SLICESEC_KV.get(seenKey);
        if (already) {
          return jsonResp({ ok: true, duplicate: true }, 200, request, env);
        }
      }

      // LivePix API v2 sends thin payloads; enrich via OAuth2 if client credentials are configured
      let detail = null;
      if (resourceId && (resourceType === "message" || resourceType === "payment")) {
        try {
          detail = await fetchLivePixResource(env, resourceType, resourceId);
        } catch {
          detail = null;
        }
      }

      const src = detail || resource;
      const author = cleanText(src.username || src.author || "Anônimo", 40) || "Anônimo";
      const message = cleanText(src.message || src.comment || "", 180);
      const amount = src.amount !== undefined && src.amount !== null ? formatBrlFromCents(src.amount) : "Pix";
      const flagged = Boolean(src.flagged);
      const createdAt = cleanText(src.createdAt || "", 40) || new Date().toISOString();
      const typeLabel = resourceType === "payment"
        ? "Pagamento"
        : resourceType === "subscription"
          ? "Assinatura"
          : resourceType === "message"
            ? "Mensagem"
            : "Apoio";

      const fields = [];
      if (resourceType !== "payment" || src.username || src.author) {
        fields.push({ name: "Apoiador", value: author, inline: true });
      }
      fields.push({ name: "Valor", value: amount, inline: true });
      fields.push({ name: "Evento", value: `${typeLabel} (${eventName})`, inline: true });
      if (message) {
        fields.push({ name: "Recado", value: flagged ? `⚠️ [Flagged] ${message}` : message });
      } else if (!detail && resourceId) {
        fields.push({
          name: "Referência",
          value: `ID: \`${resourceId}\`${reference ? ` • Ref: \`${reference}\`` : ""}`,
        });
      }

      const discordSent = await sendDiscordEmbed(env, {
        title: `Novo ${typeLabel} LivePix — d4rkprod`,
        color: eventName === "cancelled" ? 0xef4444 : 0x22c55e,
        fields,
        timestamp: createdAt,
        footer: { text: "slicesec.me • LivePix Webhook" },
      });

      if (!discordSent) {
        return jsonResp({ ok: false, error: "Discord delivery failed" }, 502, request, env);
      }
      if (env.SLICESEC_KV && seenKey) {
        await env.SLICESEC_KV.put(seenKey, "1", { expirationTtl: 604_800 });
      }

      if (env.SLICESEC_KV && env.AUTO_APPROVE_SUPPORTERS === "true" && message && !flagged && eventName === "new") {
        const entry = { author, message, amount, createdAt };
        const raw = await env.SLICESEC_KV.get("supporters:approved");
        const cur = raw ? JSON.parse(raw) : [];
        cur.unshift(entry);
        await env.SLICESEC_KV.put("supporters:approved", JSON.stringify(cur.slice(0, 20)));
      }
      return jsonResp({ ok: true, discordSent, enriched: Boolean(detail) }, 200, request, env);
    }

    return jsonResp({ error: "Not found" }, 404, request, env);
  },
};
