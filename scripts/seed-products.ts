/**
 * Seed Script: Add Standard House Plans to Database
 * 
 * This script populates the database with sample house plans and their drawings.
 * 
 * Usage:
 *   pnpm tsx scripts/seed-products.ts
 * 
 * Before running:
 * 1. Make sure folders exist:
 *    - assets/images/products/
 *    - assets/drawings/
 * 2. Add your images and PDF files to those folders
 * 3. Update the image/drawing paths below to match your files
 * 
 * Note: Images are served from the Express server at http://localhost:3000/assets/
 */

import { getDb } from "../server/db";
import { products, drawings, productImages } from "../drizzle/schema";

// Base URL for local assets - served by Express server
const ASSET_BASE_URL = "http://localhost:3000/assets";

// Sample product data - CUSTOMIZE THIS with your actual house plans
const sampleProducts = [
  {
    name: "Modern Villa 3BR",
    description: "A stunning 3-bedroom modern villa featuring an open floor plan, floor-to-ceiling windows, and contemporary design. Perfect for families who appreciate natural light and spacious living areas. Includes a gourmet kitchen, master suite with walk-in closet, and covered outdoor patio.",
    category: "standard" as const,
    price: "49999.00",
    imageUrl: `${ASSET_BASE_URL}/images/products/modern-villa/thumbnail.jpg`,
    specifications: {
      bedrooms: 3,
      bathrooms: 2.5,
      sqft: 2400,
      stories: 2,
      garage: 2,
      style: "Modern Contemporary",
      lotSize: "50' x 100'",
      features: [
        "Open floor plan",
        "Master suite with ensuite",
        "Walk-in closets",
        "Covered patio",
        "Two-car garage",
        "Energy efficient windows",
        "Smart home ready"
      ],
      dimensions: {
        width: 50,
        depth: 60,
        height: 28
      }
    },
    drawings: [
      { type: "architecture" as const, fileUrl: `${ASSET_BASE_URL}/drawings/modern-villa/architecture.pdf` },
      { type: "structural" as const, fileUrl: `${ASSET_BASE_URL}/drawings/modern-villa/structural.pdf` },
      { type: "electrical" as const, fileUrl: `${ASSET_BASE_URL}/drawings/modern-villa/electrical.pdf` },
      { type: "plumbing" as const, fileUrl: `${ASSET_BASE_URL}/drawings/modern-villa/plumbing.pdf` }
    ]
  },
  {
    name: "Traditional Family Home 4BR",
    description: "Classic 4-bedroom family home with timeless traditional charm. Features include a formal dining room, cozy brick fireplace, wraparound front porch, and spacious backyard. Ideal for growing families seeking comfort and elegance.",
    category: "standard" as const,
    price: "39999.00",
    imageUrl: `${ASSET_BASE_URL}/images/products/traditional-home/thumbnail.jpg`,
    specifications: {
      bedrooms: 4,
      bathrooms: 3,
      sqft: 2800,
      stories: 2,
      garage: 2,
      style: "Traditional",
      lotSize: "60' x 110'",
      features: [
        "Formal dining room",
        "Brick fireplace",
        "Front porch",
        "Bonus room",
        "Laundry room",
        "Mudroom",
        "Large backyard"
      ],
      dimensions: {
        width: 60,
        depth: 55,
        height: 32
      }
    },
    drawings: [
      { type: "architecture" as const, fileUrl: `${ASSET_BASE_URL}/drawings/traditional-home/architecture.pdf` },
      { type: "structural" as const, fileUrl: `${ASSET_BASE_URL}/drawings/traditional-home/structural.pdf` },
      { type: "electrical" as const, fileUrl: `${ASSET_BASE_URL}/drawings/traditional-home/electrical.pdf` },
      { type: "plumbing" as const, fileUrl: `${ASSET_BASE_URL}/drawings/traditional-home/plumbing.pdf` }
    ]
  },
  {
    name: "Cozy Cottage 2BR",
    description: "Charming 2-bedroom cottage perfect for first-time homeowners, vacation homes, or downsizing. Features an efficient layout with rustic appeal, covered front porch, and all the essentials in a compact footprint.",
    category: "standard" as const,
    price: "29999.00",
    imageUrl: `${ASSET_BASE_URL}/images/products/cozy-cottage/image029.png`,
    specifications: {
      bedrooms: 2,
      bathrooms: 1.5,
      sqft: 1200,
      stories: 1,
      garage: 1,
      style: "Cottage/Rustic",
      lotSize: "40' x 80'",
      features: [
        "Front porch",
        "Open kitchen/living",
        "Vaulted ceilings",
        "Efficient layout",
        "Single-car garage",
        "Low maintenance"
      ],
      dimensions: {
        width: 40,
        depth: 45,
        height: 22
      }
    },
    images: [
      { imageUrl: `${ASSET_BASE_URL}/images/products/cozy-cottage/image029.png`, isMain: true, order: 0 },
      { imageUrl: `${ASSET_BASE_URL}/images/products/cozy-cottage/image030.png`, isMain: false, order: 1 }
    ],
    drawings: [
      { type: "architecture" as const, fileUrl: `${ASSET_BASE_URL}/drawings/cozy-cottage/architecture.pdf` },
      { type: "structural" as const, fileUrl: `${ASSET_BASE_URL}/drawings/cozy-cottage/structural.pdf` },
      { type: "electrical" as const, fileUrl: `${ASSET_BASE_URL}/drawings/cozy-cottage/electrical.pdf` },
      { type: "plumbing" as const, fileUrl: `${ASSET_BASE_URL}/drawings/cozy-cottage/plumbing.pdf` }
    ]
  },
  {
    name: "Luxury Estate 5BR",
    description: "Magnificent 5-bedroom luxury estate featuring premium finishes throughout. Highlights include gourmet chef's kitchen with butler's pantry, home theater, wine cellar, resort-style pool, and three-car garage. Perfect for luxury living and grand entertaining.",
    category: "standard" as const,
    price: "89999.00",
    imageUrl: `${ASSET_BASE_URL}/images/products/luxury-estate/thumbnail.jpg`,
    specifications: {
      bedrooms: 5,
      bathrooms: 4.5,
      sqft: 4500,
      stories: 2,
      garage: 3,
      style: "Luxury Modern",
      lotSize: "0.5 acre",
      features: [
        "Gourmet chef's kitchen",
        "Home theater",
        "Wine cellar",
        "Pool and spa",
        "Outdoor kitchen",
        "Smart home system",
        "Butler's pantry",
        "Fitness room",
        "Master balcony"
      ],
      dimensions: {
        width: 80,
        depth: 75,
        height: 35
      }
    },
    drawings: [
      { type: "architecture" as const, fileUrl: `${ASSET_BASE_URL}/drawings/luxury-estate/architecture.pdf` },
      { type: "structural" as const, fileUrl: `${ASSET_BASE_URL}/drawings/luxury-estate/structural.pdf` },
      { type: "electrical" as const, fileUrl: `${ASSET_BASE_URL}/drawings/luxury-estate/electrical.pdf` },
      { type: "plumbing" as const, fileUrl: `${ASSET_BASE_URL}/drawings/luxury-estate/plumbing.pdf` }
    ]
  },
  {
    name: "Ranch Style 3BR",
    description: "Single-story ranch home with an open concept design, perfect for accessibility and aging in place. Features split-bedroom layout, spacious great room, covered patio, and attached two-car garage. No stairs make this ideal for all life stages.",
    category: "standard" as const,
    price: "44999.00",
    imageUrl: `${ASSET_BASE_URL}/images/products/ranch-style/thumbnail.jpg`,
    specifications: {
      bedrooms: 3,
      bathrooms: 2,
      sqft: 1900,
      stories: 1,
      garage: 2,
      style: "Ranch",
      lotSize: "55' x 95'",
      features: [
        "Single story",
        "Split bedroom layout",
        "Open concept",
        "Covered patio",
        "Great room",
        "Accessible design",
        "Laundry room"
      ],
      dimensions: {
        width: 55,
        depth: 50,
        height: 18
      }
    },
    drawings: [
      { type: "architecture" as const, fileUrl: `${ASSET_BASE_URL}/drawings/ranch-style/architecture.pdf` },
      { type: "structural" as const, fileUrl: `${ASSET_BASE_URL}/drawings/ranch-style/structural.pdf` },
      { type: "electrical" as const, fileUrl: `${ASSET_BASE_URL}/drawings/ranch-style/electrical.pdf` },
      { type: "plumbing" as const, fileUrl: `${ASSET_BASE_URL}/drawings/ranch-style/plumbing.pdf` }
    ]
  }
];

