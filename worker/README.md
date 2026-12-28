# `slicesec-api` — Cloudflare Worker Backend

Serverless backend powering `slicesec.me`:
- **Public Blog API & Anonymous Metrics**
  - `GET /api/blog/posts` → Published posts + anonymous `views` and `likes` counters
  - `POST /api/blog/view` → 24h SHA-256 deduplicated post views (validated against existing slugs + rate-limited)
  - `POST /api/blog/like` → Anonymous 1-per-visitor like/unlike toggle (validated against existing slugs + rate-limited)
- **Private Author Console** (unlisted endpoint controlled by a secret path + secret token, never exposed in the public frontend)
- **Private OSINT Quote Delivery** (`POST /api/osint-inquiry` → private Discord Webhook / Resend email, with rate-limiting and honeypot)
- **Self-Hosted Visit Counter** (`GET/POST /api/visits` → Cloudflare KV with daily SHA-256 deduplication, zero raw IP storage)
- **LivePix Webhook & Supporters Wall** (`POST /api/webhooks/livepix`, `GET /api/supporters`)

## Deploy / Secret Management

```powershell
cd worker
npx wrangler login
npx wrangler secret put ADMIN_STUDIO_PATH       # secret URL slug (12-64 chars, letters/digits/-/_)
npx wrangler secret put BLOG_ADMIN_TOKEN        # author secret token (12+ chars)
npx wrangler deploy
```
