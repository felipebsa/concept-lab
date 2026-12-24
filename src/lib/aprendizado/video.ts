/** O id de um endereço do YouTube, ou null: nesse caso o vídeo fica só como link. */
export function idDoYouTube(endereco: string): string | null {
  let url: URL;
  try {
    url = new URL(endereco);
  } catch {
    return null;
  }
  const site = url.hostname.replace(/^(www|m)\./, "");
  const id =
    site === "youtu.be" ? url.pathname.slice(1) : site === "youtube.com" ? (url.pathname === "/watch" ? url.searchParams.get("v") : /^\/(?:shorts|embed|live)\/([^/]+)/.exec(url.pathname)?.[1]) : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** O player sem cookies de rastreio até a pessoa tocar, começando no trecho certo. */
export const enderecoDoPlayer = (id: string, inicio = 0) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${inicio ? `&start=${inicio}` : ""}`;
