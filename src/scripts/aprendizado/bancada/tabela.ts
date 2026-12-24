/** Transforma o resultado do PostgreSQL em texto para a tabela. Função pura, testada. */
import { MAXIMO_LINHAS, type Saida } from "./tipos.ts";

export interface ResultadoSql {
  fields: { name: string }[];
  rows: unknown[][];
  affectedRows?: number;
}

export interface ErroSql {
  message: string;
  position?: string;
  detail?: string;
  hint?: string;
  /** O comando em que `position` foi contada. */
  query?: string;
}

/** Mensagem no formato do psql: o erro, a linha onde parou, o detalhe e a dica. */
export function erroSql(e: ErroSql, codigo: string): string {
  const partes = [`ERROR: ${e.message}`];
  if (e.position && e.query === codigo) {
    const antes = codigo.slice(0, Number(e.position) - 1).split("\n");
    partes.push(`LINE ${antes.length}: ${codigo.split("\n")[antes.length - 1]!.trim()}`);
  }
  if (e.detail) partes.push(`DETAIL: ${e.detail}`);
  if (e.hint) partes.push(`HINT: ${e.hint}`);
  return partes.join("\n");
}

const texto = (v: unknown) => (v === null || v === undefined ? null : String(v));

/** Só os comandos que devolvem colunas viram tabela; se nenhum devolver, diz quantas linhas mudaram. */
export function saidasSql(resultados: ResultadoSql[], semLinhas: (n: number) => string): Saida[] {
  const tabelas: Saida[] = resultados
    .filter((r) => r.fields.length > 0)
    .map((r) => ({
      tipo: "tabela",
      colunas: r.fields.map((f) => f.name),
      linhas: r.rows.slice(0, MAXIMO_LINHAS).map((l) => l.map(texto)),
      total: r.rows.length,
    }));
  if (tabelas.length) return tabelas;
  return [{ tipo: "texto", texto: semLinhas(resultados.reduce((n, r) => n + (r.affectedRows ?? 0), 0)) }];
}
