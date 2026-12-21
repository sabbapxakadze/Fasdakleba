import { describe, expect, it } from "vitest";
import { resolveTestDatabaseUrl } from "./test-database.js";

const dev = "postgresql://fasdakleba:secretpw@localhost:5432/fasdakleba_dev";
const test = "postgresql://fasdakleba:secretpw@localhost:5432/fasdakleba_test";

// Why these tests exist: tests will wipe tables between runs. If they could ever be pointed
// at the development database, one run would destroy local data. The guard must refuse
// everything that is not a database named "..._test", and must be provably able to refuse.
describe("resolveTestDatabaseUrl", () => {
  it("uses TEST_DATABASE_URL when it names a _test database", () => {
    expect(resolveTestDatabaseUrl({ TEST_DATABASE_URL: test })).toBe(test);
  });

  it("derives the _test database from a _dev DATABASE_URL, keeping role and password", () => {
    expect(resolveTestDatabaseUrl({ DATABASE_URL: dev })).toBe(test);
  });

  it("accepts a DATABASE_URL that already names the _test database (setup run twice)", () => {
    expect(resolveTestDatabaseUrl({ DATABASE_URL: test })).toBe(test);
  });

  it("refuses an explicit TEST_DATABASE_URL that is the development database", () => {
    expect(() => resolveTestDatabaseUrl({ TEST_DATABASE_URL: dev })).toThrow(/_test/);
  });

  it("refuses a DATABASE_URL that does not end with _dev, instead of guessing", () => {
    const other = "postgresql://fasdakleba:secretpw@localhost:5432/production";
    expect(() => resolveTestDatabaseUrl({ DATABASE_URL: other })).toThrow(
      /No test database/,
    );
  });

  it("fails clearly when nothing is configured", () => {
    expect(() => resolveTestDatabaseUrl({})).toThrow(/No test database configured/);
  });

  it("does not put the password into its error message", () => {
    let message = "";
    try {
      resolveTestDatabaseUrl({ TEST_DATABASE_URL: dev });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).not.toBe("");
    expect(message).not.toContain("secretpw");
  });
});
