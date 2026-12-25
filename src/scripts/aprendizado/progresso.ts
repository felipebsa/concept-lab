/**
 * Progresso de estudo, por id de conceito. É o único módulo que sabe onde isso fica guardado no navegador.
 * A cópia na conta, quando ligada, é de conta.ts: ele lê e grava por aqui, e o resto do site não muda.
 * Se o navegador bloquear o localStorage, o progresso vale só enquanto a página está aberta.
 */
import { anotar, type Agenda } from "./revisao.ts";

export interface Registro {
  estudado: boolean;
  acertos: number;
  erros: number;
  /** Se a última resposta no quiz foi certa. `null` se nunca respondeu. */
  ultimaCerta: boolean | null;
  atualizado: number;
}

type Armazem = Pick<Storage, "getItem" | "setItem">;

export const CHAVE = "aprendizado:progresso:v1";
export const CHAVE_AGENDA = "aprendizado:revisao:v1";
export const CHAVE_LISTA = "aprendizado:lista:v1";
export const CHAVE_RESPOSTAS = "aprendizado:respostas:v1";
export const CHAVE_SIMULADOS = "aprendizado:simulados:v1";
export const CHAVE_VISITA = "aprendizado:visita:v1";

/** A última aula em que a pessoa ficou lendo. */
export interface Visita {
  aula: string;
  quando: number;
}

/** Um simulado em andamento ou terminado. */
export interface Tentativa {
  inicio: number;
  fim?: number;
  passo: number;
  relogio: boolean;
  ia: string;
  respostas: string[];
  /** Nota de 0 a 2 por critério, dada pela própria pessoa. */
  notas: Record<string, number>;
  /** "Dei conta" (true) ou "Preciso estudar" (false), pela posição da pergunta. No sorteado, pelo id dela. */
  deuConta?: Record<string, boolean>;
  /** Só no simulado sorteado: as perguntas que saíram, na ordem, e o tempo escolhido. */
  perguntas?: string[];
  minutos?: number;
  /** Perguntas de sorteios anteriores, para não repetir antes da hora. */
  antes?: string[];
}

