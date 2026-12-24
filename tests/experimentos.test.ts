/** A saída publicada na página do SQLite é a que o programa imprime de verdade. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

// `sqlite_errorname` existe a partir do Python 3.11.
const python = ["python3", "python"].find((p) => spawnSync(p, ["-c", "import sys; sys.exit(sys.version_info < (3, 11))"]).status === 0);
if (process.env.CI) assert.ok(python, "o CI precisa de Python 3.11 ou mais novo");

test("experimentos/sqlite_wal.py imprime o que está nas duas páginas", { skip: !python && "sem Python 3.11" }, () => {
  const r = spawnSync(python!, ["-X", "utf8", "experimentos/sqlite_wal.py"], { encoding: "utf8", timeout: 20_000 });
  assert.equal(r.status, 0, r.stderr);
  const saida = r.stdout.replaceAll("\r\n", "\n");
  for (const l of ["pt", "en"]) {
    const texto = readFileSync(`src/content/aprendizado/sistemas/sqlite/${l}.mdx`, "utf8").replaceAll("\r\n", "\n");
    assert.ok(texto.includes("```text\n" + saida + "```"), `${l}.mdx está diferente da saída do programa`);
  }
});
