# 0002 - Backend: Supabase, with personal choices kept on the device

Status: Proposed - 2026-12-21 (waiting for the owner's approval)

## Context

The data is public, read-heavy and the same for everyone: banks, card products, merchants and offers. A user's own choices (which banks and card types they have) can stay on their device, so the first version needs no accounts and no per-user data on a server. The owner prefers Supabase. A website and Android app may need the same data later.

## Decision

Use Supabase (Postgres) as the backend.

- The app reads public offer data through Supabase's auto-generated API with the anonymous key.
- Row level security (RLS) is on for every table: anonymous users can read public tables and nothing else. Writes only happen with the service role from the owner's tools.
- Schema changes are SQL migrations in `supabase/migrations`.
- Zod schemas in `packages/contracts` validate every row the app receives.
- Matching a user's cards to offers happens on the device, so the server never learns which cards a user has.
- Imports and scheduled jobs run outside the app (scripts in `tools/` or edge functions), using the service role key, which is never in the app or the repository.
- Offers are first entered by hand or by a small admin tool, only as ADR 0003 allows.

## Consequences

- Fastest route to a working backend, and the same API serves a future website or Android app.
- Less custom server code to learn than a hand-written API. The architecture lessons move to RLS, migrations, contracts and the data model. If a layered API is wanted later (for rate limits, caching, or private logic), it can sit in front of the same database.
- Vendor risk is limited: the data is plain Postgres and can be moved.
- **Free plan facts (secondary sources, not the official page):** about 500 MB database per project, 2 active projects, projects paused after about a week of inactivity, and a monthly egress cap. Sources disagree on some figures. Check supabase.com/pricing before relying on any number. A paused project would make the app show nothing, so a paid plan is likely needed before launch.
- Local Supabase development usually needs Docker, which was not checked on this Windows machine. Phase 0 starts with a hosted development project instead and decides on a local setup later.

## Alternatives rejected

- **A hand-written Express + Postgres API** (as in the owner's earlier project): more to learn and host, little to gain while the data is public and read-only. Revisit if private logic appears.
- **A static `offers.json`:** simplest, but no admin path, no history, and awkward updates when offers last one or two days.

## Open

Where logs and backups live, and how an admin enters offers (Supabase Studio first, a small admin tool later).
