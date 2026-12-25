/** Os simulados já com as perguntas do banco no lugar. Pergunta citada que não existe para o build. */
import { getCollection } from "astro:content";
import type { Lang } from "../../i18n/aprendizado";
import { conteudo } from "./conteudo";
import { linha, markdown } from "./markdown";
import { rotas } from "./rotas";

export const rotaSimulados = (lang: Lang, id?: string) => `${rotas.inicio(lang)}/simulados${id ? `/${id}` : ""}`;

export const simulados = async () => (await getCollection("simulados")).sort((a, b) => a.data.ordem - b.data.ordem);

export async function itensDoSimulado(id: string, lang: Lang) {
  const { data: s } = (await simulados()).find((x) => x.id === id)!;
  const { perguntas } = await conteudo();
  const itens = await Promise.all(
    s.partes.flatMap((parte) =>
      parte.itens.map(async (item) => {
        if (!("pergunta" in item)) {
          return [{ parte: parte.nome[lang], texto: item.enunciado[lang], html: await linha(item.enunciado[lang]), trecho: undefined, conceitos: [] as string[], pontos: await Promise.all(item.pontos.map((p) => linha(p[lang]))), comentada: "" }];
        }
        const p = perguntas.find((x) => x.id === item.pergunta);
        if (!p) throw new Error(`simulados/${id}: a pergunta "${item.pergunta}" não existe no banco`);
        const abertura = p.data.abertura ? `${p.data.abertura[lang]} ` : "";
        // Os passos de uma sequência viram perguntas em seguida, uma por vez.
        return Promise.all(
          p.data.passos.map(async (passo, i) => {
            const texto = (i === 0 ? abertura : "") + passo.pergunta[lang];
            return {
              parte: parte.nome[lang],
              texto,
              html: await linha(texto),
              trecho: passo.trecho,
              conceitos: p.data.conceitos,
              pontos: await Promise.all(passo.boa_resposta.map((x) => linha(x[lang]))),
              comentada: await markdown(passo.comentada[lang]),
            };
          }),
        );
      }),
    ),
  );
  return { dados: s, itens: itens.flat() };
}
