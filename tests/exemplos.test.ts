/**
 * Roda os exemplos Python e JavaScript das aulas e compara com a saída escrita no texto.
 * No .mdx: blocos ```python roda (ou ```js roda) são executados na ordem, e blocos ```text saida são o que deve ser impresso.
 * Python soma os blocos. Cada bloco JavaScript roda sozinho no Node, como módulo (modo estrito), e as saídas são somadas na ordem:
 * assim o que ficou pendente num exemplo (timer, promise) não se mistura com o seguinte. Um arquivo usa uma linguagem só.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";

const python = ["python3", "python"].find((p) => spawnSync(p, ["-c", "import sys; sys.exit(sys.version_info < (3, 10))"]).status === 0);
if (process.env.CI) assert.ok(python, "o CI precisa de Python 3.10 ou mais novo");

const lista = (texto: string, tipo: string) =>
  [...texto.matchAll(new RegExp("^```" + tipo + "\\n([\\s\\S]*?)^```", "gm"))].map((b) => b[1]!);
const blocos = (texto: string, tipo: string) => lista(texto, tipo).join("");

for (const arquivo of globSync("src/content/aprendizado/conceitos/*/*.mdx")) {
  const texto = readFileSync(arquivo, "utf8").replaceAll("\r\n", "\n");
  const py = blocos(texto, "python roda");
  const js = lista(texto, "js roda");
  if (!py && !js.length) continue;
  test(`exemplo de ${arquivo}`, { skip: !!py && !python && "sem Python neste computador" }, () => {
    assert.ok(!(py && js.length), "um arquivo não pode misturar python roda e js roda");
    const rodar = (comando: string, args: string[], codigo: string) => {
      const r = spawnSync(comando, args, { input: codigo, encoding: "utf8", timeout: 10_000 });
      assert.equal(r.status, 0, r.stderr);
      return r.stdout.replaceAll("\r\n", "\n");
    };
    const saida = py
      ? rodar(python!, ["-X", "utf8", "-I", "-"], py)
      : js.map((bloco) => rodar(process.execPath, ["--input-type=module"], bloco)).join("");
    assert.equal(saida, blocos(texto, "text saida"));
  });
}
