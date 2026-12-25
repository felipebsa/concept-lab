/**
 * Confere, no site já gerado, que frases comuns trazem a página certa entre as três primeiras.
 * Rode depois do build: node scripts/conferir-busca.ts
 */
import { readFileSync } from "node:fs";
import { sugerir, type Item } from "../src/lib/aprendizado/sugerir.ts";

/** Frase e o fim do endereço de uma página que responde a ela. */
const FRASES: Record<"pt" | "en", [frase: string, pagina: string][]> = {
  pt: [
    ["minha consulta está lenta", "perguntas/sql-consulta-lenta"],
    ["rate limit", "perguntas/be-limite-de-pedidos"],
    ["pydantic v2", "conceito/validacao-com-pydantic"],
    ["nunca programei", "por-onde-comecar#base"],
    ["nunca programei", "stacks/python"],
    ["quero aprender do zero", "stacks/python"],
    ["o que é programação", "stacks/python"],
    ["quero criar um site para minha loja", "trilhas/frontend"],
    ["python", "stacks/python"],
    ["quero aprender sql", "trilhas/sql"],
    ["o que é uma api", "aula/fundamentos/como-uma-api-funciona"],
    ["como guardar senha", "conceito/guardar-senha"],
    ["n+1", "conceito/n-mais-um"],
    ["quero trabalhar com dados", "carreiras/dados"],
    ["meu join está duplicando linhas", "conceito/join-que-multiplica"],
    ["quero fazer um projeto", "projetos/agendamento"],
    ["como evitar pagamento duplicado", "conceito/idempotencia"],
    ["como evitar pagamento duplicado", "perguntas/be-webhook-pagamento"],
    ["como funciona o chatgpt", "aula/ia/tokens-contexto-e-previsao"],
    ["app de celular", "carreiras/mobile"],
  ],
  en: [
    ["my query is slow", "perguntas/sql-consulta-lenta"],
    ["I have never coded", "por-onde-comecar#base"],
    ["I have never coded", "stacks/python"],
    ["learn to code from scratch", "stacks/python"],
    ["how do I store passwords", "conceito/guardar-senha"],
    ["build a website for my store", "trilhas/frontend"],
    ["avoid duplicate payments", "conceito/idempotencia"],
    ["how does chatgpt work", "conceito/prever-a-proxima"],
    ["rest or graphql", "trade-offs/rest-ou-graphql"],
  ],
};

const erros: string[] = [];
for (const [lang, pasta] of [["pt", "dist/aprendizado"], ["en", "dist/en/aprendizado"]] as const) {
  const itens = JSON.parse(readFileSync(`${pasta}/por-onde-comecar.json`, "utf8")) as Item[];
  for (const [frase, pagina] of FRASES[lang]) {
    const tres = sugerir(itens, frase, [], 3).map((a) => a.url);
    if (!tres.some((url) => url.endsWith(`/${pagina}`))) erros.push(`"${frase}" deveria trazer ${pagina}, e trouxe:\n    ${tres.join("\n    ") || "nada"}`);
  }
}
if (erros.length) {
  console.error(`Frases que não acham a página certa:\n- ${erros.join("\n- ")}`);
  process.exit(1);
}
console.log(`${FRASES.pt.length + FRASES.en.length} frases conferidas.`);
