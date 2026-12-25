/**
 * Confere um exercício: cada caso é um par [chamada, esperado], duas expressões Python.
 * O mesmo texto roda no navegador (python.worker.ts) e no `npm test`.
 */
export type Caso = [chamada: string, espera: string];
export interface Conferencia {
  ok: boolean;
  /** `repr` do que a chamada devolveu. */
  veio?: string;
  erro?: string;
}

export const ARNES = `
import json

def _conferir(casos, escopo):
    saida = []
    for chamada, espera in json.loads(casos):
        try:
            quer = eval(espera, escopo)
            veio = eval(chamada, escopo)
            certo = bool(veio == quer) and isinstance(veio, bool) == isinstance(quer, bool)
            saida.append({"ok": certo, "veio": repr(veio)[:300]})
        except Exception as e:
            saida.append({"ok": False, "erro": f"{type(e).__name__}: {e}"[:300]})
    return json.dumps(saida)

_conferir
`;
