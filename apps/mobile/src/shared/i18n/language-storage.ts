import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseSavedLanguage, type Language } from "./language";

// The language choice lives on the phone only (no account, no server). A storage failure must
// never break the app, so reading falls back to "no saved choice" and writing is best effort.
const KEY = "fasdakleba.language";

export async function loadSavedLanguage(): Promise<Language | null> {
  try {
    return parseSavedLanguage(await AsyncStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export async function saveLanguage(language: Language): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, language);
  } catch {
    // Best effort: the language still changes for this session.
  }
}
