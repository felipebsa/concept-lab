/** Desenho parado de cada algoritmo na lista (viewBox 300 x 150). Classes: vivo, forte, fraco, piso. */
import { correr, fios, ordenacoes, tons } from "./ordenacoes.ts";

const r = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;

export const capas: Record<string, () => string> = {
  // A tabela de pares, com duas linhas e uma coluna já descartadas.
  "dois-ponteiros": () => {
    let s = "";
    for (let i = 0; i < 7; i++)
      for (let j = i + 1; j < 8; j++) s += r(j * 34 + 2, i * 21 + 2, 32, 19, i === 2 && j === 6 ? "forte" : i < 2 || j > 6 ? "fraco" : "vivo");
    return s;
  },
  // A moldura sobre a fita, e as janelas das voltas anteriores embaixo.
  "janela-deslizante": () => {
    let s = "";
    for (let i = 0; i < 10; i++) s += r(i * 30 + 2, 14, 26, 40, i >= 4 && i <= 8 ? "forte" : "vivo");
    [[0, 1], [0, 2], [0, 3], [2, 4], [3, 6], [4, 8]].forEach(([a, b], i) => (s += r(a! * 30 + 2, 70 + i * 13, (b! - a! + 1) * 30 - 4, 9, i === 5 ? "forte" : "vivo")));
    return s;
  },
  // O tear do merge: cada fio é um número, do começo embaralhado ao fim em ordem.
  ordenacoes: () => {
    const { nums } = ordenacoes.cenarios[0]!.entrada;
    const { merge } = correr(nums, "merge");
    const tom = tons(nums);
    const linhas = fios(merge).map((d, i) => `<path class="fio" d="${d}" style="--tom:${tom[i]}" vector-effect="non-scaling-stroke"/>`).join("");
    return `<g transform="translate(4 3) scale(${292 / merge.pares.length} 18)">${linhas}</g>`;
  },
};
