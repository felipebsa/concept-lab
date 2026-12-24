/** BFS e DFS numa grade: o mesmo código, mudando só de que ponta sai a próxima casa. */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "bfs" | "dfs";
export interface Entrada { mapa: string[]; versao: Versao }
export interface Estado {
  mapa: string[];
  /** Casas são índices: linha * largura + coluna. */
  fila: number[];
  /** Casa descoberta e a distância até ela pelo caminho anotado. */
  vistas: [casa: number, passos: number][];
  atual?: number;
  caminho?: number[];
}

export const LARGURA = 9;
export const ALTURA = 6;

const certa = `def search(free, start, goal):
    todo = deque([start])
    came = {start: None}
    while todo:
        cell = todo.popleft()
        if cell == goal:
            break
        r, c = cell
        for nxt in [(r, c+1), (r+1, c),
                    (r, c-1), (r-1, c)]:
            if nxt in free and nxt not in came:
                came[nxt] = cell
                todo.append(nxt)
    if goal not in came:
        return None
    path = [goal]
    while path[-1] != start:
        path.append(came[path[-1]])
    return path[::-1]`;

export const codigos: Record<Versao, string> = { bfs: certa, dfs: certa.replace("todo.popleft()", "todo.pop()") };

const rc = (i: number): [number, number] => [Math.floor(i / LARGURA), i % LARGURA];

function vizinhas(i: number): (number | null)[] {
  const [r, c] = rc(i);
  return ([[r, c + 1], [r + 1, c], [r, c - 1], [r - 1, c]] as const).map(([y, x]) => (y >= 0 && y < ALTURA && x >= 0 && x < LARGURA ? y * LARGURA + x : null));
}

const marca = (mapa: string[], m: string) => mapa.join("").indexOf(m);

/** Menor número de passos, calculado em largura, ou -1. */
export function menorCaminho(mapa: string[]) {
  const casas = mapa.join("");
  const dist = new Map([[marca(mapa, "S"), 0]]);
  for (const [i, d] of dist)
    for (const v of vizinhas(i)) if (v !== null && casas[v] !== "#" && !dist.has(v)) dist.set(v, d + 1);
  return dist.get(marca(mapa, "G")) ?? -1;
}

