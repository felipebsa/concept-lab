import type { Lang } from "./aprendizado";

export const pratica: Record<Lang, { pergunta: string; sim: string; nao: string; dica: string }> = {
  pt: { pergunta: "Como foi?", sim: "Dei conta", nao: "Preciso estudar", dica: "Sua escolha entra na revisão." },
  en: { pergunta: "How did it go?", sim: "I got it", nao: "I need to study", dica: "Your choice goes into your review." },
};
