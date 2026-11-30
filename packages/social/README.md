# Social — Instagram carousel autoposter

Renders city + style carousel slides from `data/indexes/artists.compact.json`, uploads JPEGs to R2, records posts in Supabase, and optionally publishes via the Instagram Graph API.

## Schedule

Production runs **once per day** via [`.github/workflows/instagram-post.yml`](../../.github/workflows/instagram-post.yml) at 12:17 UTC when repository variable `SOCIAL_PUBLISH_ENABLED` is `true`.

Manual runs: **Actions → instagram-post → Run workflow** (dry run by default).

## Local dry run

```bash
cd packages/social
npm install
npx playwright install chromium

export SUPABASE_URL=...
export SUPABASE_SERVICE_ROLE_KEY=...
export R2_ACCOUNT_ID=...
export R2_ACCESS_KEY_ID=...
export R2_SECRET_ACCESS_KEY=...
export R2_BUCKET=...
export R2_PUBLIC_URL=https://img.thetattoo.world

npm run run -- --dry-run --city London --style fineline --country "United Kingdom"
```

View results at **https://thetattoo.world/posts** (admin login).

## Secrets (GitHub Actions)

| Secret | Purpose |
|--------|---------|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **secret** key (`sb_secret_…`) or legacy **service_role**. Writes `social_posts`. Not the publishable key. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | Slide storage and source images |
| `INSTAGRAM_USER_ID` | Instagram professional account id (`instagram_business_account.id`) |
| `INSTAGRAM_ACCESS_TOKEN` | Page access token for that Facebook Page (from `/me/accounts` after a long-lived user token exchange) |
| `INSTAGRAM_GRAPH_HOST` | `https://graph.facebook.com` for the Page token flow |
| `INSTAGRAM_APP_SECRET` | Optional. Used only to refresh Instagram Login tokens (`graph.instagram.com`). Page tokens are not auto-refreshed; re-exchange about every 60 days. |

Repository variable `SOCIAL_PUBLISH_ENABLED=true` turns on the daily publish. Leave it `false` and use a manual workflow run until the first post looks right.

Apply migration: [`supabase/migrations/20261129_social_posts.sql`](../../supabase/migrations/20261129_social_posts.sql).

## Tests

```bash
npm test
```