import type { NextFunction, Request, Response } from "express";
import type { ApiErrorResponse } from "@fasdakleba/contracts";
import { AppError } from "../lib/app-error.js";

/** Turns anything that was not found into a JSON 404, so no HTML error page ever reaches the app. */
export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(AppError.notFound("Route not found."));
}

/**
 * The single place a thrown error becomes an HTTP response, always with the same shape
 * (ApiErrorResponse from the contracts package). Anything that is not an AppError is a
 * bug: logged with its real stack, but never shown to the client, because an unexpected
 * exception may contain details (a raw SQL error, a file path) that must not leak.
 *
 * Must be registered last, after every route.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Express needs 4 arguments to treat this as an error handler
  _next: NextFunction,
) {
  const requestId = String(req.id);

  if (err instanceof AppError) {
    req.log.warn({ err, code: err.code }, "request failed");
    const body: ApiErrorResponse = {
      error: {
        code: err.code,
        message: err.message,
        requestId,
        ...(err.details ? { details: err.details } : {}),
      },
    };
    res.status(err.status).json(body);
    return;
  }

  // A body that is not valid JSON is the caller's mistake, not a server bug.
  if (isBodyParseError(err)) {
    req.log.warn({ err }, "request body could not be parsed");
    const body: ApiErrorResponse = {
      error: {
        code: "bad_request",
        message: "The request body is not valid JSON.",
        requestId,
      },
    };
    res.status(400).json(body);
    return;
  }

  req.log.error({ err }, "unhandled error");
  const body: ApiErrorResponse = {
    error: {
      code: "internal_error",
      message: "Something went wrong on our end.",
      requestId,
    },
  };
  res.status(500).json(body);
}

function isBodyParseError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type: unknown }).type === "entity.parse.failed"
  );
}
