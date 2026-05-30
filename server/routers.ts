import { z } from "zod";
import bcrypt from "bcryptjs";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";
import { TRPCError } from "@trpc/server";
import { createPayPalOrder, capturePayPalOrder } from "./_core/paypal";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => {
      return opts.ctx.user;
    }),
    
    signup: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
      }))
      .mutation(async ({ input, ctx }) => {
        // Check if user already exists
        const existingUser = await db.getUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Email already registered",
          });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(input.password, 10);

        // Create user
        const newUser = await db.createUser({
          name: input.name,
          email: input.email,
          password: hashedPassword,
          loginMethod: "email",
          role: "user",
        });

        const sessionToken = await sdk.createUserSessionToken(newUser, {
          expiresInMs: 30 * 24 * 60 * 60 * 1000,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });

        return {
          success: true,
          user: {
            id: newUser.id,
            name: input.name,
            email: input.email,
            role: newUser.role,
          },
        };
      }),

    signin: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Normalize email (trim and lowercase)
        const normalizedEmail = input.email.trim().toLowerCase();
        
        // Find user
        const user = await db.getUserByEmail(normalizedEmail);
        if (!user || !user.password) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }
        if (user.status === "blocked") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "User account is blocked",
          });
        }

        // Verify password
        const validPassword = await bcrypt.compare(input.password, user.password);
        if (!validPassword) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        const sessionToken = await sdk.createUserSessionToken(user, {
          expiresInMs: 30 * 24 * 60 * 60 * 1000,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });

        return {
          success: true,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        };
      }),
    
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),

    changePassword: protectedProcedure
      .input(z.object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(6, "New password must be at least 6 characters"),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await db.getUserByEmail(ctx.user.email!);
        if (!user || !user.password) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Password reset not available for accounts using OAuth login",
          });
        }

        const validPassword = await bcrypt.compare(input.currentPassword, user.password);
        if (!validPassword) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Current password is incorrect",
          });
        }

        const hashedPassword = await bcrypt.hash(input.newPassword, 10);
        await db.updateUserPassword(user.id, hashedPassword);

        return { success: true };
      }),

    forgotPassword: publicProcedure
      .input(z.object({
        email: z.string().email(),
        newPassword: z.string().min(6, "Password must be at least 6 characters"),
      }))
      .mutation(async () => {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Password reset requires email verification and is not enabled yet. Please contact support.",
        });
      }),
  }),

  // Admin API
  admin: router({
    users: adminProcedure.query(() => db.getAllUsers()),
    
    blockUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        return db.updateUserStatus(input.userId, "blocked");
      }),
    
    unblockUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        return db.updateUserStatus(input.userId, "active");
      }),
    
    deleteUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteUser(input.userId);
      }),

    // Product management
    products: adminProcedure.query(() => db.getAllProducts()),

    createProduct: adminProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        category: z.enum(["standard", "customized", "modification"]),
        price: z.number(),
        imageUrl: z.string().optional(),
        specifications: z.any().optional(),
        isFeatured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createProduct(input);
      }),

    updateProduct: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        category: z.enum(["standard", "customized", "modification"]).optional(),
        price: z.number().optional(),
        imageUrl: z.string().optional(),
        specifications: z.any().optional(),
        isFeatured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateProduct(id, data);
      }),

    deleteProduct: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteProduct(input.id);
      }),

    // Product images management
    productImages: adminProcedure
      .input(z.object({ productId: z.number() }))
      .query(({ input }) => db.getProductImages(input.productId)),

    addProductImage: adminProcedure
      .input(z.object({
        productId: z.number(),
        imageUrl: z.string(),
        isMain: z.boolean().optional(),
        order: z.number().optional(),
        type: z.enum(["image", "video"]).optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createProductImage(input);
      }),

    updateProductImage: adminProcedure
      .input(z.object({
        id: z.number(),
        imageUrl: z.string().optional(),
        isMain: z.boolean().optional(),
        order: z.number().optional(),
        type: z.enum(["image", "video"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateProductImage(id, data);
      }),

    deleteProductImage: adminProcedure
      .input(z.object({ id: z.number(), productId: z.number() }))
      .mutation(async ({ input }) => {
        // Delete the image
        await db.deleteProductImage(input.id);
        
        // Reorder remaining images - move subsequent images up
        const images = await db.getProductImages(input.productId);
        const sortedImages = images
          .filter(img => img.type === 'image')
          .sort((a, b) => a.order - b.order);
        
        // Update orders
        for (let i = 0; i < sortedImages.length; i++) {
          if (sortedImages[i].order !== i) {
            await db.updateProductImage(sortedImages[i].id, {
              order: i,
              isMain: i === 0, // First image is always main
            });
          }
        }
      }),
  }),

  // Products API
  products: router({
    list: publicProcedure.query(() => db.getAllProducts()),
    
    byCategory: publicProcedure
      .input(z.object({ category: z.enum(["standard", "customized", "modification"]) }))
      .query(({ input }) => db.getProductsByCategory(input.category)),
    
    detail: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => db.getProductById(input.id)),
  }),

  // Drawings API
  drawings: router({
    byProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(({ input }) => db.getDrawingsByProductId(input.productId)),
  }),

  // Product Images API
  productImages: router({
    byProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(({ input }) => db.getProductImages(input.productId)),
  }),

  // Cart API
  cart: router({
    list: protectedProcedure.query(({ ctx }) => db.getCartItems(ctx.user.id)),
    
    add: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().default(1),
        customizationData: z.any().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.addToCart({
          userId: ctx.user.id,
          productId: input.productId,
          quantity: input.quantity,
          customizationData: input.customizationData ? JSON.stringify(input.customizationData) : null,
        });
      }),
    
    remove: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => db.removeFromCart(input.id, ctx.user.id)),
    
    clear: protectedProcedure
      .mutation(async ({ ctx }) => db.clearCart(ctx.user.id)),
  }),

  // Orders API
  orders: router({
    list: protectedProcedure.query(({ ctx }) => db.getUserOrders(ctx.user.id)),
    
    detail: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.id);
        if (!order || order.userId !== ctx.user.id) {
          throw new Error("Order not found");
        }
        const items = await db.getOrderItems(input.id);
        return { ...order, items };
      }),
    
    create: protectedProcedure
      .input(z.object({
        totalAmount: z.string(),
        shippingAddress: z.string(),
        paymentMethod: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Create order and get the ID
        const orderId = await db.createOrder({
          userId: ctx.user.id,
          totalAmount: Number(input.totalAmount),
          shippingAddress: input.shippingAddress,
          paymentMethod: input.paymentMethod || "paypal",
          status: "pending",
        });

        // Get cart items and create order items
        const cartItems = await db.getCartItems(ctx.user.id);
        
        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (product) {
            await db.createOrderItem({
              orderId: orderId,
              productId: item.productId,
              quantity: item.quantity,
              price: product.price as any,
              customizationData: item.customizationData,
            });
          }
        }

        // Clear cart
        await db.clearCart(ctx.user.id);

        return { orderId };
      }),

    initiatePaypalOrder: protectedProcedure
      .input(z.object({
        totalAmount: z.string(),
        shippingAddress: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Compute total server-side from cart to prevent tampering
        const cartItems = await db.getCartItems(ctx.user.id);
        if (cartItems.length === 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cart is empty" });
        }

        let serverTotal = 0;
        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (product) serverTotal += (product.price as number) * item.quantity;
        }
        const amount = serverTotal.toFixed(2);

        // Create local order (status: pending) and snapshot the cart items
        const orderId = await db.createOrder({
          userId: ctx.user.id,
          totalAmount: serverTotal,
          shippingAddress: input.shippingAddress,
          paymentMethod: "paypal",
          status: "pending",
        } as any);

        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (product) {
            await db.createOrderItem({
              orderId,
              productId: item.productId,
              quantity: item.quantity,
              price: product.price as any,
              customizationData: item.customizationData,
            });
          }
        }

        // Build return/cancel URLs
        const req = ctx.req as any;
        const getHeader = (key: string) => {
          if (req.headers instanceof Headers) return req.headers.get(key);
          return req.headers?.[key] ?? req.headers?.[key.toLowerCase()];
        };
        const protocol = getHeader("x-forwarded-proto") ?? (req.secure ? "https" : "http");
        const host = getHeader("x-forwarded-host") ?? getHeader("host") ?? "localhost";
        const baseUrl = ENV.appBaseUrl || `${protocol}://${host}`;

        const returnUrl = `${baseUrl}/order/paypal-success?localOrderId=${orderId}`;
        const cancelUrl = `${baseUrl}/checkout`;

        const { paypalOrderId, approvalUrl } = await createPayPalOrder(
          amount,
          "USD",
          returnUrl,
          cancelUrl,
        );
        await db.updateOrder(orderId, { paypalOrderId } as any);
        return { localOrderId: orderId, approvalUrl };
      }),

    capturePaypalOrder: protectedProcedure
      .input(z.object({
        localOrderId: z.number(),
        paypalOrderId: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.localOrderId);
        if (!order || order.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        }
        if (order.status !== "pending") {
          // Already captured or failed
          return { orderId: input.localOrderId };
        }
        if (order.paypalOrderId !== input.paypalOrderId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "PayPal order does not match local order" });
        }

        try {
          const capture = await capturePayPalOrder(input.paypalOrderId);
          const captureStatus = capture?.status;
          const purchaseAmount = capture?.purchase_units?.[0]?.payments?.captures?.[0]?.amount;
          if (
            purchaseAmount?.currency_code !== "USD" ||
            Number(purchaseAmount?.value) !== Number(order.totalAmount)
          ) {
            await db.updateOrder(input.localOrderId, { status: "failed" } as any);
            throw new TRPCError({ code: "BAD_REQUEST", message: "PayPal amount does not match local order" });
          }

          if (captureStatus === "COMPLETED") {
            await db.updateOrder(input.localOrderId, { status: "completed" } as any);
            await db.clearCart(ctx.user.id);
          } else {
            await db.updateOrder(input.localOrderId, { status: "failed" } as any);
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: `Payment not completed (status: ${captureStatus})` });
          }
        } catch (err: any) {
          if (err instanceof TRPCError) throw err;
          await db.updateOrder(input.localOrderId, { status: "failed" } as any);
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: err.message ?? "PayPal capture failed" });
        }

        return { orderId: input.localOrderId };
      }),
  }),

  // Customization API (LLM-powered)
  customization: router({
    list: protectedProcedure.query(async ({ ctx }) =>
      db.getUserCustomizationRequests(ctx.user.id)
    ),

    create: protectedProcedure
      .input(z.object({
        bedrooms: z.number().optional(),
        bathrooms: z.number().optional(),
        squareFootage: z.number().optional(),
        style: z.string().optional(),
        budget: z.string().optional(),
        specialRequirements: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const requestId = await db.createCustomizationRequest({
          userId: ctx.user.id,
          bedrooms: input.bedrooms,
          bathrooms: input.bathrooms,
          squareFootage: input.squareFootage,
          style: input.style,
          budget: input.budget,
          specialRequirements: input.specialRequirements,
          status: "pending",
        } as any);

        return { requestId };
      }),

    generate: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const request = await db.getCustomizationRequestById(input.id);
        if (!request || request.userId !== ctx.user.id) {
          throw new Error("Customization request not found");
        }

        // Build prompt for LLM
        const prompt = `Generate a detailed floor plan description for a house with the following requirements:
- Bedrooms: ${request.bedrooms || "not specified"}
- Bathrooms: ${request.bathrooms || "not specified"}
- Square Footage: ${request.squareFootage || "not specified"}
- Style: ${request.style || "modern"}
- Budget: ${request.budget || "not specified"}
- Special Requirements: ${request.specialRequirements || "none"}

Please provide a detailed description of the floor plan layout, room placement, and design features in JSON format with the following structure:
{
  "description": "detailed description",
  "rooms": [{"name": "room name", "size": "dimensions", "features": ["feature1", "feature2"]}],
  "highlights": ["highlight1", "highlight2"]
}`;

        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: "You are an expert architect. Generate detailed floor plan descriptions based on customer requirements.",
              },
              { role: "user", content: prompt },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "floor_plan",
                strict: false,
                schema: {
                  type: "object",
                  properties: {
                    description: { type: "string" },
                    rooms: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          size: { type: "string" },
                          features: { type: "array", items: { type: "string" } },
                        },
                      },
                    },
                    highlights: { type: "array", items: { type: "string" } },
                  },
                },
              },
            },
          });

          const content = response.choices?.[0]?.message?.content;
          const floorPlan = typeof content === "string" ? content : JSON.stringify(content);

          await db.updateCustomizationRequest(input.id, {
            generatedFloorPlan: floorPlan,
            status: "generated",
          });

          return { floorPlan };
        } catch (error) {
          console.error("LLM error:", error);
          throw new Error("Failed to generate floor plan");
        }
      }),

    detail: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const request = await db.getCustomizationRequestById(input.id);
        if (!request || request.userId !== ctx.user.id) {
          throw new Error("Customization request not found");
        }
        return request;
      }),
  }),

  // Modification Service API
  modifications: router({
    list: protectedProcedure.query(async ({ ctx }) =>
      db.getUserModificationRequests(ctx.user.id)
    ),

    create: protectedProcedure
      .input(z.object({
        originalDrawingUrl: z.string().optional(),
        requirements: z.string(),
      }))
      .mutation(async ({ ctx, input }) =>
        db.createModificationRequest({
          userId: ctx.user.id,
          originalDrawingUrl: input.originalDrawingUrl,
          requirements: input.requirements,
          status: "pending",
        } as any)
      ),

    detail: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const request = await db.getModificationRequestById(input.id);
        if (!request || request.userId !== ctx.user.id) {
          throw new Error("Modification request not found");
        }
        return request;
      }),
  }),
});

export type AppRouter = typeof appRouter;
