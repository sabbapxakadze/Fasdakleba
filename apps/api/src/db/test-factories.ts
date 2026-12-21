import type { Database } from "./client.js";
import {
  banks,
  cardProducts,
  categories,
  merchants,
  offerEligibility,
  offers,
} from "./schema.js";

/**
 * Small helpers that insert one row with sensible defaults and return its id, so a test
 * states only what matters to it. Every default is overridable.
 */
export async function addBank(
  db: Database,
  slug: string,
  overrides: Partial<typeof banks.$inferInsert> = {},
): Promise<string> {
  const [row] = await db
    .insert(banks)
    .values({ slug, nameKa: `ka-${slug}`, nameEn: slug, ...overrides })
    .returning({ id: banks.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

export async function addCategory(db: Database, slug = "pharmacy"): Promise<string> {
  const [row] = await db
    .insert(categories)
    .values({ slug, nameKa: `ka-${slug}`, nameEn: slug, sortOrder: 1 })
    .returning({ id: categories.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

export async function addMerchant(
  db: Database,
  categoryId: string,
  slug = "shop",
): Promise<string> {
  const [row] = await db
    .insert(merchants)
    .values({ slug, nameKa: `ka-${slug}`, nameEn: slug, categoryId })
    .returning({ id: merchants.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

export async function addCard(
  db: Database,
  bankId: string,
  slug: string,
  network: string = "visa",
): Promise<string> {
  const [row] = await db
    .insert(cardProducts)
    .values({
      slug,
      bankId,
      nameKa: `ka-${slug}`,
      nameEn: slug,
      network,
      kind: "debit",
      tierRank: 1,
    })
    .returning({ id: cardProducts.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

/** The values of a valid offer. Tests override the one field they want to break. */
export function offerValues(
  bankId: string,
  merchantId: string,
  overrides: Partial<typeof offers.$inferInsert> = {},
): typeof offers.$inferInsert {
  return {
    slug: "offer-1",
    bankId,
    merchantId,
    titleKa: "შეთავაზება",
    benefitType: "cashback_percent",
    benefitValue: "5.00",
    channel: "in_store",
    sourceUrl: "https://example.com/offer-1",
    lastVerifiedAt: new Date("2026-12-01T00:00:00Z"),
    // Sample by default: only the permission tests need a real (non-sample) offer.
    isSample: true,
    ...overrides,
  };
}

export async function addOffer(
  db: Database,
  bankId: string,
  merchantId: string,
  overrides: Partial<typeof offers.$inferInsert> = {},
): Promise<string> {
  const [row] = await db
    .insert(offers)
    .values(offerValues(bankId, merchantId, overrides))
    .returning({ id: offers.id });
  if (!row) throw new Error("insert failed");
  return row.id;
}

export async function addRule(
  db: Database,
  offerId: string,
  rule: { ruleType: string; cardProductId?: string; network?: string },
): Promise<void> {
  await db.insert(offerEligibility).values({
    offerId,
    ruleType: rule.ruleType,
    cardProductId: rule.cardProductId ?? null,
    network: rule.network ?? null,
  });
}
