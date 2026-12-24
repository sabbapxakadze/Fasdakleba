// Tier 1: raw values. They have no meaning of their own and are never used by a component.
// Only themes.ts reads this file. Values are from ADR 0006 (colours calculated there, and
// re-checked by tests/theme.test.ts on every test run).
//
// Hex only: the contrast maths needs exact RGB, and React Native's support for newer colour
// syntax such as oklch() was not verified.
export const neutral = {
  0: "#FFFFFF",
  50: "#F9F9FB",
  100: "#F2F2F4",
  150: "#E6E6EA",
  200: "#E4E4E8",
  400: "#85858F",
  600: "#5B5B63",
  900: "#111113",
} as const;

// The dark counterpart of the neutral ramp: higher number = darker.
export const ink = {
  950: "#0A0A0B",
  900: "#111113",
  850: "#1A1A1D",
  800: "#26262A",
  750: "#2C2C31",
  500: "#77777F",
  300: "#A1A1AA",
  100: "#F5F5F7",
} as const;

// The accent (ADR 0006).
export const pomegranate = {
  50: "#FBE9ED",
  700: "#A61E3C",
  300: "#F0788F",
  200: "#F59BAD",
  950: "#3A141D",
  onDark: "#3A0A14",
} as const;

// Errors. A warmer, brighter red than the accent so the two are not mistaken for each other.
// Errors also always carry an icon and text, never colour alone. Chosen 2026-12-24.
export const blood = {
  50: "#FDECEA",
  600: "#C8160C",
  300: "#FF7A6B",
  950: "#3B1512",
} as const;

// The quiet "sample data" tag.
export const amber = {
  100: "#FEF3C7",
  900: "#92400E",
  300: "#FCD34D",
  950: "#3A2F0B",
} as const;
