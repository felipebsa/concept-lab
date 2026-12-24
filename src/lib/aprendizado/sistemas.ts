/** Os sistemas, na ordem de leitura e já conferidos. */
import { getCollection } from "astro:content";

export async function sistemas() {
  const [lista, textos] = await Promise.all([getCollection("sistemas"), getCollection("textosSistemas")]);
  const temTexto = new Set(textos.map((t) => t.id));
  const erros = lista.flatMap((s) => [
    ...(s.id === s.data.id ? [] : [`sistemas/${s.id}/dados.yaml: o id "${s.data.id}" precisa ser igual ao nome da pasta`]),
    ...["pt", "en"].filter((l) => !temTexto.has(`${s.id}/${l}`)).map((l) => `sistemas/${s.id}: falta o arquivo ${l}.mdx`),
  ]);
  if (erros.length) throw new Error(`Conteúdo com problema:\n- ${erros.join("\n- ")}`);
  return lista.sort((a, b) => a.data.ordem - b.data.ordem);
}

/** Endereço de um trecho no commit lido, para o link nunca mudar de linha. Em .md, `plain=1` mostra as linhas. */
export const noCodigo = (s: { repo: string; commit: string }, t: { caminho: string; linhas: string }) =>
  `https://github.com/${s.repo}/blob/${s.commit}/${t.caminho}${t.caminho.endsWith(".md") ? "?plain=1" : ""}#L${t.linhas.replace("-", "-L")}`;
