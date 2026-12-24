/** Executa um bloco de SQL e escreve o resultado como o psql: colunas, linhas e erros. */
import type { PGlite } from "@electric-sql/pglite";
import { erroSql, type ErroSql, type ResultadoSql } from "../src/scripts/aprendizado/bancada/tabela.ts";

const cru = (v: string) => v;
const parsers = new Proxy({} as Record<number, (v: string) => string>, {
  get: (_, tipo) => (tipo === "16" ? (v: string) => (v === "t" ? "true" : "false") : cru),
});

function tabela({ fields, rows }: ResultadoSql, [um, varias]: string[]): string {
  const linhas = [fields.map((f) => f.name), ...rows.map((l) => l.map((v) => (v === null ? "NULL" : String(v))))];
  const larguras = fields.map((_, i) => Math.max(...linhas.map((l) => l[i]!.length)));
  const escreve = (l: string[]) => l.map((v, i) => v.padEnd(larguras[i]!)).join(" | ").trimEnd();
  const [cabecalho, ...resto] = linhas.map(escreve);
  const corpo = [cabecalho, larguras.map((n) => "-".repeat(n)).join("-+-"), ...resto];
  return `${corpo.join("\n")}\n(${rows.length} ${rows.length === 1 ? um : varias})\n`;
}

export async function rodarSql(banco: PGlite, codigo: string, lingua: "pt" | "en" = "pt"): Promise<string> {
  const palavras = lingua === "pt" ? ["linha", "linhas"] : ["row", "rows"];
  try {
    const resultados = (await banco.exec(codigo, { rowMode: "array", parsers })) as unknown as ResultadoSql[];
    return resultados.filter((r) => r.fields.length > 0).map((r) => tabela(r, palavras)).join("");
  } catch (e) {
    return erroSql(e as ErroSql, codigo).replace(/\nLINE [^\n]*/, "") + "\n";
  }
}
