/** Inverter uma lista ligada: três nomes andando e uma seta virando por volta. */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, lerNumeros, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "sem-guardar" | "devolve-head";
export interface Entrada { nums: number[]; versao: Versao }
export interface Estado {
  nums: number[];
  /** Para onde o `next` de cada nó aponta, pela posição. `null` é None. */
  next: (number | null)[];
  prev: number | null;
  head: number | null;
  nxt?: number | null;
  /** Posições da lista devolvida, no fim. */
  resposta?: number[];
}

export const MAXIMO = 7;

const certa = `def reverse(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev`;

export const codigos: Record<Versao, string> = {
  certa,
  "sem-guardar": `def reverse(head):
    prev = None
    while head:
        head.next = prev
        prev = head
        head = head.next
    return prev`,
  "devolve-head": certa.replace("return prev", "return head"),
};

export function passos({ nums, versao }: Entrada): Passo<Estado>[] {
  const next: (number | null)[] = nums.map((_, i) => (i + 1 < nums.length ? i + 1 : null));
  let prev: number | null = null;
  let head: number | null = 0;
  let nxt: number | null | undefined;
  let resposta: number[] | undefined;
  const guarda = versao !== "sem-guardar";
  const nome = (i: number | null | undefined) => (i === undefined ? "–" : i === null ? "None" : String(nums[i]));
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { nums, next: [...next], prev, head, nxt, resposta },
    variaveis: [
      ["prev", nome(prev)],
      ["head", nome(head)],
      ...(guarda ? [["nxt", nome(nxt)] as [string, string]] : []),
    ],
  }));

  passo([2], t(
    "Cada nó guarda um número e uma seta para o próximo. Inverter é virar cada seta, sem criar nós novos. `prev` começa em `None`.",
    "Each node holds a number and an arrow to the next one. Reversing means turning every arrow, without creating new nodes. `prev` starts as `None`.",
  ));

  while (head !== null) {
    const i: number = head;
    if (guarda) {
      nxt = next[i]!;
      passo([3, 4], t(
        nxt === null ? `O ${nums[i]} é o último: \`nxt\` fica \`None\`.` : `Antes de mexer na seta do ${nums[i]}, \`nxt\` guarda quem vem depois: o ${nums[nxt]}.`,
        nxt === null ? `${nums[i]} is the last one: \`nxt\` becomes \`None\`.` : `Before touching the arrow of ${nums[i]}, \`nxt\` saves who comes next: ${nums[nxt]}.`,
      ));
    }
    const resto = next[i]!;
    // As perguntas se alternam: a seta numa volta, o próximo `head` na outra.
    const sobreSeta = i % 2 === 0;
    const seta = {
      texto: t(`Para onde a seta do ${nums[i]} passa a apontar?`, `Where does the arrow of ${nums[i]} point now?`),
      opcoes: [
        { id: "none", texto: t("Para None", "To None") },
        { id: "prev", texto: t("Para o nó de trás", "To the node behind") },
        { id: "frente", texto: t("Para o nó da frente", "To the node ahead") },
      ],
      certa: prev === null ? "none" : "prev",
    };
    next[i] = prev;
    passo(guarda ? [5] : [3, 4], t(
      `A seta do ${nums[i]} vira e passa a apontar para ${prev === null ? "`None`" : `o ${nums[prev]}`}.${!guarda && resto !== null ? ` Ninguém mais aponta para o ${nums[resto]}: o resto da lista se perdeu.` : ""}`,
      `The arrow of ${nums[i]} turns and now points to ${prev === null ? "`None`" : nums[prev]}.${!guarda && resto !== null ? ` Nothing points to ${nums[resto]} any more: the rest of the list is lost.` : ""}`,
    ), sobreSeta || !guarda ? { pergunta: seta } : {});
    prev = i;
    head = guarda ? nxt! : next[i]!;
    const cabeca = {
      texto: t("Fim da volta. Onde o `head` vai parar?", "End of the round. Where does `head` land?"),
      opcoes: [
        { id: "frente", texto: t("No próximo nó, ainda não virado", "On the next node, not turned yet") },
        { id: "tras", texto: t("De volta no nó de trás", "Back on the node behind") },
        { id: "none", texto: t("Em None", "On None") },
      ],
      certa: head === null ? "none" : "frente",
    };
    passo(guarda ? [6, 7] : [5, 6], t(
      `\`prev\` anda para o ${nums[i]} e \`head\` vai para ${head === null ? "`None`" : `o ${nums[head]}`}.${!guarda ? " Mas `head.next` já é a seta virada: ele anda para trás." : ""}`,
      `\`prev\` moves to ${nums[i]} and \`head\` goes to ${head === null ? "`None`" : nums[head]}.${!guarda ? " But `head.next` is already the turned arrow: it walks backwards." : ""}`,
    ), !sobreSeta && guarda ? { pergunta: cabeca } : {});
  }

  resposta = [];
  for (let p: number | null = versao === "devolve-head" ? head : prev; p !== null; p = next[p]!) resposta.push(p);
  const certaResposta = resposta.length === nums.length;
  passo(versao === "sem-guardar" ? [3, 7] : [3, 8], certaResposta
    ? t(
      `Devolve \`prev\`, o novo começo: ${resposta.map((p) => nums[p]).join(", ")}. Uma passada e memória constante.`,
      `It returns \`prev\`, the new start: ${resposta.map((p) => nums[p]).join(", ")}. One pass and constant memory.`,
    )
    : versao === "devolve-head"
      ? t("As setas viraram, mas devolver `head` entrega `None`: o laço só para quando `head` é `None`.", "The arrows turned, but returning `head` hands back `None`: the loop only stops when `head` is `None`.")
      : t(`Devolve uma lista só com ${resposta.map((p) => nums[p]).join(", ")}. Os outros ${nums.length - resposta.length} nós sumiram.`, `It returns a list with only ${resposta.map((p) => nums[p]).join(", ")}. The other ${nums.length - resposta.length} nodes are gone.`),
  { fim: certaResposta ? "terminou" : "falhou" });
  return passos;
}

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { nums } = lista[0]!.estado;
  const nos = nums.map((v, i) => `${i ? `<i class="il-elo" data-elo="${i - 1}"></i>` : ""}<b class="il-no" data-i="${i}">${v}</b>`).join("");
  const marcas = ["prev", "head", "nxt"].map((m) => `<div class="il-linha" data-marca="${m}"><span>${m}</span></div>`).join("");
  return `<div class="il" style="--n:${nums.length}" translate="no">
  <div class="il-nos"><em class="il-nada" data-nada="0">None</em><i class="il-elo" data-ponta="0"></i>${nos}<i class="il-elo" data-ponta="1"></i><em class="il-nada" data-nada="1">None</em></div>
  <div class="il-marcas">${marcas}</div>
  <p class="il-resposta"><span>${lang === "pt" ? "Devolvido" : "Returned"}</span> <b data-resposta>–</b></p>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const lista = lerNumeros(campos.nums ?? "", { maximo: MAXIMO });
  if ("erro" in lista) return lista;
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { nums: lista.nums, versao } };
}

export const inverterLista: Peca<Estado, Entrada> = {
  id: "inverter-lista",
  cenarios: [
    { id: "achar", nome: t("Inverter cinco nós", "Reverse five nodes"), entrada: { nums: [1, 2, 3, 4, 5], versao: "certa" } },
    { id: "um", nome: t("Um nó só", "A single node"), entrada: { nums: [7], versao: "certa" } },
    { id: "sem-guardar", nome: t("Não guardar o próximo", "Do not save the next one"), entrada: { nums: [1, 2, 3, 4, 5], versao: "sem-guardar" } },
    { id: "devolve-head", nome: t("Devolver head", "Return head"), entrada: { nums: [1, 2, 3], versao: "devolve-head" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), versao: e.versao }),
  ler,
};
