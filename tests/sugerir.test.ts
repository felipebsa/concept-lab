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

const rico = [
  { ...item("Python", [], "A linguagem que junta as peças.", "iniciante"), tipo: "linguagem" as const },
  item("Uma consulta que levava 50 ms passou a levar 8 segundos", ["sql"], "", "consulta lenta"),
  item("Como validar com Pydantic?", ["backend"]),
  item("O que é programação dinâmica?", ["logica"]),
  item("Como ordenar com Python?", ["logica"]),
  item("O que é um limite de pedidos?", ["backend"]),
];
const acha = (texto: string) => sugerir(rico, texto).map((s) => s.titulo);

test("quem nunca programou recebe o ponto de partida, e não palavras parecidas", () => {
  for (const frase of ["nunca programei", "Quero aprender do zero", "o que é programação", "não sei programar", "I've never coded", "learn to code from scratch", "I'm a complete beginner"]) {
    assert.deepEqual(acha(frase), ["Python"], frase);
  }
  assert.equal(acha("programação dinâmica")[0], "O que é programação dinâmica?");
});

test("entende sinônimo, versão e termo em inglês", () => {
  assert.equal(acha("minha query está demorando")[0], rico[1]!.titulo);
  assert.deepEqual(acha("pydantic v2"), [rico[2]!.titulo]);
  assert.equal(acha("rate limit")[0], rico[5]!.titulo);
});

test("palavra sozinha traz a visão geral antes do detalhe", () => {
  assert.deepEqual(acha("python"), ["Python", "Como ordenar com Python?"]);
  assert.equal(acha("ordenar python")[0], "Como ordenar com Python?");
});

test("a página não diz que sugeriu por causa de uma palavra que ninguém escreveu", () => {
  assert.deepEqual(sugerir(rico, "nunca programei")[0]!.porque, []);
});
