/**
 * Menu em quatro grupos. Um item só aparece quando a página dele existe no site, então cada parte nova
 * entra sozinha e grupo sem nada não aparece.
 */
import type { Lang } from "../../i18n/aprendizado";
import { rotas } from "./rotas";

export const GRUPOS = ["estudar", "praticar", "explorar", "carreira"] as const;
export type Grupo = (typeof GRUPOS)[number];

type Texto = [nome: string, resumo: string];
interface Item { grupo: Grupo; pagina: string; pt: Texto; en: Texto }

export const ITENS: Item[] = [
  // As trilhas ficam na própria abertura.
  { grupo: "estudar", pagina: "#trilhas", pt: ["Trilhas", "Aulas em ordem, um conceito de cada vez."], en: ["Tracks", "Lessons in order, one concept at a time."] },
  { grupo: "estudar", pagina: "stacks", pt: ["Stacks e linguagens", "O que cada uma faz e o caminho até a carreira."], en: ["Stacks and languages", "What each one does and the path to a career."] },
  { grupo: "estudar", pagina: "por-onde-comecar", pt: ["Por onde começar", "Diga o que procura e veja por onde entrar."], en: ["Where to start", "Say what you are after and see where to enter."] },
  { grupo: "estudar", pagina: "revisar", pt: ["Revisar", "O que está na hora de lembrar."], en: ["Review", "What is due to be remembered."] },
  { grupo: "estudar", pagina: "cobrados", pt: ["O que sempre cobram", "Entrevista, dia a dia e prova, com o motivo."], en: ["What always comes up", "Interviews, daily work and exams, and why."] },
  { grupo: "estudar", pagina: "estudar-com-ia", pt: ["Estudar com IA", "O método e os pedidos prontos."], en: ["Studying with AI", "The method and ready prompts."] },
  { grupo: "praticar", pagina: "perguntas", pt: ["Banco de perguntas", "Responder com as suas palavras e conferir."], en: ["Question bank", "Answer in your own words and check."] },
  { grupo: "praticar", pagina: "revisar-codigo", pt: ["Revisar código de IA", "Achar o defeito antes de ver a resposta."], en: ["Review AI code", "Find the defect before seeing the answer."] },
  { grupo: "praticar", pagina: "algoritmos", pt: ["Algoritmos animados", "Prever cada passo e mudar os números."], en: ["Animated algorithms", "Predict each step and change the numbers."] },
  { grupo: "praticar", pagina: "trade-offs", pt: ["Trade-offs", "Escolher entre opções conforme a situação."], en: ["Trade-offs", "Choose between options for each situation."] },
  { grupo: "praticar", pagina: "projetos", pt: ["Projetos guiados", "Construir um sistema pequeno, do banco até o ar."], en: ["Guided projects", "Build a small system, from database to production."] },
  { grupo: "praticar", pagina: "simulados", pt: ["Simulados", "Entrevista com tempo, resposta só no fim."], en: ["Mock interviews", "Timed, answers only at the end."] },
  { grupo: "explorar", pagina: "sistemas/caminho-de-um-contrato", pt: ["O caminho de um contrato", "O sistema aberto: um pedido, da tela ao banco, e o que quebra."], en: ["The path of a contract", "The system opened up: one request, from screen to database, and what breaks."] },
  { grupo: "explorar", pagina: "sistemas/caminho-de-um-login", pt: ["O caminho de um login", "O que o sistema confere, o que ele não conta e o que vai no token."], en: ["The path of a login", "What the system checks, what it leaves unsaid and what goes in the token."] },
  { grupo: "explorar", pagina: "sistemas/caminho-de-uma-lista", pt: ["O caminho de uma lista", "Sessenta linhas do banco viram uma página na ordem certa."], en: ["The path of a list", "Sixty database rows become one page in the right order."] },
  { grupo: "explorar", pagina: "sistemas/caminho-de-uma-migracao", pt: ["O caminho de uma migração", "Mudar um banco em uso e ver onde a receita quebra."], en: ["The path of a migration", "Change a database in use and see where the recipe breaks."] },
  { grupo: "explorar", pagina: "sistemas", pt: ["Sistemas reais", "Como sistemas que existem resolvem cada problema."], en: ["Real systems", "How existing systems solve each problem."] },
  { grupo: "explorar", pagina: "biblioteca", pt: ["Biblioteca", "Design, layouts e skills."], en: ["Library", "Design, layouts and skills."] },
  { grupo: "carreira", pagina: "entrevistas", pt: ["Entrevistas", "Etapas, dicas e o que as empresas publicam."], en: ["Interviews", "Stages, tips and what companies publish."] },
  { grupo: "carreira", pagina: "carreiras", pt: ["Carreiras", "Stacks principais e a trilha de cada uma."], en: ["Careers", "Main stacks and the track for each."] },
  { grupo: "carreira", pagina: "mercado", pt: ["Mercado", "Gráficos com fonte."], en: ["Job market", "Charts with sources."] },
  { grupo: "carreira", pagina: "noticias", pt: ["Notícias", "Novidades de tecnologia, com link para a origem."], en: ["News", "Tech news, linked to the source."] },
];

export const NOMES: Record<Lang, Record<Grupo, string>> = {
  pt: { estudar: "Estudar", praticar: "Praticar", explorar: "Explorar", carreira: "Carreira" },
  en: { estudar: "Study", praticar: "Practise", explorar: "Explore", carreira: "Career" },
};

const PAGINAS = Object.keys(import.meta.glob("../../pages/aprendizado/**/*.astro"));
// Rascunho não vai para o site, então sem notícia revisada a página fica fora do menu.
const temNoticia = Object.values(import.meta.glob<string>("../../content/aprendizado/noticias/*.yaml", { query: "?raw", import: "default", eager: true })).some((n) => !/revisado_por"?:\s*(null|~)?\s*,?\s*$/m.test(n));
const existe = (pagina: string) => pagina.startsWith("#") || (pagina === "noticias" && !temNoticia ? false : PAGINAS.some((p) => p.endsWith(`/aprendizado/${pagina}.astro`) || p.endsWith(`/aprendizado/${pagina}/index.astro`)));

export function menu(lang: Lang) {
  return GRUPOS.map((grupo) => ({
    grupo,
    nome: NOMES[lang][grupo],
    href: `${rotas.inicio(lang)}/${grupo}`,
    itens: ITENS.filter((i) => i.grupo === grupo && existe(i.pagina)).map((i) => ({
      nome: i[lang][0],
      resumo: i[lang][1],
      href: i.pagina.startsWith("#") ? `${rotas.inicio(lang)}${i.pagina}` : `${rotas.inicio(lang)}/${i.pagina}`,
    })),
  })).filter((g) => g.itens.length > 0);
}

/** Grupo da página aberta, para marcar no menu. */
export function grupoDe(caminho: string): Grupo | undefined {
  const parte = caminho.replace(/^\/(en\/)?aprendizado\/?/, "").split("/")[0]!.replace(/\.html$/, "");
  if ((GRUPOS as readonly string[]).includes(parte)) return parte as Grupo;
  // Aula, conceito e trilha são estudo, mesmo sem item próprio no menu.
  if (["aula", "conceito", "trilhas"].includes(parte)) return "estudar";
  return ITENS.find((i) => i.pagina === parte)?.grupo;
}
