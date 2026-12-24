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
