/** Markdown dos textos que ficam dentro do YAML, com o mesmo processador e o mesmo realce das aulas. Só roda no build. */
import { satteri } from "@astrojs/markdown-satteri";

const renderizador = satteri().createRenderer({ syntaxHighlight: "shiki", shikiConfig: { theme: "css-variables" } });

export const markdown = async (texto: string) => (await (await renderizador).render(texto)).code;
/** Para uma linha só (item de lista): tira o parágrafo de fora. */
export const linha = async (texto: string) => (await markdown(texto)).trim().replace(/^<p>([\s\S]*)<\/p>$/, "$1");
