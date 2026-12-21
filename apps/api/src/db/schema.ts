import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import {
  benefitTypeSchema,
  cardKindSchema,
  cardNetworkSchema,
  eligibilityTypeSchema,
  offerChannelSchema,
} from "@fasdakleba/contracts";

/**
 * The database schema (ADR 0004). Conventions:
 * - table and column names are snake_case;
 * - `id` is an internal uuid, `slug` is the stable public id that apps store on the device;
 * - "enum" columns are plain text with a CHECK constraint, not native Postgres enums,
 *   because a CHECK is easy to change in a later migration and a native enum is not.
 */

// Renders ['a','b'] as the SQL text 'a','b'. Only our own constant lists go in here.
function sqlList(values: readonly string[]) {
  return sql.raw(values.map((value) => `'${value}'`).join(","));
}

export const DATA_PERMISSIONS = ["none", "asked", "granted", "refused"] as const;

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const banks = pgTable(
  "bank",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    nameKa: text("name_ka").notNull(),
    nameEn: text("name_en").notNull(),
    // Whether we may use this bank's offers (ADR 0003). Nothing real is published until "granted".
    dataPermission: text("data_permission").notNull().default("none"),
    isSample: boolean("is_sample").notNull().default(false),
    ...timestamps,
  },
  (table) => [
    check(
      "bank_data_permission_check",
      sql`${table.dataPermission} in (${sqlList(DATA_PERMISSIONS)})`,
    ),
  ],
);

export const cardProducts = pgTable(
  "card_product",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    bankId: uuid("bank_id")
      .notNull()
      .references(() => banks.id),
    nameKa: text("name_ka").notNull(),
    nameEn: text("name_en").notNull(),
    network: text("network").notNull(),
    kind: text("kind").notNull(),
    tierRank: smallint("tier_rank").notNull(),
    isSample: boolean("is_sample").notNull().default(false),
    ...timestamps,
  },
  (table) => [
    check(
      "card_product_network_check",
      sql`${table.network} in (${sqlList(cardNetworkSchema.options)})`,
    ),
    check(
      "card_product_kind_check",
      sql`${table.kind} in (${sqlList(cardKindSchema.options)})`,
    ),
    check("card_product_tier_rank_check", sql`${table.tierRank} >= 1`),
    // Postgres does not index foreign keys by itself; "the cards of a bank" is the common lookup.
    index("card_product_bank_id_idx").on(table.bankId),
  ],
);

/**
 * Our own flat list of shop types (pharmacy, fuel, ...). It is a fixed taxonomy we define,
 * not data copied from a bank, so rows are not marked is_sample.
 */
export const categories = pgTable("category", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameKa: text("name_ka").notNull(),
  nameEn: text("name_en").notNull(),
  // The order the app lists categories in (lowest first).
  sortOrder: smallint("sort_order").notNull(),
  ...timestamps,
});

/**
 * A shop or brand that offers are for. One row per merchant, shared by every bank, so the
 * same shop is never split into several spellings (ADR 0004). No logo columns on purpose.
 */
export const merchants = pgTable(
  "merchant",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    nameKa: text("name_ka").notNull(),
    nameEn: text("name_en").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    websiteUrl: text("website_url"),
    isSample: boolean("is_sample").notNull().default(false),
    ...timestamps,
  },
  (table) => [
    // Same reason as card_product.bank_id: the merchants of a category is a common lookup.
    index("merchant_category_id_idx").on(table.categoryId),
  ],
);

/**
 * One offer: a benefit at a merchant, from a bank, for some cards (ADR 0004). Real offers must
 * have a source_url and last_verified_at (CLAUDE.md), so both are required for every row.
 * Dates are calendar dates (Tbilisi days), not timestamps.
 */
