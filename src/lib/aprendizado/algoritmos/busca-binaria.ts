/** Busca binária: passos, cenários e desenho. O teste compara estes passos com o Python rodando de verdade. */
import type { Lang } from "../../../i18n/aprendizado";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "sem-igual" | "sem-mais-um";
export interface Entrada { nums: number[]; alvo: number; versao: Versao }
export interface Faixa { left: number; right: number; mid?: number }
export interface Estado {
  nums: number[];
  alvo: number;
  left: number;
  right: number;
  mid?: number;
  achou?: number;
  /** Uma faixa por volta do laço. A última é a atual. */
  faixas: Faixa[];
}

export const MAXIMO = 15;
const MENOR = -99;
const MAIOR = 999;

const certa = `def binary_search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`;

export const codigos: Record<Versao, string> = {
  certa,
  "sem-igual": certa.replace("left <= right", "left < right"),
  "sem-mais-um": certa.replace("left = mid + 1", "left = mid"),
};

export const emOrdem = (nums: readonly number[]) => nums.every((n, i) => i === 0 || nums[i - 1]! <= n);

const opcoes = [
  { id: "esquerda", texto: { pt: "Sai a parte da esquerda", en: "The left part goes" } },
  { id: "direita", texto: { pt: "Sai a parte da direita", en: "The right part goes" } },
  { id: "achou", texto: { pt: "Achou, para aqui", en: "Found it, stop here" } },
];

const sobram = (n: number): Texto =>
  n <= 0 ? { pt: "Não sobrou ninguém.", en: "Nobody is left." }
  : n === 1 ? { pt: "Sobrou 1 candidato.", en: "1 candidate left." }
  : { pt: `Sobraram ${n} candidatos.`, en: `${n} candidates left.` };

const junta = (...partes: Texto[]): Texto => ({ pt: partes.map((p) => p.pt).join(" "), en: partes.map((p) => p.en).join(" ") });
const olhadas = (n: number): Texto => ({ pt: n === 1 ? "1 número" : `${n} números`, en: n === 1 ? "1 number" : `${n} numbers` });

