# House Plans Mobile App - Design Document

## Overview

A mobile app for selling house construction blueprints and drawings. Users can browse standard house plans, customize designs using AI, request modifications, and purchase through a secure checkout with PayPal integration.

---

## Screen List

1. **Auth Screens**
   - Login/Signup
   - Password Reset

2. **Main Navigation (Tab Bar)**
   - Home (Browse & Services)
   - Search/Browse
   - Cart
   - Orders
   - Profile

3. **Home Screen**
   - Hero banner
   - Three service cards: Standard Sets, Customized Design, Modification Service
   - Featured plans carousel

4. **Standard House Plans**
   - Grid of plan cards with thumbnails
   - Plan detail screen with full drawings (architecture, structural, electrical, plumbing)
   - Add to cart button

5. **Customized Design Flow**
   - Input form: customer requirements (rooms, size, budget, style)
   - LLM processing screen (loading state)
   - Generated floor plan preview
   - Customization options
   - Add to cart or request modifications

6. **Modification Service**
   - Upload existing drawings
   - Specify required changes
   - Submit request
   - Track modification status

7. **Shopping Cart**
   - List of items with prices
   - Quantity adjustment
   - Remove items
   - Checkout button

8. **Checkout**
   - Shipping/delivery info form
   - Order summary
   - PayPal payment integration
   - Confirmation screen

9. **Orders**
   - List of past orders
   - Order status tracking
   - Download links for purchased plans
   - Invoice viewing

10. **Profile**
    - User account info
    - Saved preferences
    - Download history
    - Settings

---

## Primary Content and Functionality

### Home Screen
- **Hero Section**: App tagline and call-to-action
- **Service Cards** (3 columns, tappable):
  - Standard House Drawing Sets
  - Customized Design (AI-powered)
  - Modification Service
- **Featured Plans**: Horizontal scrolling carousel of popular plans

### Standard House Plans Screen
- **Grid Layout**: 2-column grid of plan cards
- **Card Content**: Thumbnail image, plan name, price, rating
- **Detail Screen**: Full-screen view with:
  - Multiple drawing tabs (Architecture, Structural, Electrical, Plumbing)
  - High-resolution images
  - Description and specifications
  - Price and add-to-cart button

### Customized Design Flow
- **Input Form**:
  - Number of bedrooms/bathrooms
  - Total square footage
  - Style preference (modern, traditional, etc.)
  - Budget range
  - Special requirements (text input)
- **Processing**: Loading screen with progress indicator
- **Result**: Generated floor plan preview with:
  - Interactive floor plan visualization
  - Option to accept or modify
  - Add to cart or request further customization

### Modification Service
- **Upload Screen**: Select drawings from device or camera
- **Change Request Form**: Describe required modifications
- **Submit & Track**: View status of modification request
- **Download**: Access modified drawings when ready

### Cart & Checkout
- **Cart**: Swipeable items, quantity controls, price summary
- **Checkout**: Multi-step form (address, payment method)
- **Payment**: PayPal integration with secure tokenization
- **Confirmation**: Order number, download links, email confirmation

### Orders Screen
- **Order List**: Chronological list with status badges
- **Order Details**: Full invoice, download links, tracking info
- **Download**: Direct access to purchased plan files

---

## Key User Flows

### Flow 1: Purchase Standard Plan
1. User taps "Standard House Drawing Sets" on home
2. Browses grid of available plans
3. Taps a plan card → Detail screen with all drawings
4. Reviews drawings (swipes through tabs)
5. Taps "Add to Cart"
6. Navigates to Cart tab
7. Reviews order, taps "Checkout"
8. Enters shipping info
9. Selects PayPal payment
10. Completes payment
11. Receives confirmation with download link
12. Accesses "Orders" tab to download files

### Flow 2: Customized Design
1. User taps "Customized Design" on home
2. Fills out requirements form (rooms, size, style, budget)
3. Submits form → LLM processes request
4. Receives generated floor plan preview
5. Reviews preview, can request modifications
6. Accepts design → Added to cart
7. Proceeds to checkout (same as Flow 1, steps 7-12)

### Flow 3: Modification Service
1. User taps "Modification Service" on home
2. Uploads existing drawings (camera or file picker)
3. Describes required changes
4. Submits request
5. Receives request confirmation with tracking ID
6. Monitors status in "Orders" tab
7. Downloads modified drawings when ready

---

## Color Scheme

