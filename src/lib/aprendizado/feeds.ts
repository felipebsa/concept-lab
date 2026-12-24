/** Lê RSS e Atom o bastante para montar rascunhos: título, endereço e data. O texto do autor não é copiado. */
export interface Entrada {
  titulo: string;
  url: string;
  data: Date;
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const limpar = (t: string) =>
  t
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (tudo, e: string) => {
      if (e[0] !== "#") return ENTIDADES[e] ?? tudo;
      const n = e[1]?.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      return n <= 0x10ffff ? String.fromCodePoint(n) : tudo;
    })
    .trim();

const campo = (bloco: string, nome: string) => limpar(new RegExp(`<${nome}(?:\\s[^>]*)?>([\\s\\S]*?)</${nome}>`).exec(bloco)?.[1] ?? "");

export function lerFeed(xml: string): Entrada[] {
  return [...xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].flatMap(([bloco]) => {
    // No Atom o endereço vem em <link href>, e o que vale é o sem `rel` ou com rel="alternate".
    const atom = [...bloco.matchAll(/<link\s[^>]*href="([^"]+)"[^>]*>/g)].find(([tag]) => !/rel="(?!alternate)/.test(tag))?.[1];
    const url = campo(bloco, "link") || limpar(atom ?? "");
    const titulo = campo(bloco, "title");
    const data = new Date(campo(bloco, "pubDate") || campo(bloco, "published") || campo(bloco, "updated"));
    return titulo && url.startsWith("https://") && !Number.isNaN(data.getTime()) ? [{ titulo, url, data }] : [];
  });
}

export const idDaNoticia = (fonte: string, e: Entrada) =>
  `${e.data.toISOString().slice(0, 10)}-${`${fonte} ${e.titulo}`
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .replace(/-$/, "")}`;
