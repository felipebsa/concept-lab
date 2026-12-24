import { test } from "node:test";
import assert from "node:assert/strict";
import { rotas, par } from "../src/lib/aprendizado/rotas.ts";

test("cada página tem o par em inglês com o prefixo /en", () => {
  assert.deepEqual(par((l) => rotas.conceito(l, "x")), { pt: "/aprendizado/conceito/x", en: "/en/aprendizado/conceito/x" });
  assert.equal(rotas.aula("en", "t/a"), "/en/aprendizado/aula/t/a");
});
