import type { en } from "./locales/en";

// Makes t("home.title") type-checked: a misspelled key is a compile error, not a blank screen.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof en };
  }
}
