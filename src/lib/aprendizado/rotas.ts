/** Todo endereço da plataforma sai daqui. O inglês ganha o prefixo /en. */
import type { Lang } from "../../i18n/aprendizado";

/** Prefixo do idioma, para juntar com o resto: `${raiz(lang)}/pagina`. A página inicial é `rotas.inicio`. */
export const raiz = (lang: Lang) => (lang === "en" ? "/en" : "");

export const rotas = {
  inicio: (lang: Lang) => raiz(lang) || "/",
  revisar: (lang: Lang) => `${raiz(lang)}/revisar`,
  comecar: (lang: Lang) => `${raiz(lang)}/por-onde-comecar`,
  estudarIA: (lang: Lang) => `${raiz(lang)}/estudar-com-ia`,
  biblioteca: (lang: Lang) => `${raiz(lang)}/biblioteca`,
  cobrados: (lang: Lang) => `${raiz(lang)}/cobrados`,
  trilha: (lang: Lang, id: string) => `${raiz(lang)}/trilhas/${id}`,
  /** `id` da aula é "<trilha>/<aula>". */
  aula: (lang: Lang, id: string) => `${raiz(lang)}/aula/${id}`,
  conceito: (lang: Lang, id: string) => `${raiz(lang)}/conceito/${id}`,
  revisoesCodigo: (lang: Lang) => `${raiz(lang)}/revisar-codigo`,
  revisaoCodigo: (lang: Lang, id: string) => `${raiz(lang)}/revisar-codigo/${id}`,
  algoritmos: (lang: Lang) => `${raiz(lang)}/algoritmos`,
  algoritmo: (lang: Lang, id: string) => `${raiz(lang)}/algoritmos/${id}`,
  caminhoContrato: (lang: Lang) => `${raiz(lang)}/sistemas/caminho-de-um-contrato`,
  caminhoLogin: (lang: Lang) => `${raiz(lang)}/sistemas/caminho-de-um-login`,
  caminhoServicos: (lang: Lang) => `${raiz(lang)}/sistemas/caminho-de-uma-lista`,
  caminhoMigracao: (lang: Lang) => `${raiz(lang)}/sistemas/caminho-de-uma-migracao`,
  sistemas: (lang: Lang) => `${raiz(lang)}/sistemas`,
  sistema: (lang: Lang, id: string) => `${raiz(lang)}/sistemas/${id}`,
  projetos: (lang: Lang) => `${raiz(lang)}/projetos`,
  projeto: (lang: Lang, id: string) => `${raiz(lang)}/projetos/${id}`,
  perguntas: (lang: Lang) => `${raiz(lang)}/perguntas`,
  pergunta: (lang: Lang, id: string) => `${raiz(lang)}/perguntas/${id}`,
  stacks: (lang: Lang) => `${raiz(lang)}/stacks`,
  /** Ferramenta não tem página: o link abre a ficha dela no painel. */
  tecnologia: (lang: Lang, id: string) => `${raiz(lang)}/stacks#${id}`,
  linguagem: (lang: Lang, id: string) => `${raiz(lang)}/stacks/${id}`,
  compararLinguagens: (lang: Lang) => `${raiz(lang)}/stacks/mesma-tarefa`,
  tradeOffs: (lang: Lang) => `${raiz(lang)}/trade-offs`,
  tradeOff: (lang: Lang, id: string) => `${raiz(lang)}/trade-offs/${id}`,
};

/** O mesmo endereço nos dois idiomas, para o hreflang e o botão PT/EN. */
export const par = (rota: (lang: Lang) => string): Record<Lang, string> => ({ pt: rota("pt"), en: rota("en") });
