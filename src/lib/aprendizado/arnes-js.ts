/**
 * Roda um exercício de JavaScript e confere os casos: cada um é um par [chamada, esperado], duas expressões.
 * O mesmo código roda no navegador (js.worker.ts, fora da página) e no `npm test`.
 */
import type { Caso, Conferencia } from "./arnes";

/** Como o valor aparece na tela. */
export function mostrar(v: unknown, vistos = new Set<unknown>()): string {
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "bigint") return `${v}n`;
  if (typeof v === "function") return v.name ? `[Function: ${v.name}]` : "[Function]";
  if (v === null || typeof v !== "object") return String(v);
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  if (v instanceof Promise) return "Promise";
  if (vistos.has(v)) return "[…]";
  vistos.add(v);
  const item = (x: unknown) => mostrar(x, vistos);
  const texto = Array.isArray(v)
    ? `[${v.map(item).join(", ")}]`
    : v instanceof Map
      ? `Map {${[...v].map(([k, x]) => `${item(k)} => ${item(x)}`).join(", ")}}`
      : v instanceof Set
        ? `Set {${[...v].map(item).join(", ")}}`
        : `{${Object.entries(v).map(([k, x]) => `${k}: ${item(x)}`).join(", ")}}`;
  vistos.delete(v);
  return texto;
}

/** Igualdade por conteúdo, para listas, objetos simples, Map e Set. */
export function iguais(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map || a instanceof Set) return b.constructor === a.constructor && iguais([...a], [...(b as typeof a)]);
  const chaves = Object.keys(a);
  return chaves.length === Object.keys(b).length && chaves.every((k) => Object.hasOwn(b, k) && iguais((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

const descrever = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : mostrar(e)).slice(0, 300);

export async function rodarJs(preparo: string, codigo: string, casos: Caso[] | undefined, escrever: (linha: string) => void) {
  const anotar = (...args: unknown[]) => escrever(args.map((a) => (typeof a === "string" ? a : mostrar(a))).join(" "));
  const consoleDaAula = { log: anotar, info: anotar, warn: anotar, error: anotar, debug: anotar };
  const AsyncFunction = (async () => {}).constructor as new (...a: string[]) => (...a: unknown[]) => Promise<unknown>;
  // O `eval` de dentro enxerga o que o código declarou.
  const corpo = `"use strict";\n${preparo}\n;\n${codigo}\n;return async (__expressao) => ({ valor: await eval("(" + __expressao + ")") });`;
  let avaliar: (expressao: string) => Promise<{ valor: unknown }>;
  try {
    avaliar = (await new AsyncFunction("console", corpo)(consoleDaAula)) as typeof avaliar;
    // Um return solto encerra o código antes dos testes. A mensagem é a mesma do navegador, nos dois idiomas.
    if (typeof avaliar !== "function") throw new SyntaxError("Illegal return statement");
  } catch (e) {
    return { erro: descrever(e) };
  }
  if (!casos) return {};
  const testes: Conferencia[] = [];
  // Um de cada vez: casos que usam relógio não se misturam.
  for (const [chamada, espera] of casos) {
    try {
      const { valor: quer } = await avaliar(espera);
      const { valor: veio } = await avaliar(chamada);
      testes.push({ ok: iguais(veio, quer), veio: mostrar(veio).slice(0, 300) });
    } catch (e) {
      testes.push({ ok: false, erro: descrever(e) });
    }
  }
  return { testes };
}
