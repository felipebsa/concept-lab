/** Leitura do painel de stacks: linguagens, ferramentas e caminhos, já com as ligações conferidas. */
import { getCollection } from "astro:content";
import type { Lang } from "../../i18n/aprendizado";
import { conteudo } from "./conteudo";
import { rotas } from "./rotas";
import { sistemas } from "./sistemas";
import { tradeOffs } from "./trade-offs";
import { traduz } from "./traduz";
import { validarStacks } from "./validar-stacks";

const nomeDe = (arquivo: string) => arquivo.split("/").pop()!;
const IMAGENS = Object.keys(import.meta.glob("../../../public/stacks/*.{svg,webp}")).map(nomeDe);
const CODIGOS = import.meta.glob<string>("../../content/aprendizado/linguagens/exemplos/*", { query: "?raw", import: "default", eager: true });

/** Código da mesma tarefa, em português, e a extensão dele. */
export const codigos = Object.fromEntries(Object.entries(CODIGOS).map(([arquivo, texto]) => {
  const [id, extensao] = nomeDe(arquivo).split(".") as [string, string];
  return [id, { texto: texto.replaceAll("\r\n", "\n").trimEnd(), extensao }];
}));

export const imagem = (id: string) => `/stacks/${IMAGENS.find((i) => i.replace(/\.\w+$/, "") === id)}`;

let cache: ReturnType<typeof ler> | undefined;
async function ler() {
  const [linguagens, tecnologias, caminhos, carreiras, { trilhas, conceitos }, sis, tro] = await Promise.all([
    getCollection("linguagens"), getCollection("tecnologias"), getCollection("caminhosStack"), getCollection("carreiras"), conteudo(), sistemas(), tradeOffs(),
  ]);
  const erros = validarStacks({
    linguagens: linguagens.map((l) => ({ id: l.id, ...l.data })),
    tecnologias: tecnologias.map((t) => ({ id: t.id, linguagens: t.data.linguagens, aqui: t.data.aqui })),
    caminhos: caminhos.map((c) => ({ id: c.id, passos: c.data.passos })),
    carreiras: carreiras.map((c) => c.id),
    sistemas: sis.map((s) => s.id),
    paginas: [...trilhas.map((t) => `trilhas/${t.id}`), ...conceitos.map((c) => `conceitos/${c.id}`), ...tro.map((t) => `trade-offs/${t.id}`), ...sis.map((s) => `sistemas/${s.id}`)],
    imagens: IMAGENS,
    exemplos: Object.keys(codigos),
  });
  if (erros.length) throw new Error(`Painel de stacks com problema:\n- ${erros.join("\n- ")}`);
  linguagens.sort((a, b) => a.data.ordem - b.data.ordem);
  tecnologias.sort((a, b) => a.data.ordem - b.data.ordem);
  carreiras.sort((a, b) => a.data.ordem - b.data.ordem);

  const ehLinguagem = new Set(linguagens.map((l) => l.id));
  const nomes = new Map([...linguagens, ...tecnologias].map((p) => [p.id, p.data.nome]));
  /** Nome, imagem e endereço de qualquer peça, seja linguagem ou ferramenta. */
  const peca = (lang: Lang, id: string) => ({ id, nome: nomes.get(id)!, imagem: imagem(id), href: ehLinguagem.has(id) ? rotas.linguagem(lang, id) : rotas.tecnologia(lang, id) });

  /** Título e endereço das páginas citadas em `aqui`. */
  const pagina = (lang: Lang, ref: string) => {
    const [tipo, id] = ref.split("/") as [string, string];
    if (tipo === "trilhas") return { nome: traduz(trilhas.find((t) => t.id === id)!.data, lang).nome, href: rotas.trilha(lang, id) };
    if (tipo === "conceitos") return { nome: conceitos.find((c) => c.id === id)!.data.pergunta[lang], href: rotas.conceito(lang, id) };
    if (tipo === "trade-offs") return { nome: tro.find((t) => t.id === id)!.data.pergunta[lang], href: rotas.tradeOff(lang, id) };
    return { nome: sis.find((s) => s.id === id)!.data.nome, href: rotas.sistema(lang, id) };
  };
  return { linguagens, tecnologias, caminhos, carreiras, trilhas: trilhas.filter((t) => t.data.aulas.length > 0), peca, pagina };
}
export const stacks = () => (import.meta.env.DEV ? ler() : (cache ??= ler()));
