import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Button,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { OfferCard, useOffers } from "@/entities/offer";
import { errorText } from "@/shared/api/error-text";

// Four states, all handled: loading, error (with retry), empty, and the list.
export function OffersScreen() {
  const { t } = useTranslation();
  const { data, error, isPending, isError, refetch, isRefetching } = useOffers();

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
      ) : data.offers.length === 0 ? (
        <View style={styles.center}>
          <Text>{t("offers.empty")}</Text>
        </View>
      ) : (
        <FlatList
          data={data.offers}
          keyExtractor={(offer) => offer.slug}
          renderItem={({ item }) => <OfferCard offer={item} />}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.small}>
              {t("offers.showing", { shown: data.offers.length, total: data.total })}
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
  small: { fontSize: 12 },
});
