/**
 * Progresso de estudo, por id de conceito. É o único módulo que sabe onde isso fica guardado:
 * quando houver contas, só ele muda de destino.
 * Se o navegador bloquear o localStorage, o progresso vale só enquanto a página está aberta.
 */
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

  function gravar(id: string, mudanca: Partial<Registro>) {
    const registro = { ...ler(id), ...mudanca, atualizado: agora() };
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

  return {
    ler,
    todos,
    marcarEstudado: (id: string, estudado: boolean) => gravar(id, { estudado }),
    responder(id: string, certo: boolean) {
      const r = ler(id);
      return gravar(id, { acertos: r.acertos + (certo ? 1 : 0), erros: r.erros + (certo ? 0 : 1), ultimaCerta: certo });
    },
  };
}

// O acesso a `localStorage` pode lançar erro só de ser lido, por isso fica dentro da função.
export const progresso = criarProgresso(() => window.localStorage);
