# House Plans App - Developer Guide

## 📱 What This App Does
This is a **house construction blueprints marketplace** where users can:
- Browse standard house plans
- Get AI-customized designs
- Request modifications to existing drawings
- Purchase and download blueprints

Think of it like an e-commerce site, but for architectural drawings instead of physical products.

---

## 🏗️ Technology Stack (Python equivalent comparison)

| Component | Technology | Python Equivalent |
|-----------|------------|-------------------|
| **Frontend** | React Native (TypeScript) | Streamlit / Flask templates |
| **Backend** | Node.js + tRPC | FastAPI / Flask |
| **Database** | Drizzle ORM + SQLite | SQLAlchemy + PostgreSQL |
| **API Type** | tRPC (type-safe RPC) | REST API or GraphQL |
| **Routing** | Expo Router (file-based) | Flask routes / FastAPI routers |

---

## 📂 Project Structure Explained

### **Frontend (Client-Side)**

```
app/                          # Like Flask's "templates" folder
├── _layout.tsx              # Root layout wrapper (similar to base.html)
├── (tabs)/                  # Main navigation screens
│   ├── index.tsx           # Home page (/)
│   ├── browse.tsx          # Browse plans (/browse)
│   ├── cart.tsx            # Shopping cart (/cart)
│   ├── customization.tsx   # AI customization (/customization)
│   ├── modifications.tsx   # Modification requests (/modifications)
│   ├── orders.tsx          # Order history (/orders)
│   └── profile.tsx         # User profile (/profile)
└── oauth/
    └── callback.tsx        # OAuth login redirect handler
```

**Key Concept**: Each `.tsx` file is both a **route** AND a **page component**
- `index.tsx` → Homepage at `/`
- `cart.tsx` → Cart page at `/cart`
- Similar to Flask's `@app.route('/cart')` but automatic!

### **Backend (Server-Side)**

```
server/
├── routers.ts              # API endpoints (like Flask's @app.route)
├── db.ts                   # Database queries (like SQLAlchemy models)
├── storage.ts              # File upload handling
└── _core/
    ├── llm.ts             # AI/LLM integration
    ├── auth.ts            # User authentication
    └── trpc.ts            # API setup (like creating Flask app)
```

**Key File: `server/routers.ts`**
This defines all your API endpoints:

```typescript
export const appRouter = router({
  products: router({
    list: publicProcedure.query(() => db.getAllProducts()),
    detail: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => db.getProductById(input.id)),
  }),
  cart: router({
    add: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(({ input, ctx }) => db.addToCart(ctx.user.id, input.productId)),
  }),
});
```

**Python Equivalent:**
```python
@app.route('/api/products')
def get_products():
    return db.get_all_products()

@app.route('/api/products/<int:id>')
def get_product(id):
    return db.get_product_by_id(id)

@app.route('/api/cart/add', methods=['POST'])
@login_required
def add_to_cart():
    product_id = request.json['productId']
    return db.add_to_cart(current_user.id, product_id)
```

### **Database Layer**

```
drizzle/
├── schema.ts              # Database tables (like SQLAlchemy models)
└── migrations/            # Database version control
```

**Example Schema:**
```typescript
export const products = sqliteTable('products', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  price: real('price').notNull(),
  category: text('category').notNull(),
});
```

**Python Equivalent:**
```python
class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String, nullable=False)
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String, nullable=False)
```

### **Shared Code**

```
components/                # Reusable UI components (like Jinja macros)
├── ui/                   # Basic building blocks (buttons, inputs)
└── screen-container.tsx  # Page wrapper component

hooks/                    # Reusable logic (similar to Python decorators/helpers)
├── use-auth.ts          # Authentication hook
└── use-colors.ts        # Theme/styling hook

lib/                      # Utility functions
├── trpc.ts              # API client setup
└── utils.ts             # Helper functions
```

---

## 🔄 How Data Flows (Request/Response Cycle)

### Example: Viewing a Product

**1. User clicks on a house plan card**

**2. Frontend (`app/(tabs)/browse.tsx`):**
```typescript
const { data: product } = trpc.products.detail.useQuery({ id: 123 });
```
This is like making a `fetch()` call to `/api/products/123`

**3. Backend (`server/routers.ts`):**
```typescript
detail: publicProcedure
  .input(z.object({ id: z.number() }))
  .query(({ input }) => db.getProductById(input.id))
```
Receives the request and calls the database

**4. Database (`server/db.ts`):**
```typescript
export function getProductById(id: number) {
  return db.select().from(products).where(eq(products.id, id)).get();
}
```
Fetches from SQLite database

**5. Response flows back:**
```
Database → Backend → Frontend → Display on screen
```

---

## 🎨 How to Add a New Feature

### Example: Add a "Favorites" feature

