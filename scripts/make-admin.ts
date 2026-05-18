import { getDb } from "../server/db.js";
import { users } from "../drizzle/schema.js";
import { eq } from "drizzle-orm";

async function makeUserAdmin() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    process.exit(1);
  }

  // Get the email from command line or use a default
  const email = process.argv[2];
  
  if (!email) {
    console.error("Usage: pnpm tsx scripts/make-admin.ts <email>");
    console.log("\nExample: pnpm tsx scripts/make-admin.ts user@example.com");
    process.exit(1);
  }

  try {
    // Find the user
    const user = await db.select().from(users).where(eq(users.email, email)).get();
    
    if (!user) {
      console.error(`User with email ${email} not found`);
      process.exit(1);
    }

    // Check if user is already an admin
    if (user.role === "admin") {
      console.log(`User ${email} is already an admin`);
      
      // Check if status field exists, if not add it
      const hasStatus = 'status' in user;
      if (!hasStatus) {
        console.log("Adding status field...");
        // This will be handled by migration
        console.log("Please run: pnpm drizzle-kit generate && pnpm drizzle-kit migrate");
      } else {
        console.log(`Status: ${user.status}`);
      }
      
      process.exit(0);
    }

    // Update user to admin
    const updated = await db
      .update(users)
      .set({ role: "admin", status: "active" })
      .where(eq(users.id, user.id))
      .returning()
      .get();

    console.log("✅ User updated successfully!");
    console.log(`Name: ${updated.name}`);
    console.log(`Email: ${updated.email}`);
    console.log(`Role: ${updated.role}`);
    console.log(`Status: ${updated.status}`);
    
  } catch (error) {
    console.error("Error updating user:", error);
    process.exit(1);
  }
}

makeUserAdmin();
