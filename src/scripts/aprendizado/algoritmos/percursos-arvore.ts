import { percursosArvore, type Estado } from "../../../lib/aprendizado/algoritmos/percursos-arvore.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const nos = [...palco.querySelectorAll<SVGElement>(".ar-no")];
  const fios = [...palco.querySelectorAll<SVGElement>("[data-fio]")];
  const vagas = [...palco.querySelectorAll<HTMLElement>(".ar-saida span")];
  const pilha = palco.querySelector<HTMLElement>("[data-pilha]")!;

  return ({ estado: e }, esperando) => {
    nos.forEach((n, i) => {
      n.classList.toggle("ligado", e.pilha.includes(i));
      n.classList.toggle("atual", i === e.pilha.at(-1));
      n.classList.toggle("pronto", e.saida.includes(i));
    });
    for (const f of fios) f.classList.toggle("ligado", e.pilha.includes(Number(f.dataset.fio)));
    pilha.textContent = e.pilha.map((i) => e.nums[i]).join(" › ") || "–";
    vagas.forEach((v, k) => {
      const i = e.saida[k];
      v.textContent = i === undefined ? "" : String(e.nums[i]);
      v.classList.toggle("cheia", i !== undefined);
      v.classList.toggle("fechada", esperando && k === e.saida.length);
    });
  };
};

ligar(percursosArvore, montar);
