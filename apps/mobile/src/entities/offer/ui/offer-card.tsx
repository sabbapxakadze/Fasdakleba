import type { CardNetwork, Offer } from "@fasdakleba/contracts";
import type { LucideIcon } from "lucide-react-native";
import { Linking, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { formatDate, localized, pickLanguage } from "@/shared/i18n";
import {
  BenefitChip,
  BookmarkButton,
  CardArt,
  FanIn,
  Icon,
  IconTile,
  PressableScale,
  icons,
  SampleTag,
  space,
  Surface,
  Text,
  TextLink,
  useTheme,
} from "@/shared/ui";

import { categoryIconKey, type CategoryIconKey } from "../model/category-icon";
import { expiryNote, todayInTbilisi } from "../model/expiry";
import { benefitLabel, calendarDateToDate } from "../model/offer-view";
import { isSafeSourceUrl } from "../model/safe-source-url";
import { expiryText } from "./expiry-text";

// The offer card of ADR 0006, decision 3. It always shows the bank, the end date (or that it is
// unknown), the source, when the offer was last verified, and a label on sample data.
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

export function OfferCard({
  offer,
  matchedCards = [],
  onOpen,
  saved,
  onToggleSave,
  saveDisabled = false,
}: {
  offer: Offer;
  matchedCards?: MatchedCard[];
  /** Makes the top of the card (the part that says what the offer is) open the detail screen. */
  onOpen?: () => void;
  /** Whether the offer is saved on this phone. The bookmark shows only with `onToggleSave`. */
  saved?: boolean;
  onToggleSave?: () => void;
  /** True when the saved list is full and this offer is not in it. */
  saveDisabled?: boolean;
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
  const note = expiryNote(offer.endsOn, todayInTbilisi(new Date()));
  const title = localized(offer.titleKa, offer.titleEn, language);

  const header = (
    <View style={styles.header}>
      <IconTile icon={CATEGORY_ICONS[categoryIconKey(offer.merchant.categorySlug)]} />
      <View style={styles.headerText}>
        {offer.isSample ? <SampleTag>{t("offers.sample")}</SampleTag> : null}
        <Text variant="headline" weight="semibold">
          {title}
        </Text>
        <Text variant="subhead" tone="muted">
          {localized(offer.bank.nameKa, offer.bank.nameEn, language)} -{" "}
          {localized(offer.merchant.nameKa, offer.merchant.nameEn, language)}
        </Text>
      </View>
      {onOpen ? <Icon icon={icons.ChevronRight} tone="muted" size={20} /> : null}
    </View>
  );

  return (
    <Surface style={styles.card}>
      <View style={styles.top}>
        <View style={styles.topMain}>
          {onOpen ? (
            <PressableScale
              scaleTo={0.99}
              accessibilityRole="button"
              accessibilityLabel={`${title}. ${t("offers.openDetails")}`}
              onPress={onOpen}
            >
              {header}
            </PressableScale>
          ) : (
            header
          )}
        </View>
        {onToggleSave ? (
          <BookmarkButton
            saved={saved ?? false}
            disabled={saveDisabled}
            label={t(saved ? "offers.unsave" : "offers.save")}
            onPress={onToggleSave}
          />
        ) : null}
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
          {note ? (
            <Text variant="subhead" tone="danger" weight="semibold">
              {expiryText(t, note)}
            </Text>
          ) : null}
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
  top: { flexDirection: "row", alignItems: "flex-start", gap: space.xs },
  topMain: { flex: 1 },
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
