import "server-only";

import { sql } from "drizzle-orm";

import { getDb, getLibsqlClient, schema, type AppDatabase } from "./client";

export const db: AppDatabase = getDb();

export async function checkDatabaseConnection(): Promise<boolean> {
  await db.run(sql`SELECT 1`);
  return true;
}

export { getDb, getLibsqlClient, schema };
export type { AppDatabase };
