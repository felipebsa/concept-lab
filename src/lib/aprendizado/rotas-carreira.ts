import type { Lang } from "../../i18n/aprendizado";
import { rotas } from "./rotas";

export const rotasCarreira = {
  entrevistas: (lang: Lang) => `${rotas.inicio(lang)}/entrevistas`,
  empresas: (lang: Lang) => `${rotas.inicio(lang)}/entrevistas/empresas`,
  carreiras: (lang: Lang) => `${rotas.inicio(lang)}/carreiras`,
  carreira: (lang: Lang, id: string) => `${rotas.inicio(lang)}/carreiras/${id}`,
};
