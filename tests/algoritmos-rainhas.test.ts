import { test } from "node:test";
import assert from "node:assert/strict";
import { codigos, MAXIMO, passos, primeira, rainhas as peca, segura, type Entrada, type Versao } from "../src/lib/aprendizado/algoritmos/rainhas.ts";
import { rastrear, semPython } from "./apoio-python.ts";

const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;
const fim = (e: Entrada) => passos(e).at(-1)!;

/** Todos os tamanhos, com todos os começos válidos, nas duas versões. */
const casos: Entrada[] = [];
for (const versao of Object.keys(codigos) as Versao[]) for (let n = 1; n <= MAXIMO; n++) {
  const abrir = (comeco: number[]) => {
    if (comeco.length === n) return;
    casos.push({ n, comeco, versao });
    for (let c = 0; c < n; c++) if (segura(comeco, c)) abrir([...comeco, c]);
  };
  abrir([]);
}

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  const reais = rastrear(casos.map((e) => ({ codigo: codigos[e.versao], funcao: "queens", args: [e.n, e.comeco], limite: 20000 })));
  casos.forEach((e, i) => {
    const nome = JSON.stringify(e);
    const lista = passos(e);
    assert.deepEqual(lista.flatMap((p) => p.linhas), reais[i]!.linhas, nome);
    assert.deepEqual(lista.at(-1)!.fim === "achou" ? lista.at(-1)!.estado.cols : null, reais[i]!.retorno, nome);
  });
});

test("cada cenário mostra o que o nome promete", () => {
  assert.deepEqual(fim(cenario("quatro")).estado.cols, [1, 3, 0, 2]);
  assert.ok(passos(cenario("cinco")).every((p) => !p.estado.saiu));
  assert.match(fim(cenario("tres")).texto.pt, /não existe solução/);
  assert.equal(fim(cenario("sem-pop")).fim, "falhou");
});

test("o código certo só desiste quando não existe solução", () => {
  for (const e of casos.filter((c) => c.versao === "certa")) assert.equal(fim(e).fim, primeira(e.n, [...e.comeco]) ? "achou" : "terminou", JSON.stringify(e));
});

test("na árvore, ninguém fica em cima de ninguém e só abre o que a busca visitou", () => {
  for (const e of casos) {
    const lista = passos(e);
    const { nos, folhas } = lista[0]!.estado;
    const lugares = new Set(nos.map((x) => `${x.nivel}:${x.x}`));
    assert.equal(lugares.size, nos.length, JSON.stringify(e));
    assert.ok(nos.every((x) => x.x > 0 && x.x < folhas));
    for (const p of lista) assert.equal(p.estado.situacoes.length, nos.length);
  }
});

test("a resposta de cada pergunta é a única coluna que serve", () => {
  let quantas = 0;
  for (const e of casos.filter((c) => c.versao === "certa")) for (const [i, p] of passos(e).entries()) if (p.pergunta) {
    quantas++;
    const antes = passos(e)[i - 1]!.estado.cols;
    const livres = Array.from({ length: e.n }, (_, c) => c).filter((c) => segura(antes, c)).map(String);
    assert.deepEqual(p.pergunta.opcoes.map((o) => o.id).filter((id) => livres.includes(id)), livres.length ? [p.pergunta.certa] : [], JSON.stringify(e));
  }
  assert.ok(quantas > 20);
});

test("lê a entrada digitada e explica o que está errado", () => {
  assert.deepEqual(peca.ler({ n: "4", comeco: "1, 3" }), { entrada: { n: 4, comeco: [1, 3], versao: "certa" } });
  const erro = (c: Record<string, string>) => {
    const r = peca.ler(c);
    return "erro" in r ? r.erro.pt : "";
  };
  assert.match(erro({ n: "6" }), /1 a 5/);
  assert.match(erro({ n: "4", comeco: "4" }), /0 a 3/);
  assert.match(erro({ n: "3", comeco: "0 2 1" }), /linha livre/);
  assert.match(erro({ n: "4", comeco: "0 1" }), /já se atacam/);
  for (const c of peca.cenarios) assert.deepEqual(peca.ler(peca.campos(c.entrada)), { entrada: c.entrada });
});