**Step 1: Add database table** (`drizzle/schema.ts`)
```typescript
export const favorites = sqliteTable('favorites', {
  id: integer('id').primaryKey(),
  userId: integer('user_id').notNull(),
  productId: integer('product_id').notNull(),
});
```

**Step 2: Add database functions** (`server/db.ts`)
```typescript
export function addFavorite(userId: number, productId: number) {
  return db.insert(favorites).values({ userId, productId });
}

export function getFavorites(userId: number) {
  return db.select().from(favorites).where(eq(favorites.userId, userId));
}
```

**Step 3: Add API endpoint** (`server/routers.ts`)
```typescript
favorites: router({
  add: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .mutation(({ input, ctx }) => db.addFavorite(ctx.user.id, input.productId)),
  
  list: protectedProcedure
    .query(({ ctx }) => db.getFavorites(ctx.user.id)),
}),
```

**Step 4: Create frontend screen** (`app/(tabs)/favorites.tsx`)
```typescript
export default function FavoritesScreen() {
  const { data: favorites } = trpc.favorites.list.useQuery();
  
  return (
    <View>
      {favorites?.map(fav => (
        <Text key={fav.id}>{fav.productId}</Text>
      ))}
    </View>
  );
}
```

**Step 5: Add to navigation** (`app/(tabs)/_layout.tsx`)
Add a new tab for favorites

---

## 🚀 Common Tasks

### Start the app
```bash
npm run dev
```
Runs both:
- Backend server (port 3001)
- Frontend web app (port 8081)

### View the website
Open: http://localhost:8081

### Check database
```bash
npm run db:push    # Apply schema changes
```

### Run tests
```bash
npm test
```

### Format code
```bash
npm run format
```

---

## 🔑 Key Concepts for Python Developers

### 1. **TypeScript = Python with types**
```typescript
// TypeScript
function addToCart(productId: number): Promise<Cart> {
  return db.insert(cart).values({ productId });
}
```
```python
# Python equivalent
def add_to_cart(product_id: int) -> Cart:
    return db.insert(cart, product_id=product_id)
```

### 2. **tRPC = Type-safe API**
Instead of writing:
```python
@app.route('/api/products/<int:id>')
```

You write:
```typescript
products: router({
  detail: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(({ input }) => ...)
})
```

The frontend **automatically knows** the types!

### 3. **Components = Templates**
React components are like reusable HTML templates:

```typescript
<ProductCard 
  name="Modern House"
  price={50000}
  image="/house.jpg"
/>
```

Similar to Jinja2:
```html
{% include 'product_card.html' with name="Modern House" price=50000 %}
```

### 4. **File-based routing**
- `app/index.tsx` → `/`
- `app/cart.tsx` → `/cart`
- `app/products/[id].tsx` → `/products/123`

Like Flask's auto-routing or FastAPI's automatic docs!

---

## 📝 Current App Structure

### Main Screens
1. **Home** (`index.tsx`) - Landing page with services
2. **Browse** (`browse.tsx`) - All house plans
3. **Cart** (`cart.tsx`) - Shopping cart
4. **Customization** (`customization.tsx`) - AI design tool
5. **Modifications** (`modifications.tsx`) - Request changes
6. **Orders** (`orders.tsx`) - Purchase history
7. **Profile** (`profile.tsx`) - User account

### API Endpoints
- `trpc.products.list` - Get all products
- `trpc.products.detail` - Get single product
- `trpc.cart.add` - Add to cart
- `trpc.cart.list` - View cart
- `trpc.orders.create` - Checkout
- `trpc.customization.generate` - AI design

---

## 🐛 Troubleshooting

### "Port already in use"
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Kill process on port 8081
lsof -ti:8081 | xargs kill -9
```

### "Module not found"
```bash
npm install
```

### Database issues
```bash
npm run db:push
```

### Clear cache
```bash
rm -rf node_modules
npm install
```

---

## 📚 Learn More

- **React Native Docs**: https://reactnative.dev
- **Expo Docs**: https://docs.expo.dev
- **tRPC Docs**: https://trpc.io
- **Drizzle ORM**: https://orm.drizzle.team

**Similar Python frameworks:**
- tRPC ≈ FastAPI with Pydantic
- Expo Router ≈ Flask with blueprints
- Drizzle ORM ≈ SQLAlchemy
- React Native ≈ Kivy/BeeWare (but for mobile)

🚀 How to Add Products:
Quick Method - Create folders and run this:
I've created HOW_TO_ADD_PRODUCTS.md with complete details including:

✅ Where to put images and drawings
✅ Database structure explanation
✅ 3 methods to add products (seed script, API, direct)
✅ How "Add to Cart" works automatically
✅ Complete working examples
✅ Step-by-step checklist
The system is already built - you just need to:

Put files in the right folders
Add product entries to database
Everything else (browse, add to cart, checkout) works automatically!
