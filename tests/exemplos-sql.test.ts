/**
 * Roda os exemplos SQL das aulas no mesmo PostgreSQL da tela (PGlite) e compara com a saída escrita no texto.
 * No .mdx: blocos ```sql roda dividem um banco só e rodam na ordem; blocos ```text saida são o que sai.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { rodarSql } from "./apoio-sql.ts";

const blocos = (texto: string, tipo: string) =>
  [...texto.matchAll(new RegExp("^```" + tipo + "\\n([\\s\\S]*?)^```", "gm"))].map((b) => b[1]!);

for (const arquivo of globSync("src/content/aprendizado/conceitos/*/*.mdx")) {
  const texto = readFileSync(arquivo, "utf8").replaceAll("\r\n", "\n");
  const codigos = blocos(texto, "sql roda");
  if (!codigos.length) continue;
  test(`exemplo SQL de ${arquivo}`, async () => {
    const banco = new PGlite();
    // O ANALYZE sorteia 30 mil linhas. Com a amostra maior que a tabela, a estimativa do plano não muda a cada execução.
    await banco.exec("set default_statistics_target = 1000");
    let saida = "";
    for (const codigo of codigos) saida += await rodarSql(banco, codigo, arquivo.endsWith("en.mdx") ? "en" : "pt");
    await banco.close();
    assert.equal(saida, blocos(texto, "text saida").join(""));
  });
}
