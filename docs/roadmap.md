# Roadmap

Each phase is a set of vertical slices. A slice goes through every layer it touches and ends in a reviewable state. Work one slice at a time. Mark slices `[x]` as they land and keep "Current phase" in `CLAUDE.md` accurate.

Status as of 2026-12-21: plan written, waiting for the owner's approval. No code yet. Order agreed: backend first, then the iPhone app.

## Gates (things outside our control)

- **Bank replies** (TBC, Bank of Georgia, Liberty; Credo not yet contacted). Gate for real data and any public release. Not a gate for building.
- **Lawyer review** of the open legal questions in the research report. Gate for any public release.
- **Company and developer accounts** (Apple needs a legal entity to be safe; Google Play cannot take payments from Georgia). Gate for store release only.

## Phase 0 - Foundations (no app code)

Goal: the rules, the workspace and the checks exist before any feature.

- [ ] Git repository initialized, `.gitignore` in place (owner runs the git commands)
- [ ] Owner creates a hosted Supabase development project (owner action; no keys in chat or in the repository)
- [ ] pnpm workspace: `packages/contracts`, `supabase/`, `tools/`, shared TypeScript and lint config
- [ ] Typecheck and lint commands recorded in `CLAUDE.md`
- [ ] `docs/security.md` short version

Done when the workspace typechecks and lints, and one Zod schema builds.

## Phase 1 - Backend (Supabase), no app yet

Goal: the data model and its rules work and are tested before any screen exists.

- [ ] Schema migration: `banks`, `card_products`, `merchants`, `offers`, `offer_eligibility`, `sources` (with permission status)
- [ ] Row level security: anonymous read, no write; a test proves a write from the anonymous role fails and that the test fails when RLS is switched off
- [ ] Fake sample seed (marked as sample, never shaped like a real offer)
- [ ] Contracts for those shapes; a script parses real API responses with them
- [ ] A query that returns "offers for these card products" (network-wide offers included), with a test
- [ ] Expiry rule: expired offers are excluded, unknown end dates are marked

Done when the Supabase API returns valid seed offers, the contracts parse them, and the RLS test is seen to fail when it should.

## Phase 2 - App skeleton on the iPhone

- [ ] Expo app starts on the owner's iPhone through Expo Go (a "hello" screen)
- [ ] `eslint-plugin-boundaries` enforcing the FSD layers; a deliberate bad import is proven to fail the build
- [ ] Translation layer (Georgian and English) and a font check that Georgian glyphs render
- [ ] One screen: the list of offers from Supabase, with loading and error states

## Phase 3 - Personalization (on the device)

- [ ] Onboarding: choose banks, then card types per bank (Premium, Basic and so on)
- [ ] Choices stored on the device only; no account
- [ ] Pure matching function (user cards -> applicable offers), unit tested
- [ ] Offer list filtered by the user's cards; a way to edit choices later
- [ ] Offline behavior ADR and the last-updated indicator

## Phase 4 - Design pass

- [ ] Reference moodboard and three directions side by side; the owner chooses
- [ ] Fonts with Georgian support, icons, two-tier tokens, light and dark
- [ ] Contrast measured in both themes
- [ ] `shared/ui` component set and the hidden Design system screen
- [ ] Motion and Reduce Motion rules in place
- [ ] Georgian text overflow checked

## Phase 5 - Offer experience

- [ ] Offer detail: conditions, dates, cap, minimum spend, source link, last-verified date
- [ ] Expiry handling (ending soon, expired hidden, unknown end date marked)
- [ ] Search and categories
- [ ] Save offers on the device
- [ ] Empty states and error states with real wording

## Phase 6 - Data tooling (gated by bank replies)

- [ ] Admin entry tool for offers (Supabase Studio first, a small page later)
- [ ] Source records with permission status; importers refuse to run without it
- [ ] An importer for each source that granted permission, one slice per source
- [ ] Freshness job: flag offers not re-verified recently
- [ ] Bank logos only where permission covers them

## Phase 7 - Release preparation (gated by replies, lawyer and accounts)

- [ ] Privacy policy (Georgian and English)
- [ ] Company set up; Apple Developer Program as an organization
- [ ] TestFlight build to a few testers
- [ ] Store listing (English text; Georgian is not an App Store Connect metadata language per the research)
- [ ] Monetization decision: nothing paid and no ads at launch unless clearly labeled

## Later (not planned)

Android, website, Visa and Mastercard network offers as a separate source, optional accounts, ads or sponsored placements, other banks (Credo first, then the rest).

## Banks in the first version

TBC, Bank of Georgia, Liberty, and Credo if it has enough merchant offers (its public page showed mostly product promotions). Other banks come later.