export function passos({ nums, alvo, versao }: Entrada): Passo<Estado>[] {
  const saida: Passo<Estado>[] = [];
  const ordenada = emOrdem(nums);
  const onde = nums.indexOf(alvo);
  let left = 0;
  let right = nums.length - 1;
  let mid: number | undefined;
  let achou: number | undefined;
  const faixas: Faixa[] = [{ left, right }];

  const passo = (linhas: number[], texto: Texto, resto: Partial<Passo<Estado>> = {}) =>
    saida.push({
      estado: { nums, alvo, left, right, mid, achou, faixas: faixas.map((f) => ({ ...f })) },
      linhas,
      texto,
      variaveis: [
        ["left", String(left)],
        ["right", String(right)],
        ["mid", mid === undefined ? "–" : String(mid)],
        ["nums[mid]", mid === undefined ? "–" : String(nums[mid])],
        ["target", String(alvo)],
      ],
      ...resto,
    });

  passo([2], {
    pt: `Procuramos o ${alvo}. No começo, ${nums.length === 1 ? "só há 1 candidato" : `os ${nums.length} números são candidatos`}: \`left\` marca o primeiro e \`right\` marca o último.`,
    en: `We are looking for ${alvo}. At the start, ${nums.length === 1 ? "there is only 1 candidate" : `all ${nums.length} numbers are candidates`}: \`left\` marks the first and \`right\` marks the last.`,
  });

  while (versao === "sem-igual" ? left < right : left <= right) {
    mid = Math.floor((left + right) / 2);
    faixas.at(-1)!.mid = mid;
    const valor = nums[mid]!;
    passo([3, 4], {
      pt: `A busca olha só o meio dos candidatos: posição ${mid}, que guarda o ${valor}.`,
      en: `The search only looks at the middle of the candidates: position ${mid}, which holds ${valor}.`,
    });

    const pergunta = (resposta: string) => ({
      texto: {
        pt: `O alvo é ${alvo} e o meio vale ${valor}. O que acontece agora?`,
        en: `The target is ${alvo} and the middle is ${valor}. What happens now?`,
      },
      opcoes,
      certa: resposta,
    });

    if (valor === alvo) {
      achou = mid;
      const vistos = faixas.length;
      const emFila = onde + 1;
      passo([5, 6], {
        pt: `Achou o ${alvo} na posição ${mid}, olhando ${olhadas(vistos).pt}. ${emFila > vistos ? `Um por um, desde o começo, seriam ${emFila}.` : emFila < vistos ? `Um por um, desde o começo, ${emFila === 1 ? "bastaria 1" : `bastariam ${emFila}`}: o alvo estava bem no início.` : "Um por um, desde o começo, daria o mesmo."}`,
        en: `Found ${alvo} at position ${mid} after looking at ${olhadas(vistos).en}. ${emFila > vistos ? `One by one from the start, it would take ${emFila}.` : emFila < vistos ? `One by one from the start, ${emFila} would be enough: the target was right at the beginning.` : "One by one from the start, it would take the same."}`,
      }, { pergunta: pergunta("achou"), fim: "achou" });
      return saida;
    }

    const sobe = valor < alvo;
    const antes = { left, right };
    if (sobe) left = versao === "sem-mais-um" ? mid : mid + 1;
    else right = mid - 1;
    const parado = left === antes.left && right === antes.right;
    if (!parado && left <= right) faixas.push({ left, right });
    const perdeu = onde >= antes.left && onde <= antes.right && (onde < left || onde > right);

    const motivo: Texto = !ordenada
      ? {
          pt: `${valor} é ${sobe ? "menor" : "maior"} que ${alvo}, então sai a parte da ${sobe ? "esquerda" : "direita"}. A busca supõe que a lista está em ordem, e esta não está.${perdeu ? ` O ${alvo} estava ali.` : ""}`,
          en: `${valor} is ${sobe ? "less" : "greater"} than ${alvo}, so the ${sobe ? "left" : "right"} part goes. The search assumes the list is sorted, and this one is not.${perdeu ? ` ${alvo} was in there.` : ""}`,
        }
      : versao === "sem-mais-um" && sobe
        ? {
            pt: `${valor} é menor que ${alvo}, então sai o que está à esquerda. Mas \`left = mid\` deixa o próprio ${valor} na disputa, mesmo já tendo sido olhado.`,
            en: `${valor} is less than ${alvo}, so what is on its left goes. But \`left = mid\` keeps ${valor} itself in play, even though we already looked at it.`,
          }
        : {
            pt: `${valor} é ${sobe ? "menor" : "maior"} que ${alvo}. Como a lista está em ordem, nada à ${sobe ? "esquerda" : "direita"} dele pode ser o alvo.`,
            en: `${valor} is ${sobe ? "less" : "greater"} than ${alvo}. Because the list is sorted, nothing to its ${sobe ? "left" : "right"} can be the target.`,
          };
    passo([5, 7, sobe ? 8 : 10], junta(motivo, sobram(right - left + 1)), { pergunta: pergunta(sobe ? "esquerda" : "direita") });

    if (parado) {
      passo([3, 4], {
        pt: `\`left\` continua em ${left} e \`right\` em ${right}. Nada mudou, então a próxima volta será igual a esta, para sempre. O \`+ 1\` existe para tirar o meio da disputa.`,
        en: `\`left\` is still ${left} and \`right\` is still ${right}. Nothing changed, so the next round will be the same as this one, forever. The \`+ 1\` is there to take the middle out of play.`,
      }, { fim: "falhou" });
      return saida;
    }
  }

  const vistos = faixas.filter((f) => f.mid !== undefined).length;
  // Só acontece com `<`: o laço parou com um candidato que ninguém olhou.
  const ultimoSemOlhar = left === right;
  mid = undefined;
  if (ultimoSemOlhar && onde === left) {
    passo([3, 11], {
      pt: `Sobrou um candidato na posição ${left}, e ele é o ${alvo}. Com \`<\` no lugar de \`<=\`, o laço para sem olhar para ele e devolve -1.`,
      en: `One candidate is left at position ${left}, and it is ${alvo}. With \`<\` instead of \`<=\`, the loop stops without looking at it and returns -1.`,
    }, { fim: "falhou" });
  } else if (onde >= 0) {
    passo([3, 11], {
      pt: `A busca devolve -1, mas o ${alvo} está na posição ${onde}. Ela jogou fora a parte errada porque a lista não está em ordem, e nenhum erro apareceu.`,
      en: `The search returns -1, but ${alvo} is at position ${onde}. It threw away the wrong part because the list is not sorted, and no error showed up.`,
    }, { fim: "falhou" });
  } else if (ultimoSemOlhar) {
    passo([3, 11], {
      pt: `A resposta -1 está certa, mas por sorte: o laço parou sem olhar o candidato da posição ${left}. Se ele fosse o ${alvo}, a busca erraria.`,
      en: `The answer -1 is right, but by luck: the loop stopped without looking at the candidate at position ${left}. If it were ${alvo}, the search would be wrong.`,
    }, { fim: "terminou" });
  } else {
    passo([3, 11], {
      pt: `\`left\` passou de \`right\`: não há mais candidatos, então o ${alvo} não está na lista. Bastou olhar ${olhadas(vistos).pt} de ${nums.length}.`,
      en: `\`left\` went past \`right\`: there are no candidates left, so ${alvo} is not in the list. Looking at ${vistos} of ${olhadas(nums.length).en} was enough.`,
    }, { fim: "terminou" });
  }
  return saida;
}

