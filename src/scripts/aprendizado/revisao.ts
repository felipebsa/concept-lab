/**
 * Repetição espaçada por pergunta do quiz (caixas, no estilo Leitner). Funções puras.
 * Errou: volta para a caixa 0 e fica na frente. Acertou na hora certa: sobe uma caixa e demora mais a voltar.
 */
export interface Cartao {
  caixa: number;
  /** A partir de quando vale revisar de novo (ms). */
  vence: number;
  quando: number;
}
export type Agenda = Record<string, Cartao>;

export const DIAS = [0, 1, 3, 7, 21, 60];

/**
 * O vencimento é por dia, não por hora: quem revisa às 20h hoje e às 19h amanhã encontra a pergunta.
 * O dia vira às 4h, para a revisão de madrugada contar no dia anterior.
 */
export function vencimento(agora: number, dias: number): number {
  const d = new Date(agora);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  d.setHours(4, 0, 0, 0);
  d.setDate(d.getDate() + dias);
  return d.getTime();
}

export function anotar(cartao: Cartao | undefined, certo: boolean, agora: number): Cartao {
  if (!certo) return { caixa: 0, vence: agora, quando: agora };
  // Acertar de novo antes da hora não conta como lembrar depois de um intervalo.
  if (cartao && cartao.vence > agora) return { ...cartao, quando: agora };
  const caixa = Math.min((cartao?.caixa ?? 0) + 1, DIAS.length - 1);
  return { caixa, vence: vencimento(agora, DIAS[caixa]!), quando: agora };
}

export interface Item {
  chave: string;
  conceito: string;
  nivel: number;
}

/**
 * Ordem da revisão: primeiro o que errou, depois o que venceu (o mais atrasado antes),
 * depois o que nunca respondeu. O que foi acertado e ainda não venceu fica de fora.
 * Perguntas novas entram só dos conceitos que a pessoa já viu; se ela não viu nenhum, entram todas.
 */
export function montarFila<T extends Item>(itens: T[], agenda: Agenda, vistos: ReadonlySet<string>, agora: number, tamanho = 10): T[] {
  const errados: T[] = [];
  const vencidos: T[] = [];
  const novos: T[] = [];
  for (const item of itens) {
    const c = agenda[item.chave];
    if (!c) {
      if (vistos.size === 0 || vistos.has(item.conceito)) novos.push(item);
    } else if (c.caixa === 0) errados.push(item);
    else if (c.vence <= agora) vencidos.push(item);
  }
  errados.sort((a, b) => agenda[a.chave]!.quando - agenda[b.chave]!.quando);
  vencidos.sort((a, b) => agenda[a.chave]!.vence - agenda[b.chave]!.vence);
  novos.sort((a, b) => a.nivel - b.nivel);
  return [...errados, ...vencidos, ...novos].slice(0, tamanho);
}

/** Quando a próxima pergunta volta. `undefined` se nada está agendado para o futuro. */
export function proximaData(itens: Item[], agenda: Agenda, agora: number): number | undefined {
  const futuras = itens.map((i) => agenda[i.chave]?.vence ?? 0).filter((v) => v > agora);
  return futuras.length ? Math.min(...futuras) : undefined;
}
