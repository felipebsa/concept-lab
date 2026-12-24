/**
 * Soma de prefixo: contar os trechos seguidos que somam k. O desenho é o total acumulado em colunas:
 * um trecho soma k quando existe, antes, uma coluna exatamente k abaixo da atual.
 */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, inteiro, lerNumeros, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "sem-zero" | "anota-antes";
export interface Entrada { nums: number[]; k: number; versao: Versao }
export interface Estado {
  nums: number[];
  k: number;
  /** Total antes do primeiro número e depois de cada número já somado. */
  totais: number[];
  /** Posições de `totais` que fecham um trecho com o total atual. */
  pares: number[];
  seen: [total: number, vezes: number][];
  found: number;
  /** Trechos já contados, pelas posições do primeiro e do último número. */
  trechos: [number, number][];
}

export const MAXIMO = 10;

const certa = `def count_subarrays(nums, k):
    seen = {0: 1}
    total = found = 0
    for x in nums:
        total += x
        found += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return found`;

export const codigos: Record<Versao, string> = {
  certa,
  "sem-zero": certa.replace("seen = {0: 1}", "seen = {}"),
  "anota-antes": certa.replace(
    "        found += seen.get(total - k, 0)\n        seen[total] = seen.get(total, 0) + 1",
    "        seen[total] = seen.get(total, 0) + 1\n        found += seen.get(total - k, 0)",
  ),
};

/** A resposta por força bruta. */
export function contaTrechos(nums: number[], k: number) {
  let n = 0;
  for (let i = 0; i < nums.length; i++) {
    let soma = 0;
    for (let j = i; j < nums.length; j++) if ((soma += nums[j]!) === k) n++;
  }
  return n;
}

const opcoes = [
  { id: "0", texto: t("Nenhum", "None") },
  { id: "1", texto: t("Um", "One") },
  { id: "2", texto: t("Dois ou mais", "Two or more") },
];

export function passos({ nums, k, versao }: Entrada): Passo<Estado>[] {
  const totais = [0];
  const seen = new Map<number, number>(versao === "sem-zero" ? [] : [[0, 1]]);
  // Onde cada total anotado apareceu, para desenhar os trechos.
  const onde = new Map<number, number[]>(versao === "sem-zero" ? [] : [[0, [0]]]);
  let pares: number[] = [];
  let found = 0;
  let x: number | undefined;
  const trechos: [number, number][] = [];
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { nums, k, totais: [...totais], pares: [...pares], seen: [...seen], found, trechos: [...trechos] },
    variaveis: [
      ["x", x === undefined ? "–" : String(x)],
      ["total", String(totais.at(-1))],
      ["total - k", String(totais.at(-1)! - k)],
      ["found", String(found)],
    ],
  }));

  passo([2, 3], versao === "sem-zero"
    ? t(`Queremos contar os trechos seguidos que somam ${k}. Este código começa com \`seen\` vazio.`, `We want to count the contiguous stretches that add up to ${k}. This code starts with \`seen\` empty.`)
    : t(
      `Queremos contar os trechos seguidos que somam ${k}. \`seen\` anota quantas vezes cada total acumulado já apareceu. Antes do primeiro número, o total 0 apareceu uma vez.`,
      `We want to count the contiguous stretches that add up to ${k}. \`seen\` records how many times each running total has appeared. Before the first number, the total 0 has appeared once.`,
    ));

  let perguntouZero = false;
  nums.forEach((valor, j) => {
    x = valor;
    const total = totais.at(-1)! + valor;
    totais.push(total);
    pares = [];
    passo([4, 5], t(`Soma o ${valor}: o total acumulado vai para ${total}.`, `Add ${valor}: the running total becomes ${total}.`));

    const anotar = () => {
      seen.set(total, (seen.get(total) ?? 0) + 1);
      onde.set(total, [...(onde.get(total) ?? []), j + 1]);
    };
    if (versao === "anota-antes") anotar();
    const falta = total - k;
    pares = [...(onde.get(falta) ?? [])];
    const quantos = pares.length;
    found += quantos;
    for (const i of pares) trechos.push([i, j]);
    if (versao !== "anota-antes") anotar();

    const perguntar = quantos > 0 || !perguntouZero;
    perguntouZero ||= quantos === 0;
    // Trecho de `i` a `j` vazio: só acontece quando o código anota antes de olhar.
    const vazio = pares.includes(j + 1);
    passo([6, 7], vazio
      ? t(
        `Como o total ${total} foi anotado antes da consulta, ele encontra a si mesmo e conta um trecho **vazio**.`,
        `The total ${total} was recorded before the lookup, so it finds itself and counts an **empty** stretch.`,
      )
      : quantos === 0
        ? t(
          `Para um trecho terminar aqui e somar ${k}, o total antes dele teria de ser ${falta}. Esse total nunca apareceu.`,
          `For a stretch to end here and add up to ${k}, the total before it would have to be ${falta}. That total never appeared.`,
        )
        : t(
          `O total ${falta} já apareceu ${quantos === 1 ? "uma vez" : `${quantos} vezes`}. O que veio depois ${quantos === 1 ? "dele" : "de cada uma"} soma ${total} - ${falta < 0 ? `(${falta})` : falta} = ${k}.`,
          `The total ${falta} has appeared ${quantos === 1 ? "once" : `${quantos} times`}. What came after ${quantos === 1 ? "it" : "each one"} adds up to ${total} - ${falta < 0 ? `(${falta})` : falta} = ${k}.`,
        ),
    perguntar
      ? {
        pergunta: {
          texto: t(`O total é ${total} e k é ${k}. Quantos trechos terminando aqui o código conta?`, `The total is ${total} and k is ${k}. How many stretches ending here does the code count?`),
          opcoes,
          certa: String(Math.min(2, quantos)),
        },
      }
      : {});
  });

  pares = [];
  const correto = contaTrechos(nums, k);
  const acertou = found === correto;
  passo([4, 8], acertou
    ? t(
      `Devolve ${found}, passando pela lista uma vez só.`,
      `It returns ${found}, going through the list only once.`,
    )
    : t(`Devolve ${found}, mas a resposta certa é ${correto}. Nenhum erro apareceu.`, `It returns ${found}, but the right answer is ${correto}. No error showed up.`),
  { fim: acertou ? "terminou" : "falhou" });
  return passos;
}

