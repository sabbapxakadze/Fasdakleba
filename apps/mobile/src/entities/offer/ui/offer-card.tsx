import type { Offer } from "@fasdakleba/contracts";
import { Linking, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { formatDate, localized, pickLanguage } from "@/shared/i18n";

import { benefitLabel, calendarDateToDate } from "../model/offer-view";

// A plain card. Looks are decided in Phase 4 (design); this one only has to be correct:
// it always shows the bank, the end date (or that it is unknown), the source and when the
// offer was last verified, and it labels sample data.
export function OfferCard({ offer }: { offer: Offer }) {
  const { t, i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const benefit = benefitLabel(offer);
  const benefitText =
    benefit.key === "offers.otherBenefit"
      ? t(benefit.key)
      : t(benefit.key, { value: benefit.value });

  return (
    <View style={styles.card}>
      {offer.isSample ? <Text style={styles.sample}>{t("offers.sample")}</Text> : null}
      <Text style={styles.title}>
        {localized(offer.titleKa, offer.titleEn, language)}
      </Text>
      <Text>
        {localized(offer.bank.nameKa, offer.bank.nameEn, language)} -{" "}
        {localized(offer.merchant.nameKa, offer.merchant.nameEn, language)}
      </Text>
      <Text>{benefitText}</Text>
      <Text>
        {offer.endsOn
          ? t("offers.until", {
              date: formatDate(calendarDateToDate(offer.endsOn), language),
            })
          : t("offers.endUnknown")}
      </Text>
      <Text style={styles.small}>
        {t("offers.verified", {
          date: formatDate(new Date(offer.lastVerifiedAt), language, "Asia/Tbilisi"),
        })}
      </Text>
      <Text
        accessibilityRole="link"
        style={styles.link}
        onPress={() => void Linking.openURL(offer.sourceUrl)}
      >
        {t("offers.source")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: "#bbb", borderRadius: 8, padding: 12, gap: 4 },
  title: { fontSize: 17, fontWeight: "600" },
  sample: { fontWeight: "700", color: "#a00" },
  small: { fontSize: 12 },
  link: { color: "#06c", minHeight: 44, textAlignVertical: "center", paddingTop: 12 },
});
