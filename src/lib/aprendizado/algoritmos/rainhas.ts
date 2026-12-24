/**
 * Rainhas no tabuleiro: recursão com volta atrás, e a árvore de chamadas que ela abre.
 * Cada passo põe uma rainha ou desiste de uma linha. O teste compara as linhas com o Python.
 */
import type { Lang } from "../../../i18n/aprendizado";
import { t } from "./comum.ts";
import type { Passo, Peca, Pergunta, Texto } from "./motor.ts";

export type Versao = "certa" | "sem-pop";
export interface Entrada { n: number; comeco: number[]; versao: Versao }

/** Uma chamada da função, com o tabuleiro que ela recebeu. */
export interface No { id: number; pai?: number; nivel: number; cols: number[]; x: number }
export type Situacao = "fechado" | "aberto" | "morto" | "certo";
export interface Estado {
  n: number;
  nos: No[];
  folhas: number;
  niveis: number;
  /** Uma por nó, na mesma ordem de `nos`. */
  situacoes: Situacao[];
  atual: number;
  cols: number[];
  /** A linha em que a busca está procurando lugar, e as colunas atacadas nela. */
  linha: number;
  atacadas: number[];
  /** A rainha que acabou de sair. */
  saiu?: { linha: number; coluna: number };
}

export const MAXIMO = 5;

const certa = `def is_safe(cols, col):
    row = len(cols)
    for r, c in enumerate(cols):
        if c == col or abs(c - col) == row - r:
            return False
    return True

def queens(n, cols):
    row = len(cols)
    if row == n:
        return cols
    for col in range(n):
        if is_safe(cols, col):
            cols.append(col)
            if queens(n, cols):
                return cols
            cols.pop()
    return None`;

export const codigos: Record<Versao, string> = { certa, "sem-pop": certa.replace("            cols.pop()\n", "") };

export const segura = (cols: readonly number[], col: number) => cols.every((c, r) => c !== col && Math.abs(c - col) !== cols.length - r);

/** As linhas de `is_safe` por onde o Python passa. */
function linhasDeSegura(cols: readonly number[], col: number) {
  const linhas = [2];
  for (let r = 0; r < cols.length; r++) {
    linhas.push(3, 4);
    if (cols[r] === col || Math.abs(cols[r]! - col) === cols.length - r) return [...linhas, 5];
  }
  return [...linhas, 3, 6];
}

/** A primeira solução, ou nada. Serve para dizer a verdade quando o código com erro desiste. */
export function primeira(n: number, cols: number[] = []): number[] | undefined {
  if (cols.length === n) return cols;
  for (let c = 0; c < n; c++) if (segura(cols, c)) {
    const r = primeira(n, [...cols, c]);
    if (r) return r;
  }
  return undefined;
}

