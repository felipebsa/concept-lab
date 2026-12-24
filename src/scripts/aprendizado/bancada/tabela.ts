/** Transforma o resultado do PostgreSQL em texto para a tabela. Função pura, testada. */
import { MAXIMO_LINHAS, type Saida } from "./tipos.ts";

export interface ResultadoSql {
  fields: { name: string }[];
  rows: unknown[][];
  affectedRows?: number;
}

function texto(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString().replace("T", " ").replace(".000Z", "");
  if (typeof v === "object") return JSON.stringify(v, (_, x) => (typeof x === "bigint" ? String(x) : x));
  return String(v);
}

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
