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

That command starts the backend and Expo web directly with `DATABASE_URL=./local.db`, without changing `.env`.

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

Expected working output:

- Backend logs `server listening on port 3001`.
- Expo logs `Waiting on http://localhost:8081`.
- `http://localhost:8081` returns HTTP 200.
- `http://localhost:3001/api/health` returns HTTP 200.

The `dev:local` script starts the backend and Expo web directly:

```json
"dev:local": "concurrently -k \"cross-env NODE_ENV=development DATABASE_URL=./local.db tsx watch server/_core/index.ts\" \"cross-env DATABASE_URL=./local.db EXPO_USE_METRO_WORKSPACE_ROOT=1 expo start --web --port 8081\""
```

This avoids nesting `npm run dev` inside `npm run dev:local`, which can fail on Windows with `spawn EPERM`.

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
npm run db:cloudflare:seed
npm run deploy:cloudflare
```

After deploy, verify:

```txt
https://homeuponline.com
https://homeuponline.com/api/health
```

If the deployed site opens but no plans show, check remote D1:

```sh
npx wrangler d1 execute house-plans-db --remote --command "SELECT COUNT(*) AS count FROM products;"
```

If the count is `0`, seed Cloudflare D1:

```sh
npm run db:cloudflare:seed
```

Local `local.db` seed data is not copied to Cloudflare D1 automatically.

## 9. Repo Review Notes

- `README.md` and several docs list the backend API as `http://localhost:3001/trpc`; the actual tRPC mount is `http://localhost:3001/api/trpc`.
- `README.md` says `Expo 53`, but `package.json` uses Expo 54.
- `.env.example` points `DATABASE_URL` at `/home/u000000000/databases/homeup.db`; local setup should use `./local.db` or leave `DATABASE_URL` blank.
- `scripts/seed-products.ts` and `lib/assets.ts` examples mention `localhost:3000`, but the backend serves assets on `localhost:3001` in local development. The app still rewrites localhost asset URLs through `getAssetUrl`, but the comments and seeded URLs are misleading.
- Expo reported compatible patch updates are available for `expo`, `expo-constants`, `expo-font`, `expo-video`, and `expo-web-browser`.
- Browserslist data is stale; run `npx update-browserslist-db@latest` when dependency updates are acceptable.
- `drizzle/0006_add_paypal_order_id.sql` existed, but the Drizzle journal did not reference it. Running migrations generated metadata for migration index 6, and the journal should point at the existing `0006_add_paypal_order_id` migration.

## AI Bid Link

The Home screen `AI Bid` service card is currently an external link:

```tsx
onPress: () => Linking.openURL("https://bid2.homeuponline.com")
```

That code is in `app/(tabs)/index.tsx`.

This means `AI Bid` is not powered by this app's backend and does not use the built-in `customization.generate` LLM route. It will only work if a separate website or app is deployed and reachable at:

```txt
https://bid2.homeuponline.com
```

Current diagnosis:

- `bid2.homeuponline.com` resolves in DNS to Cloudflare IPs.
- This repo does not contain an AI Bid page, route, or estimator workflow.
- `wrangler.jsonc` does not currently declare a custom domain or route for `bid2.homeuponline.com`.
- The built-in AI feature in this repo is `Customized Design`, which calls `trpc.customization.generate` and requires `BUILT_IN_FORGE_API_KEY` for LLM generation.

There are three practical ways to make `AI Bid` work:

1. Deploy a separate AI Bid app to `bid2.homeuponline.com`.
2. Change the card to open this app's existing AI customization screen instead:

```tsx
onPress: () => router.push("/(tabs)/customization")
```

3. Build a real AI construction bid estimator inside this repo, then route the card to that new screen.

For Cloudflare, if `bid2.homeuponline.com` should point to this same Worker, add a custom domain route in `wrangler.jsonc`:

```jsonc
"routes": [
  {
    "pattern": "homeuponline.com",
    "custom_domain": true
  },
  {
    "pattern": "www.homeuponline.com",
    "custom_domain": true
  },
  {
    "pattern": "bid2.homeuponline.com",
    "custom_domain": true
  }
]
```

That only points the subdomain at this same app. It does not create a construction bid feature by itself.

If using the built-in AI generator locally or on Cloudflare, configure:

```env
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=your_llm_api_key
```

For Cloudflare production, set the key as a Worker secret:

```sh
npx wrangler secret put BUILT_IN_FORGE_API_KEY
```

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

Or stop every process listening on the app's local ports in one command:

```powershell
$ports = 3001,8081; Get-NetTCPConnection -LocalPort $ports -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force }
```

## 11. Reset the Admin Account

If you forgot which account is admin, list admin users first.

Local database:

```sh
npm run admin:local -- list
```

Cloudflare production D1:

```sh
npm run admin:cloudflare -- list
```

If you know the admin email but forgot the password, reset it:

```sh
npm run admin:local -- reset admin@example.com "NewPassword123!"
npm run admin:cloudflare -- reset admin@example.com "NewPassword123!"
```

If there is no admin account, create one. If the email already exists, this command updates that account to an active admin and sets the new password.

```sh
npm run admin:local -- create admin@example.com "NewPassword123!" "HomeUp Admin"
npm run admin:cloudflare -- create admin@example.com "NewPassword123!" "HomeUp Admin"
```

After resetting production, clear the old `app_session_id` cookie for `homeuponline.com`, then sign in with the new password. Do not commit real admin passwords to git or put them in docs.

## 12. Troubleshooting Local Development

### `npm run dev:local` fails with `spawn EPERM`

Use the updated `dev:local` script shown above. The failure usually happens when `concurrently` tries to spawn nested `npm run ...` commands on Windows.

After updating `package.json`, run:

```sh
npm run dev:local
```

### Ports are already in use

If the app says port `3001` or `8081` is already in use, find the owning process:

```powershell
netstat -ano | Select-String ":3001|:8081"
```

Stop only the process IDs that are listening on those ports:

```powershell
Stop-Process -Id <pid-for-3001>,<pid-for-8081> -Force
```

Or kill all app-port listeners in one command:

```powershell
$ports = 3001,8081; Get-NetTCPConnection -LocalPort $ports -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { Stop-Process -Id $_ -Force }
```

If `Get-NetTCPConnection` is unavailable, use this fallback:

```powershell
netstat -ano | Select-String ":3001|:8081" | ForEach-Object { ($_ -split "\s+")[-1] } | Sort-Object -Unique | ForEach-Object { Stop-Process -Id $_ -Force }
```

Then restart:

```sh
npm run dev:local
```

### Confirm both local services are healthy

```powershell
Invoke-WebRequest -UseBasicParsing "http://localhost:8081"
Invoke-WebRequest -UseBasicParsing "http://localhost:3001/api/health"
Invoke-WebRequest -UseBasicParsing "http://localhost:3001/api/trpc/products.list?batch=1&input=%7B%7D"
```

Expected result:

- Web app probe returns HTTP 200.
- Health probe returns HTTP 200.
- Product API returns seeded product JSON.

### Sign-in does not stay signed in

Production sign-in depends on a valid `JWT_SECRET` Worker secret and a session
cookie from `homeuponline.com`.

Set the production secret:

```sh
npx wrangler secret put JWT_SECRET
npm run deploy:cloudflare
```

The app should return a cookie like:

```txt
app_session_id=<token>; Max-Age=2592000; Path=/; HttpOnly; Secure; SameSite=Lax
```

If sign-in still loops after deploying a fix, clear the old `app_session_id`
cookie for `homeuponline.com` in the browser and sign in again. Old cookies
created with a missing or changed `JWT_SECRET` cannot be verified.
