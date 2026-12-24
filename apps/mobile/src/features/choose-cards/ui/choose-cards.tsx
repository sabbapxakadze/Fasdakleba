import type { Bank } from "@fasdakleba/contracts";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";

import { CardRow, useBanks } from "@/entities/bank";
import { keepKnownCards, useMyCards } from "@/entities/my-cards";
import { errorText } from "@/shared/api/error-text";
import { formatDateTime, localized, pickLanguage } from "@/shared/i18n";
import { ErrorBanner, GroupedList, SampleTag, space, Text, useTheme } from "@/shared/ui";

// One screen: each bank is a grouped list, each card a row you tap to choose or un-choose. The
// choice is saved on the phone only (the server stores nothing per user).
export function ChooseCards() {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const language = pickLanguage(i18n.language);
  const banks = useBanks();
  const mine = useMyCards();

  if (!banks.data) {
    // Nothing to show yet: still loading, or the server could not be reached and nothing is saved.
    if (banks.status === "error") {
      return (
        <View style={styles.center}>
          <ErrorBanner
            message={t("myCards.error", { message: errorText(t, banks.error) })}
            retry={{ label: t("myCards.retry"), onPress: () => void banks.refetch() }}
          />
        </View>
      );
    }
    return <Loading label={t("myCards.loading")} color={theme.color.accent} />;
  }
  if (!mine.isLoaded) {
    return <Loading label={t("myCards.loading")} color={theme.color.accent} />;
  }
  if (banks.data.banks.length === 0) {
    return (
      <View style={styles.center}>
        <Text tone="muted">{t("myCards.empty")}</Text>
      </View>
    );
  }

  // Cards saved earlier that no bank offers any more are not shown as chosen (and not counted).
  const chosen = new Set(keepKnownCards(mine.cards, banks.data.banks));

  return (
    <FlatList<Bank>
      data={banks.data.banks}
      keyExtractor={(bank) => bank.slug}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text tone="muted">{t("myCards.intro")}</Text>
          {banks.updatedAt &&
          (banks.status === "updating" || banks.status === "offline") ? (
            <Text variant="caption" tone="muted">
              {t("myCards.cached", { date: formatDateTime(banks.updatedAt, language) })}
            </Text>
          ) : null}
          <Text weight="semibold">{t("myCards.chosen", { count: chosen.size })}</Text>
          {mine.saveFailed ? (
            <Text variant="subhead" tone="danger">
              {t("myCards.saveFailed")}
            </Text>
          ) : null}
        </View>
      }
      renderItem={({ item: bank }) => (
        <View style={styles.bank}>
          <View style={styles.bankHeader}>
            <Text variant="footnote" tone="muted" accessibilityRole="header">
              {localized(bank.nameKa, bank.nameEn, language)}
            </Text>
            {bank.isSample ? <SampleTag>{t("myCards.sampleBank")}</SampleTag> : null}
          </View>
          <GroupedList>
            {[...bank.cardProducts]
              .sort((a, b) => a.tierRank - b.tierRank)
              .map((card) => (
                <CardRow
                  key={card.slug}
                  card={card}
                  selected={chosen.has(card.slug)}
                  onPress={() => mine.toggle(card.slug)}
                />
              ))}
          </GroupedList>
        </View>
      )}
    />
  );
}

function Loading({ label, color }: { label: string; color: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={color} />
      <Text tone="muted">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: space.md,
    padding: space.lg,
  },
  list: { padding: space.lg, gap: space.lg },
  header: { gap: space.sm, paddingBottom: space.xs },
  bank: { gap: space.sm },
  bankHeader: { flexDirection: "row", alignItems: "center", gap: space.sm },
});
