/**
 * Roda os exemplos Python das aulas e compara com a saída escrita no texto.
 * No .mdx: blocos ```python roda são somados na ordem, e blocos ```text saida são o que deve ser impresso.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";

const python = ["python3", "python"].find((p) => spawnSync(p, ["-c", "import sys; sys.exit(sys.version_info < (3, 10))"]).status === 0);
if (process.env.CI) assert.ok(python, "o CI precisa de Python 3.10 ou mais novo");

const blocos = (texto: string, tipo: string) =>
  [...texto.matchAll(new RegExp("^```" + tipo + "\\n([\\s\\S]*?)^```", "gm"))].map((b) => b[1]!).join("");

for (const arquivo of globSync("src/content/aprendizado/conceitos/*/*.mdx")) {
  const texto = readFileSync(arquivo, "utf8").replaceAll("\r\n", "\n");
  const codigo = blocos(texto, "python roda");
  if (!codigo) continue;
  test(`exemplo de ${arquivo}`, { skip: !python && "sem Python neste computador" }, () => {
    const r = spawnSync(python!, ["-X", "utf8", "-I", "-"], { input: codigo, encoding: "utf8", timeout: 10_000 });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.replaceAll("\r\n", "\n"), blocos(texto, "text saida"));
  });
}