/** Altura de cada coluna, de 0 a 1. Metade é o valor e metade é a colocação, para números vizinhos não ficarem iguais. */
export function alturas(nums: readonly number[], alvo: number) {
  const unicos = [...new Set([...nums, alvo])].sort((a, b) => a - b);
  const menor = unicos[0]!;
  const vao = unicos.at(-1)! - menor || 1;
  const altura = (n: number) => 0.14 + 0.78 * (0.5 * ((n - menor) / vao) + 0.5 * (unicos.indexOf(n) / Math.max(1, unicos.length - 1)));
  return { colunas: nums.map(altura), alvo: altura(alvo) };
}

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { nums, alvo } = lista[0]!.estado;
  const h = alturas(nums, alvo);
  // Uma a mais: durante a última pergunta, o vidro precisa de um lugar.
  const voltas = Math.max(...lista.map((p) => p.estado.faixas.length)) + 1;
  const colunas = nums
    .map((n, i) => `<div class="bb-coluna" data-i="${i}"><div class="bb-poco"><i style="--h:${pct(h.colunas[i]!)}"><svg class="bb-visto" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg></i></div><b>${n}</b><small>${i}</small></div>`)
    .join("");
  const linhas = Array.from({ length: voltas }, () => `<div class="bb-faixa"><i class="vidro"></i><span></span></div>`).join("");
  return `<div class="bb" style="--n:${nums.length}">
  <div class="bb-colunas">${colunas}<div class="bb-alvo" style="--h:${pct(h.alvo)}"><span>${lang === "pt" ? "alvo" : "target"} ${alvo}</span></div></div>
  <div class="bb-marcas" translate="no"><span data-marca="left" hidden>left</span><span data-marca="mid" hidden>mid</span><span data-marca="right" hidden>right</span></div>
  <div class="bb-funil">${linhas}</div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const inteiro = (s: string) => /^[-+]?\d+$/.test(s) && Number(s) >= MENOR && Number(s) <= MAIOR;
  const partes = (campos.nums ?? "").split(/[\s,;]+/).filter(Boolean);
  const alvo = (campos.alvo ?? "").trim();
  if (partes.length === 0) return { erro: { pt: "Escreva pelo menos um número na lista.", en: "Write at least one number in the list." } };
  const ruim = partes.find((p) => !inteiro(p));
  if (ruim !== undefined)
    return { erro: { pt: `Na lista, "${ruim}" não serve. Use números inteiros de ${MENOR} a ${MAIOR}.`, en: `In the list, "${ruim}" does not work. Use whole numbers from ${MENOR} to ${MAIOR}.` } };
  if (partes.length > MAXIMO)
    return { erro: { pt: `São ${partes.length} números. Use até ${MAXIMO}, para caber no desenho.`, en: `That is ${partes.length} numbers. Use up to ${MAXIMO}, so they fit in the drawing.` } };
  if (!inteiro(alvo))
    return { erro: { pt: `O alvo precisa ser um número inteiro de ${MENOR} a ${MAIOR}.`, en: `The target must be a whole number from ${MENOR} to ${MAIOR}.` } };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { nums: partes.map(Number), alvo: Number(alvo), versao } };
}

const lista = [3, 8, 12, 17, 23, 29, 34, 41, 47, 52, 58, 66, 71, 79, 90];

export const buscaBinaria: Peca<Estado, Entrada> = {
  id: "busca-binaria",
  cenarios: [
    { id: "achar", nome: { pt: "Achar o 71", en: "Find 71" }, entrada: { nums: lista, alvo: 71, versao: "certa" } },
    { id: "ausente", nome: { pt: "Procurar o que não está", en: "Look for what is missing" }, entrada: { nums: lista, alvo: 50, versao: "certa" } },
    { id: "fora-de-ordem", nome: { pt: "Lista fora de ordem", en: "Unsorted list" }, entrada: { nums: [29, 8, 71, 17, 52, 3, 34, 41, 47, 90, 12, 66, 58, 79, 23], alvo: 71, versao: "certa" } },
    { id: "sem-igual", nome: { pt: "Trocar <= por <", en: "Swap <= for <" }, entrada: { nums: lista, alvo: 71, versao: "sem-igual" } },
    { id: "sem-mais-um", nome: { pt: "Tirar o + 1", en: "Drop the + 1" }, entrada: { nums: lista, alvo: 90, versao: "sem-mais-um" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), alvo: String(e.alvo), versao: e.versao }),
  ler,
};
