import type { Lang } from "./aprendizado";

const pt = {
  titulo: "Seu progresso",
  explica: "Fica só neste navegador. Se você limpar os dados dele ou trocar de aparelho, o progresso não vai junto. Baixe uma cópia para guardar, ou abra em outro navegador a que você já tem.",
  oque: "O arquivo leva o que você estudou, a agenda de revisão, a sua lista, as respostas escritas, o código dos exercícios e os simulados. Nada é enviado para a internet.",
  baixar: "Baixar uma cópia",
  trazer: "Trazer de uma cópia",
  escolher: "Arquivo com a cópia do progresso",
  nomeArquivo: "progresso",
  baixou: "Pronto: {arquivo} está nos seus downloads.",
  semNada: "Ainda não há o que copiar. Estude um conceito ou responda uma pergunta primeiro.",
  trouxe: "Pronto. Conceitos estudados neste navegador: {c}. Perguntas na agenda: {p}. O que já estava aqui continua.",
  diferentes: "Respostas escritas que eram diferentes: {n}. Ficaram as daqui, e as outras continuam no arquivo.",
  continuar: "Continuar estudando",
  arquivoErrado: "Este arquivo não é uma cópia do progresso, ou está incompleto. Nada mudou aqui.",
  versaoNova: "Esta cópia foi feita por uma versão mais nova do site. Recarregue a página e tente de novo.",
  copiaVazia: "Esta cópia não tem nenhum progresso dentro. Nada mudou aqui.",
  bloqueado: "O navegador não deixou ler o progresso. Isso acontece em janela anônima ou com os dados do site bloqueados.",
  naoGravou: "Não deu para gravar neste navegador. O que você já tinha continua como estava.",
};

export const copia: Record<Lang, typeof pt> = {
  pt,
  en: {
    titulo: "Your progress",
    explica: "It lives only in this browser. If you clear its data or switch devices, your progress does not come along. Download a copy to keep, or open one you already have in another browser.",
    oque: "The file holds what you studied, your review schedule, your list, your written answers, your exercise code and your mock interviews. Nothing is sent over the internet.",
    baixar: "Download a copy",
    trazer: "Restore from a copy",
    escolher: "File with the copy of your progress",
    nomeArquivo: "progress",
    baixou: "Done: {arquivo} is in your downloads.",
    semNada: "There is nothing to copy yet. Study a concept or answer a question first.",
    trouxe: "Done. Concepts studied in this browser: {c}. Questions in the schedule: {p}. What was already here is still here.",
    diferentes: "Written answers that were different: {n}. The ones here were kept, and the others are still in the file.",
    continuar: "Keep studying",
    arquivoErrado: "This file is not a copy of your progress, or it is incomplete. Nothing changed here.",
    versaoNova: "This copy was made by a newer version of the site. Reload the page and try again.",
    copiaVazia: "This copy has no progress in it. Nothing changed here.",
    bloqueado: "The browser did not allow reading your progress. This happens in private windows or when site data is blocked.",
    naoGravou: "Could not save in this browser. What you already had is unchanged.",
  },
};
