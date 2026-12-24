import { test } from "node:test";
import assert from "node:assert/strict";
import { anotar, montarFila, proximaData, vencimento, type Agenda } from "../src/scripts/aprendizado/revisao.ts";

const itens = ["a:1", "a:2", "b:1", "b:2", "c:1"].map((chave) => ({ chave, conceito: chave[0]!, nivel: chave[0] === "c" ? 1 : 2 }));
const hora = (dia: number, h: number) => new Date(2027, 0, dia, h).getTime(); // horário local
const chaves = (l: { chave: string }[]) => l.map((i) => i.chave);

test("o que errou volta antes do que acertou, mesmo vencido", () => {
  const agenda: Agenda = { "a:1": anotar(undefined, true, hora(1, 20)), "a:2": anotar(undefined, false, hora(1, 20)) };
  const agora = hora(2, 20); // o acertado já venceu
  assert.deepEqual(chaves(montarFila(itens, agenda, new Set(["a"]), agora)), ["a:2", "a:1"]);
});

test("errar a primeira pergunta e acertar a outra do mesmo conceito não esconde o erro", () => {
  const agenda: Agenda = { "a:1": anotar(undefined, false, 0), "a:2": anotar(undefined, true, 1) };
  assert.deepEqual(chaves(montarFila(itens, agenda, new Set(["a"]), 2)), ["a:1"]);
});

test("acertou: só volta depois do intervalo, e o intervalo cresce", () => {
  const um = anotar(undefined, true, hora(1, 20));
  assert.equal(um.vence, hora(2, 4));
  assert.equal(anotar(um, true, hora(1, 21)).caixa, 1, "acertar antes da hora não sobe de caixa");
  const dois = anotar(um, true, um.vence);
  assert.equal(dois.caixa, 2);
  assert.equal(dois.vence, hora(5, 4));
  assert.equal(anotar(dois, false, dois.quando + 1).caixa, 0);
});

test("sem nada visto, oferece perguntas novas do nível mais baixo primeiro", () => {
  assert.equal(montarFila(itens, {}, new Set(), 0)[0]!.chave, "c:1");
  assert.deepEqual(chaves(montarFila(itens, {}, new Set(["b"]), 0)), ["b:1", "b:2"]);
});

test("diz quando volta a ter revisão", () => {
  assert.equal(proximaData(itens, { "a:1": anotar(undefined, true, hora(1, 20)) }, hora(1, 21)), hora(2, 4));
  assert.equal(proximaData(itens, {}, 1), undefined);
});

test("quem revisa todo dia encontra a pergunta mesmo chegando mais cedo, e a madrugada conta no dia anterior", () => {
  assert.ok(vencimento(hora(1, 20), 1) <= hora(2, 19));
  assert.equal(vencimento(hora(2, 1), 1), hora(2, 4));
  assert.equal(vencimento(hora(2, 5), 1), hora(3, 4));
});
