import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { requireEnv } from "../env";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const store = globalThis as unknown as { db?: Promise<Db> };

/**
 * Neon in production, any other Postgres (see docker-compose.yml) over TCP, and
 * `DATABASE_URL=pglite:<dir>` for an embedded database, which the tests use.
 */
async function connect(url: string): Promise<Db> {
  if (!url.startsWith("pglite:")) {
    if (new URL(url).hostname.endsWith(".neon.tech")) return drizzle(neon(url), { schema });
    const { drizzle: node } = await import("drizzle-orm/node-postgres");
    return node(url, { schema });
  }

  const target = url.slice("pglite:".length);
  const [{ PGlite }, { drizzle: embedded }, { migrate }] = await Promise.all([
    import("@electric-sql/pglite"),
    import("drizzle-orm/pglite"),
    import("drizzle-orm/pglite/migrator"),
  ]);
  const db = embedded(new PGlite(target === "memory" ? undefined : target), { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  return db;
}

export function getDb(): Promise<Db> {
  if (!store.db) {
    store.db = connect(requireEnv("DATABASE_URL")).catch((error) => {
      store.db = undefined;
      throw error;
    });
  }
  return store.db;
}
