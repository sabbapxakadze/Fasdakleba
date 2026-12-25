import type { Bank, CardNetwork } from "@fasdakleba/contracts";

import type { Language } from "@/shared/i18n/language";
import { localized } from "@/shared/i18n/localized";

export type CardInfo = { name: string; tierRank: number; network: CardNetwork };

/** Every card product by slug, with the name in the current language, for screens that show cards. */
export function buildCardInfoMap(
  banks: readonly Bank[],
  language: Language,
): Map<string, CardInfo> {
  return new Map(
    banks.flatMap((bank) =>
      bank.cardProducts.map(
        (card) =>
          [
            card.slug,
            {
              name: localized(card.nameKa, card.nameEn, language),
              tierRank: card.tierRank,
              network: card.network,
            },
          ] as const,
      ),
    ),
  );
}
