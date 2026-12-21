import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";
import type { Logger } from "pino";

// A caller-supplied X-Request-Id is only trusted if it looks like an id: short and made of
// plain characters. Otherwise a caller could put anything (a very long string, line breaks)
// into every log line and response header.
const SAFE_REQUEST_ID = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Gives every request an id (`req.id`) and a logger bound to it (`req.log`). Every log line
 * for the request carries the id, and the error handler echoes it back to the client, so a
 * bug report that includes a request id can be traced to the matching log lines.
 */
export const createRequestLogger = (logger: Logger) =>
  pinoHttp({
    logger,
    genReqId: (req, res) => {
      const supplied = req.headers["x-request-id"];
      const id =
        typeof supplied === "string" && SAFE_REQUEST_ID.test(supplied)
          ? supplied
          : randomUUID();
      res.setHeader("X-Request-Id", id);
      return id;
    },
    customSuccessMessage: (req, res, responseTime) =>
      `${req.method} ${fullUrl(req)} ${res.statusCode} (${responseTime}ms)`,
    customErrorMessage: (req, res, error) =>
      `${req.method} ${fullUrl(req)} ${res.statusCode} (${error.message})`,
  });

// Express rewrites `req.url` when a router is mounted (a request for /api/health is seen as
// /health inside the router), so the log line uses `originalUrl`, which keeps the full path.
function fullUrl(req: { url?: string; originalUrl?: string }): string {
  return req.originalUrl ?? req.url ?? "";
}
