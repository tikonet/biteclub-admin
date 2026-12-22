# Shared D1 Schema Reference

`biteclub-admin` does **not** run its own copy of D1 migrations. Both repositories bind to the **same** Cloudflare D1 database (`biteclub-db`).

1. Create the D1 database once (from `biteclub-community`):
   ```bash
   npx wrangler d1 create biteclub-db
   ```
2. Copy the returned `database_id` into **both** repos' `wrangler.jsonc`.
3. Apply migrations from `biteclub-community`:
   ```bash
   npm run db:migrate:remote
   ```
4. Both Workers will then read/write the exact same tables:
   `users`, `vendors`, `posts`, `post_likes`, `post_saves`, `comments`, `chat_rooms`, `chat_messages`, `announcements`, `reports`.