const e = (xs: readonly number[], l: Lang) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${l === "pt" ? "e" : "and"} ${xs.at(-1)}`);

export function passos({ n, comeco, versao }: Entrada): Passo<Estado>[] {
  const cols = [...comeco];
  const nos: No[] = [{ id: 0, nivel: 0, cols: [...cols], x: 0 }];
  const situacoes: Situacao[] = ["aberto"];
  const saida: Passo<Estado>[] = [];
  let linhas: number[] = [9, 10];
  let chamadas = 1;
  let perguntas = 0;
  const retorno = versao === "certa" ? 18 : 17;

  const passo = (texto: Texto, estado: Pick<Estado, "atual" | "linha" | "atacadas"> & { saiu?: Estado["saiu"]; col?: number }, resto: Pick<Passo<Estado>, "pergunta" | "fim"> = {}) => {
    const { col, ...s } = estado;
    // A lista de nós é a mesma para todos os passos: quem ainda não abriu fica atrás do vidro.
    saida.push({
      estado: { n, nos, folhas: 0, niveis: 0, situacoes: [...situacoes], cols: [...cols], ...s },
      linhas, texto,
      variaveis: [["row", String(s.linha)], ["col", col === undefined ? "–" : String(col)], ["cols", `[${cols.join(", ")}]`]],
      ...resto,
    });
    linhas = [];
  };

  passo(
    comeco.length
      ? t(`Um tabuleiro de ${n} por ${n} com ${comeco.length === 1 ? "uma rainha pronta" : `${comeco.length} rainhas prontas`}. A busca tenta completar: uma rainha por linha, sem que nenhuma ataque outra.`, `A ${n} by ${n} board with ${comeco.length === 1 ? "one queen in place" : `${comeco.length} queens in place`}. The search tries to finish it: one queen per row, with none attacking another.`)
      : t(`Queremos ${n === 1 ? "1 rainha" : `${n} rainhas`} em um tabuleiro de ${n} por ${n}, uma por linha, sem que nenhuma ataque outra. Rainha ataca na coluna e nas diagonais.`, `We want ${n === 1 ? "1 queen" : `${n} queens`} on a ${n} by ${n} board, one per row, with none attacking another. A queen attacks along its column and diagonals.`),
    { atual: 0, linha: cols.length, atacadas: [] },
  );

  function chamar(id: number): boolean {
    const row = cols.length;
    if (row === n) {
      linhas.push(11);
      return true;
    }
    let atacadas: number[] = [];
    let filhos = 0;
    for (let col = 0; col < n; col++) {
      linhas.push(12, 13, ...linhasDeSegura(cols, col));
      if (!segura(cols, col)) {
        atacadas.push(col);
        continue;
      }
      const antes = [...cols];
      const jaTentou = filhos > 0;
      filhos++;
      cols.push(col);
      const novo: No = { id: nos.length, pai: id, nivel: nos[id]!.nivel + 1, cols: [...cols], x: 0 };
      nos.push(novo);
      situacoes.push("aberto");
      chamadas++;
      linhas.push(14, 15, 9, 10);
      const linhaDela = cols.length - 1;
      const quais: Texto = atacadas.length === 0 ? t("", "") : t(`${atacadas.length === 1 ? `A coluna ${atacadas[0]} está atacada` : `As colunas ${e(atacadas, "pt")} estão atacadas`}. `, `${atacadas.length === 1 ? `Column ${atacadas[0]} is` : `Columns ${e(atacadas, "en")} are`} attacked. `);
      passo(
        t(`${jaTentou ? "Continua de onde parou" : `Linha ${linhaDela}`}. ${quais.pt}A ${col} está livre: põe a rainha e a função chama a si mesma ${cols.length === n ? "mais uma vez" : `para a linha ${cols.length}`}.`,
          `${jaTentou ? "It picks up where it left off" : `Row ${linhaDela}`}. ${quais.en}${col} is free: the queen goes there and the function calls itself ${cols.length === n ? "once more" : `for row ${cols.length}`}.`),
        { atual: novo.id, linha: linhaDela, atacadas, col },
        { pergunta: !jaTentou && linhaDela === n - 1 && n > 2 ? perguntar(antes, col) : undefined },
      );
      atacadas = [];
      if (chamar(novo.id)) {
        linhas.push(16);
        return true;
      }
      if (versao === "certa") cols.pop();
      // Sem o pop, o que mudou no meio do caminho continua valendo para as próximas colunas.
    }
    linhas.push(12, retorno);
    if (id === 0) return false;
    const no = nos[id]!;
    situacoes[id] = "morto";
    const pai = no.pai!;
    const saiu = { linha: no.cols.length - 1, coluna: no.cols.at(-1)! };
    const motivo = filhos === 0
      ? t(`Linha ${no.cols.length}: todas as colunas estão atacadas.`, `Row ${no.cols.length}: every column is attacked.`)
      : t(`Linha ${no.cols.length}: acabaram as colunas para testar.`, `Row ${no.cols.length}: there are no columns left to try.`);
    if (versao === "certa") {
      linhas.push(17);
      const tabuleiro = [...cols];
      cols.pop();
      passo(
        t(`${motivo.pt} A função devolve \`None\`, e quem chamou desfaz a jogada: tira a rainha da linha ${saiu.linha}, coluna ${saiu.coluna}.`, `${motivo.en} The function returns \`None\`, and the caller undoes its move: it removes the queen from row ${saiu.linha}, column ${saiu.coluna}.`),
        { atual: pai, linha: no.cols.length, atacadas, saiu },
        { pergunta: filhos === 0 && perguntas === 0 && n > 2 ? perguntar(tabuleiro, undefined) : undefined },
      );
      cols.push(saiu.coluna);
    } else {
      passo(
        t(`${motivo.pt} A função devolve \`None\`, mas ninguém tirou a rainha da linha ${saiu.linha}. Ela continua no tabuleiro atrapalhando.`, `${motivo.en} The function returns \`None\`, but nobody removed the queen from row ${saiu.linha}. It stays on the board, in the way.`),
        { atual: pai, linha: no.cols.length, atacadas },
      );
    }
    return false;
  }

  /** Pergunta onde cabe a próxima rainha, com o tabuleiro ainda sem ela. */
  function perguntar(tabuleiro: number[], certaCol: number | undefined): Pergunta {
    perguntas++;
    const outras = Array.from({ length: n }, (_, c) => c).filter((c) => c !== certaCol).slice(0, certaCol === undefined ? 3 : 2);
    const colunas = [...outras, ...(certaCol === undefined ? [] : [certaCol])].sort((a, b) => a - b);
    return {
      texto: t(`Em que coluna cabe a rainha da linha ${tabuleiro.length}?`, `Which column can take the queen for row ${tabuleiro.length}?`),
      opcoes: [...colunas.map((c) => ({ id: String(c), texto: t(`Coluna ${c}`, `Column ${c}`) })), { id: "nenhuma", texto: t("Nenhuma, precisa voltar", "None, it has to go back") }],
      certa: certaCol === undefined ? "nenhuma" : String(certaCol),
    };
  }

  const achou = chamar(0);
  const linhaFinal = cols.length;
  const combinacoes = n ** (n - comeco.length);
  const todas = t(combinacoes.toLocaleString("pt-BR"), combinacoes.toLocaleString("en-US"));
  const existe = primeira(n, [...comeco]);
  if (achou) {
    for (let id: number | undefined = nos.at(-1)!.id; id !== undefined; id = nos[id]!.pai) situacoes[id] = "certo";
    passo(
      t(`Achou: colunas ${e(cols, "pt")}. Foram ${chamadas} chamadas. Testar todas as combinações, uma rainha por linha, seriam ${todas.pt}.`, `Found it: columns ${e(cols, "en")}. It took ${chamadas} calls. Trying every combination, one queen per row, would be ${todas.en}.`),
      { atual: nos.length - 1, linha: n - 1, atacadas: [] }, { fim: "achou" },
    );
  } else {
    situacoes[0] = "morto";
    passo(
      existe
        ? t(`A busca devolve \`None\`, mas existe solução: colunas ${e(existe, "pt")}. Sem o \`cols.pop()\`, as rainhas dos caminhos ruins nunca saem, e nenhum erro aparece.`, `The search returns \`None\`, but there is a solution: columns ${e(existe, "en")}. Without \`cols.pop()\`, the queens from the bad paths never leave, and no error shows up.`)
        : t(`A primeira chamada também devolve \`None\`: ${comeco.length ? "com esse começo, não existe solução" : `não existe solução em um tabuleiro de ${n} por ${n}`}. Foram ${chamadas} chamadas para provar isso, em vez de testar ${todas.pt} combinações.`, `The first call returns \`None\` too: ${comeco.length ? "with this start, there is no solution" : `there is no solution on a ${n} by ${n} board`}. It took ${chamadas} calls to prove it, instead of trying ${todas.en} combinations.`),
      { atual: 0, linha: Math.min(linhaFinal, n - 1), atacadas: [] }, { fim: existe ? "falhou" : "terminou" },
    );
  }

  const forma = arrumar(nos, n);
  for (const p of saida) {
    Object.assign(p.estado, { folhas: forma.folhas, niveis: forma.niveis });
    while (p.estado.situacoes.length < nos.length) p.estado.situacoes.push("fechado");
  }
  return saida;
}

