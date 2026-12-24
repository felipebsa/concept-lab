import { test } from "node:test";
import assert from "node:assert/strict";
import { pilhaParenteses as pilha, valido } from "../src/lib/aprendizado/algoritmos/pilha-parenteses.ts";
import { inverterLista as inverter, codigos as codigosInverter } from "../src/lib/aprendizado/algoritmos/inverter-lista.ts";
import { cicloNaLista as ciclo, codigos as codigosCiclo } from "../src/lib/aprendizado/algoritmos/ciclo-na-lista.ts";
import type { Peca } from "../src/lib/aprendizado/algoritmos/motor.ts";
import { confereComPython } from "./apoio-algoritmo.ts";
import { semPython } from "./apoio-python.ts";

const fim = <E, Entrada>(p: Peca<E, Entrada>, e: Entrada) => p.passos(e).at(-1)!;
const cenarios = <E, Entrada>(p: Peca<E, Entrada>) => Object.fromEntries(p.cenarios.map((c) => [c.id, fim(p, c.entrada).fim]));
const versoes = <V extends string>(c: Record<V, string>) => Object.keys(c) as V[];

/** Todos os textos de 1 a 4 sinais, nas quatro versões. */
function textos() {
  let atuais = [""];
  const todos: string[] = [];
  for (let n = 1; n <= 4; n++) todos.push(...(atuais = atuais.flatMap((a) => [..."()[]"].map((c) => a + c))));
  return [...versoes(pilha.codigos as Record<"certa" | "fila" | "sem-vazia" | "sem-sobra", string>).flatMap((versao) => todos.map((s) => ({ s, versao }))), ...pilha.cenarios.map((c) => c.entrada)];
}
const listas = () => [...versoes(codigosInverter).flatMap((versao) => [1, 2, 3, 4, 7].map((n) => ({ nums: Array.from({ length: n }, (_, i) => i + 1), versao }))), ...inverter.cenarios.map((c) => c.entrada)];
/** Todo tamanho até 8 com toda volta possível, com valores distintos e repetidos. */
const aneis = () => [
  ...versoes(codigosCiclo).flatMap((versao) =>
    [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) =>
      Array.from({ length: n + 1 }, (_, v) => [Array.from({ length: n }, (_, i) => i), Array.from({ length: n }, (_, i) => i % 2)].map((nums) => ({ nums, volta: v - 1, versao }))).flat())),
  ...ciclo.cenarios.map((c) => c.entrada),
];

const NO = `
class Node:
    def __init__(self, val):
        self.val, self.next = val, None
def build(values, back):
    nodes = [Node(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if back >= 0:
        nodes[-1].next = nodes[back]
    return nodes[0]
def run_reverse(values):
    node, out = reverse(build(values, -1)), []
    while node:
        out.append(node.val)
        node = node.next
    return out
def run_cycle(values, back):
    return has_cycle(build(values, back))
`;

test("parênteses: a animação bate com o Python", { skip: semPython }, () => {
  confereComPython(pilha, textos(), {
    funcao: "is_valid",
    args: (e) => [e.s],
    // Termina em "falhou" quando a resposta não é a certa, então o devolvido é o contrário dela.
    resultado: (p, e) => (p.at(-1)!.fim === "falhou" ? !valido(e.s) : valido(e.s)),
  });
});

test("inverter lista: a animação bate com o Python", { skip: semPython }, () => {
  confereComPython(inverter, listas(), { funcao: "run_reverse", depois: NO, args: (e) => [e.nums], resultado: (p) => p.at(-1)!.estado.resposta!.map((i) => p.at(-1)!.estado.nums[i]) });
});

test("ciclo: a animação bate com o Python", { skip: semPython }, () => {
  confereComPython(ciclo, aneis(), { funcao: "run_cycle", depois: NO, args: (e) => [e.nums, e.volta], resultado: (p) => p.at(-1)!.estado.achou });
});

test("o código certo nunca erra", () => {
  for (const e of textos().filter((c) => c.versao === "certa")) assert.equal(fim(pilha, e).fim, "terminou", e.s);
  for (const e of listas().filter((c) => c.versao === "certa")) assert.deepEqual(fim(inverter, e).estado.resposta, e.nums.map((_, i) => i).reverse());
  for (const e of aneis().filter((c) => c.versao === "certa")) assert.equal(fim(ciclo, e).estado.achou, e.volta >= 0, JSON.stringify(e));
});

test("cada cenário mostra o que o nome promete", () => {
  assert.deepEqual(cenarios(pilha), { achar: "terminou", cruzado: "terminou", fila: "falhou", "sem-vazia": "falhou", "sem-sobra": "falhou" });
  assert.deepEqual(cenarios(inverter), { achar: "terminou", um: "terminou", "sem-guardar": "falhou", "devolve-head": "falhou" });
  assert.deepEqual(cenarios(ciclo), { achar: "achou", "sem-ciclo": "terminou", "compara-valor": "falhou", "compara-antes": "falhou" });
});

test("lê a entrada digitada e recusa o que não cabe", () => {
  for (const p of [pilha, inverter, ciclo] as Peca<unknown, unknown>[]) assert.ok("entrada" in p.ler(p.campos(p.cenarios[0]!.entrada)));
  assert.ok("erro" in pilha.ler({ s: "(a)" }));
  assert.ok("erro" in inverter.ler({ nums: "1 2 3 4 5 6 7 8" }));
  assert.ok("erro" in ciclo.ler({ nums: "1 2", volta: "2" }));
});
