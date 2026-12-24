/**
 * Cloudflare Worker backend for slicesec.me
 * Endpoints:
 *   GET  /api/visits            - Read global visit count
 *   POST /api/visits            - Increment visit count (daily SHA-256 deduplicated, no raw IP stored)
 *   POST /api/osint-inquiry     - Forward OSINT quote request to private Discord Webhook (rate-limited + honeypot)
 *   GET  /api/supporters        - Return approved public LivePix supporter notes
 *   POST /api/webhooks/livepix  - Receive LivePix webhook (secret-checked), notify Discord & store note
 *
 * Required secrets (set via `npx wrangler secret put <NAME>`):
 *   DISCORD_WEBHOOK_URL     (private Discord channel webhook URL)
 *   LIVEPIX_WEBHOOK_SECRET  (shared secret for LivePix webhook validation)
 * Optional secrets (for private email delivery without exposing your email on the site):
 *   CONTACT_EMAIL           (your private inbox address)
 *   RESEND_API_KEY          (free Resend.com API key — 3,000 emails/month)
 *   RESEND_FROM             (optional verified sender, default: slicesec.me <onboarding@resend.dev>)
 *   IP_HASH_SALT            (random salt for daily IP hashing)
 */

const MAX_BODY_BYTES = 12_000;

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

function jsonResp(data, status, request, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request, env) },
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

async function readJsonSafe(request) {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new Error("PAYLOAD_TOO_LARGE");
  return JSON.parse(text || "{}");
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

    // 2. OSINT Quote / Inquiry -> Private Discord Webhook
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

    // 3. Public Supporters Wall (approved notes only)
    if (url.pathname === "/api/supporters" && request.method === "GET") {
      if (!env.SLICESEC_KV) {
        return jsonResp({ supporters: [] }, 200, request, env);
      }
      const raw = await env.SLICESEC_KV.get("supporters:approved");
      const list = raw ? JSON.parse(raw) : [];
      return jsonResp({ supporters: Array.isArray(list) ? list.slice(0, 12) : [] }, 200, request, env);
    }

    // 4. LivePix Webhook receiver -> Discord notification + moderated KV list
    if (url.pathname === "/api/webhooks/livepix" && request.method === "POST") {
      const expected = env.LIVEPIX_WEBHOOK_SECRET || "";
      const provided = request.headers.get("X-Webhook-Secret") || url.searchParams.get("secret") || "";
      if (!expected || provided !== expected) {
        return jsonResp({ ok: false, error: "Unauthorized" }, 401, request, env);
      }

      let body;
      try {
        body = await readJsonSafe(request);
      } catch {
        return jsonResp({ ok: false, error: "Invalid JSON" }, 400, request, env);
      }

      const resource = body.resource || body.data || body;
      const author = cleanText(resource.username || resource.author || "Anônimo", 40) || "Anônimo";
      const message = cleanText(resource.message || resource.comment || "", 180);
      const amount = resource.amount ? `R$ ${(Number(resource.amount) / 100).toFixed(2).replace(".", ",")}` : "Pix";
      const entry = {
        author,
        message,
        amount,
        createdAt: new Date().toISOString(),
      };

      await sendDiscordEmbed(env, {
        title: "Novo Apoio LivePix — d4rkprod",
        color: 0x22c55e,
        fields: [
          { name: "Apoiador", value: author, inline: true },
          { name: "Valor", value: amount, inline: true },
          { name: "Recado", value: message || "(sem recado)" },
        ],
        timestamp: entry.createdAt,
        footer: { text: "slicesec.me • LivePix Webhook" },
      });

      if (env.SLICESEC_KV && env.AUTO_APPROVE_SUPPORTERS === "true" && message) {
        const raw = await env.SLICESEC_KV.get("supporters:approved");
        const cur = raw ? JSON.parse(raw) : [];
        cur.unshift(entry);
        await env.SLICESEC_KV.put("supporters:approved", JSON.stringify(cur.slice(0, 20)));
      }
      return jsonResp({ ok: true }, 200, request, env);
    }

    return jsonResp({ error: "Not found" }, 404, request, env);
  },
};
