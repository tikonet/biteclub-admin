# BiteClub Admin (`biteclub-admin`)

Standalone admin & moderation portal for **BiteClub**, built as an independent **Cloudflare Worker** (React + Vite + Tailwind + Hono API) sharing the same **Cloudflare D1** database (`biteclub-db`) as `biteclub-community`.

Features:
- **Overview** — KPIs for members, approved/pending vendors, reels/photos, chat messages, and open reports
- **Vendors** — approve, reject, suspend, and feature caterers, bakers, butchers & takeaways
- **Moderation** — publish, flag, or remove photo posts, reels, and group chat messages
- **Reports Queue** — resolve or dismiss member reports
- **Rooms & Announcements** — create/pause chat rooms and pin announcements to the landing page
- **Members** — inspect members and update role assignments (`member` / `vendor` / `admin`)

## Local Development

```bash
npm install
npm run dev          # Preview at http://localhost:5174
npm run typecheck    # TypeScript check
npm test             # Worker API tests (Vitest)
npm run build        # Production build to ./dist
```

## Connecting to the Shared D1 Database

This repo does **not** run its own migrations — `biteclub-community` owns `migrations/0001_init.sql` and `migrations/0002_seed.sql`.

1. Paste the same `database_id` from `npx wrangler d1 create biteclub-db` into `wrangler.jsonc`.
2. Ensure migrations have been applied from `biteclub-community` (`npm run db:migrate:remote`).

## Auth0 Admin SPA Setup

1. Create a second Auth0 **Single Page Application** for `biteclub-admin` (same tenant & API audience `https://api.biteclub.app`).
2. Add your local URL (`http://localhost:5174`) and deployed Cloudflare admin URL to **Allowed Callback URLs**, **Allowed Logout URLs**, and **Allowed Web Origins**.
3. Assign the `admin` role in Auth0 to admin users (using the same Post-Login Action documented in `biteclub-community`).
4. Set Worker secrets in Cloudflare:
   ```bash
   npx wrangler secret put AUTH0_DOMAIN
   npx wrangler secret put AUTH0_AUDIENCE
   ```
5. Set GitHub Actions variables (`VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`, `VITE_AUTH0_AUDIENCE`, `VITE_AUTH0_ROLES_CLAIM`) and secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).

## Security Note

- Every `/api/admin/*` route enforces Auth0 RS256 JWKS verification **and** requires the `admin` role (`401` on missing/invalid token, `403` on missing `admin` role).
- Production `wrangler.jsonc` defaults to `AUTH_MODE: "auth0"` (fails closed).
