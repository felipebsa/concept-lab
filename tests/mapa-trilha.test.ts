/** As ligações entre conceitos: nenhum fica solto, nada dá volta, e o mapa da trilha monta. */
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import { mapaDaTrilha } from "../src/lib/aprendizado/mapa-trilha.ts";

const conceitos = globSync("src/content/aprendizado/conceitos/*/dados.yaml").map((f) => {
  const d = parse(readFileSync(f, "utf8")) as { prerequisitos?: string[]; relacionados?: string[] };
  return { id: basename(dirname(f)), prerequisitos: d.prerequisitos ?? [], relacionados: d.relacionados ?? [] };
});

test("nenhum conceito fica solto", () => {
  const citados = new Set(conceitos.flatMap((c) => [...c.prerequisitos, ...c.relacionados]));
  assert.deepEqual(conceitos.filter((c) => !c.prerequisitos.length && !c.relacionados.length && !citados.has(c.id)).map((c) => c.id), []);
});

test("o que vem antes nunca volta ao próprio conceito", () => {
  const de = new Map(conceitos.map((c) => [c.id, c.prerequisitos]));
  const prontos = new Set<string>();
  const visitar = (id: string, caminho: string[]) => {
    assert.ok(!caminho.includes(id), `dá volta: ${[...caminho, id].join(" > ")}`);
    if (prontos.has(id)) return;
    for (const p of de.get(id) ?? []) visitar(p, [...caminho, id]);
    prontos.add(id);
  };
  conceitos.forEach((c) => visitar(c.id, []));
});

test("o mapa mostra cada conceito uma vez, na primeira aula, com os dois lados", () => {
  const c = (id: string, prerequisitos: string[] = []) => ({ id, prerequisitos, relacionados: [] });
  assert.deepEqual(
    mapaDaTrilha({ aulas: [{ id: "t/um", conceitos: ["a", "b"] }, { id: "t/dois", conceitos: ["a"] }, { id: "t/tres", conceitos: ["a", "d"] }], conceitos: [c("a"), c("b", ["a", "fora"]), c("d", ["b"]), c("fora")] }),
    [
      { aula: "t/um", nos: [{ id: "a", antes: [], depois: ["b"] }, { id: "b", antes: ["a", "fora"], depois: ["d"] }] },
      { aula: "t/tres", nos: [{ id: "d", antes: ["b"], depois: [] }] },
    ],
  );
});
