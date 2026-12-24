/** Entrevistas e carreiras: o que não tem fonte conferida não passa no build. */
import { z } from "astro/zod";

const bi = z.strictObject({ pt: z.string().min(1), en: z.string().min(1) });
const fonte = z.strictObject({
  titulo: z.string().min(1),
  url: z.url(),
  acessado: z.coerce.date(),
  /** Data escrita na própria página, quando ela tem. */
  datada: bi.optional(),
});

export const etapa = z.strictObject({
  ordem: z.number().int(),
  nome: bi,
  resumo: bi,
  avaliam: bi,
  preparar: z.array(bi).min(2),
  erro: bi,
  fora: bi.optional(), // o que muda numa vaga remota no exterior
});

export const dica = z.strictObject({
  ordem: z.number().int(),
  titulo: bi,
  quando: bi,
  ruim: bi,
  boa: bi,
  porque: bi,
});

export const empresa = z.strictObject({
  ordem: z.number().int(),
  nome: z.string().min(1),
  resumo: bi,
  /** `proibida`: ferramenta não autorizada. `depende`: muda por etapa. `esperada`: pedem que use. */
  ia: z.strictObject({ regra: z.enum(["proibida", "depende", "nao-informa"]), texto: bi }),
  etapas: z.array(z.strictObject({ nome: bi, detalhe: bi.optional() })).min(2),
  preparar: z.array(bi).min(1),
  aviso: bi.optional(),
  fontes: z.array(fonte).min(1),
});

export const carreira = z.strictObject({
  ordem: z.number().int(),
  nome: bi,
  gosto: bi, // "resolver erro", "desenhar tela": por aqui a pessoa escolhe
  dia: bi,
  base: bi,
  stack: bi,
  comecar: bi,
  prova: bi,
  experimente: bi, // tarefa de dez minutos
  trilhas: z.array(z.string()),
  falta: bi.optional(), // o que a plataforma ainda não cobre
  vagas: z
    .strictObject({
      ocupacao: z.string().min(1),
      aproximada: bi.optional(), // por que a ocupação é só parecida
      periodo: bi,
      itens: z.array(z.strictObject({ nome: z.string().min(1), parte: z.number().min(0).max(100) })).min(3),
      url: z.url(),
      acessado: z.coerce.date(),
    })
    .optional(),
  semVagas: bi.optional(),
  fontes: z.array(fonte).default([]), // o que o texto afirma além das porcentagens
  pessoas: z.array(z.strictObject({ funcao: z.string().min(1), parte: z.number().min(0).max(100) })),
}).refine((c) => c.vagas || c.semVagas, { path: ["semVagas"], message: "sem dado de vagas, explique o motivo" });
