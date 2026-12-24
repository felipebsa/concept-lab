/** Parênteses válidos com uma pilha. Trocar a pilha por uma fila é um dos jeitos de quebrar. */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "fila" | "sem-vazia" | "sem-sobra";
export interface Entrada { s: string; versao: Versao }
export interface Estado {
  s: string;
  /** Posição lida agora. */
  i?: number;
  /** Posições, no texto, dos sinais guardados. O fim da lista é o topo. */
  pilha: number[];
  /** Pares já casados: abre, fecha, e quantos sinais havia por fora. */
  pares: [abre: number, fecha: number, nivel: number][];
  erro?: number;
  fila: boolean;
}

export const MAXIMO = 12;
const PARES: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

const certa = `def is_valid(s):
    op = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in s:
        if c not in op:
            stack.append(c)
        elif not stack or stack.pop() != op[c]:
            return False
    return not stack`;

export const codigos: Record<Versao, string> = {
  certa,
  fila: certa.replace("stack.pop()", "stack.pop(0)"),
  "sem-vazia": certa.replace("not stack or ", ""),
  "sem-sobra": certa.replace("return not stack", "return True"),
};

/** A resposta certa, tirando pares vizinhos até não sobrar nenhum. */
export function valido(s: string) {
  let antes: string;
  do s = (antes = s).replace(/\(\)|\[\]|\{\}/g, "");
  while (s !== antes);
  return s === "";
}

export function passos({ s, versao }: Entrada): Passo<Estado>[] {
  const pilha: number[] = [];
  const pares: Estado["pares"] = [];
  const fila = versao === "fila";
  let i: number | undefined;
  let erro: number | undefined;
  const onde = fila ? { pt: "fila", en: "queue" } : { pt: "pilha", en: "stack" };
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { s, i, pilha: [...pilha], pares: [...pares], erro, fila },
    variaveis: [
      ["c", i === undefined ? "–" : `'${s[i]}'`],
      ["stack", `[${pilha.map((p) => s[p]).join(" ")}]`],
    ],
  }));
  const termina = (linhas: number[], devolve: boolean, texto: Texto, pergunta?: Passo<Estado>["pergunta"]) => {
    const certo = devolve === valido(s);
    passo(linhas, certo ? texto : t(`${texto.pt} A resposta certa era \`${valido(s) ? "True" : "False"}\`.`, `${texto.en} The right answer was \`${valido(s) ? "True" : "False"}\`.`), {
      fim: certo ? "terminou" : "falhou",
      ...(pergunta ? { pergunta } : {}),
    });
    return passos;
  };

  passo([2, 3], t(
    fila
      ? "Cada sinal que fecha precisa casar com um que abriu. Este código guarda os abertos numa lista, mas tira do **começo**: virou uma fila."
      : "Cada sinal que fecha precisa casar com o **último** que abriu e ainda não fechou. Uma pilha guarda exatamente isso.",
    fila
      ? "Each closing sign must match one that opened. This code keeps the open ones in a list but takes from the **front**: it became a queue."
      : "Each closing sign must match the **last** one that opened and is still open. A stack keeps exactly that.",
  ));

  for (let p = 0; p < s.length; p++) {
    const c = s[p]!;
    i = p;
    if (!(c in PARES)) {
      passo([4, 5], t(`Lê \`${c}\`. Ele abre um par.`, `Read \`${c}\`. It opens a pair.`));
      pilha.push(p);
      passo([6], t(`\`${c}\` entra na ${onde.pt} e espera o par.`, `\`${c}\` goes into the ${onde.en} and waits for its partner.`));
      continue;
    }
    passo([4, 5], t(`Lê \`${c}\`. Ele fecha um par, então precisa de um \`${PARES[c]}\`.`, `Read \`${c}\`. It closes a pair, so it needs a \`${PARES[c]}\`.`));
    const vazia = pilha.length === 0;
    const sai = fila ? pilha[0] : pilha.at(-1);
    const casa = sai !== undefined && s[sai] === PARES[c];
    const pergunta = {
      texto: t(`Chegou \`${c}\`. Com qual sinal o código vai comparar?`, `\`${c}\` arrived. Which sign will the code compare it with?`),
      opcoes: [
        { id: "(", texto: t("Com (", "With (") },
        { id: "[", texto: t("Com [", "With [") },
        { id: "{", texto: t("Com {", "With {") },
        { id: "nada", texto: t("Com nada: não há o que tirar", "With nothing: there is nothing to take") },
      ],
      certa: vazia ? "nada" : s[sai!]!,
    };
    if (vazia) {
      erro = p;
      if (versao === "sem-vazia") {
        passo([7], t(
          `Não há nada para tirar, e \`stack.pop()\` quebra com \`IndexError\`. O \`not stack\` existia para isso.`,
          `There is nothing to take, and \`stack.pop()\` crashes with \`IndexError\`. That is what \`not stack\` was for.`,
        ), { pergunta, fim: "falhou" });
        return passos;
      }
      return termina([7, 8], false, t(`Não há nada aberto para casar com \`${c}\`: devolve \`False\`.`, `There is nothing open to match \`${c}\`: it returns \`False\`.`), pergunta);
    }
    if (fila) pilha.shift();
    else pilha.pop();
    if (!casa) {
      erro = p;
      return termina([7, 8], false, t(
        `${fila ? "O mais antigo" : "O topo"} era \`${s[sai!]}\`, que não casa com \`${c}\`: devolve \`False\`.`,
        `The ${fila ? "oldest one" : "top"} was \`${s[sai!]}\`, which does not match \`${c}\`: it returns \`False\`.`,
      ), pergunta);
    }
    pares.push([sai!, p, fila ? 0 : pilha.length]);
    passo([7], t(
      `${fila ? "O mais antigo" : "O topo"} é \`${s[sai!]}\`: par formado, e ele sai da ${onde.pt}.`,
      `The ${fila ? "oldest one" : "top"} is \`${s[sai!]}\`: a pair, and it leaves the ${onde.en}.`,
    ), { pergunta });
  }

  i = undefined;
  const sobrou = pilha.length > 0;
  if (versao === "sem-sobra")
    return termina([4, 9], true, sobrou
      ? t(`Devolve \`True\` sem olhar que ficaram sinais sem par.`, `It returns \`True\` without noticing that some signs were left unmatched.`)
      : t(`Devolve \`True\`. Desta vez não sobrou nada.`, `It returns \`True\`. This time nothing was left.`));
  return termina([4, 9], !sobrou, sobrou
    ? t(`O texto acabou e ainda há ${pilha.length} sem fechar: devolve \`False\`.`, `The text is over and ${pilha.length} are still open: it returns \`False\`.`)
    : t(`O texto acabou e não sobrou nada aberto: devolve \`True\`.`, `The text is over and nothing is left open: it returns \`True\`.`));
}

