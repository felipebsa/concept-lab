import { test } from "node:test";
import assert from "node:assert/strict";
import { montarPedido } from "../src/scripts/aprendizado/pedido.ts";

test("leva a pergunta, a tentativa e a regra de não entregar a resposta", () => {
  const p = montarPedido("pt", { pergunta: "Por quê?", resposta: "  porque sim ", anteriores: ["Antes?"], contexto: "Duas requisições" });
  for (const trecho of ["Situação:\nDuas requisições", "Pergunta: Por quê?", "Minha resposta:\nporque sim", "- Antes?", "Não entregue a resposta pronta."]) assert.ok(p.includes(trecho), trecho);
});

test("sem resposta, pede a tentativa primeiro", () => {
  assert.match(montarPedido("en", { pergunta: "Why?", resposta: "   " }), /Ask for my attempt/);
});
