# House Plans App

A full-stack house plans e-commerce platform built with **Expo (React Native)** and a **Node.js / tRPC** backend. Users can browse house plans, order drawings, request AI-generated floor plans, and manage their account.

---

## Quick Start

```sh
# 1. Install dependencies
npm install

# 2. Start the app (backend + Expo metro bundler together)
npm run dev
```

| Service | URL |
|---|---|
| Web app | http://localhost:8081 |
| Backend API | http://localhost:3001/trpc |

> See [docs/WORKFLOW.md](docs/WORKFLOW.md) for a full breakdown of how everything works.

---

## Project Structure

```
house_plans_app/
│
├── app/                        # Expo screens (file-based routing via expo-router)
│   ├── (tabs)/                 # Bottom tab screens
│   │   ├── index.tsx           # Home
│   │   ├── browse.tsx          # Browse house plans
│   │   ├── cart.tsx            # Shopping cart
│   │   ├── orders.tsx          # Order history
│   │   ├── profile.tsx         # Account & settings
│   │   ├── customization.tsx   # AI floor plan generator
│   │   ├── modifications.tsx   # Modification requests
│   │   └── admin.tsx           # Admin panel (admin only)
│   ├── auth/                   # Auth screens (signin, signup, passwords)
│   ├── product/[id].tsx        # Product detail
│   ├── order/[id].tsx          # Order detail
│   ├── images/[productId].tsx  # Image gallery
│   ├── checkout.tsx            # Checkout
│   └── oauth/callback.tsx      # OAuth redirect handler
│
├── server/                     # Node.js backend
│   ├── db.ts                   # All database query functions
│   ├── routers.ts              # All tRPC API routes
│   ├── storage.ts              # S3 file storage helpers
│   └── _core/                  # Framework internals (Express, tRPC, LLM, OAuth)
│
├── drizzle/                    # Database layer
│   ├── schema.ts               # Table definitions & TypeScript types
│   ├── relations.ts            # Drizzle ORM relations
│   ├── *.sql                   # Migration files
│   └── meta/                   # Migration metadata snapshots
│
├── components/                 # Reusable React Native UI components
│   └── ui/                     # Low-level primitives
│
├── hooks/                      # Custom React hooks (useAuth, useColors, …)
│
├── lib/                        # Frontend utilities
│   ├── trpc.ts                 # tRPC client setup
│   ├── theme-provider.tsx      # Theme context
│   ├── utils.ts                # General helpers
│   └── assets.ts               # Asset helpers
│
├── constants/                  # App-wide constants and theme tokens
│
├── shared/                     # Code shared between frontend and backend
│   ├── types.ts                # Shared TypeScript types
│   └── const.ts                # Shared constants (e.g. cookie name)
│
├── assets/                     # Static assets
│   ├── images/products/        # Product images
│   └── drawings/               # House plan drawing files
│
├── scripts/                    # Utility scripts
│   ├── seed-products.ts        # Seed product data
│   ├── seed-data.ts            # Seed general data
│   ├── make-admin.ts           # Promote a user to admin
│   ├── generate_qr.mjs         # Generate QR code for mobile preview
│   ├── check-images.mjs        # Verify product image assets
│   ├── load-env.js             # Load env for scripts
│   ├── reset-project.js        # Reset project state
│   └── setup-folders.sh        # Create required asset folders
│
├── tests/                      # Test files
│
├── docs/                       # Project documentation
│   ├── WORKFLOW.md             # Full app workflow reference
│   ├── design.md               # UI/UX design notes
│   ├── todo.md                 # Task list
│   ├── help.md                 # Developer help notes
│   ├── HOW_TO_ADD_PRODUCTS.md  # Guide: adding products
│   ├── QUICK_START_PRODUCTS.md # Quick product setup
│   ├── AI_DESIGN_IMPLEMENTATION_PLAN.md
│   └── DATABASE_SETUP_COMPLETE.md
│
├── local.db                    # SQLite database file (dev only, gitignored)
│
# ── Config files ──────────────────────────────────────────────
├── app.config.ts               # Expo app config
├── drizzle.config.ts           # Drizzle ORM config
├── tailwind.config.js          # Tailwind / NativeWind config
├── babel.config.js             # Babel transpiler config
├── metro.config.js             # Metro bundler config
├── eslint.config.js            # ESLint rules
├── tsconfig.json               # TypeScript config
├── theme.config.js             # Theme token definitions
├── global.css                  # Global CSS (web)
└── package.json                # Dependencies & scripts
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start backend + Expo metro (development) |
| `npm run dev:server` | Backend server only |
| `npm run dev:metro` | Expo metro only |
| `npm run ios` | Run on iOS simulator |
| `npm run android` | Run on Android emulator |
| `npm run build` | Build backend for production |
| `npm run deploy:cloudflare` | Build and deploy the full app to Cloudflare Workers |
| `npm start` | Run production backend |
| `npm run db:push` | Generate & run database migrations |
| `npm test` | Run tests |
| `npm run lint` | Lint source files |
| `npm run format` | Format all files with Prettier |
| `npm run qr` | Generate QR code for mobile preview |

---

## Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=./local.db           # SQLite file path (relative to project root)
JWT_SECRET=your-secret-here       # Cookie session signing secret
OAUTH_SERVER_URL=                 # OAuth provider base URL (optional)
OWNER_OPEN_ID=                    # Owner OAuth openId (optional)
BUILT_IN_FORGE_API_URL=           # LLM API endpoint (for AI floor plan generation)
BUILT_IN_FORGE_API_KEY=           # LLM API key
```

---

## Documentation

| File | Description |
|---|---|
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | Full workflow — auth, orders, AI, admin |
| [docs/CLOUDFLARE_DEPLOY.md](docs/CLOUDFLARE_DEPLOY.md) | Cloudflare Workers, D1, and R2 deployment guide |
| [docs/HOW_TO_ADD_PRODUCTS.md](docs/HOW_TO_ADD_PRODUCTS.md) | How to add house plan products |
| [docs/QUICK_START_PRODUCTS.md](docs/QUICK_START_PRODUCTS.md) | Fast product setup guide |
| [docs/design.md](docs/design.md) | UI/UX design notes |
| [server/README.md](server/README.md) | Backend development guide |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Expo 53, React Native, expo-router |
| Styling | NativeWind (Tailwind CSS for React Native) |
| API layer | tRPC v11 + TanStack Query v5 |
| Backend | Node.js, Express |
| Database | SQLite (`better-sqlite3`) + Drizzle ORM |
| Auth | Cookie sessions + bcryptjs + OAuth |
| AI | LLM API (floor plan generation) |
| Testing | Vitest |
