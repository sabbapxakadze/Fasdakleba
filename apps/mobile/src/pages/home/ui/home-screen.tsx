import { healthResponseSchema } from "@fasdakleba/contracts";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

import { LanguageSwitcher } from "@/features/change-language";
import { errorText } from "@/shared/api/error-text";
import { fetchHealth } from "@/shared/api/fetch-health";
import { getApiUrl } from "@/shared/config/api-url";

// Slice 2.1 proof: the phone runs Zod from the shared contracts package.
const sample = healthResponseSchema.safeParse({
  status: "ok",
  service: "fasdakleba-api",
  timestamp: "2030-01-01T00:00:00.000Z",
});
const bad = healthResponseSchema.safeParse({ status: "nope" });

// Slice 2.3 proof: the phone calls the API on the PC. Plain useState is enough for one call;
// TanStack Query (loading, error, retry, cache) arrives with the offers screen in slice 2.5.
type ApiState =
  | { kind: "loading" }
  | { kind: "ok"; timestamp: string }
  | { kind: "error"; error: unknown };

export function HomeScreen() {
  const { t } = useTranslation();
  const [api, setApi] = useState<ApiState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetchHealth(getApiUrl())
      .then((health) => !cancelled && setApi({ kind: "ok", timestamp: health.timestamp }))
      .catch((error: unknown) => {
        if (cancelled) return;
        setApi({ kind: "error", error });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("home.title")}</Text>
      <Text>{t("home.hello")}</Text>
      <Text>{t("home.zodAccepts", { value: String(sample.success) })}</Text>
      <Text>{t("home.zodRejects", { value: String(!bad.success) })}</Text>
      <Text>
        {api.kind === "loading"
          ? t("api.checking")
          : api.kind === "ok"
            ? t("api.reachable", { time: api.timestamp })
            : t("api.failed", { message: errorText(t, api.error) })}
      </Text>
      <LanguageSwitcher />
      <Link href="/my-cards">{t("home.openMyCards")}</Link>
      <Link href="/offers">{t("home.openOffers")}</Link>
      <Link href="/glyphs">{t("home.openGlyphs")}</Link>
      {__DEV__ ? <Link href="/design-system">Design system (developer)</Link> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
  },
  title: { fontSize: 28, fontWeight: "600" },
});
