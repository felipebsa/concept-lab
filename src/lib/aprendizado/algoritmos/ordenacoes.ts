/**
 * Três ordenações na mesma lista. Cada comparação vale um passo para as três, então dá para ver quem termina antes.
 * O código e a narração seguem uma delas, a escolhida em `foco`. O teste compara as linhas com o Python.
 */
import type { Lang } from "../../../i18n/aprendizado";
import type { Passo, Peca, Pergunta, Texto } from "./motor.ts";

export type Foco = "insercao" | "merge" | "quick" | "quick-meio" | "quick-erro";
export type Raia = "insercao" | "merge" | "quick";
export interface Entrada { nums: number[]; foco: Foco }

/** Uma parada da narração. `ordem` guarda índices da lista original, para números repetidos não se confundirem. */
interface Parada {
  ordem: number[];
  comparacoes: number;
  par?: [number, number];
  /** Posições em jogo: de `lo` até `hi`. */
  trecho: [number, number];
  pivo?: number;
  linhas: number[];
  texto: Texto;
  variaveis: [string, string][];
  pergunta?: Pergunta;
  falhou?: boolean;
}
export interface Corrida {
  /** A ordem depois de cada comparação. A posição 0 é a lista como chegou. */
  historia: number[][];
  /** Quem foi comparado para chegar em cada ordem. */
  pares: [number, number][];
  paradas: Parada[];
  /** Linhas que faltam até o `return` de fora. */
  resto: number[];
  /** Falso quando o código nunca termina. */
  terminou: boolean;
}
export interface Estado {
  nums: number[];
  foco: Foco;
  corridas: Record<Raia, Corrida>;
  comparacoes: number;
  parada?: Parada;
}

export const raias: Raia[] = ["insercao", "merge", "quick"];
export const raiaDe = (foco: Foco): Raia => (foco.startsWith("quick") ? "quick" : (foco as Raia));
export const MAXIMO = 10;
const MENOR = -99;
const MAIOR = 999;

const quick = `def quick_sort(nums, lo=0, hi=None):
    if hi is None:
        hi = len(nums) - 1
    if lo >= hi:
        return nums
    pivot, i = nums[hi], lo
    for j in range(lo, hi):
        if nums[j] < pivot:
            nums[i], nums[j] = nums[j], nums[i]
            i += 1
    nums[i], nums[hi] = nums[hi], nums[i]
    quick_sort(nums, lo, i - 1)
    quick_sort(nums, i + 1, hi)
    return nums`;

export const codigos: Record<Foco, string> = {
  insercao: `def insertion_sort(nums):
    for i in range(1, len(nums)):
        j = i
        while j > 0 and nums[j - 1] > nums[j]:
            nums[j - 1], nums[j] = nums[j], nums[j - 1]
            j -= 1
    return nums`,
  merge: `def merge_sort(nums):
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    a = merge_sort(nums[:mid])
    b = merge_sort(nums[mid:])
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]`,
  quick,
  "quick-meio": quick.replace("    pivot, i =", "    mid = (lo + hi) // 2\n    nums[mid], nums[hi] = nums[hi], nums[mid]\n    pivot, i ="),
  "quick-erro": quick.replace("lo, i - 1", "lo, i"),
};
export const funcoes: Record<Foco, string> = { insercao: "insertion_sort", merge: "merge_sort", quick: "quick_sort", "quick-meio": "quick_sort", "quick-erro": "quick_sort" };

