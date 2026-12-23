import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseAsked } from "../model/first-run";
import { parseStoredCards, serializeCards } from "../model/my-cards";

const KEY = "fasdakleba.my-cards";
const ASKED_KEY = "fasdakleba.cards-asked";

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

/**
 * Has the user been asked about their cards (chose some, or skipped)? If storage cannot be read
 * the answer is "yes": better to skip the welcome screen than to show it on every start.
 */
export async function loadCardsAsked(): Promise<boolean> {
  try {
    return parseAsked(await AsyncStorage.getItem(ASKED_KEY));
  } catch {
    return true;
  }
}

export async function saveCardsAsked(): Promise<void> {
  await AsyncStorage.setItem(ASKED_KEY, "1");
}
