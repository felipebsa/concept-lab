/**
 * Dois ponteiros: achar um par com a soma pedida numa lista em ordem.
 * O desenho é a tabela de todos os pares, para se ver que cada movimento descarta uma linha ou coluna inteira.
 */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, inteiro, junta, lerNumeros, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "ponteiro-errado" | "com-igual";
export interface Entrada { nums: number[]; alvo: number; versao: Versao }
export interface Estado {
  nums: number[];
  alvo: number;
  left: number;
  right: number;
  soma?: number;
  achou?: boolean;
}

export const MAXIMO = 9;

const certa = `def pair_with_sum(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return None`;

export const codigos: Record<Versao, string> = {
  certa,
  "ponteiro-errado": certa.replace("left += 1", "right -= 1"),
  "com-igual": certa.replace("left < right", "left <= right"),
};

const opcoes = [
  { id: "left", texto: t("left anda para a direita", "left moves right") },
  { id: "right", texto: t("right anda para a esquerda", "right moves left") },
  { id: "achou", texto: t("Achou o par, para aqui", "Found the pair, stop here") },
];

const pares = (n: number) => (n * (n - 1)) / 2;

/** Primeiro par de posições diferentes com a soma pedida. */
function existe(nums: number[], alvo: number): [number, number] | undefined {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++) if (nums[i]! + nums[j]! === alvo) return [i, j];
  return undefined;
}

export function passos({ nums, alvo, versao }: Entrada): Passo<Estado>[] {
  let left = 0;
  let right = nums.length - 1;
  let soma: number | undefined;
  let achou: boolean | undefined;
  const ordenada = nums.every((n, i) => i === 0 || nums[i - 1]! <= n);
  const par = existe(nums, alvo);
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { nums, alvo, left, right, soma, achou },
    variaveis: [
      ["left", String(left)],
      ["right", String(right)],
      ["total", soma === undefined ? "–" : String(soma)],
      ["target", String(alvo)],
    ],
  }));

  passo([2], t(
    `Queremos duas posições que somem ${alvo}. Testar todos os pares daria ${pares(nums.length)} somas. \`left\` começa no primeiro número e \`right\` no último.`,
    `We want two positions that add up to ${alvo}. Testing every pair would take ${pares(nums.length)} sums. \`left\` starts at the first number and \`right\` at the last.`,
  ));

  let somas = 0;
  while (versao === "com-igual" ? left <= right : left < right) {
    soma = nums[left]! + nums[right]!;
    somas++;
    passo([3, 4], left === right
      ? t(`\`left\` e \`right\` caíram na mesma posição. A soma ${soma} usa o ${nums[left]} duas vezes.`, `\`left\` and \`right\` landed on the same position. The sum ${soma} uses ${nums[left]} twice.`)
      : t(`Soma das pontas: ${nums[left]} + ${nums[right]} = ${soma}.`, `Sum of the two ends: ${nums[left]} + ${nums[right]} = ${soma}.`));

    const pergunta = (certa: string) => ({
      texto: t(`A soma deu ${soma} e queremos ${alvo}. O que acontece agora?`, `The sum is ${soma} and we want ${alvo}. What happens now?`),
      opcoes,
      certa,
    });

    if (soma === alvo) {
      achou = true;
      const repetido = left === right;
      passo([5, 6], repetido
        ? t(
          `A função devolve \`[${left}, ${right}]\`: a mesma posição duas vezes. ${par ? `O par de verdade era \`[${par[0]}, ${par[1]}]\`.` : "Não existe par nesta lista."} Com \`<\` no laço, os ponteiros nunca se encontram.`,
          `The function returns \`[${left}, ${right}]\`: the same position twice. ${par ? `The real pair was \`[${par[0]}, ${par[1]}]\`.` : "There is no pair in this list."} With \`<\` in the loop, the pointers never meet.`,
        )
        : t(
          `Achou: posições ${left} e ${right}, com ${somas === 1 ? "1 soma" : `${somas} somas`} em vez de até ${pares(nums.length)}.`,
          `Found it: positions ${left} and ${right}, with ${somas === 1 ? "1 sum" : `${somas} sums`} instead of up to ${pares(nums.length)}.`,
        ), { pergunta: pergunta("achou"), fim: repetido ? "falhou" : "achou" });
      return passos;
    }

    const pequena = soma < alvo;
    const move = pequena && versao !== "ponteiro-errado" ? "left" : "right";
    const [i, j] = [left, right];
    if (move === "left") left++;
    else right--;
    // O par certo estava na linha ou coluna que acabou de sair?
    const perdeu = par !== undefined && (move === "left" ? par[0] === i && par[1] <= j : par[1] === j && par[0] >= i);

    const porque: Texto = pequena && move === "right"
      ? t(
        `${soma} é menor que ${alvo}, então a soma precisava crescer. Este código recua o \`right\`, que só a faz diminuir.`,
        `${soma} is less than ${alvo}, so the sum had to grow. This code moves \`right\` back, which only makes it smaller.`,
      )
      : !ordenada
        ? t(
          `${soma} é ${pequena ? "menor" : "maior"} que ${alvo}, então \`${move}\` anda. Isso só é seguro com a lista em ordem, e esta não está.`,
          `${soma} is ${pequena ? "less" : "greater"} than ${alvo}, so \`${move}\` moves. That is only safe on a sorted list, and this one is not.`,
        )
        : pequena
          ? t(
            `${soma} é pouco. O ${nums[i]} já está com o maior parceiro que resta, então nenhum par com ele chega a ${alvo}: a linha dele sai inteira.`,
            `${soma} is too small. ${nums[i]} is already with the biggest partner left, so no pair with it reaches ${alvo}: its whole row goes.`,
          )
          : t(
            `${soma} é demais. O ${nums[j]} já está com o menor parceiro que resta, então todo par com ele passa de ${alvo}: a coluna dele sai inteira.`,
            `${soma} is too big. ${nums[j]} is already with the smallest partner left, so every pair with it goes over ${alvo}: its whole column goes.`,
          );
    passo([5, 7, move === "left" || (pequena && versao === "ponteiro-errado") ? 8 : 10],
      perdeu ? junta(porque, t(`O par que servia foi embora junto.`, `The pair that worked went with it.`)) : porque,
      { pergunta: pergunta(move) });
  }

  soma = undefined;
  passo([3, 11], par
    ? t(
      `A função devolve \`None\`, mas as posições ${par[0]} e ${par[1]} somam ${alvo}. Nenhum erro apareceu.`,
      `The function returns \`None\`, but positions ${par[0]} and ${par[1]} add up to ${alvo}. No error showed up.`,
    )
    : t(
      `Os ponteiros se encontraram: não existe par com soma ${alvo}. Foram ${somas} somas, e não ${pares(nums.length)}.`,
      `The pointers met: no pair adds up to ${alvo}. It took ${somas} sums, not ${pares(nums.length)}.`,
    ), { fim: par ? "falhou" : "terminou" });
  return passos;
}

