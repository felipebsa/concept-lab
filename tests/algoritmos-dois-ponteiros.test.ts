import { test } from "node:test";
import assert from "node:assert/strict";
import { codigos, doisPonteiros as peca, MAXIMO, passos, type Entrada, type Versao } from "../src/lib/aprendizado/algoritmos/dois-ponteiros.ts";
import { confereComPython } from "./apoio-algoritmo.ts";
import { semPython } from "./apoio-python.ts";

const fim = (e: Entrada) => passos(e).at(-1)!;
const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;

function casos(): Entrada[] {
  const saida: Entrada[] = [];
  for (const versao of Object.keys(codigos) as Versao[]) {
    for (let n = 2; n <= MAXIMO; n++) {
      const nums = Array.from({ length: n }, (_, i) => i * 3 + (i % 2));
      for (let alvo = -1; alvo <= nums.at(-1)! * 2 + 1; alvo++) saida.push({ nums, alvo, versao });
    }
    saida.push({ nums: [4, 4, 4], alvo: 8, versao }, { nums: [9, 1, 8, 2, 7], alvo: 3, versao });
  }
  return [...saida, ...peca.cenarios.map((c) => c.entrada)];
}

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  confereComPython(peca, casos(), {
    funcao: "pair_with_sum",
    args: (e) => [e.nums, e.alvo],
    resultado: (p) => (p.at(-1)!.estado.achou ? [p.at(-1)!.estado.left, p.at(-1)!.estado.right] : null),
  });
});

test("com a lista em ordem, o código certo nunca erra e faz no máximo n - 1 somas", () => {
  for (const e of casos().filter((c) => c.versao === "certa" && c.nums.every((n, i) => i === 0 || c.nums[i - 1]! <= n))) {
    assert.notEqual(fim(e).fim, "falhou", JSON.stringify(e));
    assert.ok(passos(e).filter((p) => p.linhas.includes(4)).length <= e.nums.length - 1, JSON.stringify(e));
  }
});

test("cada cenário mostra o que o nome promete", () => {
  assert.equal(fim(cenario("achar")).fim, "achou");
  assert.equal(fim(cenario("ausente")).fim, "terminou");
  for (const id of ["fora-de-ordem", "ponteiro-errado", "com-igual"]) assert.equal(fim(cenario(id)).fim, "falhou", id);
});

test("lê a entrada digitada e explica o que está errado", () => {
  assert.ok("entrada" in peca.ler(peca.campos(cenario("achar"))));
  assert.ok("erro" in peca.ler({ nums: "1", alvo: "2" }));
  assert.ok("erro" in peca.ler({ nums: "1 2 3 4 5 6 7 8 9 10", alvo: "2" }));
  assert.ok("erro" in peca.ler({ nums: "1 2", alvo: "x" }));
});
