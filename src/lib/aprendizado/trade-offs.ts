/** Os trade-offs, na ordem de leitura e já conferidos. */
import { getCollection } from "astro:content";

export async function tradeOffs() {
  const [lista, textos] = await Promise.all([getCollection("tradeOffs"), getCollection("tradeOffTextos")]);
  const temTexto = new Set(textos.map((t) => t.id));
  const erros = lista.flatMap((t) => [
    ...(t.id === t.data.id ? [] : [`trade-offs/${t.id}/dados.yaml: o id "${t.data.id}" precisa ser igual ao nome da pasta`]),
    ...["pt", "en"].filter((l) => !temTexto.has(`${t.id}/${l}`)).map((l) => `trade-offs/${t.id}: falta o arquivo ${l}.mdx`),
  ]);
  if (erros.length) throw new Error(`Conteúdo com problema:\n- ${erros.join("\n- ")}`);
  return lista.sort((a, b) => a.data.ordem - b.data.ordem);
}
