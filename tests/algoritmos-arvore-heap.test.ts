import { test } from "node:test";
import assert from "node:assert/strict";
import { MONTAR_PY } from "../src/lib/aprendizado/algoritmos/arvore.ts";
import { percursosArvore as percursos, codigos as cp } from "../src/lib/aprendizado/algoritmos/percursos-arvore.ts";
import { buscaEmArvore as busca, codigos as cb } from "../src/lib/aprendizado/algoritmos/busca-em-arvore.ts";
import { heap, codigos as ch } from "../src/lib/aprendizado/algoritmos/heap.ts";
import type { Peca } from "../src/lib/aprendizado/algoritmos/motor.ts";
import { confereComPython } from "./apoio-algoritmo.ts";
import { semPython } from "./apoio-python.ts";

const fim = <E, Entrada>(p: Peca<E, Entrada>, e: Entrada) => p.passos(e).at(-1)!;
const cenarios = <E, Entrada>(p: Peca<E, Entrada>) => Object.fromEntries(p.cenarios.map((c) => [c.id, fim(p, c.entrada).fim]));
const versoes = <V extends string>(c: Record<V, string>) => Object.keys(c) as V[];

/** Todas as ordens de chegada de n números diferentes. */
const ordens = (n: number): number[][] => (n === 0 ? [[]] : ordens(n - 1).flatMap((o) => Array.from({ length: n }, (_, i) => [...o.slice(0, i), n * 3, ...o.slice(i)])));
const pequenas = [1, 2, 3, 4].flatMap(ordens);

const PY = `${MONTAR_PY}
def run_walk(values):
    return walk(build(values), [])
def run_search(values, target):
    return search(build(values), target)
`;

test("percursos: a animação bate com o Python", { skip: semPython }, () => {
  const casos = [...versoes(cp).flatMap((versao) => pequenas.map((nums) => ({ nums, versao }))), ...percursos.cenarios.map((c) => c.entrada)];
  confereComPython(percursos, casos, {
    funcao: "run_walk", depois: PY, args: (e) => [e.nums], limite: 2000,
    resultado: (p, e) => p.at(-1)!.estado.saida.map((i) => e.nums[i]),
  });
});

test("busca na árvore: a animação bate com o Python", { skip: semPython }, () => {
  const casos = [...versoes(cb).flatMap((versao) => pequenas.flatMap((nums) => [0, 3, 5, 6, 12].map((alvo) => ({ nums, alvo, versao })))), ...busca.cenarios.map((c) => c.entrada)];
  confereComPython(busca, casos, { funcao: "run_search", depois: PY, args: (e) => [e.nums, e.alvo], resultado: (p) => p.at(-1)!.estado.achou });
});

const heaps = () => [...versoes(ch).flatMap((versao) => [1, 2, 3, 4, 5, 6].flatMap(ordens).map((nums) => ({ nums, versao }))), ...heap.cenarios.map((c) => c.entrada), { nums: [2, 2, 1, 1], versao: "certa" as const }];

test("heap: a animação bate com o Python", { skip: semPython }, () => {
  confereComPython(heap, heaps(), { funcao: "heap_sort", args: (e) => [e.nums], resultado: (p) => p.at(-1)!.estado.saida, limite: 1000 });
});

test("o código certo nunca erra", () => {
  for (const e of heaps().filter((c) => c.versao === "certa")) assert.deepEqual(fim(heap, e).estado.saida, [...e.nums].sort((a, b) => a - b), e.nums.join());
  for (const nums of pequenas) {
    const emOrdem = fim(percursos, { nums, versao: "em-ordem" }).estado.saida.map((i) => nums[i]);
    assert.deepEqual(emOrdem, [...nums].sort((a, b) => a! - b!));
    for (const alvo of [0, 3, 6]) assert.equal(fim(busca, { nums, alvo, versao: "certa" }).estado.achou, nums.includes(alvo));
  }
});

test("cada cenário mostra o que o nome promete", () => {
  assert.deepEqual(cenarios(percursos), { "em-ordem": "terminou", "pre-ordem": "terminou", "pos-ordem": "terminou", "sem-caso-base": "falhou" });
  assert.deepEqual(cenarios(busca), { achar: "achou", ausente: "terminou", torta: "achou", "lado-trocado": "falhou" });
  assert.deepEqual(cenarios(heap), { achar: "terminou", pior: "terminou", "sobe-uma-vez": "falhou", "primeiro-filho": "falhou" });
});

test("lê a entrada digitada e recusa o que não cabe", () => {
  for (const p of [percursos, busca, heap] as Peca<unknown, unknown>[]) assert.ok("entrada" in p.ler(p.campos(p.cenarios[0]!.entrada)));
  assert.ok("erro" in percursos.ler({ nums: "1 1" }));
  assert.ok("erro" in busca.ler({ nums: "1 2", alvo: "" }));
  assert.ok("erro" in heap.ler({ nums: "1 2 3 4 5 6 7 8 9" }));
});
