import { test } from "node:test";
import assert from "node:assert/strict";
import { codigos, correr, fios, funcoes, MAXIMO, ordenacoes as peca, passos, raiaDe, raias, type Entrada, type Foco } from "../src/lib/aprendizado/algoritmos/ordenacoes.ts";
import { rastrear, semPython } from "./apoio-python.ts";

const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;
const fim = (e: Entrada) => passos(e).at(-1)!;
const total = (e: Entrada) => Object.fromEntries(raias.map((r) => [r, correr(e.nums, e.foco)[r].pares.length]));

function permutar(xs: number[]): number[][] {
  return xs.length < 2 ? [xs] : xs.flatMap((x, i) => permutar([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));
}

/** Todas as ordens de 1 a 5 números, mais repetidos e listas do tamanho máximo, nos cinco códigos. */
const listas = [
  ...[1, 2, 3, 4, 5].flatMap((n) => permutar(Array.from({ length: n }, (_, i) => i))),
  [5, 5, 5, 5], [2, 1, 2, 1, 2], [9, 1, 8, 2, 7, 3, 6, 4, 5, 0], [0, 0, 1, 1, 0, 0, 1, 1, 0, 1],
  Array.from({ length: MAXIMO }, (_, i) => MAXIMO - i),
];
const casos: Entrada[] = [...(Object.keys(codigos) as Foco[]).flatMap((foco) => listas.map((nums) => ({ nums, foco }))), ...peca.cenarios.map((c) => c.entrada)];

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  const reais = rastrear(casos.map((e) => ({ codigo: codigos[e.foco], funcao: funcoes[e.foco], args: [e.nums], limite: 900 })));
  casos.forEach((e, i) => {
    const real = reais[i]!;
    const lista = passos(e);
    const nossas = lista.flatMap((p) => p.linhas);
    const nome = JSON.stringify(e);
    if (real.terminou) {
      assert.deepEqual(nossas, real.linhas, nome);
      assert.deepEqual(correr(e.nums, e.foco)[raiaDe(e.foco)].historia.at(-1)!.map((id) => e.nums[id]), real.retorno, nome);
    } else {
      assert.deepEqual(nossas, real.linhas.slice(0, nossas.length), nome);
      assert.equal(lista.at(-1)!.fim, "falhou", nome);
    }
  });
});

test("as três raias terminam em ordem, e só o código com erro fica preso", () => {
  for (const e of casos) {
    const certa = [...e.nums].sort((a, b) => a - b);
    for (const [r, c] of Object.entries(correr(e.nums, e.foco))) {
      if (c.terminou) assert.deepEqual(c.historia.at(-1)!.map((id) => e.nums[id]), certa, `${r} ${JSON.stringify(e)}`);
      else assert.equal(e.foco, "quick-erro");
      assert.equal(c.historia.length, c.pares.length + 1);
    }
  }
});

test("cada cenário mostra o que o nome promete", () => {
  const quase = total(cenario("quase"));
  assert.ok(quase.insercao! < quase.merge! && quase.insercao! < quase.quick!);
  assert.equal(total(cenario("em-ordem")).quick, 28);
  assert.match(fim(cenario("em-ordem")).texto.pt, /todos com todos/);
  assert.ok(total(cenario("meio")).quick! < 28 / 1.5);
  assert.equal(fim(cenario("sem-menos-um")).fim, "falhou");
  const mistura = total(cenario("embaralhada"));
  assert.ok(mistura.merge! < mistura.insercao!);
});

test("o merge mantém a ordem de quem empata", () => {
  const { merge } = correr([2, 1, 2, 1], "merge");
  assert.deepEqual(merge.historia.at(-1), [1, 3, 0, 2]);
});

test("toda pergunta tem a resposta certa entre as opções, sem opção repetida", () => {
  let quantas = 0;
  for (const e of casos) for (const { pergunta: p } of passos(e)) if (p) {
    quantas++;
    const ids = p.opcoes.map((o) => o.id);
    assert.ok(ids.includes(p.certa) && ids.length >= 2, JSON.stringify([e, p]));
    assert.equal(new Set(ids).size, ids.length);
  }
  assert.ok(quantas > 50);
});

test("cada fio sai da posição inicial e chega na posição final", () => {
  const c = correr([3, 1, 2], "merge").merge;
  const d = fios(c);
  assert.ok(d[0]!.startsWith("M0 0.5") && d[0]!.endsWith(`${c.pares.length} 2.5`));
});

test("lê a entrada digitada e explica o que está errado", () => {
  assert.deepEqual(peca.ler({ nums: " 3, 1;2 ", foco: "quick" }), { entrada: { nums: [3, 1, 2], foco: "quick" } });
  const erro = (c: Record<string, string>) => {
    const r = peca.ler(c);
    return "erro" in r ? r.erro.pt : "";
  };
  assert.match(erro({ nums: "" }), /pelo menos um/);
  assert.match(erro({ nums: "1, x" }), /"x"/);
  assert.match(erro({ nums: "1 ".repeat(11) }), /11 números/);
  for (const c of peca.cenarios) assert.deepEqual(peca.ler(peca.campos(c.entrada)), { entrada: c.entrada });
});
