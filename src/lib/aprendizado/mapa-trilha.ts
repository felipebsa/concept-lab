/** O mapa de uma trilha: as aulas em linhas e, em cada conceito, o que vem antes e o que ele abre. Função pura. */
import type { MapaDeConceitos } from "./ligacoes";

export interface NoDoMapa { id: string; antes: string[]; depois: string[] }

/** Um conceito que volta em outra aula da trilha aparece uma vez só, na primeira. */
export function mapaDaTrilha({ aulas, conceitos }: MapaDeConceitos): { aula: string; nos: NoDoMapa[] }[] {
  const vistos = new Set<string>();
  return aulas.map((a) => ({
    aula: a.id,
    nos: a.conceitos.filter((id) => !vistos.has(id) && vistos.add(id)).map((id) => ({
      id,
      antes: conceitos.find((c) => c.id === id)?.prerequisitos ?? [],
      depois: conceitos.filter((c) => c.prerequisitos.includes(id)).map((c) => c.id),
    })),
  })).filter((l) => l.nos.length > 0);
}
