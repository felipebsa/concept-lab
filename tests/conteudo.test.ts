import { test } from "node:test";
import assert from "node:assert/strict";
import { validar, type Mapa } from "../src/lib/aprendizado/validar.ts";

const certo = (): Mapa => ({
  trilhas: [{ id: "t", aulas: ["a"] }],
  aulas: [{ id: "t/a", conceitos: ["c"] }],
  conceitos: [{ pasta: "c", id: "c", trilha: "t", prerequisitos: [], relacionados: [] }],
  textos: ["c/pt", "c/en"],
});

test("conteúdo coerente passa sem erro nem aviso", () => {
  assert.deepEqual(validar(certo()), { erros: [], avisos: [] });
});

test("falta de um idioma é erro e diz qual arquivo", () => {
  const m = certo();
  m.textos = ["c/pt"];
  assert.match(validar(m).erros[0]!, /conceitos\/c: falta o arquivo en\.mdx/);
});

test("aula que aponta para conceito inexistente é erro", () => {
  const m = certo();
  m.aulas[0]!.conceitos.push("x");
  assert.equal(validar(m).erros.length, 1);
});

test("prerequisito que ainda não existe é só aviso", () => {
  const m = certo();
  m.conceitos[0]!.prerequisitos.push("x");
  const r = validar(m);
  assert.deepEqual([r.erros.length, r.avisos.length], [0, 1]);
});
