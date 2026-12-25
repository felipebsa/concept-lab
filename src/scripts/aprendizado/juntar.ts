/**
 * Junta o progresso do navegador com o da conta. Funções puras, com as mesmas regras de api/radicis_api/progresso.py:
 * o registro mais novo vence, e os contadores de acertos e erros nunca diminuem.
 */
import type { Registro } from "./progresso.ts";
import type { Agenda } from "./revisao.ts";

export interface Estudo {
  conceitos: Record<string, Registro>;
  revisao: Agenda;
}

export function juntar(a: Estudo, b: Estudo): Estudo {
  const conceitos = { ...a.conceitos };
  for (const [id, r] of Object.entries(b.conceitos)) {
    const meu = conceitos[id];
    conceitos[id] = meu
      ? { ...(r.atualizado > meu.atualizado ? r : meu), acertos: Math.max(r.acertos, meu.acertos), erros: Math.max(r.erros, meu.erros) }
      : r;
  }
  const revisao = { ...a.revisao };
  for (const [chave, c] of Object.entries(b.revisao)) {
    const meu = revisao[chave];
    if (!meu || c.quando > meu.quando) revisao[chave] = c;
  }
  return { conceitos, revisao };
}

const numero = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;

/**
 * O que mudou neste navegador desde `desde`. Um registro estragado fica de fora,
 * porque a api recusa o envio inteiro e o resto nunca seria salvo.
 */
export function mudancas(estudo: Estudo, desde: number): Estudo {
  const conceitos: Estudo["conceitos"] = {};
  for (const [id, r] of Object.entries(estudo.conceitos)) {
    if (!/^[a-z0-9][a-z0-9-]{0,119}$/.test(id) || !r || !numero(r.atualizado) || r.atualizado < desde) continue;
    if (!numero(r.acertos) || !numero(r.erros)) continue;
    conceitos[id] = {
      estudado: r.estudado === true,
      acertos: r.acertos,
      erros: r.erros,
      ultimaCerta: typeof r.ultimaCerta === "boolean" ? r.ultimaCerta : null,
      atualizado: r.atualizado,
    };
  }
  const revisao: Agenda = {};
  for (const [chave, c] of Object.entries(estudo.revisao)) {
    if (!/^[a-z0-9][a-z0-9-]*:[a-z0-9]+$/.test(chave) || chave.length > 160 || !c || !numero(c.quando) || c.quando < desde) continue;
    if (!numero(c.caixa) || !numero(c.vence)) continue;
    revisao[chave] = { caixa: c.caixa, vence: c.vence, quando: c.quando };
  }
  return { conceitos, revisao };
}

export const vazio = (e: Estudo) => !Object.keys(e.conceitos).length && !Object.keys(e.revisao).length;
