/** Desenho parado de cada algoritmo na lista (viewBox 300 x 150). Classes: vivo, forte, fraco, piso. */
import { passos as passosDasRainhas } from "./rainhas.ts";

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
  // A árvore das quatro rainhas, com o caminho que deu certo em destaque.
  rainhas: () => {
    const { nos, folhas, situacoes } = passosDasRainhas({ n: 4, comeco: [], versao: "certa" }).at(-1)!.estado;
    const [px, py] = [(x: number) => (x * 300) / folhas, (nivel: number) => nivel * 30 + 3];
    let s = "";
    for (const { id, pai, x, nivel } of nos) {
      if (pai === undefined) continue;
      const certo = situacoes[id] === "certo" ? " forte" : "";
      s += `<path class="arco${certo}" d="M${px(nos[pai]!.x)} ${py(nivel - 1) + 18}L${px(x)} ${py(nivel)}"/>`;
    }
    for (const { id, x, nivel } of nos) s += r(px(x) - 9, py(nivel), 18, 18, situacoes[id] === "certo" ? "forte" : situacoes[id] === "morto" ? "vivo" : "fraco");
    return s;
  },
};
