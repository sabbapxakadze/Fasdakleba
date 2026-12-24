import type { Theme } from "./themes";

// WCAG 2.x contrast. Pure maths on "#RRGGBB" strings, so it runs in tests with no phone.
function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) throw new Error(`Not a #RRGGBB colour: ${hex}`);
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** 1 (identical) to 21 (black on white). */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  );
  return (light! + 0.05) / (dark! + 0.05);
}

// "text.primary", "bg.page", ... : every colour token as a dotted path, typed so a typo in a
// pair below is a compile error.
type Leaves<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : Leaves<T[K], `${Prefix}${K}.`>;
}[keyof T & string];
export type ColorPath = Leaves<Theme["color"]>;

export function colorAt(theme: Theme, path: ColorPath): string {
  let value: unknown = theme.color;
  for (const key of path.split(".")) value = (value as Record<string, unknown>)[key];
  return value as string;
}

/** Every colour token as a path, for the "every token is checked" test. */
export function allColorPaths(theme: Theme): ColorPath[] {
  const out: string[] = [];
  const walk = (node: unknown, prefix: string) => {
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof value === "string") out.push(path);
      else walk(value, path);
    }
  };
  walk(theme.color, "");
  return out as ColorPath[];
}
