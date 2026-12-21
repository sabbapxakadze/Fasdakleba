import { Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { createLogger } from "./logger.js";

function capture() {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(String(chunk));
      callback();
    },
  });
  return { stream, text: () => lines.join("") };
}

// Why this test exists: request logging prints the request headers. A login token or a
// cookie in the log would be readable by whoever reads the log (on a host, other systems).
// This earlier cost the owner a real leak in a previous project, so the redaction is tested.
describe("createLogger", () => {
  it("redacts the Authorization and Cookie request headers", () => {
    const out = capture();
    const logger = createLogger({ LOG_LEVEL: "info", NODE_ENV: "test" }, out.stream);

    logger.info(
      {
        req: {
          headers: {
            authorization: "Bearer SECRETTOKEN123",
            cookie: "session=SECRETCOOKIE456",
            "user-agent": "curl",
          },
        },
      },
      "request",
    );

    const text = out.text();
    expect(text).not.toContain("SECRETTOKEN123");
    expect(text).not.toContain("SECRETCOOKIE456");
    expect(text).toContain("[Redacted]");
    expect(text).toContain("curl"); // other headers are still logged
  });

  it("redacts the Set-Cookie response header", () => {
    const out = capture();
    const logger = createLogger({ LOG_LEVEL: "info", NODE_ENV: "test" }, out.stream);

    logger.info(
      { res: { headers: { "set-cookie": "refresh=SECRETREFRESH789" } } },
      "response",
    );

    expect(out.text()).not.toContain("SECRETREFRESH789");
  });
});
