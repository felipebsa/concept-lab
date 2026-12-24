/** O que a tela de portas escreve, igual em todos os caminhos. */
import type { Lang } from "../../../i18n/aprendizado";

export interface TextoPorta { nome: string; faz: string; sem: string; ideia: string; explica: string }
interface Comuns {
  enviar: string; resultado: string; ouviu: string; nadaOuviu: string; encurtado: string; placar: string;
  sem: string; pedido: string; naPorta: Record<"passou" | "parou" | "pulou" | "fechada", string>; aprenda: string; anterior: string; proxima: string; portaDe: string;
  fontes: string; lidoEm: string;
}
interface Proprios {
  titulo: string; resumo: string; frase: string; rotulos: Record<string, string>; opcoes: Record<string, Record<string, string>>;
  caminho: string; metas: string; metasTexto: string; todas: string; finais: Record<string, { titulo: string; explica: string; pista: string }>;
  portas: Record<string, TextoPorta>; semScript: string;
}
export type TextosCaminho = Comuns & Proprios;

/** Uma pergunta com duas respostas e o resultado medido de cada caso. */
export interface TextosExperimento {
  titulo: string; texto: string; escolha: string; pergunta: string; respostas: [string, string]; nota: string; porque: [string, string][];
  casos: { id: string; nome: string; certa: 0 | 1; veredito: string; barras?: { nome: string; valor: number; rotulo: string }[]; linhas?: string[][] }[];
  /** Cabeçalho da tabela de `linhas`. */
  colunas?: string[];
}
export interface TextosPagina extends TextosCaminho { experimento: TextosExperimento }

export const comuns: Record<Lang, Comuns & { certo: string; errado: string; outro: string; experimentoSem: string }> = {
  pt: {
    enviar: "Enviar pedido", resultado: "Resposta do sistema", ouviu: "O que o banco recebeu", nadaOuviu: "Nada. O pedido parou antes da primeira consulta.",
    encurtado: "Consultas gravadas do Nidaris rodando, com a lista de colunas encurtada e números de exemplo.", placar: "{n} de {total} encontradas",
    sem: "Sem esta porta", pedido: "O pedido enviado", naPorta: { passou: "O pedido passou", parou: "O pedido parou aqui", pulou: "Não se aplica a este pedido", fechada: "O pedido não chegou até aqui" },
    aprenda: "Aprenda a fundo:", anterior: "Porta anterior", proxima: "Próxima porta", portaDe: "Porta {i} de {total}", fontes: "Fontes", lidoEm: "consultado em 24/12/2026",
    certo: "Você previu certo.", errado: "Não foi o que aconteceu.", outro: "Tentar outro caso", experimentoSem: "Para dar um palpite é preciso JavaScript. O resultado de cada caso:",
  },
  en: {
    enviar: "Send request", resultado: "System response", ouviu: "What the database received", nadaOuviu: "Nothing. The request stopped before the first query.",
    encurtado: "Queries recorded from Nidaris running, with the column list shortened and sample numbers.", placar: "{n} of {total} found",
    sem: "Without this door", pedido: "The request sent", naPorta: { passou: "The request went through", parou: "The request stopped here", pulou: "Does not apply to this request", fechada: "The request never got here" },
    aprenda: "Go deeper:", anterior: "Previous door", proxima: "Next door", portaDe: "Door {i} of {total}", fontes: "Sources", lidoEm: "read on 2026-12-24",
    certo: "You called it.", errado: "That is not what happened.", outro: "Try another case", experimentoSem: "Guessing needs JavaScript. The result of each case:",
  },
};
