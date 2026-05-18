Here's how to set up and start the app:

Setup Steps
1. Prerequisites
  Node.js installed
  npm installed: npm install -g npm
2. Install Dependencies
  cd /path/to/house_plans_app
  npm install
3. Create a .env file
The server reads these environment variables. Create a .env in the project root:
  # Required for session auth
  JWT_SECRET=your-secret-key-here

  # Optional: defaults to local.db in project root
  DATABASE_URL=

  # Optional: for AI floor plan generation
  OPENAI_API_KEY=your-openai-key

  # Optional: for file storage
  BUILT_IN_FORGE_API_URL=
  BUILT_IN_FORGE_API_KEY=

  JWT_SECRET is the only truly required variable for the app to function without AI/storage features.
4. Run Database Migrations
  npm run db:push

  This generates and applies Drizzle ORM migrations to create the SQLite database (local.db).
5. (Optional) Seed Product Data
  npx tsx scripts/seed-products.ts

Start the App
  npm run dev
This runs both services concurrently:
Service	URL
Web app (Expo)	http://localhost:8081
Backend API (tRPC)	http://localhost:3001/trpc

Other Useful Commands
Read [](file:///Users/vzhang/Documents/house_plans_app/README.md#1-1), lines 1 to 100

Read [](file:///Users/vzhang/Documents/house_plans_app/package.json#1-1), lines 1 to 50

Read [](file:///Users/vzhang/Documents/house_plans_app/docs/help.md#1-1), lines 1 to 100

Ran terminal command:  ls -la /Users/vzhang/Documents/house_plans_app/.env* 2>/dev/null || echo "No .env files found"

Read [](file:///Users/vzhang/Documents/house_plans_app/docs/WORKFLOW.md#1-1), lines 1 to 80

Searched for regex `process.env\.|DATABASE_URL|SESSION_SECRET|API_KEY` (`**/server/**`), 20 results

Read [](file:///Users/vzhang/Documents/house_plans_app/scripts/load-env.js)

Here's how to set up and start the app:

---

## Setup Steps

### 1. Prerequisites
- **Node.js** installed
- **npm** installed: `npm install -g npm`

### 2. Install Dependencies
```sh
cd /path/to/house_plans_app
npm install
```

### 3. Create a `.env` file
The server reads these environment variables. Create a `.env` in the project root:

```env
# Required for session auth
JWT_SECRET=your-secret-key-here

# Optional: defaults to local.db in project root
DATABASE_URL=

# Optional: for AI floor plan generation
OPENAI_API_KEY=your-openai-key

# Optional: for file storage
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
```

`JWT_SECRET` is the only truly required variable for the app to function without AI/storage features.

### 4. Run Database Migrations
```sh
npm run db:push
```
This generates and applies Drizzle ORM migrations to create the SQLite database (local.db).

### 5. (Optional) Seed Product Data
```sh
npx tsx scripts/seed-products.ts
```

---

## Start the App

```sh
npm run dev
```

This runs both services concurrently:

| Service | URL |
|---|---|
| Web app (Expo) | http://localhost:8081 |
| Backend API (tRPC) | http://localhost:3001/trpc |

---

## Other Useful Commands

| Command | Purpose |
|---|---|
| `npm run dev:server` | Backend only |
| `npm run dev:metro` | Frontend only |
| `npx tsx scripts/make-admin.ts` | Promote a user to admin |
| `npm run check` | TypeScript type check |
| `npm test` | Run tests |


1. check if npm and npm installed.
# Check npm
npm --version

2. install npm
npm install -g npm

npm install -g npm --prefix ~/.npm-global && export PATH="$HOME/.npm-global/bin:$PATH" && npm --version

3. npm 9.12.0 installed. Now installing dependencies and starting the server:
npm install

4. Dependencies installed. Now starting the dev server:
npm run dev

export PATH="$HOME/.npm-global/bin:$PATH" && cd /Users/vzhang/Documents/house_plans_app && npm run dev

5. To make npm permanently available, add this to your ~/.zshrc:
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.zshrc

# Check npm
npm --version

