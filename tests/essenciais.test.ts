import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { essenciais } from "../src/lib/aprendizado/essenciais.ts";

test("os primeiros são 30, sem repetir", () => {
  assert.equal(essenciais.length, 30);
  assert.equal(new Set(essenciais).size, 30);
});

test("cada um existe e é cobrado em entrevista e no dia a dia", () => {
  for (const id of essenciais) {
    const dados = readFileSync(`src/content/aprendizado/conceitos/${id}/dados.yaml`, "utf8");
    const cobrado = /^cobrado:([\s\S]*?)^cobrado_porque:/m.exec(dados)?.[1] ?? "";
    assert.match(cobrado, /entrevista/, id);
    assert.match(cobrado, /dia-a-dia/, id);
  }
});
