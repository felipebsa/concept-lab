/** O que a tela e os motores (workers) trocam entre si. */
export interface Pedido {
  codigo: string;
  preparo: string;
}
export type Saida =
  | { tipo: "tabela"; colunas: string[]; linhas: (string | null)[][]; total: number }
  | { tipo: "texto"; texto: string };
export type Resposta = { tipo: "pronto" } | { tipo: "falhou" } | { tipo: "resultado"; saidas: Saida[]; erro?: string };

/** Quantas linhas de resultado vão para a tela. O total continua sendo informado. */
export const MAXIMO_LINHAS = 100;
