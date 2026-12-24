/** O que várias peças repetem: textos em duas línguas, gravação dos passos e leitura de números. */
import type { Passo, Texto } from "./motor.ts";

export const t = (pt: string, en: string): Texto => ({ pt, en });
export const junta = (...partes: Texto[]): Texto => t(partes.map((p) => p.pt).join(" "), partes.map((p) => p.en).join(" "));

/** Devolve a lista de passos e a função que grava um. `foto` lê o estado e os valores no momento da gravação. */
export function gravador<E>(foto: () => { estado: E; variaveis: [string, string][] }) {
  const passos: Passo<E>[] = [];
  const passo = (linhas: number[], texto: Texto, resto: Pick<Passo<E>, "pergunta" | "fim"> = {}) => {
    passos.push({ ...foto(), linhas, texto, ...resto });
  };
  return { passos, passo };
}

/** Lista de inteiros digitada, separada por vírgula, ponto e vírgula ou espaço. */
export function lerNumeros(texto: string, { minimo = 1, maximo = 10, menor = -99, maior = 99 } = {}): { nums: number[] } | { erro: Texto } {
  const partes = texto.split(/[\s,;]+/).filter(Boolean);
  if (partes.length < minimo)
    return { erro: t(minimo === 1 ? "Escreva pelo menos um número na lista." : `Escreva pelo menos ${minimo} números na lista.`, minimo === 1 ? "Write at least one number in the list." : `Write at least ${minimo} numbers in the list.`) };
  const ruim = partes.find((p) => !inteiro(p, menor, maior));
  if (ruim !== undefined) return { erro: t(`Na lista, "${ruim}" não serve. Use números inteiros de ${menor} a ${maior}.`, `In the list, "${ruim}" does not work. Use whole numbers from ${menor} to ${maior}.`) };
  if (partes.length > maximo) return { erro: t(`São ${partes.length} números. Use até ${maximo}, para caber no desenho.`, `That is ${partes.length} numbers. Use up to ${maximo}, so they fit in the drawing.`) };
  return { nums: partes.map(Number) };
}

export const inteiro = (s: string, menor: number, maior: number) => /^[-+]?\d+$/.test(s) && Number(s) >= menor && Number(s) <= maior;
