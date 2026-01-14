import ru from "./ru.json";
import en from "./en.json";

const dict = { ru, en };

export function getTranslator(lang) {
  const data = dict[lang] || dict.en;

  return function t(path) {
    return path.split(".").reduce((o, k) => o?.[k], data);
  };
}
