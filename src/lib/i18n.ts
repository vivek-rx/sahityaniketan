import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import mrJson from "../locales/mr/translation.json";
import hiJson from "../locales/hi/translation.json";
import enJson from "../locales/en/translation.json";

const resources = {
  mr: {
    translation: mrJson,
  },
  hi: {
    translation: hiJson,
  },
  en: {
    translation: enJson,
  },
};

if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: "mr",
      fallbackLng: "mr",
      interpolation: {
        escapeValue: false, // React already escapes values
      },
      react: {
        useSuspense: false,
      },
    });
}

export default i18n;