/** Guarda a história de uma ordenação enquanto ela roda. */
function gravador(nums: readonly number[]) {
  const ordem = nums.map((_, i) => i);
  const c: Corrida = { historia: [[...ordem]], pares: [], paradas: [], resto: [], terminou: true };
  return {
    c,
    ordem,
    valor: (posicao: number) => nums[ordem[posicao]!]!,
    trocar(a: number, b: number) {
      [ordem[a], ordem[b]] = [ordem[b]!, ordem[a]!];
    },
    /** Linhas do Python que ainda não entraram em nenhuma parada. */
    linhas(...n: number[]) {
      c.resto.push(...n);
    },
    parar(p: Omit<Parada, "ordem" | "comparacoes" | "linhas">) {
      if (p.par) {
        c.pares.push(p.par);
        c.historia.push([...ordem]);
      }
      c.paradas.push({ ...p, ordem: [...ordem], comparacoes: c.pares.length, linhas: c.resto });
      c.resto = [];
    },
  };
}

/** Três números vizinhos como resposta, com a certa entre eles. */
function numeros(texto: Texto, certa: number, maximo: number): Pergunta {
  const de = Math.max(0, Math.min(certa - 1, maximo - 2));
  return { texto, certa: String(certa), opcoes: [de, de + 1, de + 2].filter((n) => n <= maximo).map((n) => ({ id: String(n), texto: { pt: String(n), en: String(n) } })) };
}

