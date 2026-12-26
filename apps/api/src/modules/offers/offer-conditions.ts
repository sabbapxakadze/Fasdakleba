import { gte, inArray, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import {
  banks,
  cardProducts,
  categories,
  merchants,
  offerEligibility,
  offers,
} from "../../db/schema.js";

/**
 * The rules that decide which offers may be shown, written as SQL conditions so the DATABASE
 * does the filtering, ordering and paging and only one page ever reaches Node. Loading every
 * offer and filtering in JavaScript would get slower with every offer added.
 *
 * Each condition is small and named after the rule it enforces. The tests in
 * offers.service.test.ts cover each edge of each rule against a real database, and
 * offers.matching.test.ts checks that matchesAnyCard agrees with the plain-code version in
 * offer-matching.ts for every combination of cards.
 *
 * They are used in queries that join `offer` to `bank`.
 */

/**
 * ADR 0003: a bank's real offers are published only when that bank has granted permission.
 * Obviously fake sample offers are always allowed (they are labelled as samples).
 */
export function isPermitted(): SQL {
  return sql`(${offers.isSample} or ${banks.dataPermission} = 'granted')`;
}

/**
 * Started and not ended, on the calendar day `today` (a Tbilisi date, YYYY-MM-DD).
 * - valid_to is the LAST day the offer works: on that day it is still current.
 * - A missing start date means "already started"; a missing end date means "end unknown",
 *   which is still current (the app shows the end as unknown).
 * `today` is passed in, never read from the database clock, so tests choose the day.
 */
export function isCurrent(today: string): SQL {
  return sql`(${or(isNull(offers.validTo), gte(offers.validTo, today))} and ${or(isNull(offers.validFrom), lte(offers.validFrom, today))})`;
}

/**
 * Escapes the characters that mean something inside LIKE (`\`, `%`, `_`), so a search for "50%"
 * looks for the text "50%" and `%` or `_` cannot be used to match everything. The text itself
 * always travels as a bound parameter, never glued into the SQL.
 */
export function likePattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, "\\$&")}%`;
}

/**
 * The offer's title, its merchant's name or its category's name contains `text`, ignoring
 * letter case, in either language. Subqueries (`exists`) keep the list and the count on the same
 * joins. Plain `ilike`, no extension, so any Postgres host can run it.
 */
export function matchesSearch(text: string): SQL {
  const pattern = likePattern(text);
  return sql`(
    ${offers.titleKa} ilike ${pattern}
    or ${offers.titleEn} ilike ${pattern}
    or exists (
      select 1 from ${merchants}
      left join ${categories} on ${categories.id} = ${merchants.categoryId}
      where ${merchants.id} = ${offers.merchantId}
      and (
        ${merchants.nameKa} ilike ${pattern}
        or ${merchants.nameEn} ilike ${pattern}
        or ${categories.nameKa} ilike ${pattern}
        or ${categories.nameEn} ilike ${pattern}
      )
    )
  )`;
}

/** The offer's merchant is in the category with this slug. An unknown slug matches nothing. */
export function inCategory(categorySlug: string): SQL {
  return sql`exists (
    select 1 from ${merchants}
    inner join ${categories} on ${categories.id} = ${merchants.categoryId}
    where ${merchants.id} = ${offers.merchantId}
    and ${categories.slug} = ${categorySlug}
  )`;
}

/**
 * True when at least one of the offer's eligibility rules matches at least one of the given
 * cards (`cardIds`, which must not be empty):
 * - a card_product rule matches that exact card;
 * - a bank_cards rule matches any card of the offer's own bank;
 * - a network rule matches a card of the offer's own bank with that network.
 * An offer with no rules matches nothing.
 */
export function matchesAnyCard(cardIds: string[]): SQL {
  return sql`exists (
    select 1 from ${offerEligibility}
    where ${offerEligibility.offerId} = ${offers.id}
    and (
      (${offerEligibility.ruleType} = 'card_product'
        and ${inArray(offerEligibility.cardProductId, cardIds)})
      or (${offerEligibility.ruleType} = 'bank_cards'
        and exists (
          select 1 from ${cardProducts}
          where ${inArray(cardProducts.id, cardIds)}
          and ${cardProducts.bankId} = ${offers.bankId}))
      or (${offerEligibility.ruleType} = 'network'
        and exists (
          select 1 from ${cardProducts}
          where ${inArray(cardProducts.id, cardIds)}
          and ${cardProducts.bankId} = ${offers.bankId}
          and ${cardProducts.network} = ${offerEligibility.network}))
    )
  )`;
}
