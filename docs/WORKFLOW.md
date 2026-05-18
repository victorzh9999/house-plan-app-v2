# App Workflow

## Overview

This is a **House Plans e-commerce app** built with Expo (React Native) on the frontend and a tRPC/Express backend with a SQLite database. Users can browse house plans, customize designs with AI, place orders, and manage their account.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Expo (React Native) + expo-router |
| Styling | NativeWind (Tailwind CSS for RN) |
| Data fetching | tRPC + TanStack Query |
| Backend | Express + tRPC |
| Database | SQLite via `better-sqlite3` + Drizzle ORM |
| Auth | Cookie-based sessions + bcryptjs passwords + OAuth |
| AI | LLM API (floor plan generation) |
| Dev runner | `concurrently` (server + metro bundler together) |

---

## Running the App

```sh
# Install dependencies
npm install

# Start both backend server + Expo metro bundler
npm run dev
```

| Process | URL |
|---|---|
| Web app (Expo) | http://localhost:8081 |
| Backend API (tRPC) | http://localhost:3001/trpc |

> **Note:** Node.js must be installed. `npm` is installed via `npm install -g npm --prefix ~/.npm-global`.

---

## Authentication Flow

```
User visits app
      │
      ├── Has account? ──────────────────────────────┐
      │         No                                    │ Yes
      ▼                                               ▼
  Sign Up                                         Sign In
  (email + password)                        (email + password)
      │                                               │
      └───────────────────┬───────────────────────────┘
                          ▼
               Server hashes password (bcrypt)
               Sets session cookie (user ID)
                          │
                          ▼
               Cookie sent with every request
               Server resolves ctx.user from cookie
```

### Auth Endpoints (tRPC: `auth.*`)

| Endpoint | Access | Description |
|---|---|---|
| `auth.me` | Public | Returns current logged-in user from cookie |
| `auth.signup` | Public | Creates account, sets session cookie |
| `auth.signin` | Public | Verifies password, sets session cookie |
| `auth.logout` | Public | Clears session cookie |
| `auth.changePassword` | Protected | Verifies current password, sets new one |
| `auth.forgotPassword` | Public | Resets password by email (no email service) |

### Access Levels

| Level | Meaning |
|---|---|
| `publicProcedure` | Anyone, logged in or not |
| `protectedProcedure` | Must be logged in (has valid session cookie) |
| `adminProcedure` | Must be logged in + `role = "admin"` |

---

## Screen Map

```
app/
├── (tabs)/
│   ├── index.tsx         → Home – featured plans, quick navigation
│   ├── browse.tsx         → Browse all products by category
│   ├── cart.tsx           → Shopping cart
│   ├── orders.tsx         → Order history
│   ├── profile.tsx        → Account info, settings, logout
│   ├── customization.tsx  → AI floor plan generator
│   ├── modifications.tsx  → Modification request form
│   └── admin.tsx          → Admin panel (admin only)
│
├── auth/
│   ├── signin.tsx         → Sign in form
│   ├── signup.tsx         → Sign up form
│   ├── change-password.tsx→ Change password (logged in)
│   └── forgot-password.tsx→ Reset password by email
│
├── product/[id].tsx       → Product detail page
├── images/[productId].tsx → Product image gallery
├── order/[id].tsx         → Order detail page
├── checkout.tsx           → Checkout form + order placement
└── oauth/callback.tsx     → OAuth redirect handler
```

---

## Product Catalog Flow

```
Browse Tab
    │
    ├── Filter by category:
    │     standard | customized | modification
    │
    ▼
Product Card → tap → Product Detail [id]
    │
    ├── View images (gallery)
    ├── View drawings (architecture, structural, electrical, plumbing)
    ├── See price + description
    │
    └── Add to Cart ──────────────────────────────┐
                                                   ▼
                                             Cart Tab
                                                   │
                                                   ▼
                                            Checkout
                                                   │
                                    ┌──────────────┘
                                    │  Enter shipping address
                                    │  Choose payment method
                                    │
                                    ▼
                              Order Created
                                    │
                                    ▼
                           Orders Tab → Order Detail
```

### Product Categories

| Category | Description |
|---|---|
| `standard` | Ready-made house plans at a fixed price |
| `customized` | AI-generated floor plans based on requirements |
| `modification` | Requests to modify existing drawings |

---

## AI Customization Flow

```
Customization Tab (must be logged in)
    │
    ▼
Fill form:
  • Bedrooms / Bathrooms
  • Square footage
  • Style (modern, traditional, etc.)
  • Budget
  • Special requirements
    │
    ▼
Submit → creates CustomizationRequest (status: "pending")
    │
    ▼
Generate → sends prompt to LLM API
    │
    ▼
LLM returns JSON:
  {
    description: "...",
    rooms: [{ name, size, features }],
    highlights: [...]
  }
    │
    ▼
Saved to DB (status: "generated")
    │
    ▼
Result displayed in app
```

