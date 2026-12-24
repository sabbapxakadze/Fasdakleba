// Colours of the placeholder card pictures (ADR 0006, decision 6). They are the same in light and
// dark, like a real card is, so they are not part of the Theme. They stay independent of the
// accent. tests/card-art.test.ts checks the label contrast on each one.
export const CARD_ART = {
  basic: "#62626B",
  premium: "#2C3550",
  gold: "#8A6508",
  label: "#FFFFFF",
  chip: "#FFFFFFD9", // the small "chip" drawn on the card
  edge: "#FFFFFF26", // a faint inner edge
} as const;
