import { test } from "node:test";
import assert from "node:assert/strict";
import { criarProgresso, CHAVE } from "../src/scripts/aprendizado/progresso.ts";

function memoria(inicial?: string) {
  const dados = new Map<string, string>(inicial === undefined ? [] : [[CHAVE, inicial]]);
  return { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v) };
}

test("guarda o que foi estudado e conta acertos e erros", () => {
  const armazem = memoria();
  const p = criarProgresso(() => armazem, () => 10);
  p.marcarEstudado("a", true);
  p.responder("a", false);
  p.responder("a", true);
  // outra instância (outra página) lê o mesmo
  assert.deepEqual(criarProgresso(() => armazem).ler("a"), { estudado: true, acertos: 1, erros: 1, ultimaCerta: true, atualizado: 10 });
});

test("duas abas não apagam o progresso uma da outra", () => {
  const armazem = memoria();
  const aba1 = criarProgresso(() => armazem);
  const aba2 = criarProgresso(() => armazem);
  aba1.marcarEstudado("a", true);
  aba2.marcarEstudado("b", true);
  assert.deepEqual(Object.keys(aba1.todos()).sort(), ["a", "b"]);
});

test("localStorage bloqueado: funciona em memória, sem lançar erro", () => {
  const p = criarProgresso(() => {
    throw new Error("SecurityError");
  });
  p.marcarEstudado("a", true);
  p.responder("b", false);
  assert.equal(p.ler("a").estudado, true);
  assert.equal(p.ler("b").erros, 1);
});

test("cota cheia: a leitura continua com o que já havia", () => {
  const base = memoria(JSON.stringify({ antigo: { estudado: true } }));
  const p = criarProgresso(() => ({
    getItem: base.getItem,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  }));
  p.marcarEstudado("novo", true);
  assert.equal(p.ler("antigo").estudado, true);
  assert.equal(p.ler("novo").estudado, true);
});

test("conteúdo estragado começa de novo", () => {
  for (const lixo of ["{quebrado", "null", "[1]", "3"]) {
    const armazem = memoria(lixo);
    const p = criarProgresso(() => armazem);
    assert.equal(p.ler("a").estudado, false);
    p.marcarEstudado("a", true);
    assert.equal(p.ler("a").estudado, true);
  }
});

test("lista própria: põe, tira e outra página lê igual", () => {
  const armazem = memoria();
  const p = criarProgresso(() => armazem);
  assert.equal(p.alternarNaLista("a"), true);
  p.alternarNaLista("b");
  assert.equal(p.alternarNaLista("a"), false);
  assert.deepEqual(criarProgresso(() => armazem).lista(), ["b"]);
});

test("resposta escrita volta depois de recarregar, e funciona sem localStorage", () => {
  const armazem = memoria();
  criarProgresso(() => armazem).salvarResposta("p:1", "minha resposta");
  assert.equal(criarProgresso(() => armazem).resposta("p:1"), "minha resposta");
  const semArmazem = criarProgresso(() => {
    throw new Error("SecurityError");
  });
  semArmazem.salvarResposta("p:1", "x");
  semArmazem.alternarNaLista("p");
  assert.equal(semArmazem.resposta("p:1"), "x");
  assert.deepEqual(semArmazem.lista(), ["p"]);
});
