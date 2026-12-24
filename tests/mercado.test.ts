import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { grafico } from "../src/lib/aprendizado/schema-mercado.ts";

const pasta = "src/content/aprendizado/mercado";
// Os arquivos são JSON, que também é YAML válido.
const arquivos = readdirSync(pasta).map((f) => JSON.parse(readFileSync(`${pasta}/${f}`, "utf8")));

test("todo gráfico publicado passa no formato", () => {
  for (const g of arquivos) grafico.parse(g);
});

test("sem fonte, endereço, licença ou o que o número não diz, não passa", () => {
  for (const campo of ["fonte", "url", "licenca", "acessado", "amostra", "nao_diz"]) {
    const { [campo]: _, ...sem } = arquivos[0];
    assert.equal(grafico.safeParse(sem).success, false, campo);
  }
});
