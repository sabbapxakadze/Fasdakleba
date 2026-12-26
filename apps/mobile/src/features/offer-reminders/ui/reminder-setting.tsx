import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AppState, Linking, StyleSheet, View } from "react-native";

import { reminderScheduler, useReminderPrefs } from "@/entities/saved-offers";
import { SegmentedControl, space, Text, TextLink } from "@/shared/ui";

/**
 * The Reminders row of Settings: On/Off, a plain explanation, and (when the iPhone's own setting
 * blocks notifications) a way to the iPhone Settings. Draws nothing where reminders cannot work.
 */
export function ReminderSetting() {
  const { t } = useTranslation();
  const reminders = useReminderPrefs();
  const { refreshPermission } = reminders;

  // The user may change the permission in the iPhone's Settings and come back: look again.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refreshPermission();
    });
    return () => subscription.remove();
  }, [refreshPermission]);

  if (!reminders.supported || !reminders.isLoaded) return null;

  const granted = reminders.permission?.granted ?? false;
  const on = reminders.prefs.enabled && granted;
  // Asked and refused for good (the system will not prompt again): only Settings can change it.
  const blocked =
    reminders.prefs.asked &&
    reminders.permission !== undefined &&
    !granted &&
    !reminders.permission.canAskAgain;

  return (
    <View style={styles.group}>
      <Text variant="footnote" tone="muted" accessibilityRole="header">
        {t("reminder.setting")}
      </Text>
      <SegmentedControl
        accessibilityLabel={t("reminder.setting")}
        value={on ? "on" : "off"}
        onChange={(next) => {
          if (next === "on") void reminders.enable();
          else void reminders.disable();
        }}
        options={[
          { value: "on", label: t("reminder.on") },
          { value: "off", label: t("reminder.off") },
        ]}
      />
      <Text variant="subhead" tone="muted">
        {t("reminder.help")}
      </Text>
      {blocked ? (
        <>
          <Text variant="subhead" tone="danger">
            {t("reminder.blocked")}
          </Text>
          <TextLink
            label={t("reminder.openSettings")}
            onPress={() => void Linking.openSettings().catch(() => undefined)}
          />
        </>
      ) : null}
    </View>
  );
}

/** Developer check: a notification a few seconds from now, to see one on the phone at once. */
export function TestReminderLink() {
  const { t } = useTranslation();
  if (!reminderScheduler.supported) return null;
  return (
    <TextLink
      label={t("reminder.test")}
      onPress={() => {
        void (async () => {
          let permission = await reminderScheduler.getPermission();
          if (!permission.granted && permission.canAskAgain) {
            permission = await reminderScheduler.requestPermission();
          }
          if (permission.granted) {
            await reminderScheduler.scheduleTest(
              t("reminder.testTitle"),
              t("reminder.testBody"),
              5,
            );
          }
        })().catch(() => undefined);
      }}
    />
  );
}

const styles = StyleSheet.create({ group: { gap: space.sm } });
