/** Índice de "Por onde começar" e da busca: um arquivo por idioma, baixado só quando alguém procura. */
import { getCollection } from "astro:content";
import type { Lang } from "../../i18n/aprendizado";
import { base } from "../../i18n/aprendizado-base";
import { conteudo } from "./conteudo";
import { rotas } from "./rotas";
import { tradeOffs } from "./trade-offs";
import { traduz } from "./traduz";
import { rotasCarreira } from "./rotas-carreira";
import { projetos } from "./projetos";
import { sistemas } from "./sistemas";
import { stacks } from "./stacks";
import { INICIO, type Item, type Stack } from "./sugerir";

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

const CHAT = "chatgpt gpt claude gemini copilot";
const PAGAR_DUAS_VEZES = "pagamento cobranca duplicado payment charge duplicate";
/** Nomes que a pessoa usaria e que não estão no texto do item. INICIO marca o que serve para quem nunca programou. */
const TAMBEM: Record<string, string> = {
  "aula/ia/tokens-contexto-e-previsao": CHAT,
  "conceito/prever-a-proxima": CHAT,
  "conceito/idempotencia": PAGAR_DUAS_VEZES,
  "pergunta/be-idempotencia-cobranca": PAGAR_DUAS_VEZES,
  "pergunta/be-webhook-pagamento": PAGAR_DUAS_VEZES,
  "linguagem/python": INICIO,
  "ferramenta/html": `${INICIO} site loja store`,
  "aula/fundamentos/cliente-e-servidor": INICIO,
  "trilha/frontend": "site pagina tela loja store",
  "carreira/front-end": "site",
  "carreira/mobile": "celular app aplicativo",
  "pergunta/be-limite-de-pedidos": "rate limit rate limiting forca bruta brute force",
};
const usados = new Set<string>();
const tambem = (chave: string) => {
  usados.add(chave);
  return TAMBEM[chave] ?? "";
};

export async function dadosComecar(lang: Lang): Promise<Item[]> {
  const { trilhas, conceitos, aulas, perguntas } = await conteudo();
  const { linguagens, tecnologias, carreiras } = await stacks();
  const semCrase = (t: string) => t.replaceAll("`", "");
  const itens: Item[] = [
    { url: `${rotas.comecar(lang)}#base`, tipo: "base", titulo: base[lang].titulo, resumo: base[lang].pede, termos: INICIO, stacks: [], nivel: 1 },
    ...trilhas
      .filter((x) => x.data.aulas.length)
      .map((x) => ({
        url: rotas.trilha(lang, x.id),
        tipo: "trilha" as const,
        titulo: traduz(x.data, lang).nome,
        resumo: traduz(x.data, lang).resumo,
        termos: tambem(`trilha/${x.id}`),
        stacks: DE[x.id] ?? [],
        nivel: 1,
      })),
    ...trilhas.flatMap((x) => x.data.aulas.map((nome) => aulas.find((a) => a.id === `${x.id}/${nome}`)!)).map(({ id, data: a }) => ({
      url: rotas.aula(lang, id),
      tipo: "aula" as const,
      titulo: traduz(a, lang).titulo,
      resumo: traduz(a, lang).resumo,
      termos: tambem(`aula/${id}`),
      stacks: DE[id.split("/")[0]!] ?? [],
      nivel: 1,
    })),
    ...conceitos.map(({ id, data: c }) => ({
      url: rotas.conceito(lang, id),
      tipo: "conceito" as const,
      titulo: c.pergunta[lang],
      resumo: c.resposta[lang],
      termos: `${c.apelidos[lang].join(" ")} ${tambem(`conceito/${id}`)}`,
      stacks: DE[c.trilha] ?? [],
      nivel: c.nivel,
    })),
    ...perguntas.map(({ id, data: p }) => ({
      url: rotas.pergunta(lang, id),
      tipo: "pergunta" as const,
      titulo: semCrase((p.titulo ?? p.passos[0]!.pergunta)[lang]),
      resumo: semCrase([p.abertura?.[lang], ...p.passos.map((x) => x.pergunta[lang])].filter(Boolean).join(" ")),
      // O id é descritivo (ex.: py-closure-laco) e traz o nome do assunto.
      termos: [id, ...p.conceitos].join(" ").replaceAll("-", " ") + " " + tambem(`pergunta/${id}`),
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
    ...(await sistemas()).map(({ id, data: d }) => ({
      url: rotas.sistema(lang, id),
      tipo: "sistema" as const,
      titulo: `${d.nome}: ${d.pergunta[lang]}`,
      resumo: `${d.oque[lang]}. ${d.ensina[lang]}`,
      termos: "",
      stacks: [],
      nivel: 2,
    })),
    ...(await projetos()).map(({ id, data: p }) => ({
      url: rotas.projeto(lang, id),
      tipo: "projeto" as const,
      titulo: p.titulo[lang],
      resumo: p.resumo[lang],
      termos: lang === "pt" ? "projeto pratico guiado" : "guided project",
      stacks: [],
      nivel: 2,
    })),
    ...linguagens.map(({ id, data: l }) => ({
      url: rotas.linguagem(lang, id),
      tipo: "linguagem" as const,
      titulo: l.nome,
      resumo: l.frase[lang],
      termos: `${id} ${tambem(`linguagem/${id}`)}`,
      cobre: l.areas.map((a) => a.nome[lang]).join(" "),
      stacks: [],
      nivel: 1,
    })),
    ...tecnologias.map(({ id, data: x }) => ({
      url: rotas.tecnologia(lang, id),
      tipo: "ferramenta" as const,
      titulo: x.nome,
      resumo: x.faz[lang],
      termos: `${id} ${tambem(`ferramenta/${id}`)}`,
      stacks: [],
      nivel: 1,
    })),
    ...carreiras.map(({ id, data: c }) => ({
      url: rotasCarreira.carreira(lang, id),
      tipo: "carreira" as const,
      titulo: c.nome[lang],
      resumo: c.dia[lang],
      termos: `${lang === "pt" ? "carreira" : "career"} ${tambem(`carreira/${id}`)}`,
      stacks: [],
      nivel: 1,
    })),
  ];
  const sobrou = Object.keys(TAMBEM).filter((chave) => !usados.has(chave));
  if (sobrou.length) throw new Error(`dadosComecar.ts: TAMBEM cita o que não existe: ${sobrou.join(", ")}`);
  return itens;
}
