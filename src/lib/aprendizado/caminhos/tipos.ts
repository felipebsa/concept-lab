/** O que um caminho do sistema aberto precisa dizer para a tela de portas (components/aprendizado/caminhos/Caminho.astro). */
export interface Resultado<Porta extends string = string, Consulta extends string = string, Final extends string = string> {
  final: Final;
  ok: boolean;
  /** Porta em que o pedido termina. A última quando passou por todas. */
  para: Porta;
  /** O texto do erro, ou `null` quando deu certo. */
  detalhe: string | null;
  sql: { porta: Porta; consulta: Consulta }[];
  /** Portas que não se aplicam a este pedido. */
  puladas: readonly Porta[];
}

export interface Caminho<Pedido extends Record<string, string> = Record<string, string>, Porta extends string = string, Consulta extends string = string, Final extends string = string> {
  portas: readonly Porta[];
  /** Cada escolha do pedido. A primeira opção de cada uma forma o pedido que dá certo. */
  opcoes: { [K in keyof Pedido]: readonly Pedido[K][] };
  /** O número grande de cada fim: o status HTTP ou o código de erro do banco. */
  finais: Record<Final, string>;
  resolver(p: Pedido): Resultado<Porta, Consulta, Final>;
  sqlDe(consulta: Consulta, p: Pedido): string;
  /** O que foi enviado, como texto. */
  pedidoDe(p: Pedido): string;
  respostaDe(p: Pedido, r: Resultado<Porta, Consulta, Final>): string;
}

export type Estado = "passou" | "parou" | "pulou" | "fechada";
/** O que a porta fez com este pedido. */
export function estadoDa(portas: readonly string[], porta: string, r: Resultado): Estado {
  const [aqui, fim] = [portas.indexOf(porta), portas.indexOf(r.para)];
  if (aqui > fim) return "fechada";
  if (aqui === fim && !r.ok) return "parou";
  return r.puladas.includes(porta) ? "pulou" : "passou";
}

/** Todas as combinações das escolhas, sempre na mesma ordem. */
export function combinar<P extends Record<string, string>>(opcoes: { [K in keyof P]: readonly P[K][] }): P[] {
  return (Object.keys(opcoes) as (keyof P)[]).reduce<Partial<P>[]>((lista, campo) => lista.flatMap((p) => opcoes[campo].map((v) => ({ ...p, [campo]: v }))), [{}]) as P[];
}

export const primeiro = <P extends Record<string, string>>(opcoes: { [K in keyof P]: readonly P[K][] }) => combinar<P>(opcoes)[0]!;
