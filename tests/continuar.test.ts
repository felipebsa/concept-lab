import { test } from "node:test";
import assert from "node:assert/strict";
import { ondeParou, revisoesDeHoje, type AulaDoMapa } from "../src/scripts/aprendizado/continuar.ts";
import { criarProgresso } from "../src/scripts/aprendizado/progresso.ts";

const aula = (id: string, ...conceitos: string[]): AulaDoMapa => ({ id, trilha: id.split("/")[0]!, titulo: id, url: `/${id}`, conceitos: conceitos.map((c) => ({ id: c, minutos: 3 })) });
const mapa = [aula("sql/joins", "a", "b"), aula("sql/indices", "c", "d"), aula("logica/filas", "e"), aula("logica/revisa", "a")];
const reg = (atualizado: number, estudado = true) => ({ estudado, acertos: estudado ? 0 : 1, erros: 0, ultimaCerta: null, atualizado });
const resumo = (...p: Parameters<typeof ondeParou>) => {
  const r = ondeParou(...p);
  return r && [r.aula.id, r.conceito, r.mesma, r.estudados, r.minutos];
};

test("quem é novo não tem de onde continuar", () => {
  assert.equal(ondeParou(mapa, {}), null);
  assert.equal(ondeParou(mapa, { sumiu: reg(5) }), null); // conceito que não existe mais
  assert.equal(ondeParou(mapa, {}, { aula: "sumiu/x", quando: 5 }), null);
  assert.equal(ondeParou(mapa, { a: { ...reg(5), estudado: false } }), null); // desmarcou
});

test("continua na aula do último conceito, no primeiro que falta", () => {
  assert.deepEqual(resumo(mapa, { e: reg(1), c: reg(9) }), ["sql/indices", "d", true, 1, 3]);
});

test("aula terminada leva à próxima, e no fim da trilha ao que ficou para trás", () => {
  assert.deepEqual(resumo(mapa, { a: reg(1), b: reg(2) }), ["sql/indices", "c", false, 0, 6]);
  assert.deepEqual(resumo(mapa, { b: reg(1), c: reg(2), d: reg(3) }), ["sql/joins", "a", false, 1, 3]);
  assert.equal(ondeParou(mapa, { e: reg(2), a: reg(1) }), null); // trilha inteira feita
});

test("responder o quiz sem marcar também conta como visto", () => {
  assert.deepEqual(resumo(mapa, { c: reg(5, false) }), ["sql/indices", "d", true, 0, 3]);
});

test("vale o mais recente entre a aula aberta e o último conceito", () => {
  assert.deepEqual(resumo(mapa, { c: reg(5) }, { aula: "logica/filas", quando: 9 }), ["logica/filas", "e", true, 0, 3]);
  assert.equal(resumo(mapa, { c: reg(5) }, { aula: "logica/filas", quando: 1 })?.[0], "sql/indices");
  // "a" está em duas aulas: vale a que estava aberta.
  assert.equal(ondeParou(mapa, { a: reg(5) }, { aula: "logica/revisa", quando: 1 })?.aula.id, "logica/filas");
});

test("conta só as revisões que venceram", () => {
  const cartao = (vence: number) => ({ caixa: 1, vence, quando: 0 });
  assert.deepEqual(revisoesDeHoje({ a: cartao(5), b: cartao(10), c: cartao(11) }, 10), { quantas: 2, minutos: 1 });
  assert.deepEqual(revisoesDeHoje({}, 10), { quantas: 0, minutos: 0 });
});

test("a visita fica guardada, e conteúdo estragado não quebra", () => {
  const dados = new Map<string, string>();
  const armazem = { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v) };
  criarProgresso(() => armazem, () => 7).visitar("sql/joins");
  assert.deepEqual(criarProgresso(() => armazem).visita(), { aula: "sql/joins", quando: 7 });
  for (const ruim of ["null", "[]", "5", "{", '{"aula":1}']) {
    dados.set("aprendizado:visita:v1", ruim);
    assert.equal(criarProgresso(() => armazem).visita(), undefined);
  }
});
