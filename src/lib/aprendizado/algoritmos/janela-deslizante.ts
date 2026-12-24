/** Janela deslizante: o maior trecho sem letra repetida. A janela estica pela direita e encolhe pela esquerda. */
import type { Lang } from "../../../i18n/aprendizado";
import { gravador, junta, t } from "./comum.ts";
import type { Passo, Peca, Texto } from "./motor.ts";

export type Versao = "certa" | "so-uma-vez" | "sem-mais-um";
export interface Entrada { s: string; versao: Versao }
export interface Janela { left: number; right: number; repete: boolean }
export interface Estado {
  s: string;
  left: number;
  right: number;
  seen: string[];
  best: number;
  /** A janela que deu o maior tamanho até agora. */
  melhor?: { left: number; right: number };
  /** A última janela fechada em cada volta do laço. */
  historico: Janela[];
}

export const MAXIMO = 12;

const certa = `def longest_unique(s):
    seen = set()
    left = best = 0
    for right in range(len(s)):
        while s[right] in seen:
            seen.remove(s[left])
            left += 1
        seen.add(s[right])
        best = max(best, right - left + 1)
    return best`;

export const codigos: Record<Versao, string> = {
  certa,
  "so-uma-vez": certa.replace("while s[right]", "if s[right]"),
  "sem-mais-um": certa.replace("right - left + 1", "right - left"),
};

/** A resposta por força bruta, para saber se o código em tela acertou. */
export function maiorSemRepetir(s: string) {
  let maior = 0;
  for (let i = 0; i < s.length; i++)
    for (let j = i + 1; j <= s.length; j++) if (new Set(s.slice(i, j)).size === j - i) maior = Math.max(maior, j - i);
  return maior;
}

/** Três palpites de quantas letras saem: o certo, tirar uma só e esvaziar a janela, com um vizinho se faltar. */
function palpites(certa: number, janela: number) {
  const quantas = [...new Set([certa, 1, janela, certa + 1, certa - 1])].filter((q) => q >= 1 && q <= janela).slice(0, 3);
  return quantas
    .sort((a, b) => a - b)
    .map((q) => ({ id: String(q), texto: q === janela ? t(`${q}, a janela inteira`, `${q}, the whole window`) : t(q === 1 ? "1 letra" : `${q} letras`, q === 1 ? "1 letter" : `${q} letters`) }));
}

