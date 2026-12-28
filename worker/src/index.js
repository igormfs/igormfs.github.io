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
 *
 * Private Author Console (mounted ONLY at /<ADMIN_STUDIO_PATH>, never exposed on slicesec.me):
 *   GET    /<ADMIN_STUDIO_PATH>            - Standalone private console UI (noindex, strict CSP)
 *   POST   /<ADMIN_STUDIO_PATH>/api/verify - Constant-time token verification + IP lockout
 *   GET    /<ADMIN_STUDIO_PATH>/api/posts  - Authenticated list of posts + stats
 *   POST   /<ADMIN_STUDIO_PATH>/api/posts  - Authenticated create/update post
 *   DELETE /<ADMIN_STUDIO_PATH>/api/posts  - Authenticated delete post + orphan stats cleanup
 */

import { STARTER_BLOG_POSTS, STUDIO_CSS, STUDIO_JS, renderStudioHtml } from "./studio.js";

const MAX_BODY_BYTES = 12_000;
const MAX_BLOG_ADMIN_BYTES = 65_000;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/;
const STUDIO_PATH_RE = /^[a-zA-Z0-9._/-]{8,128}$/;
const VALID_BLOG_CATS = new Set(["tools", "cyber", "ai-dev", "notes"]);
const VALID_BLOG_TONES = new Set(["formal", "informal"]);
const VALID_BLOG_LANGS = new Set(["pt", "en", "both"]);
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
  const okOrigin =
    origin === allowed ||
    origin === "https://www.slicesec.me" ||
    /^http:\/\/127\.0\.0\.1:\d+$/.test(origin) ||
    /^http:\/\/localhost:\d+$/.test(origin)
      ? origin
      : allowed;
  return {
    "Access-Control-Allow-Origin": okOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Webhook-Secret",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
}

function privateSecurityHeaders(contentType) {
  return {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' https:; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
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
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");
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

async function verifyBlogAdmin(request, env) {
  const expected = String(env.BLOG_ADMIN_TOKEN || "").trim();
  if (expected.length < 12) {
    return { ok: false, status: 503, error: "BLOG_ADMIN_TOKEN not configured on Worker (min 12 chars)" };
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const bucket = Math.floor(Date.now() / (15 * 60 * 1000));
  const salt = env.IP_HASH_SALT || "slicesec-daily-salt";
  const failKey = `rl:blog_auth:${bucket}:${(await sha256Hex(`auth:${bucket}:${ip}:${salt}`)).slice(0, 22)}`;

  if (env.SLICESEC_KV) {
    const fails = Number.parseInt((await env.SLICESEC_KV.get(failKey)) || "0", 10) || 0;
    if (fails >= 5) {
      return { ok: false, status: 429, error: "Too many failed attempts. Try again in 15 minutes." };
    }
  }

  const provided = extractBearerToken(request);
  const valid = Boolean(provided) && (await timingSafeEqualStr(provided, expected));
  if (!valid) {
    if (env.SLICESEC_KV) {
      const fails = Number.parseInt((await env.SLICESEC_KV.get(failKey)) || "0", 10) || 0;
      await env.SLICESEC_KV.put(failKey, String(fails + 1), { expirationTtl: 900 });
    }
    return { ok: false, status: 401, error: "Invalid author token" };
  }

  return { ok: true };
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
  const pinned = Boolean(raw.pinned);

  let summary = cleanText(raw.summary, 280);
  if (!summary) {
    summary = content
      .replace(/```[\s\S]*?```/g, " ")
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

  const safeCover = cleanText(raw.cover, 300);
  const cover =
    safeCover && (/^https:\/\/[^\s"'<>]+$/i.test(safeCover) || /^assets\/[a-zA-Z0-9_./-]+$/.test(safeCover))
      ? safeCover
      : "";

  const nowIso = new Date().toISOString();
  const createdAt =
    (existingPost && existingPost.createdAt) ||
    (raw.createdAt && !Number.isNaN(Date.parse(raw.createdAt)) ? new Date(raw.createdAt).toISOString() : nowIso);

  return {
    post: {
      slug,
      title,
      summary,
      content,
      category,
      tone,
      lang,
      tags,
      cover,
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

    // 5. Private Author Console & API — mounted ONLY under secret /<ADMIN_STUDIO_PATH>
    const studioPath = normalizeStudioPath(env.ADMIN_STUDIO_PATH);
    if (studioPath) {
      const reqPath = url.pathname.replace(/^\/+|\/+$/g, "");
      const exactMatch =
        reqPath.length === studioPath.length && (await timingSafeEqualStr(reqPath, studioPath));
      const prefixMatch =
        !exactMatch &&
        reqPath.length > studioPath.length + 1 &&
        reqPath[studioPath.length] === "/" &&
        (await timingSafeEqualStr(reqPath.slice(0, studioPath.length), studioPath));

      if (exactMatch || prefixMatch) {
        const subPath = exactMatch ? "" : reqPath.slice(studioPath.length + 1);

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
          const auth = await verifyBlogAdmin(request, env);
          if (!auth.ok) {
            return privateJsonResp(
              { ok: false, error: auth.status === 429 ? "Rate limit exceeded" : "Unauthorized" },
              auth.status,
              auth.status === 429 ? { "Retry-After": "900" } : null
            );
          }
          return privateJsonResp({ ok: true }, 200);
        }

        if (subPath === "api/posts" && (request.method === "GET" || request.method === "POST" || request.method === "DELETE")) {
          if (!env.SLICESEC_KV) {
            return privateJsonResp({ ok: false, error: "Storage unavailable" }, 503);
          }
          const auth = await verifyBlogAdmin(request, env);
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
            const stats = await getBlogStatsMap(env);
            return privateJsonResp({ ok: true, posts: sortPosts(posts), stats }, 200);
          }

          let body;
          try {
            body = await readJsonSafe(request, MAX_BLOG_ADMIN_BYTES);
          } catch (err) {
            const msg = err && err.message === "PAYLOAD_TOO_LARGE" ? "Payload exceeds 65 KB limit" : "Invalid JSON";
            return privateJsonResp({ ok: false, error: msg }, 400);
          }

          if (request.method === "DELETE") {
            const slug = cleanText(body.slug, 80).toLowerCase();
            if (!SLUG_RE.test(slug)) {
              return privateJsonResp({ ok: false, error: "Invalid slug" }, 400);
            }
            const nextPosts = sortPosts(posts.filter((p) => p.slug !== slug));
            await Promise.all([
              env.SLICESEC_KV.put("blog:posts", JSON.stringify(nextPosts)),
              removeBlogSlugStats(env, slug),
            ]);
            return privateJsonResp({ ok: true, deleted: slug, posts: nextPosts }, 200);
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
          return privateJsonResp({ ok: true, post: savedPost, posts: sorted }, 200);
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

      // Rate limit: max 3 inquiries per IP hash per hour
      if (env.SLICESEC_KV) {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const hour = new Date().toISOString().slice(0, 13);
        const rlKey = `rl:osint:${hour}:${(await sha256Hex(`${hour}:${ip}`)).slice(0, 20)}`;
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
      const provided = request.headers.get("X-Webhook-Secret") || url.searchParams.get("secret") || "";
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
