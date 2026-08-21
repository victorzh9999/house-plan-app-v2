# How to Run and Review the Website Locally

This guide records the local review performed for the House Plans website and the steps needed to reproduce it from this repo.

## 1. Confirm the Repo State

```sh
git status --short
```

At the time of review, `package.json` and `package-lock.json` already had local changes before this run. The review also created a local SQLite database (`local.db`) and log files (`server.log`, `server.err.log`), which are ignored by git.

## 2. Install or Repair Dependencies

```sh
npm install
```

If the backend logs an error like `Could not locate the bindings file` for `better-sqlite3`, rebuild the native dependency for the active Node version:

```sh
npm rebuild better-sqlite3
```

This was required during review because the installed dependency did not include `node_modules/better-sqlite3/build/Release/better_sqlite3.node` for the current Node runtime.

## 3. Development and Deployment Modes

Keep local development and Cloudflare production separate:

| Mode | Purpose | Database | Command |
|---|---|---|---|
| Local development | Build and test on this machine | `./local.db` SQLite file | `npm run dev:local` |
| Cloudflare production | Public website on `homeuponline.com` | Cloudflare D1 | `npm run deploy:cloudflare` |

Do not put Cloudflare D1 settings into local commands. Do not use the local SQLite database in Cloudflare.

## 4. Use a Local Database Path

For local development, use `./local.db`:

```powershell
$env:DATABASE_URL = "./local.db"
```

The current `.env.example` uses `/home/u000000000/databases/homeup.db`, which is a deployment-style path and does not exist on this Windows workstation. If that value is present in `.env`, override it in the shell before database and server commands.

The easier local command is:

```sh
npm run dev:local
```

That command forces `DATABASE_URL=./local.db` for the dev server without changing `.env`.

## 5. Create and Seed the Local Database

```powershell
npm run db:local:push
```

Then seed sample products:

```powershell
npm run seed:local
```

Expected seed result:

- 5 products created
- 20 drawing records created
- 2 extra product images created for Cozy Cottage

## 6. Start the Website

```sh
npm run dev:local
```

This starts both services:

| Service | URL |
|---|---|
| Web app | http://localhost:8081 |
| Backend API | http://localhost:3001/api/trpc |
| Health endpoint | http://localhost:3001/api/health |

Open the website:

```powershell
Start-Process "http://localhost:8081"
```

## 7. Verify the App

Run the repo checks:

```sh
npm test
npm run check
npm run lint
npm run build
```

Review results:

- `npm test`: passed, 1 Vitest file and 1 test.
- `npm run check`: passed TypeScript with `tsc --noEmit`.
- `npm run lint`: passed Expo lint.
- `npm run build`: passed web export and server bundle.

Probe the running app:

```powershell
Invoke-WebRequest -UseBasicParsing "http://localhost:8081"
Invoke-WebRequest -UseBasicParsing "http://localhost:3001/api/trpc/products.list?batch=1&input=%7B%7D"
```

Expected result:

- Frontend returns HTTP 200.
- `products.list` returns seeded product JSON.

## 8. Deploy to Cloudflare Free Plan

Cloudflare production uses the existing `wrangler.jsonc` path:

```sh
npx wrangler login
npx wrangler d1 create house-plans-db
npx wrangler r2 bucket create house-plans-uploads
```

Add the returned D1 `database_id` to `wrangler.jsonc`, then add custom domains:

```jsonc
"routes": [
  {
    "pattern": "homeuponline.com",
    "custom_domain": true
  },
  {
    "pattern": "www.homeuponline.com",
    "custom_domain": true
  }
]
```

Set production secrets:

```sh
npx wrangler secret put JWT_SECRET
npx wrangler secret put PAYPAL_CLIENT_ID
npx wrangler secret put PAYPAL_CLIENT_SECRET
npx wrangler secret put APP_BASE_URL
```

Use this value for `APP_BASE_URL`:

```txt
https://homeuponline.com
```

Apply remote D1 migrations and deploy:

```sh
npx wrangler d1 migrations apply house-plans-db --remote
npm run deploy:cloudflare
```

After deploy, verify:

```txt
https://homeuponline.com
https://homeuponline.com/api/health
```

## 9. Repo Review Notes

- `README.md` and several docs list the backend API as `http://localhost:3001/trpc`; the actual tRPC mount is `http://localhost:3001/api/trpc`.
- `README.md` says `Expo 53`, but `package.json` uses Expo 54.
- `.env.example` points `DATABASE_URL` at `/home/u000000000/databases/homeup.db`; local setup should use `./local.db` or leave `DATABASE_URL` blank.
- `scripts/seed-products.ts` and `lib/assets.ts` examples mention `localhost:3000`, but the backend serves assets on `localhost:3001` in local development. The app still rewrites localhost asset URLs through `getAssetUrl`, but the comments and seeded URLs are misleading.
- Expo reported compatible patch updates are available for `expo`, `expo-constants`, `expo-font`, `expo-video`, and `expo-web-browser`.
- Browserslist data is stale; run `npx update-browserslist-db@latest` when dependency updates are acceptable.
- `drizzle/0006_add_paypal_order_id.sql` existed, but the Drizzle journal did not reference it. Running migrations generated metadata for migration index 6, and the journal should point at the existing `0006_add_paypal_order_id` migration.

## 10. Stop the Local Server

If the server was started in the foreground, press `Ctrl+C`.

If it was started in the background, find listeners on the app ports:

```powershell
netstat -ano | Select-String ":3001|:8081"
```

Then stop only the owning processes for those listeners:

```powershell
Stop-Process -Id <pid-for-3001>,<pid-for-8081> -Force
```
