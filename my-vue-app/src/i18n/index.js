import { createI18n } from "vue-i18n";
import zh from "./lang/zh";
import en from "./lang/en";

const messages = {
  zh: { msg: zh },
  en: { msg: en },
};

const locale = localStorage.getItem("language") || "zh";

export default createI18n({
  legacy: false,
  globalInjection: true,
  locale,
  messages,
});
