/** Textos fixos da tela de algoritmos, iguais para todas as peças. */
import type { Lang } from "../../../i18n/aprendizado";

export const textos = {
  pt: {
    titulo: "Algoritmos animados",
    resumo: "Veja cada passo, tente prever o próximo e mude os números para testar.",
    cenarios: "Escolha um caso",
    desenho: "Desenho do passo atual",
    controles: "Controles da animação",
    tocar: "Tocar",
    pausar: "Pausar",
    denovo: "Ver de novo",
    voltar: "Passo anterior",
    avancar: "Próximo passo",
    reiniciar: "Voltar ao começo",
    posicao: "Passo",
    passoDe: "Passo {i} de {n}",
    velocidade: "Velocidade",
    prever: "Perguntar antes de cada passo importante",
    pular: "Só mostrar",
    acertou: "Você previu certo.",
    errou: "Não foi o que aconteceu.",
    placar: "Previsões certas: {c} de {r}",
    codigo: "Código em Python",
    valores: "Valores agora",
    todos: "Todos os passos em texto",
    mexa: "Use os seus números",
    rodar: "Rodar com estes números",
    teclas: "No teclado: setas para andar, números para responder.",
    semScript: "A animação precisa de JavaScript. Os passos em texto estão logo abaixo.",
    abrir: "Abrir a animação",
    custo: "Custo",
    tempo: "Tempo",
    memoria: "Memória",
    praticar: "Pratique",
  },
  en: {
    titulo: "Animated algorithms",
    resumo: "Watch each step, try to predict the next one, and change the numbers to test it.",
    cenarios: "Pick a case",
    desenho: "Drawing of the current step",
    controles: "Animation controls",
    tocar: "Play",
    pausar: "Pause",
    denovo: "Watch again",
    voltar: "Previous step",
    avancar: "Next step",
    reiniciar: "Back to the start",
    posicao: "Step",
    passoDe: "Step {i} of {n}",
    velocidade: "Speed",
    prever: "Ask me before each important step",
    pular: "Just show me",
    acertou: "Your prediction was right.",
    errou: "That is not what happened.",
    placar: "Right predictions: {c} of {r}",
    codigo: "Python code",
    valores: "Values now",
    todos: "Every step as text",
    mexa: "Use your own numbers",
    rodar: "Run with these numbers",
    teclas: "On the keyboard: arrows to move, numbers to answer.",
    semScript: "The animation needs JavaScript. The steps as text are right below.",
    abrir: "Open the animation",
    custo: "Cost",
    tempo: "Time",
    memoria: "Memory",
    praticar: "Practise",
  },
} satisfies Record<Lang, Record<string, string>>;

/** Trechos entre crases viram <code>. Escapa o resto. */
export const comCodigo = (texto: string) =>
  texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/`([^`]+)`/g, '<code translate="no">$1</code>');
