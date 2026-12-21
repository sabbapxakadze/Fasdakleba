# 0004 - Data model: merchants are a table, card products belong to a bank, slugs are the public ids

Status: Accepted - 2026-12-21 (owner approved the decisions in chat; slice 1.1 implements the bank and card product part). Later slices add to it and update this file.

## Context

The app shows which offers apply to the cards a user has. An offer is "a benefit at a merchant, from a bank, for some cards". Users search by merchant ("where can I get cashback at ICI PARIS?"), and the same merchant can appear under several banks. The user's own choices stay on the device (ADR 0002), so the device must store identifiers that stay valid when the server's database is rebuilt or reseeded.

## Decision

**Entities** (slice 1.1 built bank and card_product; slice 1.2 built category and merchant; slices 1.3 and 1.4 built offer, offer_eligibility and the offers list):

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
18. **What `GET /api/v1/offers` returns** (slices 1.3 and 1.4): one page of the offers that may be shown today. An offer is shown only if it has started and not ended on today's Tbilisi date (expired and upcoming offers are not returned; an unknown end date is returned with `endsOn: null`, which the app must show as "end date unknown"), and only if it is a sample offer or its bank's `data_permission` is `granted` (ADR 0003, enforced in code). Order: ending soonest first, unknown end last, then slug.
    - **Query:** `cards` (comma-separated card product slugs, at most 50, each once), `limit` (1 to 100, default 50), `offset` (default 0). Without `cards` the answer is every current offer. A malformed value is a 400 that names the field and never echoes what was typed.
    - **Response:** `{ offers, total, limit, offset, unknownCards }`. `total` counts the matches before paging. Each offer has `matchedCards`: which of the caller's cards it applies to (empty when no `cards` were sent).
    - **Unknown card slugs are ignored and listed in `unknownCards`, not an error**, so one stale saved card cannot block everything else. (An unknown category in 1.2 is a 404 because that filter has a single value.)
    - **The matching rule:** an offer matches if any of its rules matches any of the caller's cards. A card rule matches that exact card; a bank_cards rule matches any card of the offer's own bank; a network rule matches a card of the offer's own bank with that network, so another bank's Visa card does not match. An offer with no rules matches nobody.
    - **No server-side language parameter.** Both languages are in every response and the app picks.
19. **Open: stale offers with no end date.** An offer with an unknown end date and an old `last_verified_at` is still returned as current, which can mislead. The right age limit needs real data, so it is decided with the freshness check in Phase 6. Until then only fake data exists.
20. **The database does the filtering, ordering and paging; only one page reaches Node.** The conditions (permitted, current, matches your cards) are SQL in `offer-conditions.ts`; the service fetches the page, a count, and the eligibility rules of just that page's offers. The first version loaded every offer and filtered in JavaScript, which gets slower with every offer added. Matching exists twice on purpose: in SQL, to pick the page, and in plain code (`offer-matching.ts`), to fill `matchedCards`. A test checks that the two agree for every combination of four cards.
21. **Measured, 2026-12-21, on the author's machine** (local Postgres 16, no network, synthetic offers, server and database on the same computer): with 2,000 offers a page takes 3 to 7 ms (median) end to end in the service; with 20,000 offers 9 to 21 ms. Loading every offer (the approach replaced) took 9 ms at 2,000 and 89 to 104 ms at 20,000, before any filtering. The index `offer_list_order_idx` (valid_to, slug), which matches the list order, cut the first page from 19.9 to 8.6 ms at 20,000 offers (3 cards: 21.0 to 16.0 ms; all 25 cards: 37.4 to 20.5 ms). A very deep page (offset 10,000) stays near 41 ms; nobody pages that far. A response of 100 offers is about 64 KB of JSON on this synthetic data. These are measurements of this setup, not promises for a hosted one.
22. **Not done, on purpose.** Response compression (gzip): it would shrink the JSON a lot, but the saving on real, less repetitive text is unmeasured and the host may already compress; decide in the deploy slice (roadmap 7.1). Caching headers: not needed at these latencies. A SQL split of the card filter into three queries: not needed at these latencies.

## Left out on purpose

- Branch locations and a map (an offer says only online or in store for now).
- Tools to merge duplicate merchants (needed only when real data arrives).
- Merchant accounts or claiming a merchant (version 1 has no write routes).

## Consequences

- Adding a bank or card type is data, not code.
- A rename of a card's display name does not break a user's saved choice, because the slug is stable. Changing a slug does, so slugs are treated as permanent.
- Every new table is automatically emptied between tests (the reset reads the table list from the database).
- Migration files are committed and, once applied anywhere, are not edited: a change is a new migration.
