// The user's choice (system follows the iPhone) and how it turns into light or dark.
// Pure functions, so tests need no phone.
export type ThemePreference = "system" | "light" | "dark";
export type ThemeName = "light" | "dark";

export const DEFAULT_THEME_PREFERENCE: ThemePreference = "system";

/** Storage can hold anything (old data, a typo). Only the three known values count. */
export function parseSavedThemePreference(
  value: string | null | undefined,
): ThemePreference | null {
  return value === "system" || value === "light" || value === "dark" ? value : null;
}

/** `system` is what the phone reports; it can be missing, and then light is used. */
export function resolveThemeName(
  preference: ThemePreference,
  system: string | null | undefined,
): ThemeName {
  if (preference === "light" || preference === "dark") return preference;
  return system === "dark" ? "dark" : "light";
}
