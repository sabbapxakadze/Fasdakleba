import type { ColorPath } from "./contrast";

// Every foreground-on-background pairing the design uses, with the minimum ratio it must meet
// in BOTH themes. tests/theme.test.ts fails the build when one drops below its minimum, and
// when a colour token appears in no pair and is not listed as decorative.
//   text: 4.5 (WCAG AA for normal text)
//   ui:   3.0 (borders, icons, focus rings: WCAG non-text contrast)
export type ContrastPair = {
  name: string;
  fg: ColorPath;
  bg: ColorPath;
  min: 4.5 | 3;
};

export const CONTRAST_PAIRS: ContrastPair[] = [
  { name: "body text on page", fg: "text.primary", bg: "bg.page", min: 4.5 },
  { name: "body text on card", fg: "text.primary", bg: "bg.surface", min: 4.5 },
  { name: "body text on bar", fg: "text.primary", bg: "bg.bar", min: 4.5 },
  { name: "muted text on page", fg: "text.muted", bg: "bg.page", min: 4.5 },
  { name: "muted text on card", fg: "text.muted", bg: "bg.surface", min: 4.5 },
  { name: "muted text on bar (tab label)", fg: "text.muted", bg: "bg.bar", min: 4.5 },
  { name: "typed text in search field", fg: "text.primary", bg: "bg.fill", min: 4.5 },
  { name: "muted text on segment track", fg: "text.muted", bg: "bg.fill", min: 4.5 },
  { name: "accent text on page", fg: "text.accent", bg: "bg.page", min: 4.5 },
  { name: "accent text on card", fg: "text.accent", bg: "bg.surface", min: 4.5 },
  { name: "accent text on bar (active tab)", fg: "text.accent", bg: "bg.bar", min: 4.5 },
  { name: "benefit chip text", fg: "text.accent", bg: "bg.accentSoft", min: 4.5 },
  { name: "link on card", fg: "text.link", bg: "bg.surface", min: 4.5 },
  { name: "link on page", fg: "text.link", bg: "bg.page", min: 4.5 },
  { name: "active segment label", fg: "text.onAccent", bg: "accent", min: 4.5 },
  { name: "error text on card", fg: "text.danger", bg: "bg.surface", min: 4.5 },
  { name: "error text on page", fg: "text.danger", bg: "bg.page", min: 4.5 },
  { name: "error banner text", fg: "text.danger", bg: "bg.dangerSoft", min: 4.5 },
  { name: "sample tag text", fg: "text.sample", bg: "bg.sample", min: 4.5 },
  { name: "radio edge on card", fg: "border.strong", bg: "bg.surface", min: 3 },
  { name: "radio edge on page", fg: "border.strong", bg: "bg.page", min: 3 },
  { name: "accent icon on card", fg: "accent", bg: "bg.surface", min: 3 },
  { name: "accent icon on bar", fg: "accent", bg: "bg.bar", min: 3 },
  { name: "focus ring on page", fg: "accent", bg: "bg.page", min: 3 },
  { name: "error icon on card", fg: "danger", bg: "bg.surface", min: 3 },
  { name: "error icon on error banner", fg: "danger", bg: "bg.dangerSoft", min: 3 },
];

// Tokens that need no ratio. The hairline only separates rows inside a card; every row is
// also separated by spacing, and nothing depends on seeing the line. (This is our reading of
// the WCAG non-text rule, not a quoted rule. Revisit if a hairline ever outlines a control.)
// The scrim only dims the page behind a dialog; nothing is read on it.
export const DECORATIVE: ColorPath[] = ["border.hairline", "bg.scrim"];
