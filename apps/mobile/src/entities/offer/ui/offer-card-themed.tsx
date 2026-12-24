import type { CardNetwork, Offer } from "@fasdakleba/contracts";
import type { LucideIcon } from "lucide-react-native";
import { Linking, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { formatDate, localized, pickLanguage } from "@/shared/i18n";
import {
  BenefitChip,
  CardArt,
  FanIn,
  IconTile,
  icons,
  SampleTag,
  space,
  Surface,
  Text,
  TextLink,
  useTheme,
} from "@/shared/ui";

import { categoryIconKey, type CategoryIconKey } from "../model/category-icon";
import { benefitLabel, calendarDateToDate } from "../model/offer-view";
import { isSafeSourceUrl } from "../model/safe-source-url";

// The offer card of ADR 0006, decision 3. It sits BESIDE the old offer-card.tsx on purpose: the
// real screens are not themed until slice 4.6, and this card in a dark theme on a still-white
// screen would look broken. Slice 4.6 swaps it in, deletes the old card and renames this one.
// It shows what the old one showed: bank, end date (or that it is unknown), the source, when it
// was last verified, and a label on sample data.
const CATEGORY_ICONS: Record<CategoryIconKey, LucideIcon> = {
  pharmacy: icons.Pill,
  supermarket: icons.ShoppingCart,
  restaurants: icons.Utensils,
  fuel: icons.Fuel,
  electronics: icons.Smartphone,
  clothing: icons.Shirt,
  other: icons.Tag,
};

/** A card of the user's that this offer applies to. The screen builds these, because card names
 *  and tiers belong to the bank data and this slice may not import another slice. */
// Distance from one mini card's left edge to the next: its width plus the row gap (space.sm).
const MINI_STEP = 30 + space.sm;

export type MatchedCard = { name: string; tierRank: number; network: CardNetwork };

export function ThemedOfferCard({
  offer,
  matchedCards = [],
}: {
  offer: Offer;
  matchedCards?: MatchedCard[];
}) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const language = pickLanguage(i18n.language);
  const benefit = benefitLabel(offer);
  const benefitText =
    benefit.key === "offers.otherBenefit"
      ? t(benefit.key)
      : t(benefit.key, { value: benefit.value });
  const sourceUrl = offer.sourceUrl;

  return (
    <Surface style={styles.card}>
      <View style={styles.header}>
        <IconTile icon={CATEGORY_ICONS[categoryIconKey(offer.merchant.categorySlug)]} />
        <View style={styles.headerText}>
          {offer.isSample ? <SampleTag>{t("offers.sample")}</SampleTag> : null}
          <Text variant="headline" weight="semibold">
            {localized(offer.titleKa, offer.titleEn, language)}
          </Text>
          <Text variant="subhead" tone="muted">
            {localized(offer.bank.nameKa, offer.bank.nameEn, language)} -{" "}
            {localized(offer.merchant.nameKa, offer.merchant.nameEn, language)}
          </Text>
        </View>
      </View>

      <BenefitChip>{benefitText}</BenefitChip>

      {matchedCards.length > 0 ? (
        <View style={styles.matched}>
          {matchedCards.map((card, index) => (
            <FanIn key={card.name} index={index} step={MINI_STEP} animate>
              <CardArt tierRank={card.tierRank} network={card.network} size="mini" />
            </FanIn>
          ))}
          <Text variant="footnote" tone="muted" style={styles.matchedText}>
            {t("offers.matched", {
              names: matchedCards.map((card) => card.name).join(", "),
            })}
          </Text>
        </View>
      ) : null}

      <View style={[styles.hairline, { backgroundColor: theme.color.border.hairline }]} />

      <View style={styles.footer}>
        <View style={styles.footerText}>
          <Text variant="subhead" weight="semibold">
            {offer.endsOn
              ? t("offers.until", {
                  date: formatDate(calendarDateToDate(offer.endsOn), language),
                })
              : t("offers.endUnknown")}
          </Text>
          <Text variant="caption" tone="muted">
            {t("offers.verified", {
              date: formatDate(new Date(offer.lastVerifiedAt), language, "Asia/Tbilisi"),
            })}
          </Text>
        </View>
        {isSafeSourceUrl(sourceUrl) ? (
          <TextLink
            label={t("offers.source")}
            onPress={() => void Linking.openURL(sourceUrl).catch(() => undefined)}
          />
        ) : null}
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md },
  header: { flexDirection: "row", gap: space.md },
  headerText: { flex: 1, gap: space.xs },
  matched: { flexDirection: "row", alignItems: "center", gap: space.sm },
  matchedText: { flex: 1 },
  hairline: { height: StyleSheet.hairlineWidth },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  footerText: { flex: 1, gap: space.xs },
});
