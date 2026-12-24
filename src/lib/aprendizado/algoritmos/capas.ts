/** Desenho parado de cada algoritmo na lista (viewBox 300 x 150). Classes: vivo, forte, fraco, piso. */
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
  // O total acumulado em colunas, e duas na mesma distância.
  "soma-de-prefixo": () => {
    let s = "";
    [0, 3, 7, 0, 1, 4, 7, 8, 4].forEach((v, i) => (s += r(i * 33 + 6, 130 - v * 14, 24, v * 14 + 3, i === 7 ? "forte" : i === 4 ? "piso" : "vivo")));
    return s;
  },
  // Gavetas com correntes de tamanhos diferentes.
  "hash-map": () => {
    let s = "";
    [1, 3, 0, 2, 1].forEach((n, i) => {
      s += r(20, i * 28 + 8, 24, 22, i === 1 ? "forte" : "vivo");
      for (let c = 0; c < n; c++) s += r(56 + c * 74, i * 28 + 8, 62, 22, i === 1 && c === 2 ? "forte" : "vivo");
    });
    return s;
  },
};
