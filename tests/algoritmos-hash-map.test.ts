import { test } from "node:test";
import assert from "node:assert/strict";
import { codigos, hashMap as peca, passos, primeiraRepetida, type Entrada, type Versao } from "../src/lib/aprendizado/algoritmos/hash-map.ts";
import { confereComPython } from "./apoio-algoritmo.ts";
import { semPython } from "./apoio-python.ts";

const fim = (e: Entrada) => passos(e).at(-1)!;
const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;

/** Todas as filas de 1 a 4 palavras, com anagramas e tamanhos diferentes. */
function casos(): Entrada[] {
  let filas: string[][] = [[]];
  const todas: string[][] = [];
  for (let n = 1; n <= 4; n++) todas.push(...(filas = filas.flatMap((f) => ["ab", "ba", "c", "de"].map((p) => [...f, p]))));
  const saida = (Object.keys(codigos) as Versao[]).flatMap((versao) => todas.flatMap((palavras) => [1, 3].map((gavetas) => ({ palavras, gavetas, versao }))));
  return [...saida, ...peca.cenarios.map((c) => c.entrada)];
}

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  confereComPython(peca, casos(), {
    funcao: "first_repeated",
    args: (e) => [e.palavras, Array.from({ length: e.gavetas }, () => [])],
    resultado: (p) => p.at(-1)!.estado.repetida ?? null,
  });
});

test("comparando as palavras, a conta ruim fica lenta mas nunca erra", () => {
  for (const e of casos().filter((c) => c.versao !== "sem-comparar")) assert.equal(fim(e).estado.repetida ?? null, primeiraRepetida(e.palavras), JSON.stringify(e));
  assert.ok(fim(cenario("so-tamanho")).estado.comparacoes > fim(cenario("achar")).estado.comparacoes);
  assert.ok(fim(cenario("uma-gaveta")).estado.comparacoes > fim(cenario("achar")).estado.comparacoes);
});

test("cada cenário mostra o que o nome promete", () => {
  assert.equal(fim(cenario("achar")).fim, "achou");
  assert.equal(fim(cenario("sem-comparar")).fim, "falhou");
  assert.equal(fim(cenario("anagramas")).estado.gavetas.filter((g) => g.length > 0).length, 1);
});

test("lê a entrada digitada e recusa o que não cabe no desenho", () => {
  assert.ok("entrada" in peca.ler(peca.campos(cenario("achar"))));
  for (const palavras of ["", "<b>", "maçã", "abcdefgh", "a b c d e f g h i"]) assert.ok("erro" in peca.ler({ palavras, gavetas: "5" }), palavras);
});