function insercao(nums: readonly number[]): Corrida {
  const g = gravador(nums);
  // A pergunta fica no número que mais vai andar.
  const passa = nums.map((n, i) => nums.slice(0, i).filter((m) => m > n).length);
  const maior = passa.indexOf(Math.max(...passa));
  for (let i = 1; i < nums.length; i++) {
    let j = i;
    const n = g.valor(j);
    g.linhas(2, 3, 4);
    for (;;) {
      const antes = g.valor(j - 1);
      const par: [number, number] = [g.ordem[j - 1]!, g.ordem[j]!];
      const anda = antes > n;
      const primeira = j === i;
      const variaveis: [string, string][] = [["i", String(i)], ["j", String(j)], ["nums[j-1]", String(antes)], ["nums[j]", String(n)]];
      if (anda) {
        g.trocar(j - 1, j);
        j--;
        g.linhas(5, 6, 4);
        const ponta = j === 0;
        g.parar({
          par, trecho: [0, i], variaveis,
          texto: {
            pt: `${antes} é maior que ${n}, então os dois trocam de lugar. ${ponta ? `O ${n} chegou à ponta e parou: \`j > 0\` já não vale.` : `O ${n} continua andando para o começo.`}`,
            en: `${antes} is greater than ${n}, so they swap. ${ponta ? `${n} reached the edge and stopped: \`j > 0\` no longer holds.` : `${n} keeps moving towards the start.`}`,
          },
          pergunta: primeira && i === maior && passa[i]! > 0
            ? numeros({ pt: `Chegou a vez do ${n}. Por quantos números ele vai passar até achar o lugar?`, en: `Now it is ${n}’s turn. How many numbers will it pass before it finds its place?` }, passa[i]!, i)
            : undefined,
        });
        if (ponta) break;
        // A última linha 4 foi só a conferência do `while`: ela pertence à próxima comparação.
        g.c.paradas.at(-1)!.linhas.pop();
        g.linhas(4);
      } else {
        g.parar({
          par, trecho: [0, i], variaveis,
          texto: {
            pt: `${antes} não é maior que ${n}, então o ${n} para aqui. ${j > 1 ? "Tudo antes dele já está em ordem: nem precisa olhar." : "O começo da lista está em ordem."}`,
            en: `${antes} is not greater than ${n}, so ${n} stops here. ${j > 1 ? "Everything before it is already sorted: no need to look." : "The start of the list is sorted."}`,
          },
        });
        break;
      }
    }
  }
  g.linhas(2, 7);
  return g.c;
}

function merge(nums: readonly number[]): Corrida {
  const g = gravador(nums);
  const lista = (ids: readonly number[]) => ids.map((i) => nums[i]).join(", ");
  function ordenar(lo: number, fim: number): number[] {
    g.linhas(2);
    if (fim - lo <= 1) {
      g.linhas(3);
      return g.ordem.slice(lo, fim);
    }
    const mid = lo + Math.floor((fim - lo) / 2);
    g.linhas(4, 5);
    const left = ordenar(lo, mid);
    g.linhas(6);
    const right = ordenar(mid, fim);
    g.linhas(7);
    const inteira = fim - lo === nums.length;
    const out: number[] = [];
    let [i, j] = [0, 0];
    const variaveis = (): [string, string][] => [
      ["a[i]", i < left.length ? String(nums[left[i]!]) : "–"], ["b[j]", j < right.length ? String(nums[right[j]!]) : "–"], ["i", String(i)], ["j", String(j)],
    ];
    const umCadaUm = left.length === 1 && right.length === 1;
    g.parar({
      trecho: [lo, fim - 1], variaveis: variaveis(),
      texto: umCadaUm
        ? { pt: `Dividiu até sobrar um de cada lado: ${lista(left)} e ${lista(right)}. Uma lista com um número já está em ordem, então agora é só juntar.`, en: `It split until one was left on each side: ${lista(left)} and ${lista(right)}. A list with one number is already sorted, so now it only has to merge.` }
        : { pt: `Hora de juntar dois pedaços que já estão em ordem: ${lista(left)} com ${lista(right)}.`, en: `Time to merge two pieces that are already sorted: ${lista(left)} with ${lista(right)}.` },
    });
    while (i < left.length && j < right.length) {
      const [a, b] = [left[i]!, right[j]!];
      const primeira = out.length === 0;
      const valores = variaveis();
      g.linhas(8, 9);
      const daEsquerda = nums[a]! <= nums[b]!;
      if (daEsquerda) {
        out.push(a);
        i++;
        g.linhas(10, 11);
      } else {
        out.push(b);
        j++;
        g.linhas(13, 14);
      }
      const acabou = i === left.length || j === right.length;
      if (acabou) g.linhas(8, 15);
      const sobra = [...left.slice(i), ...right.slice(j)];
      [...out, ...sobra].forEach((id, k) => (g.ordem[lo + k] = id));
      const [sai, fica] = daEsquerda ? [a, b] : [b, a];
      const empate = nums[a] === nums[b];
      g.parar({
        par: [a, b], trecho: [lo, fim - 1], variaveis: valores,
        texto: {
          pt: `${empate ? `Empate em ${nums[a]}: sai o da esquerda, que chegou antes.` : `${nums[sai]} é menor que ${nums[fica]}, então sai primeiro.`}${acabou ? ` Um dos pedaços acabou. ${sobra.length === 1 ? `O ${nums[fica]} entra` : `Os ${sobra.length} que sobraram entram`} no fim sem nenhuma comparação.` : ""}`,
          en: `${empate ? `A tie at ${nums[a]}: the left one goes first, because it came first.` : `${nums[sai]} is less than ${nums[fica]}, so it goes first.`}${acabou ? ` One of the pieces ran out. ${sobra.length === 1 ? `${nums[fica]} goes` : `The ${sobra.length} left over go`} to the end without a single comparison.` : ""}`,
        },
        pergunta: inteira && primeira && nums.length > 3
          ? {
              texto: { pt: `As duas metades estão em ordem. Quantos números é preciso olhar para achar o menor dos ${nums.length}?`, en: `Both halves are sorted. How many numbers do you have to look at to find the smallest of the ${nums.length}?` },
              opcoes: [...new Set([2, left.length, nums.length])].sort((x, y) => x - y).map((n) => ({ id: String(n), texto: { pt: String(n), en: String(n) } })),
              certa: "2",
            }
          : inteira && acabou && !primeira && sobra.length > 1
            ? {
                texto: { pt: "Depois desta comparação, um dos pedaços acaba. Quantas comparações os que sobraram ainda vão custar?", en: "After this comparison, one of the pieces runs out. How many more comparisons will the leftovers cost?" },
                opcoes: [{ id: "0", texto: { pt: "Nenhuma", en: "None" } }, { id: "1", texto: { pt: "Uma só", en: "Just one" } }, { id: "n", texto: { pt: "Uma para cada", en: "One for each" } }],
                certa: "0",
              }
            : undefined,
      });
    }
    return [...out, ...left.slice(i), ...right.slice(j)];
  }
  ordenar(0, nums.length);
  return g.c;
}

function quickSort(nums: readonly number[], versao: "quick" | "quick-meio" | "quick-erro"): Corrida {
  const g = gravador(nums);
  // A versão do meio tem duas linhas a mais antes do pivô.
  const mais = versao === "quick-meio" ? 2 : 0;
  let particoes = 0;
  /** Devolve falso quando a mesma chamada se repetiria para sempre. */
  function ordenar(lo: number, hi: number, deFora: boolean): boolean {
    g.linhas(2, ...(deFora ? [3] : []), 4);
    if (lo >= hi) {
      g.linhas(5);
      return true;
    }
    particoes++;
    const esta = particoes;
    const quantos = hi - lo + 1;
    if (mais) {
      g.trocar(Math.floor((lo + hi) / 2), hi);
      g.linhas(6, 7);
    }
    const pivo = g.ordem[hi]!;
    const p = nums[pivo]!;
    let i = lo;
    const variaveis = (j: number | undefined): [string, string][] => [["lo, hi", `${lo}, ${hi}`], ["pivot", String(p)], ["i", String(i)], ["j", j === undefined ? "–" : String(j)]];
    g.linhas(6 + mais);
    g.parar({
      trecho: [lo, hi], pivo, variaveis: variaveis(undefined),
      texto: {
        pt: `${esta === 1 ? "O quick escolhe um pivô" : `Agora o trecho da posição ${lo} à ${hi}. O pivô é`}${esta === 1 ? `: o ${p}, ${mais ? "que estava no meio e foi para o fim do trecho" : "o último do trecho"}` : ` o ${p}${mais ? ", que estava no meio" : ""}`}. Os menores vão para antes dele.`,
        en: `${esta === 1 ? "Quicksort picks a pivot" : `Now the part from position ${lo} to ${hi}. The pivot is`}${esta === 1 ? `: ${p}, ${mais ? "which was in the middle and moved to the end of the part" : "the last one in the part"}` : ` ${p}${mais ? ", which was in the middle" : ""}`}. The smaller ones go before it.`,
      },
    });
    for (let j = lo; j < hi; j++) {
      const id = g.ordem[j]!;
      const n = nums[id]!;
      const menor = n < p;
      const valores = variaveis(j);
      g.linhas(7 + mais, 8 + mais);
      const trocou = menor && i !== j;
      if (menor) {
        g.trocar(i, j);
        i++;
        g.linhas(9 + mais, 10 + mais);
      }
      const ultima = j === hi - 1;
      if (ultima) {
        g.trocar(i, hi);
        g.linhas(7 + mais, 11 + mais);
      }
      const [antes, depois] = [i - lo, hi - i];
      g.parar({
        par: [id, pivo], trecho: [lo, hi], pivo, variaveis: valores,
        texto: {
          pt: `${menor ? `${n} é menor que ${p}, então ${trocou ? "troca de lugar e vai" : "já está"} para o lado de antes.` : `${n} não é menor que ${p}, então fica para depois.`}${ultima ? ` Fim do trecho: o ${p} entra na posição ${i}, com ${antes} antes e ${depois} depois. Dali ele não sai mais.` : ""}`.replace("já está para o lado", "já está no lado"),
          en: `${menor ? `${n} is less than ${p}, so it ${trocou ? "swaps and goes to" : "is already on"} the before side.` : `${n} is not less than ${p}, so it stays for later.`}${ultima ? ` End of the part: ${p} goes to position ${i}, with ${antes} before and ${depois} after. It never moves again.` : ""}`,
        },
        pergunta: ultima && esta <= 2 && quantos > 3
          ? numeros({ pt: `Falta comparar só o ${n}. Quantos números vão ficar antes do pivô ${p}, neste trecho?`, en: `Only ${n} is left to compare. How many numbers will end up before the pivot ${p}, in this part?` }, antes, quantos - 1)
          : undefined,
      });
    }
    g.linhas(12 + mais);
    if (versao === "quick-erro") {
      if (i === hi) {
        const chamada = `quick_sort(nums, ${lo}, ${hi})`;
        g.linhas(2, 4, 6);
        g.parar({
          trecho: [lo, hi], pivo: g.ordem[hi]!, falhou: true, variaveis: variaveis(undefined),
          texto: {
            pt: `\`${chamada}\` acabou de chamar \`${chamada}\`: o mesmo trecho, com o mesmo pivô. Ela vai se chamar para sempre, até o Python parar com \`RecursionError\`. O \`- 1\` existe para o pivô sair da conta.`,
            en: `\`${chamada}\` just called \`${chamada}\`: the same part, with the same pivot. It will call itself forever, until Python stops it with \`RecursionError\`. The \`- 1\` is there to take the pivot out.`,
          },
          pergunta: {
            texto: { pt: `O ${p} ficou na posição ${i}, e o código chama \`quick_sort(nums, lo, i)\` sem o \`- 1\`. O que acontece?`, en: `${p} ended up at position ${i}, and the code calls \`quick_sort(nums, lo, i)\` without the \`- 1\`. What happens?` },
            opcoes: [
              { id: "um", texto: { pt: "Compara um número à toa e segue", en: "It wastes one comparison and moves on" } },
              { id: "sempre", texto: { pt: "Repete o mesmo trecho para sempre", en: "It repeats the same part forever" } },
              { id: "erra", texto: { pt: "Termina com a ordem errada", en: "It ends in the wrong order" } },
            ],
            certa: "sempre",
          },
        });
        g.c.terminou = false;
        return false;
      }
      if (!ordenar(lo, i, false)) return false;
    } else ordenar(lo, i - 1, false);
    g.linhas(13 + mais);
    if (!ordenar(i + 1, hi, false)) return false;
    g.linhas(14 + mais);
    return true;
  }
  ordenar(0, nums.length - 1, true);
  return g.c;
}