export function criarProgresso(obterArmazem: () => Armazem, agora: () => number = Date.now) {
  const memoria: Record<string, Registro> = {};
  let semArmazem = false;

  function todos(): Record<string, Registro> {
    if (!semArmazem) {
      try {
        const texto = obterArmazem().getItem(CHAVE);
        const lido: unknown = texto ? JSON.parse(texto) : {};
        // Lê sempre de novo, para duas abas abertas não apagarem uma à outra.
        return lido && typeof lido === "object" && !Array.isArray(lido) ? (lido as Record<string, Registro>) : {};
      } catch (e) {
        if (e instanceof SyntaxError) return {}; // conteúdo estragado: começa de novo
        semArmazem = true;
      }
    }
    return { ...memoria };
  }

  const ler = (id: string): Registro => ({
    estudado: false,
    acertos: 0,
    erros: 0,
    ultimaCerta: null,
    atualizado: 0,
    ...(todos()[id] as Partial<Registro> | undefined),
  });

  function gravar(id: string, mudanca: Partial<Registro>, atualizado = agora()) {
    const registro = { ...ler(id), ...mudanca, atualizado };
    const tudo = { ...todos(), [id]: registro };
    memoria[id] = registro;
    if (!semArmazem) {
      try {
        obterArmazem().setItem(CHAVE, JSON.stringify(tudo));
      } catch {
        semArmazem = true; // cota cheia ou bloqueado
        Object.assign(memoria, tudo);
      }
    }
    return registro;
  }

  // Guarda simples para o resto (lista própria e respostas escritas), com a mesma reserva em memória.
  const extras: Record<string, unknown> = {};
  function obter(chave: string): unknown {
    if (chave in extras) return extras[chave]; // uma gravação falhou: a memória é a versão mais nova
    try {
      const texto = obterArmazem().getItem(chave);
      return texto ? JSON.parse(texto) : undefined;
    } catch {
      return undefined;
    }
  }
  function guardar(chave: string, valor: unknown) {
    try {
      obterArmazem().setItem(chave, JSON.stringify(valor));
      delete extras[chave];
    } catch {
      extras[chave] = valor;
    }
  }
  const lista = (): string[] => {
    const l = obter(CHAVE_LISTA);
    return Array.isArray(l) ? l.filter((x): x is string => typeof x === "string") : [];
  };
  const respostas = (): Record<string, string> => {
    const r = obter(CHAVE_RESPOSTAS);
    return r && typeof r === "object" && !Array.isArray(r) ? (r as Record<string, string>) : {};
  };

  const simulados = (): Record<string, Tentativa> => {
    const s = obter(CHAVE_SIMULADOS);
    return s && typeof s === "object" && !Array.isArray(s) ? (s as Record<string, Tentativa>) : {};
  };

  const agenda = (): Agenda => {
    const a = obter(CHAVE_AGENDA);
    return a && typeof a === "object" && !Array.isArray(a) ? (a as Agenda) : {};
  };

  return {
    ler,
    todos,
    agenda,
    /** Agenda a revisão de uma pergunta. Chame só na primeira tentativa: a de depois da explicação não mede memória. */
    revisar(chave: string, certo: boolean) {
      const atual = agenda();
      const cartao = anotar(atual[chave], certo, agora());
      guardar(CHAVE_AGENDA, { ...atual, [chave]: cartao });
      return cartao;
    },
    lista,
    respostas,
    simulado: (id: string): Tentativa | undefined => {
      const t = simulados()[id];
      return t && Array.isArray(t.respostas) ? t : undefined;
    },
    /** `undefined` apaga a tentativa. */
    salvarSimulado(id: string, tentativa: Tentativa | undefined) {
      const { [id]: _, ...resto } = simulados();
      guardar(CHAVE_SIMULADOS, tentativa ? { ...resto, [id]: tentativa } : resto);
    },
    /** Põe ou tira da lista própria. Devolve se ficou na lista. */
    alternarNaLista(id: string) {
      const atual = lista();
      const tem = atual.includes(id);
      guardar(CHAVE_LISTA, tem ? atual.filter((x) => x !== id) : [...atual, id]);
      return !tem;
    },
    visita(): Visita | undefined {
      const v = obter(CHAVE_VISITA) as Visita | null | undefined;
      return typeof v?.aula === "string" && typeof v.quando === "number" ? v : undefined;
    },
    visitar: (aula: string) => guardar(CHAVE_VISITA, { aula, quando: agora() } satisfies Visita),
    resposta: (chave: string) => respostas()[chave] ?? "",
    salvarResposta: (chave: string, texto: string) => guardar(CHAVE_RESPOSTAS, { ...respostas(), [chave]: texto }),
    marcarEstudado: (id: string, estudado: boolean) => gravar(id, { estudado }),
    /** Soma um acerto de data desconhecida, sem mudar a data nem a última resposta. */
    acertoAntigo(id: string) {
      const r = ler(id);
      return gravar(id, { acertos: r.acertos + 1, ultimaCerta: r.ultimaCerta ?? true }, r.atualizado);
    },
    responder(id: string, certo: boolean) {
      const r = ler(id);
      return gravar(id, { acertos: r.acertos + (certo ? 1 : 0), erros: r.erros + (certo ? 0 : 1), ultimaCerta: certo });
    },
  };
}

/** Troca de uma vez os registros e a agenda, com o que veio da conta. */
export function gravarEstudo(armazem: Armazem, conceitos: Record<string, Registro>, revisao: Agenda) {
  armazem.setItem(CHAVE, JSON.stringify(conceitos));
  armazem.setItem(CHAVE_AGENDA, JSON.stringify(revisao));
}

// O acesso a `localStorage` pode lançar erro só de ser lido, por isso fica dentro da função.
export const progresso = criarProgresso(() => window.localStorage);
