import { eq, inArray } from "drizzle-orm";
import type { BenefitType, OfferChannel } from "@fasdakleba/contracts";
import { addDays, todayInTbilisi } from "../modules/offers/offer-rules.js";
import type { DbExecutor } from "./client.js";
import { banks, cardProducts, merchants, offerEligibility, offers } from "./schema.js";

/**
 * Obviously fake offers, one per case the rules must handle (CLAUDE.md: offer data is never
 * invented; these are labelled as samples and point at example.com, a name reserved for
 * examples). Their dates are computed from the day the seed runs, so running it again
 * refreshes them. The Georgian wording is the author's and has not been checked.
 */
type Rule =
  | { ruleType: "card_product"; cardSlug: string }
  | { ruleType: "bank_cards" }
  | { ruleType: "network"; network: "visa" | "mastercard" | "other" };

interface SampleOffer {
  slug: string;
  bankSlug: string;
  merchantSlug: string;
  titleKa: string;
  titleEn: string;
  conditionsKa: string | null;
  conditionsEn: string | null;
  benefitType: BenefitType;
  benefitValue: string | null;
  maxBenefitGel: string | null;
  minSpendGel: string | null;
  channel: OfferChannel;
  validFrom: string | null;
  validTo: string | null;
  rules: Rule[];
}

/** What each sample offer is for. Statuses are as of the day the seed runs. */
export function buildSampleOffers(today: string): SampleOffer[] {
  return [
    {
      // Active, one specific card, with a cap and a minimum spend.
      slug: "sample-offer-pharmacy-card",
      bankSlug: "sample-bank-1",
      merchantSlug: "test-pharmacy-1",
      titleKa: "5% ქეშბექი სატესტო აფთიაქში",
      titleEn: "5% cashback at Test Pharmacy 1",
      conditionsKa: "სატესტო პირობები: მინიმუმ 20 ლარი.",
      conditionsEn: "Sample conditions: spend at least 20 GEL.",
      benefitType: "cashback_percent",
      benefitValue: "5.00",
      maxBenefitGel: "30.00",
      minSpendGel: "20.00",
      channel: "in_store",
      validFrom: addDays(today, -10),
      validTo: addDays(today, 20),
      rules: [{ ruleType: "card_product", cardSlug: "sample-bank-1-sample-premium" }],
    },
    {
      // Active, ends in 3 days, every card of the bank.
      slug: "sample-offer-supermarket-bankwide",
      bankSlug: "sample-bank-2",
      merchantSlug: "test-supermarket",
      titleKa: "3% ფასდაკლება სატესტო სუპერმარკეტში",
      titleEn: "3% off at Test Supermarket",
      conditionsKa: null,
      conditionsEn: null,
      benefitType: "discount_percent",
      benefitValue: "3.00",
      maxBenefitGel: null,
      minSpendGel: null,
      channel: "both",
      validFrom: addDays(today, -5),
      validTo: addDays(today, 3),
      rules: [{ ruleType: "bank_cards" }],
    },
    {
      // Active, end date unknown, one network of the bank.
      slug: "sample-offer-fuel-network",
      bankSlug: "sample-bank-2",
      merchantSlug: "test-fuel-station",
      titleKa: "2% ქეშბექი სატესტო ბენზინგასამართზე",
      titleEn: "2% cashback at Test Fuel Station",
      conditionsKa: null,
      conditionsEn: null,
      benefitType: "cashback_percent",
      benefitValue: "2.00",
      maxBenefitGel: null,
      minSpendGel: null,
      channel: "in_store",
      validFrom: addDays(today, -30),
      validTo: null,
      rules: [{ ruleType: "network", network: "mastercard" }],
    },
    {
      // Active, a benefit that is not a percentage.
      slug: "sample-offer-restaurant-other",
      bankSlug: "sample-bank-1",
      merchantSlug: "test-restaurant",
      titleKa: "უფასო დესერტი სატესტო რესტორანში",
      titleEn: "Free dessert at Test Restaurant",
      conditionsKa: null,
      conditionsEn: null,
      benefitType: "other",
      benefitValue: null,
      maxBenefitGel: null,
      minSpendGel: null,
      channel: "in_store",
      validFrom: null,
      validTo: addDays(today, 10),
      rules: [{ ruleType: "bank_cards" }],
    },
    {
      // EXPIRED yesterday: must never be shown.
      slug: "sample-offer-electronics-expired",
      bankSlug: "sample-bank-3",
      merchantSlug: "test-electronics-shop",
      titleKa: "10% ქეშბექი სატესტო ელექტრონიკის მაღაზიაში",
      titleEn: "10% cashback at Test Electronics Shop",
      conditionsKa: null,
      conditionsEn: null,
      benefitType: "cashback_percent",
      benefitValue: "10.00",
      maxBenefitGel: null,
      minSpendGel: null,
      channel: "online",
      validFrom: addDays(today, -40),
      validTo: addDays(today, -1),
      rules: [{ ruleType: "bank_cards" }],
    },
    {
      // UPCOMING: starts in 5 days, must not be shown yet.
      slug: "sample-offer-pharmacy-upcoming",
      bankSlug: "sample-bank-1",
      merchantSlug: "test-pharmacy-2",
      titleKa: "7% ქეშბექი სატესტო აფთიაქში 2",
      titleEn: "7% cashback at Test Pharmacy 2",
      conditionsKa: null,
      conditionsEn: null,
      benefitType: "cashback_percent",
      benefitValue: "7.00",
      maxBenefitGel: null,
      minSpendGel: null,
      channel: "in_store",
      validFrom: addDays(today, 5),
      validTo: addDays(today, 35),
      rules: [{ ruleType: "card_product", cardSlug: "sample-bank-1-sample-basic" }],
    },
    {
      // Ends TODAY: the last day still counts, so it must be shown.
      slug: "sample-offer-supermarket-ends-today",
      bankSlug: "sample-bank-3",
      merchantSlug: "test-supermarket",
      titleKa: "4% ქეშბექი სატესტო სუპერმარკეტში (ბოლო დღე)",
      titleEn: "4% cashback at Test Supermarket (last day)",
      conditionsKa: null,
      conditionsEn: null,
      benefitType: "cashback_percent",
      benefitValue: "4.00",
      maxBenefitGel: null,
      minSpendGel: null,
      channel: "online",
      validFrom: addDays(today, -7),
      validTo: today,
      rules: [{ ruleType: "bank_cards" }],
    },
  ];
}

