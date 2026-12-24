/** As perguntas de todos os conceitos num arquivo só por idioma, baixado apenas pela página de revisão. */
import type { Lang } from "../../i18n/aprendizado";
import { conteudo } from "./conteudo";
import { rotas } from "./rotas";
import { embaralhar } from "./embaralhar";
import { chaveDaPergunta } from "./chave";

export async function dadosRevisao(lang: Lang) {
  const { conceitos } = await conteudo();
  return conceitos.flatMap(({ id, data: c }) =>
    c.quiz.map((p, i) => ({
      chave: chaveDaPergunta(id, p.pergunta.pt),
      conceito: id,
      nivel: c.nivel,
      titulo: c.pergunta[lang],
      resposta: c.resposta[lang],
      url: rotas.conceito(lang, id),
      pergunta: p.pergunta[lang],
      alternativas: embaralhar(p.alternativas, `${id}-${i}`).map((a) => ({ texto: a.texto[lang], explica: a.explica[lang], correta: a.correta })),
    })),
  );
}
export type PerguntaRevisao = Awaited<ReturnType<typeof dadosRevisao>>[number];
