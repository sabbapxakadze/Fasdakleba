# Fasdakleba (working title) - Project Instructions

> Read this whole file before doing anything. It is the contract for how this project is built. If a request conflicts with it, say so before proceeding.

## What this is

Fasdakleba (working title, may change) is a free mobile app for Georgia that shows bank card promotions, discounts and cashback offers from several Georgian banks in one place. The user picks their banks and card type (for example Premium or Basic) and sees only the offers that apply to them. The UI is Georgian and English. It is iOS first. A website and an Android app may come later, so the backend must serve any client.

It is also a learning and portfolio project. The owner must be able to explain every architectural decision and every non-trivial line in a technical interview. Speed at the cost of the owner's understanding is a failure.

Language of work: English in chat and docs. The app's user-facing text is Georgian and English.

## Current phase

Phase 0 (foundations, no features) is in progress: slice 0.1 (workspace and contracts package) is done. Slice 0.2 (API boot and local database) is done. Slice 0.3 (tests, pre-push hook, security notes) is done, so **Phase 0 is complete**. Phase 1 (the backend domain) is complete: slices 1.1 (banks and card products), 1.2 (categories and merchants), 1.3 (offers, eligibility, expiry and permission rules) and 1.4 (offers for my cards, paging, speed) are done. Phase 2 (the app skeleton on the iPhone) is done: slices 2.1 (the Expo app runs on the iPhone), 2.2 (FSD folders and the layer lint rule), 2.3 (the phone reaches the API), 2.4 (translations, Georgian glyph and date check) and 2.5 (the offers screen, with an in-app language switcher) are done. Phase 3 (personalization) is in progress: slices 3.1 (choose my cards, saved on the phone) 3.2 (offers filtered by my cards), 3.3 (first-run welcome screen), 3.3b (all offers view) and 3.4 (offline: saved copy with its time, ADR 0005) are done, so **Phase 3 is complete**. Phase 4 (design pass) is in progress: slice 4.1 (visual direction, ADR 0006) and 4.2 (fonts and icons; iPhone check still open) are done; 4.3 (theme tokens, dark mode, contrast tests) and 4.4a (generic shared components, Design system screen, design lint) are built (iPhone checks open); 4.4b (tab bar, card art, icon tile, offer card, card row) is built too (iPhone checks open); 4.5 (motion) is built too (iPhone checks open); 4.6 (apply to all screens, in three parts a, b, c) is built, with the iPhone checks and the critique re-run still open; Phase 4 is otherwise complete. Phase 5 (offer experience) is in progress: slices 5.1 (offer detail and expiry notes), 5.2 (search and categories) 5.3 (save offers on the device) and 5.4 (local reminder before a saved offer ends, ADR 0007), 5.5 (not-found, crash and failed-save states) and 5.6 (Playwright end-to-end tests of the web build) are built, with the iPhone checks open (notification delivery can only be checked there). Phase 1 comes before any iPhone app work. Everything is built and tested locally first. Hosting is added later in deploy slices (Phase 7), as in FlowDesc. The plan and ADRs 0001 to 0004 were approved by the owner on 2026-12-21. The data model is in ADR 0004.

FlowDesc (`C:\Users\User\Desktop\ProjectManagement`) is the model for how this project is built. Take its rules and patterns from its `docs/adr/` and `docs/roadmap.md`; do not copy its long "Current phase" history.

Open and waiting on outside answers: written replies from TBC, Bank of Georgia and Liberty about using their offers and logos. Until they answer, no real offers are published and no automated collection runs (ADR 0003).

## Working agreement (mandatory)

