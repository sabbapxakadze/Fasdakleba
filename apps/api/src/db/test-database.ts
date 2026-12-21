/**
 * Decides which database the API tests run against, and refuses anything that is not a test
 * database. Tests may reset data between runs, so pointing them at the development database
 * by accident would destroy local data. This function is the guard.
 *
 * The rule: the database name must end with `_test`.
 *
 * `TEST_DATABASE_URL` is used when set. Otherwise, if `DATABASE_URL` points at a database
 * whose name ends with `_dev`, the test URL is that same address with `_test` in its place
 * (same role, same password, other database). A `DATABASE_URL` that already ends with
 * `_test` is accepted as is, so running this twice in one process is harmless. Anything else
 * is an error.
 */
export function resolveTestDatabaseUrl(env: Record<string, string | undefined>): string {
  const explicit = env.TEST_DATABASE_URL;
  const candidate = explicit ?? deriveFromDevelopmentUrl(env.DATABASE_URL);

  if (!candidate) {
    throw new Error(
      "No test database configured. Set TEST_DATABASE_URL, or set DATABASE_URL to a database " +
        'whose name ends with "_dev" so the "_test" one can be derived (see docs/local-setup.md).',
    );
  }

  const name = databaseName(candidate);
  if (!name || !name.endsWith("_test")) {
    // The message names the database, never the full URL: the URL contains the password.
    throw new Error(
      `Refusing to run tests: the test database must have a name ending with "_test", got "${name ?? "(none)"}".`,
    );
  }
  return candidate;
}

function deriveFromDevelopmentUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const parsed = safeUrl(url);
  if (!parsed) return undefined;
  const name = parsed.pathname.replace(/^\//, "");
  if (name.endsWith("_test")) return url;
  if (!name.endsWith("_dev")) return undefined;
  parsed.pathname = `/${name.slice(0, -"_dev".length)}_test`;
  return parsed.toString();
}

function databaseName(url: string): string | undefined {
  const parsed = safeUrl(url);
  const name = parsed?.pathname.replace(/^\//, "");
  return name || undefined;
}

function safeUrl(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}
