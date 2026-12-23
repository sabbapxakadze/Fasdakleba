import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseStoredCards, serializeCards } from "../model/my-cards";

const KEY = "fasdakleba.my-cards";

/** Reading never throws: a storage problem means "no saved cards", not a crashed app. */
export async function loadMyCards(): Promise<string[]> {
  try {
    return parseStoredCards(await AsyncStorage.getItem(KEY));
  } catch {
    return [];
  }
}

/** Writing does throw, so the screen can tell the user the choice was not saved. */
export async function saveMyCards(cards: readonly string[]): Promise<void> {
  await AsyncStorage.setItem(KEY, serializeCards(cards));
}
