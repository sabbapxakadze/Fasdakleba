import { z } from "zod";

/**
 * Every environment variable the API depends on is declared here. If one is missing or
 * malformed, the process must refuse to start: a crash at boot is fixed by a person reading
 * a clear message, while a crash on the first request that touches the missing value is not.
 * See CLAUDE.md, "Config".
 *
 * There is deliberately no module-level `env` constant: importing this file has no side
 * effects, so tests can call `parseEnv` with their own values.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  // 127.0.0.1 means "only this computer". To let the iPhone reach the API during Phase 2,
  // set HOST=0.0.0.0 in .env on purpose (see ADR 0002).
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  // "silent" is for tests: no log output at all.
  LOG_LEVEL: z
    .enum(["silent", "fatal", "error", "warn", "info", "debug", "trace"])
    .default("info"),
  DATABASE_URL: z
    .string({ error: "DATABASE_URL is required (see apps/api/.env.example)" })
    .min(1, "DATABASE_URL is required (see apps/api/.env.example)")
    .refine((value) => /^postgres(ql)?:\/\//.test(value), {
      message: "DATABASE_URL must start with postgres:// or postgresql://",
    }),
  // The most connections the pool opens to Postgres.
  DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validates the given environment (default: the real one). On failure it throws an error
 * that lists each problem by variable name. It never prints the values, because a value
 * may be a password.
 */
export function parseEnv(source: Record<string, string | undefined> = process.env): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map(
      (issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`,
    );
    throw new Error(`Invalid environment configuration:\n${lines.join("\n")}`);
  }
  return result.data;
}
