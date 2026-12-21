import type { CardKind, CardNetwork } from "@fasdakleba/contracts";
import type { Database } from "./client.js";
import { banks, cardProducts } from "./schema.js";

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

/**
 * Inserts the sample data, or updates it if it is already there (matched by slug), so
 * running it twice leaves exactly the same rows. It runs in one transaction: all or nothing.
 */
export async function seedSampleData(db: Database): Promise<void> {
  await db.transaction(async (tx) => {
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
  });
}
