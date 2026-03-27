import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbPath = process.env.DATABASE_URL ?? path.join(process.cwd(), "local.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const client = new Database(dbPath);
const db = drizzle(client);

migrate(db, { migrationsFolder: path.join(__dirname, "drizzle") });

console.log("Migrations applied successfully.");
client.close();