---

## Modification Request Flow

```
Modifications Tab (must be logged in)
    │
    ▼
Submit form:
  • Original drawing URL (optional)
  • Requirements / description
    │
    ▼
ModificationRequest created (status: "pending")
    │
    ▼
Admin reviews request in Admin Panel
    │
    ▼
Status updated → user notified
```

---

## Order Flow

```
cart.add       → adds item to cartItems table
cart.list      → fetches all cart items for user
cart.remove    → removes single item
cart.clear     → empties cart

orders.create  → converts cart → order + orderItems
               → clears cart after order created
orders.list    → user's order history
orders.detail  → full order with line items
```

### Order Statuses

| Status | Meaning |
|---|---|
| `pending` | Just placed, awaiting processing |
| `processing` | Being prepared |
| `completed` | Fulfilled |
| `cancelled` | Cancelled |

---

## Admin Panel Flow

Access: must be logged in with `role = "admin"`.

```
Admin Tab
    │
    ├── Users
    │     ├── View all users
    │     ├── Block / Unblock user
    │     └── Delete user
    │
    └── Products
          ├── Create product (name, price, category, description)
          ├── Edit product details
          ├── Upload / manage product images (max 10 images + 1 video)
          ├── Mark featured
          └── Delete product
```

---

## Database Schema

```
users            ← accounts (email/password or OAuth)
products         ← house plan listings
drawings         ← PDF/file attachments per product (arch, structural, etc.)
productImages    ← multiple images per product (ordered, with main flag)
cartItems        ← per-user shopping cart
orders           ← placed orders
orderItems       ← line items per order (product + quantity + price)
customizationRequests  ← AI floor plan requests
modificationRequests   ← drawing modification requests
```

Database file: `local.db` (SQLite, in project root)

---

## Password Management

| Scenario | How |
|---|---|
| Forgot password (not logged in) | Profile → Forgot Password → enter email → set new password |
| Change password (logged in) | Profile → Settings → Change Password → enter current + new |
| Admin resets any user | Run terminal script with `better-sqlite3` + `bcryptjs` |
| OAuth users | No password — managed by OAuth provider |

---

## File Structure Reference

```
house_plans_app/
│
├── app/                     ← Expo screens (expo-router file-based routing)
│   ├── (tabs)/              ← Bottom tab screens
│   ├── auth/                ← signin, signup, change-password, forgot-password
│   ├── product/[id].tsx
│   ├── order/[id].tsx
│   ├── images/[productId].tsx
│   ├── checkout.tsx
│   └── oauth/callback.tsx
│
├── server/                  ← Node.js / Express backend
│   ├── db.ts                ← All database query functions
│   ├── routers.ts           ← All tRPC API routes
│   ├── storage.ts           ← S3 file storage helpers
│   └── _core/               ← Framework internals (Express, tRPC, LLM, OAuth)
│       ├── index.ts         ← Express app entry, mounts tRPC
│       ├── context.ts       ← Reads session cookie → resolves ctx.user
│       ├── env.ts           ← Environment variables
│       ├── llm.ts           ← LLM API wrapper
│       └── trpc.ts          ← tRPC base procedures (public / protected / admin)
│
├── drizzle/                 ← Database layer
│   ├── schema.ts            ← Table definitions + TypeScript types
│   ├── relations.ts         ← Drizzle ORM relations
│   ├── *.sql                ← Migration files
│   └── meta/                ← Migration metadata snapshots
│
├── components/              ← Reusable React Native UI components
│   └── ui/                  ← Low-level primitives
│
├── hooks/                   ← useAuth, useColors, useColorScheme
│
├── lib/                     ← Frontend utilities
│   ├── trpc.ts              ← tRPC client setup
│   ├── theme-provider.tsx
│   ├── utils.ts
│   └── assets.ts
│
├── constants/               ← Theme tokens + app-wide constants
│
├── shared/                  ← Shared between frontend + backend
│   ├── types.ts
│   └── const.ts             ← Cookie name, etc.
│
├── assets/                  ← Static assets (images, drawings)
│
├── scripts/                 ← Utility/dev scripts
│   ├── seed-products.ts
│   ├── make-admin.ts
│   ├── check-images.mjs
│   └── generate_qr.mjs
│
├── tests/                   ← Vitest test files
│
├── docs/                    ← All project documentation (this folder)
│
└── README.md                ← Project overview + quick start
```

---

## Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL=./local.db          # Path to SQLite file
JWT_SECRET=your-secret-here      # Session cookie signing secret
OAUTH_SERVER_URL=                # OAuth provider URL (optional)
OWNER_OPEN_ID=                   # Owner's OAuth openId (optional)
BUILT_IN_FORGE_API_URL=          # LLM API URL
BUILT_IN_FORGE_API_KEY=          # LLM API key
```
