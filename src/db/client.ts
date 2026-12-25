import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";

import * as schema from "./schema";

export type AppDatabase = LibSQLDatabase<typeof schema>;

interface GlobalDbCache {
  libsqlClient?: Client;
  drizzleDb?: AppDatabase;
}

const globalForDb = globalThis as unknown as GlobalDbCache;

export function resolveDatabaseConfig(): {
  readonly url: string;
  readonly authToken?: string;
} {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

  if (!url) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "TURSO_DATABASE_URL belum diatur. Tambahkan TURSO_DATABASE_URL dan TURSO_AUTH_TOKEN di environment variables."
      );
    }
    return { url: "file:local.db" };
  }

  return authToken ? { url, authToken } : { url };
}

export function getLibsqlClient(): Client {
  if (!globalForDb.libsqlClient) {
    const config = resolveDatabaseConfig();
    globalForDb.libsqlClient = createClient(config);
  }
  return globalForDb.libsqlClient;
}

export function getDb(): AppDatabase {
  if (!globalForDb.drizzleDb) {
    globalForDb.drizzleDb = drizzle(getLibsqlClient(), { schema });
  }
  return globalForDb.drizzleDb;
}

export { schema };
