/** Busca numa árvore binária de busca: cada comparação descarta um lado inteiro, se a árvore for equilibrada. */
import type { Lang } from "../../../i18n/aprendizado";
import { desenharArvore, lerArvore, montarArvore } from "./arvore.ts";
import { gravador, inteiro, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "lado-trocado";
export interface Entrada { nums: number[]; alvo: number; versao: Versao }
export interface Estado { nums: number[]; alvo: number; atual: number; caminho: number[]; achou?: boolean }

const certa = `def search(node, target):
    while node:
        if target == node.val:
            return True
        if target < node.val:
            node = node.left
        else:
            node = node.right
    return False`;

export const codigos: Record<Versao, string> = { certa, "lado-trocado": certa.replace("target < node.val", "target > node.val") };

export function passos({ nums, alvo, versao }: Entrada): Passo<Estado>[] {
  const nos = montarArvore(nums);
  let atual = 0;
  const caminho: number[] = [];
  let achou: boolean | undefined;
  const existe = nums.includes(alvo);
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { nums, alvo, atual, caminho: [...caminho], achou },
    variaveis: [["node", atual < 0 ? "None" : String(nos[atual]!.val)], ["target", String(alvo)], ["vistos", String(caminho.length)]],
  }));
  passo([], t(
    `Procuramos o ${alvo}. Em cada nó desta árvore, os menores ficam à esquerda e os maiores à direita.`,
    `We are looking for ${alvo}. At every node of this tree, smaller values are on the left and bigger ones on the right.`,
  ));

  while (atual >= 0) {
    const no = nos[atual]!;
    caminho.push(atual);
    passo([2, 3], t(`Compara o ${alvo} com o ${no.val}.`, `Compare ${alvo} with ${no.val}.`));
    if (no.val === alvo) {
      achou = true;
      passo([4], t(
        `Achou, olhando ${caminho.length} de ${nos.length} nós.`,
        `Found it, after looking at ${caminho.length} of ${nos.length} nodes.`,
      ), { fim: "achou" });
      return passos;
    }
    const menor = alvo < no.val;
    const esquerda = versao === "certa" ? menor : !menor;
    const proximo = esquerda ? no.esq : no.dir;
    atual = proximo;
    passo([5, esquerda ? 6 : 8], versao === "lado-trocado"
      ? t(`${alvo} é ${menor ? "menor" : "maior"} que ${no.val}, mas o código vai para a ${esquerda ? "esquerda" : "direita"}.`, `${alvo} is ${menor ? "less" : "greater"} than ${no.val}, but the code goes ${esquerda ? "left" : "right"}.`)
      : t(`${alvo} é ${menor ? "menor" : "maior"} que ${no.val}: só pode estar à ${menor ? "esquerda" : "direita"}.`, `${alvo} is ${menor ? "less" : "greater"} than ${no.val}: it can only be on the ${menor ? "left" : "right"}.`),
    {
      pergunta: {
        texto: t(`Procurando ${alvo}, estamos no ${no.val}. Para onde vai?`, `Looking for ${alvo}, we are at ${no.val}. Where to?`),
        opcoes: [{ id: "esq", texto: t("Esquerda", "Left") }, { id: "dir", texto: t("Direita", "Right") }],
        certa: esquerda ? "esq" : "dir",
      },
    });
  }
  achou = false;
  passo([2, 9], existe
    ? t(`Devolve \`False\`, mas o ${alvo} está na árvore. Nenhum erro apareceu.`, `It returns \`False\`, but ${alvo} is in the tree. No error showed up.`)
    : t(`Chegou a um lugar vazio: o ${alvo} não está. Se estivesse, estaria exatamente aqui.`, `It reached an empty spot: ${alvo} is not there. If it were, it would be right here.`),
  { fim: existe ? "falhou" : "terminou" });
  return passos;
}

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { nums, alvo } = lista[0]!.estado;
  return `<div class="pa" translate="no">
  <p class="ar-alvo">${lang === "pt" ? "alvo" : "target"} <b>${alvo}</b></p>
  ${desenharArvore(montarArvore(nums))}
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const lista = lerArvore(campos.nums ?? "");
  if ("erro" in lista) return lista;
  const alvo = (campos.alvo ?? "").trim();
  if (!inteiro(alvo, -99, 99)) return { erro: t("O alvo precisa ser um número inteiro de -99 a 99.", "The target must be a whole number from -99 to 99.") };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { nums: lista.nums, alvo: Number(alvo), versao } };
}

const equilibrada = [50, 30, 70, 20, 40, 60, 80, 35, 65];

export const buscaEmArvore: Peca<Estado, Entrada> = {
  id: "busca-em-arvore",
  cenarios: [
    { id: "achar", nome: t("Achar o 65", "Find 65"), entrada: { nums: equilibrada, alvo: 65, versao: "certa" } },
    { id: "ausente", nome: t("Procurar o que não está", "Look for what is missing"), entrada: { nums: equilibrada, alvo: 45, versao: "certa" } },
    { id: "torta", nome: t("Inserir já em ordem", "Insert already sorted"), entrada: { nums: [20, 30, 35, 40, 50, 60, 65, 70, 80], alvo: 80, versao: "certa" } },
    { id: "lado-trocado", nome: t("Trocar < por >", "Swap < for >"), entrada: { nums: equilibrada, alvo: 65, versao: "lado-trocado" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), alvo: String(e.alvo), versao: e.versao }),
  ler,
};