export function passos({ mapa, versao }: Entrada): Passo<Estado>[] {
  const casas = mapa.join("");
  const inicio = marca(mapa, "S");
  const fim = marca(mapa, "G");
  const fila = [inicio];
  const veio = new Map<number, number | null>([[inicio, null]]);
  const dist = new Map([[inicio, 0]]);
  let atual: number | undefined;
  let caminho: number[] | undefined;
  let linhas: number[] = [];
  const nome = (i: number) => `(${rc(i).join(", ")})`;
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { mapa, fila: [...fila], vistas: [...dist], atual, caminho },
    variaveis: [["cell", atual === undefined ? "–" : nome(atual)], ["len(todo)", String(fila.length)], ["len(came)", String(veio.size)]],
  }));
  const grava = (texto: Texto, resto: Parameters<typeof passo>[2] = {}) => {
    passo(linhas, texto, resto);
    linhas = [];
  };
  const bfs = versao === "bfs";

  linhas.push(2, 3);
  grava(bfs
    ? t("Busca em largura: `todo` é uma **fila**. Sai sempre a casa que espera há mais tempo, então a busca avança em ondas.", "Breadth-first search: `todo` is a **queue**. The longest-waiting cell always goes first, so the search spreads in waves.")
    : t("Busca em profundidade: `todo` é uma **pilha**. Sai sempre a casa que entrou por último, então a busca vai fundo antes de voltar.", "Depth-first search: `todo` is a **stack**. The last cell in always goes first, so the search goes deep before coming back."));

  let perguntas = 0;
  for (;;) {
    linhas.push(4);
    if (!fila.length) break;
    atual = bfs ? fila.shift()! : fila.pop()!;
    linhas.push(5, 6);
    if (atual === fim) {
      linhas.push(7);
      grava(t("A casa que saiu é o destino: o laço para.", "The cell that came out is the goal: the loop stops."));
      break;
    }
    linhas.push(8);
    // Casa sem vizinha nova não merece um passo só para ela.
    const rende = vizinhas(atual).some((v) => v !== null && casas[v] !== "#" && !veio.has(v));
    if (rende) grava(t(
      `Sai a casa ${nome(atual)}, a ${dist.get(atual)} ${dist.get(atual) === 1 ? "passo" : "passos"} do começo.`,
      `Cell ${nome(atual)} comes out, ${dist.get(atual)} ${dist.get(atual) === 1 ? "step" : "steps"} from the start.`,
    ));
    let novas = 0;
    // A lista é escrita em duas linhas; o Python passa por elas assim.
    linhas.push(9, 10, 9);
    for (const v of vizinhas(atual)) {
      linhas.push(11);
      if (v !== null && casas[v] !== "#" && !veio.has(v)) {
        linhas.push(12, 13);
        veio.set(v, atual);
        dist.set(v, dist.get(atual)! + 1);
        fila.push(v);
        novas++;
      }
      linhas.push(9);
    }
    const perguntar = perguntas < 6 && (novas !== 1 || perguntas % 3 === 0);
    if (perguntar) perguntas++;
    grava(
      novas === 0
        ? t(`Sai a casa ${nome(atual)} e não há vizinha nova: só paredes, bordas ou casas já vistas.`, `Cell ${nome(atual)} comes out with no new neighbours: only walls, edges or cells already seen.`)
        : t(`${novas === 1 ? "Entra 1 vizinha nova" : `Entram ${novas} vizinhas novas`} em \`todo\`, ${novas === 1 ? "anotada" : "anotadas"} em \`came\` para não entrar de novo.`, `${novas} new ${novas === 1 ? "neighbour goes" : "neighbours go"} into \`todo\`, recorded in \`came\` so they do not go in twice.`),
      perguntar
        ? { pergunta: { texto: t("Quantas vizinhas novas entram a partir desta casa?", "How many new neighbours go in from this cell?"), opcoes: [0, 1, 2, 3].map((n) => ({ id: String(n), texto: t(n === 3 ? "3 ou mais" : String(n), n === 3 ? "3 or more" : String(n)) })), certa: String(Math.min(3, novas)) } }
        : {},
    );
  }

  linhas.push(14);
  if (!veio.has(fim)) {
    linhas.push(15);
    atual = undefined;
    grava(t("`todo` esvaziou sem chegar ao destino: não há caminho.", "`todo` ran empty without reaching the goal: there is no path."), { fim: "terminou" });
    return passos;
  }
  linhas.push(16);
  const volta = [fim];
  for (;;) {
    linhas.push(17);
    if (volta.at(-1) === inicio) break;
    linhas.push(18);
    volta.push(veio.get(volta.at(-1)!)!);
  }
  linhas.push(19);
  caminho = volta.reverse();
  atual = undefined;
  const andados = caminho.length - 1;
  const menor = menorCaminho(mapa);
  grava(andados === menor
    ? t(`Caminho de ${andados} ${andados === 1 ? "passo" : "passos"}, refeito de trás para a frente por \`came\`.${bfs ? " Na BFS ele é sempre o mais curto." : " Desta vez coincidiu com o mais curto."}`, `A path of ${andados} ${andados === 1 ? "step" : "steps"}, rebuilt backwards through \`came\`.${bfs ? " With BFS it is always the shortest." : " This time it happens to be the shortest."}`)
    : t(`Achou um caminho de ${andados} passos, mas o mais curto tem ${menor}. A DFS devolve o primeiro que encontrar.`, `It found a path of ${andados} steps, but the shortest has ${menor}. DFS returns the first one it finds.`),
  { fim: andados === menor ? "achou" : "falhou" });
  return passos;
}

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { mapa } = lista[0]!.estado;
  const casas = [...mapa.join("")]
    .map((c, i) => `<i data-c="${i}" class="${c === "#" ? "parede" : ""}" data-marca="${c === "S" || c === "G" ? c : ""}"></i>`)
    .join("");
  const pt = lang === "pt";
  return `<div class="gr" translate="no">
  <div class="gr-mapa">${casas}</div>
  <p class="gr-pe"><span>${pt ? "Clique numa casa para pôr ou tirar parede." : "Click a cell to add or remove a wall."}</span><b data-fila></b></p>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const mapa = (campos.mapa ?? "").toUpperCase().split(/[\s/]+/).filter(Boolean);
  const forma = t(`O mapa tem ${ALTURA} linhas de ${LARGURA} casas, separadas por /. Use . # S e G.`, `The map has ${ALTURA} rows of ${LARGURA} cells, separated by /. Use . # S and G.`);
  if (mapa.length !== ALTURA || mapa.some((l) => l.length !== LARGURA || !/^[.#SG]+$/.test(l))) return { erro: forma };
  const conta = (m: string) => mapa.join("").split(m).length - 1;
  if (conta("S") !== 1 || conta("G") !== 1) return { erro: t("O mapa precisa de um S e um G.", "The map needs one S and one G.") };
  return { entrada: { mapa, versao: campos.versao === "dfs" ? "dfs" : "bfs" } };
}

const aberto = [".........", ".........", "..S......", ".........", "......G..", "........."];
const muro = [".........", "....#....", ".S..#....", "....#..G.", "....#....", "........."];
const fechado = [".........", ".S....#..", "......#..", ".....##..", ".....#.G.", ".....#..."];

export const gradeBfsDfs: Peca<Estado, Entrada> = {
  id: "grade-bfs-dfs",
  cenarios: [
    { id: "achar", nome: t("BFS: contornar o muro", "BFS: around the wall"), entrada: { mapa: muro, versao: "bfs" } },
    { id: "dfs-longa", nome: t("DFS: o caminho torto", "DFS: the crooked path"), entrada: { mapa: muro, versao: "dfs" } },
    { id: "aberto", nome: t("BFS em campo aberto", "BFS in the open"), entrada: { mapa: aberto, versao: "bfs" } },
    { id: "sem-caminho", nome: t("Destino cercado", "Walled-off goal"), entrada: { mapa: fechado.map((l, i) => (i === 0 ? ".....##.." : l)), versao: "bfs" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ mapa: e.mapa.join("/"), versao: e.versao }),
  ler,
};
