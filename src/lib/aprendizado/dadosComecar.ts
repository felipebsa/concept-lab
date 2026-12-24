/** Índice de "Por onde começar": um arquivo por idioma, baixado só por essa página. */
import { getCollection } from "astro:content";
import type { Lang } from "../../i18n/aprendizado";
import { conteudo } from "./conteudo";
import { rotas } from "./rotas";
import { tradeOffs } from "./trade-offs";
import { traduz } from "./traduz";
import type { Item, Stack } from "./sugerir";

// Tema da pergunta ou do trade-off, e trilha do conceito, para as stacks da tela.
const DE: Record<string, Stack[]> = {
  arquitetura: ["arquitetura"],
  padroes: ["arquitetura"],
  backend: ["backend"],
  api: ["backend"],
  sql: ["sql"],
  dados: ["sql"],
  logica: ["logica"],
  javascript: ["javascript"],
  frontend: ["frontend"],
  "front-end": ["frontend"],
  design: ["frontend"],
  web3d: ["frontend"],
  ia: ["ia"],
  "dev-com-ia": ["ia"],
  "estudar-com-ia": ["ia"],
};

export async function dadosComecar(lang: Lang): Promise<Item[]> {
  const { conceitos, aulas, perguntas } = await conteudo();
  const semCrase = (t: string) => t.replaceAll("`", "");
  return [
    ...aulas.map(({ id, data: a }) => ({
      url: rotas.aula(lang, id),
      tipo: "aula" as const,
      titulo: traduz(a, lang).titulo,
      resumo: traduz(a, lang).resumo,
      termos: "",
      stacks: DE[id.split("/")[0]!] ?? [],
      nivel: 1,
    })),
    ...conceitos.map(({ id, data: c }) => ({
      url: rotas.conceito(lang, id),
      tipo: "conceito" as const,
      titulo: c.pergunta[lang],
      resumo: c.resposta[lang],
      termos: c.apelidos[lang].join(" "),
      stacks: DE[c.trilha] ?? [],
      nivel: c.nivel,
    })),
    ...perguntas.map(({ id, data: p }) => ({
      url: rotas.pergunta(lang, id),
      tipo: "pergunta" as const,
      titulo: semCrase((p.titulo ?? p.passos[0]!.pergunta)[lang]),
      resumo: semCrase([p.abertura?.[lang], ...p.passos.map((x) => x.pergunta[lang])].filter(Boolean).join(" ")),
      // O id é descritivo (ex.: py-closure-laco) e traz o nome do assunto.
      termos: [id, ...p.conceitos].join(" ").replaceAll("-", " "),
      // As perguntas de Python e as de back-end do banco usam Python.
      stacks: [...(DE[p.tema] ?? []), ...(/^(py|be)-/.test(id) ? (["python"] as const) : [])],
      nivel: p.nivel,
    })),
    ...(await tradeOffs()).map(({ id, data: d }) => ({
      url: rotas.tradeOff(lang, id),
      tipo: "trade-off" as const,
      titulo: d.pergunta[lang],
      resumo: d.resposta[lang],
      termos: d.opcoes.map((o) => o.nome[lang]).join(" "),
      stacks: DE[d.tema] ?? [],
      nivel: d.nivel,
    })),
    ...(await getCollection("algoritmos")).map(({ id, data: a }) => ({
      url: rotas.algoritmo(lang, id),
      tipo: "algoritmo" as const,
      titulo: traduz(a, lang).nome,
      resumo: traduz(a, lang).resumo,
      termos: lang === "pt" ? "algoritmo" : "algorithm",
      stacks: ["logica" as const],
      nivel: 1,
    })),
  ];
}
