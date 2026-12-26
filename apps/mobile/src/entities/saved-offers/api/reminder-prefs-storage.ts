import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  DEFAULT_REMINDER_PREFS,
  parseReminderPrefs,
  serializeReminderPrefs,
  type ReminderPrefs,
} from "../model/reminder-prefs";

const KEY = "fasdakleba.reminders";

/** Reading never throws: a storage problem means the defaults (off, not asked). */
export async function loadReminderPrefs(): Promise<ReminderPrefs> {
  try {
    return parseReminderPrefs(await AsyncStorage.getItem(KEY));
  } catch {
    return DEFAULT_REMINDER_PREFS;
  }
}

export async function saveReminderPrefs(prefs: ReminderPrefs): Promise<void> {
  await AsyncStorage.setItem(KEY, serializeReminderPrefs(prefs));
}
