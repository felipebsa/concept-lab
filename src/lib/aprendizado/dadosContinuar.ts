/** O mapa das aulas, em ordem de estudo, para a abertura saber por onde a pessoa continua. Só baixa quem já tem progresso. */
import type { Lang } from "../../i18n/aprendizado";
import type { AulaDoMapa } from "../../scripts/aprendizado/continuar";
import { conteudo } from "./conteudo";
import { rotas } from "./rotas";
import { traduz } from "./traduz";

const PALAVRAS_POR_MINUTO = 180;

export async function dadosContinuar(lang: Lang): Promise<AulaDoMapa[]> {
  const { trilhas, aulas, textos } = await conteudo();
  const minutos = (conceito: string) => {
    const texto = textos.find((t) => t.id === `${conceito}/${lang}`)?.body ?? "";
    return Math.max(1, Math.round((texto.match(/\p{L}[\p{L}\p{N}]*/gu)?.length ?? 0) / PALAVRAS_POR_MINUTO));
  };
  return trilhas.flatMap((t) =>
    t.data.aulas.map((nome) => {
      const aula = aulas.find((a) => a.id === `${t.id}/${nome}`)!;
      return {
        id: aula.id,
        trilha: traduz(t.data, lang).nome,
        titulo: traduz(aula.data, lang).titulo,
        url: rotas.aula(lang, aula.id),
        conceitos: aula.data.conceitos.map((id) => ({ id, minutos: minutos(id) })),
      };
    }),
  );
}
