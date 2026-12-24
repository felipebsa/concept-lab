/** Painel de stacks: linguagens (página própria), ferramentas e o caminho de cada carreira. Formato em docs/conteudo.md. */
import { z } from "astro/zod";

const bi = z.strictObject({ pt: z.string().min(1), en: z.string().min(1) });

/** Camadas do painel, da tela até o servidor. A ordem daqui é a da página. */
export const GRUPOS = ["tela", "servidor", "dados", "ia", "apps", "no-ar", "qualidade"] as const;

export const tecnologia = z.strictObject({
  nome: z.string().min(1),
  ordem: z.number().int(),
  grupo: z.enum(GRUPOS),
  linguagens: z.array(z.string()).default([]),
  faz: bi,
  quando: bi,
  cuidado: bi,
  url: z.url(),
  /** Páginas do site sobre ela: "<coleção>/<id>". */
  aqui: z.array(z.string().regex(/^(trilhas|conceitos|trade-offs|sistemas)\/[a-z0-9-]+$/)).default([]),
});

export const linguagem = z.strictObject({
  ordem: z.number().int(),
  nome: z.string().min(1),
  frase: bi,
  oque: bi,
  ficha: z.strictObject({ desde: bi, roda: bi, tipos: bi }),
  /** O que dá para fazer. `forca`: 3 = das primeiras escolhas, 2 = muita gente usa, 1 = dá, mas há opção melhor. */
  areas: z.array(z.strictObject({
    nome: bi,
    forca: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    faz: bi,
    projeto: bi,
    com: z.array(z.string()),
    mais: z.array(z.string()).default([]), // ferramentas sem ficha no painel
    carreira: z.string().optional(),
  })).min(3).max(6),
  /** Onde ela não é a melhor escolha, e quem é. */
  limites: z.array(z.strictObject({ quando: bi, melhor: z.array(z.string()).min(1), porque: bi })).min(2),
  confusao: bi.optional(),
  passos: z.array(bi).min(3),
  usam: z.array(z.strictObject({ nome: z.string().min(1), oque: bi, url: z.url().optional(), sistema: z.string().optional() })
    .refine((u) => u.url || u.sistema, { message: "diga a url ou o sistema deste site" })).min(2),
  /** Trilhas que combinam. As que ainda não têm aula não aparecem. */
  trilhas: z.array(z.string()).min(1),
  /** Trilhas cujos exemplos são escritos nela: a página da trilha aponta para esta visão geral. */
  aulas_nela: z.array(z.string()).default([]),
  oficial: z.url(),
});

export const caminhoStack = z.strictObject({
  passos: z.array(z.strictObject({ titulo: bi, itens: z.array(z.string()).min(1), ou: z.array(z.string()).default([]) })).min(3),
});
