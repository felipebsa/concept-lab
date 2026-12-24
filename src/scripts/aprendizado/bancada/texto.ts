/** Junta o que o programa imprime, com um teto para um print em laço não encher a tela. */
import type { Saida } from "./tipos.ts";

export const MAXIMO_TEXTO = 20_000;

export function juntarSaida(maximo = MAXIMO_TEXTO) {
  let texto = "";
  let cortado = false;
  const decodificar = new TextDecoder();
  return {
    /** Recebe os bytes crus: assim um print(..., end="") também aparece. Devolve quantos leu. */
    escrever(bytes: Uint8Array) {
      const trecho = decodificar.decode(bytes, { stream: true });
      if (cortado) return bytes.length;
      texto += trecho;
      if (texto.length > maximo) {
        texto = `${texto.slice(0, maximo)}\n…`;
        cortado = true;
      }
      return bytes.length;
    },
    fim: (): Saida[] => (texto ? [{ tipo: "texto", texto: texto.replace(/\n$/, "") }] : []),
  };
}

/** Tira do traceback as linhas internas do Pyodide: a pessoa só precisa ver o código dela. */
export function limparErro(mensagem: string) {
  let interna = false;
  return mensagem
    .split("\n")
    .filter((l) => {
      if (l.startsWith('  File "')) interna = /^ {2}File "[^"]*\/_?pyodide\//.test(l);
      else if (!l.startsWith("    ")) interna = false;
      return !interna;
    })
    .join("\n")
    .trimEnd();
}
