import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import * as schema from "./schema";

const dbPath = path.resolve(process.cwd(), process.env.DATABASE_URL ?? "local.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const client = new Database(dbPath);
export const db = drizzle(client, { schema });
