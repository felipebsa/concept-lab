import { test } from "node:test";
import assert from "node:assert/strict";
import { juntarSaida } from "../src/scripts/aprendizado/bancada/texto.ts";

test("junta as linhas e não devolve nada se nada foi impresso", () => {
  const s = juntarSaida();
  assert.deepEqual(s.fim(), []);
  s.linha("a");
  s.linha("b");
  assert.deepEqual(s.fim(), [{ tipo: "texto", texto: "a\nb" }]);
});

test("corta a saída grande", () => {
  const s = juntarSaida(10);
  for (let i = 0; i < 1000; i++) s.linha("12345");
  const [r] = s.fim();
  assert.ok(r!.tipo === "texto" && r.texto.length <= 12 && r.texto.endsWith("…"));
});