1. **Design before code.** For any non-trivial task, explain the approach, the alternatives and the trade-offs first. Write code only after the owner has engaged with it. Use plan mode for anything touching more than 2 files.
2. **One vertical slice per session.** Not "build offers", but "offers table + read call + list screen, end to end". Never mix schema, API, UI and infrastructure changes in one unreviewed block.
3. **Explain as you go.** When introducing an unfamiliar pattern, say what it is and why it is used here.
4. **Never commit, never push.** Stage nothing, run no `git commit`. When work is complete, give a suggested commit title (and body if useful) in the chat. The owner commits manually. No AI attribution trailers (no `Co-Authored-By`, no "Generated with") in any commit message or PR description. This overrides any default attribution behavior.
5. **No silent scope expansion.** Build what was asked. Name anything adjacent that is broken or missing and let the owner decide.
6. **Tests are part of the slice.** Explain why each test exists. A test whose purpose cannot be stated should not be written.
7. **Update the docs you invalidate.** Changing a decision means updating or superseding the relevant ADR in `docs/adr/`.
8. After each slice, offer a 5-line entry for `docs/learning-log.md` in plain language, for the owner to edit into their own words.
9. **Look before you finish.** For UI work, show screenshots or say exactly what was seen on a device. A passing test is not a look. The owner's machine is Windows 11 with an iPhone and no iOS simulator, so UI is checked on the iPhone through Expo Go, the web preview, or an Android emulator. Say which one was used.
10. **The owner runs the full test suites.** Check only what you changed, and say what you ran and what you did not.

## Honesty and accuracy

- Separate what you know, what you inferred and what you did not check. "I don't know" is always a fine answer. Never invent facts, numbers, versions, links, sources, or offers.
- Report only what you actually did or saw. If a check did not run, say "not checked". Do not call something done when it is only written.
- Before saying a library, API or version is wrong or outdated, check the current official docs.
- If the owner is wrong, say so and show why.
- Mention meaningful drawbacks and simpler alternatives.
- Do not promise in the UI, README or store page something the app does not do.
- **Offer data is never invented.** Development uses obviously fake sample data (merchant names like "Test Merchant", marked as sample). Real offers enter the database only with a source URL and a last-verified date, and only as ADR 0003 allows.

## Stack (see ADRs for reasons)

- **App:** Expo + React Native + TypeScript (ADR 0001).
- **Backend:** Node + TypeScript + Express API, PostgreSQL 16 (installed natively), Drizzle ORM, run locally first (ADR 0002). Hosting is chosen later in the deploy slices.
- **Shared:** `packages/contracts` with Zod schemas and inferred types.
- **Data sourcing rules:** ADR 0003.

## Repository layout (planned)

```
apps/api             Express API (routes, controllers, services, repositories, Drizzle migrations)
apps/mobile          the Expo app
packages/contracts   Zod schemas + inferred types
docs/                roadmap, ADRs, learning log
research_notes/ reports/   background research (read-only history)
```

## Architecture contract

### The app: Feature-Sliced Design

Layers, highest to lowest: `app -> pages (screens) -> widgets -> features -> entities -> shared`.

- A layer may import only from layers below it. Never sideways, never up.
- `shared/ui` is the design system. It knows nothing about the domain.
- `entities/*` own a domain object's model, data calls and presentational pieces (offer, bank, card-product).
- `features/*` own one user action (choose-my-cards, save-offer, change-language).
- Navigation lives in `app`.
- Enforce with `eslint-plugin-boundaries` so a violation fails the build.

### The backend: layered API modules (as in FlowDesc)

```
apps/api/src/modules/<feature>/
  <feature>.routes.ts       HTTP wiring only
  <feature>.controller.ts   req/res only: parse, call service, format
  <feature>.service.ts      business rules
  <feature>.repository.ts   Drizzle queries only
```

- Controllers never touch the database. Services never see `req` or `res`. Repositories contain no business logic.
- Schema changes are Drizzle-generated SQL migration files, reviewed like code. Plain Postgres and standard SQL only, no host-specific features, so any host can run it (ADR 0002).
- The public API is read-only in version 1: no accounts, no public write routes. Offers enter through local seed and import scripts. How an admin is protected gets its own ADR before any write route exists.
- Personal choices (which banks and card types the user has) stay on the device. The server stores no per-user data in the first version.
- Hosting comes later, in the Phase 7 deploy slices. Until then everything runs locally. Do not add cloud accounts, keys or hosting config before then.

### Contracts

Every request and response is a Zod schema in `packages/contracts`. The API validates with it; the app infers its types from it. Never hand-write a duplicate type in the app.

## Conventions

