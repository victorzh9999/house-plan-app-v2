# Cloudflare Deployment

This repo deploys to Cloudflare as one Worker:

- Expo web static assets are exported to `cloudflare-dist`.
- `/api/*` routes run in `server/cloudflare-worker.ts`.
- D1 replaces the local SQLite file in production.
- R2 stores uploaded product media.

## One-Time Setup

```sh
npm install
npx wrangler login
npx wrangler d1 create house-plans-db
npx wrangler r2 bucket create house-plans-uploads
```

If Wrangler asks you to add generated resource IDs to `wrangler.jsonc`, add the D1
`database_id` under the `DB` binding and keep the existing binding names.

Set required secrets:

```sh
npx wrangler secret put JWT_SECRET
npx wrangler secret put PAYPAL_CLIENT_ID
npx wrangler secret put PAYPAL_CLIENT_SECRET
```

Set these too when the corresponding feature is enabled:

```sh
npx wrangler secret put BUILT_IN_FORGE_API_URL
npx wrangler secret put BUILT_IN_FORGE_API_KEY
npx wrangler secret put OAUTH_SERVER_URL
npx wrangler secret put OWNER_OPEN_ID
npx wrangler secret put APP_BASE_URL
```

`JWT_SECRET` must be at least 32 characters.

For OAuth on the frontend, also provide these as build environment variables
where `npm run build:cloudflare:web` runs:

```sh
EXPO_PUBLIC_APP_ID=...
EXPO_PUBLIC_OAUTH_PORTAL_URL=...
EXPO_PUBLIC_OAUTH_SERVER_URL=...
EXPO_PUBLIC_OWNER_OPEN_ID=...
```

The API base URL can stay unset for Cloudflare because the frontend and API are
served from the same Worker origin.

## Database

Apply the existing Drizzle SQL migrations to the remote D1 database:

```sh
npm run db:cloudflare:apply
```

If you need seed data in production, create a D1-compatible seed SQL file or run
explicit `wrangler d1 execute` commands against `house-plans-db`.

## Deploy

```sh
npm run deploy:cloudflare
```

For local Cloudflare runtime testing:

```sh
npm run dev:cloudflare
```

## Git Deploys

In Cloudflare Workers & Pages, connect this repository and use:

```sh
npm ci
npm run deploy:cloudflare
```

The deploy script builds the frontend into `cloudflare-dist` and then runs
`wrangler deploy`.
