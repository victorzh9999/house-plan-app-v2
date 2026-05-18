import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { InsertUser, users, products, drawings, productImages, cartItems, orders, orderItems, modificationRequests, customizationRequests, Product, Drawing, ProductImage, CartItem, Order, OrderItem, ModificationRequest, CustomizationRequest, InsertProduct, InsertDrawing, InsertProductImage, InsertCartItem, InsertOrder, InsertOrderItem, InsertModificationRequest, InsertCustomizationRequest } from "../drizzle/schema";
import { ENV } from "./_core/env";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import * as fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db) {
    try {
      const dbPath = process.env.DATABASE_URL || join(__dirname, "../local.db");
      const sqlite = new Database(dbPath);
      _db = drizzle(sqlite);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.openId, user.openId)).get();

    const values: InsertUser = {
      openId: user.openId,
    };

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      values[field] = value ?? null;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (existing) {
      // Update existing user
      await db.update(users)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(users.openId, user.openId));
    } else {
      // Insert new user
      await db.insert(users).values(values);
    }
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.email, email)).get();
  return result;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, id)).get();
  return result;
}

export async function createUser(data: InsertUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(users).values(data).returning();
  return result[0];
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(users);
}

export async function updateUserStatus(userId: number, status: "active" | "blocked") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.update(users).set({ status }).where(eq(users.id, userId)).returning();
  return result[0];
}

export async function updateUserPassword(userId: number, hashedPassword: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(users).set({ password: hashedPassword }).where(eq(users.id, userId)).returning();
  return result[0];
}

export async function updateUserLastSignedIn(userId: number, lastSignedIn: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .update(users)
    .set({ lastSignedIn, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();
  return result[0];
}

export async function deleteUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.delete(users).where(eq(users.id, userId)).returning();
  return result[0];
}

// Products queries
export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(products);
}

export async function getProductsByCategory(category: "standard" | "customized" | "modification"): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(products).where(eq(products.category, category));
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(data: InsertProduct): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Create folder structure for the product
  if (data.name) {
    const safeName = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const assetsPath = join(process.cwd(), "assets");
    const productImagesPath = join(assetsPath, "images", "products", safeName);
    const productDrawingsPath = join(assetsPath, "drawings", safeName);
    
    // Create directories if they don't exist
    fs.mkdirSync(productImagesPath, { recursive: true });
    fs.mkdirSync(productDrawingsPath, { recursive: true });
    
  }
  
  const result = await db.insert(products).values(data);
  return Number((result as any).lastInsertRowid || (result as any).insertId);
}

export async function updateProduct(id: number, data: Partial<InsertProduct>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(products).set({ ...data, updatedAt: new Date() }).where(eq(products.id, id));
}

export async function deleteProduct(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete associated images and drawings first
  await deleteProductImages(id);
  await db.delete(drawings).where(eq(drawings.productId, id));
  
  // Delete the product
  await db.delete(products).where(eq(products.id, id));
}

// Drawings queries
export async function getDrawingsByProductId(productId: number): Promise<Drawing[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(drawings).where(eq(drawings.productId, productId));
}

export async function createDrawing(data: InsertDrawing): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(drawings).values(data);
  return Number((result as any).lastInsertRowid || (result as any).insertId);
}

// Cart queries
export async function getCartItems(userId: number): Promise<CartItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(cartItems).where(eq(cartItems.userId, userId));
}

export async function addToCart(data: InsertCartItem): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(cartItems).values(data);
  return Number((result as any).lastInsertRowid || (result as any).insertId);
}

export async function removeFromCart(id: number, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(cartItems).where(and(eq(cartItems.id, id), eq(cartItems.userId, userId)));
}

export async function clearCart(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// Orders queries
export async function getUserOrders(userId: number): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(orders).where(eq(orders.userId, userId));
}

export async function createOrder(data: InsertOrder): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(orders).values(data);
  const insertId = (result as any).lastInsertRowid || (result as any).insertId;
  return Number(insertId);
}

export async function getOrderById(id: number): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateOrder(id: number, data: Partial<InsertOrder>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set({ ...data, updatedAt: new Date() } as any).where(eq(orders.id, id));
}

// Order items queries
export async function getOrderItems(orderId: number): Promise<OrderItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function createOrderItem(data: InsertOrderItem): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(orderItems).values(data);
  return Number((result as any).lastInsertRowid || (result as any).insertId);
}

// Modification requests queries
export async function getUserModificationRequests(userId: number): Promise<ModificationRequest[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(modificationRequests).where(eq(modificationRequests.userId, userId));
}

export async function createModificationRequest(data: InsertModificationRequest): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(modificationRequests).values(data);
  return Number((result as any).lastInsertRowid || (result as any).insertId);
}

export async function getModificationRequestById(id: number): Promise<ModificationRequest | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(modificationRequests).where(eq(modificationRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Customization requests queries
export async function getUserCustomizationRequests(userId: number): Promise<CustomizationRequest[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(customizationRequests).where(eq(customizationRequests.userId, userId));
}

export async function createCustomizationRequest(data: InsertCustomizationRequest): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(customizationRequests).values(data);
  return Number((result as any).lastInsertRowid || (result as any).insertId);
}

export async function getCustomizationRequestById(id: number): Promise<CustomizationRequest | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(customizationRequests).where(eq(customizationRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateCustomizationRequest(id: number, data: Partial<InsertCustomizationRequest>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(customizationRequests).set(data).where(eq(customizationRequests.id, id));
}

// Product images queries
export async function getAllProductImages(): Promise<ProductImage[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(productImages).where(eq(productImages.type, "image")).orderBy(productImages.order);
}

export async function getProductImages(productId: number): Promise<ProductImage[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(productImages).where(eq(productImages.productId, productId)).orderBy(productImages.order);
}

export async function createProductImage(data: InsertProductImage): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(productImages).values(data);
  return Number((result as any).lastInsertRowid || (result as any).insertId);
}

export async function deleteProductImages(productId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(productImages).where(eq(productImages.productId, productId));
}

export async function updateProductImage(id: number, data: Partial<InsertProductImage>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(productImages).set(data).where(eq(productImages.id, id));
}

export async function deleteProductImage(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(productImages).where(eq(productImages.id, id));
}
