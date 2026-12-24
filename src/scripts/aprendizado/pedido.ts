/** Monta o pedido que a pessoa cola na IA dela. Não chama API nenhuma. */
import type { Lang } from "../../i18n/aprendizado";

const MODELOS = {
  pt: {
    papel: "Aja como um entrevistador técnico que também ensina.",
    anteriores: "Perguntas anteriores desta conversa",
    contexto: "Situação",
    pergunta: "Pergunta",
    resposta: "Minha resposta",
    vazia: "Ainda não respondi. Peça a minha tentativa antes de qualquer explicação.",
    regras: [
      "Não entregue a resposta pronta.",
      "Diga o que está certo e o que está errado ou faltando, e dê uma pista por vez.",
      "Espere eu tentar de novo antes de seguir.",
      "Quando eu acertar, faça uma pergunta que aprofunde o mesmo caso.",
      "No fim, liste os erros da minha explicação e o que estudar.",
    ],
  },
  en: {
    papel: "Act as a technical interviewer who also teaches.",
    anteriores: "Earlier questions in this conversation",
    contexto: "Situation",
    pergunta: "Question",
    resposta: "My answer",
    vazia: "I have not answered yet. Ask for my attempt before explaining anything.",
    regras: [
      "Do not hand me the answer.",
      "Say what is right and what is wrong or missing, and give one hint at a time.",
      "Wait for me to try again before moving on.",
      "When I get it right, ask a question that goes deeper into the same case.",
      "At the end, list the mistakes in my explanation and what to study.",
    ],
  },
} satisfies Record<Lang, object>;

export function montarPedido(lang: Lang, { pergunta, resposta = "", anteriores = [], contexto = "" }: { pergunta: string; resposta?: string; anteriores?: string[]; contexto?: string }) {
  const m = MODELOS[lang];
  return [
    m.papel,
    ...(contexto.trim() ? [`${m.contexto}:\n${contexto.trim()}`] : []),
    ...(anteriores.length ? [`${m.anteriores}:\n${anteriores.map((a) => `- ${a}`).join("\n")}`] : []),
    `${m.pergunta}: ${pergunta}`,
    resposta.trim() ? `${m.resposta}:\n${resposta.trim()}` : m.vazia,
    m.regras.map((r, i) => `${i + 1}. ${r}`).join("\n"),
  ].join("\n\n");
}

export const MODOS = ["aprender", "perguntas", "codigo", "entrevista"] as const;
export type Modo = (typeof MODOS)[number];

const ESTUDO = {
  pt: {
    assunto: "[escreva o assunto]",
    base: ["Não entregue a resposta pronta antes de eu tentar.", "Dê uma pista por vez e espere eu responder.", "Se não tiver certeza de algo, diga que não tem, e indique onde conferir na documentação oficial."],
    modos: {
      aprender: ["Aja como um tutor de programação. Quero aprender: {assunto}.", "Comece perguntando o que eu já sei sobre isso.", "Explique uma ideia por vez, com um exemplo pequeno, e termine cada uma com uma pergunta para eu responder."],
      perguntas: ["Aja como um tutor e teste o que eu sei sobre: {assunto}.", "Faça uma pergunta por vez, começando pelo básico e aumentando a dificuldade.", "Prefira situações reais (o que acontece se...) a definições decoradas.", "No fim, liste o que eu errei e o que revisar."],
      codigo: ["Aja como um revisor de código que ensina. O tema é: {assunto}. Vou colar o meu código na próxima mensagem.", "Não reescreva o código. Aponte um problema por vez, do mais grave ao menor, e pergunte como eu resolveria."],
      entrevista: ["Aja como um entrevistador técnico. O tema é: {assunto}.", "Faça uma pergunta por vez e aprofunde a partir do que eu responder.", "Só no fim, diga o que foi bem, o que faltou e o que estudar."],
    },
    explique: ["Aja como um tutor. Vou explicar com as minhas palavras a pergunta abaixo, para você conferir.", "Pergunta", "Minha explicação", "Ainda não escrevi. Peça a minha explicação antes de qualquer outra coisa.", "Diga o que está certo, sem elogio vazio.", "Aponte a falha mais importante com uma pista ou uma pergunta, sem corrigir por mim."],
  },
  en: {
    assunto: "[write the topic]",
    base: ["Do not hand me the answer before I try.", "Give one hint at a time and wait for my reply.", "If you are not sure about something, say so, and point to where I can check it in the official documentation."],
    modos: {
      aprender: ["Act as a programming tutor. I want to learn: {assunto}.", "Start by asking what I already know about it.", "Explain one idea at a time, with a small example, and end each with a question for me to answer."],
      perguntas: ["Act as a tutor and test what I know about: {assunto}.", "Ask one question at a time, starting with the basics and getting harder.", "Prefer real situations (what happens if...) over memorised definitions.", "At the end, list what I got wrong and what to review."],
      codigo: ["Act as a code reviewer who teaches. The topic is: {assunto}. I will paste my code in the next message.", "Do not rewrite the code. Point out one problem at a time, worst first, and ask how I would fix it."],
      entrevista: ["Act as a technical interviewer. The topic is: {assunto}.", "Ask one question at a time and go deeper from my answers.", "Only at the end, say what went well, what was missing and what to study."],
    },
    explique: ["Act as a tutor. I will explain the question below in my own words so you can check it.", "Question", "My explanation", "I have not written it yet. Ask for my explanation before anything else.", "Say what is right, with no empty praise.", "Point out the most important gap with a hint or a question, without fixing it for me."],
  },
} satisfies Record<Lang, object>;

const numerar = (regras: string[]) => regras.map((r, i) => `${i + 1}. ${r}`).join("\n");

/** Pedido pronto de um jeito de estudar. Sem assunto, deixa a lacuna à mostra. */
export function montarEstudo(lang: Lang, modo: Modo, assunto = "") {
  const e = ESTUDO[lang];
  const [abertura, ...regras] = e.modos[modo];
  return `${abertura!.replace("{assunto}", () => assunto.trim() || e.assunto)}\n\n${numerar([...regras, ...e.base])}`;
}

/** "Explique você": a pessoa escreve e a IA confere, sem corrigir por ela. */
export function montarExplicacao(lang: Lang, pergunta: string, explicacao = "") {
  const e = ESTUDO[lang];
  const [papel, rotuloPergunta, rotuloExplicacao, vazia, ...regras] = e.explique;
  return [papel, `${rotuloPergunta}: ${pergunta}`, explicacao.trim() ? `${rotuloExplicacao}:\n${explicacao.trim()}` : vazia, numerar([...regras, ...e.base])].join("\n\n");
}
