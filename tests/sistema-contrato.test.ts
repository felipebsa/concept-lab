import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { combinacoes, corpo, estadoDa, finais, opcoes, pedidoInicial, portas, resolver, sqlDe } from "../src/lib/aprendizado/sistema-contrato/regras.ts";
import { blocos, corridas, DURACAO } from "../src/lib/aprendizado/sistema-contrato/corrida.ts";
import { contrato } from "../src/lib/aprendizado/sistema-contrato/textos.ts";

const real = JSON.parse(readFileSync("tests/dados/nidaris-contrato.json", "utf8")) as { resultados: { status: number; detalhe: string | null; sql: string[] }[]; casos: number[] };
const todas = combinacoes();

test("as 432 combinações dão a mesma resposta e as mesmas consultas que o Nidaris rodando", () => {
  assert.equal(todas.length, 432);
  assert.equal(real.casos.length, 432);
  todas.forEach((p, i) => {
    const r = resolver(p);
    const esperado = real.resultados[real.casos[i]!]!;
    const nome = JSON.stringify(p);
    assert.deepEqual([r.status, r.detalhe], [esperado.status, esperado.detalhe], nome);
    // Depois do sucesso, fechar a sessão também manda um ROLLBACK, que não desfaz nada. A tela não mostra esse.
    const sql = esperado.status === 201 ? esperado.sql.slice(0, -1) : esperado.sql;
    assert.deepEqual(r.sql.map((x) => x.consulta), sql, nome);
  });
});

test("as oito respostas podem ser encontradas, e a pista de cada uma tem texto", () => {
  const achadas = new Set(todas.map((p) => resolver(p).final));
  assert.deepEqual([...finais].sort(), [...achadas].sort());
  for (const lang of ["pt", "en"] as const) for (const f of finais) assert.ok(contrato[lang].finais[f].pista.length > 10);
});

test("o pedido inicial é gravado e passa por todas as portas", () => {
  const r = resolver(pedidoInicial);
  assert.equal(r.final, "gravado");
  assert.ok(portas.every((p) => estadoDa(p, r) === "passou"));
});

test("depois da porta que barrou, nada roda", () => {
  for (const p of todas) {
    const r = resolver(p);
    const fim = portas.indexOf(r.para);
    assert.ok(r.sql.every((x) => portas.indexOf(x.porta) <= fim));
    assert.equal(portas.filter((x) => estadoDa(x, r) === "parou").length, r.final === "gravado" ? 0 : 1);
    for (const x of r.sql) assert.ok(!/undefined|NaN/.test(sqlDe(x.consulta, p)));
  }
});

test("cada opção do pedido tem nome nos dois idiomas, e o corpo é JSON", () => {
  for (const lang of ["pt", "en"] as const)
    for (const [campo, valores] of Object.entries(opcoes))
      for (const v of valores) assert.ok((contrato[lang].opcoes as Record<string, Record<string, string>>)[campo]![v], `${lang} ${campo} ${v}`);
  for (const p of todas) assert.deepEqual(JSON.parse(JSON.stringify(corpo(p))), corpo(p));
});

test("na corrida, só sem as duas travas sobram dois contratos", () => {
  for (const [chave, c] of Object.entries(corridas)) {
    assert.equal(c.ativos, chave === "00" ? 2 : 1);
    assert.equal([c.a, c.b].filter((l) => l.status === 201).length, c.ativos);
    for (const l of [c.a, c.b]) {
      const b = blocos(l);
      assert.equal(b.some((x) => x.tipo === "espera"), l === c.b && chave !== "00");
      b.forEach((x, i) => assert.ok(x.de < x.ate && x.ate <= DURACAO && (i === 0 || x.de === b[i - 1]!.ate)));
    }
  }
});
