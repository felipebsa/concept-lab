import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { juntar, mudancas, vazio, type Estudo } from "../src/scripts/aprendizado/juntar.ts";
import { chaveDaPergunta } from "../src/lib/aprendizado/chave.ts";

// Os mesmos casos rodam em api/tests/test_progresso.py: o navegador e a api precisam chegar ao mesmo resultado.
const casos = JSON.parse(readFileSync(new URL("./casos-juntar.json", import.meta.url), "utf8")) as { nome: string; antes: Estudo; chega: Estudo; fica: Estudo }[];
for (const c of casos) {
  test(`juntar: ${c.nome}`, () => {
    const antes = structuredClone(c.antes);
    assert.deepEqual(juntar(c.antes, c.chega), c.fica);
    assert.deepEqual(c.antes, antes); // não muda o que recebeu
  });
}

const reg = (atualizado: number) => ({ estudado: true, acertos: 1, erros: 0, ultimaCerta: true, atualizado });

test("só envia o que mudou", () => {
  const estudo: Estudo = { conceitos: { a: reg(5), b: reg(10) }, revisao: { "a:1": { caixa: 1, vence: 9, quando: 5 }, "b:1": { caixa: 1, vence: 9, quando: 10 } } };
  const m = mudancas(estudo, 10);
  assert.deepEqual([Object.keys(m.conceitos), Object.keys(m.revisao)], [["b"], ["b:1"]]);
  assert.ok(vazio(mudancas(estudo, 11)));
});

test("registro estragado não impede os outros de serem salvos", () => {
  const conceitos = { a: reg(5), "<b>": reg(5), c: null, d: { estudado: true }, e: { ...reg(5), acertos: 1.5 }, f: { ...reg(5), extra: 1, ultimaCerta: "sim" } };
  const revisao = { "a:1": { caixa: 1, vence: 9, quando: 5 }, "": { caixa: 1, vence: 9, quando: 5 }, "b:1": { caixa: -1, vence: 9, quando: 5 }, "c:1": null };
  const m = mudancas({ conceitos, revisao } as unknown as Estudo, 0);
  assert.deepEqual(m, { conceitos: { a: reg(5), f: { ...reg(5), ultimaCerta: null } }, revisao: { "a:1": revisao["a:1"] } });
});

test("a chave de uma pergunta passa pelo filtro de envio", () => {
  const chave = chaveDaPergunta("sql-indice", "O que é um índice?");
  assert.ok(!vazio(mudancas({ conceitos: {}, revisao: { [chave]: { caixa: 0, vence: 1, quando: 1 } } }, 0)));
});
