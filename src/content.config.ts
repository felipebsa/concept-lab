/**
 * Coleções da plataforma. O schema é conferido no build: faltou um campo, o build para e diz onde.
 * O formato está explicado em docs/conteudo.md.
 */
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import type { z } from "astro/zod";
import { etapa, dica, empresa, carreira } from "./lib/aprendizado/schema-carreira";
import { exercicio } from "./lib/aprendizado/schema-exercicio";
import { noticia } from "./lib/aprendizado/schema-noticia";
import { grafico } from "./lib/aprendizado/schema-mercado";
import { revisaoCodigo } from "./lib/aprendizado/schema-revisao-codigo";
import { linguagem, tecnologia, caminhoStack } from "./lib/aprendizado/schema-stack";
import { algoritmo, aula, simulacao, conceito, pergunta_banco, projeto, simulado, sistema, terminal, tradeOff, trilha } from "./lib/aprendizado/schema";

const base = "src/content/aprendizado";
const semExtensao = (arquivo: string) => arquivo.replace(/\.(yaml|mdx)$/, "");
const lista = <S extends z.ZodType>(pasta: string, schema: S) =>
  defineCollection({ loader: glob({ pattern: "*.yaml", base: `${base}/${pasta}`, generateId: ({ entry }) => semExtensao(entry) }), schema });

export const collections = {
  etapas: lista("entrevistas/etapas", etapa),
  dicas: lista("entrevistas/dicas", dica),
  empresas: lista("entrevistas/empresas", empresa),
  carreiras: lista("carreiras", carreira),
  exercicios: lista("exercicios", exercicio),
  revisoesCodigo: lista("revisoes-codigo", revisaoCodigo),
  // Simulação de um conceito: o nome do arquivo é o id dele.
  simulacoes: lista("simulacoes", simulacao),
  linguagens: lista("linguagens", linguagem),
  // Um arquivo só, com o id como chave.
  tecnologias: defineCollection({ loader: file(`${base}/tecnologias.yaml`), schema: tecnologia }),
  // id: o da carreira
  caminhosStack: defineCollection({ loader: file(`${base}/caminhos-stack.yaml`), schema: caminhoStack }),
  trilhas: defineCollection({
    loader: glob({ pattern: "*.yaml", base: `${base}/trilhas`, generateId: ({ entry }) => semExtensao(entry) }),
    schema: trilha,
  }),
  // id: "<trilha>/<aula>"
  aulas: defineCollection({
    loader: glob({ pattern: "*/*.yaml", base: `${base}/aulas`, generateId: ({ entry }) => semExtensao(entry) }),
    schema: aula,
  }),
  // id: nome da pasta. O `id` escrito no arquivo precisa ser igual (conferido em conteudo.ts).
  conceitos: defineCollection({
    loader: glob({ pattern: "*/dados.yaml", base: `${base}/conceitos`, generateId: ({ entry }) => entry.split("/")[0]! }),
    schema: conceito,
  }),
  noticias: lista("noticias", noticia),
  simulados: lista("simulados", simulado),
  mercado: lista("mercado", grafico),
  terminais: defineCollection({
    loader: glob({ pattern: "*.yaml", base: `${base}/terminais`, generateId: ({ entry }) => semExtensao(entry) }),
    schema: terminal,
  }),
  // Banco de perguntas: um arquivo por pergunta ou sequência.
  perguntas: defineCollection({
    loader: glob({ pattern: "*.yaml", base: `${base}/perguntas`, generateId: ({ entry }) => semExtensao(entry) }),
    schema: pergunta_banco,
  }),
  // id: "<conceito>/pt" ou "<conceito>/en"
  textos: defineCollection({
    loader: glob({ pattern: "*/{pt,en}.mdx", base: `${base}/conceitos`, generateId: ({ entry }) => semExtensao(entry) }),
  }),
  // id: nome da pasta
  tradeOffs: defineCollection({
    loader: glob({ pattern: "*/dados.yaml", base: `${base}/trade-offs`, generateId: ({ entry }) => entry.split("/")[0]! }),
    schema: tradeOff,
  }),
  // id: "<trade-off>/pt" ou "<trade-off>/en"
  tradeOffTextos: defineCollection({
    loader: glob({ pattern: "*/{pt,en}.mdx", base: `${base}/trade-offs`, generateId: ({ entry }) => semExtensao(entry) }),
  }),
  // id: nome da pasta
  sistemas: defineCollection({
    loader: glob({ pattern: "*/dados.yaml", base: `${base}/sistemas`, generateId: ({ entry }) => entry.split("/")[0]! }),
    schema: sistema,
  }),
  // id: "<sistema>/pt" ou "<sistema>/en"
  textosSistemas: defineCollection({
    loader: glob({ pattern: "*/{pt,en}.mdx", base: `${base}/sistemas`, generateId: ({ entry }) => semExtensao(entry) }),
  }),
  projetos: defineCollection({
    loader: glob({ pattern: "*/dados.yaml", base: `${base}/projetos`, generateId: ({ entry }) => entry.split("/")[0]! }),
    schema: projeto,
  }),
  // id: "<projeto>/pt" ou "<projeto>/en"
  textosProjetos: defineCollection({
    loader: glob({ pattern: "*/{pt,en}.mdx", base: `${base}/projetos`, generateId: ({ entry }) => semExtensao(entry) }),
  }),
  // id: nome da pasta, igual ao `id` da peça em lib/aprendizado/algoritmos/
  algoritmos: defineCollection({
    loader: glob({ pattern: "*/dados.yaml", base: `${base}/algoritmos`, generateId: ({ entry }) => entry.split("/")[0]! }),
    schema: algoritmo,
  }),
  // id: "<algoritmo>/pt" ou "<algoritmo>/en"
  textosAlgoritmos: defineCollection({
    loader: glob({ pattern: "*/{pt,en}.mdx", base: `${base}/algoritmos`, generateId: ({ entry }) => semExtensao(entry) }),
  }),
};