export const offers = pgTable(
  "offer",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    bankId: uuid("bank_id")
      .notNull()
      .references(() => banks.id),
    merchantId: uuid("merchant_id")
      .notNull()
      .references(() => merchants.id),
    titleKa: text("title_ka").notNull(),
    titleEn: text("title_en"),
    conditionsKa: text("conditions_ka"),
    conditionsEn: text("conditions_en"),
    benefitType: text("benefit_type").notNull(),
    // numeric(5,2): exact decimals (7.50), not floating point. The driver returns it as a
    // string, so the service converts it to a number.
    benefitValue: numeric("benefit_value", { precision: 5, scale: 2 }),
    maxBenefitGel: numeric("max_benefit_gel", { precision: 10, scale: 2 }),
    minSpendGel: numeric("min_spend_gel", { precision: 10, scale: 2 }),
    channel: text("channel").notNull(),
    // Both optional. valid_to is the LAST day the offer works (inclusive). Null = unknown.
    validFrom: date("valid_from"),
    validTo: date("valid_to"),
    sourceUrl: text("source_url").notNull(),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }).notNull(),
    isSample: boolean("is_sample").notNull().default(false),
    ...timestamps,
  },
  (table) => [
    check(
      "offer_benefit_type_check",
      sql`${table.benefitType} in (${sqlList(benefitTypeSchema.options)})`,
    ),
    check(
      "offer_channel_check",
      sql`${table.channel} in (${sqlList(offerChannelSchema.options)})`,
    ),
    // "other" has no number; the percent types need a number above 0 and at most 100.
    // "is not null" is explicit on purpose: in SQL, NULL > 0 is NULL, and a CHECK lets NULL pass.
    check(
      "offer_benefit_value_check",
      sql`(${table.benefitType} = 'other' and ${table.benefitValue} is null) or (${table.benefitType} in ('cashback_percent', 'discount_percent') and ${table.benefitValue} is not null and ${table.benefitValue} > 0 and ${table.benefitValue} <= 100)`,
    ),
    check(
      "offer_max_benefit_check",
      sql`${table.maxBenefitGel} is null or ${table.maxBenefitGel} > 0`,
    ),
    check(
      "offer_min_spend_check",
      sql`${table.minSpendGel} is null or ${table.minSpendGel} >= 0`,
    ),
    check(
      "offer_valid_range_check",
      sql`${table.validFrom} is null or ${table.validTo} is null or ${table.validTo} >= ${table.validFrom}`,
    ),
    check("offer_source_url_check", sql`${table.sourceUrl} ~ '^https?://'`),
    // Matches the order of the offers list (ending soonest first, unknown end last, then slug):
    // an ascending index already puts NULLs last in Postgres. A page can then be read straight
    // from the index instead of sorting every offer.
    index("offer_list_order_idx").on(table.validTo, table.slug),
    index("offer_bank_id_idx").on(table.bankId),
    index("offer_merchant_id_idx").on(table.merchantId),
  ],
);

/**
 * Which cards an offer is for, one row per rule. Three kinds, and each fills exactly the
 * columns it needs (the CHECK below enforces that):
 * - card_product: card_product_id set;
 * - bank_cards:   neither set (every card of the offer's bank);
 * - network:      network set (that network's cards of the offer's bank).
 * An offer with no rules applies to nobody.
 * Known limit: the database does not check that a card_product rule's card belongs to the
 * offer's bank; the seed and a test check it, and the Phase 6 importers must too.
 */
export const offerEligibility = pgTable(
  "offer_eligibility",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    offerId: uuid("offer_id")
      .notNull()
      .references(() => offers.id, { onDelete: "cascade" }),
    ruleType: text("rule_type").notNull(),
    cardProductId: uuid("card_product_id").references(() => cardProducts.id),
    network: text("network"),
    ...timestamps,
  },
  (table) => [
    check(
      "offer_eligibility_rule_type_check",
      sql`${table.ruleType} in (${sqlList(eligibilityTypeSchema.options)})`,
    ),
    check(
      "offer_eligibility_shape_check",
      sql`(${table.ruleType} = 'card_product' and ${table.cardProductId} is not null and ${table.network} is null) or (${table.ruleType} = 'bank_cards' and ${table.cardProductId} is null and ${table.network} is null) or (${table.ruleType} = 'network' and ${table.network} is not null and ${table.cardProductId} is null)`,
    ),
    check(
      "offer_eligibility_network_check",
      sql`${table.network} is null or ${table.network} in (${sqlList(cardNetworkSchema.options)})`,
    ),
    // NULLS NOT DISTINCT: two "bank_cards" rows (both with null columns) count as duplicates.
    unique("offer_eligibility_unique")
      .on(table.offerId, table.ruleType, table.cardProductId, table.network)
      .nullsNotDistinct(),
    index("offer_eligibility_card_product_id_idx").on(table.cardProductId),
  ],
);
