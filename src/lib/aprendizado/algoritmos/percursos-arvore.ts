/** Os três percursos em profundidade: o mesmo passeio pela árvore, anotando em momentos diferentes. */
import type { Lang } from "../../../i18n/aprendizado";
import { desenharArvore, lerArvore, montarArvore } from "./arvore.ts";
import { gravador, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "em-ordem" | "pre-ordem" | "pos-ordem" | "sem-caso-base";
export interface Entrada { nums: number[]; versao: Versao }
export interface Estado {
  nums: number[];
  /** Nós com chamada aberta, do mais antigo ao atual. */
  pilha: number[];
  /** Nós já anotados em `out`, na ordem. */
  saida: number[];
  /** Nós cuja chamada já terminou. */
  prontos: number[];
}

const corpo = (linhas: string[]) => `def walk(node, out):\n    if node:\n${linhas.map((l) => `        ${l}\n`).join("")}    return out`;
const ESQ = "walk(node.left, out)";
const DIR = "walk(node.right, out)";
const ANOTA = "out.append(node.val)";

export const codigos: Record<Versao, string> = {
  "em-ordem": corpo([ESQ, ANOTA, DIR]),
  "pre-ordem": corpo([ANOTA, ESQ, DIR]),
  "pos-ordem": corpo([ESQ, DIR, ANOTA]),
  "sem-caso-base": `def walk(node, out):
    walk(node.left, out)
    out.append(node.val)
    walk(node.right, out)
    return out`,
};

const ORDEM = { "em-ordem": ["E", "V", "D"], "pre-ordem": ["V", "E", "D"], "pos-ordem": ["E", "D", "V"] } as const;

export function passos({ nums, versao }: Entrada): Passo<Estado>[] {
  const nos = montarArvore(nums);
  const pilha: number[] = [];
  const saida: number[] = [];
  const prontos: number[] = [];
  let linhas: number[] = [];
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { nums, pilha: [...pilha], saida: [...saida], prontos: [...prontos] },
    variaveis: [
      ["node", pilha.length ? String(nos[pilha.at(-1)!]!.val) : "–"],
      ["out", `[${saida.map((i) => nos[i]!.val).join(", ")}]`],
    ],
  }));
  /** Grava um passo com as linhas rodadas desde o anterior. */
  const grava = (texto: Texto, resto: Parameters<typeof passo>[2] = {}) => {
    passo(linhas, texto, resto);
    linhas = [];
  };

  grava(t(
    "Cada chamada de `walk` cuida de um nó e da árvore abaixo dele. Ela faz três coisas: descer à esquerda, anotar o nó e descer à direita.",
    "Each call to `walk` handles one node and the tree below it. It does three things: go down left, write the node down and go down right.",
  ));

  if (versao === "sem-caso-base") {
    let i = 0;
    while (i >= 0) {
      pilha.push(i);
      linhas.push(2);
      const e = nos[i]!.esq;
      grava(e >= 0
        ? t(`Do ${nos[i]!.val}, chama o filho da esquerda.`, `From ${nos[i]!.val}, call the left child.`)
        : t(`O ${nos[i]!.val} não tem filho à esquerda, mas o código chama mesmo assim.`, `${nos[i]!.val} has no left child, but the code calls anyway.`));
      i = e;
    }
    linhas.push(2);
    grava(t(
      "Agora `node` é `None`, e `node.left` quebra com `AttributeError`. O `if node` é o que faz a recursão parar.",
      "Now `node` is `None`, and `node.left` crashes with `AttributeError`. The `if node` is what stops the recursion.",
    ), { fim: "falhou" });
    return passos;
  }

  let perguntas = 0;
  const visitar = (i: number) => {
    linhas.push(2);
    if (i < 0) {
      linhas.push(6);
      return;
    }
    const v = nos[i]!.val;
    pilha.push(i);
    grava(t(`Entra no ${v}.`, `Enter ${v}.`));
    for (const [k, acao] of ORDEM[versao].entries()) {
      linhas.push(3 + k);
      if (acao === "E") visitar(nos[i]!.esq);
      else if (acao === "D") visitar(nos[i]!.dir);
      else {
        // Antes da segunda anotação em diante, a pessoa aponta o próximo valor.
        const faltam = nos.map((_, n) => n).filter((n) => !saida.includes(n));
        const opcoes = [...new Set([i, ...faltam.filter((n) => n !== i).slice(0, 2)])].sort((a, b) => nos[a]!.val - nos[b]!.val);
        const perguntar = opcoes.length > 1 && perguntas < 5;
        saida.push(i);
        if (perguntar) perguntas++;
        grava(
          versao === "em-ordem"
            ? t(`Tudo à esquerda do ${v} já foi anotado, então é a vez dele.`, `Everything left of ${v} is written down, so it is its turn.`)
            : versao === "pre-ordem"
              ? t(`Anota o ${v} assim que chega, antes dos filhos.`, `Write ${v} down on arrival, before its children.`)
              : t(`Os dois lados do ${v} terminaram, então ele é anotado por último.`, `Both sides of ${v} are done, so it is written down last.`),
          perguntar
            ? { pergunta: { texto: t("Qual é o próximo número a entrar em `out`?", "Which number goes into `out` next?"), opcoes: opcoes.map((n) => ({ id: String(n), texto: t(String(nos[n]!.val), String(nos[n]!.val)) })), certa: String(i) } }
            : {},
        );
      }
    }
    linhas.push(6);
    pilha.pop();
    prontos.push(i);
    grava(pilha.length
      ? t(`O ${v} terminou. A chamada volta para o ${nos[pilha.at(-1)!]!.val}.`, `${v} is done. The call returns to ${nos[pilha.at(-1)!]!.val}.`)
      : t(`A raiz terminou. Resultado: ${saida.map((n) => nos[n]!.val).join(", ")}.${versao === "em-ordem" ? " Numa árvore de busca, em ordem sai sempre crescente." : ""}`, `The root is done. Result: ${saida.map((n) => nos[n]!.val).join(", ")}.${versao === "em-ordem" ? " On a search tree, in order always comes out sorted." : ""}`),
    pilha.length ? {} : { fim: "terminou" });
  };
  visitar(0);
  return passos;
}

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const nos = montarArvore(lista[0]!.estado.nums);
  const vagas = nos.map(() => "<span></span>").join("");
  return `<div class="pa" style="--n:${nos.length}" translate="no">
  ${desenharArvore(nos)}
  <p class="ar-titulo">${lang === "pt" ? "Chamadas abertas" : "Open calls"} <span data-pilha></span></p>
  <p class="ar-titulo">out</p>
  <div class="ar-saida">${vagas}</div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const lista = lerArvore(campos.nums ?? "");
  if ("erro" in lista) return lista;
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "em-ordem";
  return { entrada: { nums: lista.nums, versao } };
}

const nums = [50, 30, 70, 20, 40, 60, 80];

export const percursosArvore: Peca<Estado, Entrada> = {
  id: "percursos-arvore",
  cenarios: [
    { id: "em-ordem", nome: t("Em ordem", "In order"), entrada: { nums, versao: "em-ordem" } },
    { id: "pre-ordem", nome: t("Pré-ordem", "Pre-order"), entrada: { nums, versao: "pre-ordem" } },
    { id: "pos-ordem", nome: t("Pós-ordem", "Post-order"), entrada: { nums, versao: "pos-ordem" } },
    { id: "sem-caso-base", nome: t("Tirar o if", "Remove the if"), entrada: { nums, versao: "sem-caso-base" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), versao: e.versao }),
  ler,
};
