/** Dijkstra: o menor custo até cada nó, fechando sempre o mais barato que ainda está aberto. */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "sem-peso";
export interface Entrada { arestas: [de: string, para: string, custo: number][]; versao: Versao }
export interface Estado {
  arestas: Entrada["arestas"];
  dist: [no: string, custo: number][];
  fila: [custo: number, no: string][];
  feitos: string[];
  /** De onde veio o menor custo conhecido de cada nó. */
  veio: [no: string, de: string][];
  atual?: string;
  olhando?: string;
}

export const NOS = ["A", "B", "C", "D", "E", "F"] as const;
export const MAXIMO = 10;
const POSICOES: Record<string, [number, number]> = { A: [28, 100], B: [128, 30], C: [128, 170], D: [240, 30], E: [240, 170], F: [340, 100] };

const certa = `def dijkstra(graph, start):
    dist = {start: 0}
    done = set()
    todo = [(0, start)]
    while todo:
        d, node = heappop(todo)
        if node in done:
            continue
        done.add(node)
        for nxt, w in graph[node]:
            new = d + w
            if (nxt not in done
                    and new < dist.get(nxt, inf)):
                dist[nxt] = new
                heappush(todo, (new, nxt))
    return dist`;

export const codigos: Record<Versao, string> = { certa, "sem-peso": certa.replace("new = d + w", "new = d + 1") };

/** O grafo como o Python recebe: cada nó com os vizinhos na ordem das arestas. */
export const grafo = (arestas: Entrada["arestas"]) => Object.fromEntries(NOS.map((n) => [n, arestas.filter((a) => a[0] === n).map((a) => [a[1], a[2]])]));

/** Menores custos a partir de A, por Bellman-Ford: aceita peso negativo. */
export function menores(arestas: Entrada["arestas"]) {
  const dist: Record<string, number> = { A: 0 };
  for (let k = 0; k < NOS.length; k++)
    for (const [de, para, w] of arestas) if (de in dist && dist[de]! + w < (dist[para] ?? Infinity)) dist[para] = dist[de]! + w;
  return dist;
}

