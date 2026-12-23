# Security notes

Short version, written 2026-12-21 with slice 0.3. It records what is in place and what was seen, not a promise about later changes. It grows with the project (FlowDesc's `docs/security.md` is the model: findings, secrets and how to rotate them, what only the owner can check, known limits).

## In place now

| Area                                     | What                                                                                                                                                                                                                                    | How it is checked                                                                       |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Secrets in the repository                | `.env` files are git-ignored; only `apps/api/.env.example` (placeholders) is committed                                                                                                                                                  | `git check-ignore apps/api/.env` says ignored; `.env.example` holds only `CHANGE_ME`    |
| Secrets in logs                          | `Authorization`, `Cookie` and `Set-Cookie` are redacted by the logger                                                                                                                                                                   | `logger.test.ts`; proven to fail with redaction switched off                            |
| Card choices and caller identity in logs | A request is logged as id + method + path, a response as its status code. The query string (`?cards=`, the user's chosen cards), the caller's IP address and port, and all headers are never logged (allow-list in `request-logger.ts`) | `request-logger.test.ts`; proven to fail when the URL or an address is added back       |
| Browser-side attacks on API responses    | `helmet` sets the standard security headers on every response, errors included; `x-powered-by` is off                                                                                                                                   | `security-headers.test.ts`; proven to fail with helmet removed or a header switched off |
| Old or damaged data on the phone         | Saved offers and banks are checked by the contract schemas on every read; a broken, other-version, other-cards, older-than-7-days or future-dated copy is deleted and never shown; expired offers are removed on the phone              | `cache.test.ts`; each rule proven to fail when switched off                             |
| Secrets in error messages                | Config errors name the variable, never its value (a database URL holds a password)                                                                                                                                                      | `env.test.ts`; `test-database.test.ts`                                                  |
| Errors shown to people                   | An unexpected error returns a generic message plus a request id; the real error stays in the log                                                                                                                                        | `app.http.test.ts`                                                                      |
| Request ids                              | A caller-supplied `X-Request-Id` is kept only if it is short and plain; otherwise replaced                                                                                                                                              | `app.http.test.ts`                                                                      |
| Tests cannot touch dev data              | The test setup refuses any database whose name does not end with `_test`                                                                                                                                                                | `test-database.test.ts`; `client.test.ts` asserts the connected database                |
| Database role                            | The app uses a role that owns only the two project databases, not the `postgres` admin                                                                                                                                                  | `db:check` shows the role                                                               |
| Network exposure of the API              | Listens on 127.0.0.1 only by default; `HOST=0.0.0.0` is an explicit choice                                                                                                                                                              | `env.test.ts` (default)                                                                 |
| Database queries                         | All queries go through Drizzle, which sends values as parameters, never pasted into SQL. The one place raw SQL text is built (`sqlList` in `schema.ts`) takes only our own constant lists, not user input                               | code reading; not penetration-tested                                                    |
| Input from callers                       | The one input so far (`?category=`) is checked against a Zod schema; a bad value is a 400 that names the field and never echoes the value                                                                                               | `validate.test.ts`, `merchants.test.ts`, `app.http.test.ts`                             |
| Work per request                         | `cards` is capped at 50 and `limit` at 100, and paging is done in the database, so one request cannot ask for unbounded work or output                                                                                                  | `offers.test.ts` (contracts), `offers.filtering.test.ts`                                |
| Unpermitted data                         | A real offer of a bank without `data_permission = granted` is never returned; sample offers are labelled `isSample`                                                                                                                     | `offer-rules.test.ts`, `offers.service.test.ts`, `app.http.test.ts`                     |
| Test data wipes                          | The reset helper refuses to empty any database not ending in `_test`, a second guard behind the test setup                                                                                                                              | `test-helpers.test.ts`                                                                  |
| Information leak                         | `X-Powered-By` is switched off                                                                                                                                                                                                          | `app.http.test.ts`                                                                      |

## Not done yet

- No rate limiting (one caller can still send many capped requests), no security headers (helmet), no trust-proxy setting: they belong to the production slice (roadmap 7.1).
- No dependency audit has been run (`pnpm audit`). FlowDesc did one in its security pass.
- No secret scanning of the git history.
- No authentication: version 1 has no accounts and no write routes (ADR 0002). Before any write route exists, how an admin is protected needs its own ADR.

## Known limits, named

- The local Postgres password is a simple throwaway (`docs/local-setup.md`). It protects only two dev databases that can be recreated. Do not reuse a real password.
- Postgres was seen listening on all network interfaces (`0.0.0.0:5432`) on the owner's machine on 2026-12-21. Whether the Windows firewall blocks outside connections was not checked. Treat the network as trusted (home) only until that is checked.
- The pre-push hook can be skipped with `git push --no-verify`. CI (roadmap 7.2) will run the same checks on a clean machine.

## Things only the owner can check

- The Windows firewall rule for port 5432 (see above).
- GitHub repository settings once the repository holds anything sensitive: visibility (private or public), Dependabot alerts, secret scanning. Not looked at.
- Before any release: a privacy policy, and a Georgian lawyer's view on the open questions in `reports/Georgian bank offers app feasibility.md`.
