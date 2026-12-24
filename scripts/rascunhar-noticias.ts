/**
 * `npm run noticias`: lê três feeds oficiais e cria rascunhos em src/content/aprendizado/noticias/.
 * Não publica nada: rascunho só aparece depois de alguém escrever o resumo e preencher `revisado_por`.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { idDaNoticia, lerFeed } from "../src/lib/aprendizado/feeds.ts";

const FEEDS = [
  { nome: "PostgreSQL", url: "https://www.postgresql.org/news.rss" },
  { nome: "Astro", url: "https://astro.build/rss.xml" },
  { nome: "React", url: "https://react.dev/rss.xml" },
];
const PASTA = "src/content/aprendizado/noticias";
const DIAS = 90;
const POR_FEED = 5;

const jaTem = new Set(
  readdirSync(PASTA)
    .filter((f) => f.endsWith(".yaml"))
    .map((f) => /"?url"?:\s*"?(https:[^"\s,}]+)/.exec(readFileSync(`${PASTA}/${f}`, "utf8"))?.[1]),
);
let lidos = 0;

for (const feed of FEEDS) {
  try {
    const resposta = await fetch(feed.url, { signal: AbortSignal.timeout(20_000), headers: { "user-agent": "concept-lab-rascunhos" } });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const entradas = lerFeed(await resposta.text());
    if (!entradas.length) throw new Error("nenhuma entrada reconhecida");
    lidos++;
    const novas = entradas
      .filter((e) => Date.now() - e.data.getTime() < DIAS * 86_400_000 && !jaTem.has(e.url))
      .sort((a, b) => b.data.getTime() - a.data.getTime())
      .slice(0, POR_FEED);
    for (const e of novas) {
      const arquivo = `${PASTA}/${idDaNoticia(feed.nome, e)}.yaml`;
      if (existsSync(arquivo)) continue;
      const rascunho = {
        titulo: { pt: e.titulo, en: e.titulo },
        resumo: { pt: "", en: "" },
        por_que_importa: { pt: "", en: "" },
        conceitos: [],
        fonte: { nome: feed.nome, url: e.url },
        publicado: e.data.toISOString().slice(0, 10),
        revisado_por: null,
      };
      writeFileSync(arquivo, `${JSON.stringify(rascunho, null, 2)}\n`);
      console.log(`rascunho: ${arquivo}`);
    }
  } catch (erro) {
    console.error(`${feed.nome}: não deu para ler ${feed.url} (${(erro as Error).message})`);
    process.exitCode = 1;
  }
}
console.log(`${lidos} de ${FEEDS.length} feeds lidos. Nada foi publicado.`);