- **Errors:** one `AppError` type with a machine-readable code, an HTTP status, a client-safe message and optional field details. No raw throws reach the client. Every request carries a request ID that appears in logs and error responses. The app shows a plain Georgian or English message and a retry.
- **Logging:** structured logs (pino), no `console.log` in committed code. Never log personal data, tokens or keys.
- **Config:** all environment variables are validated by Zod at startup. A misconfiguration crashes at startup, not at request time. `.env.example` is committed, `.env` never.
- **Offline:** ADR 0005. The app shows the saved copy of offers and banks with its "last updated" time while it asks the server; saved data is checked by the contract schemas on read; expired offers are removed on the phone; a copy older than 7 days is ignored.
- **Languages:** every user-facing string goes through the translation layer from the first screen (Georgian and English). Dates and numbers are formatted per language. The chosen fonts must include Georgian glyphs, and this is verified, not assumed.
- **Naming:** files kebab-case, components PascalCase, database tables and columns snake_case, TypeScript camelCase.
- **Async:** no floating promises; no `any` without a comment saying why.
- **Offer freshness:** every offer shows its source link and last-verified date. An expired offer is never shown as current.
- **Sponsored content:** if anything is ever paid for, it is labeled "sponsored" (the Georgian advertising law asks for recognizable ads; see the research report).

## Design system rules

- Two token tiers: primitives (raw values) and semantic (meaning, for example `color.bg.surface`, `color.text.muted`, `radius.card`). In React Native these are a typed theme object, not CSS variables. Components use semantic tokens only: no raw hex, no arbitrary numbers. Dark mode redefines the semantic tier only.
- A palette change is an edit of the token files and a re-run of the contrast check, never a component change.
- Type: UI font and display font are chosen in the first design slice and must support Georgian. Icons: chosen in that slice too.
- Contrast is measured on the real rendered colors: text 4.5:1, UI borders, icons and focus 3:1, both themes.
- `shared/ui` holds the component set and knows nothing about the domain. Lint fails on raw hex colours (outside `shared/ui/theme`) and on raw React Native `Text`, `Pressable`, `Button` and touchables (outside `shared/ui`). Files that predate this are listed in `LEGACY_RAW_COMPONENTS` and `LEGACY_RAW_HEX` in `eslint.config.js`; the lists may only shrink, and `apps/mobile/tests/design-rules.test.ts` checks the rules and that every listed file exists. Lint cannot judge arbitrary numbers, which stay a review rule. The developer-only Design system screen is `/design-system` (redirects away in release builds).
- A hidden "Design system" screen documents every component and token in both themes.
- Motion: 120 to 220 ms, one easing, opacity and transform only, never delays an action, off under Reduce Motion. Nothing moves by itself for more than 5 seconds.
- Mobile: tap targets at least 44x44 pt, text scales with the system size, no hover-only behavior, press states instead of hover.
- The look must not read as a generic AI-made app (purple gradients, one font everywhere, identical rounded cards, emoji icons, stock copy). Show three directions side by side before choosing, then screenshots after each UI slice, and say what was not checked.
- Visual direction: ADR 0006 (Apple-style grouped surfaces and tab bar, solid segmented control, benefit chip, Pomegranate accent, neutral grey, dark mode from the start). The prototype is `docs/design/direction-prototype.html`. Card and merchant pictures are our own placeholders until the banks allow real images (ADR 0003).
- Impeccable is installed for this project only (`.claude/skills/impeccable`, third-party code, ignored by lint and prettier). `apps/mobile/PRODUCT.md` is its product record. When running it, set `DO_NOT_TRACK=1`, `IMPECCABLE_NO_TELEMETRY=1` and `IMPECCABLE_NO_UPDATE_CHECK=1`, and never sign in to its account sync. Its critique snapshots are in `apps/mobile/.impeccable/critique/`. Its advice is input, the owner decides. Its engine is cached outside the repo in `~/.impeccable/bin`.

## How we test

