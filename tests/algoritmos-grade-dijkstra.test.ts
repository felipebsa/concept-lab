import { test } from "node:test";
import assert from "node:assert/strict";
import { ALTURA, gradeBfsDfs as grade, LARGURA, menorCaminho } from "../src/lib/aprendizado/algoritmos/grade-bfs-dfs.ts";
import { dijkstra, grafo, menores, type Entrada } from "../src/lib/aprendizado/algoritmos/dijkstra.ts";
import type { Peca } from "../src/lib/aprendizado/algoritmos/motor.ts";
import { confereComPython } from "./apoio-algoritmo.ts";
import { semPython } from "./apoio-python.ts";

const fim = <E, Entrada>(p: Peca<E, Entrada>, e: Entrada) => p.passos(e).at(-1)!;
const cenarios = <E, Entrada>(p: Peca<E, Entrada>) => Object.fromEntries(p.cenarios.map((c) => [c.id, fim(p, c.entrada).fim]));

/** Sorteio repetível. */
function sorteio(semente: number) {
  return (n: number) => (semente = (semente * 48271) % 2147483647) % n;
}

/** Mapas com um quarto de paredes, sempre os mesmos. */
function mapas() {
  const s = sorteio(7);
  return Array.from({ length: 60 }, () => {
    const casas: string[] = Array.from({ length: ALTURA * LARGURA }, () => (s(4) === 0 ? "#" : "."));
    const inicio = s(casas.length);
    casas[inicio] = "S";
    casas[(inicio + 1 + s(casas.length - 1)) % casas.length] = "G";
    return casas.join("").match(new RegExp(`.{${LARGURA}}`, "g"))!;
  });
}
const casosGrade = () => [...mapas().flatMap((mapa) => [{ mapa, versao: "bfs" as const }, { mapa, versao: "dfs" as const }]), ...grade.cenarios.map((c) => c.entrada)];

function casosDijkstra(): Entrada[] {
  const s = sorteio(11);
  const sorteados: Entrada[] = [];
  while (sorteados.length < 80) {
    const texto = Array.from({ length: 3 + s(8) }, () => "ABCDEF"[s(6)]! + "ABCDEF"[s(6)]! + (s(12) - 2)).join(" ");
    const r = dijkstra.ler({ arestas: texto, versao: sorteados.length % 2 ? "sem-peso" : "certa" });
    if ("entrada" in r) sorteados.push(r.entrada);
  }
  return [...sorteados, ...dijkstra.cenarios.map((c) => c.entrada)];
}

test("grade: a animação bate com o Python", { skip: semPython }, () => {
  const depois = `
from collections import deque
def run(mapa):
    casas = {(r, c): ch for r, linha in enumerate(mapa) for c, ch in enumerate(linha)}
    free = {k for k, v in casas.items() if v != "#"}
    start = next(k for k, v in casas.items() if v == "S")
    goal = next(k for k, v in casas.items() if v == "G")
    path = search(free, start, goal)
    return None if path is None else [r * len(mapa[0]) + c for r, c in path]
`;
  confereComPython(grade, casosGrade(), { funcao: "run", depois, args: (e) => [e.mapa], resultado: (p) => p.at(-1)!.estado.caminho ?? null, limite: 4000 });
});

test("dijkstra: a animação bate com o Python", { skip: semPython }, () => {
  const depois = `
from heapq import heappop, heappush
from math import inf
`;
  confereComPython(dijkstra, casosDijkstra(), { funcao: "dijkstra", depois, args: (e) => [grafo(e.arestas), "A"], resultado: (p) => Object.fromEntries(p.at(-1)!.estado.dist), limite: 1000 });
});

test("a BFS sempre acha o caminho mais curto", () => {
  for (const e of casosGrade().filter((c) => c.versao === "bfs")) {
    const caminho = fim(grade, e).estado.caminho;
    assert.equal(caminho ? caminho.length - 1 : -1, menorCaminho(e.mapa), e.mapa.join("/"));
  }
});

test("sem peso negativo, o Dijkstra certo bate com o Bellman-Ford", () => {
  for (const e of casosDijkstra().filter((c) => c.versao === "certa" && c.arestas.every((a) => a[2] >= 0)))
    assert.deepEqual(Object.fromEntries(fim(dijkstra, e).estado.dist), menores(e.arestas), JSON.stringify(e.arestas));
});

test("cada cenário mostra o que o nome promete", () => {
  assert.deepEqual(cenarios(grade), { achar: "achou", "dfs-longa": "falhou", aberto: "achou", "sem-caminho": "terminou" });
  assert.deepEqual(cenarios(dijkstra), { achar: "terminou", atalho: "terminou", "sem-peso": "falhou", negativo: "falhou" });
});

test("lê a entrada digitada e recusa o que não cabe", () => {
  for (const p of [grade, dijkstra] as Peca<unknown, unknown>[]) assert.ok("entrada" in p.ler(p.campos(p.cenarios[0]!.entrada)));
  assert.ok("erro" in grade.ler({ mapa: "S.G" }));
  assert.ok("erro" in dijkstra.ler({ arestas: "AB1 BA2" }));
  assert.ok("erro" in dijkstra.ler({ arestas: "AB1 BC-5 CA1" }));
});
