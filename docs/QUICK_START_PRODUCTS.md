# Quick Start: Add Your House Plans

## ✅ Folders Created!

Your project now has this structure:
```
assets/
├── images/products/
│   ├── modern-villa/
│   ├── traditional-home/
│   ├── cozy-cottage/
│   ├── luxury-estate/
│   └── ranch-style/
└── drawings/
    ├── modern-villa/
    ├── traditional-home/
    ├── cozy-cottage/
    ├── luxury-estate/
    └── ranch-style/
```

## 🚀 How to Add Your Products (3 Steps)

### Step 1: Add Your Files

**For each house plan, add:**

**Images** (at minimum, add a thumbnail):
```bash
# Example:
cp ~/my-photos/house1.jpg assets/images/products/modern-villa/thumbnail.jpg
```

**Drawings** (PDFs):
```bash
# Example:
cp ~/my-drawings/architectural.pdf assets/drawings/modern-villa/architecture.pdf
cp ~/my-drawings/structural.pdf assets/drawings/modern-villa/structural.pdf
cp ~/my-drawings/electrical.pdf assets/drawings/modern-villa/electrical.pdf
cp ~/my-drawings/plumbing.pdf assets/drawings/modern-villa/plumbing.pdf
```

### Step 2: Customize Products (Optional)

Edit `scripts/seed-products.ts` to match your actual house plans:
- Change names, descriptions, prices
- Update specifications (bedrooms, sqft, etc.)
- Adjust image/drawing file paths
- Add or remove products

### Step 3: Run the Seed Script

```bash
npx tsx scripts/seed-products.ts
```

This will:
- ✅ Add all products to the database
- ✅ Link drawing files to each product
- ✅ Show success confirmation

## 🎯 Test It Out

1. **Start the app** (if not already running):
   ```bash
   npm run dev
   ```

2. **Open browser**: http://localhost:8081

3. **Navigate to Browse tab** → See your products!

4. **Click on a product** → View details and drawings

5. **Click "Add to Cart"** → Test shopping functionality

## 📝 Sample Products Included

The seed script includes 5 ready-to-use house plans:

1. **Modern Villa 3BR** - $49,999
2. **Traditional Family Home 4BR** - $39,999
3. **Cozy Cottage 2BR** - $29,999
4. **Luxury Estate 5BR** - $89,999
5. **Ranch Style 3BR** - $44,999

Each has:
- Name and description
- Price
- Specifications (bedrooms, bathrooms, sqft, etc.)
- 4 drawing files (architecture, structural, electrical, plumbing)

## 🖼️ Image Requirements

**Thumbnail images:**
- Size: 800x600px (recommended)
- Format: JPG or PNG
- File name: `thumbnail.jpg`

**Drawing files:**
- Format: PDF (recommended)
- Names: `architecture.pdf`, `structural.pdf`, `electrical.pdf`, `plumbing.pdf`

## ⚠️ Important Notes

- Images are **optional** during testing - the app will work without them
- You can add images later and the database entries stay the same
- Each product can have multiple photos (not just thumbnail)
- Drawing files can be added/updated anytime

## 🛠️ Modify Products Later

### Add more products:
1. Edit `scripts/seed-products.ts`
2. Add new product objects to the array
3. Run: `npx tsx scripts/seed-products.ts`

### Update existing products:
Use the database directly or create an admin panel (future feature)

## 📚 More Help

- **Full guide**: See `HOW_TO_ADD_PRODUCTS.md`
- **App structure**: See `help.md`
- **Database schema**: See `drizzle/schema.ts`

## 🎨 Customization Tips

### Specifications JSON can include anything:
```javascript
specifications: {
  bedrooms: 3,
  bathrooms: 2.5,
  sqft: 2400,
  // Add custom fields:
  poolIncluded: true,
  fenceType: "Wood privacy",
  roofMaterial: "Architectural shingles",
  foundationType: "Slab",
  hvacType: "Central AC",
  // Anything you want!
}
```

### Multiple photos:
Currently the schema supports one `imageUrl`, but you can:
1. Store additional photos in specifications JSON
2. Or add an `images` table for multiple photos per product

## 🐛 Troubleshooting

**"Database not available"**
- Make sure `DATABASE_URL` is set in your environment
- Check if dev server is running

**"Module not found"**
```bash
npm install
```

**Want to reset and start over?**
```bash
# Clear products from database (create this script if needed)
# Or manually delete via database tool
```

## ✨ You're All Set!

Run the seed script and your house plans marketplace is ready to go! 🎉
