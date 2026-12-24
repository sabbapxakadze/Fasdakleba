import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  DEFAULT_THEME_PREFERENCE,
  parseSavedThemePreference,
  type ThemePreference,
} from "./theme-preference";

// Like the language choice, the theme choice lives on the phone only. A storage failure must
// never break the app: reading falls back to the default, writing is best effort.
const KEY = "fasdakleba.theme";

export async function loadThemePreference(): Promise<ThemePreference> {
  try {
    return (
      parseSavedThemePreference(await AsyncStorage.getItem(KEY)) ??
      DEFAULT_THEME_PREFERENCE
    );
  } catch {
    return DEFAULT_THEME_PREFERENCE;
  }
}

export async function saveThemePreference(preference: ThemePreference): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, preference);
  } catch {
    // Best effort: the theme still changes for this session.
  }
}
