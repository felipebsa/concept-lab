/** getStaticPaths das páginas dinâmicas, igual nos dois idiomas. */
import { getCollection } from "astro:content";
import { conteudo } from "./conteudo";
import { tradeOffs } from "./trade-offs";
import { projetos } from "./projetos";
import { sistemas } from "./sistemas";

export const caminhosTrilha = async () => (await conteudo()).trilhas.map((t) => ({ params: { trilha: t.id } }));
export const caminhosAula = async () =>
  (await conteudo()).aulas.map((a) => {
    const [trilha, aula] = a.id.split("/");
    return { params: { trilha, aula } };
  });
export const caminhosPergunta = async () => (await conteudo()).perguntas.map((p) => ({ params: { id: p.id } }));
export const caminhosConceito = async () => (await conteudo()).conceitos.map((c) => ({ params: { id: c.id } }));
export const caminhosTradeOff = async () => (await tradeOffs()).map((t) => ({ params: { id: t.id } }));
export const caminhosAlgoritmo = async () => (await getCollection("algoritmos")).map((a) => ({ params: { id: a.id } }));
export const caminhosProjeto = async () => (await projetos()).map((p) => ({ params: { id: p.id } }));
export const caminhosSistema = async () => (await sistemas()).map((s) => ({ params: { id: s.id } }));
export const caminhosLinguagem = async () => (await getCollection("linguagens")).map((l) => ({ params: { id: l.id } }));
