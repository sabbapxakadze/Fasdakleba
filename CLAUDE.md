# Fasdakleba (working title) - Project Instructions

> Read this whole file before doing anything. It is the contract for how this project is built. If a request conflicts with it, say so before proceeding.

## What this is

Fasdakleba (working title, may change) is a free mobile app for Georgia that shows bank card promotions, discounts and cashback offers from several Georgian banks in one place. The user picks their banks and card type (for example Premium or Basic) and sees only the offers that apply to them. The UI is Georgian and English. It is iOS first. A website and an Android app may come later, so the backend must serve any client.

It is also a learning and portfolio project. The owner must be able to explain every architectural decision and every non-trivial line in a technical interview. Speed at the cost of the owner's understanding is a failure.

Language of work: English in chat and docs. The app's user-facing text is Georgian and English.

## Current phase

Phase 0 (foundations, no app code) is next, then Phase 1 (the Supabase backend) before any iPhone app work. Plan and decisions are written (docs/roadmap.md, docs/adr/0001 to 0003) and waiting for the owner's approval. No application code exists yet.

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
- **Backend:** Supabase (hosted Postgres, auto API, row level security, edge functions when needed) (ADR 0002).
- **Shared:** `packages/contracts` with Zod schemas and inferred types.
- **Data sourcing rules:** ADR 0003.

## Repository layout (planned)

```
apps/mobile          the Expo app
packages/contracts   Zod schemas + inferred types
supabase/            migrations, seed, edge functions
tools/               ingestion and admin scripts (only for permitted sources)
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

### The backend: Supabase

- Schema changes are SQL migration files in `supabase/migrations`, never edits made only in the dashboard.
- Row level security is on for every table. Public offer data is readable by the anonymous role and writable by no one except the service role. A test proves a write from the anonymous role fails.
- The service role key never goes into the app or the repository.
- Personal choices (which banks and card types the user has) stay on the device. The server stores no per-user data in the first version.
- Logic that must not run on the device (imports, scheduled jobs) lives in `tools/` or edge functions, not in the app.

### Contracts

Every shape that crosses the boundary (an offer row, a bank, a card product) is a Zod schema in `packages/contracts`. The app parses what Supabase returns with it, and types are inferred from it. Never hand-write a duplicate type in the app.

## Conventions

- **Errors:** no raw throws reaching the user. One app error type with a code and a message that is safe to show. Show a plain Georgian/English message and a retry.
- **Logging:** no `console.log` in committed code. Never log personal data.
- **Config:** environment values are validated by Zod at startup. Only the Supabase URL and anon key are in the app. A misconfiguration crashes at startup, not later.
- **Offline:** decide in an ADR how the app behaves without a connection (planned: show the last cached offers with their "last updated" time).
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
- `shared/ui` holds the component set and knows nothing about the domain. Lint fails on hand-styled duplicates of it.
- A hidden "Design system" screen documents every component and token in both themes.
- Motion: 120 to 220 ms, one easing, opacity and transform only, never delays an action, off under Reduce Motion. Nothing moves by itself for more than 5 seconds.
- Mobile: tap targets at least 44x44 pt, text scales with the system size, no hover-only behavior, press states instead of hover.
- The look must not read as a generic AI-made app (purple gradients, one font everywhere, identical rounded cards, emoji icons, stock copy). Show three directions side by side before choosing, then screenshots after each UI slice, and say what was not checked.
- Skills such as Impeccable may be used in the design slices. It was not installed or verified when this was written.

## How we test

- Unit tests for pure logic (matching a user's cards to offers, expiry rules, formatting).
- A database test for row level security against a real Supabase/Postgres, not a mock.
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

Short `docs/security.md` is created in Phase 0. Rules: no secrets in the repository; the service role key only in tooling environments; no personal data collected in the first version; a privacy policy is written before any store submission.

## Commands

Filled in as the project is scaffolded. Keep this section accurate.

```
(none yet)
```

## Before you start any task

1. Read `docs/roadmap.md` for the current phase and its open slices.
2. Skim `docs/adr/` for decisions touching the area.
3. If the task is bigger than one slice, propose how to split it.
4. For anything about where offer data comes from or what may be shown, read ADR 0003 and `reports/Georgian bank offers app feasibility.md` first.