- Unit tests for pure logic (matching a user's cards to offers, expiry rules, formatting).
- API and repository tests run against a real local Postgres test database, not mocks, and reset between tests.
- A Husky `pre-push` hook runs typecheck, lint and the tests (set up in Phase 0).
- End-to-end tests for the main journeys, with the tool chosen with the owner (for example Maestro). If a tool cannot test something, say so.
- Prove a test can fail: for each important new test, break the code on purpose, watch it fail, restore the code and confirm it is identical.
- Measure, do not assume: contrast, performance on real data volume, anything visual.
- Tests must not depend on each other's order.

## Definition of done for a slice

1. It works end to end on a real device or the preview, and the owner was shown it.
2. Typecheck, lint and the relevant tests pass, and the owner was told exactly what was run.
3. Docs and ADRs are updated.
4. What was not checked is stated (a small screen, dark theme, a screen reader, offline, Georgian text overflow).
5. A suggested commit title is given and a learning-log entry is offered.

## Security and privacy

Short `docs/security.md` is created in Phase 0. Rules: no secrets in the repository (`.env` stays local); no personal data collected in the first version; a privacy policy is written before any store submission.

## Commands

Filled in as the project is scaffolded. Keep this section accurate.

```
pnpm install        # install all workspace packages (Node 24, pnpm 12.3.4)
pnpm typecheck      # tsc -b across the workspace (project references)
pnpm lint           # eslint .
pnpm build          # build every package (contracts emits dist/)
pnpm format         # prettier --write .
pnpm test           # vitest run: contracts (pure) + mobile (layer-rule test, pure) + API (real local Postgres test database). Needs Postgres running.
pnpm test:e2e       # Playwright journeys against the web preview (web build only, not the iPhone). Needs Postgres running and a one-time `npx playwright install chromium`. Reseeds the dev database's sample rows first, starts its own Expo web preview on port 8091, and reuses an API already on port 4000.
```

A Husky `pre-push` hook (`.husky/pre-push`) runs `pnpm typecheck && pnpm lint && pnpm test` before every `git push`, so Postgres must be running. It is installed by `pnpm install` (the `prepare` script). Skip once with `git push --no-verify`.

API tests run against `fasdakleba_test`, never the dev database: `apps/api/src/db/test-setup.ts` derives it from `DATABASE_URL` (or `TEST_DATABASE_URL`) and refuses any name that does not end in `_test`.

```
pnpm --filter @fasdakleba/api dev        # API with auto-restart on http://127.0.0.1:4000 (reads apps/api/.env)
pnpm --filter @fasdakleba/api db:check   # proves the local database role and database in DATABASE_URL work
pnpm --filter @fasdakleba/api db:generate # after editing src/db/schema.ts: writes a new SQL migration into apps/api/drizzle (review it, never edit an applied one)
pnpm --filter @fasdakleba/api db:migrate  # applies pending migrations to the dev database (safe to repeat)
pnpm --filter @fasdakleba/api db:seed     # fake sample banks and cards, marked is_sample (safe to repeat)
```

One-time local setup (Postgres role, two databases, `.env`): `docs/local-setup.md`.
The mobile app: `cd apps/mobile` then `npx expo start --lan` (see `docs/local-setup.md`, section 5). The FSD layer rules are in the root `eslint.config.js`; `apps/mobile/tests/architecture.test.ts` proves they still catch bad imports. Import across layers with the `@/` alias (`@/shared/...`). User-facing text goes through `t("key")` from `@/shared/i18n`; add every key to both `locales/en.ts` and `locales/ka.ts`.

The API listens on 127.0.0.1 by default. Set `HOST=0.0.0.0` in `apps/api/.env` only when the iPhone must reach it, and add the firewall rule and `apps/mobile/.env` (`docs/local-setup.md`, section 6).

More commands are added as slices land. The API serves `GET /api/health` and, versioned, `GET /api/v1/banks`, `/categories`, `/merchants?category=<slug>` and `/offers?cards=&scope=&q=&category=&limit=&offset=` (current offers, filtered and paged; `q` is search text, max 60 characters; `scope=all` returns every offer and still marks the ones that fit `cards`) and `/offers/:slug?cards=` (one current offer; expired, unknown and unpermitted offers are the same 404).

Version note: TypeScript is pinned to 6.0.x (`~6.0.3`) because typescript-eslint 8.76 refuses TypeScript 7 (found in slice 0.1). Revisit when typescript-eslint supports 7.

## Before you start any task

1. Read `docs/roadmap.md` for the current phase and its open slices.
2. Skim `docs/adr/` for decisions touching the area.
3. If the task is bigger than one slice, propose how to split it.
4. For anything about where offer data comes from or what may be shown, read ADR 0003 and `reports/Georgian bank offers app feasibility.md` first.
