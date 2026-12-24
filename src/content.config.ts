/**
 * Coleções da plataforma. O schema é conferido no build: faltou um campo, o build para e diz onde.
 * O formato está explicado em docs/conteudo.md.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import type { z } from "astro/zod";
import { conceito, aula, trilha } from "./lib/aprendizado/schema";
import { etapa, dica, empresa, carreira } from "./lib/aprendizado/schema-carreira";

const base = "src/content/aprendizado";
const semExtensao = (arquivo: string) => arquivo.replace(/\.(yaml|mdx)$/, "");
const lista = <S extends z.ZodType>(pasta: string, schema: S) =>
  defineCollection({ loader: glob({ pattern: "*.yaml", base: `${base}/${pasta}`, generateId: ({ entry }) => semExtensao(entry) }), schema });

export const collections = {
  etapas: lista("entrevistas/etapas", etapa),
  dicas: lista("entrevistas/dicas", dica),
  empresas: lista("entrevistas/empresas", empresa),
  carreiras: lista("carreiras", carreira),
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
  // id: "<conceito>/pt" ou "<conceito>/en"
  textos: defineCollection({
    loader: glob({ pattern: "*/{pt,en}.mdx", base: `${base}/conceitos`, generateId: ({ entry }) => semExtensao(entry) }),
  }),
};
