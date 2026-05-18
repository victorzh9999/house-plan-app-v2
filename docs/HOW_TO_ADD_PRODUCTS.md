# How to Add Standard House Drawing Sets

## 📁 Folder Structure for Products

### 1. **Product Images** → `assets/images/products/`
Store all house plan photos and thumbnails here:

```
assets/
└── images/
    └── products/              # CREATE THIS FOLDER
        ├── modern-villa/      # One folder per product
        │   ├── thumbnail.jpg  # Main image (shown in list)
        │   ├── front.jpg      # Additional photos
        │   ├── side.jpg
        │   └── interior.jpg
        ├── traditional-home/
        │   ├── thumbnail.jpg
        │   └── ...
        └── ...
```

### 2. **Drawing Files** → `assets/drawings/` or cloud storage
Store the actual blueprint PDFs/CAD files:

```
assets/
└── drawings/                  # CREATE THIS FOLDER
    ├── modern-villa/
    │   ├── architecture.pdf   # Architectural drawings
    │   ├── structural.pdf     # Structural plans
    │   ├── electrical.pdf     # Electrical plans
    │   └── plumbing.pdf       # Plumbing plans
    ├── traditional-home/
    │   └── ...
    └── ...
```

---

## 🗄️ Database Structure

Your products are stored in the **`products`** table with:
- `id` - Auto-generated
- `name` - "Modern Villa 3BR"
- `description` - Full description of the house plan
- `category` - "standard" (for standard plans)
- `price` - "49999.00"
- `imageUrl` - "/images/products/modern-villa/thumbnail.jpg"
- `specifications` - JSON with details (bedrooms, sqft, etc.)

Related **`drawings`** table stores the blueprint files:
- `productId` - Links to product
- `type` - "architecture" | "structural" | "electrical" | "plumbing"
- `fileUrl` - Path to the PDF file

---

## 📝 Step-by-Step: Add a New House Plan

### Option 1: Using Seed Script (Recommended for multiple products)

**1. Create the seed script** `scripts/add-products.ts`:

```typescript
import { getDb } from "../server/db";
import { products, drawings } from "../drizzle/schema";

async function seedProducts() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    return;
  }

  // Add products
  const newProducts = [
    {
      name: "Modern Villa 3BR",
      description: "A stunning 3-bedroom modern villa with open floor plan, large windows, and contemporary design. Perfect for families who love natural light and spacious living areas.",
      category: "standard" as const,
      price: "49999.00",
      imageUrl: "/images/products/modern-villa/thumbnail.jpg",
      specifications: {
        bedrooms: 3,
        bathrooms: 2.5,
        sqft: 2400,
        stories: 2,
        garage: 2,
        style: "Modern",
        features: ["Open floor plan", "Master suite", "Walk-in closets", "Covered patio"]
      }
    },
    {
      name: "Traditional Family Home 4BR",
      description: "Classic 4-bedroom family home with traditional charm, formal dining room, and cozy fireplace. Ideal for growing families.",
      category: "standard" as const,
      price: "39999.00",
      imageUrl: "/images/products/traditional-home/thumbnail.jpg",
      specifications: {
        bedrooms: 4,
        bathrooms: 3,
        sqft: 2800,
        stories: 2,
        garage: 2,
        style: "Traditional",
        features: ["Formal dining", "Fireplace", "Bonus room", "Front porch"]
      }
    }
  ];

  for (const product of newProducts) {
    const result = await db.insert(products).values(product);
    const productId = (result as any).insertId;
    
    console.log(`Created product: ${product.name} (ID: ${productId})`);

    // Add drawing files for this product
    const productDrawings = [
      { productId, type: "architecture" as const, fileUrl: `/drawings/${product.name.toLowerCase().replace(/\s+/g, '-')}/architecture.pdf` },
      { productId, type: "structural" as const, fileUrl: `/drawings/${product.name.toLowerCase().replace(/\s+/g, '-')}/structural.pdf` },
      { productId, type: "electrical" as const, fileUrl: `/drawings/${product.name.toLowerCase().replace(/\s+/g, '-')}/electrical.pdf` },
      { productId, type: "plumbing" as const, fileUrl: `/drawings/${product.name.toLowerCase().replace(/\s+/g, '-')}/plumbing.pdf` },
    ];

    await db.insert(drawings).values(productDrawings);
    console.log(`  Added ${productDrawings.length} drawings`);
  }

  console.log("✅ Products seeded successfully!");
}

seedProducts().catch(console.error);
```

**2. Run the seed script:**
```bash
npx tsx scripts/add-products.ts
```

---

### Option 2: Using API Endpoint (For admin panel)

**1. Add admin endpoint** in `server/routers.ts`:

```typescript
// Add this to your appRouter
admin: router({
  createProduct: protectedProcedure
    .input(z.object({
      name: z.string(),
      description: z.string(),
      category: z.enum(["standard", "customized", "modification"]),
      price: z.string(),
      imageUrl: z.string(),
      specifications: z.any(),
      drawings: z.array(z.object({
        type: z.enum(["architecture", "structural", "electrical", "plumbing"]),
        fileUrl: z.string()
      }))
    }))
    .mutation(async ({ input, ctx }) => {
      // Check if user is admin
      if (ctx.user.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      const productId = await db.createProduct({
        name: input.name,
        description: input.description,
        category: input.category,
        price: input.price,
        imageUrl: input.imageUrl,
        specifications: input.specifications
      });

      // Add drawings
      for (const drawing of input.drawings) {
        await db.createDrawing({
          productId,
          type: drawing.type,
          fileUrl: drawing.fileUrl
        });
      }

      return { productId, success: true };
    }),
}),
```

