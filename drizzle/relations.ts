import { relations } from "drizzle-orm";
import {
  users,
  products,
  drawings,
  productImages,
  cartItems,
  orders,
  orderItems,
  modificationRequests,
  customizationRequests,
} from "./schema";

// ─────────────────────────────────────────────
//  users
//    → many orders
//    → many cartItems
//    → many modificationRequests
//    → many customizationRequests
// ─────────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  cartItems: many(cartItems),
  modificationRequests: many(modificationRequests),
  customizationRequests: many(customizationRequests),
}));

// ─────────────────────────────────────────────
//  products
//    → many drawings
//    → many productImages
//    → many orderItems
//    → many cartItems
// ─────────────────────────────────────────────
export const productsRelations = relations(products, ({ many }) => ({
  drawings: many(drawings),
  images: many(productImages),
  orderItems: many(orderItems),
  cartItems: many(cartItems),
}));

// ─────────────────────────────────────────────
//  drawings  → one product
// ─────────────────────────────────────────────
export const drawingsRelations = relations(drawings, ({ one }) => ({
  product: one(products, {
    fields: [drawings.productId],
    references: [products.id],
  }),
}));

// ─────────────────────────────────────────────
//  productImages  → one product
// ─────────────────────────────────────────────
export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

// ─────────────────────────────────────────────
//  cartItems
//    → one user
//    → one product
// ─────────────────────────────────────────────
export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  user: one(users, {
    fields: [cartItems.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
}));

// ─────────────────────────────────────────────
//  orders
//    → one user
//    → many orderItems
// ─────────────────────────────────────────────
export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

// ─────────────────────────────────────────────
//  orderItems
//    → one order
//    → one product
// ─────────────────────────────────────────────
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

// ─────────────────────────────────────────────
//  modificationRequests  → one user
// ─────────────────────────────────────────────
export const modificationRequestsRelations = relations(modificationRequests, ({ one }) => ({
  user: one(users, {
    fields: [modificationRequests.userId],
    references: [users.id],
  }),
}));

// ─────────────────────────────────────────────
//  customizationRequests  → one user
// ─────────────────────────────────────────────
export const customizationRequestsRelations = relations(customizationRequests, ({ one }) => ({
  user: one(users, {
    fields: [customizationRequests.userId],
    references: [users.id],
  }),
}));
