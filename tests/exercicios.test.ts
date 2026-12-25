/**
 * Cada exercício, nos dois idiomas: a solução passa em todos os testes e o código inicial não.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import { ARNES, type Caso, type Conferencia } from "../src/lib/aprendizado/arnes.ts";
import { PGlite } from "@electric-sql/pglite";
import { conferirSql } from "../src/lib/aprendizado/arnes-sql.ts";
import { rodarJs } from "../src/lib/aprendizado/arnes-js.ts";

const python = ["python3", "python"].find((p) => spawnSync(p, ["-c", "import sys; sys.exit(sys.version_info < (3, 10))"]).status === 0);
if (process.env.CI) assert.ok(python, "o CI precisa de Python 3.10 ou mais novo");

const programa = `
import json, sys
pedido = json.load(sys.stdin)
ferramentas = {}
exec(pedido["arnes"], ferramentas)
saida = []
for caso in pedido["casos"]:
    escopo = {"__name__": "__main__"}
    exec(caso["preparo"], escopo)
    exec(caso["codigo"], escopo)
    saida.append(json.loads(ferramentas["_conferir"](json.dumps(caso["testes"]), escopo)))
sys.__stdout__.write("\\n" + json.dumps(saida))
`;

let bancoSql: PGlite | undefined;

test("em SQL, tabela que não existe não conta como restrição que recusou", async () => {
  const banco = (bancoSql ??= new PGlite());
  const casos: Caso[] = [["{consulta}; insert into t values (null)", "erro"]];
  assert.equal((await conferirSql(banco, "", "select 1", casos))[0]!.ok, false);
  assert.equal((await conferirSql(banco, "", "create table t (a int)", casos))[0]!.ok, false);
  assert.equal((await conferirSql(banco, "", "create table t (a int not null)", casos))[0]!.ok, true);
});

interface Codigo { preparo?: string; inicial: string; solucao: string; testes: Caso[] }

for (const arquivo of globSync("src/content/aprendizado/exercicios/*.yaml")) {
  const id = basename(arquivo, ".yaml");
  const dados = parse(readFileSync(arquivo, "utf8")) as { linguagem?: "js" | "sql"; pt: Codigo; en: Codigo };
  const js = dados.linguagem === "js";
  const sql = dados.linguagem === "sql";
  test(`exercício ${id}`, { skip: !js && !sql && !python && "sem Python neste computador", timeout: 60_000 }, async () => {
    assert.ok(existsSync(`src/content/aprendizado/conceitos/${id}/dados.yaml`), "o nome do arquivo tem de ser o id de um conceito");
    assert.equal(dados.pt.testes.length, dados.en.testes.length, "os dois idiomas conferem os mesmos casos");
    const casos = (["pt", "en"] as const).flatMap((lang) =>
      (["solucao", "inicial"] as const).map((qual) => ({ preparo: dados[lang].preparo ?? "", codigo: dados[lang][qual], testes: dados[lang].testes })),
    );
    let resultados: Conferencia[][];
    if (sql) {
      const banco = (bancoSql ??= new PGlite());
      resultados = [];
      for (const c of casos) resultados.push(await conferirSql(banco, c.preparo, c.codigo, c.testes));
    } else if (js) {
      resultados = [];
      for (const c of casos) resultados.push((await rodarJs(c.preparo, c.codigo, c.testes, () => {})).testes ?? [{ ok: false }]);
    } else {
      const r = spawnSync(python!, ["-X", "utf8", "-I", "-c", programa], { input: JSON.stringify({ arnes: ARNES, casos }), encoding: "utf8", timeout: 20_000 });
      assert.equal(r.status, 0, r.stderr);
      resultados = JSON.parse(r.stdout.trim().split("\n").at(-1)!) as Conferencia[][];
    }
    const [ptSolucao, ptInicial, enSolucao, enInicial] = resultados;
    for (const [lang, solucao, inicial] of [["pt", ptSolucao!, ptInicial!], ["en", enSolucao!, enInicial!]] as const) {
      assert.deepEqual(solucao.filter((c) => !c.ok), [], `${lang}: a solução falha`);
      assert.ok(inicial.some((c) => !c.ok), `${lang}: o código inicial já passa`);
    }
  });
}
