import { test } from "node:test";
import assert from "node:assert/strict";
import { sugerir, termosDoPedido, type Item } from "../src/lib/aprendizado/sugerir.ts";

const item = (titulo: string, stacks: Item["stacks"] = [], resumo = "", termos = ""): Item => ({ url: `/${titulo}`, tipo: "conceito", titulo, resumo, termos, stacks, nivel: 1 });
const itens = [
  item("O que é um índice composto?", ["sql"], "A ordem das colunas muda o que o índice resolve."),
  item("Como testar sem banco de verdade?", ["python"], "Entregue um repositório falso no teste."),
  item("O que é DIP?", ["arquitetura"], "", "inversão de dependência"),
];
const titulos = (texto: string, stacks: Item["stacks"] = []) => sugerir(itens, texto, stacks).map((s) => s.titulo);

test("ignora as palavras que não dizem o assunto e os acentos", () => {
  assert.deepEqual(termosDoPedido("Eu quero aprender sobre ÍNDICES no banco"), ["indices", "banco"]);
});

test("aceita outra terminação da palavra e procura nos apelidos", () => {
  assert.equal(titulos("como melhorar meus índices")[0], itens[0]!.titulo);
  assert.equal(titulos("quero escrever testes")[0], itens[1]!.titulo);
  assert.deepEqual(titulos("inversao de dependencia"), [itens[2]!.titulo]);
});

test("a stack sozinha lista o que é dela, e o texto sem achado não lista nada", () => {
  assert.deepEqual(titulos("", ["sql"]), [itens[0]!.titulo]);
  assert.deepEqual(titulos("kubernetes", ["sql"]), []);
  assert.deepEqual(titulos(""), []);
});

test("frase sem assunto vale como texto vazio", () => {
  assert.deepEqual(titulos("quero aprender", ["sql"]), [itens[0]!.titulo]);
  assert.deepEqual(titulos("quero aprender"), []);
});

test("o nome da stack escrito vale como a stack marcada", () => {
  assert.deepEqual(titulos("quero aprender python"), [itens[1]!.titulo]);
});
