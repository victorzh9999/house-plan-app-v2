import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { productImages, products } from "./drizzle/schema.ts";
import { eq } from "drizzle-orm";

const sqlite = new Database("./local.db");
const db = drizzle(sqlite);

// Check cozy-cottage product
const cozyCottage = await db.select().from(products).where(eq(products.name, "Cozy Cottage 2BR"));
console.log("Cozy Cottage product:", cozyCottage);

if (cozyCottage.length > 0) {
  const images = await db.select().from(productImages).where(eq(productImages.productId, cozyCottage[0].id));
  console.log("\nImages for Cozy Cottage:", images);
}

sqlite.close();
