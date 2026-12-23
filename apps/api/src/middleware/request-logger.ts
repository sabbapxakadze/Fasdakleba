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
 *
 * PRIVACY: what a log line may contain is decided here, by allow-list, not by removing known
 * bad fields. pino-http's default would print the full URL with its query string (the user's
 * chosen cards), the caller's IP address and port, and every header. Now a request is logged
 * as id + method + path, a response as its status code, and nothing else. A new field added
 * by a library later cannot leak, because only these fields are copied.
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
    // false = the serializers receive the raw request, so they pick fields themselves.
    wrapSerializers: false,
    serializers: {
      req: (req: LoggedRequest) => ({
        id: req.id,
        method: req.method,
        path: pathOnly(req),
      }),
      res: (res: { statusCode?: number }) => ({ statusCode: res.statusCode }),
    },
    customSuccessMessage: (req, res, responseTime) =>
      `${req.method} ${pathOnly(req)} ${res.statusCode} (${responseTime}ms)`,
    customErrorMessage: (req, res, error) =>
      `${req.method} ${pathOnly(req)} ${res.statusCode} (${error.message})`,
  });

type LoggedRequest = {
  id?: unknown;
  method?: string;
  url?: string;
  originalUrl?: string;
};

// Express rewrites `req.url` when a router is mounted (a request for /api/health is seen as
// /health inside the router), so the log uses `originalUrl`, which keeps the full path. The
// query string (everything from "?") is cut off: it can hold the user's card choices.
function pathOnly(req: { url?: string; originalUrl?: string }): string {
  const full = req.originalUrl ?? req.url ?? "";
  const queryStart = full.indexOf("?");
  return queryStart === -1 ? full : full.slice(0, queryStart);
}
