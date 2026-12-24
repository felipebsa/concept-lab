import { test } from "node:test";
import assert from "node:assert/strict";
import { codigos, contaTrechos, passos, somaDePrefixo as peca, type Entrada, type Versao } from "../src/lib/aprendizado/algoritmos/soma-de-prefixo.ts";
import { confereComPython } from "./apoio-algoritmo.ts";
import { semPython } from "./apoio-python.ts";

const fim = (e: Entrada) => passos(e).at(-1)!;
const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;

/** Todas as listas de 1 a 4 números entre -2 e 2, com k de -2 a 2, nas três versões. */
function casos(): Entrada[] {
  let listas: number[][] = [[]];
  const todas: number[][] = [];
  for (let n = 1; n <= 4; n++) todas.push(...(listas = listas.flatMap((l) => [-2, -1, 0, 1, 2].map((x) => [...l, x]))));
  const saida = (Object.keys(codigos) as Versao[]).flatMap((versao) => todas.flatMap((nums) => [-2, 0, 3].map((k) => ({ nums, k, versao }))));
  return [...saida, ...peca.cenarios.map((c) => c.entrada)];
}

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  confereComPython(peca, casos(), { funcao: "count_subarrays", args: (e) => [e.nums, e.k], resultado: (p) => p.at(-1)!.estado.found });
});

test("o código certo sempre dá a resposta da força bruta, e cada trecho desenhado soma k", () => {
  for (const e of casos().filter((c) => c.versao === "certa")) {
    const { estado } = fim(e);
    assert.equal(estado.found, contaTrechos(e.nums, e.k), JSON.stringify(e));
    for (const [de, ate] of estado.trechos) assert.equal(e.nums.slice(de, ate + 1).reduce((a, b) => a + b, 0), e.k);
  }
});

test("cada cenário mostra o que o nome promete", () => {
  for (const id of ["achar", "zeros", "ausente"]) assert.equal(fim(cenario(id)).fim, "terminou", id);
  for (const id of ["sem-zero", "anota-antes"]) assert.equal(fim(cenario(id)).fim, "falhou", id);
  assert.equal(fim(cenario("ausente")).estado.found, 0);
});

test("lê a entrada digitada e recusa o que não cabe", () => {
  assert.ok("entrada" in peca.ler(peca.campos(cenario("achar"))));
  for (const c of [{ nums: "", k: "1" }, { nums: "99", k: "1" }, { nums: "1", k: "a" }]) assert.ok("erro" in peca.ler(c));
});
