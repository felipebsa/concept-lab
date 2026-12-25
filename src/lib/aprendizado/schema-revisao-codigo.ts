/** Revisar código feito por IA: uma mudança com defeitos plantados. Formato em docs/conteudo.md. */
import { z } from "astro/zod";

const bi = z.strictObject({ pt: z.string().min(1), en: z.string().min(1) });

export const revisaoCodigo = z.strictObject({
  ordem: z.number().int().positive(),
  linguagem: z.enum(["python", "js"]),
  /** Só aparecem com a resposta, para não entregar o defeito. */
  conceitos: z.array(z.string()).min(1),
  titulo: bi,
  /** O que foi pedido à IA. */
  pedido: bi,
  codigo: z.string().min(1),
  /** Vazio quando o código não tem defeito. Linhas contadas a partir de 1. */
  defeitos: z.array(z.strictObject({ linhas: z.array(z.number().int().positive()).min(1), titulo: bi, explica: bi })),
  fecho: bi,
  correcao: z.string().optional(),
  /** `codigo` roda junto com o código mostrado; `tests/revisoes-codigo.test.ts` confere as saídas. */
  prova: z.strictObject({ codigo: z.string().min(1), legenda: bi, saida: z.string().min(1), saida_corrigida: z.string().optional() }),
});
