import { describe, expect, it } from "vitest";
import { parseEnv } from "./env.js";

const goodUrl = "postgresql://fasdakleba:secretpw@localhost:5432/fasdakleba_dev";

// Why these tests exist: a wrong or missing setting must stop the server at startup with a
// clear message. And because an error message may end up in a log, it must never contain the
// value of a setting (a database URL holds a password).
describe("parseEnv", () => {
  it("fills in defaults, with the server bound to this computer only", () => {
    const env = parseEnv({ DATABASE_URL: goodUrl });
    expect(env.HOST).toBe("127.0.0.1");
    expect(env.PORT).toBe(4000);
    expect(env.NODE_ENV).toBe("development");
  });

  it("fails when DATABASE_URL is missing, naming the variable", () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/);
  });

  it("fails when DATABASE_URL is not a Postgres address", () => {
    expect(() => parseEnv({ DATABASE_URL: "mysql://u:p@localhost/x" })).toThrow(
      /postgres/,
    );
  });

  it("fails when PORT is not a number", () => {
    expect(() => parseEnv({ DATABASE_URL: goodUrl, PORT: "banana" })).toThrow(/PORT/);
  });

  it("never puts a setting's value into the error message", () => {
    let message = "";
    try {
      parseEnv({ DATABASE_URL: "mysql://user:TOPSECRETPW@localhost/x", PORT: "banana" });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).not.toBe("");
    expect(message).not.toContain("TOPSECRETPW");
    expect(message).not.toContain("banana");
  });
});
