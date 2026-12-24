/**
 * Motor de passos: anda por uma lista de passos já prontos, sem saber qual é o algoritmo nem tocar na tela.
 * Cada algoritmo calcula todos os passos de uma vez (função pura), então voltar é só olhar o passo anterior.
 */
import type { Lang } from "../../../i18n/aprendizado";

export type Texto = Record<Lang, string>;

/** Feita antes de o passo aparecer: a pessoa prevê e só depois vê. */
export interface Pergunta {
  texto: Texto;
  opcoes: { id: string; texto: Texto }[];
  certa: string;
}

export interface Passo<E> {
  estado: E;
  /** Linhas do código que este passo executou, na ordem em que o Python passa por elas. Começa em 1. */
  linhas: number[];
  /** O que aconteceu e por quê. Trechos entre crases viram código. */
  texto: Texto;
  /** Valores mostrados ao lado do código. */
  variaveis: [nome: string, valor: string][];
  pergunta?: Pergunta;
  /** Só no último passo. `falhou` é quando o algoritmo erra ou não termina. */
  fim?: "achou" | "terminou" | "falhou";
}

/** O que cada algoritmo entrega. A tela, os controles e as perguntas são os mesmos para todos. */
export interface Peca<E, Entrada> {
  id: string;
  cenarios: { id: string; nome: Texto; entrada: Entrada }[];
  passos(entrada: Entrada): Passo<E>[];
  /** Uma ou mais versões do código. A chave é o que `versao` devolve. */
  codigos: Record<string, string>;
  versao(entrada: Entrada): string;
  /** HTML do desenho no primeiro passo. Só números e textos fixos entram aqui, nunca o texto digitado. */
  desenho(passos: Passo<E>[], lang: Lang): string;
  /** Campos do formulário, por nome, e o caminho de volta. */
  campos(entrada: Entrada): Record<string, string>;
  ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto };
}

export interface Situacao {
  indice: number;
  total: number;
  tocando: boolean;
  velocidade: number;
  prever: boolean;
  /** Há uma pergunta aberta sobre o próximo passo. */
  esperando: boolean;
  /** Resposta dada para chegar neste passo: `null` se a pessoa pulou, `undefined` se não houve pergunta. */
  resposta: string | null | undefined;
  certas: number;
  respondidas: number;
}

type Agendar = (acao: () => void, ms: number) => () => void;

const comRelogio: Agendar = (acao, ms) => {
  const id = setTimeout(acao, ms);
  return () => clearTimeout(id);
};

/** Tempo para ler o texto do passo antes de seguir, em milissegundos. */
export const duracao = (texto: string, velocidade: number) => Math.round((1200 + texto.length * 24) / velocidade);

export function criarTocador(
  passos: readonly Pick<Passo<unknown>, "texto" | "pergunta">[],
  aoMudar: (s: Situacao) => void,
  { lang = "pt" as Lang, prever = true, velocidade = 1, agendar = comRelogio } = {},
) {
  if (passos.length === 0) throw new Error("O algoritmo precisa de pelo menos um passo");
  const ultimo = passos.length - 1;
  const respostas = new Map<number, string | null>();
  let indice = 0;
  let tocando = false;
  let esperando = false;
  let cancelar: (() => void) | undefined;

  function situacao(): Situacao {
    const dadas = [...respostas].filter(([, r]) => r !== null);
    return {
      indice, total: passos.length, tocando, velocidade, prever, esperando,
      resposta: respostas.get(indice),
      respondidas: dadas.length,
      certas: dadas.filter(([i, r]) => r === passos[i]!.pergunta!.certa).length,
    };
  }

  /** Marca o próximo avanço automático, se for o caso, e avisa a tela. */
  function mudou() {
    cancelar?.();
    cancelar = undefined;
    if (indice === ultimo) tocando = false;
    if (tocando && !esperando) cancelar = agendar(adiante, duracao(passos[indice]!.texto[lang], velocidade));
    aoMudar(situacao());
  }

  function adiante() {
    if (indice === ultimo || esperando) return;
    if (prever && passos[indice + 1]!.pergunta && !respostas.has(indice + 1)) esperando = true;
    else indice++;
    mudou();
  }

  function irPara(i: number) {
    indice = Math.min(ultimo, Math.max(0, Math.trunc(i) || 0));
    esperando = false;
    mudou();
  }

  return {
    situacao,
    /** Com a pergunta aberta, só a resposta avança. */
    avancar() {
      if (esperando) return;
      tocando = false;
      adiante();
    },
    /** Com a pergunta aberta, voltar só fecha a pergunta. */
    voltar() {
      tocando = false;
      irPara(esperando ? indice : indice - 1);
    },
    irPara(i: number) {
      tocando = false;
      irPara(i);
    },
    /** Volta ao começo e esquece as respostas. */
    reiniciar() {
      tocando = false;
      respostas.clear();
      irPara(0);
    },
    /** No último passo, tocar começa de novo. */
    alternar() {
      if (indice === ultimo) {
        respostas.clear();
        indice = 0;
        tocando = true;
      } else tocando = !tocando;
      mudou();
    },
    /** `null` pula a pergunta. Se estava tocando, continua sozinho. */
    responder(id: string | null) {
      if (!esperando) return;
      respostas.set(indice + 1, id);
      esperando = false;
      indice++;
      mudou();
    },
    mudarVelocidade(v: number) {
      velocidade = v;
      mudou();
    },
    ligarPrevisao(sim: boolean) {
      prever = sim;
      if (!sim && esperando) {
        esperando = false;
        indice++;
      }
      mudou();
    },
    encerrar() {
      cancelar?.();
      cancelar = undefined;
    },
  };
}

export type Tocador = ReturnType<typeof criarTocador>;
