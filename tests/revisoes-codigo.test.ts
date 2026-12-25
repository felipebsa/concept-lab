/**
 * Cada defeito plantado é provado: o código mostrado, rodado com a prova, dá a saída errada,
 * e a correção dá a certa. No caso sem defeito, a saída mostrada é a do próprio código.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { globSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import { conferirRevisao } from "../src/lib/aprendizado/correcao-revisao.ts";

const python = ["python3", "python"].find((p) => spawnSync(p, ["-c", "import sys; sys.exit(sys.version_info < (3, 10))"]).status === 0);
if (process.env.CI) assert.ok(python, "o CI precisa de Python 3.10 ou mais novo");

interface Revisao {
  linguagem: "python" | "js";
  conceitos: string[];
  codigo: string;
  correcao?: string;
  defeitos: { linhas: number[] }[];
  prova: { codigo: string; saida: string; saida_corrigida?: string };
}

function rodar(linguagem: Revisao["linguagem"], fonte: string) {
  const pasta = mkdtempSync(join(tmpdir(), "revisao-"));
  const js = linguagem === "js";
  const arquivo = join(pasta, js ? "caso.mjs" : "caso.py");
  try {
    writeFileSync(arquivo, fonte);
    const r = spawnSync(js ? process.execPath : python!, js ? [arquivo] : ["-X", "utf8", "-I", arquivo], { encoding: "utf8", timeout: 20_000 });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
}

const arquivos = globSync("src/content/aprendizado/revisoes-codigo/*.yaml").sort();

test("há casos com defeito e pelo menos um sem", () => {
  const todos = arquivos.map((a) => parse(readFileSync(a, "utf8")) as Revisao);
  assert.ok(todos.filter((r) => r.defeitos.length > 0).length >= 8);
  assert.ok(todos.some((r) => r.defeitos.length === 0));
});

for (const arquivo of arquivos) {
  const dados = parse(readFileSync(arquivo, "utf8")) as Revisao;
  test(`revisão de código ${basename(arquivo, ".yaml")}`, { skip: dados.linguagem === "python" && !python && "sem Python neste computador" }, () => {
    for (const c of dados.conceitos) assert.ok(existsSync(`src/content/aprendizado/conceitos/${c}/dados.yaml`), `conceito ${c} não existe`);
    const linhas = dados.codigo.trimEnd().split("\n");
    const marcadas = dados.defeitos.flatMap((d) => d.linhas);
    assert.equal(new Set(marcadas).size, marcadas.length, "uma linha não pode estar em dois defeitos");
    for (const n of marcadas) assert.ok(linhas[n - 1]?.trim(), `linha ${n} não existe ou está vazia`);

    assert.equal(rodar(dados.linguagem, `${dados.codigo}\n${dados.prova.codigo}`), dados.prova.saida.trim());
    if (dados.defeitos.length === 0) {
      assert.equal(dados.correcao, undefined, "sem defeito não há correção");
      return;
    }
    assert.ok(dados.correcao && dados.prova.saida_corrigida, "com defeito, falta a correção provada");
    assert.equal(rodar(dados.linguagem, `${dados.correcao}\n${dados.prova.codigo}`), dados.prova.saida_corrigida.trim());
    assert.notEqual(dados.prova.saida.trim(), dados.prova.saida_corrigida.trim(), "a prova não distingue o defeito");
  });
}

test("conta o que foi achado e o que foi marcado à toa", () => {
  assert.deepEqual(conferirRevisao([[2, 3], [7]], [9, 3, 1]), { achados: [true, false], falsas: [1, 9] });
  assert.deepEqual(conferirRevisao([], []), { achados: [], falsas: [] });
});
