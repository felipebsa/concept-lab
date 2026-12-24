/** Desenho das raízes da página de linguagem: quanto mais fundo, mais cedo pensaríamos nela para aquilo (opinião nossa, e a página diz isso). */
export const LARGURA = 1200;
export const FUNDO = { 1: 130, 2: 215, 3: 300 } as const;
export type Forca = keyof typeof FUNDO;

const n = (v: number) => v.toFixed(1);
type Ponto = [x: number, y: number];

/** Fita que afina ao longo de uma linha de pontos. */
function fita(pontos: Ponto[], largura: (t: number) => number) {
  const lados: [Ponto[], Ponto[]] = [[], []];
  pontos.forEach(([x, y], i) => {
    const [ax, ay] = pontos[Math.max(0, i - 1)]!;
    const [bx, by] = pontos[Math.min(pontos.length - 1, i + 1)]!;
    const tamanho = Math.hypot(bx - ax, by - ay) || 1;
    const meia = largura(i / (pontos.length - 1)) / 2;
    const [nx, ny] = [(-(by - ay) / tamanho) * meia, ((bx - ax) / tamanho) * meia];
    lados[0].push([x + nx, y + ny]);
    lados[1].unshift([x - nx, y - ny]);
  });
  return `M${[...lados[0], ...lados[1]].map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
}

/** Um caminho por área, na ordem das colunas, saindo do centro. */
export function raizes(forcas: Forca[]): string[] {
  const meio = LARGURA / 2;
  return forcas.map((forca, i) => {
    const x = ((i + 0.5) * LARGURA) / forcas.length;
    const fundo = FUNDO[forca];
    const centro = (t: number): Ponto => {
      const lado = Math.min(1, t / 0.62);
      const s = lado * lado * (3 - 2 * lado);
      return [meio + (x - meio) * s + Math.sin(t * 9 + i * 2) * 5 * t, t * fundo];
    };
    const principal = fita(Array.from({ length: 45 }, (_, k) => centro(k / 44)), (t) => 3 + (9 + forca * 5) * (1 - t) ** 0.8);
    // Radículas: nascem na parte de baixo e abrem para os dois lados.
    const finas = Array.from({ length: forca * 2 }, (_, k) => {
      const t = 0.6 + (k / (forca * 2)) * 0.33;
      const [px, py] = centro(t);
      const lado = k % 2 ? 1 : -1;
      const alcance = 20 + ((i * 7 + k * 11) % 18);
      return fita(Array.from({ length: 10 }, (_, j) => { const u = j / 9; return [px + lado * alcance * u, py + 22 * u * u + 4 * u] as Ponto; }), (u) => 3.6 * (1 - u) + 1);
    });
    return principal + finas.join("");
  });
}
