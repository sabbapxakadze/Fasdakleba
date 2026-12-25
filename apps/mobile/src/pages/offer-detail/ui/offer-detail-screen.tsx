import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";

import { buildCardInfoMap, useBanks } from "@/entities/bank";
import { useMyCards } from "@/entities/my-cards";
import { matchedCardInfo, OfferDetail, useOffer } from "@/entities/offer";
import { errorText } from "@/shared/api/error-text";
import { pickLanguage } from "@/shared/i18n";
import { Button, ErrorBanner, Screen, space, Text, useTheme } from "@/shared/ui";

// Composes the offer, the user's saved cards and the bank data (only for card names and pictures).
// States: loading, the offer, "no longer available" (the server said 404, or it ended), and an
// error with retry. It opens at once with the copy from the list the user came from.
export function OfferDetailScreen() {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const router = useRouter();
  const language = pickLanguage(i18n.language);
  const params = useLocalSearchParams<{ slug?: string | string[] }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const mine = useMyCards();
  const banks = useBanks();
  const result = useOffer(slug ?? "", mine.cards, mine.isLoaded && Boolean(slug));

  const cardInfo = useMemo(
    () => buildCardInfoMap(banks.data?.banks ?? [], language),
    [banks.data, language],
  );

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <Screen>
      <Stack.Screen options={{ title: t("offer.title") }} />
      {result.offer ? (
        <ScrollView contentContainerStyle={styles.content}>
          <OfferDetail
            offer={result.offer}
            matchedCards={matchedCardInfo(result.offer, cardInfo)}
          />
        </ScrollView>
      ) : result.gone || !slug ? (
        <View style={styles.center}>
          <Text weight="semibold">{t("offer.gone")}</Text>
          <Button kind="secondary" label={t("offer.goBack")} onPress={goBack} />
        </View>
      ) : result.error ? (
        <View style={styles.center}>
          <ErrorBanner
            message={t("offer.loadError", { message: errorText(t, result.error) })}
            retry={{ label: t("offers.retry"), onPress: result.refetch }}
          />
        </View>
      ) : (
        <View style={styles.center}>
          <ActivityIndicator color={theme.color.accent} />
          <Text tone="muted">{t("offers.loading")}</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: space.md,
    padding: space.lg,
  },
});
