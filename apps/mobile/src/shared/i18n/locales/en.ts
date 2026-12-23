// English is the source of truth for the key list. ka.ts must have exactly the same keys
// (the compiler and tests/i18n.test.ts both check this).
export const en = {
  home: {
    title: "Fasdakleba",
    hello: "Hello from the iPhone",
    zodAccepts: "Zod accepts a valid sample: {{value}}",
    zodRejects: "Zod rejects a bad sample: {{value}}",
    openGlyphs: "Georgian text check",
    openOffers: "Offers",
    language: "Language",
  },
  api: {
    checking: "API: checking...",
    reachable: "API: reachable (server time {{time}})",
    failed: "API: failed - {{message}}",
  },
  errors: {
    timeout: "The server did not answer in time.",
    network: "Could not reach the server.",
    http: "The server returned an error ({{status}}).",
    invalid: "The server sent data the app does not understand.",
    unknown: "Something went wrong.",
  },
  offers: {
    title: "Offers",
    loading: "Loading offers...",
    empty: "No offers right now.",
    error: "Could not load offers. {{message}}",
    retry: "Try again",
    sample: "Sample data, not a real offer",
    cashback: "{{value}}% cashback",
    discount: "{{value}}% off",
    otherBenefit: "Special offer",
    until: "Until {{date}}",
    endUnknown: "End date unknown",
    verified: "Last verified {{date}}",
    source: "Source",
    showing: "Showing {{shown}} of {{total}}",
  },
} as const;

// Same nesting as `en`, but any string. Lets ka.ts use different words with the same keys.
export type Translation<T> = {
  -readonly [K in keyof T]: T[K] extends string ? string : Translation<T[K]>;
};
