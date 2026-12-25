/**
 * `npm run conferir`: conferência geral das aulas (Q01).
 * Falhas: ids e referências, paridade entre PT e EN, "Explique você" e links internos.
 * Pendências de conteúdo: tamanho do conceito e a parte "Como cobram isso".
 * Os links são conferidos no site gerado, então rode `npm run build` antes.
 */
import { existsSync, globSync, readFileSync } from "node:fs";
import { parse } from "yaml";
import { validar } from "../src/lib/aprendizado/validar.ts";

const RAIZ = "src/content/aprendizado";
const MIN = 500;
const MAX = 1200;
const ler = (p: string) => readFileSync(p, "utf8").replaceAll("\r\n", "\n");
const partes = (p: string) => p.replaceAll("\\", "/").split("/");
const yamls = (padrao: string) =>
  globSync(`${RAIZ}/${padrao}`).sort().map((arquivo) => ({ partes: partes(arquivo), dados: parse(ler(arquivo)) }));
const nome = (p: string[]) => p.at(-1)!.replace(/\.(yaml|mdx)$/, "");

const trilhas = yamls("trilhas/*.yaml").map((t) => ({ id: nome(t.partes), aulas: t.dados.aulas as string[] }));
const aulas = yamls("aulas/*/*.yaml").map((a) => ({ id: `${a.partes.at(-2)}/${nome(a.partes)}`, conceitos: a.dados.conceitos as string[] }));
const conceitos = yamls("conceitos/*/dados.yaml").map((c) => ({
  pasta: c.partes.at(-2)!, id: c.dados.id as string, trilha: c.dados.trilha as string,
  prerequisitos: (c.dados.prerequisitos ?? []) as string[], relacionados: (c.dados.relacionados ?? []) as string[],
  cobrado: (c.dados.cobrado ?? []) as string[], pergunta: c.dados.pergunta as { pt: string; en: string },
}));
const textos = globSync(`${RAIZ}/conceitos/*/*.mdx`).map((p) => `${partes(p).at(-2)}/${nome(partes(p))}`);
const perguntas = yamls("perguntas/*.yaml").map((p) => ({ arquivo: nome(p.partes), id: p.dados.id as string, conceitos: (p.dados.conceitos ?? []) as string[] }));

const base = validar({ trilhas, aulas, conceitos, textos, perguntas });
const falhas = [...base.erros, ...base.avisos];
const pendencias: string[] = [];

const repetidos = (rotulo: string, pares: [string, string][]) => {
  const onde = new Map<string, string[]>();
  for (const [chave, lugar] of pares) onde.set(chave, [...(onde.get(chave) ?? []), lugar]);
  for (const [chave, lugares] of onde) if (lugares.length > 1) falhas.push(`${rotulo} "${chave}" repetido: ${lugares.join(", ")}`);
};
repetidos("aula", aulas.map((a): [string, string] => [a.id.split("/")[1]!, a.id]));
repetidos("pergunta do conceito", conceitos.map((c): [string, string] => [c.pergunta.pt.toLowerCase(), c.pasta]));
const emAula = new Set(aulas.flatMap((a) => a.conceitos));
for (const c of conceitos) if (!emAula.has(c.pasta)) falhas.push(`conceitos/${c.pasta}: não está em nenhuma aula`);

const conta = (texto: string, re: RegExp) => texto.match(re)?.length ?? 0;
const MARCAS: [string, RegExp][] = [
  ["seções", /^## /gm], ["blocos de código", /^```\S/gm], ["<Palpite>", /<Palpite\b/g],
  ["<Bancada>", /<Bancada\b/g], ["<Ordem>", /<Ordem\b/g], ["<Terminal>", /<Terminal\b/g],
];
for (const c of conceitos) {
  if (!textos.includes(`${c.pasta}/pt`) || !textos.includes(`${c.pasta}/en`)) continue;
  const [pt, en] = (["pt", "en"] as const).map((lang) => {
    const arquivo = `conceitos/${c.pasta}/${lang}.mdx`;
    const texto = ler(`${RAIZ}/${arquivo}`);
    const explique = [...texto.matchAll(/<ExpliqueVoce\s+conceito="([^"]+)"\s+lang="([^"]+)"/g)];
    if (explique.length !== 1) falhas.push(`${arquivo}: esperava um <ExpliqueVoce>, achei ${explique.length}`);
    for (const [, id, l] of explique) if (id !== c.pasta || l !== lang) falhas.push(`${arquivo}: <ExpliqueVoce> aponta para "${id}" em "${l}"`);
    if (lang === "pt" && /\]\(\/en\//.test(texto)) falhas.push(`${arquivo}: link para a página em inglês`);
    if (lang === "en" && /\]\(\/aprendizado/.test(texto)) falhas.push(`${arquivo}: link para a página em português`);
    const palavras = texto.split(/\s+/).filter(Boolean).length;
    if (palavras < MIN || palavras > MAX) pendencias.push(`${arquivo} (${c.trilha}): ${palavras} palavras`);
    const secao = lang === "pt" ? /^## .*(cobra|pergunt|entrevista|prova)/im : /^## .*(ask|interview|exam)/im;
    if (c.cobrado.length && !secao.test(texto)) pendencias.push(`${arquivo} (${c.trilha}): sem "Como cobram isso"`);
    return texto;
  }) as [string, string];
  for (const [rotulo, re] of MARCAS) {
    const a = conta(pt, re);
    const b = conta(en, re);
    if (a !== b) falhas.push(`conceitos/${c.pasta}: ${rotulo}: ${a} em PT e ${b} em EN`);
  }
}

if (!existsSync("dist")) falhas.push("sem a pasta dist: rode `npm run build` para conferir os links");
else {
  const quebrados = new Map<string, string>();
  const existe = (caminho: string) => [caminho, `${caminho}/index.html`, `${caminho}.html`].some((c) => /\.[a-z0-9]+$/i.test(c) && existsSync(`dist${c}`));
  for (const pagina of globSync("dist/**/*.html")) {
    for (const [, href] of ler(pagina).matchAll(/<a\b[^>]*?\shref="(\/(?!\/)[^"#?]*)/g)) {
      const caminho = decodeURI(href!).replace(/\/$/, "");
      if (caminho && !existe(caminho)) quebrados.set(href!, partes(pagina).slice(1).join("/"));
    }
  }
  for (const [href, pagina] of quebrados) falhas.push(`link quebrado ${href} (em ${pagina})`);
}

const imprimir = (titulo: string, lista: string[]) => console.log(`\n${titulo}: ${lista.length}\n${lista.map((x) => `  ${x}`).join("\n")}`);
console.log(`${trilhas.length} trilhas, ${aulas.length} aulas, ${conceitos.length} conceitos`);
imprimir("Falhas", falhas);
imprimir("Pendências de conteúdo", pendencias);
process.exitCode = falhas.length || pendencias.length ? 1 : 0;
