/**
 * Cópia do progresso em um arquivo, para guardar ou levar a outro navegador. Funções puras; quem mostra é copia-tela.ts.
 * Trazer de volta junta, nunca apaga: o que só existe aqui continua aqui.
 */
import { juntar, mudancas, type Estudo } from "./juntar.ts";
import { CHAVE, CHAVE_AGENDA, CHAVE_LISTA, CHAVE_RESPOSTAS, CHAVE_SIMULADOS, CHAVE_VISITA, type Tentativa, type Visita } from "./progresso.ts";

export const FORMATO = "radicis-progresso";
export const VERSAO = 1;
/** Bem acima do que cabe no navegador (cerca de 5 MB): maior que isso não é uma cópia. */
export const MAXIMO = 10_000_000;

export interface Tudo extends Estudo {
  lista: string[];
  respostas: Record<string, string>;
  simulados: Record<string, Tentativa>;
  visita?: Visita;
}

export type Leitura = { tudo: Tudo } | { erro: "arquivo" | "versao" };

type Objeto = Record<string, unknown>;
const objeto = (v: unknown): Objeto => (v && typeof v === "object" && !Array.isArray(v) ? (v as Objeto) : {});
const numero = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
const textual = (v: unknown): v is string => typeof v === "string";
/** Ids e chaves do site só têm isto. Também deixa de fora nomes especiais, como `__proto__`. */
const chaveBoa = (k: string) => /^[a-z0-9][a-z0-9:/.-]{0,199}$/i.test(k);

const ids = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter(textual).filter(chaveBoa))] : []);

function tentativa(v: unknown): Tentativa | undefined {
  const t = objeto(v);
  if (!numero(t.inicio) || !numero(t.passo) || !Array.isArray(t.respostas)) return undefined;
  return {
    inicio: t.inicio,
    ...(numero(t.fim) ? { fim: t.fim } : {}),
    passo: t.passo,
    relogio: t.relogio === true,
    ia: textual(t.ia) ? t.ia : "",
    respostas: t.respostas.map((r) => (textual(r) ? r : "")),
    ...(t.deuConta ? { deuConta: Object.fromEntries(Object.entries(objeto(t.deuConta)).filter((d): d is [string, boolean] => chaveBoa(d[0]) && typeof d[1] === "boolean")) } : {}),
    notas: Object.fromEntries(Object.entries(objeto(t.notas)).filter((n): n is [string, number] => chaveBoa(n[0]) && numero(n[1]) && n[1] <= 2)),
    ...(Array.isArray(t.perguntas) ? { perguntas: ids(t.perguntas), antes: ids(t.antes) } : {}),
    ...(numero(t.minutos) ? { minutos: t.minutos } : {}),
  };
}

/** Fica só com o que o site entende: serve para o que está guardado aqui e para um arquivo de fora. */
export function limpar(bruto: unknown): Tudo {
  const o = objeto(bruto);
  const visita = objeto(o.visita);
  return {
    ...mudancas({ conceitos: objeto(o.conceitos) as Estudo["conceitos"], revisao: objeto(o.revisao) as Estudo["revisao"] }, 0),
    lista: ids(o.lista),
    respostas: Object.fromEntries(Object.entries(objeto(o.respostas)).filter((r): r is [string, string] => chaveBoa(r[0]) && textual(r[1]) && r[1].trim() !== "")),
    simulados: Object.fromEntries(
      Object.entries(objeto(o.simulados)).flatMap(([id, v]) => {
        const t = chaveBoa(id) ? tentativa(v) : undefined;
        return t ? [[id, t] as const] : [];
      }),
    ),
    ...(textual(visita.aula) && chaveBoa(visita.aula) && numero(visita.quando) ? { visita: { aula: visita.aula, quando: visita.quando } } : {}),
  };
}

const PARTES = [["conceitos", CHAVE], ["revisao", CHAVE_AGENDA], ["lista", CHAVE_LISTA], ["respostas", CHAVE_RESPOSTAS], ["simulados", CHAVE_SIMULADOS], ["visita", CHAVE_VISITA]] as const;

export function lerDaqui(armazem: Pick<Storage, "getItem">): Tudo {
  const bruto: Objeto = {};
  for (const [parte, chave] of PARTES) {
    try {
      bruto[parte] = JSON.parse(armazem.getItem(chave) ?? "null");
    } catch (erro) {
      if (!(erro instanceof SyntaxError)) throw erro; // navegador bloqueou o armazenamento
    }
  }
  return limpar(bruto);
}

/** Grava tudo ou nada: se faltar espaço no meio, volta ao que era. */
export function gravarAqui(armazem: Pick<Storage, "getItem" | "setItem" | "removeItem">, tudo: Tudo) {
  const antes = PARTES.map(([, chave]) => [chave, armazem.getItem(chave)] as const);
  try {
    for (const [parte, chave] of PARTES) if (tudo[parte] !== undefined) armazem.setItem(chave, JSON.stringify(tudo[parte]));
  } catch (erro) {
    for (const [chave] of antes) armazem.removeItem(chave); // primeiro abre espaço
    for (const [chave, valor] of antes) if (valor !== null) armazem.setItem(chave, valor);
    throw erro;
  }
}

export const escrever = (tudo: Tudo, agora: Date) => JSON.stringify({ formato: FORMATO, versao: VERSAO, feita: agora.toISOString(), ...tudo }, null, 1);

export function ler(texto: string): Leitura {
  let bruto: Objeto;
  try {
    bruto = objeto(JSON.parse(texto.replace(/^\uFEFF/, "")));
  } catch {
    return { erro: "arquivo" };
  }
  if (bruto.formato !== FORMATO || !numero(bruto.versao)) return { erro: "arquivo" };
  if (bruto.versao > VERSAO) return { erro: "versao" };
  return { tudo: limpar(bruto) };
}

export const vazia = (t: Tudo) => !t.visita && !t.lista.length && [t.conceitos, t.revisao, t.respostas, t.simulados].every((x) => !Object.keys(x).length);

/** Resposta escrita não tem data: a daqui fica, e `diferentes` conta quantas eram outras no arquivo. */
export function juntarTudo(daqui: Tudo, copia: Tudo): { tudo: Tudo; diferentes: number } {
  const quando = (t: Tentativa) => t.fim ?? t.inicio;
  const simulados = { ...daqui.simulados };
  for (const [id, t] of Object.entries(copia.simulados)) if (!simulados[id] || quando(t) > quando(simulados[id])) simulados[id] = t;
  const visita = [daqui.visita, copia.visita].filter((v) => v !== undefined).sort((a, b) => b.quando - a.quando)[0];
  return {
    tudo: {
      ...juntar(daqui, copia),
      lista: [...new Set([...daqui.lista, ...copia.lista])],
      respostas: { ...copia.respostas, ...daqui.respostas },
      simulados,
      ...(visita ? { visita } : {}),
    },
    diferentes: Object.entries(copia.respostas).filter(([k, r]) => daqui.respostas[k] !== undefined && daqui.respostas[k] !== r).length,
  };
}