/** Posição vertical de cada total, de 0 (embaixo) a 1, com o zero e os totais procurados dentro da escala. */
export function escala(nums: number[], k: number) {
  const totais = nums.reduce((a, n) => [...a, a.at(-1)! + n], [0]);
  const todos = [0, ...totais, ...totais.map((v) => v - k)];
  const menor = Math.min(...todos);
  const vao = Math.max(...todos) - menor || 1;
  return (v: number) => (v - menor) / vao;
}

export const LINHAS = 6;

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { nums, k } = lista[0]!.estado;
  const pt = lang === "pt";
  const numeros = nums.map((v, i) => `<b data-n="${i}">${v}</b>`).join("");
  const colunas = Array.from({ length: nums.length + 1 }, (_, i) => `<div class="sp-col" data-i="${i}"><i></i><span></span></div>`).join("");
  const linhas = Array.from({ length: LINHAS }, () => `<div class="sp-trecho"><span></span></div>`).join("");
  return `<div class="sp" style="--n:${nums.length + 1}">
  <p class="sp-titulo">${pt ? "Lista" : "List"} <span class="sp-k">k = ${k}</span></p>
  <div class="sp-nums"><span></span>${numeros}</div>
  <p class="sp-titulo">${pt ? "Total acumulado" : "Running total"}</p>
  <div class="sp-grafico">${colunas}<div class="sp-zero"></div><div class="sp-busca" hidden><span></span></div></div>
  <p class="sp-seen" translate="no">seen <span data-seen></span></p>
  <p class="sp-titulo">${pt ? "Trechos contados" : "Stretches counted"} <b data-found>0</b></p>
  <div class="sp-trechos">${linhas}</div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const lista = lerNumeros(campos.nums ?? "", { maximo: MAXIMO, menor: -20, maior: 20 });
  if ("erro" in lista) return lista;
  const k = (campos.k ?? "").trim();
  if (!inteiro(k, -99, 99)) return { erro: t("k precisa ser um número inteiro de -99 a 99.", "k must be a whole number from -99 to 99.") };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { nums: lista.nums, k: Number(k), versao } };
}

const lista = [3, 4, -7, 1, 3, 3, 1, -4];

export const somaDePrefixo: Peca<Estado, Entrada> = {
  id: "soma-de-prefixo",
  cenarios: [
    { id: "achar", nome: t("Trechos que somam 7", "Stretches that add up to 7"), entrada: { nums: lista, k: 7, versao: "certa" } },
    { id: "zeros", nome: t("Somar zero", "Add up to zero"), entrada: { nums: [2, -2, 2, -2, 2], k: 0, versao: "certa" } },
    { id: "ausente", nome: t("Nenhum trecho", "No stretch at all"), entrada: { nums: [5, 2, 6, 1, 4], k: 10, versao: "certa" } },
    { id: "sem-zero", nome: t("Começar com seen vazio", "Start with seen empty"), entrada: { nums: lista, k: 7, versao: "sem-zero" } },
    { id: "anota-antes", nome: t("Anotar antes de olhar", "Record before looking"), entrada: { nums: [2, -2, 2, -2, 2], k: 0, versao: "anota-antes" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), k: String(e.k), versao: e.versao }),
  ler,
};
