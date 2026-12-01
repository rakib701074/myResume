# Deployment guide (Vercel — recommended)

Nothing here has been executed. Do each step yourself; no DNS or hosting change is made by the codebase.

## 1. Prerequisites
- Push `cv/` to a GitHub repo (CI in `.github/workflows/ci.yml` runs lint, typecheck, unit tests, build, Playwright).
- Own a domain you can edit DNS for. Do **not** use `*.vercel.app` as the indexed domain (the code keeps those `noindex`).

## 2. Create the Vercel project
1. Vercel → Add New Project → import the repo, set **Root Directory** to `cv` if it is a subfolder.
2. Framework: Next.js (auto-detected). Build command `npm run build`, install `npm ci`.

## 3. Environment variables (Project → Settings → Environment Variables)
`NEXT_PUBLIC_*` values are inlined **at build time** — change them, then redeploy.

| Variable | Production | Preview / Development |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<your-domain>` (no trailing slash) | leave unset |
| `NEXT_PUBLIC_APP_ENV` | `production` | leave unset (stays noindex) |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | optional — form says "not sent" until all three are set | leave unset |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | optional — assistant uses fallback without a key | leave unset |

Mark API keys as Sensitive. Never commit `.env*` (already git-ignored). For email you must verify the sending domain with Resend first.

## 4. Domain and HTTPS
Project → Settings → Domains → add the domain, then create the DNS records Vercel shows (A/CNAME). HTTPS certificates are automatic; HSTS is sent by the app (`next.config.ts`). Only add HSTS preload after confirming HTTPS works for all subdomains.

## 5. Go-live checklist
- `https://<domain>/robots.txt` shows `Allow: /` and a sitemap line; page source has `index, follow`.
- `/sitemap.xml` URLs use your domain. `/resume.pdf` downloads. Contact form: send one test message to yourself **after** email is configured.
- Preview deployments still show `noindex` / `Disallow: /`.
- Search Console: add the domain property, verify via DNS TXT, submit `/sitemap.xml`.

## 6. Rollback
Vercel → Deployments → previous good deployment → Promote to Production. Env-var changes need a redeploy.

## Alternative: Docker on a VPS
```bash
cp .env.example .env   # fill values; NEXT_PUBLIC_* are passed as build args by docker-compose
docker compose up --build -d
```
Put a reverse proxy (Caddy/Nginx) with HTTPS in front; do not expose port 3000 publicly. Roll back by rebuilding the previous git tag.
