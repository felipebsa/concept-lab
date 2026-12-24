/** Desenho parado de cada algoritmo na lista (viewBox 300 x 150). Classes: vivo, forte, fraco, piso. */
import { correr, fios, ordenacoes, tons } from "./ordenacoes.ts";
import { resolver } from "./troco.ts";
import { passos as passosDasRainhas } from "./rainhas.ts";

const r = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;

/** Árvore de sete nós. `fortes` e `marcados` são posições em largura. */
function arvore(fortes: number[], marcados: number[]) {
  const p = [[150, 22], [80, 66], [220, 66], [45, 112], [115, 112], [185, 112], [255, 112]];
  let s = "";
  for (let i = 1; i < 7; i++) {
    const [a, b] = [p[(i - 1) >> 1]!, p[i]!];
    s += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" class="fraco" style="stroke-width:3"/>`;
  }
  p.forEach(([x, y], i) => (s += `<circle cx="${x}" cy="${y}" r="15" class="${fortes.includes(i) ? "forte" : marcados.includes(i) ? "piso" : "vivo"}"/>`));
  return s;
}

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
  // O tubo da pilha.
  "pilha-parenteses": () => {
    let s = r(108, 12, 4, 128, "piso") + r(188, 12, 4, 128, "piso") + r(108, 140, 84, 4, "piso");
    ["vivo", "vivo", "vivo", "forte"].forEach((c, i) => (s += r(118, 112 - i * 27, 64, 23, c)));
    return s;
  },
  // Metade das setas já virada.
  "inverter-lista": () => {
    let s = "";
    for (let i = 0; i < 5; i++) {
      s += r(i * 62 + 8, 55, 40, 40, i === 2 ? "forte" : "vivo");
      if (i < 4) s += r(i * 62 + 50, 73, 18, 4, i < 2 ? "piso" : "vivo");
    }
    return s;
  },
  // Rabo e anel.
  "ciclo-na-lista": () => {
    const c = (x: number, y: number, k: string) => `<circle cx="${x}" cy="${y}" r="13" class="${k}"/>`;
    let s = c(30, 75, "vivo") + c(75, 75, "vivo") + c(120, 75, "vivo");
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 7) * Math.PI * 2;
      s += c(Math.round(220 + 55 * Math.cos(a)), Math.round(75 + 55 * Math.sin(a)), i === 3 ? "forte" : "vivo");
    }
    return s;
  },
  "percursos-arvore": () => arvore([3], [0, 1, 2]),
  "busca-em-arvore": () => arvore([6], [0, 2, 6]),
  heap: () => {
    let s = arvore([0], []);
    for (let i = 0; i < 7; i++) s += r(i * 30 + 46, 134, 28, 12, i === 0 ? "forte" : "vivo");
    return s;
  },
  // Ondas saindo do começo, em volta de um muro.
  "grade-bfs-dfs": () => {
    let s = "";
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 10; x++) {
        const d = Math.abs(x - 1) + Math.abs(y - 2);
        s += r(x * 29 + 6, y * 28 + 6, 26, 25, x === 5 && y > 0 && y < 4 ? "piso" : d === 3 ? "forte" : d < 3 ? "vivo" : "fraco");
      }
    return s;
  },
  dijkstra: () => {
    const p = [[30, 75], [110, 25], [110, 125], [200, 25], [200, 125], [272, 75]];
    let s = [[0, 1], [0, 2], [2, 1], [1, 3], [2, 4], [3, 5], [4, 5], [1, 4]]
      .map(([a, b]) => `<path d="M${p[a!]![0]} ${p[a!]![1]}L${p[b!]![0]} ${p[b!]![1]}" class="fraco" style="stroke-width:3"/>`)
      .join("");
    p.forEach(([x, y], i) => (s += `<circle cx="${x}" cy="${y}" r="17" class="${i === 0 || i === 2 ? "forte" : "vivo"}"/>`));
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
