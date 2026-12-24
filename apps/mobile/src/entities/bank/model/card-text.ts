import type { CardNetwork } from "@fasdakleba/contracts";

/** The network's name as plain text, or null for "other" (we do not know what to call it). */
export function cardNetworkName(network: CardNetwork): string | null {
  return network === "visa" ? "Visa" : network === "mastercard" ? "Mastercard" : null;
}
