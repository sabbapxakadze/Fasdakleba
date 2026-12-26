import type { OffersScope } from "@fasdakleba/contracts";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, View } from "react-native";

import { buildCardInfoMap, useBanks } from "@/entities/bank";
import { useCategories } from "@/entities/category";
import { useMyCards } from "@/entities/my-cards";
import {
  matchedCardInfo,
  normalizeSearch,
  OfferCard,
  todayInTbilisi,
  useOfferSearch,
  useOffers,
} from "@/entities/offer";
import { useSavedOffers } from "@/entities/saved-offers";
import { errorText } from "@/shared/api/error-text";
import { MAX_SEARCH_LENGTH } from "@fasdakleba/contracts";
import { formatDateTime, localized, pickLanguage } from "@/shared/i18n";
import { useDebouncedValue } from "@/shared/lib/use-debounced-value";
import {
  Button,
  ErrorBanner,
  FilterChip,
  Icon,
  icons,
  Screen,
  SearchField,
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
  const savedOffers = useSavedOffers(todayInTbilisi(new Date()));
  // Which list to show. Starts on the user's own cards; the switch only appears once cards are
  // chosen (with none, "mine" and "all" are the same list). Not saved: it is a view, not a setting.
  const [scope, setScope] = useState<OffersScope>("mine");
  const offers = useOffers(mine.cards, scope, mine.isLoaded);

  // Search and category. The text is sent only after typing pauses (300 ms); the field itself
  // always shows what was typed. While either is set, the list comes from the search call.
  const [text, setText] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);
  const query = useDebouncedValue(normalizeSearch(text), 300);
  const filtering = query !== undefined || category !== undefined;
  const search = useOfferSearch(
    mine.cards,
    scope,
    { q: query, category },
    mine.isLoaded && filtering,
  );
  const categories = useCategories();
  const clearFilters = () => {
    setText("");
    setCategory(undefined);
  };

  // Without a search the list keeps its saved copy; with one it is the live search answer.
  // `data` (the full list) gates the first load; `shown` is what the list draws. While the very
  // first search answer is on its way `shown` is empty: the full list must never pass as results.
  const { data, status } = offers;
  const shown = filtering ? search.data : data;

  const cardBySlug = useMemo(
    () => buildCardInfoMap(banks.data?.banks ?? [], language),
    [banks.data, language],
  );

  return (
    <Screen>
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
          data={shown?.offers ?? []}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(offer) => offer.slug}
          renderItem={({ item }) => (
            <OfferCard
              offer={item}
              matchedCards={matchedCardInfo(item, cardBySlug)}
              saved={savedOffers.isSaved(item.slug)}
              saveDisabled={savedOffers.isFull && !savedOffers.isSaved(item.slug)}
              onToggleSave={() => savedOffers.toggle(item)}
              onOpen={() =>
                router.push({ pathname: "/offer/[slug]", params: { slug: item.slug } })
              }
            />
          )}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <SearchField
                value={text}
                onChangeText={setText}
                placeholder={t("offers.searchPlaceholder")}
                accessibilityLabel={t("offers.searchLabel")}
                clearLabel={t("offers.searchClear")}
                maxLength={MAX_SEARCH_LENGTH}
              />
              {categories.data && categories.data.categories.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  accessibilityRole="radiogroup"
                  accessibilityLabel={t("offers.categoryLabel")}
                  contentContainerStyle={styles.chips}
                >
                  <FilterChip
                    label={t("offers.categoryAll")}
                    selected={category === undefined}
                    onPress={() => setCategory(undefined)}
                  />
                  {categories.data.categories.map((item) => (
                    <FilterChip
                      key={item.slug}
                      label={localized(item.nameKa, item.nameEn, language)}
                      selected={category === item.slug}
                      onPress={() => setCategory(item.slug)}
                    />
                  ))}
                </ScrollView>
              ) : null}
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
                  {filtering ? null : <Text tone="muted">{t("offers.hintAll")}</Text>}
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
                    {filtering
                      ? shown
                        ? t("offers.searchFound", { count: shown.total })
                        : null
                      : scope === "mine"
                        ? t("offers.yourCards", { count: data.total })
                        : t("offers.allHint")}
                  </Text>
                  <TextLink
                    label={t("offers.changeCards")}
                    onPress={() => router.push("/my-cards")}
                  />
                </>
              )}
              {shown && !filtering ? (
                <Text variant="caption" tone="muted">
                  {t("offers.showing", {
                    shown: shown.offers.length,
                    total: shown.total,
                  })}
                </Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            filtering ? (
              search.data ? (
                <View style={styles.emptySearch}>
                  <Text tone="muted">
                    {mine.cards.length > 0 && scope === "mine"
                      ? t("offers.searchEmptyMine")
                      : t("offers.searchEmpty")}
                  </Text>
                  <TextLink label={t("offers.searchClearAll")} onPress={clearFilters} />
                </View>
              ) : search.isError ? (
                <ErrorBanner
                  message={t("offers.searchError", {
                    message: errorText(t, search.error),
                  })}
                  retry={{
                    label: t("offers.retry"),
                    onPress: () => void search.refetch(),
                  }}
                />
              ) : (
                <View style={styles.emptySearch}>
                  <ActivityIndicator color={theme.color.accent} />
                </View>
              )
            ) : (
              <Text tone="muted">
                {mine.cards.length === 0 || scope === "all"
                  ? t("offers.empty")
                  : t("offers.emptyForCards")}
              </Text>
            )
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
  chips: { gap: space.sm },
  emptySearch: { gap: space.md, alignItems: "flex-start" },
  notice: { gap: space.sm, padding: space.md },
  noticeRow: { flexDirection: "row", alignItems: "flex-start", gap: space.sm },
  noticeText: { flex: 1 },
});
