import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";

import { buildCardInfoMap, useBanks } from "@/entities/bank";
import { useMyCards } from "@/entities/my-cards";
import { matchedCardInfo, OfferDetail, todayInTbilisi, useOffer } from "@/entities/offer";
import { useSavedOffers } from "@/entities/saved-offers";
import { errorText } from "@/shared/api/error-text";
import { pickLanguage } from "@/shared/i18n";
import {
  BookmarkButton,
  Button,
  ErrorBanner,
  Screen,
  space,
  Text,
  useTheme,
} from "@/shared/ui";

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
  const savedOffers = useSavedOffers(todayInTbilisi(new Date()));
  const result = useOffer(slug ?? "", mine.cards, mine.isLoaded && Boolean(slug));

  const cardInfo = useMemo(
    () => buildCardInfoMap(banks.data?.banks ?? [], language),
    [banks.data, language],
  );

  // The bookmark acts on the live offer, or, when the server says it is gone, on the saved copy,
  // so a saved offer that disappeared can still be removed from the list.
  const savedCopy = savedOffers.saved.find((entry) => entry.offer.slug === slug)?.offer;
  const bookmarked = result.offer ?? savedCopy;
  const isSaved = slug ? savedOffers.isSaved(slug) : false;

  // A fresh answer from the server replaces the saved copy (quietly, only if it changed).
  const fresh = result.offer && !result.isPlaceholder ? result.offer : undefined;
  useEffect(() => {
    if (fresh && isSaved) savedOffers.refresh(fresh);
    // `savedOffers` is a new object every render, so only the data is listed as a dependency.
  }, [fresh, isSaved]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: t("offer.title"),
          headerRight: bookmarked
            ? () => (
                <BookmarkButton
                  saved={isSaved}
                  disabled={!isSaved && savedOffers.isFull}
                  label={t(isSaved ? "offers.unsave" : "offers.save")}
                  onPress={() => savedOffers.toggle(bookmarked)}
                />
              )
            : undefined,
        }}
      />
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
