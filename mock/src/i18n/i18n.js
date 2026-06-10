import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./en.json";
import hi from "./hi.json";
import kan from "./kan.json";

const lang = localStorage.getItem("lang") || "en";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      kan: { translation: kan }
    },
    lng: lang,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;