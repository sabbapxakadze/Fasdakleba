import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import type { Logger } from "pino";
import type { Env } from "../config/env.js";
import * as schema from "./schema.js";

/** The query layer: Drizzle on top of the pool, aware of our tables. */
export type Database = NodePgDatabase<typeof schema>;

/** What the seed needs from a database or a transaction, so it can run inside a transaction. */
export type DbExecutor = Pick<Database, "select" | "insert" | "delete">;

export function createDatabase(pool: Pool): Database {
  return drizzle(pool, { schema });
}

/**
 * Creates the Postgres connection pool.
 *
 * Settings carried over from the owner's earlier project, where they were needed on a small
 * hosted database: `max` limits how many connections are open at once, idle connections are
 * closed after 30 seconds so we never hold one a sleeping database already dropped, and a
 * 15 second connect timeout covers a database that needs a moment to wake.
 */
export function createPool(
  env: Pick<Env, "DATABASE_URL" | "DB_POOL_MAX">,
  logger: Logger,
): Pool {
  const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: env.DB_POOL_MAX,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 15_000,
  });

  // An idle connection that the database closes (a restart, a suspend) is reported here.
  // Without a listener Node treats a pool "error" as an uncaught exception and the whole
  // server stops; with one, the pool drops that connection and opens a new one when needed.
  pool.on("error", (err) => {
    logger.warn({ err }, "an idle database connection failed and was dropped");
  });

  return pool;
}
