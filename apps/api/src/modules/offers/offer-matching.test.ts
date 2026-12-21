import type { Eligibility } from "@fasdakleba/contracts";
import { describe, expect, it } from "vitest";
import { matchingCardSlugs, type SelectedCard } from "./offer-matching.js";

const aVisa: SelectedCard = { slug: "a-visa", bankSlug: "bank-a", network: "visa" };
const aMc: SelectedCard = { slug: "a-mc", bankSlug: "bank-a", network: "mastercard" };
const bVisa: SelectedCard = { slug: "b-visa", bankSlug: "bank-b", network: "visa" };

const specific = (cardProductSlug: string): Eligibility => ({
  type: "card_product",
  cardProductSlug,
});
const bankCards: Eligibility = { type: "bank_cards" };
const network = (n: "visa" | "mastercard" | "other"): Eligibility => ({
  type: "network",
  network: n,
});

// Why these tests exist: this is the rule that decides which offers a person sees for the
// cards they own. A wrong match shows an offer they cannot use, or hides one they can. Each
// rule has a test on the side where it applies and the side where it must not.
describe("matchingCardSlugs", () => {
  it("matches a card rule only for exactly that card", () => {
    expect(matchingCardSlugs([specific("a-visa")], "bank-a", [aVisa, aMc])).toEqual([
      "a-visa",
    ]);
  });

  it("matches a bank-cards rule for every card of the offer's bank", () => {
    expect(matchingCardSlugs([bankCards], "bank-a", [aVisa, aMc, bVisa])).toEqual([
      "a-visa",
      "a-mc",
    ]);
  });

  it("matches a network rule only for that network's cards of the offer's own bank", () => {
    expect(matchingCardSlugs([network("visa")], "bank-a", [aVisa, aMc])).toEqual([
      "a-visa",
    ]);
  });

  it("does NOT match a network rule for another bank's card of that network", () => {
    // bank B's Visa card must not get bank A's "Visa cards" offer
    expect(matchingCardSlugs([network("visa")], "bank-a", [bVisa])).toEqual([]);
  });

  it("does NOT match a card rule for a different card of the same bank", () => {
    expect(matchingCardSlugs([specific("a-visa")], "bank-a", [aMc])).toEqual([]);
  });

  it("matches nothing when the offer has no rules", () => {
    expect(matchingCardSlugs([], "bank-a", [aVisa, aMc, bVisa])).toEqual([]);
  });

  it("matches nothing when the caller has no cards", () => {
    expect(matchingCardSlugs([bankCards], "bank-a", [])).toEqual([]);
  });

  it("lists a card once even when several rules match it", () => {
    expect(
      matchingCardSlugs([bankCards, network("visa"), specific("a-visa")], "bank-a", [
        aVisa,
      ]),
    ).toEqual(["a-visa"]);
  });

  it("keeps the order the cards were given in", () => {
    expect(matchingCardSlugs([bankCards], "bank-a", [aMc, aVisa])).toEqual([
      "a-mc",
      "a-visa",
    ]);
  });
});
