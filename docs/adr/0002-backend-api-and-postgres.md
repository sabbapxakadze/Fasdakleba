# 0002 - Backend: our own API on Postgres, built and tested locally first, deployed later in slices

Status: Accepted - 2026-12-21 (owner approved). Replaces an earlier draft that chose Supabase; the owner decided to build everything locally first, as in FlowDesc, and add hosting in later slices.

## Context

The owner wants the same way of working as in FlowDesc: everything runs on the owner's machine first, with real tests, and hosting is added later in small deploy slices. The data here is public, read-heavy and the same for every user (banks, card products, merchants, offers). A user's own choices (which banks and card types they have) can stay on the device, so version 1 needs no accounts. A website and an Android app may need the same API later.

Checked on the owner's machine (2026-12-21): Node 24.14.1, pnpm 12.3.4, PostgreSQL 16.4 installed and listening on port 5432. Docker is not installed. This is the same setup FlowDesc used.

## Decision

Follow FlowDesc's backend approach, adapted to this app (what FlowDesc did is in its ADRs 0001, 0002, 0045 to 0049 and its Phase 9 plan):

- **PostgreSQL 16 locally** with Drizzle ORM and SQL migration files. A least-privilege role and two databases (development and test), as in FlowDesc.
- **Node + TypeScript + Express API** with layered modules: routes, controller, service, repository. Controllers never touch the database, services never see request or response objects, repositories hold no business rules.
- **Shared Zod contracts** in `packages/contracts`: the API validates and types from them, the app infers its types from them.
- **Conventions copied from FlowDesc:** one `AppError` type, request IDs in logs and error responses, structured logging with pino, environment variables validated by Zod at startup, `.env.example` committed and `.env` never.
- **Tests on a real database**, not mocks, with proof that each important test can fail (break the code, watch it fail, restore it).
- **A Husky pre-push hook** runs typecheck, lint and the tests.
- **No Docker for now**, same as FlowDesc (ADR 0045 there): Postgres is installed natively and CI will start its own Postgres service.
- **Read-only public API first.** Version 1 has no accounts and no public write routes. Offers are entered by seed and import scripts run locally. If an admin interface is needed later, it gets its own ADR (how it is protected is not decided).
- **Hosting is a later decision.** Keep the code portable: plain Postgres and standard SQL, no vendor-specific features. When we get to the deploy slices, compare hosts then. FlowDesc ran on Render (free web service) with Neon (free Postgres) and its ADR 0045 records what was checked there on 2026-10-07; that is a starting point, not a rule for this project, and those free-tier facts must be re-checked. **Supabase remains a candidate for hosting the Postgres** (or more), to be decided in the deploy slices.

## What the deploy slices will contain (modeled on FlowDesc's Phase 9)

1. Make the server production-ready: trust proxy setting, security headers, migrations at start under a database lock (if the host has no pre-deploy command), clean shutdown, a health route that does not touch the database.
2. CI with GitHub Actions: typecheck and lint, API tests against a Postgres service, a build check.
3. First deploy to the chosen host with a written record of its settings (like FlowDesc's `render.yaml`), and a smoke test.
4. Security pass and notes (`docs/security.md`), an uptime check, backups of the database if it holds anything not rebuildable from scripts.

## Consequences

- Everything can be built, tested and demonstrated without any cloud account or key.
- More server code to write and learn than with a hosted API, which matches the owner's learning goal.
- The iPhone cannot reach `localhost` on the Windows machine. During the app phases the phone calls `http://<PC address on the local network>:<port>`. From search results (Expo's troubleshooting docs and forum posts, not tried here): the API must listen on all interfaces and not only on 127.0.0.1, the Windows firewall needs an inbound rule for that port on the private network, the phone must be on the same Wi-Fi (guest networks and router client isolation can block it), and on iOS the Expo Go app needs the Local Network permission in Settings. Whether plain `http://` fetches work in Expo Go on current versions is unclear in the sources (one old forum post says yes, others report failures); the first test in Phase 2 settles it. A tunnel is the documented fallback.
- Free hosting tiers sleep, pause or change. Whatever is chosen later must be re-checked on the provider's own page on that day.

## Alternatives rejected

- **Supabase as the backend from the start** (the first draft of this ADR): fastest, but it hides the server layers the owner wants to learn and ties the first slices to an account and keys.
- **A static `offers.json`:** simplest, but no real data model, queries or tests to learn from.

## Open

How an admin enters offers, and how that is protected. How the iPhone reaches the local API during development. Which host, decided in the deploy slices.
