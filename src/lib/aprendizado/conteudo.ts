/** Porta de entrada do conteúdo: toda página lê daqui, então nada quebrado chega ao build. */
import { getCollection } from "astro:content";
import { validar } from "./validar";

let cache: ReturnType<typeof ler> | undefined;

async function ler() {
  const [trilhas, aulas, conceitos, textos, perguntas] = await Promise.all([
    getCollection("trilhas"),
    getCollection("aulas"),
    getCollection("conceitos"),
    getCollection("textos"),
    getCollection("perguntas"),
  ]);
  const { erros, avisos } = validar({
    trilhas: trilhas.map((t) => ({ id: t.id, aulas: t.data.aulas })),
    aulas: aulas.map((a) => ({ id: a.id, conceitos: a.data.conceitos })),
    conceitos: conceitos.map((c) => ({ pasta: c.id, ...c.data })),
    textos: textos.map((t) => t.id),
    perguntas: perguntas.map((p) => ({ arquivo: p.id, id: p.data.id, conceitos: p.data.conceitos })),
  });
  // Na conferência final (tarefa Q01), APRENDIZADO_ESTRITO=1 transforma os avisos em erro.
  if (process.env.APRENDIZADO_ESTRITO) erros.push(...avisos.splice(0));
  for (const a of avisos) console.warn(`[aprendizado] aviso: ${a}`);
  if (erros.length) throw new Error(`Conteúdo com problema:\n- ${erros.join("\n- ")}`);
  trilhas.sort((a, b) => a.data.ordem - b.data.ordem);
  // Do básico ao avançado; dentro do nível, por tema e nome, para a ordem não mudar sozinha.
  perguntas.sort((a, b) => a.data.nivel - b.data.nivel || a.data.tema.localeCompare(b.data.tema) || a.id.localeCompare(b.id));
  return { trilhas, aulas, conceitos, textos, perguntas };
}

export const conteudo = () => (import.meta.env.DEV ? ler() : (cache ??= ler()));
