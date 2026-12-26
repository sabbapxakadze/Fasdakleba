import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { FlatList, StyleSheet, View } from "react-native";

import { OfferCard, todayInTbilisi } from "@/entities/offer";
import { visibleSaved } from "@/entities/saved-offers";
import { useSaveOffer } from "@/features/save-offer";
import { Screen, space, Text } from "@/shared/ui";

// The offers saved on this phone. Everything here is local: no server call, so it works with no
// signal. Expired offers are not listed (ADR 0003). Each card can be unsaved with its bookmark.
export function SavedScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const today = todayInTbilisi(new Date());
  const saved = useSaveOffer();
  const list = visibleSaved(saved.saved, today);

  return (
    <Screen>
      {saved.dialog}
      <FlatList
        data={list}
        keyExtractor={(entry) => entry.offer.slug}
        renderItem={({ item }) => (
          <OfferCard
            offer={item.offer}
            saved
            onToggleSave={() => saved.toggle(item.offer)}
            onOpen={() =>
              router.push({
                pathname: "/offer/[slug]",
                params: { slug: item.offer.slug },
              })
            }
          />
        )}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          list.length > 0 ? (
            <View style={styles.header}>
              <Text weight="semibold">{t("saved.count", { count: list.length })}</Text>
              <Text variant="caption" tone="muted">
                {t("saved.note")}
              </Text>
              {saved.isFull ? (
                <Text variant="footnote" tone="danger">
                  {t("saved.full", { count: list.length })}
                </Text>
              ) : null}
              {saved.saveFailed ? (
                <Text variant="footnote" tone="danger">
                  {t("saved.saveFailed")}
                </Text>
              ) : null}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          saved.isLoaded ? <Text tone="muted">{t("saved.empty")}</Text> : undefined
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: space.lg, gap: space.md },
  header: { gap: space.xs, paddingBottom: space.xs },
});
