/** Hash map por dentro: a conta que escolhe a gaveta, a colisão e a comparação que resolve a colisão. */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "so-tamanho" | "sem-comparar";
export interface Entrada { palavras: string[]; gavetas: number; versao: Versao }
export interface Estado {
  palavras: string[];
  gavetas: string[][];
  /** Palavra em análise. */
  atual?: number;
  /** A soma da conta e a gaveta escolhida. */
  soma?: number;
  gaveta?: number;
  /** Posição, dentro da gaveta, da palavra comparada agora. */
  comparando?: number;
  comparacoes: number;
  repetida?: string;
}

export const MAXIMO = 8;
export const LETRAS = 7;

const certa = `def first_repeated(words, table):
    for word in words:
        h = sum(map(ord, word))
        i = h % len(table)
        for saved in table[i]:
            if saved == word:
                return word
        table[i].append(word)
    return None`;

export const codigos: Record<Versao, string> = {
  certa,
  "so-tamanho": certa.replace("sum(map(ord, word))", "len(word)"),
  "sem-comparar": certa.replace("saved == word", "saved"),
};

export const conta = (palavra: string, versao: Versao) => (versao === "so-tamanho" ? palavra.length : [...palavra].reduce((s, c) => s + c.charCodeAt(0), 0));

export const primeiraRepetida = (palavras: string[]) => palavras.find((p, i) => palavras.indexOf(p) < i) ?? null;

export function passos({ palavras, gavetas: quantas, versao }: Entrada): Passo<Estado>[] {
  const gavetas: string[][] = Array.from({ length: quantas }, () => []);
  let atual: number | undefined;
  let soma: number | undefined;
  let gaveta: number | undefined;
  let comparando: number | undefined;
  let comparacoes = 0;
  let repetida: string | undefined;
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { palavras, gavetas: gavetas.map((g) => [...g]), atual, soma, gaveta, comparando, comparacoes, repetida },
    variaveis: [
      ["word", atual === undefined ? "–" : `'${palavras[atual]}'`],
      ["h", soma === undefined ? "–" : String(soma)],
      ["i", gaveta === undefined ? "–" : String(gaveta)],
      ["saved", comparando === undefined ? "–" : `'${gavetas[gaveta!]![comparando]}'`],
    ],
  }));

  passo([], t(
    `Procuramos a primeira palavra que se repete. \`table\` começa com ${quantas} ${quantas === 1 ? "gaveta vazia" : "gavetas vazias"}: é o que um \`set\` usa por dentro, bem simplificado.`,
    `We are looking for the first repeated word. \`table\` starts with ${quantas} empty ${quantas === 1 ? "drawer" : "drawers"}: a much simplified version of what a \`set\` uses inside.`,
  ));

  for (let p = 0; p < palavras.length; p++) {
    const word = palavras[p]!;
    atual = p;
    soma = gaveta = comparando = undefined;
    passo([2], t(`Chega "${word}". Já vimos essa palavra?`, `"${word}" arrives. Have we seen this word?`));

    soma = conta(word, versao);
    gaveta = soma % quantas;
    const dentro = gavetas[gaveta]!;
    const opcoes = Array.from({ length: quantas }, (_, i) => ({ id: String(i), texto: t(`Gaveta ${i}`, `Drawer ${i}`) }));
    passo([3, 4], versao === "so-tamanho"
      ? t(
        `A conta agora é só o tamanho: ${soma} letras, resto ${gaveta} na divisão por ${quantas}. Palavras do mesmo tamanho caem sempre juntas.`,
        `The sum is now just the length: ${soma} letters, remainder ${gaveta} when divided by ${quantas}. Words of the same length always land together.`,
      )
      : t(
        `Somando o código de cada letra dá ${soma}. O resto de ${soma} por ${quantas} é ${gaveta}: só essa gaveta precisa ser olhada.`,
        `Adding the code of each letter gives ${soma}. ${soma} modulo ${quantas} is ${gaveta}: only that drawer has to be checked.`,
      ),
    p < 3 && quantas > 1 && quantas <= 7
      ? {
        pergunta: {
          texto: t(`A soma de "${word}" é ${soma} e há ${quantas} gavetas. Em qual ela cai?`, `The sum of "${word}" is ${soma} and there are ${quantas} drawers. Which one does it go to?`),
          opcoes,
          certa: String(gaveta),
        },
      }
      : {});

    for (let c = 0; c < dentro.length; c++) {
      comparando = c;
      comparacoes++;
      const saved = dentro[c]!;
      const igual = saved === word;
      if (versao === "sem-comparar" || igual) {
        repetida = word;
        const certo = primeiraRepetida(palavras) === word;
        passo([5, 6, 7], igual
          ? t(
            `"${saved}" é igual a "${word}": é a repetida. Foram ${comparacoes} ${comparacoes === 1 ? "comparação" : "comparações"} no total.`,
            `"${saved}" equals "${word}": this is the repeat. ${comparacoes} ${comparacoes === 1 ? "comparison" : "comparisons"} in total.`,
          )
          : t(
            `A gaveta tem "${saved}", que não é "${word}". O código não compara as palavras e trata a colisão como repetição.`,
            `The drawer holds "${saved}", which is not "${word}". The code does not compare the words and treats the collision as a repeat.`,
          ), { fim: certo ? "achou" : "falhou" });
        return passos;
      }
      passo([5, 6], t(
        `"${saved}" está na mesma gaveta, mas é outra palavra. Isso é uma **colisão**, e comparar resolve.`,
        `"${saved}" is in the same drawer, but it is a different word. This is a **collision**, and comparing settles it.`,
      ));
    }

    comparando = undefined;
    dentro.push(word);
    passo([5, 8], t(
      `${dentro.length === 1 ? "A gaveta estava vazia" : "Nenhuma da gaveta é igual"}: "${word}" é nova e fica guardada na gaveta ${gaveta}.`,
      `${dentro.length === 1 ? "The drawer was empty" : "None in the drawer is equal"}: "${word}" is new and is stored in drawer ${gaveta}.`,
    ));
  }

  atual = soma = gaveta = undefined;
  const correto = primeiraRepetida(palavras);
  passo([2, 9], correto === null
    ? t(`Acabaram as palavras, sem repetição. Foram ${comparacoes} ${comparacoes === 1 ? "comparação" : "comparações"}.`, `No words left and no repeat. It took ${comparacoes} ${comparacoes === 1 ? "comparison" : "comparisons"}.`)
    : t(`Devolve \`None\`, mas "${correto}" se repete.`, `It returns \`None\`, but "${correto}" is repeated.`),
  { fim: correto === null ? "terminou" : "falhou" });
  return passos;
}

