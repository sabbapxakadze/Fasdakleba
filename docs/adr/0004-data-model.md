# 0004 - Data model: merchants are a table, card products belong to a bank, slugs are the public ids

Status: Accepted - 2026-12-21 (owner approved the decisions in chat; slice 1.1 implements the bank and card product part). Later slices add to it and update this file.

## Context

The app shows which offers apply to the cards a user has. An offer is "a benefit at a merchant, from a bank, for some cards". Users search by merchant ("where can I get cashback at ICI PARIS?"), and the same merchant can appear under several banks. The user's own choices stay on the device (ADR 0002), so the device must store identifiers that stay valid when the server's database is rebuilt or reseeded.

## Decision

**Entities** (slice 1.1 built bank and card_product; slice 1.2 built category and merchant; slice 1.3 built offer and offer_eligibility):

```
bank 1──* card_product 1──* offer_eligibility *──1 offer *──1 merchant *──1 category
                                                    └──1 bank, with source_url and last_verified_at
```

1. **Merchants are their own table** (slice 1.2), not a text field on the offer. One record per merchant makes cross-bank comparison, search, categories and logos possible. Free text would split "ICI PARIS", "Ici Paris" and its Georgian spelling into three shops.
2. **Card products belong to one bank** (`card_product.bank_id`) and carry `network` (visa, mastercard, other), `kind` (debit, credit) and `tier_rank` (1 is the most basic card of that bank, higher is more premium, for sorting only). We do not use one global list of tiers: banks name and group their cards differently, and offers are worded per card. Whether a bank's offer pages really say it this way is not verified yet and is checked when real offers are looked at.
3. **Offers apply to card products through a link table** (slice 1.3), with a rule for "all cards of this bank" and "this network", so a network-wide offer is not 20 link rows.
4. **The public id is `slug`, not the uuid.** Each table has an internal uuid `id` and a unique `slug`. The app stores slugs. Slugs survive a database rebuild; uuids do not.
5. **"Enum" columns are text with a CHECK constraint**, not native Postgres enums. Changing the allowed values later is an ordinary migration. The allowed values for network and kind are defined once, as Zod enums in `packages/contracts`, and the database CHECK constraints are built from the same lists, so the app, the API and the database cannot disagree.
6. **The API returns both Georgian and English names** (`nameKa`, `nameEn`). The app chooses the language. This keeps the server simple and lets the app cache offline.
7. **Domain routes are versioned** under `/api/v1`. An installed app cannot be force-updated, so a breaking change later becomes `/api/v2` while old apps keep working. `/api/health` is not versioned.
8. **Sample data is fake and marked.** Rows have `is_sample`, and the API exposes `isSample` so the UI can label them. The seed uses "Sample Bank 1/2/3", not real bank names with invented cards. Real banks are added only when ADR 0003 allows using their data. `bank.data_permission` (none, asked, granted, refused) records the per-bank permission state; it is not exposed by the API.
9. **No logos for now.** Bank and merchant logos are third-party trademarks, and whether showing them to identify a brand is allowed in Georgia, or needs permission (from each merchant, only some, or none), has not been checked. That is a question for the Georgian lawyer. Until it is answered there are no logo columns and no logo fields in the API, and the app shows a designed text tile (for example the initial on a coloured block). Adding an optional logo field later is a small, additive migration. Logos are never hotlinked from a bank's site. An earlier draft of this ADR assumed per-merchant permission; that was an assumption, not a finding.

10. **Categories are a flat list we define** (`category`: slug, Georgian and English name, `sort_order`). They are our own taxonomy, not copied data, so they are not marked `is_sample`. The app lists them by `sort_order`. The seed's Georgian wording is the author's and has not been checked by a Georgian speaker.
11. **A merchant has one category** (`merchant.category_id`, required) and an optional `website_url`. A category cannot be deleted while merchants use it.
12. **`GET /api/v1/merchants?category=<slug>`.** An unknown category is a `404`, not an empty list, so an app holding a stale saved category can tell "nothing here" from "that category is gone". A category that exists but has no merchants returns an empty list. A malformed or repeated `category` is a `400` with the field named, and the error never echoes what the caller typed.
13. **No pagination yet.** The real number of merchants is unknown. Pagination is decided in slice 1.4, when offers show real volume.

14. **Offers** (`offer`): `slug`, bank, merchant, a Georgian title (English title and the conditions text are optional, because a source may be Georgian only and the app falls back to Georgian), a benefit (`cashback_percent`, `discount_percent` or `other`, with a number only for the percent kinds), an optional cap and minimum spend in GEL, a channel (`in_store`, `online`, `both`, `unknown`), optional start and end dates, and a required `source_url` and `last_verified_at` (CLAUDE.md: no offer without them). Only these benefit kinds exist because nothing else has been seen yet; points or fixed amounts are added when real offers show what they look like. Percentages and money are exact decimals in the database and numbers in the API.
15. **Dates are calendar dates in Tbilisi time**, not timestamps. "Today" is the date in `Asia/Tbilisi` (UTC+4, no daylight saving), not the UTC date, so an offer is not dropped four hours early. The end date is the last day the offer works, inclusive.
16. **Eligibility** (`offer_eligibility`, one row per rule) has three kinds: one specific card product, all cards of the offer's own bank, or a network (for example the Visa cards of the offer's own bank). The database checks that each row fills exactly the columns its kind needs and refuses duplicates. An offer with no rules applies to nobody. The database does not check that a card rule names a card of the offer's own bank; a test checks the seed, and the Phase 6 importers must check it too.
17. **Offers issued by a network** (a Visa promotion for every Visa card across all banks) are not modelled yet. They have no bank, and the roadmap treats them as a separate, later source. Supporting them means making `offer.bank_id` optional.
18. **What `GET /api/v1/offers` returns** (slice 1.3): only offers that are active today in Tbilisi (started, not ended); expired and upcoming offers are not returned; an offer with an unknown end date is returned with `endsOn: null`, which the app must show as "end date unknown". A real (non-sample) offer is returned only if its bank's `data_permission` is `granted` (ADR 0003, now enforced in code); sample offers are returned and labelled `isSample`. Order: ending soonest first, unknown end last, then slug. The rules live in one pure, tested module (`offer-rules.ts`), and the service takes the clock as an argument so tests choose the moment.
19. **Open: stale offers with no end date.** An offer with an unknown end date and an old `last_verified_at` is still returned as current, which can mislead. The right age limit needs real data, so it is decided with the freshness check in Phase 6. Until then only fake data exists.

## Left out on purpose

- Branch locations and a map (an offer says only online or in store for now).
- Tools to merge duplicate merchants (needed only when real data arrives).
- Merchant accounts or claiming a merchant (version 1 has no write routes).

## Consequences

- Adding a bank or card type is data, not code.
- A rename of a card's display name does not break a user's saved choice, because the slug is stable. Changing a slug does, so slugs are treated as permanent.
- Every new table is automatically emptied between tests (the reset reads the table list from the database).
- Migration files are committed and, once applied anywhere, are not edited: a change is a new migration.
