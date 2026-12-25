/** Torna cada linha do código marcável e conta o resultado quando a resposta abre. */
import { conferirRevisao } from "../../lib/aprendizado/correcao-revisao";

const pagina = document.querySelector<HTMLElement>(".revisao-codigo")!;
const textos = JSON.parse(pagina.dataset.textos!) as Record<string, string>;
const defeitos = JSON.parse(pagina.dataset.defeitos!) as number[][];
const resposta = pagina.querySelector<HTMLDetailsElement>(".rev-resposta")!;
const placar = pagina.querySelector<HTMLElement>(".rev-placar")!;
const denovo = pagina.querySelector<HTMLButtonElement>("[data-denovo]")!;
const linhas = [...pagina.querySelectorAll<HTMLElement>(".rev-codigo .line")];
const marcadas = new Set<number>();
let conferido = false;

function alternar(n: number) {
  if (conferido) return; // depois da resposta, marcar não vale mais
  if (!marcadas.delete(n)) marcadas.add(n);
  linhas[n - 1]!.setAttribute("aria-pressed", String(marcadas.has(n)));
}

linhas.forEach((el, i) => {
  if (!el.textContent!.trim()) return;
  el.setAttribute("role", "button");
  el.setAttribute("tabindex", "0");
  el.setAttribute("aria-pressed", "false");
  el.setAttribute("aria-label", `${textos.linha!.replace("{n}", String(i + 1))}: ${el.textContent!.trim()}`);
  el.addEventListener("click", () => alternar(i + 1));
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    alternar(i + 1);
  });
});
pagina.querySelector<HTMLElement>(".rev-dica")!.hidden = false;

resposta.addEventListener("toggle", () => {
  if (!resposta.open || conferido) return;
  conferido = true;
  const { achados, falsas } = conferirRevisao(defeitos, [...marcadas]);
  const lista = falsas.join(", ");
  if (defeitos.length === 0) placar.textContent = falsas.length ? textos.limpoMarcado!.replace("{f}", lista) : textos.limpoCerto!;
  else {
    const achou = textos.achou!.replace("{a}", String(achados.filter(Boolean).length)).replace("{t}", String(defeitos.length));
    placar.textContent = falsas.length ? `${achou} ${textos.falsas!.replace("{f}", lista)}` : achou;
  }
  placar.hidden = false;
  denovo.hidden = false;
  for (const n of defeitos.flat()) linhas[n - 1]!.classList.add("rev-errada");
});

denovo.addEventListener("click", () => {
  conferido = false;
  marcadas.clear();
  for (const el of linhas) {
    el.classList.remove("rev-errada");
    if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", "false");
  }
  placar.hidden = true;
  denovo.hidden = true;
  resposta.open = false;
  pagina.querySelector("#codigo")!.scrollIntoView();
  linhas[0]!.focus();
});
