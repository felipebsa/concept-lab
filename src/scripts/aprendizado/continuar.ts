/** Escolhe por onde a pessoa continua. Funções puras; quem mostra é continuar-tela.ts. */
import type { Registro, Visita } from "./progresso.ts";
import type { Agenda } from "./revisao.ts";

export interface AulaDoMapa {
  /** "<trilha>/<aula>" */
  id: string;
  trilha: string;
  titulo: string;
  url: string;
  conceitos: { id: string; minutos: number }[];
}

export interface Parada {
  aula: AulaDoMapa;
  /** O primeiro conceito que falta ver nesta aula. */
  conceito: string;
  /** Falso quando a aula em que a pessoa estava terminou e esta é a seguinte. */
  mesma: boolean;
  /** Quantos conceitos da aula já foram vistos, pela mesma regra que escolhe o que falta. */
  vistos: number;
  minutos: number;
}

type Registros = Record<string, Registro>;

/** Quem respondeu o quiz e não tocou em "Marcar como estudado" também já viu. */
const viu = (r: Registro | undefined) => !!r && (r.estudado || r.acertos > 0 || r.erros > 0);

/** `null` quando não há de onde continuar: pessoa nova, ou trilha terminada. */
export function ondeParou(mapa: AulaDoMapa[], registros: Registros, visita?: Visita): Parada | null {
  const contem = (aula: AulaDoMapa, conceito: string) => aula.conceitos.some((c) => c.id === conceito);
  const ultimo = Object.entries(registros)
    .filter(([id, r]) => viu(r) && mapa.some((a) => contem(a, id)))
    .sort(([, a], [, b]) => b.atualizado - a.atualizado)[0];
  const visitada = mapa.find((a) => a.id === visita?.aula);
  // Um conceito pode estar em mais de uma aula: na dúvida, vale a que a pessoa abriu.
  const atual =
    visitada && (!ultimo || visita!.quando >= ultimo[1].atualizado || contem(visitada, ultimo[0]))
      ? visitada
      : ultimo && mapa.find((a) => contem(a, ultimo[0]));
  if (!atual) return null;

  const falta = (a: AulaDoMapa) => a.conceitos.filter((c) => !viu(registros[c.id]));
  const trilha = mapa.filter((a) => a.id.split("/")[0] === atual.id.split("/")[0]);
  const onde = trilha.indexOf(atual);
  // A atual, depois as seguintes, e por fim as que ficaram para trás.
  const aula = [...trilha.slice(onde), ...trilha.slice(0, onde)].find((a) => falta(a).length);
  if (!aula) return null;
  const faltam = falta(aula);
  return {
    aula,
    conceito: faltam[0]!.id,
    mesma: aula === atual,
    vistos: aula.conceitos.length - faltam.length,
    minutos: faltam.reduce((soma, c) => soma + c.minutos, 0),
  };
}

/** Quantas perguntas venceram. Meio minuto por pergunta é estimativa. */
export function revisoesDeHoje(agenda: Agenda, agora: number) {
  const quantas = Object.values(agenda).filter((c) => c.vence <= agora).length;
  return { quantas, minutos: Math.ceil(quantas / 2) };
}
