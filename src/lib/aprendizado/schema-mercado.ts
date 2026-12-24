/** Um gráfico de mercado. Sem fonte, endereço, licença, amostra ou o que o número não diz, o build para. */
import { z } from "astro/zod";

const bi = z.strictObject({ pt: z.string().min(1), en: z.string().min(1) });

export const grafico = z.strictObject({
  ordem: z.number().int(),
  // Perguntas diferentes não se misturam: uso declarado não é vaga.
  medida: z.enum(["uso", "vagas"]),
  titulo: bi,
  fonte: z.string().min(1),
  url: z.url(),
  licenca: bi,
  acessado: z.coerce.date(),
  regiao: bi,
  periodo: bi.optional(),
  // null quando a fonte não informa o total; aparece escrito assim na página.
  amostra: z.number().int().positive().nullable(),
  nao_diz: bi,
  dados: z.array(z.strictObject({ rotulo: z.union([z.string().min(1), bi]), valor: z.number().min(0).max(100) })).min(2),
});
