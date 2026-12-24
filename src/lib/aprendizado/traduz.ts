import type { Lang } from "../../i18n/aprendizado";

/** Registro com bloco `en`: em inglês, os campos de `en` passam por cima. */
export function traduz<T extends { en: object }>(registro: T, lang: Lang): Omit<T, "en"> & T["en"] {
  const { en, ...resto } = registro;
  return (lang === "en" ? { ...resto, ...en } : resto) as Omit<T, "en"> & T["en"];
}