export function passos({ arestas, versao }: Entrada): Passo<Estado>[] {
  const vizinhos = grafo(arestas) as Record<string, [string, number][]>;
  const dist = new Map<string, number>([["A", 0]]);
  const feitos = new Set<string>();
  const fila: [number, string][] = [[0, "A"]];
  const veio = new Map<string, string>();
  let atual: string | undefined;
  let olhando: string | undefined;
  let d: number | undefined;
  let linhas: number[] = [];
  const ordenada = () => [...fila].sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { arestas, dist: [...dist], fila: ordenada(), feitos: [...feitos], veio: [...veio], atual, olhando },
    variaveis: [["node", atual ?? "–"], ["d", d === undefined ? "–" : String(d)], ["nxt", olhando ?? "–"]],
  }));
  const grava = (texto: Texto, resto: Parameters<typeof passo>[2] = {}) => {
    passo(linhas, texto, resto);
    linhas = [];
  };

  linhas.push(2, 3, 4);
  grava(t(
    "Queremos o menor custo de A até cada nó. No começo só A tem custo conhecido, zero. Os outros valem infinito.",
    "We want the cheapest cost from A to every node. At first only A has a known cost, zero. The others are infinite.",
  ));

  for (;;) {
    linhas.push(5);
    if (!fila.length) break;
    const [custo, no] = ordenada()[0]!;
    const naFila = [...new Set(ordenada().map((f) => f[1]))].sort();
    fila.splice(fila.findIndex((f) => f[0] === custo && f[1] === no), 1);
    d = custo;
    atual = no;
    olhando = undefined;
    const pergunta = naFila.length > 1
      ? { pergunta: { texto: t("Qual nó sai da fila agora?", "Which node leaves the queue now?"), opcoes: naFila.map((n) => ({ id: n, texto: t(`O ${n}`, `Node ${n}`) })), certa: no } }
      : {};
    linhas.push(6, 7);
    if (feitos.has(no)) {
      linhas.push(8);
      grava(t(`Sai (${custo}, ${no}), mas ${no} já está fechado: é uma entrada velha, que ficou na fila.`, `(${custo}, ${no}) comes out, but ${no} is already closed: a stale entry left in the queue.`), pergunta);
      continue;
    }
    feitos.add(no);
    linhas.push(9);
    grava(t(`Sai ${no}, o mais barato da fila, com custo ${custo}. Ele é fechado: este código não mexe mais nele.`, `${no} comes out, the cheapest in the queue, at cost ${custo}. It is closed: this code will not touch it again.`), pergunta);
    for (const [nxt, w] of vizinhos[no]!) {
      olhando = nxt;
      const novo = custo + (versao === "sem-peso" ? 1 : w);
      const antes = dist.get(nxt);
      linhas.push(10, 11, 12);
      let texto: Texto;
      let melhora = false;
      if (feitos.has(nxt)) {
        const erraria = custo + w < antes!;
        texto = erraria
          ? t(`Por ${no}, ${nxt} custaria ${custo + w}, menos que ${antes}. Mas ${nxt} já está fechado, e a melhoria é ignorada.`, `Through ${no}, ${nxt} would cost ${custo + w}, less than ${antes}. But ${nxt} is already closed, so the gain is ignored.`)
          : t(`${nxt} já está fechado.`, `${nxt} is already closed.`);
      } else {
        linhas.push(13);
        melhora = novo < (antes ?? Infinity);
        const soma = versao === "sem-peso" ? `${custo} + 1` : `${custo} + ${w < 0 ? `(${w})` : w}`;
        texto = melhora
          ? t(`Por ${no}, ${nxt} custa ${soma} = ${novo}. ${antes === undefined ? "É o primeiro custo conhecido." : `Melhor que ${antes}.`}`, `Through ${no}, ${nxt} costs ${soma} = ${novo}. ${antes === undefined ? "The first known cost." : `Better than ${antes}.`}`)
          : t(`Por ${no}, ${nxt} custaria ${novo}, que não melhora ${antes}.`, `Through ${no}, ${nxt} would cost ${novo}, no better than ${antes}.`);
      }
      if (melhora) {
        dist.set(nxt, novo);
        veio.set(nxt, no);
        fila.push([novo, nxt]);
        linhas.push(14, 15);
      }
      grava(texto);
    }
    linhas.push(10);
  }

  atual = olhando = undefined;
  d = undefined;
  linhas.push(16);
  const certos = menores(arestas);
  const errados = Object.keys(certos).filter((n) => certos[n] !== dist.get(n));
  grava(errados.length === 0
    ? t(`Fim. ${[...dist].map(([n, c]) => `${n}: ${c}`).join(", ")}. As linhas grossas formam os caminhos mais baratos.`, `Done. ${[...dist].map(([n, c]) => `${n}: ${c}`).join(", ")}. The thick lines are the cheapest paths.`)
    : t(`Fim, com erro: o menor custo até ${errados[0]} é ${certos[errados[0]!]}, e o código devolve ${dist.get(errados[0]!)}. Nenhum aviso apareceu.`, `Done, and wrong: the cheapest cost to ${errados[0]} is ${certos[errados[0]!]}, and the code returns ${dist.get(errados[0]!)}. No warning showed up.`),
  { fim: errados.length === 0 ? "terminou" : "falhou" });
  return passos;
}

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { arestas } = lista[0]!.estado;
  const fios = arestas.map(([a, b, w], i) => {
    const [x1, y1] = POSICOES[a]!;
    const [x2, y2] = POSICOES[b]!;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const [ux, uy] = [(x2 - x1) / dist, (y2 - y1) / dist];
    // O custo fica a um terço do caminho, para duas arestas cruzadas não se cobrirem no meio.
    const [mx, my] = [x1 + (x2 - x1) * 0.38, y1 + (y2 - y1) * 0.38];
    return `<g class="dj-aresta" data-a="${i}"><path d="M${(x1 + ux * 19).toFixed(1)} ${(y1 + uy * 19).toFixed(1)}L${(x2 - ux * 21).toFixed(1)} ${(y2 - uy * 21).toFixed(1)}" marker-end="url(#dj-ponta)"/><rect x="${(mx - 11).toFixed(1)}" y="${(my - 9).toFixed(1)}" width="22" height="18"/><text x="${mx.toFixed(1)}" y="${(my + 4.5).toFixed(1)}">${w}</text></g>`;
  }).join("");
  const nos = NOS.map((n) => {
    const [x, y] = POSICOES[n]!;
    return `<g class="dj-no" data-n="${n}" transform="translate(${x} ${y})"><circle r="18"/><text y="4.5">${n}</text><text class="dj-custo" y="${y < 100 ? -24 : 33}">∞</text></g>`;
  }).join("");
  return `<div class="dj" translate="no">
  <svg viewBox="0 -14 368 232" aria-hidden="true"><defs><marker id="dj-ponta" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>${fios}${nos}</svg>
  <p class="dj-fila">${lang === "pt" ? "Fila, o mais barato primeiro" : "Queue, cheapest first"} <span data-fila></span></p>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const partes = (campos.arestas ?? "").toUpperCase().split(/[,;\s]+/).filter(Boolean);
  if (!partes.length) return { erro: t("Escreva pelo menos uma aresta, como AB4.", "Write at least one edge, like AB4.") };
  if (partes.length > MAXIMO) return { erro: t(`São ${partes.length} arestas. Use até ${MAXIMO}.`, `That is ${partes.length} edges. Use up to ${MAXIMO}.`) };
  const arestas: Entrada["arestas"] = [];
  for (const p of partes) {
    const m = /^([A-F])([A-F])(-?\d{1,2})$/.exec(p);
    if (!m || m[1] === m[2] || Number(m[3]) < -9) return { erro: t(`"${p}" não serve. Escreva como AB4: de A para B, custo 4. Nós de A a F, custo de -9 a 99.`, `"${p}" does not work. Write it like AB4: from A to B, cost 4. Nodes A to F, cost -9 to 99.`) };
    if (arestas.some(([a, b]) => (a === m[1] && b === m[2]) || (a === m[2] && b === m[1]))) return { erro: t(`Só uma aresta entre ${m[1]} e ${m[2]}, para o desenho ficar legível.`, `Only one edge between ${m[1]} and ${m[2]}, so the drawing stays readable.`) };
    arestas.push([m[1]!, m[2]!, Number(m[3])]);
  }
  // Ciclo de custo negativo não tem menor caminho.
  const d = menores(arestas);
  if (arestas.some(([a, b, w]) => a in d && d[a]! + w < d[b]!)) return { erro: t("Há um ciclo de custo negativo: não existe menor caminho.", "There is a negative-cost cycle: there is no shortest path.") };
  const versao = campos.versao === "sem-peso" ? "sem-peso" : "certa";
  return { entrada: { arestas, versao } };
}

const lerFixo = (s: string): Entrada["arestas"] => s.split(" ").map((p) => [p[0]!, p[1]!, Number(p.slice(2))]);
const base = lerFixo("AB7 AC2 CB3 BD2 CE8 ED1 DF5 EF2 BE1");

export const dijkstra: Peca<Estado, Entrada> = {
  id: "dijkstra",
  cenarios: [
    { id: "achar", nome: t("Seis nós", "Six nodes"), entrada: { arestas: base, versao: "certa" } },
    { id: "atalho", nome: t("O caminho com mais saltos ganha", "More hops, lower cost"), entrada: { arestas: lerFixo("AF20 AB2 BC2 CE2 ED2 DF2"), versao: "certa" } },
    { id: "sem-peso", nome: t("Ignorar os custos", "Ignore the costs"), entrada: { arestas: base, versao: "sem-peso" } },
    { id: "negativo", nome: t("Custo negativo", "Negative cost"), entrada: { arestas: lerFixo("AB2 AC5 CB-4 BD1"), versao: "certa" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ arestas: e.arestas.map((a) => a.join("")).join(", "), versao: e.versao }),
  ler,
};
