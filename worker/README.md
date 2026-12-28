# `slicesec-api` — Cloudflare Worker Backend

Serverless backend powering `slicesec.me`:
- **Author-Only Blog CMS + Anonymous Metrics**
  - `GET /api/blog/posts` → Published posts + anonymous `views` and `likes` counters
  - `POST /api/blog/view` → 24h SHA-256 deduplicated post views (zero raw IP stored)
  - `POST /api/blog/like` → Anonymous 1-per-visitor like/unlike toggle with rate-limiting
  - `POST /api/blog/admin/verify` & `POST|DELETE /api/blog/admin/posts` → On-site Author Studio protected by `BLOG_ADMIN_TOKEN` (constant-time SHA-256 check + brute-force lockout)
- **Private OSINT Quote Delivery** (`POST /api/osint-inquiry` → private Discord Webhook / Resend email, with rate-limiting and honeypot)
- **Self-Hosted Visit Counter** (`GET/POST /api/visits` → Cloudflare KV with daily SHA-256 deduplication, zero raw IP storage)
- **LivePix Webhook & Supporters Wall** (`POST /api/webhooks/livepix`, `GET /api/supporters`)

## Quick Deploy / Update (Free Cloudflare Plan)

1. Authenticate Wrangler (if needed):
   ```powershell
   npx wrangler login
   ```
2. Set your private author token for the on-site Blog Editor (choose a strong secret with 16+ characters; never committed to Git):
   ```powershell
   cd D:\Projetos\igormfs.github.io\worker
   npx wrangler secret put BLOG_ADMIN_TOKEN
   ```
3. (Optional / already configured secrets):
   ```powershell
   npx wrangler secret put DISCORD_WEBHOOK_URL     # private Discord channel webhook
   npx wrangler secret put CONTACT_EMAIL           # private email inbox (hidden from site)
   npx wrangler secret put RESEND_API_KEY          # free Resend.com key for email delivery
   npx wrangler secret put LIVEPIX_WEBHOOK_SECRET  # shared secret for ?secret= or X-Webhook-Secret
   npx wrangler secret put LIVEPIX_CLIENT_ID       # optional (LivePix API v2 OAuth2 enrichment)
   npx wrangler secret put LIVEPIX_CLIENT_SECRET   # optional (LivePix API v2 OAuth2 enrichment)
   npx wrangler secret put IP_HASH_SALT            # optional random salt for daily visits/likes hash
   ```
4. Deploy the updated Worker:
   ```powershell
   npx wrangler deploy
   ```
5. Ensure your deployed Worker URL is set in `data/site-config.json` under `"workerApiBase"` and included in `connect-src` in `index.html`.
