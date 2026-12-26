// Tokens that are the same in light and dark: spacing, shape and type sizes. Colours live in
// themes.ts. Components use these names, not bare numbers.

/** A 4-point spacing scale. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** How strongly the scrim dims the page behind a dialog. */
export const scrimOpacity = 0.5;

export const radius = { chip: 8, control: 10, card: 12, sheet: 20 } as const;

/** Minimum tap target on iOS, in points (CLAUDE.md design rules). */
export const minTapTarget = 44;

// An iOS-like text scale. Sizes are our own choice, not copied from Apple. They scale with the
// phone's text-size setting, so layouts must allow lines to grow.
export const typeScale = {
  largeTitle: { fontSize: 32, lineHeight: 40 },
  title: { fontSize: 22, lineHeight: 28 },
  headline: { fontSize: 17, lineHeight: 22 },
  body: { fontSize: 17, lineHeight: 24 },
  subhead: { fontSize: 15, lineHeight: 21 },
  footnote: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16 },
} as const;
