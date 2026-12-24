// English is the source of truth for the key list. ka.ts must have exactly the same keys
// (the compiler and tests/i18n.test.ts both check this).
export const en = {
  settings: {
    title: "Settings",
    language: "Language",
    theme: "Appearance",
    themeSystem: "Automatic",
    themeLight: "Light",
    themeDark: "Dark",
    developer: "Developer",
    openGlyphs: "Georgian text check",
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
  welcome: {
    title: "Welcome",
    intro:
      "Fasdakleba shows card offers and discounts from Georgian banks in one place. Choose the cards you have and you will see only the offers that fit them.",
    note: "You can skip this and change your cards later.",
    continue: "Continue",
    skip: "Skip for now",
  },
  myCards: {
    title: "My cards",
    intro: "Choose the cards you have. Your choice stays on this phone.",
    chosen: "Chosen: {{count}}",
    loading: "Loading banks...",
    error: "Could not load banks. {{message}}",
    retry: "Try again",
    empty: "No banks available.",
    sampleBank: "Sample bank, not real",
    cached: "Showing the list saved on {{date}}.",
    saveFailed: "Could not save your choice on this phone. Try again.",
    kind: { debit: "Debit", credit: "Credit" },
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
    hintAll:
      "Showing all offers. Choose your cards to see only the ones that apply to you.",
    chooseCards: "Choose my cards",
    yourCards: "Offers for your cards: {{count}}",
    changeCards: "Change my cards",
    emptyForCards: "No offers for your cards right now.",
    matched: "For your card: {{names}}",
    scopeLabel: "Which offers to show",
    scopeMine: "My cards",
    scopeAll: "All offers",
    cachedUpdating: "Last updated {{date}}. Updating...",
    cachedOffline: "No connection. Showing the list from {{date}}.",
    allHint: "All offers. The ones that fit your cards are marked.",
  },
} as const;

// Same nesting as `en`, but any string. Lets ka.ts use different words with the same keys.
export type Translation<T> = {
  -readonly [K in keyof T]: T[K] extends string ? string : Translation<T[K]>;
};
