/** Python de verdade (Pyodide) dentro de um worker: um laço infinito não trava a página e o "Parar" derruba o worker. */
import { ARNES, type Conferencia } from "../../../lib/aprendizado/arnes";
import { juntarSaida, limparErro } from "./texto";
import type { Pedido, Resposta } from "./tipos";

interface Pyodide {
  setStdout(o: { write: (bytes: Uint8Array) => number }): void;
  setStderr(o: { write: (bytes: Uint8Array) => number }): void;
  setStdin(o: { stdin: () => null }): void;
  runPython(codigo: string): unknown;
  runPythonAsync(codigo: string, o?: { globals: unknown; filename: string }): Promise<unknown>;
}

const responder = (r: Resposta) => self.postMessage(r);
// Caminho numa variável: os arquivos são copiados para public/, o Vite não deve empacotar.
const base = "/pyodide/";

// Cada execução começa do zero: módulo __main__ novo, módulos importados de novo e pasta de trabalho vazia.
const PREPARAR = `
import os, shutil, sys, types
# O Pyodide já abre com o logging carregado: sem tirar, os handlers de uma execução sobrariam para a próxima.
_iniciais = {n for n in sys.modules if n.split(".")[0] != "logging"}
_limite = sys.getrecursionlimit()
_pasta = os.getcwd()

def _comecar():
    for nome in set(sys.modules) - _iniciais:
        del sys.modules[nome]
    sys.setrecursionlimit(_limite)
    os.chdir(_pasta)
    for item in os.scandir(_pasta):
        shutil.rmtree(item.path) if item.is_dir(follow_symlinks=False) else os.unlink(item.path)
    principal = types.ModuleType("__main__")
    sys.modules["__main__"] = principal
    return principal.__dict__

_comecar
`;

async function abrir() {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${base}pyodide.mjs`)) as { loadPyodide(o: object): Promise<Pyodide> };
  const py = await loadPyodide({ indexURL: base });
  const comecar = py.runPython(PREPARAR) as () => { destroy(): void };
  const conferir = py.runPython(ARNES) as (casos: string, escopo: unknown) => string;
  return { py, comecar, conferir };
}
const carregando = abrir().then(
  (m) => (responder({ tipo: "pronto" }), m),
  () => (responder({ tipo: "falhou" }), undefined),
);

// Um sys.exit() ou uma tarefa do asyncio que falhou sobe até aqui. Já aparece na saída, e a página não deve tratar como motor quebrado.
self.addEventListener("error", (e) => e.preventDefault());
self.addEventListener("unhandledrejection", (e) => e.preventDefault());

self.onmessage = async ({ data }: MessageEvent<Pedido>) => {
  const motor = await carregando;
  if (!motor) return;
  const { py, comecar, conferir } = motor;
  let testes: Conferencia[] | undefined;
  const saida = juntarSaida();
  let erro: string | undefined;
  try {
    py.setStdout({ write: saida.escrever });
    py.setStderr({ write: saida.escrever });
    py.setStdin({ stdin: () => null }); // não há teclado: input() dá EOFError
    const globais = comecar();
    try {
      if (data.preparo) await py.runPythonAsync(data.preparo, { globals: globais, filename: "preparo.py" });
      await py.runPythonAsync(data.codigo, { globals: globais, filename: "codigo.py" });
      if (data.testes) testes = JSON.parse(conferir(JSON.stringify(data.testes), globais)) as Conferencia[];
    } finally {
      py.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()");
      globais.destroy();
    }
  } catch (e) {
    erro = limparErro(e instanceof Error ? e.message : String(e));
    if (/^SystemExit(: (0|None))?$/m.test(erro)) erro = undefined; // sys.exit() sem código é um fim normal
  }
  responder({ tipo: "resultado", saidas: saida.fim(), erro, testes });
};
