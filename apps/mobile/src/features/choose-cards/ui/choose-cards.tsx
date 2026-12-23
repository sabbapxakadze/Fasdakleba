import type { Bank, CardProduct } from "@fasdakleba/contracts";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Button,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useBanks } from "@/entities/bank";
import { keepKnownCards, useMyCards } from "@/entities/my-cards";
import { errorText } from "@/shared/api/error-text";
import { formatDateTime, localized, pickLanguage } from "@/shared/i18n";

type Section = { bank: Bank; data: CardProduct[] };

// One screen: banks are sections, cards are tickable rows. Looks come in Phase 4; this only has
// to be correct and reachable (tap targets are at least 44 pt high).
export function ChooseCards() {
  const { t, i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const banks = useBanks();
  const mine = useMyCards();

  if (!banks.data) {
    // Nothing to show yet: still loading, or the server could not be reached and nothing is saved.
    if (banks.status === "error") {
      return (
        <View style={styles.center}>
          <Text>{t("myCards.error", { message: errorText(t, banks.error) })}</Text>
          <Button title={t("myCards.retry")} onPress={banks.refetch} />
        </View>
      );
    }
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text>{t("myCards.loading")}</Text>
      </View>
    );
  }
  if (!mine.isLoaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text>{t("myCards.loading")}</Text>
      </View>
    );
  }
  if (banks.data.banks.length === 0) {
    return (
      <View style={styles.center}>
        <Text>{t("myCards.empty")}</Text>
      </View>
    );
  }

  // Cards saved earlier that no bank offers any more are not shown as chosen (and not counted).
  const chosen = new Set(keepKnownCards(mine.cards, banks.data.banks));
  const sections: Section[] = banks.data.banks.map((bank) => ({
    bank,
    data: [...bank.cardProducts].sort((a, b) => a.tierRank - b.tierRank),
  }));

  return (
    <SectionList
      sections={sections}
      keyExtractor={(card) => card.slug}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text>{t("myCards.intro")}</Text>
          {banks.updatedAt &&
          (banks.status === "updating" || banks.status === "offline") ? (
            <Text style={styles.small}>
              {t("myCards.cached", { date: formatDateTime(banks.updatedAt, language) })}
            </Text>
          ) : null}
          <Text style={styles.bold}>{t("myCards.chosen", { count: chosen.size })}</Text>
          {mine.saveFailed ? (
            <Text style={styles.warning}>{t("myCards.saveFailed")}</Text>
          ) : null}
        </View>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.bankHeader}>
          <Text style={styles.bank}>
            {localized(section.bank.nameKa, section.bank.nameEn, language)}
          </Text>
          {section.bank.isSample ? (
            <Text style={styles.sample}>{t("myCards.sampleBank")}</Text>
          ) : null}
        </View>
      )}
      renderItem={({ item }) => {
        const checked = chosen.has(item.slug);
        return (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            onPress={() => mine.toggle(item.slug)}
            style={styles.row}
          >
            <Text style={styles.box}>{checked ? "✓" : ""}</Text>
            <View style={styles.rowText}>
              <Text>{localized(item.nameKa, item.nameEn, language)}</Text>
              <Text style={styles.small}>
                {item.network === "other"
                  ? ""
                  : `${item.network === "visa" ? "Visa" : "Mastercard"}, `}
                {t(`myCards.kind.${item.kind}`)}
              </Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 16,
  },
  list: { padding: 16 },
  header: { gap: 8, paddingBottom: 8 },
  bold: { fontWeight: "600" },
  warning: { color: "#a00" },
  bankHeader: { paddingTop: 16, paddingBottom: 4, gap: 2 },
  bank: { fontSize: 18, fontWeight: "600" },
  sample: { fontSize: 12, color: "#a00" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    paddingVertical: 6,
  },
  box: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderColor: "#444",
    borderRadius: 4,
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "700",
  },
  rowText: { flex: 1 },
  small: { fontSize: 12 },
});