export function correr(nums: readonly number[], foco: Foco): Record<Raia, Corrida> {
  return { insercao: insercao(nums), merge: merge(nums), quick: quickSort(nums, raiaDe(foco) === "quick" ? (foco as "quick") : "quick") };
}

const nomes: Record<Raia, Texto> = {
  insercao: { pt: "Inserção", en: "Insertion" },
  merge: { pt: "Merge", en: "Merge" },
  quick: { pt: "Quick", en: "Quick" },
};

const total = (c: Corrida) => c.pares.length;

function conclusao(corridas: Record<Raia, Corrida>, n: number): Texto {
  const ordem = [...raias].sort((a, b) => total(corridas[a]) - total(corridas[b]));
  const menor = total(corridas[ordem[0]!]);
  const campeas = ordem.filter((r) => total(corridas[r]) === menor);
  const contas = (l: Lang) => ordem.map((r) => `${nomes[r][l].toLowerCase()} ${total(corridas[r])}`).join(", ");
  const todos = (n * (n - 1)) / 2;
  const motivo: Texto =
    n > 3 && total(corridas.quick) === todos
      ? { pt: ` O quick comparou todos com todos: cada pivô caiu em uma ponta, então só ele saiu da disputa.`, en: ` Quicksort compared everyone with everyone: each pivot landed at one end, so only the pivot left the game.` }
      : n > 3 && total(corridas.insercao) === todos
        ? { pt: ` A inserção comparou todos com todos: cada número teve de andar até o começo.`, en: ` Insertion compared everyone with everyone: each number had to walk to the start.` }
        : campeas.length > 1
          ? { pt: " Com uma lista tão pequena, a diferença quase some.", en: " With such a small list, the difference almost disappears." }
          : campeas[0] === "insercao"
            ? { pt: " A inserção ganha quando quase tudo está em ordem: a maioria compara uma vez e para.", en: " Insertion wins when almost everything is in order: most numbers compare once and stop." }
            : campeas[0] === "merge"
              ? { pt: " O merge divide sempre ao meio, então nunca tem um dia muito ruim.", en: " Merge always splits in half, so it never has a really bad day." }
              : { pt: " O quick teve sorte com os pivôs: eles dividiram a lista perto do meio.", en: " Quicksort was lucky with its pivots: they split the list near the middle." };
  return { pt: `As três listas estão em ordem. Comparações: ${contas("pt")}.${motivo.pt}`, en: `All three lists are sorted. Comparisons: ${contas("en")}.${motivo.en}` };
}

