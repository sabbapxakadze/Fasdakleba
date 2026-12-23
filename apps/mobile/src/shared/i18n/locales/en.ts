// English is the source of truth for the key list. ka.ts must have exactly the same keys
// (the compiler and tests/i18n.test.ts both check this).
export const en = {
  home: {
    title: "Fasdakleba",
    hello: "Hello from the iPhone",
    zodAccepts: "Zod accepts a valid sample: {{value}}",
    zodRejects: "Zod rejects a bad sample: {{value}}",
    openGlyphs: "Georgian text check",
  },
  api: {
    checking: "API: checking...",
    reachable: "API: reachable (server time {{time}})",
    failed: "API: failed - {{message}}",
  },
} as const;

// Same nesting as `en`, but any string. Lets ka.ts use different words with the same keys.
export type Translation<T> = {
  -readonly [K in keyof T]: T[K] extends string ? string : Translation<T[K]>;
};
