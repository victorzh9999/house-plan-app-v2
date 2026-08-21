import bcrypt from "bcryptjs";
import { spawnSync } from "child_process";
import { eq } from "drizzle-orm";
import { users } from "../drizzle/schema.js";
import { getDb } from "../server/db.js";

type Command = "list" | "reset" | "create";

const DATABASE_NAME = "house-plans-db";

function usage(): never {
  console.log(`
Usage:
  npm run admin:local -- list
  npm run admin:local -- reset <email> <new-password>
  npm run admin:local -- create <email> <new-password> [name]

  npm run admin:cloudflare -- list
  npm run admin:cloudflare -- reset <email> <new-password>
  npm run admin:cloudflare -- create <email> <new-password> [name]
`);
  process.exit(1);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const mode = args[0] === "cloudflare" ? args.shift() : "local";
  const remote = mode === "cloudflare";

  const command = args[0] as Command | undefined;
  const email = args[1]?.trim().toLowerCase();
  const password = args[2];
  const name = args[3] || "Admin";

  if (!command || !["list", "reset", "create"].includes(command)) usage();
  if ((command === "reset" || command === "create") && (!email || !password)) usage();
  if (password && password.length < 6) {
    console.error("New password must be at least 6 characters.");
    process.exit(1);
  }

  return { command, email, password, name, remote };
}

function sqlValue(value: string | null) {
  if (value === null) return "NULL";
  return `'${value.replace(/'/g, "''")}'`;
}

function runWranglerD1(sql: string) {
  const wranglerBin = "node_modules/wrangler/bin/wrangler.js";
  const result = spawnSync(
    process.execPath,
    [wranglerBin, "d1", "execute", DATABASE_NAME, "--remote", "--command", sql],
    { stdio: "inherit" },
  );

  if (result.error) {
    console.error(`Failed to run Wrangler:`, result.error.message);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

async function listLocalAdmins() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      status: users.status,
      loginMethod: users.loginMethod,
    })
    .from(users)
    .where(eq(users.role, "admin"));

  console.table(rows);
}

async function resetLocalAdmin(email: string, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const user = await db.select().from(users).where(eq(users.email, email)).get();
  if (!user) {
    console.error(`User not found: ${email}`);
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await db
    .update(users)
    .set({
      password: hashedPassword,
      loginMethod: "email",
      role: "admin",
      status: "active",
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  console.log(`Admin password reset for ${email}.`);
}

async function createLocalAdmin(email: string, password: string, name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(users).where(eq(users.email, email)).get();
  if (existing) {
    await resetLocalAdmin(email, password);
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const now = new Date();
  await db.insert(users).values({
    openId: `admin_${Date.now()}`,
    name,
    email,
    password: hashedPassword,
    loginMethod: "email",
    role: "admin",
    status: "active",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  });

  console.log(`Admin account created for ${email}.`);
}

async function main() {
  const { command, email, password, name, remote } = parseArgs();

  if (remote) {
    if (command === "list") {
      runWranglerD1(
        "SELECT id, name, email, role, status, loginMethod FROM users WHERE role = 'admin';",
      );
      return;
    }

    const hashedPassword = await bcrypt.hash(password!, 10);
    const now = Date.now();

    if (command === "reset") {
      runWranglerD1(
        [
          "UPDATE users",
          `SET password = ${sqlValue(hashedPassword)},`,
          "loginMethod = 'email', role = 'admin', status = 'active',",
          `updatedAt = ${now}`,
          `WHERE email = ${sqlValue(email!)};`,
        ].join(" "),
      );
      return;
    }

    runWranglerD1(
      [
        "INSERT INTO users (openId, name, email, password, loginMethod, role, status, createdAt, updatedAt, lastSignedIn)",
        "VALUES (",
        `${sqlValue(`admin_${Date.now()}`)}, ${sqlValue(name)}, ${sqlValue(email!)},`,
        `${sqlValue(hashedPassword)}, 'email', 'admin', 'active', ${now}, ${now}, ${now}`,
        ")",
        "ON CONFLICT(email) DO UPDATE SET",
        "password = excluded.password, loginMethod = 'email', role = 'admin', status = 'active', updatedAt = excluded.updatedAt;",
      ].join(" "),
    );
    return;
  }

  if (command === "list") {
    await listLocalAdmins();
  } else if (command === "reset") {
    await resetLocalAdmin(email!, password!);
  } else {
    await createLocalAdmin(email!, password!, name);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
