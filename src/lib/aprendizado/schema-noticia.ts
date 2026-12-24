/**
 * Uma notícia. Rascunho (`revisado_por: null`) nunca aparece no site. Para publicar, é preciso escrever o
 * resumo próprio nos dois idiomas, dizer por que importa e ligar aos conceitos que explicam o assunto.
 */
import { z } from "astro/zod";

const bi = (max = 2000) => z.strictObject({ pt: z.string().max(max), en: z.string().max(max) });

export const noticia = z
  .strictObject({
    titulo: z.strictObject({ pt: z.string().min(1), en: z.string().min(1) }),
    resumo: bi(300),
    por_que_importa: bi(),
    conceitos: z.array(z.string().min(1)),
    fonte: z.strictObject({ nome: z.string().min(1), url: z.url({ protocol: /^https$/ }) }),
    publicado: z.coerce.date(),
    revisado_por: z.string().min(1).nullable(),
  })
  .superRefine((n, ctx) => {
    if (n.revisado_por === null) return;
    for (const campo of ["resumo", "por_que_importa"] as const)
      for (const l of ["pt", "en"] as const) if (!n[campo][l].trim()) ctx.addIssue({ code: "custom", path: [campo, l], message: "notícia revisada precisa deste texto" });
    if (!n.conceitos.length) ctx.addIssue({ code: "custom", path: ["conceitos"], message: "ligue a pelo menos um conceito" });
  });
