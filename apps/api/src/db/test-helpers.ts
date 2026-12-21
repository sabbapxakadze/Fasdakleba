import type { Pool } from "pg";

/**
 * Empties every table in the public schema, so each test starts from nothing and does not
 * depend on any other test. The table list is read from the database, so a table added in a
 * later slice is reset without anyone having to remember to list it here.
 *
 * Second guard: even though the test setup already picks a `_test` database, this refuses to
 * delete anything unless the connected database really is one.
 */
export async function resetDatabase(pool: Pick<Pool, "query">): Promise<void> {
  const current = await pool.query<{ name: string }>("select current_database() as name");
  const name = current.rows[0]?.name ?? "";
  if (!name.endsWith("_test")) {
    throw new Error(
      `Refusing to empty database "${name}": its name does not end with "_test".`,
    );
  }

  const tables = await pool.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public'",
  );
  if (tables.rows.length === 0) return;

  const list = tables.rows.map((row) => `"${row.tablename}"`).join(", ");
  await pool.query(`truncate table ${list} restart identity cascade`);
}

/** The Postgres error code behind a failed query (Drizzle wraps the original error as `cause`). */
export function pgErrorCode(error: unknown): string | undefined {
  const cause = (error as { cause?: { code?: string } } | undefined)?.cause;
  return cause?.code ?? (error as { code?: string } | undefined)?.code;
}
