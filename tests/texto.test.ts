import { test } from "node:test";
import assert from "node:assert/strict";
import { blocos } from "../src/lib/aprendizado/texto.ts";

test("separa parágrafos, código na linha e bloco de código", () => {
  const r = blocos("Use `FOR UPDATE`.\n\n```sql\nSELECT 1;\n\nSELECT 2;\n```\n\nFim.");
  assert.deepEqual(r.map((b) => b.tipo), ["paragrafo", "codigo", "paragrafo"]);
  assert.deepEqual(r[0], { tipo: "paragrafo", partes: [{ texto: "Use ", codigo: false }, { texto: "FOR UPDATE", codigo: true }, { texto: ".", codigo: false }] });
  assert.equal(r[1]!.tipo === "codigo" && r[1]!.texto, "SELECT 1;\n\nSELECT 2;");
});
