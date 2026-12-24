import { test } from "node:test";
import assert from "node:assert/strict";
import { lerPeca, montar } from "../src/lib/aprendizado/simulacao.ts";

test("lê cópia e estado de uma peça", () => {
  assert.deepEqual(lerPeca("t1"), { chave: "t1", id: "t1" });
  assert.deepEqual(lerPeca("t1#2!erro"), { chave: "t1#2", id: "t1", estado: "erro" });
});

test("lugar que o quadro não cita continua como estava", () => {
  const [, segundo] = montar(["fila", "a"], [{ em: { fila: ["t1", "t2"] } }, { em: { a: ["t1"], fila: ["t2"] } }]);
  assert.deepEqual(segundo, { fila: [{ chave: "t2", id: "t2" }], a: [{ chave: "t1", id: "t1" }] });
});

test("a mesma peça em dois lugares é erro e diz como corrigir", () => {
  assert.throws(() => montar(["fila", "a"], [{ em: { fila: ["t1"] } }, { em: { a: ["t1"] } }]), /quadro 2.*use "t1#2"/);
});
