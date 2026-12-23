import { Link, Stack } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useBanks } from "@/entities/bank";
import { useMyCards } from "@/entities/my-cards";
import {
  countKnownCards,
  matchedCardNames,
  OfferCard,
  useOffers,
} from "@/entities/offer";
import { errorText } from "@/shared/api/error-text";
import { localized, pickLanguage } from "@/shared/i18n";

// Composes three slices: the saved cards, the offers for them, and the bank data (only to show
// card names). Five states, all handled: loading, error (with retry), nothing at all, nothing
// for my cards, and the list.
export function OffersScreen() {
  const { t, i18n } = useTranslation();
  const language = pickLanguage(i18n.language);
  const mine = useMyCards();
  const banks = useBanks();
  const offers = useOffers(mine.cards, mine.isLoaded);
  const { data, error, isPending, isError, refetch, isRefetching } = offers;

  const nameBySlug = useMemo(
    () =>
      new Map(
        (banks.data?.banks ?? []).flatMap((bank) =>
          bank.cardProducts.map(
            (card) => [card.slug, localized(card.nameKa, card.nameEn, language)] as const,
          ),
        ),
      ),
    [banks.data, language],
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: t("offers.title") }} />
      {isPending ? (
        <View style={styles.center}>
          <ActivityIndicator />
          <Text>{t("offers.loading")}</Text>
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text>{t("offers.error", { message: errorText(t, error) })}</Text>
          <Button
            title={t("offers.retry")}
            onPress={() => void refetch()}
            disabled={isRefetching}
          />
        </View>
      ) : (
        <FlatList
          data={data.offers}
          keyExtractor={(offer) => offer.slug}
          renderItem={({ item }) => (
            <OfferCard
              offer={item}
              matchedCardNames={matchedCardNames(item, nameBySlug)}
            />
          )}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              {mine.cards.length === 0 ? (
                <>
                  <Text>{t("offers.hintAll")}</Text>
                  <Link href="/my-cards" style={styles.link}>
                    {t("offers.chooseCards")}
                  </Link>
                </>
              ) : (
                <>
                  <Text style={styles.bold}>
                    {t("offers.yourCards", {
                      count: countKnownCards(mine.cards, data.unknownCards),
                    })}
                  </Text>
                  <Link href="/my-cards" style={styles.link}>
                    {t("offers.changeCards")}
                  </Link>
                </>
              )}
              <Text style={styles.small}>
                {t("offers.showing", { shown: data.offers.length, total: data.total })}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text>
              {mine.cards.length === 0 ? t("offers.empty") : t("offers.emptyForCards")}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 16,
  },
  list: { padding: 16, gap: 12 },
  header: { gap: 4, paddingBottom: 4 },
  bold: { fontWeight: "600" },
  link: { color: "#06c", paddingVertical: 12 },
  small: { fontSize: 12 },
});
