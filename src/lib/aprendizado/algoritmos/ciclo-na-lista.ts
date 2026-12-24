/** Achar ciclo numa lista ligada com dois ponteiros de velocidades diferentes (Floyd). */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, inteiro, lerNumeros, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "compara-valor" | "compara-antes";
export interface Entrada { nums: number[]; volta: number; versao: Versao }
export interface Estado {
  nums: number[];
  /** Posição para onde o último nó aponta, ou -1 se ele aponta para None. */
  volta: number;
  slow: number | null;
  fast: number | null;
  voltas: number;
  achou?: boolean;
}

export const MAXIMO = 10;

const certa = `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return True
    return False`;

export const codigos: Record<Versao, string> = {
  certa,
  "compara-valor": certa.replace("slow == fast", "slow.val == fast.val"),
  "compara-antes": `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        if slow == fast:
            return True
        slow = slow.next
        fast = fast.next.next
    return False`,
};

export function passos({ nums, volta, versao }: Entrada): Passo<Estado>[] {
  const prox = (i: number | null) => (i === null ? null : i + 1 < nums.length ? i + 1 : volta < 0 ? null : volta);
  let slow: number | null = 0;
  let fast: number | null = 0;
  let voltas = 0;
  let achou: boolean | undefined;
  const nome = (i: number | null) => (i === null ? "None" : String(nums[i]));
  const tem = volta >= 0;
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { nums, volta, slow, fast, voltas, achou },
    variaveis: [["slow", nome(slow)], ["fast", nome(fast)]],
  }));
  const fim = (linhas: number[], devolve: boolean, texto: Texto, pergunta?: Passo<Estado>["pergunta"]) => {
    achou = devolve;
    passo(linhas, devolve === tem ? texto : t(
      `${texto.pt} ${tem ? "Mas a lista tem ciclo." : "Mas a lista não tem ciclo: ela termina."}`,
      `${texto.en} ${tem ? "But the list does have a cycle." : "But the list has no cycle: it ends."}`,
    ), { fim: devolve !== tem ? "falhou" : devolve ? "achou" : "terminou", ...(pergunta ? { pergunta } : {}) });
    return passos;
  };

  passo([2], t(
    "Dois ponteiros saem do começo: `slow` anda um nó por vez e `fast` anda dois. Se houver ciclo, o rápido dá a volta e alcança o lento.",
    "Two pointers leave from the start: `slow` moves one node at a time and `fast` moves two. If there is a cycle, the fast one comes around and catches the slow one.",
  ));

  const andar = (linhas: number[], pergunta?: Passo<Estado>["pergunta"]) => {
    slow = prox(slow);
    fast = prox(prox(fast));
    voltas++;
    passo(linhas, t(
      fast === null ? `\`slow\` vai para o ${nome(slow)}, e \`fast\` passa do fim.` : `\`slow\` vai para o ${nome(slow)} e \`fast\` pula para o ${nome(fast)}.`,
      fast === null ? `\`slow\` moves to ${nome(slow)}, and \`fast\` goes past the end.` : `\`slow\` moves to ${nome(slow)} and \`fast\` jumps to ${nome(fast)}.`,
    ), pergunta ? { pergunta } : {});
  };
  /** Onde o `fast` cai: a certa e dois enganos comuns (andar um só, ou três), em ordem de posição. */
  const perguntaDoRapido = () => {
    const um = prox(fast);
    const certo = prox(um);
    const opcoes = [...new Set([um, certo, prox(certo), null])].sort((a, b) => (a ?? nums.length) - (b ?? nums.length));
    const repetido = (i: number) => nums.filter((v) => v === nums[i]).length > 1;
    return {
      texto: t("Em que nó o `fast` para depois deste passo?", "Which node does `fast` land on after this move?"),
      opcoes: opcoes.map((i) => ({
        id: String(i),
        texto: i === null
          ? t("Passa do fim", "Past the end")
          : repetido(i) ? t(`No ${nums[i]} da posição ${i}`, `The ${nums[i]} at position ${i}`) : t(`No ${nums[i]}`, `On ${nums[i]}`),
      })),
      certa: String(certo),
    };
  };
  const encontro = () => t(
    `Os dois estão no mesmo nó, o ${nome(slow)}: há ciclo. Dentro dele, a distância entre os dois diminui um a cada volta, então o rápido não tem como pular o lento.`,
    `Both are on the same node, ${nome(slow)}: there is a cycle. Inside it, the gap between them shrinks by one each round, so the fast one cannot jump over the slow one.`,
  );

  while (fast !== null && prox(fast) !== null) {
    if (versao === "compara-antes") {
      if (slow === fast) return fim([3, 4, 5], true, t("Os dois ainda estão no começo, e o código já responde `True`.", "Both are still at the start, and the code already answers `True`."));
      passo([3, 4], t("`slow` e `fast` estão em nós diferentes.", "`slow` and `fast` are on different nodes."));
      andar([6, 7]);
      continue;
    }
    andar([3, 4, 5], perguntaDoRapido());
    if (versao === "compara-valor" && fast === null) {
      passo([6], t(
        "`fast` é `None`, e `fast.val` quebra com `AttributeError`. Comparando os nós, isso não acontece.",
        "`fast` is `None`, and `fast.val` crashes with `AttributeError`. Comparing the nodes avoids this.",
      ), { fim: "falhou" });
      return passos;
    }
    const igual: boolean = versao === "compara-valor" ? nums[slow!] === nums[fast!] : slow === fast;
    if (igual)
      return fim([6, 7], true, slow === fast
        ? encontro()
        : t(`Os dois nós guardam o mesmo valor, ${nome(slow)}, e o código responde \`True\`. São nós diferentes.`, `The two nodes hold the same value, ${nome(slow)}, and the code answers \`True\`. They are different nodes.`));
    passo([6], versao === "compara-valor"
      ? t("Os valores são diferentes, então o laço continua.", "The values differ, so the loop goes on.")
      : t("São nós diferentes. Mais uma volta.", "Different nodes. One more round."));
  }
  return fim([3, 8], false, t(
    "`fast` chegou ao fim. Lista que tem fim não tem ciclo: devolve `False`.",
    "`fast` reached the end. A list that ends has no cycle: it returns `False`.",
  ));
}

