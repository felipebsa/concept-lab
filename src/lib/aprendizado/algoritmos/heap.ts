/** Heap mínimo: entram todos, saem sempre o menor. A mesma coisa desenhada como árvore e como lista. */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, lerNumeros, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "sobe-uma-vez" | "primeiro-filho";
export interface Entrada { nums: number[]; versao: Versao }
export interface Estado {
  nums: number[];
  heap: number[];
  saida: number[];
  /** Quantos números de `nums` já entraram. */
  entraram: number;
  i?: number;
  /** Posição comparada com `i`. */
  outro?: number;
  fase: "entrando" | "saindo";
}

export const MAXIMO = 8;

const certa = `def heap_sort(nums):
    h = []
    for x in nums:
        h.append(x)
        i = len(h) - 1
        while i and h[i] < h[(i - 1) // 2]:
            p = (i - 1) // 2
            h[i], h[p] = h[p], h[i]
            i = p
    out = []
    while h:
        out.append(h[0])
        last = h.pop()
        if h:
            h[0], i = last, 0
            while 2 * i + 1 < len(h):
                c = 2 * i + 1
                if c + 1 < len(h) and h[c + 1] < h[c]:
                    c += 1
                if h[i] <= h[c]:
                    break
                h[i], h[c] = h[c], h[i]
                i = c
    return out`;

export const codigos: Record<Versao, string> = {
  certa,
  "sobe-uma-vez": certa.replace("while i and", "if i and"),
  "primeiro-filho": certa.replace("if c + 1 < len(h) and h[c + 1] < h[c]:\n                    c += 1\n                ", ""),
};

