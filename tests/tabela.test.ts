import { test } from "node:test";
import assert from "node:assert/strict";
import { saidasSql } from "../src/scripts/aprendizado/bancada/tabela.ts";

const sem = (n: number) => `${n} alteradas`;

test("vira texto, com NULL separado de texto vazio", () => {
  const [s] = saidasSql([{ fields: [{ name: "a" }, { name: "b" }, { name: "c" }], rows: [[null, "", 10n]] }], sem);
  assert.deepEqual(s, { tipo: "tabela", colunas: ["a", "b", "c"], linhas: [[null, "", "10"]], total: 1 });
});

test("corta em 100 linhas e informa o total", () => {
  const [s] = saidasSql([{ fields: [{ name: "n" }], rows: Array.from({ length: 150 }, (_, i) => [i]) }], sem);
  assert.equal(s!.tipo === "tabela" && s!.linhas.length, 100);
  assert.equal(s!.tipo === "tabela" && s!.total, 150);
});

test("sem consulta, diz quantas linhas mudaram", () => {
  assert.deepEqual(saidasSql([{ fields: [], rows: [], affectedRows: 3 }], sem), [{ tipo: "texto", texto: "3 alteradas" }]);
});
