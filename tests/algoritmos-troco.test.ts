import { test } from "node:test";
import assert from "node:assert/strict";
import { codigos, MAXIMO, passos, resolver, troco as peca, type Entrada, type Versao } from "../src/lib/aprendizado/algoritmos/troco.ts";
import { rastrear, semPython } from "./apoio-python.ts";

const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;
const fim = (e: Entrada) => passos(e).at(-1)!;
const conjuntos = [[1], [2], [1, 5, 6], [6, 5, 1], [1, 2, 5], [4, 6], [3, 7], [99], [1, 3, 4], [2, 5, 10, 1, 7]];
const casos: Entrada[] = [
  ...(Object.keys(codigos) as Versao[]).flatMap((versao) => conjuntos.flatMap((moedas) => Array.from({ length: MAXIMO }, (_, i) => ({ moedas, valor: i + 1, versao })))),
  ...peca.cenarios.map((c) => c.entrada),
];

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  const reais = rastrear(casos.map((e) => ({ codigo: codigos[e.versao], funcao: "coin_change", args: [e.moedas, e.valor], limite: 2000 })));
  casos.forEach((e, i) => {
    const nome = JSON.stringify(e);
    assert.deepEqual(passos(e).flatMap((p) => p.linhas), reais[i]!.linhas, nome);
    const { casas, troco } = fim(e).estado;
    const nosso = e.versao === "gulosa" ? (casas[0] === undefined ? -1 : casas[0]) : casas[e.valor] === Infinity ? -1 : casas[e.valor];
    assert.equal(nosso, reais[i]!.retorno, nome);
    if (nosso !== -1) {
      assert.equal(troco.length, nosso, nome);
      assert.equal(troco.reduce((s, m) => s + m, 0), e.valor, nome);
    }
  });
});

/** Confere a tabela contra um jeito bem diferente: testar todas as combinações, da menor para a maior. */
test("a tabela acha mesmo o mínimo", () => {
  for (const moedas of conjuntos) for (let valor = 1; valor <= MAXIMO; valor++) {
    let somas = new Set([0]);
    let quantas = 0;
    while (!somas.has(valor) && quantas < MAXIMO) {
      somas = new Set([...somas].flatMap((s) => moedas.map((m) => s + m)));
      quantas++;
    }
    assert.equal(resolver(moedas, valor).casas[valor], somas.has(valor) ? quantas : Infinity, `${moedas} ${valor}`);
  }
});

test("cada cenário mostra o que o nome promete", () => {
  assert.match(fim(cenario("trocar")).texto.pt, /10 = 5 \+ 5: 2 moedas.*sempre a maior moeda daria 5/);
  assert.equal(fim(cenario("maior")).fim, "falhou");
  assert.match(fim(cenario("sorte")).texto.pt, /esse é mesmo o mínimo/);
  assert.match(fim(cenario("impossivel")).texto.pt, /não existe troco/);
  assert.equal(fim(cenario("sem-base")).fim, "falhou");
  assert.match(fim({ moedas: [4, 5], valor: 8, versao: "gulosa" }).texto.pt, /Travou: sobraram 3/);
});

test("toda pergunta tem uma só resposta certa entre as opções", () => {
  let quantas = 0;
  for (const e of casos) for (const { pergunta: p, estado: s } of passos(e)) if (p) {
    quantas++;
    assert.ok(p.opcoes.length >= 2 && p.opcoes.filter((o) => o.id === p.certa).length === 1, JSON.stringify([e, p]));
    if (e.versao === "tabela") {
      const { casas } = resolver(e.moedas, e.valor);
      const precos = s.testadas.map((m) => casas[s.atual! - m]!);
      assert.equal(precos.filter((x) => x === Math.min(...precos)).length, 1);
    }
  }
  assert.ok(quantas > 50);
});

test("lê a entrada digitada e explica o que está errado", () => {
  assert.deepEqual(peca.ler({ moedas: "5, 1;5 6", valor: " 9 ", versao: "gulosa" }), { entrada: { moedas: [5, 1, 6], valor: 9, versao: "gulosa" } });
  const erro = (c: Record<string, string>) => {
    const r = peca.ler(c);
    return "erro" in r ? r.erro.pt : "";
  };
  assert.match(erro({ moedas: "", valor: "3" }), /pelo menos uma/);
  assert.match(erro({ moedas: "0", valor: "3" }), /"0"/);
  assert.match(erro({ moedas: "1,2,3,4,5,6", valor: "3" }), /6 moedas/);
  assert.match(erro({ moedas: "1", valor: "16" }), /1 a 15/);
  for (const c of peca.cenarios) assert.deepEqual(peca.ler(peca.campos(c.entrada)), { entrada: c.entrada });
});
