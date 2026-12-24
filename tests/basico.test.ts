import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("tokens.css acompanha design/tokens.json", () => {
  const tokens = JSON.parse(readFileSync("design/tokens.json", "utf8"));
  const css = readFileSync("src/styles/tokens.css", "utf8");
  const [claro, escuro] = css.split(":root[data-theme='dark']");
  for (const [tema, bloco] of [["light", claro], ["dark", escuro]] as const) {
    for (const [nome, valor] of Object.entries(tokens[tema])) {
      assert.match(bloco!, new RegExp(`--${nome}:\\s*${valor};`, "i"), `${tema}: --${nome} deveria ser ${valor}`);
    }
  }
});