/** O texto só tem os seis sinais (`ler` e os cenários garantem). */
function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { s, fila } = lista[0]!.estado;
  const pt = lang === "pt";
  const sinais = [...s].map((c, i) => `<b data-i="${i}">${c}</b>`).join("");
  const arcos = Array.from({ length: Math.floor(s.length / 2) }, () => `<i></i>`).join("");
  const altura = Math.max(3, ...lista.map((p) => p.estado.pilha.length));
  const vagas = Array.from({ length: altura }, () => `<span></span>`).join("");
  return `<div class="pp" style="--n:${s.length};--alt:${altura}">
  <div class="pp-texto" translate="no">${sinais}</div>
  <div class="pp-arcos">${arcos}</div>
  <p class="pp-porta">${fila ? (pt ? "Entra por cima" : "In at the top") : pt ? "Entra e sai por cima" : "In and out at the top"}</p>
  <div class="pp-tubo${fila ? " pp-fila" : ""}" translate="no">${vagas}</div>
  <p class="pp-porta pp-base">${fila ? (pt ? "Fila: sai por baixo, o mais antigo primeiro" : "Queue: out at the bottom, oldest first") : pt ? "Pilha" : "Stack"}</p>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const s = (campos.s ?? "").replace(/\s+/g, "");
  if (!s) return { erro: t("Escreva pelo menos um sinal.", "Write at least one sign.") };
  if (!/^[()[\]{}]+$/.test(s)) return { erro: t("Use só os sinais ( ) [ ] { }.", "Use only the signs ( ) [ ] { }.") };
  if (s.length > MAXIMO) return { erro: t(`São ${s.length} sinais. Use até ${MAXIMO}.`, `That is ${s.length} signs. Use up to ${MAXIMO}.`) };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { s, versao } };
}

export const pilhaParenteses: Peca<Estado, Entrada> = {
  id: "pilha-parenteses",
  cenarios: [
    { id: "achar", nome: t("Tudo casado", "All matched"), entrada: { s: "{[()()]}[]", versao: "certa" } },
    { id: "cruzado", nome: t("Pares cruzados", "Crossed pairs"), entrada: { s: "([)]", versao: "certa" } },
    { id: "fila", nome: t("Usar fila em vez de pilha", "Use a queue instead"), entrada: { s: "{[()]}", versao: "fila" } },
    { id: "sem-vazia", nome: t("Sem checar pilha vazia", "No empty check"), entrada: { s: "())", versao: "sem-vazia" } },
    { id: "sem-sobra", nome: t("Esquecer o que sobrou", "Forget what is left"), entrada: { s: "([]{}", versao: "sem-sobra" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ s: e.s, versao: e.versao }),
  ler,
};
