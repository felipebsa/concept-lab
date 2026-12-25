/** O que a tela e os motores (workers) trocam entre si. */
import type { Caso, Conferencia } from "../../../lib/aprendizado/arnes";

export interface Pedido {
  codigo: string;
  preparo: string;
  /** Casos de um exercício. Rodam depois do código, no mesmo escopo. */
  testes?: Caso[];
}
export type Saida =
  | { tipo: "tabela"; colunas: string[]; linhas: (string | null)[][]; total: number }
  | { tipo: "texto"; texto: string };
export type Resposta = { tipo: "pronto" } | { tipo: "falhou" } | { tipo: "resultado"; saidas: Saida[]; erro?: string; testes?: Conferencia[] };

/** Quantas linhas de resultado vão para a tela. O total continua sendo informado. */
export const MAXIMO_LINHAS = 100;
