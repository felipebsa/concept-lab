import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { faltouNivel, minutosDe, oQueEstudar, sortear, type Ficha, type Nivel } from "../src/lib/aprendizado/sorteio.ts";
import { limpar } from "../src/scripts/aprendizado/copia.ts";

const ficha = (id: string, nivel: Nivel, mais: Partial<Ficha> = {}): Ficha => ({ id, nivel, tema: "sql", tipo: "conceito", carreiras: ["backend"], conceitos: [], minutos: 3, ...mais });
const soma = (banco: Ficha[], ids: string[]) => ids.reduce((n, id) => n + banco.find((f) => f.id === id)!.minutos, 0);
/** Acaso repetível. */
const semente = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;

const banco: Ficha[] = ([1, 2, 3] as const).flatMap((nivel) =>
  [..."abcdefghij"].map((l, i) => ficha(`${l}${nivel}`, nivel, { tema: i % 2 ? "sql" : "backend", tipo: i % 3 ? "conceito" : "codigo", minutos: i % 3 ? 3 : 5 })),
).concat([ficha("time", 1, { tipo: "comportamental", tema: "comportamental" }), ficha("longa", 3, { tipo: "system-design", minutos: 30 })]);

test("cabe no tempo, não repete e usa quase todo ele", () => {
  for (const minutos of [15, 30, 45]) for (const nivel of [1, 2, 3] as const) for (let s = 1; s < 30; s++) {
    const ids = sortear(banco, { nivel, area: "", minutos }, [], semente(s));
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(soma(banco, ids) <= minutos && soma(banco, ids) > minutos - 5, `${nivel} ${minutos}: ${ids}`);
  }
});

test("com 30 minutos, começa mais fácil e termina com a comportamental", () => {
  const ids = sortear(banco, { nivel: 2, area: "", minutos: 30 }, [], semente(7));
  assert.match(ids[0]!, /1$/);
  assert.equal(ids.at(-1), "time");
  assert.ok(ids.slice(1, -1).every((id) => id.endsWith("2")), String(ids));
});

test("sequência comprida só entra quando sobra tempo para outras", () => {
  for (let s = 1; s < 50; s++) assert.ok(!sortear(banco, { nivel: 3, area: "", minutos: 30 }, [], semente(s)).includes("longa"));
});

test("pergunta que já saiu só volta quando as novas acabam", () => {
  const poucas = ["a", "b", "c", "d", "e", "f"].map((id) => ficha(id, 1));
  const primeiro = sortear(poucas, { nivel: 1, area: "", minutos: 9 }, [], semente(3));
  const segundo = sortear(poucas, { nivel: 1, area: "", minutos: 9 }, primeiro, semente(3));
  assert.deepEqual([...primeiro, ...segundo].sort(), ["a", "b", "c", "d", "e", "f"]);
  assert.equal(sortear(poucas, { nivel: 1, area: "", minutos: 9 }, [...primeiro, ...segundo], semente(3)).length, 3);
});

test("a área filtra, e faltando pergunta do nível o sorteio desce antes de subir", () => {
  const b = [ficha("x1", 1), ficha("x2", 2), ficha("x3", 3), ficha("y2", 2, { carreiras: ["ia"] })];
  assert.deepEqual(sortear(b, { nivel: 2, area: "backend", minutos: 6 }, [], semente(1)), ["x1", "x2"]);
  assert.deepEqual(sortear(b, { nivel: 2, area: "dados", minutos: 15 }), []);
});

test("avisa quando menos da metade das técnicas é do nível pedido", () => {
  const time = ficha("time", 3, { tipo: "comportamental" });
  assert.equal(faltouNivel([ficha("a", 2), ficha("b", 2), ficha("c", 3), time], 3), true);
  assert.equal(faltouNivel([ficha("a", 2), ficha("c", 3), time], 3), false);
  assert.equal(faltouNivel([time], 1), false);
});

test("o que estudar vem do que faltou, do mais repetido para o menos", () => {
  const p = [ficha("a", 1, { conceitos: ["indice"] }), ficha("b", 1, { conceitos: ["lock", "indice"] }), ficha("c", 1, { conceitos: ["rls"] }), ficha("d", 1)];
  assert.deepEqual(oQueEstudar(p, { a: false, b: false, c: true, d: false }), { conceitos: [{ id: "indice", de: ["a", "b"] }, { id: "lock", de: ["b"] }], soltas: ["d"] });
  assert.deepEqual(oQueEstudar(p, {}), { conceitos: [], soltas: [] });
});

test("todo passo tem tempo estimado", () => assert.equal(minutosDe("system-design", 3), 15));

test("a cópia do progresso leva o sorteio e descarta o que não entende", () => {
  const t = { inicio: 1, passo: 2, relogio: true, ia: "", respostas: ["a"], notas: {}, perguntas: ["sd-ingressos", "sd-ingressos", 4], antes: ["be-retry"], minutos: 30, deuConta: { "sd-ingressos": false, outra: "sim" } };
  assert.deepEqual(limpar({ simulados: { sorteado: t } }).simulados.sorteado, { ...t, perguntas: ["sd-ingressos"], deuConta: { "sd-ingressos": false } });
});

test("toda pergunta de system design diz o que se espera em cada nível", () => {
  const pasta = "src/content/aprendizado/perguntas";
  const faltam = readdirSync(pasta).filter((f) => {
    const texto = readFileSync(`${pasta}/${f}`, "utf8");
    return /^tipo: system-design$/m.test(texto) && !/^esperado:$/m.test(texto);
  });
  assert.deepEqual(faltam, []);
});
