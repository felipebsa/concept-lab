import { dijkstra, type Estado } from "../../../lib/aprendizado/algoritmos/dijkstra.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const nos = [...palco.querySelectorAll<SVGElement>("[data-n]")];
  const arestas = [...palco.querySelectorAll<SVGElement>("[data-a]")];
  const fila = palco.querySelector<HTMLElement>("[data-fila]")!;

  return ({ estado: e }, esperando) => {
    const dist = new Map(e.dist);
    const veio = new Map(e.veio);
    for (const n of nos) {
      const nome = n.dataset.n!;
      n.classList.toggle("feito", e.feitos.includes(nome));
      n.classList.toggle("atual", nome === e.atual);
      n.classList.toggle("olhado", nome === e.olhando);
      n.querySelector(".dj-custo")!.textContent = String(dist.get(nome) ?? "∞");
    }
    arestas.forEach((g, i) => {
      const [a, b] = e.arestas[i]!;
      g.classList.toggle("caminho-final", veio.get(b) === a);
      g.classList.toggle("atual", a === e.atual && b === e.olhando);
    });
    fila.replaceChildren(
      ...(e.fila.length
        ? e.fila.map(([c, n]) => Object.assign(document.createElement("i"), { textContent: esperando ? "?" : `${c} ${n}`, className: e.feitos.includes(n) ? "velha" : "" }))
        : [document.createTextNode("–")]),
    );
  };
};

ligar(dijkstra, montar);