/** A lista em forma de rabo e anel. Coordenadas num quadro de 360 x 220. */
export function posicoes(n: number, volta: number): [number, number][] {
  if (volta < 0) {
    // Sem ciclo: serpente em uma ou duas linhas.
    const por = Math.min(n, 5);
    return Array.from({ length: n }, (_, i) => {
      const linha = Math.floor(i / por);
      const col = linha % 2 ? por - 1 - (i % por) : i % por;
      return [36 + col * 72, n > por ? 70 + linha * 80 : 110];
    });
  }
  const anel = n - volta;
  const raio = anel === 1 ? 0 : Math.min(82, 24 + anel * 7);
  const passoRabo = volta ? Math.min(54, (360 - 2 * raio - 60) / volta) : 0;
  // O conjunto rabo + anel fica centralizado.
  const largura = volta * passoRabo + 2 * raio;
  const x0 = (360 - largura) / 2;
  const cx = x0 + volta * passoRabo + raio;
  return Array.from({ length: n }, (_, i) => {
    if (i < volta) return [x0 + i * passoRabo, 110];
    const a = Math.PI + ((i - volta) / anel) * Math.PI * 2;
    return [cx + raio * Math.cos(a), 110 + raio * Math.sin(a)];
  });
}

const f = (n: number) => n.toFixed(1);

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { nums, volta } = lista[0]!.estado;
  const p = posicoes(nums.length, volta);
  const seta = (a: number, b: number) => {
    const [x1, y1] = p[a]!;
    const [x2, y2] = p[b]!;
    if (a === b) return `<path class="cl-fio" d="M${f(x1 + 12)} ${f(y1 - 14)}c34 -30 34 58 2 32" marker-end="url(#cl-ponta)"/>`;
    const d = Math.hypot(x2 - x1, y2 - y1);
    const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d];
    return `<path class="cl-fio" d="M${f(x1 + ux * 17)} ${f(y1 + uy * 17)}L${f(x2 - ux * 19)} ${f(y2 - uy * 19)}" marker-end="url(#cl-ponta)"/>`;
  };
  let fios = nums.slice(1).map((_, i) => seta(i, i + 1)).join("");
  if (volta >= 0) fios += seta(nums.length - 1, volta);
  const nos = nums.map((v, i) => `<g class="cl-no" data-i="${i}" transform="translate(${f(p[i]![0])} ${f(p[i]![1])})"><circle r="16"/><text y="4.5">${v}</text></g>`).join("");
  const marcas = ["slow", "fast"].map((m) => `<g class="cl-marca cl-${m}" data-marca="${m}"><circle r="${m === "slow" ? 20 : 24}"/><text y="${m === "slow" ? 36 : -29}">${m}</text></g>`).join("");
  const rotulo = volta < 0 ? (lang === "pt" ? "o último aponta para None" : "the last one points to None") : "";
  return `<div class="cl" translate="no">
  <svg viewBox="-8 24 376 176" aria-hidden="true"><defs><marker id="cl-ponta" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>${fios}${nos}${marcas}</svg>
  <p class="cl-pe"><span data-voltas data-rotulo="${lang === "pt" ? "voltas" : "rounds"}"></span><span>${rotulo}</span></p>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const lista = lerNumeros(campos.nums ?? "", { maximo: MAXIMO });
  if ("erro" in lista) return lista;
  const volta = (campos.volta ?? "").trim() || "-1";
  if (!inteiro(volta, -1, lista.nums.length - 1))
    return { erro: t(`A volta precisa ser -1 (sem ciclo) ou uma posição de 0 a ${lista.nums.length - 1}.`, `The loop target must be -1 (no cycle) or a position from 0 to ${lista.nums.length - 1}.`) };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { nums: lista.nums, volta: Number(volta), versao } };
}

const nums = [3, 8, 1, 9, 4, 7, 2, 6, 5];

export const cicloNaLista: Peca<Estado, Entrada> = {
  id: "ciclo-na-lista",
  cenarios: [
    { id: "achar", nome: t("Lista com ciclo", "List with a cycle"), entrada: { nums, volta: 3, versao: "certa" } },
    { id: "sem-ciclo", nome: t("Lista que termina", "List that ends"), entrada: { nums, volta: -1, versao: "certa" } },
    { id: "compara-valor", nome: t("Comparar valores", "Compare values"), entrada: { nums: [5, 2, 7, 3, 7, 1, 4], volta: -1, versao: "compara-valor" } },
    { id: "compara-antes", nome: t("Comparar antes de andar", "Compare before moving"), entrada: { nums, volta: -1, versao: "compara-antes" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ nums: e.nums.join(", "), volta: String(e.volta), versao: e.versao }),
  ler,
};