/** Linha: posição do `left`. Coluna: posição do `right`. A diagonal só existe para o erro do `<=`. */
function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { nums } = lista[0]!.estado;
  const n = nums.length;
  const fichas = nums.map((v, i) => `<div class="dp-ficha" data-i="${i}"><b>${v}</b><small>${i}</small></div>`).join("");
  let celulas = `<span></span>${nums.map((v, j) => `<span class="dp-cab" data-col="${j}">${v}</span>`).join("")}`;
  nums.forEach((v, i) => {
    celulas += `<span class="dp-cab" data-lin="${i}">${v}</span>`;
    nums.forEach((w, j) => {
      celulas += j < i ? "<span></span>" : `<span class="dp-par${i === j ? " dp-mesmo" : ""}" data-l="${i}" data-r="${j}">${i === j ? "" : v + w}</span>`;
    });
  });
  const pt = lang === "pt";
  return `<div class="dp" style="--n:${n}">
  <div class="dp-lista">${fichas}</div>
  <div class="dp-marcas" translate="no"><span data-marca="left">left</span><span data-marca="right">right</span></div>
  <p class="dp-conta"><span data-conta></span><span class="dp-alvo">${pt ? "alvo" : "target"} <b>${lista[0]!.estado.alvo}</b></span></p>
  <p class="dp-titulo">${pt ? "Todos os pares e a soma de cada um" : "Every pair and its sum"}</p>
  <div class="dp-tabela">${celulas}</div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const lista = lerNumeros(campos.nums ?? "", { minimo: 2, maximo: MAXIMO });
  if ("erro" in lista) return lista;
  const alvo = (campos.alvo ?? "").trim();
  if (!inteiro(alvo, -198, 198)) return { erro: t("O alvo precisa ser um número inteiro de -198 a 198.", "The target must be a whole number from -198 to 198.") };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { nums: lista.nums, alvo: Number(alvo), versao } };
}

const lista = [2, 5, 8, 12, 16, 21, 27, 33, 40];

export const doisPonteiros: Peca<Estado, Entrada> = {
  id: "dois-ponteiros",
  cenarios: [
    { id: "achar", nome: t("Achar a soma 29", "Find the sum 29"), entrada: { nums: lista, alvo: 29, versao: "certa" } },
    { id: "ausente", nome: t("Um par que não existe", "A pair that does not exist"), entrada: { nums: lista, alvo: 31, versao: "certa" } },
    { id: "fora-de-ordem", nome: t("Lista fora de ordem", "Unsorted list"), entrada: { nums: [40, 8, 2, 33, 21, 16, 27, 5, 12], alvo: 29, versao: "certa" } },
    { id: "ponteiro-errado", nome: t("Mover o ponteiro errado", "Move the wrong pointer"), entrada: { nums: lista, alvo: 60, versao: "ponteiro-errado" } },
    { id: "com-igual", nome: t("Trocar < por <=", "Swap < for <="), entrada: { nums: [3, 9, 14, 20, 26], alvo: 28, versao: "com-igual" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), alvo: String(e.alvo), versao: e.versao }),
  ler,
};
