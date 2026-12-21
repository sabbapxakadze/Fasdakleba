# 0003 - Where offer data comes from, and what we do until banks answer

Status: Accepted - 2026-12-21 (owner approved)

## Context

The research report (`reports/Georgian bank offers app feasibility.md`) found:

- No bank or card network offers a documented offers API.
- TBC's offers page loads from an undocumented website endpoint. TBC's website terms ask for prior written consent for commercial copying and for logo use. Liberty's terms ask for the rights holder's consent for publishing site content. Bank of Georgia's offers page could not be read, and no terms page was found for Bank of Georgia, Credo or VTB.
- Georgian copyright law has a database right (Art. 54, 15 years). Facts themselves are outside copyright. No Georgian case on scraping was found, and the searches were English only.
- No licence requirement for showing public offers was found.

The owner sent short emails to TBC, Bank of Georgia and Liberty asking for permission to use their offers and logos, and whether an official feed exists. Replies are pending. This ADR is not legal advice.

## Decision

1. **No automated collection from any bank site or undocumented endpoint** until that bank gives written permission, or the owner has legal advice that it is fine. This includes TBC's website endpoint.
2. **Development uses obviously fake sample data**, marked as sample, never shaped to look like a real bank's offer.
3. **Nothing real is published** (no store release, no public build) until the banks have answered and a Georgian lawyer has looked at the open questions in the report.
4. When real data is entered (by hand or by a permitted importer), every offer carries `source_url`, `last_verified_at`, and its source's permission status. The app shows the source link and the verified date.
5. **Per-source permission status** is stored: not asked, asked, granted, refused. Importers refuse to run for a source that is not granted.
6. **Bank names as plain text** only until logo use is permitted. Logos are added per bank when permission says so.
7. Expired offers are never shown as current. Offers whose end date is unknown say so.
8. Anything paid is labeled "sponsored".

## Consequences

- The app can be built and demonstrated to the owner now without legal exposure.
- The first real data may arrive later than the code, or from fewer banks than hoped.
- The data model, importers and admin tool are built around sources and permissions from the start, so a refusal from one bank removes that bank's offers without redesign.

## Alternatives rejected

- **Scraping now and asking later:** the terms read so far make this the riskiest option, and a refusal would then force removal.
- **Waiting for answers before building anything:** wastes time, since most of the app does not depend on real data.

## Enforced in code

Since slice 1.3 (2026-12-21) the API returns a real (non-sample) offer only when its bank's `data_permission` is `granted` (the `isPermitted` condition in `apps/api/src/modules/offers/offer-conditions.ts`, applied in the database query, with tests). Every offer row must have a `source_url` and a `last_verified_at`, enforced by the database. Expired offers are never returned as current.

## Open

What each bank answers. Whether a Georgian lawyer considers hand-entered public facts with source links acceptable. Whether Visa or Mastercard offers can be used as a separate, network-level source.
