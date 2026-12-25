/** O que vem antes, depois e perto de um conceito. Função pura: as ligações saem dos dados, nos dois sentidos. */
export interface MapaDeConceitos {
  /** Em ordem de estudo. */
  aulas: { id: string; conceitos: string[] }[];
  conceitos: { id: string; prerequisitos: string[]; relacionados: string[] }[];
}

export interface Ligacoes {
  /** O próximo passo do estudo. Só falta no último conceito da última trilha. */
  proximo?: { conceito: string; aula: string; mudaDeAula: boolean; mudaDeTrilha: boolean };
  antes: string[];
  depois: string[];
  perto: string[];
}

/** Acima disso, a lista vira um índice e ninguém escolhe. */
const MAXIMO = 4;
const trilhaDe = (aula: string) => aula.split("/")[0]!;

export function ligacoes({ aulas, conceitos }: MapaDeConceitos, id: string): Ligacoes {
  const existe = new Set(conceitos.map((c) => c.id));
  const eu = conceitos.find((c) => c.id === id)!;

  // Um conceito pode estar em várias aulas: vale a primeira. O que já veio antes dela não é próximo passo.
  const aqui = aulas.findIndex((a) => a.conceitos.includes(id));
  let proximo: Ligacoes["proximo"];
  if (aqui >= 0) {
    const vistos = new Set([...aulas.slice(0, aqui).flatMap((a) => a.conceitos), ...aulas[aqui]!.conceitos.slice(0, aulas[aqui]!.conceitos.indexOf(id) + 1)]);
    for (const aula of aulas.slice(aqui)) {
      const conceito = aula.conceitos.find((c) => !vistos.has(c));
      if (!conceito) continue;
      proximo = { conceito, aula: aula.id, mudaDeAula: aula !== aulas[aqui], mudaDeTrilha: trilhaDe(aula.id) !== trilhaDe(aulas[aqui]!.id) };
      break;
    }
  }

  // Cada conceito aparece uma vez só, no grupo que diz mais sobre ele.
  const usados = new Set([id, proximo?.conceito]);
  const separar = (ids: string[]) => {
    const novos = [...new Set(ids)].filter((c) => existe.has(c) && !usados.has(c)).slice(0, MAXIMO);
    novos.forEach((c) => usados.add(c));
    return novos;
  };
  return {
    proximo,
    antes: separar(eu.prerequisitos),
    depois: separar(conceitos.filter((c) => c.prerequisitos.includes(id)).map((c) => c.id)),
    perto: separar([...eu.relacionados, ...conceitos.filter((c) => c.relacionados.includes(id)).map((c) => c.id)]),
  };
}