/** Palavras e gavetas só recebem a-z (`ler` e os cenários garantem). */
function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { palavras, gavetas } = lista[0]!.estado;
  const pt = lang === "pt";
  const fila = palavras.map((p, i) => `<span data-p="${i}">${p}</span>`).join("");
  const linhas = gavetas.map((_, i) => `<div class="hm-gaveta" data-g="${i}"><small>${i}</small><div></div></div>`).join("");
  return `<div class="hm">
  <div class="hm-fila" translate="no">${fila}</div>
  <div class="hm-conta" translate="no"><div data-letras></div><p data-resto></p></div>
  <p class="hm-titulo">${pt ? "Gavetas da tabela" : "Drawers of the table"}<span>${pt ? "comparações" : "comparisons"} <b data-comparacoes>0</b></span></p>
  <div class="hm-tabela" translate="no">${linhas}</div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const palavras = (campos.palavras ?? "").toLowerCase().split(/[\s,;]+/).filter(Boolean);
  if (palavras.length === 0) return { erro: t("Escreva pelo menos uma palavra.", "Write at least one word.") };
  const ruim = palavras.find((p) => !/^[a-z]+$/.test(p) || p.length > LETRAS);
  if (ruim !== undefined) return { erro: t(`"${ruim}" não serve. Use palavras de até ${LETRAS} letras, sem acento.`, `"${ruim}" does not work. Use words of up to ${LETRAS} unaccented letters.`) };
  if (palavras.length > MAXIMO) return { erro: t(`São ${palavras.length} palavras. Use até ${MAXIMO}.`, `That is ${palavras.length} words. Use up to ${MAXIMO}.`) };
  const gavetas = Number(campos.gavetas);
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { palavras, gavetas: Number.isInteger(gavetas) && gavetas >= 1 && gavetas <= 7 ? gavetas : 5, versao } };
}

const frutas = ["uva", "kiwi", "figo", "manga", "pera", "lima", "figo", "coco"];
const anagramas = ["amor", "roma", "ramo", "mora", "omar", "amor"];

export const hashMap: Peca<Estado, Entrada> = {
  id: "hash-map",
  cenarios: [
    { id: "achar", nome: t("Achar a repetida", "Find the repeat"), entrada: { palavras: frutas, gavetas: 5, versao: "certa" } },
    { id: "anagramas", nome: t("Anagramas colidem", "Anagrams collide"), entrada: { palavras: anagramas, gavetas: 5, versao: "certa" } },
    { id: "uma-gaveta", nome: t("Uma gaveta só", "A single drawer"), entrada: { palavras: frutas, gavetas: 1, versao: "certa" } },
    { id: "so-tamanho", nome: t("Conta ruim: só o tamanho", "Bad sum: length only"), entrada: { palavras: frutas, gavetas: 5, versao: "so-tamanho" } },
    { id: "sem-comparar", nome: t("Não comparar as palavras", "Skip comparing words"), entrada: { palavras: anagramas, gavetas: 5, versao: "sem-comparar" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ palavras: e.palavras.join(", "), gavetas: String(e.gavetas), versao: e.versao }),
  ler,
};
