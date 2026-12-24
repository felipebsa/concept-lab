import { test } from "node:test";
import assert from "node:assert/strict";
import { montarPedido, montarEstudo, montarExplicacao, MODOS } from "../src/scripts/aprendizado/pedido.ts";

test("leva a pergunta, a tentativa e a regra de não entregar a resposta", () => {
  const p = montarPedido("pt", { pergunta: "Por quê?", resposta: "  porque sim ", anteriores: ["Antes?"], contexto: "Duas requisições" });
  for (const trecho of ["Situação:\nDuas requisições", "Pergunta: Por quê?", "Minha resposta:\nporque sim", "- Antes?", "Não entregue a resposta pronta."]) assert.ok(p.includes(trecho), trecho);
});

test("sem resposta, pede a tentativa primeiro", () => {
  assert.match(montarPedido("en", { pergunta: "Why?", resposta: "   " }), /Ask for my attempt/);
});

test("pedidos de estudo pedem tentativa e uma pista por vez, com ou sem assunto", () => {
  for (const modo of MODOS) {
    assert.match(montarEstudo("pt", modo), /\[escreva o assunto\][\s\S]*uma pista por vez/);
    assert.match(montarEstudo("en", modo, "  joins $& "), /joins \$&[\s\S]*one hint at a time/);
  }
  assert.match(montarExplicacao("pt", "O que é DIP?"), /Peça a minha explicação/);
  assert.match(montarExplicacao("en", "What is DIP?", "it inverts"), /My explanation:\nit inverts/);
});
