/** Desenho parado de cada algoritmo na lista (viewBox 300 x 150). Classes: vivo, forte, fraco, piso. */
import { resolver } from "./troco.ts";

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
  // As casas da tabela e, em destaque, os dois saltos de 5 que trocam 10.
  troco: () => {
    const moedas = [1, 5, 6];
    const { ultima } = resolver(moedas, 10);
    let s = "";
    for (let a = 1; a <= 10; a++) {
      const m = ultima[a]!;
      s += `<path class="arco${m === 5 && a % 5 === 0 ? " forte" : ""}" d="M${a * 27 + 15} 108A${m * 13.5} ${m * 15} 0 0 0 ${(a - m) * 27 + 15} 108"/>`;
    }
    for (let a = 0; a <= 10; a++) s += r(a * 27 + 3, 112, 24, 30, a % 5 === 0 ? "forte" : "vivo");
    return s;
  },
};
