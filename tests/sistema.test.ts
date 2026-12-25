import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { aprenda, pedidos, portas, respostas, trechos } from "../src/lib/aprendizado/sistema.ts";
import { ui } from "../src/i18n/aprendizado.ts";

test("toda linha decisiva existe no trecho da porta", () => {
  for (const p of portas) assert.ok(trechos[p].linhas[trechos[p].forte]?.trim(), p);
});

test("cada pedido tem resposta e texto nos dois idiomas", () => {
  for (const p of pedidos) {
    assert.ok(respostas[p.status].startsWith(String(p.status)));
    for (const lang of ["pt", "en"] as const) assert.ok(ui[lang].sistema.pedidos[p.id].titulo);
  }
});

test("só um pedido chega a ser gravado, e ele termina no banco", () => {
  assert.deepEqual(pedidos.filter((p) => p.status === 201).map((p) => p.para), ["banco"]);
});

test("o código aponta para um commit fixo", () => {
  for (const p of portas) if (trechos[p].fonte) assert.match(trechos[p].fonte.url, /\/blob\/[0-9a-f]{40}\//);
});

test("os conceitos sugeridos por cada porta existem", () => {
  for (const id of Object.values(aprenda).flat()) assert.ok(existsSync(`src/content/aprendizado/conceitos/${id}/dados.yaml`), id);
});
