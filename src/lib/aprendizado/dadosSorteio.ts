/** O banco de perguntas em fichas curtas, para o navegador sortear. O texto de cada pergunta vem da página dela. */
import type { Lang } from "../../i18n/aprendizado";
import { conteudo } from "./conteudo";
import { rotas } from "./rotas";
import { minutosDe, type Ficha } from "./sorteio";

export interface FichaDaTela extends Ficha {
  titulo: string;
  url: string;
}

export async function dadosSorteio(lang: Lang) {
  const { perguntas, conceitos } = await conteudo();
  const fichas: FichaDaTela[] = perguntas.map(({ id, data: p }) => ({
    id,
    nivel: p.nivel,
    tema: p.tema,
    tipo: p.tipo,
    carreiras: p.carreiras,
    conceitos: p.conceitos.filter((c) => conceitos.some((x) => x.id === c)),
    minutos: minutosDe(p.tipo, p.passos.length),
    titulo: (p.titulo ?? p.passos[0]!.pergunta)[lang].replaceAll("`", ""),
    url: rotas.pergunta(lang, id),
  }));
  const usados = new Set(fichas.flatMap((f) => f.conceitos));
  return {
    fichas,
    conceitos: Object.fromEntries(conceitos.filter((c) => usados.has(c.id)).map((c) => [c.id, { titulo: c.data.pergunta[lang].replaceAll("`", ""), url: rotas.conceito(lang, c.id) }])),
  };
}
export type DadosSorteio = Awaited<ReturnType<typeof dadosSorteio>>;
