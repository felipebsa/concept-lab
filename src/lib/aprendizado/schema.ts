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

const codigo = z
  .array(
    z.strictObject({
      repo: z.string().min(1),
      caminho: z.string().min(1),
      commit: z.string().regex(/^[0-9a-f]{7,40}$/, "use o hash do commit, não o nome do ramo"),
      linhas: z.string().regex(/^\d+(-\d+)?$/),
    }),
  )
  .default([]);
const fontes = z.array(z.strictObject({ titulo: z.string().min(1), url: z.url(), acessado: z.coerce.date() })).min(1);
const revisao = z.strictObject({
  escrito_por: z.enum(["ia", "felipe"]),
  revisado_por_ia: z.boolean(),
  revisado_por_felipe: z.boolean(),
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
    codigo,
    fontes,
    videos: z.array(video).default([]),
    quiz: z.array(pergunta).min(3),
    revisao,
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

export const TEMAS = ["fundamentos", "arquitetura", "backend", "sql", "logica", "javascript", "frontend", "design", "web3d", "ia", "estudar-com-ia", "dev-com-ia", "entrega", "negocio", "c-cpp", "comportamental"] as const;
export const TIPOS = ["conceito", "codigo", "sql", "system-design", "trade-off", "comportamental"] as const;
export const CARREIRAS = ["backend", "frontend", "fullstack", "ia", "dados", "devops"] as const;

/** Um passo é uma pergunta do entrevistador. O passo seguinte aprofunda o anterior. */
const passo = z.strictObject({
  // Não muda depois de publicado: é a chave da resposta que a pessoa escreveu.
  id: slug,
  pergunta: bi,
  // Código mostrado junto da pergunta, antes de responder.
  trecho: z.strictObject({ linguagem: z.string().min(1), codigo: z.string().min(1), legenda: bi }).optional(),
  // Simulação que a pessoa controla. Aparece junto da resposta, para não entregar o jogo antes.
  simulacao: z.enum(["duas-transacoes"]).optional(),
  // Execução real que comprova a resposta. Só aparece depois de revelar.
  prova: z.strictObject({ comando: bi, saida: z.string().min(1), legenda: bi }).optional(),
  // O que precisa aparecer numa boa resposta, para a pessoa conferir a dela item por item.
  boa_resposta: z.array(bi).min(2),
  comentada: bi,
  erro_comum: bi,
});

export const pergunta_banco = z.strictObject({
  id: slug,
  tema: z.enum(TEMAS),
  nivel: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  tipo: z.enum(TIPOS),
  carreiras: z.array(z.enum(CARREIRAS)).default([]),
  conceitos: z.array(slug).default([]),
  codigo,
  titulo: bi.optional(),
  // A situação antes da primeira pergunta.
  abertura: bi.optional(),
  // Sistema real de onde a sequência parte (ex.: "Nidaris").
  sistema: z.string().min(1).optional(),
  /** O que costuma separar uma resposta da outra em cada nível. Usado nas de system design. */
  esperado: z.strictObject({ junior: bi, pleno: bi, senior: bi }).optional(),
  passos: z
    .array(passo)
    .min(1)
    .refine((p) => new Set(p.map((x) => x.id)).size === p.length, "os ids dos passos precisam ser diferentes"),
  fontes,
  revisao,
});

/** Terminal simulado: comandos em ordem, com a saída gravada de uma execução real. */
export const terminal = z.strictObject({
  titulo: bi,
  situacao: bi,
  gravado: z.strictObject({ em: z.coerce.date(), ambiente: z.string().min(1), ajustes: bi.optional() }),
  /** `pede` diz o objetivo sem dar o comando. `aceita` lista outros comandos com a mesma saída. */
  passos: z.array(z.strictObject({ pede: bi, comando: z.string().min(1), aceita: z.array(z.string().min(1)).default([]), saida: z.string(), explica: bi })).min(2),
});
/** Uma escolha entre opções: o que cada uma dá, o que cobra e em que situação ela ganha. */
const partes = conceito.shape;
export const tradeOff = z
  .strictObject({
    id: slug,
    ordem: z.number().int(),
    tema: z.enum(["front-end", "arquitetura", "padroes", "dados", "api"]),
    nivel: partes.nivel,
    pergunta: bi,
    /** A regra de bolso. */
    resposta: partes.resposta,
    opcoes: z
      .array(z.strictObject({ id: slug, nome: bi, resumo: bi, ganha: z.array(bi).min(1), paga: z.array(bi).min(1), escolha: bi }))
      .min(2)
      .max(4),
    situacoes: z
      .array(
        z.strictObject({
          caso: bi,
          /** Um veredito para cada opção, na mesma chave. */
          vereditos: z.record(slug, z.strictObject({ nota: z.enum(["melhor", "serve", "evite"]), porque: bi })),
          /** Uma mudança no caso que vira a decisão. */
          muda: z.strictObject({ se: bi, entao: bi }),
        }),
      )
      .min(3),
    /** Como defender a escolha em voz alta. */
    fala: z.strictObject({ pergunta: bi, resposta: bi }),
    /** Pedido para a IA, com as restrições no lugar de "faça o melhor". */
    pedido: bi,
    conceitos: z.array(slug).default([]),
    codigo: partes.codigo,
    fontes: partes.fontes,
    revisao: partes.revisao,
  })
  .superRefine((t, ctx) => {
    const ids = t.opcoes.map((o) => o.id);
    t.situacoes.forEach((s, i) => {
      const path = ["situacoes", i, "vereditos"];
      const dados = Object.keys(s.vereditos);
      for (const id of ids) if (!dados.includes(id)) ctx.addIssue({ code: "custom", path, message: `falta o veredito de "${id}"` });
      for (const id of dados) if (!ids.includes(id)) ctx.addIssue({ code: "custom", path, message: `"${id}" não é uma opção` });
      if (!Object.values(s.vereditos).some((v) => v.nota === "melhor")) ctx.addIssue({ code: "custom", path, message: "marque ao menos uma opção como melhor" });
    });
  });

/** Um desenho com lugares e peças que mudam de lugar. O texto de cada quadro diz o que acabou de acontecer. */
export const simulacao = z
  .strictObject({
    titulo: bi,
    grupo: bi,
    lugares: z.array(z.strictObject({ id: slug, nome: bi, largo: z.boolean().default(false) })).min(2),
    // O que está escrito em cada peça. Texto simples quando é igual nos dois idiomas.
    pecas: z.record(slug, z.union([z.string().min(1), bi])),
    modos: z
      .array(
        z.strictObject({
          id: slug,
          nome: bi,
          fim: bi,
          falhou: z.boolean().default(false),
          quadros: z
            .array(
              z.strictObject({
                diz: bi,
                pergunta: bi.optional(),
                // Só os lugares que mudaram; os outros ficam como estavam. "tarefa-1#2!erro": cópia 2 da peça, em estado de erro.
                em: z.record(slug, z.array(z.string().regex(/^[a-z0-9-]+(#\d+)?(!(agora|espera|feito|erro))?$/))).default({}),
                notas: z.record(slug, bi).default({}),
              }),
            )
            .min(2),
        }),
      )
      .min(1),
  })
  .superRefine((s, ctx) => {
    const lugares = new Set(s.lugares.map((l) => l.id));
    for (const m of s.modos)
      m.quadros.forEach((q, i) => {
        for (const l of [...Object.keys(q.em), ...Object.keys(q.notas)]) if (!lugares.has(l)) ctx.addIssue({ code: "custom", message: `modo ${m.id}, quadro ${i + 1}: o lugar "${l}" não existe` });
        for (const p of Object.values(q.em).flat()) if (!s.pecas[p.split(/[#!]/)[0]!]) ctx.addIssue({ code: "custom", message: `modo ${m.id}, quadro ${i + 1}: a peça "${p}" não existe` });
      });
  });

const trechoDoSistema = z.strictObject({ caminho: z.string().min(1), linhas: z.string().regex(/^\d+(-\d+)?$/) });

/** Um projeto guiado: o texto em MDX constrói um sistema pequeno do começo ao fim. */
export const projeto = z.strictObject({
  id: slug,
  ordem: z.number().int(),
  titulo: bi,
  resumo: bi,
  conceitos: z.array(slug).default([]),
  // Dia em que o código do texto foi executado.
  verificado_em: z.coerce.date(),
  revisao,
});

/** Um sistema de verdade, lido no código em um commit fixo. */
export const sistema = z.strictObject({
  id: slug,
  ordem: z.number().int(),
  nome: z.string().min(1),
  origem: z.enum(["aberto", "felipe"]),
  oque: bi,
  pergunta: bi,
  resposta: z.strictObject({ pt: z.string().min(1).max(280), en: z.string().min(1).max(280) }),
  ensina: bi,
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  commit: z.string().regex(/^[0-9a-f]{40}$/),
  linguagem: z.string().min(1),
  licenca: bi.optional(),
  simulacao,
  caminho: z.array(z.strictObject({ quem: bi, faz: bi, codigo: trechoDoSistema.optional() })).min(3),
  decisoes: z.array(z.strictObject({ nome: bi, ganha: bi, paga: bi, codigo: trechoDoSistema.optional() })).min(3),
  conceitos: z.array(slug).default([]),
  fontes,
  revisao,
});

/** Texto e dados em volta de um algoritmo animado. A animação fica em lib/aprendizado/algoritmos/. */
export const algoritmo = z.strictObject({
  ordem: z.number().int(),
  nome: z.string().min(1),
  resumo: z.string().min(1),
  custo: z.strictObject({ tempo: z.string().min(1), memoria: z.string().min(1) }),
  conceitos: z.array(slug).default([]),
  praticar: z.array(z.strictObject({ titulo: z.string().min(1), url: z.url() })).min(1),
  fontes,
  revisao,
  en: z.strictObject({ nome: z.string().min(1), resumo: z.string().min(1) }),
});

/** Entrevista com tempo. Cada item é uma pergunta do banco ou um enunciado escrito aqui. */
export const simulado = z.strictObject({
  id: slug,
  ordem: z.number().int(),
  titulo: bi,
  resumo: bi,
  minutos: z.number().int().positive(),
  // Material que vale para o simulado todo, como as tabelas do de SQL.
  abertura: bi.optional(),
  partes: z
    .array(
      z.strictObject({
        nome: bi,
        minutos: z.number().int().positive(),
        itens: z.array(z.union([z.strictObject({ pergunta: slug }), z.strictObject({ id: slug, enunciado: bi, pontos: z.array(bi).min(2) })])).min(1),
      }),
    )
    .min(1),
  revisao,
});
