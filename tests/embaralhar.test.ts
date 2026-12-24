import { test } from "node:test";
import assert from "node:assert/strict";
import { embaralhar } from "../src/lib/aprendizado/embaralhar.ts";

test("a mesma semente dá a mesma ordem, sem perder itens nem mudar a lista original", () => {
  const lista = ["a", "b", "c", "d"];
  const saida = embaralhar(lista, "conceito-0");
  assert.deepEqual(saida, embaralhar(lista, "conceito-0"));
  assert.deepEqual([...saida].sort(), lista);
  assert.deepEqual(lista, ["a", "b", "c", "d"]);
});

test("o primeiro item se espalha pelas posições", () => {
  const vezes = [0, 0, 0];
  for (let i = 0; i < 300; i++) vezes[embaralhar([0, 1, 2], `conceito-${i}`).indexOf(0)]!++;
  for (const n of vezes) assert.ok(n > 60, `posições: ${vezes.join(", ")}`);
});
