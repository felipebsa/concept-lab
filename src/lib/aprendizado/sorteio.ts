/** Sorteio de um simulado a partir do banco de perguntas. Funções puras: quem mostra é scripts/aprendizado/sorteado.ts. */
import type { CARREIRAS, TEMAS, TIPOS } from "./schema";

export type Nivel = 1 | 2 | 3;

export interface Ficha {
  id: string;
  nivel: Nivel;
  tema: (typeof TEMAS)[number];
  tipo: (typeof TIPOS)[number];
  carreiras: (typeof CARREIRAS)[number][];
  conceitos: string[];
  minutos: number;
}

export interface Pedido {
  nivel: Nivel;
  /** Vazio vale para qualquer área. */
  area: string;
  minutos: number;
}

/** Minutos para responder a um passo. É uma estimativa nossa, para o simulado caber no tempo pedido. */
const POR_PASSO: Record<Ficha["tipo"], number> = { conceito: 3, comportamental: 3, "trade-off": 4, codigo: 5, sql: 5, "system-design": 5 };
export const minutosDe = (tipo: Ficha["tipo"], passos: number) => POR_PASSO[tipo] * passos;

/**
 * Escolhe perguntas até encher o tempo. Prefere, nesta ordem: o que a pessoa ainda não pegou, o nível pedido
 * e um assunto que ainda não saiu. A partir de 30 minutos, começa por uma mais fácil e termina com uma comportamental.
 */
export function sortear(banco: Ficha[], pedido: Pedido, antes: string[] = [], acaso: () => number = Math.random): string[] {
  const vistas = new Set(antes);
  const completo = pedido.minutos >= 30;
  const restantes = banco
    .filter((f) => (!pedido.area || (f.carreiras as string[]).includes(pedido.area)) && f.minutos <= (pedido.minutos * 2) / 3)
    .map((f) => ({ f, sorte: acaso() }));
  const escolhidas: Ficha[] = [];
  let livre = pedido.minutos;

  const pegar = (serve: (f: Ficha) => boolean, nivel: number) => {
    const custo = ({ f, sorte }: (typeof restantes)[number]) =>
      (vistas.has(f.id) ? 1000 : 0) +
      // Faltando pergunta no nível, desce antes de subir.
      Math.abs(f.nivel - nivel) * 100 + (f.nivel > nivel ? 50 : 0) +
      escolhidas.filter((e) => e.tema === f.tema).length * 10 +
      escolhidas.filter((e) => e.tipo === f.tipo).length * 5 +
      sorte;
    const cabem = restantes.filter(({ f }) => f.minutos <= livre && serve(f));
    if (!cabem.length) return false;
    const melhor = cabem.reduce((a, b) => (custo(b) < custo(a) ? b : a));
    restantes.splice(restantes.indexOf(melhor), 1);
    escolhidas.push(melhor.f);
    livre -= melhor.f.minutos;
    return true;
  };

  const tecnica = (f: Ficha) => f.tipo !== "comportamental";
  if (completo) {
    pegar((f) => !tecnica(f), pedido.nivel);
    if (pedido.nivel > 1) pegar((f) => tecnica(f) && f.nivel < pedido.nivel, pedido.nivel - 1);
  }
  while (pegar(tecnica, pedido.nivel));

  const peso = (f: Ficha) => (tecnica(f) ? f.nivel : 9);
  return escolhidas.sort((a, b) => peso(a) - peso(b)).map((f) => f.id);
}

/** Se menos da metade das perguntas técnicas é do nível pedido. A tela avisa, para ninguém achar que o nível é aquele. */
export function faltouNivel(perguntas: Pick<Ficha, "tipo" | "nivel">[], nivel: Nivel) {
  const tecnicas = perguntas.filter((p) => p.tipo !== "comportamental");
  return tecnicas.filter((p) => p.nivel === nivel).length * 2 < tecnicas.length;
}

/** Conceitos das perguntas em que a pessoa não deu conta, dos que mais faltaram para os que menos faltaram. */
export function oQueEstudar(perguntas: Pick<Ficha, "id" | "conceitos">[], deuConta: Record<string, boolean>) {
  const faltou = perguntas.filter((p) => deuConta[p.id] === false);
  const porConceito = new Map<string, string[]>();
  for (const p of faltou) for (const c of p.conceitos) porConceito.set(c, [...(porConceito.get(c) ?? []), p.id]);
  return {
    conceitos: [...porConceito].map(([id, de]) => ({ id, de })).sort((a, b) => b.de.length - a.de.length),
    /** Perguntas sem conceito ligado: o que resta é refazer a própria pergunta. */
    soltas: faltou.filter((p) => !p.conceitos.length).map((p) => p.id),
  };
}
