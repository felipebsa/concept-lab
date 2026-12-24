import { test } from "node:test";
import assert from "node:assert/strict";
import { codigos, janelaDeslizante as peca, maiorSemRepetir, passos, type Entrada, type Versao } from "../src/lib/aprendizado/algoritmos/janela-deslizante.ts";
import { confereComPython } from "./apoio-algoritmo.ts";
import { semPython } from "./apoio-python.ts";

const fim = (e: Entrada) => passos(e).at(-1)!;
const cenario = (id: string) => peca.cenarios.find((c) => c.id === id)!.entrada;

/** Todos os textos de 1 a 6 letras com três letras possíveis, nas três versões. */
function casos(): Entrada[] {
  let textos = [""];
  const todos: string[] = [];
  for (let n = 1; n <= 6; n++) todos.push(...(textos = textos.flatMap((t) => [..."abc"].map((c) => t + c))));
  return [...(Object.keys(codigos) as Versao[]).flatMap((versao) => todos.map((s) => ({ s, versao }))), ...peca.cenarios.map((c) => c.entrada)];
}

test("a animação passa pelas mesmas linhas que o Python e chega ao mesmo resultado", { skip: semPython }, () => {
  confereComPython(peca, casos(), { funcao: "longest_unique", args: (e) => [e.s], resultado: (p) => p.at(-1)!.estado.best });
});

test("o código certo sempre dá a resposta da força bruta", () => {
  for (const e of casos().filter((c) => c.versao === "certa")) assert.equal(fim(e).estado.best, maiorSemRepetir(e.s), e.s);
});

test("cada cenário mostra o que o nome promete", () => {
  for (const id of ["achar", "salto", "iguais"]) assert.equal(fim(cenario(id)).fim, "terminou", id);
  for (const id of ["so-uma-vez", "sem-mais-um"]) assert.equal(fim(cenario(id)).fim, "falhou", id);
  assert.ok(passos(cenario("salto")).some((p) => p.texto.pt.includes("sai junto")));
});

test("lê a entrada digitada e recusa o que não cabe no desenho", () => {
  assert.deepEqual(peca.ler({ s: " AbC1 ", versao: "certa" }), { entrada: { s: "abc1", versao: "certa" } });
  for (const s of ["", "a b", "<b>", "ação", "abcdefghijklm"]) assert.ok("erro" in peca.ler({ s }), s);
});

test("a resposta certa da pergunta é o número de letras que saem naquela volta", () => {
  for (const e of casos()) {
    const lista = passos(e);
    lista.forEach((p, i) => {
      if (!p.pergunta) return;
      const antes = lista[i - 1]!.estado.left;
      const fimDaVolta = lista.slice(i).find((x) => x.linhas.includes(8))!;
      assert.equal(p.pergunta.certa, String(fimDaVolta.estado.left - antes), JSON.stringify(e));
      assert.equal(new Set(p.pergunta.opcoes.map((o) => o.id)).size, p.pergunta.opcoes.length);
    });
  }
});
