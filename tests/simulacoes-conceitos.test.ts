/** As simulações dos conceitos: o conceito existe, os quadros montam e a pessoa prevê pelo menos uma vez. */
import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import { montar } from "../src/lib/aprendizado/simulacao.ts";

interface Sim { lugares: { id: string }[]; modos: { id: string; quadros: { pergunta?: object; em?: Record<string, string[]> }[] }[] }

for (const arquivo of globSync("src/content/aprendizado/simulacoes/*.yaml")) {
  const id = basename(arquivo, ".yaml");
  test(`simulação ${id}`, () => {
    assert.ok(existsSync(`src/content/aprendizado/conceitos/${id}/dados.yaml`), "o nome do arquivo tem de ser o id de um conceito");
    const s = parse(readFileSync(arquivo, "utf8")) as Sim;
    for (const m of s.modos) {
      montar(s.lugares.map((l) => l.id), m.quadros.map((q) => ({ em: q.em ?? {} })));
      assert.ok(m.quadros.some((q) => q.pergunta), `modo ${m.id}: falta uma pergunta antes do resultado`);
      assert.ok(!m.quadros.at(-1)!.pergunta, `modo ${m.id}: a última pergunta fica sem resposta`);
    }
  });
}
