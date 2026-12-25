# `slicesec-api` — Cloudflare Worker Backend

Optional serverless backend powering:
- **Private OSINT Quote Delivery** (`POST /api/osint-inquiry` → private Discord Webhook, with rate-limiting and honeypot)
- **Self-Hosted Visit Counter** (`GET/POST /api/visits` → Cloudflare KV with daily SHA-256 deduplication, zero raw IP storage)
- **LivePix Webhook & Supporters Wall** (`POST /api/webhooks/livepix`, `GET /api/supporters`)

## Quick Deploy (Free Cloudflare Plan)

1. Authenticate Wrangler:
   ```powershell
   npx wrangler login
   ```
2. Create the KV namespace and copy the returned `id` into `worker/wrangler.toml`:
   ```powershell
   cd D:\Projetos\igormfs.github.io\worker
   npx wrangler kv namespace create SLICESEC_KV
   ```
3. Store your private secrets (never committed to Git):
   ```powershell
   npx wrangler secret put DISCORD_WEBHOOK_URL     # private Discord channel webhook
   npx wrangler secret put CONTACT_EMAIL           # private email inbox (hidden from site)
   npx wrangler secret put RESEND_API_KEY          # free Resend.com key for email delivery
   npx wrangler secret put LIVEPIX_WEBHOOK_SECRET  # shared secret for ?secret= or X-Webhook-Secret
   npx wrangler secret put LIVEPIX_CLIENT_ID       # optional (LivePix API v2 OAuth2 enrichment)
   npx wrangler secret put LIVEPIX_CLIENT_SECRET   # optional (LivePix API v2 OAuth2 enrichment)
   npx wrangler secret put IP_HASH_SALT            # optional random salt for daily visits hash
   ```
4. Deploy the Worker:
   ```powershell
   npx wrangler deploy
   ```
5. Put your deployed Worker URL (e.g., `https://slicesec-api.<your-subdomain>.workers.dev` or `https://api.slicesec.me`) into `data/site-config.json` under `"workerApiBase"` and add that same origin to `connect-src` in `index.html`.
