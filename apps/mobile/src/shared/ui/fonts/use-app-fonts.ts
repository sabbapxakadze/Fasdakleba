import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { NotoSansGeorgian_400Regular } from "@expo-google-fonts/noto-sans-georgian/400Regular";
import { NotoSansGeorgian_600SemiBold } from "@expo-google-fonts/noto-sans-georgian/600SemiBold";
import { useFonts } from "expo-font";

// Deep imports on purpose: importing the package root would bundle every weight (about 18 files).
// The keys are the family names from font-families.ts.
const FONT_FILES = {
  Inter_400Regular,
  Inter_600SemiBold,
  NotoSansGeorgian_400Regular,
  NotoSansGeorgian_600SemiBold,
};

/**
 * Loads the four font files. Returns true when the app may show its first screen: the fonts are
 * ready, OR loading failed (then the phone's own font is used, which is better than a screen
 * that never appears).
 */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts(FONT_FILES);
  return loaded || error !== null;
}