async function seedProducts() {
  console.log("🌱 Starting product seeding...\n");

  const db = await getDb();
  if (!db) {
    console.error("❌ Error: Database not available. Check your DATABASE_URL environment variable.");
    process.exit(1);
  }

  let successCount = 0;
  let errorCount = 0;

  for (const productData of sampleProducts) {
    try {
      // Extract drawings and images before inserting product
      const { drawings: productDrawings, images: productImagesData, ...productInfo } = productData as any;

      // Insert product
      const result = await db.insert(products).values(productInfo).returning({ id: products.id });
      const productId = result[0].id;

      console.log(`✅ Created: ${productData.name}`);
      console.log(`   ID: ${productId}`);
      console.log(`   Price: $${productData.price}`);
      console.log(`   Category: ${productData.category}`);

      // Insert drawings for this product
      const drawingsWithProductId = productDrawings.map((drawing: any) => ({
        ...drawing,
        productId
      }));

      // Insert drawings for this product
      await db.insert(drawings).values(drawingsWithProductId);
      console.log(`   📄 Added ${productDrawings.length} drawing files`);

      // Insert images for this product (if any)
      if (productImagesData && productImagesData.length > 0) {
        const imagesWithProductId = productImagesData.map((image: any) => ({
          ...image,
          productId
        }));

        await db.insert(productImages).values(imagesWithProductId);
        console.log(`   🖼️  Added ${productImagesData.length} images`);
      }
      console.log("");

      successCount++;
    } catch (error) {
      console.error(`❌ Error creating ${productData.name}:`, error);
      errorCount++;
    }
  }

  console.log("\n" + "=".repeat(50));
  console.log(`✅ Successfully created: ${successCount} products`);
  if (errorCount > 0) {
    console.log(`❌ Failed: ${errorCount} products`);
  }
  console.log("=".repeat(50));

  console.log("\n📋 Next Steps:");
  console.log("1. Start the dev server: pnpm dev");
  console.log("2. Open http://localhost:8081");
  console.log("3. Go to Browse tab to see your products");
  console.log("4. Click on a product to see details");
  console.log("5. Test the 'Add to Cart' functionality\n");

  process.exit(0);
}

// Run the seed function
seedProducts().catch((error) => {
  console.error("❌ Fatal error during seeding:", error);
  process.exit(1);
});
