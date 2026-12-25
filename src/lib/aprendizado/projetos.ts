/** Os projetos guiados, na ordem de leitura e já conferidos. */
import { getCollection } from "astro:content";

export async function projetos() {
  const [lista, textos] = await Promise.all([getCollection("projetos"), getCollection("textosProjetos")]);
  const temTexto = new Set(textos.map((t) => t.id));
  const erros = lista.flatMap((p) => [
    ...(p.id === p.data.id ? [] : [`projetos/${p.id}/dados.yaml: o id "${p.data.id}" precisa ser igual ao nome da pasta`]),
    ...["pt", "en"].filter((l) => !temTexto.has(`${p.id}/${l}`)).map((l) => `projetos/${p.id}: falta o arquivo ${l}.mdx`),
  ]);
  if (erros.length) throw new Error(`Conteúdo com problema:\n- ${erros.join("\n- ")}`);
  return lista.sort((a, b) => a.data.ordem - b.data.ordem);
}
