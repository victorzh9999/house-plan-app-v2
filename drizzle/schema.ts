import { integer, text, sqliteTable, real } from "drizzle-orm/sqlite-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = sqliteTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: integer("id").primaryKey({ autoIncrement: true }),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: text("openId").unique(),
  name: text("name"),
  email: text("email").unique(),
  password: text("password"), // Hashed password for email/password auth
  loginMethod: text("loginMethod"),
  role: text("role", { enum: ["user", "admin"] }).default("user").notNull(),
  status: text("status", { enum: ["active", "blocked"] }).default("active").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  lastSignedIn: integer("lastSignedIn", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Products table - house plans and services
export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category", { enum: ["standard", "customized", "modification"] }).notNull(),
  price: real("price").notNull(),
  imageUrl: text("imageUrl"),
  specifications: text("specifications", { mode: "json" }), // JSON for flexible data
  isFeatured: integer("isFeatured", { mode: "boolean" }).default(false).notNull(), // Mark as featured plan
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// Drawing files for products
export const drawings = sqliteTable("drawings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: integer("productId").notNull(),
  type: text("type", { enum: ["architecture", "structural", "electrical", "plumbing"] }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type Drawing = typeof drawings.$inferSelect;
export type InsertDrawing = typeof drawings.$inferInsert;

// Product images - support multiple images per product (max 10 images + 1 video)
export const productImages = sqliteTable("productImages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: integer("productId").notNull(),
  imageUrl: text("imageUrl").notNull(),
  isMain: integer("isMain", { mode: "boolean" }).default(false).notNull(), // Main/featured image (slot 0)
  order: integer("order").default(0).notNull(), // Display order (0-9 for images, 10 for video)
  type: text("type", { enum: ["image", "video"] }).default("image").notNull(), // Type of media
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type ProductImage = typeof productImages.$inferSelect;
export type InsertProductImage = typeof productImages.$inferInsert;

// Cart items
export const cartItems = sqliteTable("cartItems", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull(),
  productId: integer("productId").notNull(),
  quantity: integer("quantity").default(1).notNull(),
  customizationData: text("customizationData", { mode: "json" }), // For customized designs
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

// Orders
export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull(),
  totalAmount: real("totalAmount").notNull(),
  status: text("status", { enum: ["pending", "completed", "failed", "refunded"] }).default("pending").notNull(),
  paymentMethod: text("paymentMethod"),
  paypalOrderId: text("paypalOrderId"),
  shippingAddress: text("shippingAddress"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

// Order items (line items in an order)
export const orderItems = sqliteTable("orderItems", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("orderId").notNull(),
  productId: integer("productId").notNull(),
  quantity: integer("quantity").notNull(),
  price: real("price").notNull(),
  customizationData: text("customizationData", { mode: "json" }),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

// Modification requests
export const modificationRequests = sqliteTable("modificationRequests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull(),
  originalDrawingUrl: text("originalDrawingUrl"),
  requirements: text("requirements").notNull(),
  status: text("status", { enum: ["pending", "in_progress", "completed", "rejected"] }).default("pending").notNull(),
  modifiedDrawingUrl: text("modifiedDrawingUrl"),
  notes: text("notes"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type ModificationRequest = typeof modificationRequests.$inferSelect;
export type InsertModificationRequest = typeof modificationRequests.$inferInsert;

// Customization requests (for AI-generated designs)
export const customizationRequests = sqliteTable("customizationRequests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull(),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  squareFootage: integer("squareFootage"),
  style: text("style"),
  budget: text("budget"),
  specialRequirements: text("specialRequirements"),
  generatedFloorPlan: text("generatedFloorPlan"), // JSON or description
  status: text("status", { enum: ["pending", "generated", "accepted", "rejected"] }).default("pending").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export type CustomizationRequest = typeof customizationRequests.$inferSelect;
export type InsertCustomizationRequest = typeof customizationRequests.$inferInsert;
