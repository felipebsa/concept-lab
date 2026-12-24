/** O caminho do contrato no formato que a tela de portas usa. */
import type { Caminho } from "../caminhos/tipos.ts";
import { corpo, httpDe, opcoes, portas, resolver, sqlDe, type Consulta, type Final, type Pedido, type Porta } from "./regras.ts";

export const contratoCaminho: Caminho<Pedido, Porta, Consulta, Final> = {
  portas,
  opcoes,
  finais: { gravado: "201", "sem-identidade": "401", "dado-invalido": "422", "imovel-nao-existe": "404", "inquilino-nao-existe": "404", "ja-terminou": "400", "periodo-ocupado": "409", "banco-recusou": "400" },
  resolver: (p) => {
    const r = resolver(p);
    return { ...r, ok: r.final === "gravado" };
  },
  sqlDe,
  pedidoDe: httpDe,
  respostaDe: (p, r) => JSON.stringify(r.detalhe === null ? { id: 31, landlord_id: 7, ...corpo(p), created_at: "2026-12-24T04:26:33" } : { detail: r.detalhe }),
};
