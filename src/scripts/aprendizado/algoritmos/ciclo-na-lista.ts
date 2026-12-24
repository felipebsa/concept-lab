import { cicloNaLista, posicoes, type Estado } from "../../../lib/aprendizado/algoritmos/ciclo-na-lista.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const nos = [...palco.querySelectorAll<SVGElement>(".cl-no")];
  const marcas = [...palco.querySelectorAll<SVGElement>("[data-marca]")];
  const voltas = palco.querySelector<HTMLElement>("[data-voltas]")!;
  const svg = palco.querySelector("svg")!;

  return ({ estado: e, fim }, esperando) => {
    const p = posicoes(e.nums.length, e.volta);
    nos.forEach((n, i) => {
      n.classList.toggle("atual", i === e.slow || i === e.fast);
      n.classList.toggle("errado", fim === "falhou" && (i === e.slow || i === e.fast));
    });
    for (const m of marcas) {
      const i = e[m.dataset.marca as "slow" | "fast"];
      m.style.opacity = i === null ? "0" : "1";
      if (i !== null) m.style.transform = `translate(${p[i]![0]}px, ${p[i]![1]}px)`;
    }
    svg.classList.toggle("fechada", esperando);
    voltas.textContent = `${voltas.dataset.rotulo}: ${e.voltas}`;
  };
};

ligar(cicloNaLista, montar);
