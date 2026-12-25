/**
 * Compila e roda a mesma tarefa em cada linguagem, nos dois idiomas, e compara com a saída mostrada na tela.
 * No computador, a linguagem que não está instalada é pulada; no CI todas são obrigatórias.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { exemploEm, saidaEm } from "../src/lib/aprendizado/exemplo-linguagem.ts";

const PASTA = "src/content/aprendizado/linguagens/exemplos";
type Passo = [comando: string, ...args: string[]];
/** Cada passo roda na pasta temporária, onde o código está em `main.<extensão>`. */
const RODAR: Record<string, Passo[]> = {
  python: [["python3", "main.py"]],
  javascript: [["node", "main.js"]],
  typescript: [["node", "main.ts"]],
  java: [["java", "main.java"]],
  csharp: [["dotnet", "run", "--project", "main.csproj"]],
  c: [["gcc", "-std=c11", "-Wall", "-Werror", "main.c", "-o", "main"], ["./main"]],
  cpp: [["g++", "-std=c++17", "-Wall", "-Werror", "main.cpp", "-o", "main"], ["./main"]],
  go: [["go", "run", "main.go"]],
  rust: [["rustc", "-D", "warnings", "main.rs"], ["./main"]],
  php: [["php", "main.php"]],
  kotlin: [["kotlinc", "main.kt", "-include-runtime", "-d", "main.jar"], ["java", "-jar", "main.jar"]],
  swift: [["swiftc", "main.swift", "-o", "main"], ["./main"]],
  ruby: [["ruby", "main.rb"]],
};
const PROJETO = `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net{V}.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable></PropertyGroup></Project>`;
const instalado = (c: string) => !spawnSync(c, [c === "go" ? "version" : "--version"], { stdio: "ignore" }).error;

const executar = ([comando, ...args]: Passo, cwd: string) =>
  new Promise<string>((ok, falhou) => {
    const p = spawn(comando, args, { cwd, env: { ...process.env, DOTNET_NOLOGO: "1", DOTNET_CLI_TELEMETRY_OPTOUT: "1" } });
    let saida = "", erro = "";
    p.stdout.on("data", (d) => (saida += d));
    p.stderr.on("data", (d) => (erro += d));
    p.on("error", falhou);
    p.on("close", (codigo) => (codigo === 0 ? ok(saida) : falhou(new Error(`${comando}: ${erro}${saida}`))));
  });

for (const arquivo of globSync(`${PASTA}/*`)) {
  const id = basename(arquivo, extname(arquivo));
  const passos = RODAR[id];
  const falta = passos?.find(([c]) => !c.startsWith("./") && !instalado(c))?.[0];
  test(`a mesma tarefa em ${id}`, { skip: falta && !process.env.CI ? `${falta} não encontrado` : false }, async () => {
    const codigo = readFileSync(arquivo, "utf8").replaceAll("\r\n", "\n");
    for (const lang of ["pt", "en"] as const) {
      const texto = exemploEm(lang, codigo);
      if (id === "sql") {
        const banco = new PGlite();
        const linhas = (await banco.exec(texto)).flatMap((r) => r.rows.map((l) => Object.values(l as object)[0]));
        await banco.close();
        assert.equal(`${linhas.join("\n")}\n`, saidaEm(lang));
        continue;
      }
      assert.ok(passos, `diga em RODAR como executar ${id}`);
      const pasta = mkdtempSync(join(tmpdir(), "linguagem-"));
      try {
        writeFileSync(join(pasta, `main${extname(arquivo)}`), texto);
        if (id === "csharp") {
          const versao = spawnSync("dotnet", ["--version"], { encoding: "utf8" }).stdout.split(".")[0]!;
          writeFileSync(join(pasta, "main.csproj"), PROJETO.replace("{V}", versao));
        }
        let saida = "";
        for (const passo of passos) saida = await executar(passo, pasta);
        assert.equal(saida.replaceAll("\r\n", "\n"), saidaEm(lang));
      } finally {
        rmSync(pasta, { recursive: true, force: true });
      }
    }
  });
}
