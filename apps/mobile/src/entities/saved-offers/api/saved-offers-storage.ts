import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  parseSavedOffers,
  serializeSavedOffers,
  type SavedOffer,
} from "../model/saved-offers";

const KEY = "fasdakleba.saved-offers";

/** Reading never throws: a storage problem means "nothing saved", not a crashed app. */
export async function loadSavedOffers(): Promise<SavedOffer[]> {
  try {
    return parseSavedOffers(await AsyncStorage.getItem(KEY));
  } catch {
    return [];
  }
}

/** Writing does throw, so the screen can tell the user the offer was not saved. */
export async function saveSavedOffers(list: readonly SavedOffer[]): Promise<void> {
  await AsyncStorage.setItem(KEY, serializeSavedOffers(list));
}
