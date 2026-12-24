import { z } from "astro/zod";
import { portas } from "./sistema.ts";

/** Texto nos dois idiomas. Os dois são obrigatórios. */
const bi = z.strictObject({ pt: z.string().min(1), en: z.string().min(1) });
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use letras minúsculas sem acento, números e hífen");

const video = z.strictObject({
  titulo: z.string().min(1),
  canal: z.string().min(1),
  url: z.url(),
  inicio: z.number().int().nonnegative().optional(),
  proprio: z.boolean().default(false),
});

const pergunta = z.strictObject({
  pergunta: bi,
  alternativas: z
    .array(z.strictObject({ texto: bi, explica: bi, correta: z.boolean().default(false) }))
    .min(2)
    .refine((a) => a.filter((x) => x.correta).length === 1, "marque exatamente uma alternativa como correta"),
});

export const conceito = z
  .strictObject({
    id: slug,
    trilha: slug,
    nivel: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    pergunta: bi,
    // É o que a revisão rápida mostra, por isso o limite.
    resposta: z.strictObject({ pt: z.string().min(1).max(280), en: z.string().min(1).max(280) }),
    cobrado: z.array(z.enum(["entrevista", "dia-a-dia", "prova"])),
    cobrado_porque: bi.optional(),
    // Partes do sistema aberto em que o conceito aparece de verdade. Sem relação, deixe de fora.
    portas: z.array(z.enum(portas)).default([]),
    // Siglas e outros nomes pelos quais alguém procuraria (DIP, DI, N+1). Entram na busca e aparecem na página, por isso são por idioma.
    apelidos: z
      .strictObject({ pt: z.array(z.string().min(1)).default([]), en: z.array(z.string().min(1)).default([]) })
      .default({ pt: [], en: [] }),
    prerequisitos: z.array(slug).default([]),
    relacionados: z.array(slug).default([]),
    codigo: z
      .array(
        z.strictObject({
          repo: z.string().min(1),
          caminho: z.string().min(1),
          commit: z.string().regex(/^[0-9a-f]{7,40}$/, "use o hash do commit, não o nome do ramo"),
          linhas: z.string().regex(/^\d+(-\d+)?$/),
        }),
      )
      .default([]),
    fontes: z.array(z.strictObject({ titulo: z.string().min(1), url: z.url(), acessado: z.coerce.date() })).min(1),
    videos: z.array(video).default([]),
    quiz: z.array(pergunta).min(3),
    revisao: z.strictObject({
      escrito_por: z.enum(["ia", "felipe"]),
      revisado_por_ia: z.boolean(),
      revisado_por_felipe: z.boolean(),
    }),
  })
  .refine((c) => c.cobrado.length === 0 || c.cobrado_porque, {
    path: ["cobrado_porque"],
    message: "quando `cobrado` não está vazio, explique o motivo",
  });

export const trilha = z.strictObject({
  ordem: z.number().int(),
  nome: z.string().min(1),
  resumo: z.string().min(1),
  aulas: z.array(slug),
  en: z.strictObject({ nome: z.string().min(1), resumo: z.string().min(1) }),
});

export const aula = z.strictObject({
  titulo: z.string().min(1),
  resumo: z.string().min(1),
  conceitos: z.array(slug).min(1),
  video: video.optional(),
  en: z.strictObject({ titulo: z.string().min(1), resumo: z.string().min(1) }),
});

/** Texto e dados em volta de um algoritmo animado. A animação fica em lib/aprendizado/algoritmos/. */
export const algoritmo = z.strictObject({
  ordem: z.number().int(),
  nome: z.string().min(1),
  resumo: z.string().min(1),
  custo: z.strictObject({ tempo: z.string().min(1), memoria: z.string().min(1) }),
  praticar: z.array(z.strictObject({ titulo: z.string().min(1), url: z.url() })).min(1),
  fontes: z.array(z.strictObject({ titulo: z.string().min(1), url: z.url(), acessado: z.coerce.date() })).min(1),
  revisao: z.strictObject({
    escrito_por: z.enum(["ia", "felipe"]),
    revisado_por_ia: z.boolean(),
    revisado_por_felipe: z.boolean(),
  }),
  en: z.strictObject({ nome: z.string().min(1), resumo: z.string().min(1) }),
});
