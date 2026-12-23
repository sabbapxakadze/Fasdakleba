// The 33 letters of modern Georgian (Mkhedruli), U+10D0 to U+10F0. Generated from code points
// so a typo cannot hide in a pasted string; tests/i18n.test.ts checks first, last and count.
export const GEORGIAN_LETTERS: readonly string[] = Array.from({ length: 33 }, (_, i) =>
  String.fromCodePoint(0x10d0 + i),
);
