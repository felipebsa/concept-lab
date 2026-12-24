import { heap, type Estado } from "../../../lib/aprendizado/algoritmos/heap.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const nos = [...palco.querySelectorAll<SVGElement>(".ar-no")];
  const fios = [...palco.querySelectorAll<SVGElement>("[data-fio]")];
  const casas = [...palco.querySelectorAll<HTMLElement>(".hp-lista span")];
  const saida = [...palco.querySelectorAll<HTMLElement>(".ar-saida span")];
  const fila = palco.querySelector<HTMLElement>("[data-fila]")!;
  const svg = palco.querySelector("svg")!;

  return ({ estado: e }, esperando) => {
    nos.forEach((n, i) => {
      const v = e.heap[i];
      n.classList.toggle("vazio", v === undefined);
      n.classList.toggle("atual", i === e.i);
      n.classList.toggle("ligado", i === e.outro);
      n.querySelector("text")!.textContent = v === undefined ? "" : String(v);
    });
    for (const f of fios) f.classList.toggle("vazio", e.heap[Number(f.dataset.fio)] === undefined);
    casas.forEach((c, i) => {
      const v = e.heap[i];
      c.classList.toggle("cheia", v !== undefined);
      c.classList.toggle("atual", i === e.i);
      c.classList.toggle("ligado", i === e.outro);
      c.querySelector("b")!.textContent = v === undefined ? "" : String(v);
    });
    saida.forEach((c, k) => {
      const v = e.saida[k];
      c.textContent = v === undefined ? "" : String(v);
      c.classList.toggle("cheia", v !== undefined);
      c.classList.toggle("errada", v !== undefined && k > 0 && e.saida[k - 1]! > v);
    });
    fila.textContent = e.nums.slice(e.entraram).join(" ") || "–";
    svg.classList.toggle("fechada", esperando);
  };
};

ligar(heap, montar);
