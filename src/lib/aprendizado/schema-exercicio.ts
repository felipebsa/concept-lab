/** Exercício de Python, JavaScript ou SQL conferido por testes. O nome do arquivo é o id do conceito. */
import { z } from "astro/zod";

const bi = z.strictObject({ pt: z.string().min(1), en: z.string().min(1) });
// Os nomes das funções mudam com o idioma, como nos exemplos do texto.
const codigo = z.strictObject({
  preparo: z.string().optional(),
  inicial: z.string().min(1),
  solucao: z.string().min(1),
  /** Em SQL o caso é [roteiro, linhas esperadas]: veja arnes-sql.ts. */
  testes: z.array(z.tuple([z.string().min(1), z.string().min(1)])).min(2),
});

export const exercicio = z.strictObject({
  linguagem: z.enum(["python", "js", "sql"]).default("python"),
  titulo: bi,
  enunciado: bi,
  /** Da mais vaga à mais concreta. Nenhuma entrega o código. */
  dicas: z.array(bi).min(2),
  pt: codigo,
  en: codigo,
}).refine((x) => x.linguagem === "sql" || x.pt.testes.length >= 3, "Python e JavaScript pedem pelo menos três testes");