| Element | Color | Hex | Usage |
|---------|-------|-----|-------|
| Primary | Blueprint Blue | #0A5F7F | Buttons, accents, CTAs |
| Background | Off-White | #F8F9FA | Screen backgrounds |
| Surface | Light Gray | #FFFFFF | Cards, surfaces |
| Foreground | Dark Gray | #1A1A1A | Primary text |
| Muted | Medium Gray | #6B7280 | Secondary text |
| Border | Light Border | #E5E7EB | Dividers, borders |
| Success | Green | #10B981 | Success states, checkmarks |
| Warning | Amber | #F59E0B | Warnings, alerts |
| Error | Red | #EF4444 | Errors, destructive actions |

---

## Interaction Patterns

- **Buttons**: Tap feedback with scale animation (0.97x) + light haptic
- **Cards**: Opacity fade on tap
- **Lists**: Smooth scrolling with momentum
- **Forms**: Inline validation with error messages
- **Modals**: Slide up from bottom with backdrop
- **Transitions**: Subtle fade/slide between screens

---

## Technical Considerations

- **Image Handling**: Store high-resolution plan drawings in S3, lazy-load in tabs
- **LLM Integration**: Use server-side LLM to process customization requests
- **Payment**: Integrate PayPal SDK for secure transactions
- **File Downloads**: Implement background download manager for large PDFs
- **Offline Support**: Cache recently viewed plans locally
- **Performance**: Optimize image sizes, use FlatList for scrolling lists


**No, never include node_modules.**

The standard deployment workflow:

1. Push your code (without node_modules) to a Git repo or upload via SFTP/SSH
2. On the server, run:
   ```bash
   npm ci
   ```
   This installs dependencies from package-lock.json exactly as expected.

3. Then build/start:
   ```bash
   npm run build   # if there's a build step
   node server/_core/index.js   # or however the server starts
   ```

**Make sure node_modules is in .gitignore** (it almost certainly already is). Let me verify: 

Ran terminal command:  grep node_modules /Users/vzhang/Documents/house_plans_app/.gitignore 2>/dev/null || echo "NOT FOUND"

Good — it's already excluded.

**Hostinger-specific notes:**
- Hostinger's shared hosting runs Node.js via their control panel (Node.js App section). Set the startup file to the server entry point and it will run `npm install` automatically on deploy.
- If using Hostinger VPS, SSH in and run `npm install` + start the server manually (or use PM2 to keep it running: `pm2 start server/_core/index.js`).
- Upload only source files: your code, package-lock.json, package.json, assets, drizzle, local.db (your database), and any config files.

## Handling Secrets in Web Hosting

**Never put secrets in your code or zip file.** Here's the right approach:

### 1. Store secrets as Environment Variables on the server

SSH into your VPS and set them in a `.env` file that lives **only on the server**, never committed to git:

```bash
# On the server
cd /var/www/house_plans_app
nano .env
```

```env
PAYPAL_CLIENT_ID=your_id_here
PAYPAL_CLIENT_SECRET=your_secret_here
OPENAI_API_KEY=sk-...
```

Make it readable only by your user:
```bash
chmod 600 .env
```

### 2. Add `.env` to .gitignore locally

```
.env
.env*.local
```

This ensures secrets are **never zipped or pushed to git**.

### 3. Read secrets in your server code

Your app already uses `process.env.*` for this. In index.ts or wherever you call PayPal/LLM APIs:

```ts
const paypalSecret = process.env.PAYPAL_CLIENT_SECRET;
const llmKey = process.env.OPENAI_API_KEY;
```

### 4. Loading `.env` on startup

Install `dotenv`:
```bash
npm install dotenv
```

At the very top of your server entry point:
```ts
import "dotenv/config";
```

Or with PM2, pass the env file directly — no code change needed:
```bash
pm2 start server/_core/index.js --name house-plans --env production
```

Or use a PM2 ecosystem file:
```js
// ecosystem.config.js
module.exports = {
  apps: [{
    name: "house-plans",
    script: "server/_core/index.js",
    env_file: ".env"
  }]
}
```

---

### Summary

| Location | Contains | In Git/Zip? |
|---|---|---|
| `.env` on server | Real secrets | ❌ Never |
| constants in code | Variable names only (`process.env.X`) | ✅ Yes |
| .gitignore | `.env` entry | ✅ Yes |

The zip you upload contains **no secrets** — only the code that reads them from the environment at runtime.


