/**
 * Coleções da plataforma. O schema é conferido no build: faltou um campo, o build para e diz onde.
 * O formato está explicado em docs/conteudo.md.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { algoritmo, conceito, aula, trilha, pergunta_banco, sistema, tradeOff } from "./lib/aprendizado/schema";

const base = "src/content/aprendizado";
const semExtensao = (arquivo: string) => arquivo.replace(/\.(yaml|mdx)$/, "");

export const collections = {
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
