/** Python de verdade (Pyodide) dentro de um worker: um laço infinito não trava a página e o "Parar" derruba o worker. */
import { juntarSaida } from "./texto";
import type { Pedido, Resposta } from "./tipos";

interface Pyodide {
  setStdout(o: { batched: (linha: string) => void }): void;
  setStderr(o: { batched: (linha: string) => void }): void;
  setStdin(o: { stdin: () => null }): void;
  runPythonAsync(codigo: string, o?: { globals: unknown }): Promise<unknown>;
  toPy(valor: object): { destroy(): void };
}

const responder = (r: Resposta) => self.postMessage(r);
// Caminho numa variável: os arquivos são copiados para public/, o Vite não deve empacotar.
const base = "/pyodide/";
const carregando: Promise<Pyodide> = (import(/* @vite-ignore */ `${base}pyodide.mjs`) as Promise<{ loadPyodide(o: object): Promise<Pyodide> }>).then(
  ({ loadPyodide }) => loadPyodide({ indexURL: base }),
);
carregando.then(
  () => responder({ tipo: "pronto" }),
  (e) => responder({ tipo: "resultado", saidas: [], erro: String(e) }),
);

self.onmessage = async ({ data }: MessageEvent<Pedido>) => {
  const saida = juntarSaida();
  try {
    const py = await carregando;
    py.setStdout({ batched: saida.linha });
    py.setStderr({ batched: saida.linha });
    py.setStdin({ stdin: () => null }); // não há teclado: input() dá EOFError
    // Um espaço de nomes novo por execução: rodar de novo não herda variáveis da vez anterior.
    const globais = py.toPy({ __name__: "__main__" });
    try {
      if (data.preparo) await py.runPythonAsync(data.preparo, { globals: globais });
      await py.runPythonAsync(data.codigo, { globals: globais });
      responder({ tipo: "resultado", saidas: saida.fim() });
    } finally {
      globais.destroy();
    }
  } catch (e) {
    responder({ tipo: "resultado", saidas: saida.fim(), erro: limparErro(e instanceof Error ? e.message : String(e)) });
  }
};

/** Tira do traceback as linhas internas do Pyodide: a pessoa só precisa ver o código dela. */
function limparErro(mensagem: string) {
  const i = mensagem.indexOf('  File "<exec>"');
  return (i > 0 ? `Traceback (most recent call last):\n${mensagem.slice(i)}` : mensagem).trimEnd();
}