export function passos({ s, versao }: Entrada): Passo<Estado>[] {
  const seen = new Set<string>();
  let left = 0;
  let right = -1;
  let best = 0;
  let melhor: Estado["melhor"];
  const historico: Janela[] = [];
  const { passos, passo } = gravador<Estado>(() => ({
    estado: { s, left, right, seen: [...seen], best, melhor, historico: historico.map((j) => ({ ...j })) },
    variaveis: [
      ["left", String(left)],
      ["right", right < 0 ? "–" : String(right)],
      ["s[right]", right < 0 ? "–" : `'${s[right]}'`],
      ["best", String(best)],
    ],
  }));
  const trecho = () => s.slice(left, right + 1);

  passo([2, 3], t(
    "Queremos o maior trecho sem letra repetida. `seen` guarda as letras que estão dentro da janela.",
    "We want the longest stretch with no repeated letter. `seen` holds the letters inside the window.",
  ));

  for (right = 0; right < s.length; right++) {
    const c = s[right]!;
    const repetida = seen.has(c);
    passo([4, 5], repetida
      ? t(`Chega a letra '${c}', e já existe um '${c}' dentro da janela.`, `The letter '${c}' arrives, and there is already a '${c}' inside the window.`)
      : t(`Chega a letra '${c}'. Ela ainda não está na janela.`, `The letter '${c}' arrives. It is not in the window yet.`));

    const saem = versao === "so-uma-vez" ? 1 : s.indexOf(c, left) - left + 1;
    const opcoes = palpites(saem, right - left);
    const pergunta = repetida && opcoes.length > 1
      ? {
          texto: t(`Entrou um '${c}' repetido. Quantas letras este código tira da esquerda agora?`, `A repeated '${c}' came in. How many letters does this code take out on the left now?`),
          opcoes,
          certa: String(saem),
        }
      : undefined;

    let primeira = true;
    while (seen.has(s[right]!)) {
      const sai = s[left]!;
      if (!seen.delete(sai)) {
        passo([6], t(
          `\`seen.remove('${sai}')\` quebra com \`KeyError\`. O \`if\` deixou um '${sai}' repetido na janela, o \`set\` só guardava um, e ele já tinha saído.`,
          `\`seen.remove('${sai}')\` crashes with \`KeyError\`. The \`if\` left a repeated '${sai}' in the window, the \`set\` only held one, and it was already gone.`,
        ), { fim: "falhou" });
        return passos;
      }
      left++;
      passo([6, 7], junta(
        t(`Sai o '${sai}' da esquerda.`, `'${sai}' leaves on the left.`),
        sai === c
          ? t(`Era a letra repetida: agora o novo '${c}' pode entrar.`, `It was the repeated letter: now the new '${c}' can come in.`)
          : t(`Ainda há um '${c}' na janela. A janela não pode ter buraco, então tudo que vem antes dele sai junto.`, `There is still a '${c}' in the window. A window has no holes, so everything before it goes too.`),
      ), primeira ? { pergunta } : {});
      primeira = false;
      if (versao === "so-uma-vez") break;
      passo([5], seen.has(c)
        ? t(`O '${c}' ainda está em \`seen\`? Está. O \`while\` repete.`, `Is '${c}' still in \`seen\`? It is. The \`while\` runs again.`)
        : t(`O '${c}' ainda está em \`seen\`? Não. O \`while\` termina.`, `Is '${c}' still in \`seen\`? No. The \`while\` ends.`));
    }

    seen.add(c);
    const sobrou = new Set(trecho()).size < trecho().length;
    const tamanho = right - left + 1;
    const medido = versao === "sem-mais-um" ? right - left : tamanho;
    const bateu = medido > best;
    if (bateu) {
      best = medido;
      melhor = { left, right };
    }
    historico.push({ left, right, repete: sobrou });
    passo([8, 9], sobrou
      ? t(
        `O \`if\` tirou uma letra só e parou. A janela "${trecho()}" ainda tem letra repetida, o \`set\` não mostra isso, e o código mede ${tamanho}.`,
        `The \`if\` removed one letter and stopped. The window "${trecho()}" still has a repeat, the \`set\` does not show it, and the code measures ${tamanho}.`,
      )
      : versao === "sem-mais-um"
        ? t(
          `A janela "${trecho()}" tem ${tamanho} ${tamanho === 1 ? "letra" : "letras"}, mas \`right - left\` dá ${medido}: conta os intervalos, não as letras.`,
          `The window "${trecho()}" has ${tamanho} ${tamanho === 1 ? "letter" : "letters"}, but \`right - left\` gives ${medido}: it counts gaps, not letters.`,
        )
        : bateu
          ? t(`Entra o '${c}'. A janela "${trecho()}" tem ${tamanho}: novo recorde.`, `'${c}' comes in. The window "${trecho()}" has ${tamanho}: a new record.`)
          : t(`Entra o '${c}'. A janela "${trecho()}" tem ${tamanho}, e o recorde continua ${best}.`, `'${c}' comes in. The window "${trecho()}" has ${tamanho}, and the record stays ${best}.`));
  }

  right = s.length - 1;
  const correto = maiorSemRepetir(s);
  const acertou = best === correto;
  passo([4, 10], acertou
    ? t(
      `Devolve ${best}. Cada letra entrou uma vez e saiu no máximo uma vez, então foram no máximo ${2 * s.length} movimentos.`,
      `It returns ${best}. Each letter came in once and left at most once, so at most ${2 * s.length} moves.`,
    )
    : t(`Devolve ${best}, mas a resposta certa é ${correto}. Nenhum erro apareceu.`, `It returns ${best}, but the right answer is ${correto}. No error showed up.`),
  { fim: acertou ? "terminou" : "falhou" });
  return passos;
}

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { s } = lista[0]!.estado;
  const pt = lang === "pt";
  // `ler` e os cenários só deixam passar a-z e 0-9.
  const letras = [...s].map((c, i) => `<div class="jd-letra" data-i="${i}"><b>${c}</b><small>${i}</small></div>`).join("");
  const voltas = [...s].map(() => `<div class="jd-volta"><span></span></div>`).join("");
  return `<div class="jd" style="--n:${s.length}">
  <div class="jd-fita" translate="no">${letras}<div class="jd-janela"></div></div>
  <div class="jd-placar"><p>seen <span class="jd-set" data-set translate="no"></span></p><p class="jd-best">best <b data-best>0</b></p></div>
  <p class="jd-titulo">${pt ? "A janela ao fim de cada volta" : "The window at the end of each round"}</p>
  <div class="jd-voltas">${voltas}</div>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const s = (campos.s ?? "").trim().toLowerCase();
  if (!s) return { erro: t("Escreva pelo menos uma letra.", "Write at least one letter.") };
  if (!/^[a-z0-9]+$/.test(s)) return { erro: t("Use só letras sem acento e números, sem espaços.", "Use only unaccented letters and digits, with no spaces.") };
  if (s.length > MAXIMO) return { erro: t(`São ${s.length} letras. Use até ${MAXIMO}, para caber no desenho.`, `That is ${s.length} letters. Use up to ${MAXIMO}, so they fit in the drawing.`) };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "certa";
  return { entrada: { s, versao } };
}

export const janelaDeslizante: Peca<Estado, Entrada> = {
  id: "janela-deslizante",
  cenarios: [
    { id: "achar", nome: t("Uma palavra comum", "An ordinary word"), entrada: { s: "arquitetura", versao: "certa" } },
    { id: "salto", nome: t("Sair mais de uma letra", "Drop more than one letter"), entrada: { s: "bancodedados", versao: "certa" } },
    { id: "iguais", nome: t("Tudo repetido", "All the same"), entrada: { s: "aaaaaa", versao: "certa" } },
    { id: "so-uma-vez", nome: t("Trocar while por if", "Swap while for if"), entrada: { s: "abba", versao: "so-uma-vez" } },
    { id: "sem-mais-um", nome: t("Esquecer o + 1", "Forget the + 1"), entrada: { s: "python", versao: "sem-mais-um" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ s: e.s, versao: e.versao }),
  ler,
};
