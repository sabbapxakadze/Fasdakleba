# 0005 - How the app behaves without a connection

Status: Accepted - 2026-12-23 (owner approved with: A cache first, 7 days, expired offers removed)

## Context

The app reads offers and banks from the API. A phone in Georgia will sometimes have no signal, slow mobile data, or a PC-hosted API that is off. Today a failed request shows an error and nothing else, even if the user looked at the same list a minute ago.

Rules that already exist and must keep holding:

- An expired offer is never shown as current (ADR 0003, CLAUDE.md).
- Every offer shows its source and last-verified date.
- The server stores nothing per user. Anything remembered lives on the phone.
- The user's card choices are slugs only, never card numbers.

Offers can also be withdrawn by a bank before their end date. A cached list can therefore be wrong even when no date has passed. The app has to say how old the list is, not hide that.

## Options considered

1. **Do nothing.** Offline means an error screen. Simple, but the app is useless on the tram.
2. **Persist the whole query cache with the TanStack persist plugin.** Little code. It saves every query, including the card choices and flags that already have their own storage, and it restores whatever was saved without checking its shape. After an app update that changes a contract, old data could reach the screen unchecked.
3. **A small cache of our own, for offers and banks only, checked by the contract schemas on every read.** More code than option 2, but each line is ours to explain, bad or old data is dropped instead of shown, and the rules above are applied in one place. **Recommended.**

## Decision

1. **What is cached:** the last good offers answer for each view ("my cards" and "all offers"), together with the card list it was fetched for, and the last good banks list. At most 3 small entries. Nothing else.
2. **Checked on every read.** Stored data goes through the same Zod schema as a live answer. A broken, old or unknown-version entry is deleted and treated as "no cache". An offers entry is used only if its card list is the same as the current one.
3. **Expired offers are removed at display time, on the phone,** by comparing each offer's end date with today in Tbilisi (the same day rule as the server). A cached list never shows an offer whose end date has passed, even if the cache is days old. An offer with an unknown end date stays marked as unknown.
4. **The list always shows how old it is** while it comes from the cache: "Last updated <date, time>". It says so in plain words when the phone could not reach the server.
5. **Too old is not shown.** A cache older than the maximum age (see question 2) is ignored, and the user sees the normal error and retry.
6. **No new native library.** "Offline" is detected by a request that fails (timeout or network error), not by a network-status plugin.
7. **Nothing is written to the server** and the cache never leaves the phone. The cache holds public offers plus the slugs of the user's own cards, the same data already stored.
8. **Out of scope:** background refresh, offline editing (there is nothing to edit on the server), offer detail pages (Phase 5), and detecting a wrong phone clock. If the phone clock is wrong, "last updated" and the expiry check are wrong too. This is a known limit.

## Questions that were asked, and the answers

1. **When to show the cached list.** Answer: A, cache first.
   - **A. Cache first (recommended).** The saved list appears at once, labelled "Last updated ...", while the app fetches in the background and replaces it when the fresh list arrives. Fast on slow data. For a moment the user may see an offer the bank has already withdrawn, which the timestamp makes visible.
   - **B. Fetch first.** Show the saved list only if the fetch fails. Never shows a stale list while online, but a slow connection means a wait of up to about 17 seconds before anything appears.
2. **Maximum age of a cache:** answer: 7 days. Offers change often, and an old list is worse than an honest error.
3. **Expired cached offers:** answer: removed. Removed matches ADR 0003.

## Consequences

- More code and more tests (schema check on read, expiry on the phone, age limit, one cache per view). Each test will be proven by breaking the code on purpose.
- The user can open the app without signal and see something honest.
- The list can be a few days old while still looking like a normal list, so the "Last updated" line is mandatory and tested.
- If the contract changes in a later version, old caches are dropped by the schema check instead of crashing the app.
