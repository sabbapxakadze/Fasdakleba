export type CategoryIconKey =
  | "pharmacy"
  | "supermarket"
  | "restaurants"
  | "fuel"
  | "electronics"
  | "clothing"
  | "other";

const KNOWN = new Set<string>([
  "pharmacy",
  "supermarket",
  "restaurants",
  "fuel",
  "electronics",
  "clothing",
]);

/**
 * Which icon a merchant category gets. Categories come from the server and more will be added, so
 * any slug this app does not know yet gets the plain "other" icon instead of a blank tile.
 */
export function categoryIconKey(categorySlug: string): CategoryIconKey {
  return KNOWN.has(categorySlug) ? (categorySlug as CategoryIconKey) : "other";
}
