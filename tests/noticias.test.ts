import { test } from "node:test";
import assert from "node:assert/strict";
import { idDaNoticia, lerFeed } from "../src/lib/aprendizado/feeds.ts";
import { noticia } from "../src/lib/aprendizado/schema-noticia.ts";

// Exemplos montados à mão nos dois formatos; não são notícias de verdade.
const rss = `<rss><channel><title>Canal</title><item><title><![CDATA[Versão <b> de teste]]></title><link>https://exemplo.org/a</link><pubDate>Tue, 01 Dec 2026 10:00:00 GMT</pubDate><description>texto do autor</description></item><item><title>sem data</title><link>https://exemplo.org/b</link></item></channel></rss>`;
const atom = `<feed><entry><title type="html">A &amp; B &#x27;x&#39;</title><link rel="self" href="https://exemplo.org/eu"/><link href="https://exemplo.org/c" rel="alternate"/><updated>2026-12-02T00:00:00Z</updated></entry></feed>`;

test("lê RSS e Atom e ignora entrada incompleta", () => {
  assert.deepEqual(lerFeed(rss).map((e) => [e.titulo, e.url]), [["Versão <b> de teste", "https://exemplo.org/a"]]);
  assert.deepEqual(lerFeed(atom).map((e) => [e.titulo, e.url]), [["A & B 'x'", "https://exemplo.org/c"]]);
  assert.equal(idDaNoticia("Astro", lerFeed(atom)[0]!), "2026-12-02-astro-a-b-x");
});

test("rascunho passa vazio, revisada exige texto e conceito", () => {
  const rascunho = { titulo: { pt: "t", en: "t" }, resumo: { pt: "", en: "" }, por_que_importa: { pt: "", en: "" }, conceitos: [], fonte: { nome: "x", url: "https://exemplo.org" }, publicado: "2026-12-01", revisado_por: null };
  assert.equal(noticia.safeParse(rascunho).success, true);
  assert.equal(noticia.safeParse({ ...rascunho, revisado_por: "alguém" }).success, false);
  assert.equal(noticia.safeParse({ ...rascunho, fonte: { nome: "x", url: "javascript:alert(1)" } }).success, false);
});