/**
 * Inserts or updates the sample offers (matched by slug) and replaces each offer's eligibility
 * rules, so running it twice leaves exactly the same rows. Banks, cards and merchants must
 * already exist (seedSampleData creates them first).
 */
export async function seedSampleOffers(db: DbExecutor, now: Date): Promise<void> {
  const today = todayInTbilisi(now);
  const sampleOffers = buildSampleOffers(today);

  const bankIds = await idsBySlug(
    db,
    banks,
    sampleOffers.map((o) => o.bankSlug),
  );
  const merchantIds = await idsBySlug(
    db,
    merchants,
    sampleOffers.map((o) => o.merchantSlug),
  );
  const cardSlugs = sampleOffers.flatMap((o) =>
    o.rules.flatMap((rule) => (rule.ruleType === "card_product" ? [rule.cardSlug] : [])),
  );
  const cardIds = await idsBySlug(db, cardProducts, cardSlugs);

  for (const sample of sampleOffers) {
    const fields = {
      bankId: need(bankIds, sample.bankSlug),
      merchantId: need(merchantIds, sample.merchantSlug),
      titleKa: sample.titleKa,
      titleEn: sample.titleEn,
      conditionsKa: sample.conditionsKa,
      conditionsEn: sample.conditionsEn,
      benefitType: sample.benefitType,
      benefitValue: sample.benefitValue,
      maxBenefitGel: sample.maxBenefitGel,
      minSpendGel: sample.minSpendGel,
      channel: sample.channel,
      validFrom: sample.validFrom,
      validTo: sample.validTo,
      sourceUrl: `https://example.com/${sample.slug}`,
      lastVerifiedAt: now,
      isSample: true,
    };
    const [row] = await db
      .insert(offers)
      .values({ slug: sample.slug, ...fields })
      .onConflictDoUpdate({ target: offers.slug, set: fields })
      .returning({ id: offers.id });
    if (!row) throw new Error(`Seed failed for offer ${sample.slug}`);

    await db.delete(offerEligibility).where(eq(offerEligibility.offerId, row.id));
    await db.insert(offerEligibility).values(
      sample.rules.map((rule) => ({
        offerId: row.id,
        ruleType: rule.ruleType,
        cardProductId:
          rule.ruleType === "card_product" ? need(cardIds, rule.cardSlug) : null,
        network: rule.ruleType === "network" ? rule.network : null,
      })),
    );
  }
}

async function idsBySlug(
  db: DbExecutor,
  table: typeof banks | typeof merchants | typeof cardProducts,
  slugs: string[],
): Promise<Map<string, string>> {
  if (slugs.length === 0) return new Map();
  const rows = await db
    .select({ id: table.id, slug: table.slug })
    .from(table)
    .where(inArray(table.slug, [...new Set(slugs)]));
  return new Map(rows.map((row) => [row.slug, row.id]));
}

function need(map: Map<string, string>, slug: string): string {
  const id = map.get(slug);
  if (!id) throw new Error(`Seed needs "${slug}" but it is not in the database`);
  return id;
}