export function passos({ nums, versao }: Entrada): Passo<Estado>[] {
  const heap: number[] = [];
  const saida: number[] = [];
  let entraram = 0;
  let i: number | undefined;
  let outro: number | undefined;
  let fase: Estado["fase"] = "entrando";
  let linhas: number[] = [];
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { nums, heap: [...heap], saida: [...saida], entraram, i, outro, fase },
    variaveis: [
      ["i", i === undefined ? "–" : String(i)],
      ["h[i]", i === undefined || heap[i] === undefined ? "–" : String(heap[i])],
      ["h[0]", heap.length ? String(heap[0]) : "–"],
    ],
  }));
  const grava = (texto: Texto, resto: Parameters<typeof passo>[2] = {}) => {
    passo(linhas, texto, resto);
    linhas = [];
  };
  const troca = (a: number, b: number) => ([heap[a], heap[b]] = [heap[b]!, heap[a]!]);
  const simNao = (certaResposta: boolean, pt: string, en: string) => ({
    pergunta: {
      texto: t(pt, en),
      opcoes: [{ id: "sim", texto: t("Sim, trocam", "Yes, they swap") }, { id: "nao", texto: t("Não, fica", "No, it stays") }],
      certa: certaResposta ? "sim" : "nao",
    },
  });

  linhas.push(2);
  grava(t(
    "Regra do heap mínimo: nenhum pai é maior que os filhos. Ele não fica todo em ordem, só garante que o menor está no topo.",
    "The min-heap rule: no parent is bigger than its children. It is not fully sorted, it only guarantees the smallest is on top.",
  ));

  for (const x of nums) {
    heap.push(x);
    entraram++;
    i = heap.length - 1;
    outro = undefined;
    linhas.push(3, 4, 5);
    grava(t(`O ${x} entra no fim: a primeira vaga livre da árvore.`, `${x} goes in at the end: the first free spot of the tree.`));
    for (;;) {
      linhas.push(6);
      if (!i) break;
      const p: number = (i - 1) >> 1;
      outro = p;
      const sobe = heap[i]! < heap[p]!;
      const texto = sobe
        ? t(`${heap[i]} é menor que o pai ${heap[p]}: os dois trocam.`, `${heap[i]} is less than its parent ${heap[p]}: they swap.`)
        : t(`${heap[i]} não é menor que o pai ${heap[p]}: achou o lugar dele.`, `${heap[i]} is not less than its parent ${heap[p]}: it found its place.`);
      const pergunta = simNao(sobe, `O ${heap[i]} está embaixo do ${heap[p]}. Eles trocam?`, `${heap[i]} sits below ${heap[p]}. Do they swap?`);
      if (!sobe) {
        grava(texto, pergunta);
        break;
      }
      linhas.push(7, 8, 9);
      troca(i, p);
      i = p;
      grava(texto, pergunta);
      if (versao === "sobe-uma-vez") break;
    }
  }

  fase = "saindo";
  i = outro = undefined;
  linhas.push(3, 10);
  let avisou = false;
  for (;;) {
    linhas.push(11);
    if (!heap.length) break;
    const topo = heap[0]!;
    const menorDeVerdade = Math.min(...heap);
    saida.push(topo);
    const ultimo = heap.pop()!;
    linhas.push(12, 13, 14);
    const erro: boolean = topo !== menorDeVerdade && !avisou;
    avisou ||= erro;
    if (heap.length) {
      heap[0] = ultimo;
      linhas.push(15);
    }
    i = heap.length ? 0 : undefined;
    outro = undefined;
    grava(t(
      `Sai o topo, ${topo}.${erro ? ` Mas o menor era o ${menorDeVerdade}: o heap já estava quebrado.` : ""}${heap.length ? ` O último, ${ultimo}, sobe para o lugar dele.` : ""}`,
      `The top leaves: ${topo}.${erro ? ` But the smallest was ${menorDeVerdade}: the heap was already broken.` : ""}${heap.length ? ` The last one, ${ultimo}, takes its place.` : ""}`,
    ));
    if (!heap.length) continue;
    for (;;) {
      linhas.push(16);
      let c: number = 2 * i! + 1;
      if (c >= heap.length) break;
      linhas.push(17);
      if (versao !== "primeiro-filho") {
        linhas.push(18);
        if (c + 1 < heap.length && heap[c + 1]! < heap[c]!) {
          c++;
          linhas.push(19);
        }
      }
      outro = c;
      const desce = heap[i!]! > heap[c]!;
      const qual = versao === "primeiro-filho"
        ? t(`o filho da esquerda, ${heap[c]}`, `the left child, ${heap[c]}`)
        : t(`o menor filho, ${heap[c]}`, `the smaller child, ${heap[c]}`);
      const texto = desce
        ? t(`${heap[i!]} é maior que ${qual.pt}: trocam.`, `${heap[i!]} is bigger than ${qual.en}: they swap.`)
        : t(`${heap[i!]} não é maior que ${qual.pt}: para de descer.`, `${heap[i!]} is not bigger than ${qual.en}: it stops.`);
      const pergunta = simNao(desce, `O ${heap[i!]} vai ser comparado com o ${heap[c]}. Eles trocam?`, `${heap[i!]} is compared with ${heap[c]}. Do they swap?`);
      // Os números de linha mudam quando as duas linhas do menor filho são removidas.
      const base = versao === "primeiro-filho" ? 18 : 20;
      linhas.push(base);
      if (!desce) {
        linhas.push(base + 1);
        grava(texto, pergunta);
        break;
      }
      linhas.push(base + 2, base + 3);
      troca(i!, c);
      i = c;
      grava(texto, pergunta);
    }
  }
  i = outro = undefined;
  linhas.push(versao === "primeiro-filho" ? 22 : 24);
  const certaSaida = saida.every((v, k) => k === 0 || saida[k - 1]! <= v);
  grava(certaSaida
    ? t(`Saíram em ordem: ${saida.join(", ")}. Cada entrada e saída custou no máximo a altura da árvore.`, `They came out sorted: ${saida.join(", ")}. Each push and pop cost at most the height of the tree.`)
    : t(`Devolve ${saida.join(", ")}: fora de ordem, e nenhum erro apareceu.`, `It returns ${saida.join(", ")}: out of order, and no error showed up.`),
  { fim: certaSaida ? "terminou" : "falhou" });
  return passos;
}

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const n = lista[0]!.estado.nums.length;
  const pt = lang === "pt";
  /** Árvore completa: o nível dobra de casas, e cada nó fica no meio da sua faixa. */
  const posicao = (i: number): [number, number] => {
    const nivel = Math.floor(Math.log2(i + 1));
    return [((i + 1 - 2 ** nivel + 0.5) / 2 ** nivel) * 360, 22 + nivel * 50];
  };
  const alto = 22 + Math.floor(Math.log2(n)) * 50 + 22;
  let svg = "";
  for (let i = 1; i < n; i++) {
    const [a, b] = [posicao((i - 1) >> 1), posicao(i)];
    svg += `<path class="ar-fio" data-fio="${i}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`;
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = posicao(i);
    svg += `<g class="ar-no" data-i="${i}" transform="translate(${x} ${y})"><circle r="17"/><text y="4.5"></text></g>`;
  }
  const casas = (classe: string) => Array.from({ length: n }, (_, i) => `<span>${classe === "hp-lista" ? "<b></b><small>" + i + "</small>" : ""}</span>`).join("");
  return `<div class="pa hp" style="--n:${n}" translate="no">
  <p class="ar-titulo">${pt ? "Fila para entrar" : "Waiting to go in"} <span data-fila></span></p>
  <svg class="ar" viewBox="0 0 360 ${alto}" aria-hidden="true">${svg}</svg>
  <p class="ar-titulo">h</p>
  <div class="hp-lista">${casas("hp-lista")}</div>
  <p class="ar-titulo">out</p>
  <div class="ar-saida">${casas("ar-saida")}</div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const lista = lerNumeros(campos.nums ?? "", { maximo: MAXIMO });
  if ("erro" in lista) return lista;
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { nums: lista.nums, versao } };
}

const nums = [7, 3, 9, 1, 8, 2, 5];

export const heap: Peca<Estado, Entrada> = {
  id: "heap",
  cenarios: [
    { id: "achar", nome: t("Sete números", "Seven numbers"), entrada: { nums, versao: "certa" } },
    { id: "pior", nome: t("Chegam do maior ao menor", "Arrive biggest first"), entrada: { nums: [9, 8, 7, 6, 5, 4, 3], versao: "certa" } },
    { id: "sobe-uma-vez", nome: t("Subir só um nível", "Climb a single level"), entrada: { nums: [9, 8, 7, 6, 5, 4, 3], versao: "sobe-uma-vez" } },
    { id: "primeiro-filho", nome: t("Descer sem escolher o filho", "Sink without picking the child"), entrada: { nums: [1, 5, 2, 6, 7, 3, 9], versao: "primeiro-filho" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), versao: e.versao }),
  ler,
};
