/** Árvore de busca compartilhada pelas peças de árvore: montar, posicionar e desenhar. */
import { lerNumeros, t } from "./comum.ts";
import type { Texto } from "./motor.ts";

export interface No { val: number; esq: number; dir: number; x: number; nivel: number }

export const MAXIMO = 10;

/** Insere na ordem dada. A raiz é o nó 0; -1 é "sem filho". `x` é a posição em ordem crescente. */
export function montarArvore(valores: readonly number[]): No[] {
  const nos: No[] = [];
  for (const val of valores) {
    let nivel = 0;
    if (nos.length) {
      let i = 0;
      for (;;) {
        nivel++;
        const lado = val < nos[i]!.val ? "esq" : "dir";
        if (nos[i]![lado] < 0) {
          nos[i]![lado] = nos.length;
          break;
        }
        i = nos[i]![lado];
      }
    }
    nos.push({ val, esq: -1, dir: -1, x: 0, nivel });
  }
  [...nos].sort((a, b) => a.val - b.val).forEach((n, i) => (n.x = i));
  return nos;
}

/** SVG com um grupo por nó (`data-i`) e um traço até o pai (`data-fio`). */
export function desenharArvore(nos: No[]) {
  const larg = 360;
  const passo = larg / Math.max(nos.length, 1);
  const alto = 1 + Math.max(0, ...nos.map((n) => n.nivel));
  const dy = alto > 5 ? 34 : 48;
  const raio = Math.min(16, passo / 2 - 1);
  const x = (n: No) => ((n.x + 0.5) * passo).toFixed(1);
  const y = (n: No) => 20 + n.nivel * dy;
  let fios = "";
  nos.forEach((n) => {
    for (const f of [n.esq, n.dir]) if (f >= 0) fios += `<path class="ar-fio" data-fio="${f}" d="M${x(n)} ${y(n)}L${x(nos[f]!)} ${y(nos[f]!)}"/>`;
  });
  const bolas = nos.map((n, i) => `<g class="ar-no" data-i="${i}" transform="translate(${x(n)} ${y(n)})"><circle r="${raio}"/><text y="4.5">${n.val}</text></g>`).join("");
  return `<svg class="ar" viewBox="0 0 ${larg} ${20 + alto * dy}" aria-hidden="true">${fios}${bolas}</svg>`;
}

/** Valores sem repetição para montar a árvore. */
export function lerArvore(texto: string): { nums: number[] } | { erro: Texto } {
  const lista = lerNumeros(texto, { maximo: MAXIMO });
  if ("erro" in lista) return lista;
  if (new Set(lista.nums).size !== lista.nums.length) return { erro: t("Não repita números: cada um é um nó.", "Do not repeat numbers: each one is a node.") };
  return lista;
}

/** Python que monta a mesma árvore, para os testes. */
export const MONTAR_PY = `
class Node:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None
def build(values):
    root = None
    for v in values:
        new = Node(v)
        if root is None:
            root = new
            continue
        node = root
        while True:
            side = "left" if v < node.val else "right"
            if getattr(node, side) is None:
                setattr(node, side, new)
                break
            node = getattr(node, side)
    return root
`;
