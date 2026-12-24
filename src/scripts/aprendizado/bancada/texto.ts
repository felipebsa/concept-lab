/** Junta o que o programa imprime, com um teto para um print em laço não encher a tela. */
import type { Saida } from "./tipos.ts";

export const MAXIMO_TEXTO = 20_000;

export function juntarSaida(maximo = MAXIMO_TEXTO) {
  let texto = "";
  let cortado = false;
  return {
    linha(l: string) {
      if (cortado) return;
      texto += `${l}\n`;
      if (texto.length > maximo) {
        texto = `${texto.slice(0, maximo)}\n…`;
        cortado = true;
      }
    },
    fim: (): Saida[] => (texto ? [{ tipo: "texto", texto: texto.replace(/\n$/, "") }] : []),
  };
}
