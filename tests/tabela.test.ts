import { test } from "node:test";
import assert from "node:assert/strict";
import { erroSql, saidasSql } from "../src/scripts/aprendizado/bancada/tabela.ts";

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

test("erro no formato do psql, com a linha onde parou", () => {
  const codigo = "select 1;\n  select nome from t;";
  assert.equal(
    erroSql({ message: "x", position: "20", hint: "dica", query: codigo }, codigo),
    "ERROR: x\nLINE 2: select nome from t;\nHINT: dica",
  );
});

test("sem posição, ou com posição de outro comando, não aponta linha", () => {
  assert.equal(erroSql({ message: "x", detail: "d" }, "select 1"), "ERROR: x\nDETAIL: d");
  assert.equal(erroSql({ message: "x", position: "3", query: "preparo" }, "select 1"), "ERROR: x");
});