export function passos({ nums, foco }: Entrada): Passo<Estado>[] {
  const corridas = correr(nums, foco);
  const corrida = corridas[raiaDe(foco)];
  const base = { nums, foco, corridas };
  const valores = (p: Pick<Parada, "variaveis"> | undefined, c: number): [string, string][] => [...(p?.variaveis ?? []), [`comp.`, String(c)]];
  const vazias = (corrida.paradas[0]?.variaveis ?? [["i", ""], ["j", ""], ["nums[j-1]", ""], ["nums[j]", ""]]).map(([n]): [string, string] => [n, "–"]);
  const nome = nomes[raiaDe(foco)];
  const saida: Passo<Estado>[] = [
    {
      estado: { ...base, comparacoes: 0 },
      linhas: [],
      texto: {
        pt: `A mesma lista, três jeitos de ordenar. Cada fio é um número (quanto maior, mais grosso), e cada comparação anda uma casa para a direita. O código ao lado segue a raia ${nome.pt}. Quem você acha que termina primeiro?`,
        en: `The same list, three ways to sort it. Each thread is a number (the bigger, the thicker), and each comparison moves one step to the right. The code follows the ${nome.en} lane. Who do you think finishes first?`,
      },
      variaveis: valores({ variaveis: vazias }, 0),
    },
    ...corrida.paradas.map((p): Passo<Estado> => ({
      estado: { ...base, comparacoes: p.comparacoes, parada: p },
      linhas: p.linhas,
      texto: p.texto,
      variaveis: valores(p, p.comparacoes),
      pergunta: p.pergunta,
      ...(p.falhou ? { fim: "falhou" as const } : {}),
    })),
  ];
  if (!corrida.terminou) return saida;
  saida.push({
    estado: { ...base, comparacoes: Math.max(...raias.map((r) => total(corridas[r]))) },
    linhas: corrida.resto,
    texto: nums.length === 1 ? { pt: "Com um número só, a lista já está em ordem. Ninguém comparou nada.", en: "With a single number, the list is already sorted. Nobody compared anything." } : conclusao(corridas, nums.length),
    variaveis: valores({ variaveis: vazias }, total(corrida)),
    fim: "terminou",
  });
  return saida;
}

