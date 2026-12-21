import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { cardKindSchema, cardNetworkSchema } from "@fasdakleba/contracts";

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
