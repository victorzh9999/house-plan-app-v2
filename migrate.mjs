/**
 * Database migration runner — run this once after deploying:
 *   node migrate.mjs
 *
 * Reads all SQL files from ./drizzle/ in order and applies any that
 * have not been applied yet.  Uses better-sqlite3 (production dep).
 */
import Database from "better-sqlite3";
import { readFileSync, readdirSync } from "fs";
import { resolve, dirname, join } from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const __dirname = dirname(fileURLToPath(import.meta.url));

const dbPath = process.env.DATABASE_URL || join(__dirname, "local.db");
console.log("[migrate] Using database:", dbPath);

const db = new Database(dbPath);

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL");

// Create migrations tracking table
db.exec(`
  CREATE TABLE IF NOT EXISTS __migrations (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT    NOT NULL UNIQUE,
    appliedAt TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

// Collect applied migrations
const applied = new Set(
  db.prepare("SELECT name FROM __migrations ORDER BY id").all().map((r) => r.name),
);

// Read SQL files from drizzle/ folder, sorted by filename
const sqlDir = join(__dirname, "drizzle");
const files = readdirSync(sqlDir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

let count = 0;
for (const file of files) {
  if (applied.has(file)) {
    console.log(`[migrate] SKIP  ${file}`);
    continue;
  }

  const sql = readFileSync(join(sqlDir, file), "utf8");

  // Each migration may contain multiple statements separated by -->statement-breakpoint
  const statements = sql
    .split("--> statement-breakpoint")
    .map((s) => s.trim())
    .filter(Boolean);

  db.transaction(() => {
    for (const stmt of statements) {
      db.exec(stmt);
    }
    db.prepare("INSERT INTO __migrations (name) VALUES (?)").run(file);
  })();

  console.log(`[migrate] APPLY ${file}`);
  count++;
}

if (count === 0) {
  console.log("[migrate] Nothing to apply — database is up to date.");
} else {
  console.log(`[migrate] Done — applied ${count} migration(s).`);
}

db.close();
