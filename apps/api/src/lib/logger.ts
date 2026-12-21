import pino, { type DestinationStream, type Logger } from "pino";
import type { Env } from "../config/env.js";

/**
 * Values that must never reach a log. Request logging prints the whole header set, and on a
 * host the log is kept and read by other systems. The paths use pino's own syntax; a header
 * name is lower case on a request. (Lesson carried over from the owner's earlier project,
 * where tokens and cookies once leaked into logs.)
 */
export const REDACTED_PATHS = [
  "req.headers.authorization",
  "req.headers.cookie",
  'res.headers["set-cookie"]',
];

/**
 * Structured logging, not console.log. In development pino-pretty makes the output readable;
 * otherwise it stays newline-delimited JSON. `destination` is for tests (a stream to read
 * the output from).
 */
export function createLogger(
  env: Pick<Env, "LOG_LEVEL" | "NODE_ENV">,
  destination?: DestinationStream,
): Logger {
  const options = {
    level: env.LOG_LEVEL,
    redact: { paths: REDACTED_PATHS, censor: "[Redacted]" },
  };
  if (destination) return pino(options, destination);
  return pino({
    ...options,
    transport:
      env.NODE_ENV === "development"
        ? {
            target: "pino-pretty",
            options: { colorize: true, translateTime: "HH:MM:ss" },
          }
        : undefined,
  });
}
