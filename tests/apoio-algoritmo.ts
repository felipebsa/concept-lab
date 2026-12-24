/** Compara os passos de uma peça com o Python rodando o código que está na tela. */
import assert from "node:assert/strict";
import type { Passo, Peca } from "../src/lib/aprendizado/algoritmos/motor.ts";
import { rastrear } from "./apoio-python.ts";

export function confereComPython<E, Entrada>(
  peca: Peca<E, Entrada>,
  casos: Entrada[],
  { funcao, args, resultado, limite = 300, depois = "" }: {
    funcao: string;
    args: (e: Entrada) => unknown[];
    /** O que a animação diz que a função devolveu. */
    resultado: (passos: Passo<E>[], e: Entrada) => unknown;
    limite?: number;
    /** Python acrescentado depois do código da tela, para montar objetos. As linhas dele não contam. */
    depois?: string;
  },
) {
  const reais = rastrear(casos.map((e) => ({ codigo: `${peca.codigos[peca.versao(e)]!}\n${depois}`, funcao, args: args(e), limite })));
  casos.forEach((e, i) => {
    const real = reais[i]!;
    const passos = peca.passos(e);
    const nossas = passos.flatMap((p) => p.linhas);
    const nome = JSON.stringify(e);
    const daTela = peca.codigos[peca.versao(e)]!.split("\n").length;
    real.linhas = real.linhas.filter((l) => l <= daTela);
    if (real.terminou) {
      assert.deepEqual(nossas, real.linhas, nome);
      assert.deepEqual(resultado(passos, e), real.retorno, nome);
    } else assert.deepEqual(nossas, real.linhas.slice(0, nossas.length), nome);
    for (const p of passos) {
      assert.equal(p.variaveis.length, passos[0]!.variaveis.length, nome);
      if (p.pergunta) assert.ok(p.pergunta.opcoes.some((o) => o.id === p.pergunta!.certa), nome);
    }
  });
}
