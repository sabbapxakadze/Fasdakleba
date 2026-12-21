/**
 * The one error type the API throws on purpose. The error handler turns it into a response
 * with a machine-readable `code`, an HTTP `status`, a `message` that is safe to show to a
 * person, and optional field-level `details`. Anything that is not an AppError is treated
 * as a bug: logged in full, never shown to the client. See CLAUDE.md, "Errors".
 */
export class AppError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    message: string,
    public readonly details?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
  }

  static notFound(message = "Not found."): AppError {
    return new AppError("not_found", 404, message);
  }

  static badRequest(message: string, details?: Record<string, string>): AppError {
    return new AppError("bad_request", 400, message, details);
  }
}
