import type { OffersScope } from "@fasdakleba/contracts";
import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, StyleSheet, View } from "react-native";

import { useBanks } from "@/entities/bank";
import { useMyCards } from "@/entities/my-cards";
import {
  countKnownCards,
  matchedCardInfo,
  OfferCard,
  useOffers,
  type MatchedCard,
} from "@/entities/offer";
import { errorText } from "@/shared/api/error-text";
import { formatDateTime, localized, pickLanguage } from "@/shared/i18n";
import {
  Button,
  ErrorBanner,
  Icon,
  icons,
  Screen,
  SegmentedControl,
  space,
  Surface,
  Text,
  TextLink,
  useTheme,
} from "@/shared/ui";

// Composes three slices: the saved cards, the offers for them, and the bank data (only to show
// card names and pictures). Every state is handled: loading, error (with retry), the list, and a
// list that comes from the phone's saved copy (with the time it was saved, ADR 0005).
export function OffersScreen() {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const router = useRouter();
  const language = pickLanguage(i18n.language);
  const mine = useMyCards();
  const banks = useBanks();
  // Which list to show. Starts on the user's own cards; the switch only appears once cards are
  // chosen (with none, "mine" and "all" are the same list). Not saved: it is a view, not a setting.
  const [scope, setScope] = useState<OffersScope>("mine");
  const offers = useOffers(mine.cards, scope, mine.isLoaded);
  const { data, status } = offers;

  const cardBySlug = useMemo(
    () =>
      new Map<string, MatchedCard>(
        (banks.data?.banks ?? []).flatMap((bank) =>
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
      ),
    [banks.data, language],
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: t("offers.title") }} />
      {!data && status === "error" ? (
        <View style={styles.center}>
          <ErrorBanner
            message={t("offers.error", { message: errorText(t, offers.error) })}
            retry={{ label: t("offers.retry"), onPress: () => void offers.refetch() }}
          />
        </View>
      ) : !data ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.color.accent} />
          <Text tone="muted">{t("offers.loading")}</Text>
        </View>
      ) : (
        <FlatList
          data={data.offers}
          keyExtractor={(offer) => offer.slug}
          renderItem={({ item }) => (
            <OfferCard offer={item} matchedCards={matchedCardInfo(item, cardBySlug)} />
          )}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              {/* The list is not fresh: say how old it is. Never hidden (ADR 0005). */}
              {offers.updatedAt && (status === "updating" || status === "offline") ? (
                <Surface style={styles.notice}>
                  <View style={styles.noticeRow}>
                    <Icon icon={icons.WifiOff} tone="muted" size={20} />
                    <Text variant="subhead" tone="muted" style={styles.noticeText}>
                      {t(
                        status === "updating"
                          ? "offers.cachedUpdating"
                          : "offers.cachedOffline",
                        { date: formatDateTime(offers.updatedAt, language) },
                      )}
                    </Text>
                  </View>
                  {status === "offline" ? (
                    <Button
                      kind="secondary"
                      label={t("offers.retry")}
                      onPress={() => void offers.refetch()}
                      disabled={offers.isFetching}
                    />
                  ) : null}
                </Surface>
              ) : null}
              {mine.cards.length === 0 ? (
                <>
                  <Text tone="muted">{t("offers.hintAll")}</Text>
                  <TextLink
                    label={t("offers.chooseCards")}
                    onPress={() => router.push("/my-cards")}
                  />
                </>
              ) : (
                <>
                  <SegmentedControl
                    accessibilityLabel={t("offers.scopeLabel")}
                    value={scope}
                    onChange={setScope}
                    options={[
                      { value: "mine", label: t("offers.scopeMine") },
                      { value: "all", label: t("offers.scopeAll") },
                    ]}
                  />
                  <Text weight="semibold">
                    {scope === "mine"
                      ? t("offers.yourCards", {
                          count: countKnownCards(mine.cards, data.unknownCards),
                        })
                      : t("offers.allHint")}
                  </Text>
                  <TextLink
                    label={t("offers.changeCards")}
                    onPress={() => router.push("/my-cards")}
                  />
                </>
              )}
              <Text variant="caption" tone="muted">
                {t("offers.showing", { shown: data.offers.length, total: data.total })}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text tone="muted">
              {mine.cards.length === 0 || scope === "all"
                ? t("offers.empty")
                : t("offers.emptyForCards")}
            </Text>
          }
        />
      )}
    </Screen>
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
  list: { padding: space.lg, gap: space.md },
  header: { gap: space.sm, paddingBottom: space.xs },
  notice: { gap: space.sm, padding: space.md },
  noticeRow: { flexDirection: "row", alignItems: "flex-start", gap: space.sm },
  noticeText: { flex: 1 },
});
