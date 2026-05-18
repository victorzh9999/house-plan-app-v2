import { getDb } from "../server/db";
import { products, drawings } from "../drizzle/schema";

const SAMPLE_PRODUCTS = [
  {
    name: "Modern 3-Bedroom Home",
    description: "Contemporary design with open floor plan, perfect for families",
    category: "standard" as const,
    price: "299.99",
    imageUrl: "https://images.unsplash.com/photo-1570129477492-45a003537e1f?w=400",
    specifications: {
      bedrooms: 3,
      bathrooms: 2,
      squareFootage: 1800,
      style: "Modern",
      features: ["Open floor plan", "Energy efficient", "Large windows"],
    },
  },
  {
    name: "Traditional 4-Bedroom Estate",
    description: "Classic design with formal dining and large master suite",
    category: "standard" as const,
    price: "399.99",
    imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400",
    specifications: {
      bedrooms: 4,
      bathrooms: 3,
      squareFootage: 2500,
      style: "Traditional",
      features: ["Formal dining", "Large master suite", "Separate office"],
    },
  },
  {
    name: "Compact 2-Bedroom Starter",
    description: "Perfect for first-time homebuyers, efficient layout",
    category: "standard" as const,
    price: "199.99",
    imageUrl: "https://images.unsplash.com/photo-1572120471610-3d4e67f11e10?w=400",
    specifications: {
      bedrooms: 2,
      bathrooms: 1,
      squareFootage: 1000,
      style: "Contemporary",
      features: ["Efficient layout", "Low maintenance", "Affordable"],
    },
  },
  {
    name: "Luxury 5-Bedroom Mansion",
    description: "Premium design with high-end finishes and smart home features",
    category: "standard" as const,
    price: "599.99",
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400",
    specifications: {
      bedrooms: 5,
      bathrooms: 4,
      squareFootage: 4000,
      style: "Luxury",
      features: ["Smart home ready", "Home theater", "Wine cellar", "Pool house"],
    },
  },
  {
    name: "Customized Design Service",
    description: "AI-powered custom house design based on your requirements",
    category: "customized" as const,
    price: "499.99",
    imageUrl: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400",
    specifications: {
      service: "Custom design",
      includes: ["Requirements consultation", "AI floor plan generation", "Multiple revisions"],
    },
  },
  {
    name: "Drawing Modification Service",
    description: "Professional modification of existing house plans",
    category: "modification" as const,
    price: "249.99",
    imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400",
    specifications: {
      service: "Modification",
      includes: ["Drawing analysis", "Custom modifications", "Updated drawings"],
    },
  },
];

const SAMPLE_DRAWINGS = [
  { type: "architecture" as const, fileUrl: "https://via.placeholder.com/600x800?text=Architecture" },
  { type: "structural" as const, fileUrl: "https://via.placeholder.com/600x800?text=Structural" },
  { type: "electrical" as const, fileUrl: "https://via.placeholder.com/600x800?text=Electrical" },
  { type: "plumbing" as const, fileUrl: "https://via.placeholder.com/600x800?text=Plumbing" },
];

async function seedData() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    return;
  }

  try {
    console.log("Seeding sample products...");
    
    for (const product of SAMPLE_PRODUCTS) {
      const result = await db.insert(products).values({
        ...product,
        specifications: JSON.stringify(product.specifications),
      } as any);

      const productId = (result as any).insertId;
      
      // Add drawings for standard products
      if (product.category === "standard") {
        for (const drawing of SAMPLE_DRAWINGS) {
          await db.insert(drawings).values({
            productId,
            ...drawing,
          } as any);
        }
      }
      
      console.log(`✓ Created product: ${product.name}`);
    }

    console.log("✓ Seed data completed successfully!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

seedData();