---

### Option 3: Direct Database Insert (Quick test)

**Run in terminal:**
```bash
npx tsx
```

Then paste:
```typescript
import { getDb } from "./server/db";
import { products, drawings } from "./drizzle/schema";

const db = await getDb();

// Insert product
const result = await db.insert(products).values({
  name: "Cozy Cottage 2BR",
  description: "Charming 2-bedroom cottage with rustic appeal",
  category: "standard",
  price: "29999.00",
  imageUrl: "/images/products/cozy-cottage/thumbnail.jpg",
  specifications: { bedrooms: 2, bathrooms: 1, sqft: 1200 }
});

const productId = result.insertId;

// Insert drawings
await db.insert(drawings).values([
  { productId, type: "architecture", fileUrl: "/drawings/cozy-cottage/architecture.pdf" },
  { productId, type: "structural", fileUrl: "/drawings/cozy-cottage/structural.pdf" }
]);

console.log("Product created:", productId);
```

---

## 🎨 How Products Display in the App

### Browse Page (`app/(tabs)/browse.tsx`)

Products automatically show up because the page queries:
```typescript
const { data: products } = trpc.products.list.useQuery();
// or for just standard plans:
const { data: products } = trpc.products.byCategory.useQuery({ category: "standard" });
```

### Product Card Shows:
- Thumbnail image (`imageUrl`)
- Name
- Price
- Category badge
- Specifications (bedrooms, bathrooms, sqft)

### Product Detail Page:
- All product images
- Full description
- Specifications
- Drawing files (tabs for each type)
- **Add to Cart button**

---

## 🛒 Add to Cart Flow

**1. User clicks "Add to Cart" button**

**2. Frontend calls:**
```typescript
const addToCart = trpc.cart.add.useMutation();

addToCart.mutate({
  productId: 123,
  quantity: 1
});
```

**3. Backend (already implemented in `server/routers.ts`):**
```typescript
cart: router({
  add: protectedProcedure
    .input(z.object({
      productId: z.number(),
      quantity: z.number().default(1),
    }))
    .mutation(({ input, ctx }) => db.addToCart(ctx.user.id, input.productId, input.quantity))
}),
```

**4. Database stores in `cartItems` table:**
- Links to user
- Links to product
- Quantity

**5. Cart page displays all items**

---

## 📤 File Upload (For Images & Drawings)

### For Static Files (Small projects):
1. Put files directly in `assets/` folders
2. Reference with relative paths: `/images/products/...`

### For Dynamic Uploads (Production):
Use the built-in storage system:

```typescript
// In server/storage.ts - already exists
import { uploadFile } from "./storage";

// Upload image
const imageUrl = await uploadFile(imageBuffer, "products/modern-villa.jpg");

// Upload drawing
const drawingUrl = await uploadFile(pdfBuffer, "drawings/modern-villa-arch.pdf");
```

---

## 🎯 Quick Start Checklist

- [ ] 1. Create folders:
  ```bash
  mkdir -p assets/images/products
  mkdir -p assets/drawings
  ```

- [ ] 2. Add your images:
  ```bash
  # Copy your house photos
  cp ~/my-photos/house1.jpg assets/images/products/modern-villa/thumbnail.jpg
  ```

- [ ] 3. Add your PDF drawings:
  ```bash
  cp ~/my-drawings/*.pdf assets/drawings/modern-villa/
  ```

- [ ] 4. Create seed script (see Option 1 above)

- [ ] 5. Run seed script:
  ```bash
  npx tsx scripts/add-products.ts
  ```

- [ ] 6. View in browser:
  - Go to http://localhost:8081
  - Navigate to Browse tab
  - See your products!

---

## 🔍 Verify Products Were Added

**Check database:**
```typescript
import { getDb } from "./server/db";
import { products } from "./drizzle/schema";

const db = await getDb();
const allProducts = await db.select().from(products);
console.log(allProducts);
```

**Or check in the app:**
1. Go to Browse tab
2. Should see all products
3. Click on one to see details
4. Click "Add to Cart"
5. Go to Cart tab to see it added

---

## 📋 Example Complete Product Entry

```typescript
{
  name: "Luxury Estate 5BR",
  description: "Magnificent 5-bedroom estate with premium finishes, gourmet kitchen, home theater, and resort-style backyard. Perfect for luxury living and entertaining.",
  category: "standard",
  price: "89999.00",
  imageUrl: "/images/products/luxury-estate/thumbnail.jpg",
  specifications: {
    bedrooms: 5,
    bathrooms: 4.5,
    sqft: 4500,
    stories: 2,
    garage: 3,
    style: "Luxury Modern",
    features: [
      "Gourmet kitchen",
      "Home theater",
      "Wine cellar",
      "Pool",
      "Outdoor kitchen",
      "Smart home ready"
    ],
    lotSize: "0.5 acre",
    exteriorMaterial: "Stone and stucco",
    roofType: "Tile"
  }
}
```

Each product can have 4 drawing files:
- Architecture
- Structural
- Electrical
- Plumbing

---

## 🎨 Image Specifications

**Thumbnail (required):**
- Size: 800x600px recommended
- Format: JPG or PNG
- Used in: Browse grid, cart, orders

**Additional Photos (optional):**
- Multiple angles
- Interior shots
- Exterior details
- Floor plan visualization

**Drawings:**
- Format: PDF (recommended) or DWG
- High resolution for printing
- Each discipline separate file