/** O caminho de cada número, em casas: x é a comparação, y é a posição na lista. */
export function fios(c: Corrida): string[] {
  return c.historia[0]!.map((id) => {
    const y = c.historia.map((ordem) => ordem.indexOf(id) + 0.5);
    let d = `M0 ${y[0]}`;
    for (let x = 1; x < y.length; x++) d += y[x] === y[x - 1] ? `H${x}` : `C${x - 0.5} ${y[x - 1]} ${x - 0.5} ${y[x]} ${x} ${y[x]}`;
    return d;
  });
}

/** Do menor (0) ao maior (1): dá o tom do fio. */
export const tons = (nums: readonly number[]) => {
  const unicos = [...new Set(nums)].sort((a, b) => a - b);
  return nums.map((n) => unicos.indexOf(n) / Math.max(1, unicos.length - 1));
};

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { nums, corridas, foco } = lista[0]!.estado;
  const casas = Math.max(1, ...raias.map((r) => total(corridas[r])));
  const tom = tons(nums);
  const raia = (r: Raia) => {
    const c = corridas[r];
    const nos = c.pares.map(([a, b], x) => {
      const antes = c.historia[x]!;
      return `<path class="od-no" d="M${x + 0.12} ${antes.indexOf(a) + 0.5}V${antes.indexOf(b) + 0.5}"/>`;
    }).join("");
    const linhas = fios(c).map((d, id) => `<path d="${d}" style="--tom:${tom[id]!.toFixed(3)}"/>`).join("");
    const comeco = nums.map((n) => `<span>${n}</span>`).join("");
    const fichas = nums.map((n, id) => `<b data-id="${id}" style="--y:${id}">${n}</b>`).join("");
    return `<div class="od-raia${r === raiaDe(foco) ? " foco" : ""}" data-raia="${r}">
  <p class="od-nome"><strong>${nomes[r][lang]}</strong> <span data-conta></span></p>
  <div class="od-pista"><div class="od-comeco">${comeco}</div><div class="od-tear">
    <svg viewBox="0 0 ${casas} ${nums.length}" preserveAspectRatio="none">${nos}${linhas}</svg>
    <div class="od-corte"><div class="od-tampa"><i class="vidro"></i></div></div>
    <div class="od-fichas">${fichas}</div>
  </div></div>
</div>`;
  };
  return `<div class="od" style="--n:${nums.length};--casas:${casas}">${raias.map(raia).join("")}</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const partes = (campos.nums ?? "").split(/[\s,;]+/).filter(Boolean);
  if (partes.length === 0) return { erro: { pt: "Escreva pelo menos um número na lista.", en: "Write at least one number in the list." } };
  const ruim = partes.find((s) => !/^[-+]?\d+$/.test(s) || Number(s) < MENOR || Number(s) > MAIOR);
  if (ruim !== undefined) return { erro: { pt: `"${ruim}" não serve. Use números inteiros de ${MENOR} a ${MAIOR}.`, en: `"${ruim}" does not work. Use whole numbers from ${MENOR} to ${MAIOR}.` } };
  if (partes.length > MAXIMO) return { erro: { pt: `São ${partes.length} números. Use até ${MAXIMO}, para os fios caberem no desenho.`, en: `That is ${partes.length} numbers. Use up to ${MAXIMO}, so the threads fit in the drawing.` } };
  const foco = campos.foco && campos.foco in codigos ? (campos.foco as Foco) : "merge";
  return { entrada: { nums: partes.map(Number), foco } };
}

const emOrdem = [8, 12, 17, 29, 41, 52, 66, 90];

export const ordenacoes: Peca<Estado, Entrada> = {
  id: "ordenacoes",
  cenarios: [
    { id: "embaralhada", nome: { pt: "Lista embaralhada", en: "Shuffled list" }, entrada: { nums: [52, 90, 17, 66, 8, 29, 12, 41], foco: "merge" } },
    { id: "quase", nome: { pt: "Quase em ordem", en: "Almost sorted" }, entrada: { nums: [8, 12, 29, 17, 41, 52, 90, 66], foco: "insercao" } },
    { id: "em-ordem", nome: { pt: "O pior dia do quick", en: "Quicksort’s worst day" }, entrada: { nums: emOrdem, foco: "quick" } },
    { id: "meio", nome: { pt: "Trocar o pivô", en: "Change the pivot" }, entrada: { nums: emOrdem, foco: "quick-meio" } },
    { id: "sem-menos-um", nome: { pt: "Tirar o - 1", en: "Drop the - 1" }, entrada: { nums: [52, 17, 8, 66, 29, 41, 12, 90], foco: "quick-erro" } },
  ],
  passos,
  codigos,
  versao: (e) => e.foco,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), foco: e.foco }),
  ler,
};
