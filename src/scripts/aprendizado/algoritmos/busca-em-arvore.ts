import { montarArvore } from "../../../lib/aprendizado/algoritmos/arvore.ts";
import { buscaEmArvore, type Estado } from "../../../lib/aprendizado/algoritmos/busca-em-arvore.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const nos = [...palco.querySelectorAll<SVGElement>(".ar-no")];
  const fios = [...palco.querySelectorAll<SVGElement>("[data-fio]")];

  return ({ estado: e, fim }, esperando) => {
    const arvore = montarArvore(e.nums);
    const olhando = e.caminho.at(-1);
    // Os nós que ainda podem guardar o alvo: os da subárvore do próximo nó.
    const vivos = new Set<number>();
    const juntar = (i: number) => {
      if (i < 0) return;
      vivos.add(i);
      juntar(arvore[i]!.esq);
      juntar(arvore[i]!.dir);
    };
    juntar(e.achou ? olhando! : e.atual);
    nos.forEach((n, i) => {
      n.classList.toggle("ligado", e.caminho.includes(i));
      n.classList.toggle("atual", i === olhando && fim === undefined);
      n.classList.toggle("achou", !!e.achou && i === olhando);
      n.classList.toggle("fora", !esperando && !vivos.has(i) && !e.caminho.includes(i));
      n.classList.toggle("errado", fim === "falhou" && e.nums[i] === e.alvo);
    });
    for (const f of fios) f.classList.toggle("ligado", e.caminho.includes(Number(f.dataset.fio)));
  };
};

ligar(buscaEmArvore, montar);
