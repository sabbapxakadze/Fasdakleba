import type { CardKind, CardNetwork } from "@fasdakleba/contracts";
import type { Database } from "./client.js";
import { seedSampleOffers } from "./sample-offers.js";
import { banks, cardProducts, categories, merchants } from "./schema.js";

/**
 * Obviously fake development data (CLAUDE.md: offer data is never invented). These are not
 * real banks or real cards, and every row is marked is_sample so the UI can label it.
 * Real banks are added only when ADR 0003 allows using their data.
 */
interface SampleCard {
  nameKa: string;
  nameEn: string;
  network: CardNetwork;
  kind: CardKind;
  tierRank: number;
}

interface SampleBank {
  slug: string;
  nameKa: string;
  nameEn: string;
  cards: SampleCard[];
}

function sampleBank(n: number, cards: SampleCard[]): SampleBank {
  return {
    slug: `sample-bank-${n}`,
    nameKa: `სატესტო ბანკი ${n}`,
    nameEn: `Sample Bank ${n}`,
    cards,
  };
}

function cardSlug(bank: SampleBank, card: SampleCard): string {
  return `${bank.slug}-${card.nameEn.toLowerCase().replace(/\s+/g, "-")}`;
}

export const SAMPLE_BANKS: SampleBank[] = [
  sampleBank(1, [
    {
      nameKa: "სატესტო ბაზისური",
      nameEn: "Sample Basic",
      network: "visa",
      kind: "debit",
      tierRank: 1,
    },
    {
      nameKa: "სატესტო პრემიუმი",
      nameEn: "Sample Premium",
      network: "visa",
      kind: "credit",
      tierRank: 2,
    },
  ]),
  sampleBank(2, [
    {
      nameKa: "სატესტო ბაზისური",
      nameEn: "Sample Basic",
      network: "mastercard",
      kind: "debit",
      tierRank: 1,
    },
    {
      nameKa: "სატესტო ოქროს",
      nameEn: "Sample Gold",
      network: "mastercard",
      kind: "credit",
      tierRank: 2,
    },
    {
      nameKa: "სატესტო პრემიუმი",
      nameEn: "Sample Premium",
      network: "mastercard",
      kind: "credit",
      tierRank: 3,
    },
  ]),
  sampleBank(3, [
    {
      nameKa: "სატესტო ბაზისური",
      nameEn: "Sample Basic",
      network: "other",
      kind: "debit",
      tierRank: 1,
    },
  ]),
];

interface SeedCategory {
  slug: string;
  nameKa: string;
  nameEn: string;
}

interface SampleMerchant {
  slug: string;
  nameKa: string;
  nameEn: string;
  categorySlug: string;
}

/**
 * Our own shop-type list. These are not fake data (they are a taxonomy we define), so they
 * are not marked is_sample. The Georgian wording is the author's and has not been checked
 * by a Georgian speaker yet.
 */
export const SEED_CATEGORIES: SeedCategory[] = [
  { slug: "pharmacy", nameKa: "აფთიაქი", nameEn: "Pharmacy" },
  { slug: "supermarket", nameKa: "სუპერმარკეტი", nameEn: "Supermarket" },
  { slug: "fuel", nameKa: "საწვავი", nameEn: "Fuel" },
  { slug: "restaurants", nameKa: "რესტორნები", nameEn: "Restaurants" },
  { slug: "electronics", nameKa: "ელექტრონიკა", nameEn: "Electronics" },
  { slug: "clothing", nameKa: "ტანსაცმელი", nameEn: "Clothing" },
];

/** Obviously fake merchants. "clothing" deliberately has none, to test an empty category. */
export const SAMPLE_MERCHANTS: SampleMerchant[] = [
  {
    slug: "test-pharmacy-1",
    nameKa: "სატესტო აფთიაქი 1",
    nameEn: "Test Pharmacy 1",
    categorySlug: "pharmacy",
  },
  {
    slug: "test-pharmacy-2",
    nameKa: "სატესტო აფთიაქი 2",
    nameEn: "Test Pharmacy 2",
    categorySlug: "pharmacy",
  },
  {
    slug: "test-supermarket",
    nameKa: "სატესტო სუპერმარკეტი",
    nameEn: "Test Supermarket",
    categorySlug: "supermarket",
  },
  {
    slug: "test-fuel-station",
    nameKa: "სატესტო ბენზინგასამართი",
    nameEn: "Test Fuel Station",
    categorySlug: "fuel",
  },
  {
    slug: "test-restaurant",
    nameKa: "სატესტო რესტორანი",
    nameEn: "Test Restaurant",
    categorySlug: "restaurants",
  },
  {
    slug: "test-electronics-shop",
    nameKa: "სატესტო ელექტრონიკის მაღაზია",
    nameEn: "Test Electronics Shop",
    categorySlug: "electronics",
  },
];

/**
 * Inserts the sample data, or updates it if it is already there (matched by slug), so
 * running it twice leaves exactly the same rows. It runs in one transaction: all or nothing.
 * `now` sets the dates of the sample offers; tests pass a fixed moment.
 */
export async function seedSampleData(
  db: Database,
  now: Date = new Date(),
): Promise<void> {
  await db.transaction(async (tx) => {
    const categoryIds = new Map<string, string>();
    for (const [index, category] of SEED_CATEGORIES.entries()) {
      const fields = {
        nameKa: category.nameKa,
        nameEn: category.nameEn,
        sortOrder: index + 1,
      };
      const [row] = await tx
        .insert(categories)
        .values({ slug: category.slug, ...fields })
        .onConflictDoUpdate({ target: categories.slug, set: fields })
        .returning({ id: categories.id });
      if (!row) throw new Error(`Seed failed for category ${category.slug}`);
      categoryIds.set(category.slug, row.id);
    }

    for (const merchant of SAMPLE_MERCHANTS) {
      const categoryId = categoryIds.get(merchant.categorySlug);
      if (!categoryId) throw new Error(`Unknown category ${merchant.categorySlug}`);
      const fields = {
        nameKa: merchant.nameKa,
        nameEn: merchant.nameEn,
        categoryId,
        isSample: true,
      };
      await tx
        .insert(merchants)
        .values({ slug: merchant.slug, ...fields })
        .onConflictDoUpdate({ target: merchants.slug, set: fields });
    }

    for (const bank of SAMPLE_BANKS) {
      const bankFields = { nameKa: bank.nameKa, nameEn: bank.nameEn, isSample: true };
      const [row] = await tx
        .insert(banks)
        .values({ slug: bank.slug, ...bankFields })
        .onConflictDoUpdate({ target: banks.slug, set: bankFields })
        .returning({ id: banks.id });
      if (!row) throw new Error(`Seed failed for bank ${bank.slug}`);

      for (const card of bank.cards) {
        const cardFields = { ...card, bankId: row.id, isSample: true };
        await tx
          .insert(cardProducts)
          .values({ slug: cardSlug(bank, card), ...cardFields })
          .onConflictDoUpdate({ target: cardProducts.slug, set: cardFields });
      }
    }

    await seedSampleOffers(tx, now);
  });
}
