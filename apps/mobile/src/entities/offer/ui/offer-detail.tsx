import type { Offer } from "@fasdakleba/contracts";
import type { LucideIcon } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Linking, StyleSheet, View } from "react-native";

import { formatAmount, formatDate, localized, pickLanguage } from "@/shared/i18n";
import {
  BenefitChip,
  CardArt,
  GroupedList,
  IconTile,
  icons,
  ListRow,
  SampleTag,
  space,
  Surface,
  Text,
  TextLink,
} from "@/shared/ui";

import { categoryIconKey, type CategoryIconKey } from "../model/category-icon";
import { expiryNote, todayInTbilisi } from "../model/expiry";
import { offerFacts, type OfferFact } from "../model/offer-facts";
import {
  benefitLabel,
  calendarDateToDate,
  conditionsText,
  type MatchedCardInfo,
} from "../model/offer-view";
import { isSafeSourceUrl } from "../model/safe-source-url";
import { expiryText } from "./expiry-text";

const CATEGORY_ICONS: Record<CategoryIconKey, LucideIcon> = {
  pharmacy: icons.Pill,
  supermarket: icons.ShoppingCart,
  restaurants: icons.Utensils,
  fuel: icons.Fuel,
  electronics: icons.Smartphone,
  clothing: icons.Shirt,
  other: icons.Tag,
};

/**
 * Everything the app knows about one offer, in reading order: what it is, the benefit, the
 * conditions, the plain facts (where, minimum spend, cap, dates), which of the user's cards fit,
 * and where it came from. It shows the source link and the last-verified date, like the card.
 */
export function OfferDetail({
  offer,
  matchedCards = [],
}: {
  offer: Offer;
  matchedCards?: MatchedCardInfo[];
}) {
  const { t, i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const benefit = benefitLabel(offer);
  const benefitText =
    benefit.key === "offers.otherBenefit"
      ? t(benefit.key)
      : t(benefit.key, { value: benefit.value });
  const note = expiryNote(offer.endsOn, todayInTbilisi(new Date()));
  const conditions = conditionsText(offer, language);
  const sourceUrl = offer.sourceUrl;

  const factLabel = (fact: OfferFact): string => {
    switch (fact.id) {
      case "channel":
        return t("offer.factChannel");
      case "minSpend":
        return t("offer.factMinSpend");
      case "maxBenefit":
        return t("offer.factMaxBenefit");
      case "starts":
        return t("offer.factStarts");
      case "ends":
        return t("offer.factEnds");
    }
  };
  const factValue = (fact: OfferFact): string => {
    switch (fact.id) {
      case "channel":
        return t(
          fact.channel === "in_store"
            ? "offer.channelInStore"
            : fact.channel === "online"
              ? "offer.channelOnline"
              : "offer.channelBoth",
        );
      case "minSpend":
      case "maxBenefit":
        return t("offer.amountGel", { amount: formatAmount(fact.amount, language) });
      case "starts":
        return formatDate(calendarDateToDate(fact.date), language);
      case "ends":
        return fact.date
          ? formatDate(calendarDateToDate(fact.date), language)
          : t("offers.endUnknown");
    }
  };

  return (
    <View style={styles.page}>
      <Surface style={styles.hero}>
        <View style={styles.header}>
          <IconTile icon={CATEGORY_ICONS[categoryIconKey(offer.merchant.categorySlug)]} />
          <View style={styles.headerText}>
            {offer.isSample ? <SampleTag>{t("offers.sample")}</SampleTag> : null}
            <Text variant="title" weight="semibold" accessibilityRole="header">
              {localized(offer.titleKa, offer.titleEn, language)}
            </Text>
            <Text variant="subhead" tone="muted">
              {localized(offer.bank.nameKa, offer.bank.nameEn, language)} -{" "}
              {localized(offer.merchant.nameKa, offer.merchant.nameEn, language)}
            </Text>
          </View>
        </View>
        <BenefitChip>{benefitText}</BenefitChip>
        {note ? (
          <Text variant="subhead" tone="danger" weight="semibold">
            {expiryText(t, note)}
          </Text>
        ) : null}
      </Surface>

      {conditions ? (
        <Surface style={styles.conditions}>
          <Text variant="footnote" tone="muted" accessibilityRole="header">
            {t("offer.conditions")}
          </Text>
          <Text>{conditions}</Text>
        </Surface>
      ) : null}

      <GroupedList>
        {offerFacts(offer).map((fact) => (
          <ListRow key={fact.id}>
            <Text tone="muted" style={styles.factLabel}>
              {factLabel(fact)}
            </Text>
            <Text weight="semibold" style={styles.factValue}>
              {factValue(fact)}
            </Text>
          </ListRow>
        ))}
      </GroupedList>

      {matchedCards.length > 0 ? (
        <GroupedList title={t("offer.yourCards")}>
          {matchedCards.map((card) => (
            <ListRow key={card.name}>
              <CardArt tierRank={card.tierRank} network={card.network} />
              <Text weight="semibold" style={styles.factLabel}>
                {card.name}
              </Text>
            </ListRow>
          ))}
        </GroupedList>
      ) : null}

      <View style={styles.footer}>
        <Text variant="caption" tone="muted" style={styles.footerText}>
          {t("offers.verified", {
            date: formatDate(new Date(offer.lastVerifiedAt), language, "Asia/Tbilisi"),
          })}
        </Text>
        {isSafeSourceUrl(sourceUrl) ? (
          <TextLink
            label={t("offers.source")}
            onPress={() => void Linking.openURL(sourceUrl).catch(() => undefined)}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: space.lg },
  hero: { gap: space.md },
  header: { flexDirection: "row", gap: space.md },
  headerText: { flex: 1, gap: space.xs },
  conditions: { gap: space.sm },
  factLabel: { flex: 1 },
  factValue: { flexShrink: 1, textAlign: "right" },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  footerText: { flex: 1 },
});
