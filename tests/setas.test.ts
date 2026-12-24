import { test } from "node:test";
import assert from "node:assert/strict";
import { respostas } from "../src/lib/aprendizado/setas.ts";

test("com contrato, a troca do detalhe não alcança a regra nem o teste dela", () => {
  for (const m of ["troca", "campo"] as const) {
    assert.ok(respostas.antes[m].mudam.includes("regra"));
    assert.ok(!respostas.depois[m].mudam.includes("regra") && !respostas.depois[m].mudam.includes("teste"));
  }
});

test("mudar o próprio contrato custa mais que antes", () => {
  assert.ok(respostas.depois.nome.mudam.length > respostas.antes.nome.mudam.length);
});