/** Acrescenta os ramos que a busca nem precisou abrir e dá um lugar a cada nó: folhas lado a lado, pais no meio dos filhos. */
function arrumar(nos: No[], n: number) {
  for (const no of [...nos]) for (let c = 0; c < n && no.cols.length < n; c++) {
    const cols = [...no.cols, c];
    if (segura(no.cols, c) && !nos.some((x) => x.pai === no.id && x.cols.at(-1) === c)) nos.push({ id: nos.length, pai: no.id, nivel: no.nivel + 1, cols, x: 0 });
  }
  let folhas = 0;
  const lugar = (no: No): number => {
    const filhos = nos.filter((x) => x.pai === no.id).sort((a, b) => a.cols.at(-1)! - b.cols.at(-1)!).map(lugar);
    no.x = filhos.length ? (filhos[0]! + filhos.at(-1)!) / 2 : folhas++ + 0.5;
    return no.x;
  };
  lugar(nos[0]!);
  return { folhas, niveis: Math.max(...nos.map((x) => x.nivel)) + 1 };
}

const coroa = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16v2H4zM3 7l4.5 4L12 4l4.5 7L21 7l-2 10H5z"/></svg>`;
/** Quanto da altura de um nível é tabuleiro. O resto é o espaço para as linhas. */
export const PROPORCAO = 0.7;

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { n, nos, folhas, niveis } = lista[0]!.estado;
  const grade = (no: No) => Array.from({ length: n * n }, (_, k) => `<i${no.cols[Math.floor(k / n)] === k % n ? ' class="rainha"' : ""}></i>`).join("");
  const ramos = nos.filter((x) => x.pai !== undefined).map((x) => {
    const p = nos[x.pai!]!;
    return `<path data-ramo="${x.id}" d="M${p.x} ${p.nivel + PROPORCAO}C${p.x} ${x.nivel - 0.1} ${x.x} ${p.nivel + PROPORCAO + 0.1} ${x.x} ${x.nivel}"/>`;
  }).join("");
  const mini = nos.map((x) => `<div class="rq-no" data-no="${x.id}" style="--x:${x.x};--y:${x.nivel}">${grade(x)}<span class="vidro"></span></div>`).join("");
  const casas = Array.from({ length: n * n }, (_, k) => `<div class="rq-casa${(Math.floor(k / n) + (k % n)) % 2 ? " escura" : ""}" data-casa="${k}">${coroa}</div>`).join("");
  const numeros = Array.from({ length: n }, (_, c) => `<span>${c}</span>`).join("");
  return `<div class="rq" style="--n:${n};--folhas:${folhas};--niveis:${niveis};--proporcao:${PROPORCAO}">
  <div class="rq-mesa"><div class="rq-colunas">${numeros}</div><div class="rq-linhas">${numeros}</div><div class="rq-tabuleiro">${casas}</div></div>
  <div class="rq-arvore"><p class="rq-legenda">${lang === "pt" ? "Árvore de chamadas" : "Call tree"}</p><div class="rq-chao">
    <svg viewBox="0 0 ${folhas} ${niveis}" preserveAspectRatio="none">${ramos}</svg>${mini}
  </div></div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const tamanho = (campos.n ?? "").trim();
  if (!/^\d+$/.test(tamanho) || Number(tamanho) < 1 || Number(tamanho) > MAXIMO)
    return { erro: t(`O tamanho precisa ser um número inteiro de 1 a ${MAXIMO}, para a árvore caber na tela.`, `The size must be a whole number from 1 to ${MAXIMO}, so the tree fits on screen.`) };
  const n = Number(tamanho);
  const partes = (campos.comeco ?? "").split(/[\s,;]+/).filter(Boolean);
  const ruim = partes.find((p) => !/^\d+$/.test(p) || Number(p) >= n);
  if (ruim !== undefined) return { erro: t(`"${ruim}" não é uma coluna deste tabuleiro. Use de 0 a ${n - 1}.`, `"${ruim}" is not a column on this board. Use 0 to ${n - 1}.`) };
  const comeco = partes.map(Number);
  if (comeco.length >= n) return { erro: t(`Deixe pelo menos uma linha livre: use até ${n - 1} no começo.`, `Leave at least one row free: use up to ${n - 1} to start.`) };
  const ataque = comeco.findIndex((c, i) => !segura(comeco.slice(0, i), c));
  if (ataque >= 0) return { erro: t(`As rainhas do começo já se atacam: a da linha ${ataque}, na coluna ${comeco[ataque]}, está na mira de outra.`, `The starting queens already attack each other: the one in row ${ataque}, column ${comeco[ataque]}, is in another’s line.`) };
  return { entrada: { n, comeco, versao: campos.versao === "sem-pop" ? "sem-pop" : "certa" } };
}

export const rainhas: Peca<Estado, Entrada> = {
  id: "rainhas",
  cenarios: [
    { id: "quatro", nome: t("Quatro rainhas", "Four queens"), entrada: { n: 4, comeco: [], versao: "certa" } },
    { id: "cinco", nome: t("Cinco, sem voltar", "Five, no going back"), entrada: { n: 5, comeco: [], versao: "certa" } },
    { id: "tres", nome: t("Sem solução", "No solution"), entrada: { n: 3, comeco: [], versao: "certa" } },
    { id: "sem-pop", nome: t("Esquecer o pop", "Forget the pop"), entrada: { n: 4, comeco: [], versao: "sem-pop" } },
  ],
  passos,
  codigos,
  versao: (x) => x.versao,
  desenho,
  campos: (x) => ({ n: String(x.n), comeco: x.comeco.join(", "), versao: x.versao }),
  ler,
};
