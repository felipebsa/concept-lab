import { test } from "node:test";
import assert from "node:assert/strict";
import { alturas, buscaBinaria as peca, codigos, MAXIMO, passos, type Entrada, type Versao } from "../src/lib/aprendizado/algoritmos/busca-binaria.ts";
import { rastrear, semPython } from "./apoio-python.ts";

const fim = (e: Entrada) => passos(e).at(-1)!;
const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;

/** Todas as listas de 1 a 15 números, com alvo em cada posição e em cada vão, nas três versões do código. */
function casos(): Entrada[] {
  const saida: Entrada[] = [];
  for (const versao of Object.keys(codigos) as Versao[]) {
    for (let n = 1; n <= MAXIMO; n++) {
      const nums = Array.from({ length: n }, (_, i) => i * 2);
      for (let alvo = -1; alvo <= n * 2; alvo++) saida.push({ nums, alvo, versao });
    }
    saida.push({ nums: [5, 5, 5, 5], alvo: 5, versao }, { nums: [9, 1, 8, 2, 7], alvo: 9, versao }, { nums: [9, 1, 8, 2, 7], alvo: 2, versao });
  }
  return [...saida, ...peca.cenarios.map((c) => c.entrada)];
}

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  const entradas = casos();
  const reais = rastrear(entradas.map((e) => ({ codigo: codigos[e.versao], funcao: "binary_search", args: [e.nums, e.alvo], limite: 200 })));
  entradas.forEach((e, i) => {
    const real = reais[i]!;
    const lista = passos(e);
    const nossas = lista.flatMap((p) => p.linhas);
    const nome = JSON.stringify(e);
    if (real.terminou) {
      assert.deepEqual(nossas, real.linhas, nome);
      assert.equal(lista.at(-1)!.estado.achou ?? -1, real.retorno, nome);
    } else {
      assert.deepEqual(nossas, real.linhas.slice(0, nossas.length), nome);
      assert.match(lista.at(-1)!.texto.pt, /para sempre/, nome);
    }
  });
});

test("o código certo nunca falha em lista ordenada, e olha no máximo log2(n) + 1 números", () => {
  for (const e of casos().filter((c) => c.versao === "certa" && c.nums[0] !== 9 && c !== cenario("fora-de-ordem"))) {
    const ultimo = fim(e);
    assert.equal(ultimo.fim, e.nums.includes(e.alvo) ? "achou" : "terminou", JSON.stringify(e));
    const olhados = ultimo.estado.faixas.filter((f) => f.mid !== undefined).length;
    assert.ok(olhados <= Math.floor(Math.log2(e.nums.length)) + 1, JSON.stringify(e));
  }
});

test("cada cenário mostra o que o nome promete", () => {
  assert.equal(fim(cenario("achar")).fim, "achou");
  assert.equal(fim(cenario("ausente")).fim, "terminou");
  for (const id of ["fora-de-ordem", "sem-igual", "sem-mais-um"]) assert.equal(fim(cenario(id)).fim, "falhou", id);
  assert.match(fim(cenario("fora-de-ordem")).texto.pt, /não está em ordem/);
  assert.match(fim(cenario("sem-igual")).texto.pt, /sem olhar para ele/);
  assert.match(fim(cenario("sem-mais-um")).texto.pt, /para sempre/);
});

test("o fim conta a verdade quando procurar um por um seria mais rápido", () => {
  const nums = cenario("achar").nums;
  assert.match(fim({ nums, alvo: 3, versao: "certa" }).texto.pt, /bastaria 1/);
  assert.match(fim({ nums, alvo: 71, versao: "certa" }).texto.pt, /olhando 4 números\. Um por um, desde o começo, seriam 13/);
});

test("toda pergunta tem a resposta certa entre as opções", () => {
  for (const e of casos()) for (const p of passos(e)) if (p.pergunta) assert.ok(p.pergunta.opcoes.some((o) => o.id === p.pergunta!.certa));
});

test("a altura das colunas respeita a ordem dos números, mesmo com um valor muito longe", () => {
  const { colunas, alvo } = alturas([-99, 1, 2, 3, 999], 2);
  for (let i = 1; i < colunas.length; i++) assert.ok(colunas[i]! - colunas[i - 1]! > 0.05);
  assert.equal(alvo, colunas[2]);
  assert.ok(Number.isFinite(alturas([5], 5).alvo));
});

test("lê a entrada digitada e explica o que está errado", () => {
  assert.deepEqual(peca.ler({ nums: " 1, 2;3 4 ", alvo: "-2", versao: "sem-igual" }), { entrada: { nums: [1, 2, 3, 4], alvo: -2, versao: "sem-igual" } });
  const erro = (c: Record<string, string>) => {
    const r = peca.ler(c);
    return "erro" in r ? r.erro.pt : "";
  };
  assert.match(erro({ nums: "", alvo: "1" }), /pelo menos um/);
  assert.match(erro({ nums: "1, dois", alvo: "1" }), /"dois"/);
  assert.match(erro({ nums: "1, 2.5", alvo: "1" }), /"2\.5"/);
  assert.match(erro({ nums: "1 ".repeat(16), alvo: "1" }), /16 números/);
  assert.match(erro({ nums: "1", alvo: "" }), /alvo/);
  assert.match(erro({ nums: "1000", alvo: "1" }), /-99 a 999/);
  assert.deepEqual(peca.ler(peca.campos(cenario("achar"))), { entrada: cenario("achar") });
});
