/**
 * Dois cadastros do mesmo contrato ao mesmo tempo, gravados com o Nidaris rodando num PostgreSQL 16 local
 * (commit aa5384a, 2026-12-24). Tempos em milissegundos. Uma pausa de 300 ms entre conferir e gravar foi
 * acrescentada na gravação, para os dois pedidos sempre se cruzarem. Cada caso foi repetido três vezes.
 * As versões sem trava existem só nessa cópia: o Nidaris usa as duas.
 */
export interface Lado {
  status: 201 | 409;
  inicio: number;
  /** Quando pediu a trava e quando conseguiu. */
  conta?: [number, number];
  imovel?: [number, number];
  conferiu: number;
  gravou?: number;
  fim: number;
}
export interface Corrida { a: Lado; b: Lado; ativos: 1 | 2 }

/** A chave diz quais travas estão ligadas: conta e imóvel. */
export const corridas: Record<"11" | "10" | "01" | "00", Corrida> = {
  "11": { a: { status: 201, inicio: 0, conta: [1, 2], imovel: [4, 5], conferiu: 6, gravou: 311, fim: 316 }, b: { status: 409, inicio: 61, conta: [62, 312], imovel: [315, 317], conferiu: 318, fim: 619 }, ativos: 1 },
  "10": { a: { status: 201, inicio: 0, conta: [1, 2], conferiu: 5, gravou: 310, fim: 317 }, b: { status: 409, inicio: 61, conta: [63, 311], conferiu: 315, fim: 616 }, ativos: 1 },
  "01": { a: { status: 201, inicio: 0, imovel: [5, 6], conferiu: 7, gravou: 311, fim: 315 }, b: { status: 409, inicio: 61, imovel: [64, 312], conferiu: 313, fim: 614 }, ativos: 1 },
  "00": { a: { status: 201, inicio: 0, conferiu: 4, gravou: 308, fim: 312 }, b: { status: 201, inicio: 62, conferiu: 66, gravou: 371, fim: 371 }, ativos: 2 },
};
export const DURACAO = 640;

export type Trecho = { tipo: "espera" | "livre" | "ocupado" | "grava" | "recusa"; de: number; ate: number };

/** Transforma os tempos gravados nos blocos do desenho. */
export function blocos(l: Lado): Trecho[] {
  const saida: Trecho[] = [];
  const espera = [l.conta, l.imovel].find((t) => t && t[1] - t[0] > 20);
  if (espera) saida.push({ tipo: "espera", de: espera[0], ate: espera[1] });
  const de = espera ? espera[1] : l.inicio;
  if (l.gravou !== undefined) saida.push({ tipo: "livre", de, ate: l.gravou - 30 }, { tipo: "grava", de: l.gravou - 30, ate: l.gravou });
  else saida.push({ tipo: "ocupado", de, ate: l.fim - 30 }, { tipo: "recusa", de: l.fim - 30, ate: l.fim });
  return saida;
}
