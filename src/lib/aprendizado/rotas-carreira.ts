import type { Lang } from "../../i18n/aprendizado";
import { raiz } from "./rotas";

export const rotasCarreira = {
  entrevistas: (lang: Lang) => `${raiz(lang)}/entrevistas`,
  empresas: (lang: Lang) => `${raiz(lang)}/entrevistas/empresas`,
  carreiras: (lang: Lang) => `${raiz(lang)}/carreiras`,
  carreira: (lang: Lang, id: string) => `${raiz(lang)}/carreiras/${id}`,
};
